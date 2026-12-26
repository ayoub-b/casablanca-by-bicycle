import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {startReaction,advanceReaction} from '../src/feedback.js';

// Use the shipped rig, grips, inverse kinematics and Bike.pose. Geometry,
// textures and a WebGL context aren't needed to check the joint positions.
registerHooks({resolve(s,context,next) {
  if(s==='three') return {shortCircuit:true,url:new URL('../vendor/three.module.js',import.meta.url).href};
  return next(s,context);
}});
globalThis.matchMedia=()=>({matches:false});
const {Group,BufferGeometry,Vector3}=await import('three');
const {Rider}=await import('../src/rider.js');
const {Bike}=await import('../src/bike.js');
const raw=Buffer.from(JSON.parse(readFileSync(new URL('../assets/people/rider.json',import.meta.url))).base64,'base64');
const rig=JSON.parse(raw.toString('utf8',4,4+raw.readUInt32LE(0)));
rig.lods=[new BufferGeometry()];
rig.map={};
function setup(vehicle,first=false) {
  const b=Object.assign(Object.create(Bike.prototype),{
    group:new Group(),body:new Group(),beam:new Group(),front:new Group(),
    rear:new Group(),wheelF:new Group(),cranks:new Group(),pedals:[],levers:[],
    vehicle,first,x:10,z:-10,yaw:.61,steer:.12,lean:0,slide:0,v:0,crank:1.55,
    brake:0,wob:0,clock:0,h:0,dive:0,pitch:0,spin:0,rearSpin:0,plant:0,
    city:{solid:{near(){}},bounds:[-100,-100,100,100]},skid:0,rough:0,
    dist:0,bump:0,vh:0,throttle:0,kick:0,kickWeight:0
  });
  if(vehicle!=='bicycle')b.model={pose(){}};
  b.group.add(b.body);
  b.rider=new Rider(rig,b);
  b.pose();
  return b;
}

function world(b,name) {
  const r=b.rider;
  return new Vector3().copy(r.P[r.ix[name]]).applyMatrix4(b.body.matrixWorld);
}

