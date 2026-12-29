// Run from the repository root. Add --all to check the main component
// against each available stop in both directions as well as local scenery.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {routingTable} from '../src/itinerary.js';
import {crossing} from '../src/crossing.js';
import {linkDistrict} from '../src/atlas.js';
import {City} from '../src/city.js';
const get=p=>JSON.parse(fs.readFileSync(p+'.json','utf8')),cache=new Map();
const read=k=>{
  if(!cache.has(k))cache.set(k,get('data/network/'+k));
  return cache.get(k);
};
const catalog=read('starts'),input=fs.readFileSync('data/network/routing.bin');
const graph=routingTable(input,catalog);
assert.throws(()=>routingTable(input.subarray(0,input.length-1),catalog));
const plan=(a,b)=>graph.lookup(parseInt(a,36),parseInt(b,36));
assert.equal(plan('wl','wl'),null);
assert.equal(plan('zzz','1fe'),null);
assert.equal(plan('1pg','12d'),null,'outbound endpoint on Route de Zenata');
const full=process.argv.includes('--all');
let connected=0,isolated=0,routes=0,checked=0,peak=0;
for(const [i,node] of graph.stops.entries()){
  if(node<0){isolated++;assert.equal(graph.lookup(i,1),null);continue}
  connected++;
  if(!full&&i%100)continue;
  const hub=parseInt('wl',36);
  // Two very close stops can share a graph vertex or be less than 15 m apart.
  const second=graph.stops[hub]===node?parseInt('1fe',36):hub;
  for(const [a,b] of [[i,second],[second,i]]){
    const t=graph.lookup(a,b);
    assert.ok(t,a+' to '+b);
    assert.equal(t.id,a.toString(36)+'-'+b.toString(36));
    assert.ok(t.offsetA<=39.1&&t.offsetB<=39.1&&t.metres>0&&t.points.every(Number.isFinite));
    routes++;
  }
}
assert.equal(connected+isolated,catalog.starts.length);
assert.ok(connected>=2675);
const samples=['1n7-1o9','1o9-1n7','wl-1fe','1b4-wb','1fs-1i9','1ph-12d','w5-4c','1n3-ja','1ox-bk','qk-1b9','17u-xp','1fe-yn','1mv-1n7','1n7-1mv','w1-wl','wl-w1'];
for(const id of samples){
  const study=await crossing('traversee-'+id,read,plan);
  const {track,parts}=study;
  assert.equal(Math.round(track.length),plan(...id.split('-')).metres);
  const count=parts.reduce((n,[r,h,,,,f=[]])=>n+r.length+h.length+f.length,0);
  peak=Math.max(peak,count);
  if(!full&&id!==samples[0])continue;
  const raw=get('data/city');
  linkDistrict(raw,study);
  const city=new City(raw);
  for(let i=0;i<=Math.ceil(track.length);i++){
    const {x,z}=track.at(i);
    const road=city.nearestStreet(x,z,e=>e.kind<=4,30);
    assert.ok(road&&road.d<.25,id+' missing street at '+i);
    assert.ok(city.clearance(x,z,1.1)>.98&&!city.inSea(x,z)&&!city.roof(x,z),id+' clearance at '+i);
    checked++;
  }
}
console.log({nodes:graph.n,edges:graph.count,connected,isolated,routes,checked,peak});
process.exit(0);
