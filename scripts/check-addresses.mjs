// node scripts/check-addresses.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {City} from '../src/city.js';
import {districts,locations} from '../src/addresses.js';
import {destination,survey} from '../src/address-book.js';
import {frontGeometry} from '../src/shopfront.js';
import {references} from '../src/photo-data.js';
import {planElevations} from '../src/elevations.js';
import {Finder} from '../src/find.js';

const read=name=>JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url)));
const city=new City(read('city')), finder=new Finder(city);
finder.data=read('places');
const fronts=survey(city),slugs=new Set(),names=new Set(),offsets=[];
planElevations(city);
assert.equal(fronts.size,432);
assert.equal([...fronts.values()].filter(s=>s.upper).length,60);
// Keep photo attribution and share links in sync without shipping the
// gallery, reference images or URLs in the game bundle.
const gallery=readFileSync(new URL('../facades/visite.html',import.meta.url),'utf8');
const models=JSON.parse(gallery.match(/^const data=(.+);$/m)[1]);
assert.equal(models.length,fronts.size);
assert.equal(new Set(models.map(row=>row[2])).size,fronts.size);
const sources=JSON.parse(readFileSync(new URL('../facades/sources.json',import.meta.url)));
assert.deepEqual(Object.keys(references),Object.keys(sources));
for(const [district,area,id,name,slug,level,note,url] of models){
  const shop=fronts.get(id);
  assert.deepEqual(districts[shop.district],[area,district]);
  assert.equal(shop.name,name);
  assert.equal(shop.slug,slug);
  assert.equal(level,sources[id]?.level??'none',name);
  assert.equal(note,sources[id]?.note??'',name);
  assert.equal(url,sources[id]?.url??'',name);
}
for(const [id,source] of Object.entries(sources)){
  assert.ok(fronts.has(Number(id)),id);
  assert.ok(['front','partial','historic','building','brand'].includes(source.level),id);
  assert.equal(fronts.get(Number(id)).design.level,source.level,id);
  assert.equal(new URL(source.url).protocol,'https:',id);
  assert.ok(source.note.trim(),id);
}
assert.equal(districts.length,18);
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
const memory=[{bytes:0,original:0},{bytes:0,original:0}];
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
  for(const detail of [true,false]){
    const geo=frontGeometry(s,detail);
    const ground=geo.userData.groundIndices;
    assert.ok(ground>0&&ground%3===0&&ground<=geo.index.count,name);
    assert.equal(geo.index.count>ground,!!s.upper,name);
    assert.ok(geo.index.count<=3600*3,name);
    for(const attr of Object.values(geo.attributes)){
      assert.equal(attr.count,geo.attributes.position.count);
      assert.ok(attr.array.every(Number.isFinite),name);
    }
    const {position,uv,color,normal,role}=geo.attributes;
    for(const attr of [uv,color]){
      assert.ok(attr.normalized&&attr.array instanceof Uint16Array,name);
      for(let i=0;i<attr.count;i++)for(let j=0;j<attr.itemSize;j++){
        const v=attr.getComponent(i,j);
        assert.ok(v>=0&&v<=1,name);
      }
    }
    assert.ok(normal.normalized&&normal.array instanceof Int8Array,name);
    assert.ok(role.array instanceof Float32Array&&position.array instanceof Float32Array,name);
    for(let i=0;i<normal.count;i++){
      const length=Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i));
      assert.ok(length===0||Math.abs(length-1)<.007,name);
    }
    const bytes=Object.values(geo.attributes).reduce((n,a)=>n+a.array.byteLength,0);
    assert.ok(bytes<=29*position.count,'Attribute budget exceeded for '+name);
    assert.ok(geo.index.array instanceof Uint16Array,name);
    const budget=memory[+detail];
    budget.bytes+=bytes+geo.index.array.byteLength;
    budget.original+=48*position.count+geo.index.array.byteLength;
    assert.ok(geo.attributes.role.array.includes(1),'Missing sign for '+name);
    assert.ok(geo.index.array.every(i=>i<geo.attributes.position.count),name);
    assert.ok(geo.attributes.role.array.every(role=>(Number.isInteger(role)&&role>=0&&role<=7)||(role>=8&&role<=9)||role===10),name);
    assert.equal(geo.groups.length,0,'Extra material group for '+name);
    if(detail)triangles+=geo.index.count/3;
    geo.dispose();
  }
}
// The original 240 storefronts averaged 1,129 triangles per address.
assert.ok(triangles/fronts.size<=1129,'Storefront triangle budget exceeded');
for(const [detail,{bytes,original}] of memory.entries()){
  assert.ok(bytes<=original*.63,'Expected at least 37% smaller geometry buffers');
  console.log(detail?'Full':'Light','geometry bytes including indices',original,'to',bytes);
}
assert.equal(slugs.size,432);
assert.equal(names.size,432);
assert.equal(finder.all.filter(p=>slugs.has(p.slug)).length,432);
offsets.sort((a,b)=>a-b);
console.log('18 districts, 432 unique destinations, median and maximum offset in metres',
  offsets[216].toFixed(2),offsets.at(-1).toFixed(2),'average triangles',Math.round(triangles/fronts.size));
