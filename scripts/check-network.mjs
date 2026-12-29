// Run from the repository root with node scripts/check-network.mjs
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {City} from '../src/city.js';
import {linkDistrict,studyStart} from '../src/atlas.js';
import {networkStart,corridor} from '../src/network.js';

const json=path=>JSON.parse(readFileSync(path+'.json','utf8')),cache=new Map();
function read(k){
  if(!cache.has(k))cache.set(k,json('data/network/'+k));
  return cache.get(k);
}
const {roads,districts}=json('facades/reseau'),catalog=read('starts');
assert.equal(districts.length,16);
assert.deepEqual(catalog.names,roads.map(r=>r.name));
assert.equal(new Set(catalog.keys).size,catalog.keys.length);
for(const slug of ['route-01','route-zzz','route-','route-../','atlas-c1'])
  assert.equal(corridor(catalog,slug),undefined);
const raw=json('data/city'),parts=catalog.keys.map(read);
const original=raw.edges.length;
const lines=new Set();
for(const [ways,plots,,,,fitted=[]] of parts){
  for(const [k,w,,,pts] of ways){
    assert.ok(k>=0&&k<=6&&w>0&&pts.length>=4&&pts.every(Number.isFinite));
    lines.add(pts);
  }
  for(const [h,,,rings] of [...plots,...fitted])assert.ok(h>0&&rings[0].length>=6&&rings[0].every(Number.isFinite));
}
// Assemble once for spatial queries. Keep the encoded polyline references
// to check each actual local cut contains the road supporting the rider.
linkDistrict(raw,{parts,shore:read('shore'),profiles:read('profiles'),estates:read('west'),verges:read('verges'),path:[[0,0,24000]]});
const city=new City(raw),seen=new Set(),areas=new Set();
let photos=0,metres=0,mapped=0,archive=0,maxLocal=0,segments=0;
for(const [i,r] of roads.entries()){
  assert.ok(r.starts.length&&r.lines.length&&r.districts.length,r.name);
  for(const d of r.districts){assert.ok(districts[d]);areas.add(d)}
  assert.ok(r.reach<=r.length&&r.matched<=r.length);
  segments+=r.lines.length;metres+=r.length;mapped+=r.reach;archive+=r.matched;
  for(const [id,x,z,a,photo] of r.starts){
    const slug='route-'+id;
    assert.ok(!seen.has(id),slug);seen.add(id);
    assert.deepEqual(catalog.starts[parseInt(id,36)],[i,x,z,a]);
    if(photo){assert.match(photo,/^[0-9]+$/);photos++}
    const ride=await networkStart(slug,read);
    assert.equal(ride.fr,r.name);
    maxLocal=Math.max(maxLocal,ride.parts.reduce((n,[w,h,,,,f=[]])=>n+w.length+h.length+f.length,0));
    const q=studyStart(city,ride);
    assert.ok(q&&Math.hypot(q.x-x,q.z-z)<=6,slug);
    assert.ok(city.clearance(q.x,q.z,2)>=1.2&&!city.roof(q.x,q.z)&&!city.inSea(q.x,q.z),slug);
    const {edge}=city.nearestStreet(q.x,q.z,e=>e.kind<=4,30);
    if(edge.id>=original){
      const shape=raw.edges[edge.id][7];
      assert.ok(lines.has(shape)&&ride.parts.some(([w])=>w.some(e=>e[4]===shape)),slug);
    }
  }
}
assert.equal(areas.size,16);
assert.equal(seen.size,catalog.starts.length);
assert.ok(maxLocal<12000,'check peak size of a single ride');
console.log({districts:areas.size,roads:roads.length,segments,metres,mapped,archive,checked:seen.size,photos,maxLocal});
process.exit(0);
