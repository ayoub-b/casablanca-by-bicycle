// node scripts/check-crossings.mjs [--all] from the repository root.
import {readFileSync as file} from 'node:fs';
import assert from 'node:assert/strict';
import {crossing} from '../src/crossing.js';
import {City} from '../src/city.js';
import {linkDistrict} from '../src/atlas.js';
import {Directions} from '../src/directions.js';

const json=p=>JSON.parse(file(p+'.json','utf8')),cache=new Map();
const trips=json('facades/traversees'),ids=new Set();
function read(k){
  if(!cache.has(k))cache.set(k,json('data/network/'+k));
  return cache.get(k);
}
let total=0,samples=0,peak=0,checked=0;
for(const t of trips){
  assert.match(t.id,/^[a-z]{2,18}$/);
  assert.ok(!ids.has(t.id));ids.add(t.id);
  const study=await crossing('traversee-'+t.id,read),{track,parts}=study;
  assert.equal(study.fr,t.fr);
  assert.equal(study.to,t.to);
  assert.equal(Math.round(track.length),t.metres);
  assert.ok(track.length>5000&&track.pts.every(Number.isFinite));
  assert.ok(track.cum.every((s,i)=>i===0||s>track.cum[i-1]));
  for(const i of [0,1,-1,-2])assert.ok(Math.abs(track.pts.at(i)-t.points.at(i))<=.51);
  const directions=new Directions(track);
  assert.ok(directions.turns.length>0);
  total+=track.length;
  peak=Math.max(peak,parts.reduce((n,[r,h,,,,f=[]])=>n+r.length+h.length+f.length,0));
  if(!process.argv.includes('--all')&&t.id!=='atlantique')continue;
  const raw=json('data/city');
  linkDistrict(raw,study);
  const city=new City(raw);
  for(let i=0;i<=Math.ceil(track.length);i++){
    const {x,z,dx,dz}=track.at(i);
    const road=city.nearestStreet(x,z,e=>e.kind<=4&&(!e.one||e.pts.some((_,k,p)=>
      k%2===0&&k>0&&(p[k]-p[k-2])*dx+(p[k+1]-p[k-1])*dz>0)),30);
    assert.ok(road&&road.d<.25,t.id+' road at '+i);
    assert.ok(city.clearance(x,z,1.1)>=1&&!city.inSea(x,z)&&!city.roof(x,z),t.id+' clearance at '+i);
    samples++;
  }
  checked++;
}
assert.ok(peak<10000,'review number of buildings and roads on peak ride');
console.log({routes:ids.size,metres:Math.round(total),peak,checked,samples});
process.exit(0);
