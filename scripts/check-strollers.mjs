import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {Walks} from '../src/walks.js';
import {walkingCapacity,placeWalker} from '../src/strollers.js';
import {respond} from '../src/encounters.js';

registerHooks({resolve(s,context,next) {
  if(s==='three')return {shortCircuit:true,url:new URL('../vendor/three.module.js',import.meta.url).href};
  return next(s,context);
}});
globalThis.matchMedia=()=>({matches:false});
const {Life}=await import('../src/life.js');
const walks=new Walks({points:[0,0,0,-960],links:[0,2],zebra:[],spots:[]});
const city={walks,atlas:true,clearance:()=>.4,roof:()=>0};
const p={x:4,z:-10,yaw:0,v:0,vehicle:'bicycle'};
assert.equal(walkingCapacity(city,p,170),12);
assert.equal(walkingCapacity({...city,atlas:null},p,170),170);

for(const rate of [24,60,120]){
  const life=Object.assign(Object.create(Life.prototype),{
    city,footways:new Map(),time:{value:0},news:[],on:{people:2},want:{people:2},
    stride:()=>1.3,show(){},r:()=>.87
  });
  const a={who:2,face:2,ph:.19,pace:1.04}, b={who:3,face:5,ph:121.82,pace:1.43};
  for(const q of [a,b])Object.assign(q,{link:0,from:0,to:1,s:10,len:96,dx:0,dz:-1,yaw:0});
  assert.ok(placeWalker(life,a,0,-10));
  life.r=()=>.27;
  city.clearance=()=>.2;
  assert.ok(!placeWalker(life,b,0,-10),'no room for a companion');
  city.clearance=()=>.4;
  assert.ok(placeWalker(life,b,0,-10));
  assert.ok(b.s>9&&b.s<10,'phase wraps safely after reuse');
  assert.equal(a.stroll,b);
  assert.equal(b.stroll,a);
  assert.ok(!placeWalker(life,{...b},0,-10),'no third person inside the pair');
  let gazeA=false,gazeB=false,stagger=false;
  for(let i=0;i<4*rate;i++){
    life.time.value=i/rate;
    life.footways.clear();
    for(const q of [a,b]){
      const key=Math.floor(q.X/2)*65536+Math.floor(q.Z/2);
      q.behind=life.footways.get(key);
      life.footways.set(key,q);
    }
    for(const q of [a,b])life.walk(q,1/rate,p,p,false,false,0,-1);
    gazeA ||= a.look<-.15;
    gazeB ||= b.look>.15;
    stagger ||= a.look<-.15&&!(b.look>.15);
    const d=Math.hypot(a.X-b.X,a.Z-b.Z);
    assert.ok(d>.65&&d<1.3);
  }
  assert.ok(gazeA&&gazeB&&stagger,'friends glance in turn');
  assert.equal(life.news.length,0);
  const rider={...p,x:a.X-.32,z:a.Z+.22,v:1.1};
  for(let i=0;i<3;i++)life.walk(a,1/rate,rider,rider,false,false,0,-1);
  assert.deepEqual(life.news.map(e=>e.k),['brush']);
  assert.equal(life.news[0].person,a);
  assert.ok(a.notice>0&&!a.stroll&&!b.stroll);
  assert.equal(respond(a,'brush',12,1.1),'touch');
  assert.ok(a.encounter.wary>12&&!b.encounter);
  assert.equal(a.face,2);
  assert.equal(b.face,5);
  city.clearance=()=>.02;
  const behindWall={X:rider.x+.35,Z:rider.z-.28};
  life.react(behindWall,{...rider,v:6},1/rate,.45,false);
  assert.equal(life.news.length,1,'no cloth noise or warning through a barrier');
  city.clearance=()=>.4;
}
console.log('Pavement capacity, paired walking, delayed glances and individual contact memory passed at 24/60/120 Hz.');
process.exit(0);
