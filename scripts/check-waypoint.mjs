import fs from 'node:fs';
import assert from 'node:assert/strict';
import {Path} from '../src/city.js';
import {Directions} from '../src/directions.js';
import {routingTable} from '../src/itinerary.js';
import {planVia,nearPlace,markVia,alternate} from '../src/waypoint.js';
import {crossing} from '../src/crossing.js';
import {locations,onRide,readEntries,writeEntries} from '../src/ride-book.js';

const root=new URL('../',import.meta.url),file=k=>fs.readFileSync(new URL(k,root)),json=k=>JSON.parse(file(k+'.json'));
const cache=new Map(),read=k=>{
  if(!cache.has(k))cache.set(k,json('data/network/'+k));
  return cache.get(k);
};
const data=file('data/network/via.bin');
const budget=data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength);
const G=routingTable(file('data/network/routing.bin'),read('starts'));
const pair=(a,b)=>G.lookup(parseInt(a,36),parseInt(b,36));
const via=(a,v,b)=>planVia(a,v,b,pair,budget);
const full=process.argv.includes('--all');
const plan=json('facades/reseau'),photos=locations(plan);
let routes=0,steps=0,views=0,peak=0,peakBudget=0;
for(const id of ['ww-wz-ww','1dd-hk-1gu','z4-1jc-z4','aq-yu-56','148-1yi-171','q7-pf-q7']){
  const [a,v,b]=id.split('-');
  const t=await via(a,v,b);
  assert.ok(t.points,id+' '+t.reason);
  const study=await crossing('traversee-'+id,read,pair,budget);
  assert.ok(study);
  const {track:path}=study;
  assert.equal(path.leg,1);
  assert.equal(path.mayFinish(path.at(0)),false);
  assert.deepEqual(t.points,[...pair(a,v).points,...pair(v,b).points.slice(2)]);
  assert.equal(Math.round(path.length),t.metres);
  const objects=study.parts.reduce((n,[w,h,,,,f=[]])=>n+w.length+h.length+f.length,0);
  assert.ok(objects<=t.upper&&t.upper<10000);
  peak=Math.max(peak,objects);
  peakBudget=Math.max(peakBudget,t.upper);
  const directions=new Directions(path);
  const points=onRide(photos,path);
  let crossed=0;
  for(let i=0;i<path.length+1;i+=1){
    const p=path.at(i),bike={...p,yaw:Math.atan2(p.dx,-p.dz),v:4};
    if(path.passVia(bike))crossed++;
    const q=path.project(p.x,p.z);
    const cue=directions.update(bike,q,.25);
    assert.ok(Math.abs(q.s-i)<4,id+' projection at '+i+' '+q.s);
    assert.ok(!cue?.wrong,id+' reversed '+i);
    if(i<path.length-15)assert.equal(path.mayFinish(bike),false);
    if(i%529===0||Math.abs(i-path.legs[0].length)<5){
      const clone=markVia(new Path(t.points),t.viaIndex);
      clone.restoreStation(path.archiveStation(),p.x,p.z);
      assert.equal(clone.leg,path.leg);
      assert.ok(Math.abs(clone.project(p.x,p.z).s-q.s)<1);
      const storage={getItem(){return this.value},setItem(_,v){this.value=v}};
      const row={title:id,url:'?place=traversee-'+id+'&at='+path.archiveStation()+'#@33.527,-7.615/0.0000,0.0000,0.0000/1'};
      assert.ok(writeEntries([row],storage));
      assert.deepEqual(readEntries(storage),[row]);views++;
    }
    steps++;
  }
  assert.equal(crossed,1);
  assert.ok(path.mayFinish(path.at(path.length)));
  assert.equal(path.leg,2);
  assert.equal(onRide(photos,path),points);
  routes++;
}
const closed=markVia(new Path([0,0,50,50,100,100,0,100,50,50,100,0,0,0]),4);
assert.ok(!closed.mayFinish({x:0,z:0}));
closed.restoreStation(71,50,50);
assert.equal(closed.leg,1);
const first=closed.project(50,50).s;
closed.restoreStation(312,50,50);
assert.equal(closed.leg,2);
assert.ok(closed.project(50,50).s>first+200);
// Off-axis regression. Two parallel carriageways meet at a hairpin.
// Following the inside of a bend must not leave the rider attached to
// the inbound lane, moving backwards and unable to reach the next marker.
for(const [id,offset] of [['23z-1ft-2fq',2.5],['1ph-24p-1kt',4],['1ec-1bc-1ec',4],['l8-2aa-2ad',4]]){
  const t=await via(...id.split('-'));
  const ride=markVia(new Path(t.points),t.viaIndex);
  let changes=0;
  for(let s=0;s<ride.length;s+=2.5){
    const p=ride.at(s);
    if(ride.passVia({x:p.x+p.dz*offset,z:p.z-p.dx*offset}))changes++;
  }
  assert.equal(changes,1,id+' missed marker');
  assert.ok(ride.mayFinish(ride.at(ride.length)),id+' missed arrival');
}
const rows=plan.roads.map(r=>({...r,allStarts:r.starts}));
const refused=rows.flatMap(r=>r.allStarts).find(p=>p[0]==='1te');
assert.equal((await via('155','1te','2i4')).reason,'overlap');
const alt=await alternate('155',refused,'2i4',rows,pair,()=>true,budget);
assert.equal(alt.trip.id,'155-2i5-2i4');
assert.equal(Math.round(alt.d),78);
assert.equal(refused[0],'1te');
assert.equal(await alternate('155',refused,'2i4',rows,pair,()=>false,budget),null);
const spots=json('data/places').list.map(([name,,x,z])=>({name,x,z}));
const near=spots.map(s=>nearPlace(s,rows)).filter(Boolean);
assert.ok(near.length&&near.every(q=>q.metres<100&&q.road.starts.includes(q.point)));
assert.equal(nearPlace({x:1e6,z:0},rows),undefined);
assert.equal((await via('wl','wl','1fe')).reason,'same');
assert.equal((await via('1pg','12d','1fe')).reason,'missing');
const readBack=await crossing('traversee-wl-1fe',read,pair);
assert.deepEqual(readBack.track.pts,pair('wl','1fe').points);
assert.equal(readBack.track.leg,undefined);
assert.strictEqual(await crossing('traversee-1a-b-c-d',read,pair,budget),null);
const fake=(x,y)=>(a,b)=>({from:'A',to:'B',offsetA:0,offsetB:0,metres:100,points:a==='a'?x:y});
const fakeBudget=new Int16Array([0,0,100,10000]).buffer;
assert.equal((await planVia('a','v','a',fake([0,0,100,0],[100,0,0,0]),fakeBudget)).reason,'turn');
assert.equal((await planVia('a','v','b',fake([0,0,100,0],[100,0,200,0]),fakeBudget)).reason,'budget');
if(full)for(const r of plan.roads)if(r.route){
  const [a,b,m]=r.route;
  const study=await crossing('traversee-'+a+'-'+b,read,pair);
  assert.equal(Math.round(study.track.length),m);
  assert.deepEqual(study.track.pts,pair(a,b).points);
  assert.equal(study.track.leg,undefined);
}
console.log({routes,steps,views,peak,peakBudget,spots:spots.length,near:near.length});
process.exit(0);
