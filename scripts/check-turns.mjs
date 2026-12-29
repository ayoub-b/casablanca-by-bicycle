// Regression tests for circulation at lane changes and junctions.
// Run with node scripts/check-turns.mjs. No GPU or game startup required.
import assert from 'node:assert/strict';
import {Path} from '../src/city.js';
import {turnPoint,scanTurns,turnAhead} from '../src/road-turn.js';
import {pushBike} from '../src/pass-gap.js';
import {mergeOffset} from '../src/traffic.js';
globalThis.matchMedia=()=>({matches:false});
const {Life}=await import('../src/life.js');
const city={clearance:(x,z,r)=>r};
const world=Object.assign(Object.create(Life.prototype),{city});

function lane(c){
  const e=c.edge;
  return c.half<1.2?Math.max(1,e.w*(e.one?.32:.5)-1):e.one?0:Math.min(e.w*.22,3.2);
}

function drive(hz,speed,a,b,angle,bike,pause){
  const dt=1/hz;
  const c={edge:a,dir:1,car:true,s:8,v:speed,half:bike?.9:2.15,dx:1,dz:0,yaw:Math.PI*.5,
    plan:{edge:b,dir:1,cosine:Math.cos(angle)}};
  c.X=-12;c.Z=lane(c);
  let halted=0,reverse=0,worstYaw=0,active=false,paused=0,stopped=false,stillYaw=0;
  for(let i=0;i<20*hz;i++){
    if(c.edge===a && c.s>=17 && pause && !stopped){
      stopped=true;paused=2*hz;
    }
    c.v=paused-->0?0:speed;
    const x=c.X,z=c.Z,yaw=c.yaw;
    world.step(c,dt,c.v,lane(c));
    if(c.turn)active=true;
    const distance=Math.hypot(c.X-x,c.Z-z);
    assert.ok(Number.isFinite(distance+c.s+c.yaw));
    assert.ok(distance<=(c.v*1.35+.05)*dt+.00001,'normal step speed limit');
    if(c.v>1.5 && distance<.15*dt)halted++;else halted=0;
    assert.ok(halted<=2*hz,'under power without displacement');
    reverse+=Math.max(0,-(c.X-x)*Math.sin(c.yaw)+(c.Z-z)*Math.cos(c.yaw));
    worstYaw=Math.max(worstYaw,Math.abs(c.yaw-yaw)/dt*180/Math.PI);
    if(c.v===0)stillYaw+=Math.abs(c.yaw-yaw)*180/Math.PI;
    if(c.edge===b && c.s>12){
      assert.ok(!c.turn,'connector released on the outgoing road');
      return {active,worstYaw,reverse,stillYaw};
    }
    if(c.s>=a.len && c.edge===a)world.next(c);
  }
  assert.fail('failed to leave junction within 20 s');
}

let total=0;
const peaks=[];
for(const hz of [20,60])for(const speed of [2,4.1,6])
for(const degrees of [-105,-90,-60,60,90,105])for(const one of [0,1])for(const next of [0,1])
for(const bike of [true,false])for(const pause of [false,true])for(const [wa,wb] of [[7,10],[10,7],[13.4,10.3]]){
  const angle=degrees*Math.PI/180;
  const a={path:new Path([-20,0,0,0]),w:wa,one,len:20};
  const b={path:new Path([0,0,20*Math.cos(angle),20*Math.sin(angle)]),w:wb,one:next,len:20};
  const stats=drive(hz,speed,a,b,angle,bike,pause);
  total++;
  if(!stats.active)continue;
  peaks.push(stats.worstYaw);
  assert.ok(stats.stillYaw<.001,'rotation while waiting');
  assert.ok(stats.reverse<.02,'reversing into the new lane');
  assert.ok(stats.worstYaw<100,'abrupt turn');
}
peaks.sort((a,b)=>a-b);
assert.ok(peaks.length>total*.9,'coverage across width and direction changes');
console.log(total,'turns,',peaks.length,'smooth connectors, median peak yaw',peaks[peaks.length>>1].toFixed(1),'deg/s');

// Traffic lights and real stalls are different. Do not silently force a
// stranded actor through the queue or release a failed link repeatedly.
const edge={path:new Path([-20,0,0,0]),w:7,len:20};
const out={path:new Path([0,0,0,20]),w:7,len:20};
const plan={edge:out,dir:1,cosine:0};
for(const hz of [20,30,60,120]){
  const c={car:true,half:.9,X:-4,Z:2.5,v:0,edge,dir:1,s:16,plan};
  const same=[c.X,c.Z,c.s];
  for(let i=0;i<15*hz;i++)assert.ok(turnPoint(city,c,2.5,{},1/hz));
  c.v=3;
  for(let i=0;i<hz*2+2;i++)turnPoint(city,c,2.5,{},1/hz);
  assert.equal(c.turn,null);
  assert.equal(turnPoint(city,c,2.5,{},1/hz),false);
  assert.deepEqual([c.X,c.Z,c.s],same);
  assert.equal(c.v,3);
  c.checkedTurn=null;
  assert.equal(turnPoint({clearance:()=>0},c,2.5,{},1/hz),false,'wall on the arc');
}

