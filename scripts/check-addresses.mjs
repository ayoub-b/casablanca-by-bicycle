// node scripts/check-addresses.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Vector3} from '../vendor/three.module.js';
import {City} from '../src/city.js';
import {districts,locations} from '../src/addresses.js';
import {destination,survey} from '../src/address-book.js';
import {opposite} from '../src/street-glass.js';
import {shelter} from '../src/reveals.js';
import {frontGeometry} from '../src/shopfront.js';
import {references} from '../src/photo-data.js';
import {planElevations} from '../src/elevations.js';
import {Finder} from '../src/find.js';

const read=name=>JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url)));
const city=new City(read('city')), finder=new Finder(city);
finder.data=read('places');
const fronts=survey(city),slugs=new Set(),names=new Set(),offsets=[];
planElevations(city);
assert.equal(fronts.size,864);
assert.equal([...fronts.values()].filter(s=>s.upper).length,459);
// Validate the game independently of the offline photographic archive.
assert.equal(Object.keys(references).length,135);
for(const [id,ref] of Object.entries(references)){
  const shop=fronts.get(Number(id));
  assert.ok(shop,id);
  assert.ok(['front','partial','historic','building','brand'].includes(shop.design.level),id);
  assert.ok(ref,id);
}
const archive=process.env.CASA_PRIVATE_ARCHIVE;
if(archive){
  const {join}=await import('node:path');
  const gallery=readFileSync(join(archive,'visite.html'),'utf8');
  const models=JSON.parse(gallery.match(/^const data=(.+);$/m)[1]);
  assert.equal(models.length,fronts.size);
  assert.equal(new Set(models.map(row=>row[2])).size,fronts.size);
  const sources=JSON.parse(readFileSync(join(archive,'sources.json')));
  assert.deepEqual(Object.keys(references),Object.keys(sources));
  for(const [district,area,id,name,slug,level,note,url,day,dusk,street,image,upper] of models){
    const shop=fronts.get(id);
    assert.equal(!!upper,!!shop.upper,shop.name);
    assert.deepEqual(districts[shop.district],[area,district]);
    assert.equal(shop.name,name);
    assert.equal(shop.slug,slug);
    assert.equal(level,sources[id]?.level??'none',name);
    assert.equal(note,sources[id]?.note??'',name);
    assert.equal(image,sources[id]?.image??'',name);
    assert.equal(url,sources[id]?.url??'',name);
  }
  for(const [id,source] of Object.entries(sources)){
    assert.ok(fronts.has(Number(id)),id);
    assert.ok(['front','partial','historic','building','brand'].includes(source.level),id);
    assert.equal(fronts.get(Number(id)).design.level,source.level,id);
    assert.equal(new URL(source.url).protocol,'https:',id);
    assert.ok(source.note.trim(),id);
  }
}
assert.equal(districts.length,35);
for(const [i,[slug]] of districts.entries()){
  assert.ok(locations[i].length>=(i<18?24:1));
  assert.equal(fronts.get(locations[i][0][0]).slug,slug);
}
for(const {storefronts} of city.buildings)if(storefronts){
  for(const [i,[edge,l,r]] of storefronts.entries()){
    for(const [side,a,b] of storefronts.slice(i+1))
      assert.ok(edge!==side||r<=a||l>=b,'Overlapping displays');
  }
}
// Use the runtime Y rotation to put each local flank back on the map.
// A reflected X axis looks plausible in an isolated render, but puts the
// entrance of the Prince on the wrong street and crosses adjacent shops.
let segments=0;
for(const [id,,,index,edge] of locations.flat()){
  const shop=fronts.get(id),upper=shop.upper;
  if(!upper)continue;
  const {w,x0,wings,paths=[]}=upper;
  const yaw=Math.atan2(shop.dz,-shop.dx);
  const world=(u,z)=>new Vector3(u-x0,0,z).applyAxisAngle(new Vector3(0,1,0),yaw)
    .add(new Vector3(shop.x,0,shop.z));
  const b=city.buildings[index],r=b.rings[0],j=(edge*2+r.length-2)%r.length;
  const ranges=b.upperWalls.get(edge*2);
  const middle=world(0,0);
  const offset=k=>(middle.x-r[k])*shop.dx+(middle.z-r[k+1])*shop.dz;
  const along=Math.max(offset(j),offset(edge*2));
  assert.ok(ranges.some(([lo,hi])=>Math.abs(along-(lo+hi)/2)<.01),shop.name);
  for(const [a,d] of wings){
    assert.ok(a>=-w/2-.01&&d<=w/2+.01&&d>a,shop.name);
    assert.ok(a>=x0+shop.w/2||d<=x0-shop.w/2,shop.name);
  }
  const rings=id===43?[23231,23233].map(i=>city.buildings[i].rings[0]):[r];
  for(const path of paths){
    for(const [u,z] of path){
      const p=world(u,z);
      assert.ok(rings.some(loop=>loop.some((x,k)=>k%2===0&&Math.hypot(x-p.x,loop[k+1]-p.z)<.002)),shop.name);
    }
    segments+=path.length-1;
  }
  if(id===341){
    const place=destination(city,shop);
    assert.ok(Math.hypot(place.x-(r[8]+r[10])/2,place.z-(r[9]+r[11])/2)<.02);
  }
}
assert.equal(segments,28);
const gate=fronts.get(115),villa=fronts.get(501);
assert.equal(gate.upper.H,city.buildings[8346].bastion.top);
assert.ok(gate.upper.H>2*city.buildings[8346].h);
assert.ok(villa.upper.H<10&&villa.upper.H>2*villa.h);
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
  const streets=opposite(city,s);
  assert.equal(streets.length,3);
  assert.ok(streets.flat().every(Number.isFinite));
  if(!s.upper?.paths)assert.deepEqual(streets,[streets[0],streets[0],streets[0]]);
  for(const detail of [true,false]){
    const geo=frontGeometry(s,detail);
    const ground=geo.userData.groundIndices;
    assert.ok(ground>0&&ground%3===0&&ground<=geo.index.count,name);
    assert.equal(geo.index.count>ground,!!s.upper,name);
    // These sites include additional street faces within the same draw.
    assert.ok(geo.index.count<=([40,41,43,945].includes(id)?4900:3600)*3,name);
    for(const attr of Object.values(geo.attributes)){
      assert.equal(attr.count,geo.attributes.position.count);
      assert.ok(attr.array.every(Number.isFinite),name);
    }
    const {position,uv,color,normal,role}=geo.attributes;
    const shade=shelter(s,position.array,!detail);
    assert.ok(shade.uv.every(Number.isFinite));
    assert.ok(shade.data.length<=(detail?65536:16384));
    assert.equal(shade.width*shade.height,shade.data.length);
    assert.ok(shade.data.some(v=>v>0),name);
    if(id===341||id===945)assert.ok(role.array.includes(11),name);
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
    const quads=new Set();
    for(let i=0;i<geo.index.count;i+=6){
      const a=geo.index.array[i];
      assert.ok(a%4===0&&!quads.has(a));
      assert.equal(a/4*6<ground,i<ground);
      quads.add(a);
    }
    const budget=memory[+detail];
    budget.bytes+=bytes+geo.index.array.byteLength;
    budget.original+=48*position.count+geo.index.array.byteLength;
    assert.ok(geo.attributes.role.array.includes(1),'Missing sign for '+name);
    assert.ok(geo.index.array.every(i=>i<geo.attributes.position.count),name);
    assert.ok(geo.attributes.role.array.every(role=>(Number.isInteger(role)&&role>=0&&role<=7)||(role>=8&&role<=9)||role===6.25||role===10||role===11),name);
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
assert.equal(slugs.size,864);
assert.equal(names.size,864);
assert.equal(finder.all.filter(p=>slugs.has(p.slug)).length,864);
offsets.sort((a,b)=>a-b);
console.log('35 sectors, 864 unique destinations, median and maximum offset in metres',
  offsets[432].toFixed(2),offsets.at(-1).toFixed(2),'average triangles',Math.round(triangles/fronts.size));
