// node scripts/check-addresses.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {City} from '../src/city.js';
import {districts,locations} from '../src/addresses.js';
import {destination,survey} from '../src/address-book.js';
import {frontGeometry} from '../src/shopfront.js';
import {Finder} from '../src/find.js';

const read=name=>JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url)));
const city=new City(read('city')), finder=new Finder(city);
finder.data=read('places');
const fronts=survey(city),slugs=new Set(),names=new Set(),offsets=[];
assert.equal(fronts.size,240);
assert.equal(districts.length,10);
for(const [i,[slug]] of districts.entries()){
  assert.equal(locations[i].length,24);
  assert.equal(fronts.get(locations[i][0][0]).slug,slug);
}
for(const {storefronts} of city.buildings)if(storefronts){
  for(const [i,[edge,l,r]] of storefronts.entries()){
    for(const [side,a,b] of storefronts.slice(i+1))
      assert.ok(edge!==side||r<=a||l>=b,'Overlapping displays');
  }
}
let triangles=0;
for(const [id,s] of fronts){
  const [name,kind,x,z]=finder.data.list[id];
  assert.equal(finder.all.find(p=>p.slug===s.slug)?.kind,finder.data.kinds[kind],name);
  assert.equal(name,s.name);
  names.add(name);slugs.add(s.slug);
  offsets.push(Math.hypot(s.x-x,s.z-z));
  assert.ok(offsets.at(-1)<30,name);
  const place=destination(city,s);
  assert.ok(place?.arrival,name);
  const a=finder.spot(place);
  assert.ok(!city.roof(a.x,a.z)&&!city.railed(a.x,a.z,1.2)&&city.clearance(a.x,a.z,2)>1.24,name);
  assert.ok((a.x-s.x)*s.dz-(a.z-s.z)*s.dx>0,name);
  const geo=frontGeometry(s);
  for(const attr of Object.values(geo.attributes)){
    assert.equal(attr.count,geo.attributes.position.count);
    assert.ok(attr.array.every(Number.isFinite),name);
  }
  triangles+=geo.index.count/3;
  geo.dispose();
}
assert.equal(slugs.size,240);
assert.equal(names.size,240);
assert.equal(finder.all.filter(p=>slugs.has(p.slug)).length,240);
offsets.sort((a,b)=>a-b);
console.log('10 districts, 240 unique destinations, median and maximum offset in metres',
  offsets[120].toFixed(2),offsets.at(-1).toFixed(2),'average triangles',Math.round(triangles/fronts.size));