// During a bus overtake the correction must not disappear as the angle
// between the road and the bicycle passes 20 degrees.
const bus={edge:{...edge,w:9},s:14,dir:1,X:-6,Z:-2,model:'bus',half:5.9};
const rider={vehicle:'bicycle',x:0,z:0};
let previous;
for(let degrees=0;degrees<=45;degrees+=.25){
  rider.yaw=Math.PI/2+degrees*Math.PI/180;
  const offset=mergeOffset(bus,rider,0);
  if(degrees===0)assert.ok(offset<-2);
  if(previous!==undefined)assert.ok(Math.abs(offset-previous)<.06);
  previous=offset;
}
assert.equal(previous,0);
console.log('Long stops, fallback under power, wall rejection and bus clearance passed.');
// Looking ahead must never drive an actual vehicle, plan a new turn,
// consume random decisions or grant any right of way.
const scooter={car:true,half:.9,X:-4,Z:2.5,v:3,dx:1,dz:0,yaw:Math.PI/2,edge,dir:1,s:16,plan};
world.step(scooter,.05,scooter.v,2.5);
const before=JSON.stringify(scooter);
const traffic=Object.assign(Object.create(Life.prototype),{city,cars:[],mopeds:[scooter]});
const player={x:-6,z:2.5};
assert.equal(scanTurns(traffic,player),1);
assert.ok(turnAhead(1,Math.PI/2,5)<1.5,'predicted approach');
assert.equal(turnAhead(1,-Math.PI/2,5),9,'riding away from the turn');
assert.equal(scanTurns(traffic,{x:200,z:200}),0);
assert.equal(JSON.stringify(scooter),before);

// A stopped rider should not target a side street beyond the bounds
// of the route. Wait while a narrow passage is genuinely impassable.
const blocked={clearance:(x,z,r)=>Math.min(r,.8-Math.abs(x))};
const life={cars:[{X:0,Z:-3,dx:0,dz:-1,v:0,half:2.1}],mopeds:[],people:[],departures:[],trams:[]};
const queue={route:new Path([0,8,0,-30]),s:8,next:0,crossing:true};
const person={x:0,z:0,yaw:0,v:0,vehicle:'bicycle'};
const goal=queue.route.at(17);
for(let i=0;i<130;i++){
  const control=pushBike(queue,blocked,life,person,goal,.05,8+.35*Math.sin(i*.15));
  assert.equal(control.go,0);
}
assert.equal(queue.via,null,'never target a side street through the queue');
assert.ok(queue.bound?.segments?.length && queue.bound.limit<=3.35**2,
  'the crossing detour stays in the curved route corridor');
