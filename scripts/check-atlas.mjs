// node scripts/check-atlas.mjs [--all] from the repository root.
import {readFileSync as file} from 'node:fs';
import assert from 'node:assert/strict';
import {City} from '../src/city.js';
import {Walks} from '../src/walks.js';
import {district,linkDistrict,studyStart,localWalks} from '../src/atlas.js';
import {survey} from '../src/address-book.js';
const source=file('data/city.json','utf8'),read=k=>JSON.parse(file('data/atlas/'+k+'.json','utf8'));
const stops=read('stops'),routes=JSON.parse(file('facades/atlas.json','utf8'));
const list=routes.flatMap(r=>r[4].map(o=>o[0]));
assert.equal(routes.length,154);
assert.equal(list.length,181);
assert.deepEqual(list.sort(),Object.keys(stops).sort());
assert.equal(routes.reduce((n,r)=>n+r[1],0),9570);
assert.equal(routes.reduce((n,r)=>n+r[2],0),9151);
for(const [name,total,hits,photos,starts]of routes){
  assert.ok(starts.length&&hits>0&&hits<=total,name);
  for(const [id,k] of starts)assert.ok(photos.includes(k)&&/^[ce]\d+$/.test(id),name);
}
const keys=new Set(Object.values(stops).flatMap(p=>p[4]));
let roads=0,houses=0,pois=0;
for(const k of keys){
  assert.match(k,/^-?\d+_-?\d+$/);
  const [lines,plots,,,places]=read(k);
  roads+=lines.length;houses+=plots.length;pois+=places.length;
  for(const [kind,w,,,pts]of lines)assert.ok(kind<=6&&w>0&&pts.length>=4&&pts.every(Number.isFinite));
  for(const [h,,,rings]of plots)assert.ok(h>0&&rings[0].length>=6&&rings[0].every(Number.isFinite));
}
let last=null,city,checked=0;
for(const id of list.sort((a,b)=>stops[a][4].join().localeCompare(stops[b][4].join()))){
  if(!process.argv.includes('--all')&&id[0]==='e'&&id!=='e69')continue;
  const s=await district('atlas-'+id,read),k=stops[id][4].join();
  if(last!==k){
    last=k;
    const d=JSON.parse(source);
    linkDistrict(d,s);
    city=new City(d);
    assert.equal(survey(city).size,864);
  }
  if(id==='e69'){
    const d=JSON.parse(file('data/walks.json','utf8')),n=d.links.length/2;
    const w=new Walks(localWalks(city,d));
    assert.ok(w.a.length>n);
    for(let i=n;i<w.a.length;i++)assert.ok(w.length(i)>1&&w.length(i)<6);
  }
  const q=studyStart(city,s);
  assert.ok(q?.arrival, id);
  assert.ok(city.clearance(q.x,q.z,2)>=1.2&&!city.roof(q.x,q.z)&&!city.inSea(q.x,q.z),id);
  checked++;
}
console.log({catalogue:routes.length,checked,tiles:keys.size,roads,houses,pois});
process.exit(0);
