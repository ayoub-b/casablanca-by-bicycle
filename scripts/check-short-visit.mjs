import assert from 'node:assert/strict';
import {errand,staffShops} from '../src/errands.js';

for(const rate of [24,60,120])for(const direction of [1,-1]){
  const shop={type:4,x:0,z:0,dx:1,dz:0,yaw:0,seed:572,outer:true,display:true};
  const cast=[];
  const life={lastX:0,lastZ:0,footways:new Map(),departures:[],on:{people:1},city:{
    shops:[shop],roof:()=>0,railed:()=>false,open:()=>true,
    clearance:x=>Math.abs(x)>2.13?0:1,
    walks:{aim(){},over:[false],pavement(x,z){if(Math.sign(x)===direction)return {X:x+.5,Z:z,link:0,d:.5}}}
  }};
  staffShops(life.city,q=>{cast.push(q);q.size=1;q.ph=0;q.f=false;return q});
  const {staff}=shop;
  assert.ok(staff.compact && !staff.queued && staff.span===2.1);
  staff.arrival=0;
  let entered=false;
  for(let i=0;i<60*rate;i++){
    const t=i/rate;
    if(!entered&&life.departures.length===1){
      entered=true;
      const p={who:2,face:5,size:1,f:false,X:-1.67*direction,Z:-1.58,ph:.21,link:0};
      life.footways.set(Math.floor(p.X/2)*65536+Math.floor(p.Z/2),p);
    }
    for(const q of cast)errand(q,15,t,1/rate,life);
  }
  assert.equal(life.on.people,0);
  assert.equal(life.departures.length,2);
  assert.equal(life.departures[1].face,5);
  assert.ok(life.departures.every(w=>w.carry&&Number.isFinite(w.X+w.Z+w.ph)));
}
console.log('Two purchases with separate customers, both exits and 24/60/120 Hz passed');
