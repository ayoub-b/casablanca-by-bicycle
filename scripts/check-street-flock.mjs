import assert from 'node:assert/strict';
import {Path,Grid,seeded} from '../src/city.js';
import {Shape,place} from '../src/kit.js';
import {streetFlock,rockDove} from '../src/street-flock.js';

// A straight local route. A narrow barrier outside the carriageway can
// isolate both pavements even when both proposed feeding spots are clear.
const path=new Path([0,0,500,0]);
function fixture({wet=false,hour=14,rail=false,fountain=[0,700],wall=false,blocked=false}={}){
  const streets=new Grid(50),counts={probes:0,passes:0,coo:0};
  streets.addSegment(0,0,500,0,[{w:6,side:2,kind:2,rail,mood:2,pts:path.pts},2]);
  const city={streets,railed:()=>false,open:()=>!blocked,
    clearance(x,z,r){
      counts.probes++;
      return wall?Math.min(r,Math.abs(Math.abs(z)-2.9)):r;
    },
    roof(){assert.fail('preparing a flock must not generate a roof tile')}
  };
  const array=new Float32Array(16*8);
  const life={hour,wet,marks:{fountain},mPig:{instanceMatrix:{array}}};
  const flock=streetFlock(path,city,()=>counts.coo++,seeded(323));
  const bike={x:246,z:0,v:0,yaw:Math.PI/2};
  for(let s=0;s<230;s+=1.2){
    const before=counts.probes;
    flock.locate(s,life);
    if(before!==counts.probes)counts.passes++;
    assert.ok(counts.probes-before<80,'bounded work per navigation tick');
  }
  function frame(t,bell=false){
    const n=flock.draw(life,bike,bell,t,place);
    assert.ok(n<=8);
    assert.ok(array.every(Number.isFinite));
    return Array.from({length:n},(_,i)=>Array.from(array.slice(16*i+12,16*i+15)));
  }
  return {frame,life,bike,counts,flock};
}

for(const options of [{wet:true},{hour:3},{rail:true},{wall:true},{blocked:true},{fountain:[250,0]}]){
  const {frame,life}=fixture(options);
  assert.equal(frame(1,true).length,0,JSON.stringify(options));
  assert.ok(!life.flutter);
}
for(const hz of [20,60,120]){
  const {frame,life,bike,counts,flock}=fixture();
  const home=frame(1);
  assert.ok(home.length>=2&&counts.passes>=home.length);
  bike.x=home[0][0]-5;
  assert.deepEqual(frame(2),home);
  assert.deepEqual(frame(5),home);
  assert.equal(counts.coo,1,'no repeated coo while waiting');
  assert.ok(!life.flutter);
  assert.deepEqual(frame(6,true),home);
  assert.ok(life.flutter.x>0&&Math.abs(life.flutter.z)>3,'spatial cue at the group');
  life.flutter=null;
  let peak=0,stagger=false;
  for(let i=1;i<=6*hz;i++){
    const heights=frame(6+i/hz,true).map(a=>a[1]);
    peak=Math.max(peak,...heights);
    if(Math.min(...heights)<.15&&Math.max(...heights)>.3)stagger=true;
  }
  assert.ok(stagger&&peak>3.7&&peak<5.8,'staggered launch and bounded climb');
  const landed=frame(13);
  assert.ok(landed.every(([x,y],i)=>x-home[i][0]>14&&y<.15));
  bike.x=landed[0][0]-3;
  flock.locate(490,life);
  assert.equal(frame(14).length,0);
  flock.locate(240,life);
  assert.deepEqual(frame(19,true),landed,'returning does not reset a settled group');
  assert.ok(!life.flutter,'bell held or repeated during cooldown');
  frame(120,true);
  assert.ok(life.flutter);
  assert.deepEqual(frame(126),home);
}
for(const toward of [false,true]){
  const {frame,life,bike}=fixture();
  bike.x=frame(1)[0][0]-3;
  bike.v=8;
  if(!toward)bike.yaw=-Math.PI/2;
  frame(2);
  assert.equal(!!life.flutter,toward,'approaching versus moving away');
}
const mesh=rockDove(Shape);
assert.ok(mesh.attributes.position.count/3<=500);
assert.ok(mesh.attributes.aMove.array.some(n=>n===2));
mesh.dispose();
console.log('Street flocks passed. Quiet approach, bell, speed, return, obstacle checks, weather and 20–120 Hz.');
process.exit(0);
