// Run with node scripts/check-trackwork.mjs. No GPU or network required.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {City,apart} from '../src/city.js';
import {linkDistrict} from '../src/atlas.js';
import {corridor,networkStart} from '../src/network.js';
import {trackwork,trackPaint,trackStops} from '../src/static-tram.js';

const json=name=>JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url)));
const read=key=>json('network/'+key);
const catalog=read('starts'),data=read('trackwork');
const all=trackwork(data,[[0,0,35000]]);
const service=new Set([1,2,3,4]);
assert.deepEqual(new Set(all.runs.map(r=>r.route)),service);
assert.deepEqual(new Set(all.stops.map(r=>r.route)),service);
const seen=new Set();
let total=0,flush=0;
for(const {route,way,bed,pts} of all.runs){
  assert(service.has(route)&&Number.isSafeInteger(way));
  assert(bed===0||bed===1);
  assert(pts.length>=4&&pts.length%2===0&&pts.every(Number.isFinite));
  for(let i=2;i<pts.length;i+=2){
    const len=Math.hypot(pts[i]-pts[i-2],pts[i+1]-pts[i-1]);
    assert(len>.01&&len<160);
    total+=len;
    if(!bed)flush+=len;
  }
}
assert(total>80000&&flush>20000&&flush<total);
let loaded=0,near=0;
for(let i=0;i<catalog.starts.length;i++){
  const ride=corridor(catalog,'route-'+i.toString(36));
  const local=trackwork(data,ride.path);
  loaded+=local.runs.length>0;
  near+=local.stops.length>0;
  for(const stop of local.stops)seen.add(stop.node);
}
assert.equal(seen.size,all.stops.length);
const zefzaf=await networkStart('route-wb',read);
for(const node of [2235605622,4592227168]){
  const stop=zefzaf.trackwork.stops.find(s=>s.node===node);
  assert(stop&&stop.route===1&&stop.p.length>=36);
}

const raw=json('city'),n=raw.trams.length;
linkDistrict(raw,{parts:catalog.keys.map(read),shore:read('shore'),path:[[0,0,35000]],trackwork:all});
const city=new City(raw),solids=city.solid.n;
assert.equal(city.atlas.trackwork,all);
let rails=0,beds=0,lines=0;
const decks=[],shelters=[],masts=[],noop={ribbon(){}};
trackPaint(all,{rail:{ribbon(){rails++}},bed:{ribbon(){beds++}},slot:noop,edge:noop});
assert.equal(rails,2*all.runs.length);
assert.equal(beds,all.runs.filter(r=>r.bed).length);
trackStops(city,decks,shelters,masts,(a,b)=>{
  assert(a.every(Number.isFinite)&&b.every(Number.isFinite));
  lines++;
});
assert(lines>0&&shelters.length>0);
assert.equal(masts.length,2*all.stops.filter(s=>s.p.length>=18).length);
assert.equal(city.trams.length,n,'no simulated trams added');
assert.equal(city.solid.n,solids,'passive tracks cannot add collision objects');
assert.equal(decks.length,all.stops.reduce((n,s)=>n+s.p.length/3,0));
for(const {route,node,p} of all.stops){
  assert(p.length%3===0&&p.length>=12&&p.every(Number.isFinite));
  for(let j=0;j<p.length;j+=3){
    const x=p[j]/10,z=p[j+1]/10,c=Math.cos(p[j+2]/1000),s=Math.sin(p[j+2]/1000);
    // Check both long sides and the centre of every 4.06 m platform panel.
    for(const u of [-.85,0,.85])for(const v of [-2,0,2]){
      const X=x+u*c+v*s,Z=z+u*s-v*c;
      assert(city.open(X,Z,X,Z,.1)&&!city.roof(X,Z)&&city.clearance(X,Z,.25)>=.25,
        'blocked platform at OSM stop '+node);
    }
    const a=x-2.33*c,b=z-2.33*s;
    assert(all.runs.some(({route:r,pts})=>{
      if(r!==route)return false;
      for(let i=2;i<pts.length;i+=2){
        if(apart(a,b,pts[i-2],pts[i-1],pts[i],pts[i+1])<.6)return true;
      }
      return false;
    }),'boarding edge has no matching track at OSM stop '+node);
  }
}
console.log({trackMetres:Math.round(total),flushMetres:Math.round(flush),loaded,
  withPlatforms:near,platforms:seen.size,panels:decks.length,shelters:shelters.length});
process.exit(0);