let drift=0, cases=0;
for(const vehicle of ['bicycle','motorbike']) for(const side of [-1,1]) {
  const leg=side<0?'L':'R', other=side<0?'R':'L';
  for(const first of [true,false]) for(const hz of [20,30,60,120]) for(const resting of [0,1]) {
    const b=setup(vehicle,first), r=b.rider;
    b.v=resting?0:.12; b.plant=resting; b.pose();
    const hands=['handR','handL'].map(n=>r.P[r.ix[n]].clone());
    assert.ok(startReaction(b,{side,fore:0,v:7.1,kind:'car'}));
    let anchor, peak=0, height=0;
    for(let i=1;i<1.6*hz;i++) {
      const t=i/hz;
      // The bike is displaced a few centimetres while the shoe is down.
      b.x+=side*.12/hz;
      b.plant=1-(1-resting)*Math.exp(-6*t);
      advanceReaction(b,1/hz);
      b.pose(1/hz);
      b.group.updateMatrixWorld(true);
      for(const [j,n] of ['handR','handL'].entries())
        assert.ok(hands[j].distanceTo(r.P[r.ix[n]])<.00001,'grip drift');
      for(const L of ['R','L']) for(const [a,d] of [['uarm','farm'],['farm','hand'],['uleg','lleg'],['lleg','foot']]) {
        const length=r.P[r.ix[a+L]].distanceTo(r.P[r.ix[d+L]]);
        assert.ok(Math.abs(length-r.len(a+L,d+L))<.0001,'limb length');
      }
      const foot=world(b,'foot'+leg);
      if(t>=.26 && t<=.42) {
        assert.ok(-side*b.body.rotation.z>.07,'wrong lean');
        assert.ok(Math.abs(foot.y-.093)<.002,'missed ground');
        anchor??=foot;
        drift=Math.max(drift,foot.distanceTo(anchor));
        peak=Math.max(peak,-side*b.body.rotation.z);
      }
      if(t>.46 && t<.62) height=Math.max(height,foot.y);
      if(t>1.45) {
        assert.equal(b.impact,null);
        assert.ok(Math.abs(foot.y-.093)<.002,'switched foot at rest');
        assert.ok(world(b,'foot'+other).y>.13);
      }
    }
    assert.ok(peak>.13 && height>.127,'missing stumble or recovery step');
    for(let i=0;i<2*hz;i++) {
      advanceReaction(b,1/hz);
      b.update(1/hz,{go:1,turn:side,sprint:false});
    }
    assert.ok(b.v>1 && b.steer*side>0 && !b.supportFoot,'did not ride out');
    cases++;
  }
  // Check that the animation never owns the input axes, even at peak lean.
  {
    const b=setup(vehicle);
    startReaction(b,{side,fore:0,v:7.1});
    for(let i=0;i<20;i++) {
      advanceReaction(b,1/60);
      b.update(1/60,{go:0,turn:-side,sprint:false});
    }
    assert.ok(b.steer*side<0 && b.impact.stagger>.8);
    assert.ok(-side*b.body.rotation.z>.07);
  }
  for(const [v,speed] of [[1,0],[9,7]]) {
    const b=setup(vehicle);
    b.v=speed;
    startReaction(b,{side,fore:0,v});
    for(let i=0;i<60;i++) {
      advanceReaction(b,1/60);
      assert.equal(b.impact.catch,0,'unsafe foot dab');
      if(v<2)assert.equal(b.impact.stagger,0);
    }
  }
}
assert.ok(drift<.003);
console.log(cases,'left and right catches, first and third person, 20–120 Hz. Planted shoe drift (mm)',drift*1000);
console.log('Both grips held, limb lengths preserved, recovery step, acceleration and steering passed.');
let falls=0, min=Infinity, worst=[0];
for(const vehicle of ['bicycle','motorbike','skateboard']) for(const side of [-1,0,1]) {
  for(const first of [true,false]) for(const hz of [20,30,60,120]) {
    const b=setup(vehicle,first), r=b.rider;
    startReaction(b,{side,fore:side?0:-1,v:11,kind:'car'});
    assert.ok(b.impact.fall);
    let landed=false;
    for(let i=1;i<=4*hz;i++) {
      advanceReaction(b,1/hz);
      b.update(1/hz,{go:1,turn:1});
      b.group.updateMatrixWorld(true);
      if(!b.impact)continue;
      assert.equal(b.v,0);
      assert.ok(world(b,'head').y>.1);
      const hip=world(b,'hips');
      const t=i/hz;
      for(const L of ['R','L']) for(const [a,d] of [['uarm','farm'],['farm','hand'],['uleg','lleg'],['lleg','foot']]){
        const length=r.P[r.ix[a+L]].distanceTo(r.P[r.ix[d+L]]);
        assert.ok(Math.abs(length-r.len(a+L,d+L))<.0001,'limb length');
        for(const n of [a,d]){
          const y=world(b,n+L).y;
          min=Math.min(min,y);
        }
      }
      if(vehicle!=='skateboard' && t>1.68 && t<2.86){
        const {sign,base}=b.impact.fall;
        const err=r.P[r.ix[sign>0?'handL':'handR']].distanceTo(base.grip);
        if(err>worst[0])worst=[err,t,vehicle,side];
      }
      if(t>=.7 && t<1){
        landed=true;
        assert.ok(hip.y>.16 && hip.y<.25);
        assert.ok(world(b,'head').y<.56);
        assert.ok(Math.hypot(hip.x-b.x,hip.z-b.z)>1.3);
        for(const L of ['L','R'])assert.ok(world(b,'hand'+L).y<.48);
        assert.ok(!startReaction(b,{v:12,side:-side}),'restarted fall');
      }
    }
    assert.ok(landed && !b.impact && b.v>.25 && b.steer>0);
    falls++;
  }
  const b=setup(vehicle);
  startReaction(b,{v:12,side,glancing:true});
  assert.equal(b.impact.fall,null);
}
assert.ok(worst[0]<.002,'lost handlebar during lift');
assert.ok(min>.05,'limb went through pavement');
console.log(falls,'severe hits with release, landing, remount and drive tested at 20–120 Hz. Lowest limb joint (m)',min);
// The renderer opens a persistent MessageChannel for scheduling.
process.exit(0);
