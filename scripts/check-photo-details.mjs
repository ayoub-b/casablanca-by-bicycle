import {readFileSync as file} from 'node:fs';
import {strict as assert} from 'node:assert';
import {City,Path} from '../src/city.js';
import {linkDistrict} from '../src/atlas.js';
import {routingTable} from '../src/itinerary.js';
import {planVia,markVia} from '../src/waypoint.js';
import {trackwork,trackStops} from '../src/static-tram.js';
import {survey} from '../src/address-book.js';
import {subjectName} from '../src/loop-photos.js';
import {locations,hint,onRide} from '../src/ride-book.js';
import {aimState} from '../src/shutter.js';
import {studied} from '../src/promenade.js';
import {detailsOnRide,clue} from '../src/photo-details.js';

const read=k=>file(new URL('../'+k,import.meta.url));
const json=k=>JSON.parse(read(k+'.json')),f=k=>read('data/network/'+k+'.bin'),load=k=>json('data/network/'+k);
const index=new Map(locations(json('facades/reseau')).map(p=>[p.id,p]));
const book=load('starts'),raw=json('data/city'),all=[[0,0,35000]];
linkDistrict(raw,{parts:book.keys.map(load),shore:load('shore'),profiles:load('profiles'),
 estates:load('west'),verges:load('verges'),trackwork:trackwork(load('trackwork'),all),path:all});
const city=new City(raw,true);survey(city);
trackStops(city,[],[],[],()=>{});
city.roof(0,0);city.roofLimit=128;
const data=f('via'),budget=data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength);
const graph=routingTable(f('routing'),book),pair=(a,b)=>graph.lookup(parseInt(a,36),parseInt(b,36));
const courses='1c9-15e-1c9 15f-dk-15f wi-1mj-wi sr-5z-sr 4z-is-4z 1gh-m2-1gh 79-1jt-79 1np-10m-1np is-oq-is x6-e3-x6 a8-6t-a8 yf-59-yf 1ok-5x-1ok hu-1mo-hu e3-1mc-e3 18u-up-18u'.split(' ');
let count=0,cost=0,left=0,right=0,keyCount=new Set(),album=0,archive=0,maxGap=0,forward=0;
for(const id of courses){
 const route=await planVia(...id.split('-'),pair,budget);
 assert.ok(!route.reason,route.reason);
 const path=markVia(new Path(route.points),route.viaIndex),initial=path.archiveStation();
 const refs=onRide(Array.from(index.values()),path),slug='traversee-'+id;
 const small=detailsOnRide(path,index,city,0);
 assert.ok(small.length&&small.length<=3,id);
 assert.equal(detailsOnRide(path,index,city,0,'traversee-wrong',refs).length,small.length);
 const before=process.cpuUsage();
 const shots=detailsOnRide(path,index,city,0,slug,refs),elapsed=process.cpuUsage(before);
 cost+=elapsed.user+elapsed.system;
 assert.equal(path.archiveStation(),initial);
 assert.ok(shots.length>=5&&shots.length<=10,id);
 const mid=path.length*.51;
 const remaining=detailsOnRide(path,index,city,mid,slug,refs);
 assert.ok(remaining.every(p=>p.s>=mid-12)&&remaining.length,id);
 const marks=[0,...shots.map(p=>p.s),path.length];
 maxGap=Math.max(maxGap,...marks.slice(1).map((s,i)=>s-marks[i]));
 assert.ok(maxGap<=2000,id+' '+maxGap);
 for(const p of shots){
  const pt=path.at(p.s),head={yaw:p.yaw,up:0},rider={x:p.x,z:p.z,v:0,...head};
  assert.ok(p.circuit);
  if(p.id){
   const b={...pt,v:0,yaw:p.yaw,up:0};
   assert.ok(index.has(p.id)&&!p.detail&&hint([p],new Set(),b)?.ready,p.id);
   assert.equal(aimState(p,b,b),4);count++;archive++;continue;
  }
  assert.ok(Math.hypot(pt.x-p.x,pt.z-p.z)<.01);
  const bearing=Math.atan2(pt.dx,-pt.dz);
  if(p.prompt!==0)assert.equal(p.prompt,Math.sin(p.yaw-bearing)>0?2:1);
  if(p.prompt===1)left++;else if(p.prompt===2)right++;else forward++;
  assert.equal(aimState(p,rider,head),4);
  assert.equal(aimState(p,{...rider,v:3},head),-1);
  assert.notEqual(aimState(p,rider,{...head,yaw:head.yaw+Math.PI}),4);
  assert.equal(hint([p],new Set(),rider)?.ready,true);
  assert.equal(aimState(p,{...rider,x:p.x+15},head),-1);
  const wall={...p,city:{solid:{near(x,z,r,visit){
    const dx=p.wall.x-p.x,dz=p.wall.z-p.z;
    visit([x-dz,z+dx,x+dz,z-dx,0]);
  }}}};
  assert.equal(aimState(wall,rider,head),-1);
  assert.equal(studied(p,[{walk:id+'/'+p.key}],id),true);
  assert.equal(studied(p,[{id:p.detail}],id),false);
  assert.ok(!p.id);
  for(const lang of ['fr','en','ar'])assert.ok(clue(p.detail,lang)||subjectName(p,lang),p.topic);
  count++;if(p.detail){keyCount.add(p.detail);album++}
 }
 console.log(id,shots.map(p=>(p.id||p.detail||p.topic)+'@'+Math.round(p.s)).join(' '));
}
console.log({courses:courses.length,count,maxGap,album,archive,left,right,forward,unique:keyCount.size,cpuMs:cost/1000});
process.exit(0);