life.cars.length=0;
let moving=false;
for(let i=0;i<20;i++) moving ||= pushBike(queue,blocked,life,person,goal,.05,8).go>0;
assert.ok(moving,'resume as soon as the real lane opens');
pushBike(queue,blocked,life,person,goal,.05,10);
assert.equal(queue.via,null,'real progress restores the original objective');
console.log('Turn forecasts leave vehicles unchanged. Recovery still waits for a real opening.');
// Check the leading bumper, not the centre of a 12 m bus. A cyclist
// waiting beside the exit must leave enough road for normal departure.
for(const hz of [20,30,60])for(const wet of [false,true]){
  const edge={path:new Path([-100,0,0,0]),len:100,w:10,kind:1,one:1};
  const out={path:new Path([0,0,0,100]),len:100,w:10,kind:1,one:1};
  const c={id:1,model:'bus',edge,dir:1,v:5,s:84,X:-17,Z:0,dx:1,dz:0,yaw:Math.PI/2,half:5.9,
    checkFare:100,cl:0,car:true,plan:{edge:out,dir:1,cosine:0}};
  const life=Object.assign(Object.create(Life.prototype),{city,cars:[c],mopeds:[],fleet:{bus:[{}]},
    on:{},want:{},news:[],people:[],departures:[],trams:[],tram:999,time:{value:0},wet,
    spare(){return false},unseen(){return true},yields:(c,v)=>v});
  const p={vehicle:'bicycle',x:0,z:4,v:0,yaw:Math.PI};
  const tick=()=>{life.time.value+=1/hz;life.drive(c,1/hz,p,p,true,0,1);};
  for(let i=0;i<10*hz;i++)tick();
  assert.ok(c.X+c.half<=-.20 && c.v<.05,'wait before entering the junction');
  // The rider clears the lane with normal forward motion.
  for(let i=0;i<6*hz;i++){p.v=Math.min(4,p.v+2/hz);p.z+=p.v/hz;tick();}
  assert.ok(c.edge===out && c.v>1,'the bus must resume after the rider leaves');
}
console.log('Bus clearance and restart passed at 20, 30 and 60 Hz.');
// Approach a real dead end using the same segment in reverse. A one-way
// exit and a through connection must not inherit the low-speed limit.
for(const half of [.9,2.15,5.9])for(const wet of [false,true]){
  const edge={path:new Path([-100,0,0,0]),len:100,w:10,kind:1,one:0};
  const life=Object.assign(Object.create(Life.prototype),{city,wet});
  const c={edge,s:90,dir:1,v:7,half,plan:{edge,dir:-1,cosine:-1}};
  const first=life.approach(c,()=>true,11);
  c.s=100;
  const last=life.approach(c,()=>true,11);
  assert.ok(first>last && Math.abs(last-1.65)<1e-8);
  life.next(c);
  assert.equal(c.dir,-1);
  assert.equal(c.s,0);
  assert.equal(life.approach(c,()=>true,11),last,'no acceleration spike at the turn');
  c.s=1;
  assert.ok(life.approach(c,()=>true,11)>last);
  c.s=20;
  assert.equal(life.approach(c,()=>true,11),11);
  c.s=100;
  c.plan={edge,dir:1,cosine:-1,exit:true};
  assert.ok(life.approach(c,()=>true,11)>last);
  life.next(c);
  assert.ok(c.off);
}
console.log('Dead-end braking, recovery and one-way exits passed.');
// A pair of one-way 7 m carriageways may be the only legal exit for
// a bus on a connector. Never use an inbound lane, railway or footpath.
{
  const path=new Path([0,-10,0,0]);
  const e={a:0,b:1,path,len:path.length,w:11,kind:1,one:0};
  const exit={a:1,b:2,path:new Path([0,0,12,0]),len:12,w:7,kind:1,one:1};
  const inbound={...exit,a:3,b:1,path:new Path([-12,0,0,0])};
  for(const [allowed,road] of [[true,exit],[false,{...exit,w:6.5}],[false,{...exit,rail:true}],[false,{...exit,kind:4}]]){
    const c={model:'bus',edge:e,dir:1,s:2,half:5.9};
    const life=Object.assign(Object.create(Life.prototype),{city:{adj:[[],[e,inbound,road]]},r:()=>.1,wet:false});
    life.approach(c,q=>q.w>7,9);
    assert.equal(c.plan.edge,allowed?road:e);
    assert.equal(c.plan.dir,allowed?1:-1);
  }
  const car={model:'taxi',edge:e,dir:1,s:2,half:2.15};
  const life=Object.assign(Object.create(Life.prototype),{city:{adj:[[],[e,inbound,exit]]},r:()=>.1,wet:false});
  life.approach(car,q=>q.w>7,9);
  assert.equal(car.plan.edge,e,'do not broaden ordinary vehicle access');
}
console.log('Bus continuity and legal direction verified.');
// A vehicle on the outgoing segment may occupy the same curved lane
// even when it is off the straight approach line.
{
  const a={},b={},out={};
  a.len=b.len=100;
  const c={id:1,X:-5,Z:0,dx:1,dz:0,v:7,s:95,half:2.15,edge:a,dir:1,plan:{edge:out,dir:1}};
  const lead={id:2,X:0,Z:2.2,dx:0,dz:1,v:0,s:2.2,half:2.15,edge:out,dir:1};
  const life=Object.assign(Object.create(Life.prototype),{cars:[c,lead],wet:false});
  assert.ok(life.behind(c,10)<2,'brake for a stopped car behind the bend');
  lead.s=26;
  assert.equal(life.behind(c,10),10,'the lane has cleared');
  // Two lanes converge. Only the driver farther from the join gives way.
  Object.assign(c,{X:-10,s:90,v:9});
  Object.assign(lead,{X:-3,Z:3,dx:1,dz:0,v:4,edge:b,s:97,plan:{edge:out,dir:1}});
  assert.ok(life.behind(c,10)<7,'a merging driver is closer');
  assert.equal(life.behind(lead,10),10,'the leading vehicle may merge');
  lead.plan.dir=-1;
  assert.equal(life.behind(c,10),10,'opposite exits are independent');
}
console.log('Curve following, merge priority and queue release passed.');
process.exit(0);
