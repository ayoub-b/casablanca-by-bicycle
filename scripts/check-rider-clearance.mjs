// Exercise production driver movement and collision checks in small, repeatable
// traffic scenes. No rendering, no changes to the rider's collision response.
import assert from 'node:assert/strict';
import {Path} from '../src/city.js';
import {clearDelivery} from '../src/couriers.js';
import {resolveTraffic,courierOverlap} from '../src/impact.js';
globalThis.matchMedia=()=>({matches:false});
const {Life}=await import('../src/life.js');

function fixture(model,side,z,v,wet,width,kind=1) {
  const bike=model==='moped',bus=model==='bus';
  const path=new Path(bike?[-side,100*side,-side,-100*side]:[-100,z,100,z]);
  const x=bike?0:bus?-24:-8;
  const c={id:1,model,edge:{one:true,kind,w:width,len:200,path},dir:1,v,
    s:100+(bike?-side*z:x)+.2*v,X:x,Z:z,dx:bike?0:1,dz:bike?-side:0,
    yaw:bike?(side===1?0:Math.PI):Math.PI/2,half:bike?.9:bus?5.9:2.15,checkFare:100,cl:0};
  const world=Object.assign(Object.create(Life.prototype),{
    cars:bike?[]:[c],mopeds:bike?[c]:[],fleet:{[model]:[{}]},on:{},want:{},news:[],
    spare(){return false},unseen(){return true},yields:(c,v)=>v,time:{value:0},wet
  });
  const p={x:0,z:0,yaw:Math.PI/2,v:0,vehicle:'bicycle',startX:0,startZ:0,startYaw:Math.PI/2,steer:0};
  function step(dt) {
    const {x,z}=p;
    if(bike)world.moped(c,dt,p,p,true);
    else world.drive(c,dt,p,p,false,Math.sin(p.yaw),-Math.cos(p.yaw));
    assert.ok(x===p.x && z===p.z && !world.news.some(n=>n.k==='crash'),
      JSON.stringify({model,side,x,z,cx:c.X,cz:c.Z,v,wet,width}));
  }
  return {c,p,step};
}

function pivot(hz,sep,v,wet,side,phase,width) {
  const {c,p,step}=fixture('bus',side,sep*side,v,wet,width);
  for(let i=0;i<14*hz;i++){
    const t=i/hz;
    p.startYaw=p.yaw;
    const turn=phase===-1?0:Math.min(Math.PI*.5,Math.max(0,(t-phase)*1.65));
    p.yaw=Math.PI/2+turn*side;
    // The rider clears the lane after six seconds on a narrow road.
    if(t>6)p.z=p.startZ=-side*5;
    step(1/hz);
    if(c.X>9)return;
  }
  assert.fail('coach did not resume');
}

function merge(hz,sep,v,wet,side,change,width) {
  const {c,p,step}=fixture('sedan',side,sep*side,v,wet,width,0);
  p.v=6.4;
  let changed=false;
  for(let i=0;i<7*hz;i++){
    p.startX=p.x;
    p.x+=p.v/hz;
    if(!changed && c.X-p.x>change){
      changed=true;
      c.edge={...c.edge,path:new Path([-100,.8*side,100,.8*side])};
    }
    step(1/hz);
    if(c.X-p.x>9)return;
  }
  assert.ok(width<4 && c.X<p.x-3.2,'a car must pass or safely follow on a narrow street');
}

function crossing(hz,v,wet,side,phase,brakes) {
  const {c,p,step}=fixture('moped',side,side*2*v,v,wet,6);
  p.v=6.4;
  p.x=-p.v*(2+phase);
  for(let i=0;i<8*hz;i++){
    const t=i/hz;
    p.startX=p.x;
    if(brakes && t>1.6+phase && t<1.82+phase)p.v-=9/hz;
    p.x+=p.v/hz;
    step(1/hz);
    if(side*c.Z<-8)return;
  }
  assert.fail('scooter did not resume');
}

let pivots=0,merges=0,crossings=0;
for(const hz of [20,60])for(const wet of [false,true])for(const side of [-1,1]){
  for(const width of [7,3.2])for(const sep of [1.95,2,2.1,2.2,2.35,2.5])
    for(const v of [3,6,9])for(const phase of [-1,0,1.5,2,2.5]){
      pivot(hz,sep,v,wet,side,phase,width);
      pivots++;
    }
  for(const width of [8,3.6])for(const sep of [2.05,2.4,2.7])
    for(const v of [10,13])for(const phase of [-2,-1,0,1,2,3]){
      merge(hz,sep,v,wet,side,phase,width);
      merges++;
    }
  for(const v of [7.8,9.5])for(let i=-12;i<=12;i++)for(const brakes of [true,false]){
    crossing(hz,v,wet,side,i*.05,brakes);
    crossings++;
  }
}
console.log({busPasses:pivots,merges,scooterCrossings:crossings});

// The courier guard and the real stationary impact model must agree,
// including at the wheel corners missed by the three circular probes.
const world={city:{clearance:(x,z,r)=>r},cars:[],mopeds:[],people:[],departures:[],trams:[]};
let samples=0;
for(let i=0;i<24;i++)for(let j=-20;j<=20;j++)for(let k=-20;k<=20;k++){
  const yaw=i*Math.PI/12,x=j*.1+.002,z=k*.1-.0003;
  const c={X:x,Z:z,yaw,prevX:x,prevZ:z,prevYaw:yaw,v:0,half:.9};
  const p={x:0,z:0,yaw:0,startX:0,startZ:0,startYaw:0,v:0,vehicle:'bicycle'};
  const blocked=courierOverlap(p,x,z,Math.sin(yaw),-Math.cos(yaw));
  const clear=clearDelivery(world,c,p,x,z,yaw);
  const contact=!!resolveTraffic(p,c,.05,[]);
  assert.equal(blocked,contact);
  assert.ok(!contact || !clear);
  samples++;
}
console.log(samples,'courier poses checked against the physical contact model');
process.exit(0);
