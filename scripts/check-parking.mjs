import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {City,Grid,apart} from '../src/city.js';
import {Walks} from '../src/walks.js';
import {linkDistrict,localWalks} from '../src/atlas.js';
import {parkedCars} from '../src/parking.js';
import {streetFinish} from '../src/axis-height.js';
import {shoppingRows} from '../src/shopping-rows.js';
const get=name=>JSON.parse(readFileSync('data/'+name+'.json'));
const read=k=>get('network/'+k),book=read('starts'),raw=get('city');
linkDistrict(raw,{parts:book.keys.map(read),shore:read('shore'),profiles:read('profiles'),
 estates:read('west'),verges:read('verges'),trackwork:read('trackwork'),path:[[0,0,24000]]});
const c=new City(raw),walks=new Walks(localWalks(c,get('walks'))),links=new Grid(12);
const sites=c.atlas.parking,fail=[],names=new Set(),origins=new Set();
for(const e of c.edges)if(e.bays)names.add(c.names[e.name][0]);
for(let i=0;i<walks.a.length;i++){
  const a=walks.a[i]*2,b=walks.b[i]*2,q=walks.pts;
  links.addSegment(q[a],q[a+1],q[b],q[b+1],[q[a],q[a+1],q[b],q[b+1]]);
}
let nearest=Infinity;
for(const {x,z,dx,dz,ref,s}of sites){
  origins.add(ref);
  assert.ok(c.open(x-dx*2.7,z-dz*2.7,x+dx*2.7,z+dz*2.7,.955,2.2));
  assert.ok(!c.inSea(x,z)&&!c.roof(x,z)&&!c.railed(x,z,5));
  let d=10;
  links.near(x,z,5,l=>{
    for(let i=-10;i<=10;i++)d=Math.min(d,apart(x+dx*i/5,z+dz*i/5,...l));
  });
  nearest=Math.min(nearest,d);
  if(d<1.32)fail.push({ref,x,z,s,d});
}
const occupied=parkedCars(c,Array.from({length:12},(_,i)=>i));
for(let i=1;i<occupied.length;i++){
  const a=occupied[i-1],b=occupied[i];
  if(a.model===b.model&&Math.hypot(a.x-b.x,a.z-b.z)<27)assert.notEqual(a.color,b.color);
}
const fresh=new Set(shoppingRows.map(([x,z])=>x+','+z));
const fronts=c.buildings.filter(b=>{
  const r=b.rings[0];
  return fresh.has(Math.round(r[0]*10)+','+Math.round(r[1]*10))&&streetFinish(c,b)?.street;
});
const mapped=sites.filter(b=>typeof b.ref==='number').length;
assert.equal(sites.length,615);
assert.equal(mapped,345);
assert.equal(occupied.length,sites.length);
assert.equal(names.size,29);
assert.equal(fronts.length,shoppingRows.length);
assert.deepEqual(fail,[],'Car encroaching on a pedestrian link');
assert.ok(nearest>1.5);
console.log({mapped,sites:sites.length,occupied:occupied.length,roads:names.size,
  origins:origins.size,fronts:fronts.length,nearest,conflicts:fail.length});
process.exit(0);
