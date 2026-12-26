import { strict as assert } from 'node:assert';
import { Path } from '../src/city.js';
import { hail, fareSpeed, board, cancelFare } from '../src/petit-taxi.js';
import { jointAt } from '../src/body-language.js';
import { errand } from '../src/errands.js';

for(const model of ['taxi','uno'])for(const hz of [20,30,60,120])for(const dir of [-1,1]){
  const edge={w:7.5,len:100,path:new Path([0,0,100,0])};
  const c={edge,model,dir,dx:dir,dz:0,X:50-22*dir,Z:1.65*dir,s:28,yaw:dir*Math.PI/2,v:8.5};
  const q={X:50,Z:5*dir,link:0,ph:.21,seeking:true,carry:true,size:1,pace:1.22,yaw:0};
  const bike={x:57,z:12,v:0,yaw:0};
  const city={walks:{over:[false]},clearance:()=>2,railed:()=>false};
  const life={city,departures:[q],cars:[c],mopeds:[],stride:()=>1.32,
    time:{value:0},show(actor,eye,yaw,pose,y=0){
      assert.equal(actor,q);assert(Number.isFinite(q.X+q.Z+yaw+pose+y));
    }};
  for(const stop of [()=>city.railed=()=>true,()=>city.walks.over[0]=true,()=>bike.x=50]){
    stop();
    if(bike.x===50)bike.z=2*dir;
    hail(life,c,bike);
    assert(!q.fare);
    city.railed=()=>false;city.walks.over[0]=false;bike.x=57;bike.z=12;
  }
  hail(life,c,bike);
  assert(q.fare && q.fare.c===c);
  const dt=1/hz;
  let opens=0,audio=0,waiting=0;
  for(let i=0;i<20*hz;i++) {
    life.time.value+=dt;
    const f=c.fare;
    assert(f,'lost passenger');
    if(f.stage==='gap' && f.t>1.3 && waiting<hz) {
      life.mopeds=[{X:c.X-5*dir,Z:1.9*dir,v:6,dx:dir,dz:0,half:.9}];
      waiting++;
    } else life.mopeds=[];
    const want=fareSpeed(life,c,bike,dt,10);
    if(life.mopeds.length)assert.equal(want,0);
    c.v+=Math.min(3*dt,Math.max(-8*dt,want-c.v));
    c.X+=c.v*dt*dir;
    c.Z+=((1.65+(c.dodge||0))*dir-c.Z)*Math.min(1,dt*1.6);
    const x=q.X,z=q.Z;
    board(life,q,bike,bike,dt);
    assert(Math.hypot(q.X-x,q.Z-z)<Math.max(.09,dt*11));
    if(f.open>.95)opens++;
    if(life.door){audio++;life.door=null}
    if(f.stage==='ride' && Math.abs(c.X-50)>12)break;
    if(f.stage==='approach' || f.stage==='sit')assert(c.v<.1);
  }
  assert.equal(q.fare.stage,'ride');
  assert(opens>hz && waiting===hz && audio===1);
  assert(q.carry && q.fare.lap===1 && q.passenger && Math.abs(Math.abs(q.Z-c.Z)-.35)<.0001);
  cancelFare(c);
  assert(!c.fare && !q.fare);
}
console.log('16 taxi pickups, both directions, 20–120 Hz. Passenger, door, latch, gap and release passed.');
const data=Float32Array.of(0,4,10,20);
assert.equal(jointAt(data,1,0,2,.75,.5,.5),8.5);
const shop={type:1,x:0,z:0,dx:1,dz:0,seed:3,yaw:0,sold:0,changeStock(n){this.sold=n}};
const seller={shop,x:0,z:0,ph:0,yaw:0}, q={shop,visit:1,x:0,z:-1.6,yaw:3.14,f:true,ph:.2,size:1};
shop.staff={seller,sign:1,span:3.5,pace:1};
for(let i=0;i<4;i++){
  const start=50+i*25;
  Object.assign(q,{start,lastVisit:start,vacant:false});
  for(let t=0;t<22;t+=.05)errand(q,15,start+t,.05);
  assert.equal(shop.sold,i+1);
}
for(let t=155;t<161;t+=.05)errand(seller,15,t,.05);
assert.equal(shop.sold,0);
console.log('Bag interpolation, four distinct purchases and paced replenishment passed.');
