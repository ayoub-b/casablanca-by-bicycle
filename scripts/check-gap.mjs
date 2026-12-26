import { strict as assert } from 'node:assert';
import { gapHeading, pushBike } from '../src/pass-gap.js';
import { Path } from '../src/city.js';

const city={clearance:(x,z,r)=>r};
const bike={x:0,z:0,v:0,yaw:0};
const goal={x:0,z:-9};
const life={cars:[],mopeds:[],people:[],departures:[],trams:[]};
const heading=()=>gapHeading(city,life,bike,goal);
assert.equal(heading(),0);
for(const key of ['people','departures','mopeds','cars']) {
  life[key]=[{X:0,Z:key==='cars'?-4.5:-2.1,dx:0,dz:-1,v:0,half:key==='cars'?2.1:.9}];
  const turn=heading();
  assert(turn!==null && Math.abs(turn)>.2,key);
  life[key]=[];
}
life.trams=[{s:36,v:0,path:new Path([-18,-3,18,-3])}];
const tramTurn=heading();
assert(tramTurn==null || Math.abs(tramTurn)>.2);
life.trams=[];
city.clearance=(x,z,r)=>Math.min(r,1-Math.abs(x));
life.cars=[{X:0,Z:-3,dx:0,dz:-1,v:0,half:2.1}];
assert.equal(heading(),null);
for(const hz of [20,30,60,120]) {
  const state={next:0};
  for(let i=0;i<2*hz;i++) {
    const input=pushBike(state,city,life,bike,goal,1/hz);
    assert(input.go===0 && input.turn===0);
    assert(!bike.onFoot && bike.x===0 && bike.z===0);
  }
  life.cars[0].off=true;
  let input;
  for(let i=0;i<hz;i++)input=pushBike(state,city,life,bike,goal,1/hz);
  assert(input.go>0 && input.turn===0);
  life.cars[0].off=false;
}
console.log('Detour for walkers, shoppers, trams and vehicles. Wait in a blocked lane, then restart at 20–120 Hz.');
life.cars=[];
city.clearance=(x,z,r)=>r;
const crossing={X:-2,Z:-1.6,stepVX:1.6,stepVZ:0};
life.people=[crossing];
assert(heading()>.2,'leave space on the side the pedestrian is walking towards');
crossing.wait=2;
assert.equal(heading(),0,'a waiting pedestrian on the pavement leaves the lane open');
console.log('Distinguished a walker entering the road from one waiting on the pavement.');
life.people=[];
for(const [width,vehicle,pass] of [
  [.50,'skateboard',true],[.57,'bicycle',true],[.57,'motorbike',false],
  [.76,'motorbike',true],[.76,'carrossa',false],[1.14,'carrossa',true]
]) {
  city.clearance=(x,z,r)=>Math.min(r,width-Math.abs(x));
  bike.vehicle=vehicle;
  assert.equal(heading()!==null,pass,vehicle);
}
console.log('Route recovery respects all four vehicle widths.');
