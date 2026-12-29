// Confirm restored OSM segments are reachable from local starts, join both
// endpoints, and have room on each side of the centreline. Run at repo root.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {City} from '../src/city.js';
import {linkDistrict} from '../src/atlas.js';
import {networkStart} from '../src/network.js';
import {routingTable} from '../src/itinerary.js';

const json=p=>JSON.parse(readFileSync(p+'.json','utf8')),cache=new Map();
function read(k){
  if(!cache.has(k))cache.set(k,json('data/network/'+k));
  return cache.get(k);
}
const db=read('starts'),plan=json('facades/reseau'),raw=json('data/city');
const parts=db.keys.map(read);
const tags=new Map();
for(const [roads] of parts)for(const r of roads){
  if(r[6]===undefined)continue;
  assert.ok(Number.isInteger(r[6])&&r[6]>0);
  tags.set(r[4],r[6]);
}
const loaded=new Set(),streets=new Set();
let starts=0,maxLocal=0;
for(let i=0;i<db.starts.length;i++){
  const ride=await networkStart('route-'+i.toString(36),read);
  let count=0,crossing=0;
  for(const [roads] of ride.parts)for(const row of roads)if(tags.has(row[4])){
    if(row[6]===40520923||row[6]===1111195659)crossing++;
    count++;loaded.add(row[4]);
  }
  assert.notEqual(crossing,1,"Half junction on La Croix, stop "+i.toString(36));
  if(count){starts++;maxLocal=Math.max(maxLocal,count)}
}
assert.equal(loaded.size,tags.size);
linkDistrict(raw,{parts,shore:read('shore'),profiles:read('profiles'),estates:read('west'),
  verges:read('verges'),path:[[0,0,24000]]});
const city=new City(raw);
let metres=0,samples=0,links=0;
const used=new Set();
for(const e of city.edges){
  const source=tags.get(raw.edges[e.id][7]);
  if(!source)continue;
  used.add(source);streets.add(city.names[e.name][0]);metres+=e.len;links++;
  for(const n of [e.a,e.b]){
    const adjacent=city.adj[n].filter(q=>q.id!==e.id&&q.kind<=4);
    assert.ok(adjacent.length,source+' isolated end');
  }
  const intervals=Math.ceil(2*e.len);
  for(let i=0;i<=intervals;i++){
    const {x,z}=e.path.at(i*e.len/intervals);
    assert.ok(city.clearance(x,z,24)>=e.w/2+.38&&!city.roof(x,z)&&!city.inSea(x,z)&&
      !city.railed(x,z,2.1),source+' blocked near '+x+' '+z);
    samples++;
  }
}
assert.equal(tags.size,links);
assert.ok(links>=46);
const graph=routingTable(readFileSync('data/network/routing.bin'),db);
const offsets=[];
for(const id of ['30','8k','c2']){
  const index=parseInt(id,36),hub=parseInt('wl',36);
  const a=graph.lookup(index,hub),b=graph.lookup(hub,index);
  assert.ok(a&&b&&a.offsetA<=39.1&&b.offsetB===a.offsetA);
  offsets.push([id,+a.offsetA.toFixed(2),a.metres,b.metres]);
}
const gaps=plan.roads.filter(r=>r.gaps?.length).length;
assert.ok(gaps<=41);
console.log({links,sources:used.size,streets:streets.size,metres:Math.round(metres),samples,
  starts,maxLocal,gaps,offsets});
process.exit(0);
