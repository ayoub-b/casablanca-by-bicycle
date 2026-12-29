import {readFileSync as file} from 'node:fs';
import assert from 'node:assert/strict';
import {City,Path} from '../src/city.js';
import {streetViews} from '../src/find.js';
import {survey,destination} from '../src/address-book.js';
import {nearbySight,openSight,visible,labelOf} from '../src/ride-sights.js';
import {glance,followGlance,preset,rotate,updateLook,viewFragment,attachView} from '../src/free-look.js';
import {routingTable} from '../src/itinerary.js';
import {planVia,markVia} from '../src/waypoint.js';
const get=name=>file(new URL('../data/'+name,import.meta.url));
const city=new City(JSON.parse(get('city.json'))),all=survey(city);
const active=(b)=>new Map([...all.values()].map(s=>[s,Math.hypot(s.x-b.x,s.z-b.z)]).filter(row=>row[1]<66).sort((a,b)=>a[1]-b[1]).slice(0,5));
for(const street of streetViews){
 const b={...street.arrival,v:0,steer:0},loaded=active(b),p=nearbySight(city,b,loaded,b.yaw);
 assert.equal(p?.key,street.slug);assert.equal(labelOf(p,'ar'),street.ar);
 const g={id:null,yaw:0,up:0};
 glance(g,p);followGlance(g,b,b.yaw,true,1/60,true);
 const delta=Math.atan2(p.x-b.x,b.z-p.z)-b.yaw-g.yaw;
 assert.ok(Math.cos(delta)>.99999,street.slug);
 for(let i=0;i<200;i++)followGlance(g,b,b.yaw,true,1/60,true);
 assert.ok(g.glance);
 const url=viewFragment(33.55,-7.60,b.yaw,g,'first'),mapped={x:b.x,z:b.z};
 attachView(mapped,url,city);
 assert.equal(mapped.camera,'first');
 assert.ok(Math.abs(mapped.lookYaw-g.yaw)<.0001);
 b.v=6;
 for(let i=0;i<150;i++){followGlance(g,b,b.yaw,true,1/60,true);updateLook(g,1/60,b.v)}
 assert.equal(g.glance,null);assert.equal(g.yaw,0);assert.equal(g.up,0);
 glance(g,p);rotate(g,.12,.08);assert.equal(g.glance,null);assert.ok(Math.abs(g.yaw-.12)<1e-10);
 glance(g,p);preset(g,'rear',true);assert.equal(g.glance,null);assert.equal(g.yaw,Math.PI);
}
const fake=s=>({solid:{near(x,z,r,f){f(s)}}}),b={x:0,z:0},p={x:10,z:1};
{
  const pts=Float32Array.of(6,-1,6,2),seg=[...pts,Math.fround(.15)];
  const test={...fake(seg),walls:[{pts}]};
  assert.ok(openSight(test,b,{...p,height:4}));
  assert.ok(!openSight(test,b,{...p,height:2}));
  for(const field of [{hedge:true},{gate:true},{seed:0},{pts:Float32Array.of(6,-1,6,3)}])
    assert.ok(!openSight({...fake(seg),walls:[{pts,...field}]},b,{...p,height:6}));
}
assert.ok(!openSight(fake([1,-.5,1,.6,0]),b,p));
assert.ok(!openSight(fake([9.7,.96,9.7,.98,0]),b,p));
assert.ok(openSight(fake([10,-2,10,2,0]),b,p));
assert.ok(openSight(fake([12,-2,12,2,0]),b,p));
assert.ok(!openSight(fake([-2,-.2,12,1.2,0]),b,p));
const shop=all.get(341),spot=destination(city,shop);
const frame=nearbySight(city,{...spot.arrival,v:0},new Map([[shop,{}]]),spot.arrival.yaw);
assert.equal(frame?.key,341);
assert.ok(Math.hypot(frame.x-spot.x,frame.z-spot.z)<.001);
assert.equal(visible(city,spot.arrival,frame,new Map()),false);
const G=routingTable(get('network/routing.bin'),JSON.parse(get('network/starts.json'))),budget=get('network/via.bin');
const plan=await planVia('ww','wz','ww',(a,b)=>G.lookup(parseInt(a,36),parseInt(b,36)),budget.buffer.slice(budget.byteOffset,budget.byteOffset+budget.byteLength));
const ride=markVia(new Path(plan.points),plan.viaIndex);
let selected=0;
for(let s=0;s<ride.length;s+=4){
 const b=ride.at(s);b.v=6;b.yaw=Math.atan2(b.dx,-b.dz);b.steer=0;ride.passVia(b);
 const before=ride.archiveStation(),state={...b};
 const p=nearbySight(city,b,active(b),b.yaw);
 if(p){
  const g={id:null,yaw:0,up:0};glance(g,p);
  for(let i=0;i<180;i++){followGlance(g,b,b.yaw,false,1/60,false);updateLook(g,1/60,b.v)}
  assert.equal(g.glance,null);assert.ok(Math.abs(g.yaw)<.01);selected++;
 }
 assert.equal(ride.archiveStation(),before);assert.deepEqual(state,b);
}
assert.ok(selected>0);assert.equal(ride.leg,2);assert.ok(ride.mayFinish(ride.at(ride.length)));
console.log({landmarks:streetViews.length,selected,loop:plan.id,leg:ride.leg});

// Mini-map uses the world camera yaw. A rider looking 90° right while
// travelling east sees a south-pointing arc and an east-pointing arrow.
globalThis.matchMedia=()=>({matches:false});
const {Maps}=await import('../src/map.js');
const turns=[],arcs=[];
const c=new Proxy({rotate(a){turns.push(a)},arc(...args){arcs.push(args)}},{get:(t,k)=>t[k]??(()=>{})});
const mini={width:148,height:148,clientWidth:148,getContext:()=>c};
let arrow;
const m=Object.assign(Object.create(Maps.prototype),{sheet:{},follow(){},localSheet(){},route(){},size(){return 1},arrow(g,x,z,a){arrow=a}});
m.mini(mini,{x:0,z:0,yaw:Math.PI/2},null,null,new Set(),null,null,Math.PI,.4,{x:50,z:-8});
assert.equal(arrow,Math.PI/2);
assert.deepEqual(turns,[-Math.PI/2,Math.PI]);
assert.ok(arcs.some(([x,z])=>x===50&&z===-8));
assert.ok(arcs.some(([, ,r])=>r===31));
turns.length=arcs.length=0;
m.mini(mini,{x:0,z:0,yaw:Math.PI/2},null,null,new Set(),null,null,Math.PI/2,.4,null);
assert.deepEqual(turns,[-Math.PI/2]);
