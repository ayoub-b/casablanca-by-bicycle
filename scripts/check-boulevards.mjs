// Run from the repository root. Use the game's real map and collision index.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {City,Path} from '../src/city.js';
import {lots,paths} from '../src/boulevards/lots.js';
import {districts} from '../src/boulevards/districts.js';
import {parkBoulevards} from '../src/boulevards/street.js';
import {boulevardWall} from '../src/boulevards/elevation.js';

globalThis.matchMedia=()=>({matches:false});
const {centralExtension}=await import('../src/outer-roads.js');
const read=k=>JSON.parse(readFileSync('data/'+k+'.json','utf8'));
const city=new City(read('city'),true,centralExtension(read('rim')).extend);
const ids=new Set(),axes=new Set(),signs=new Set();
const check=(...args)=>{for(const n of args)if(typeof n==='number')assert(Number.isFinite(n))};
const tools={wall:check,colour:x=>x,fine:false};
for(const [id,,,seed,nx,nz,h,kind,tint,sign,,axis] of [...lots,...districts]){
  const b=city.buildings[id];
  assert(!ids.has(id),'duplicate site '+id);
  ids.add(id);axes.add(axis);
  assert.equal(b.boulevard?.id,id,'corner guard '+id);
  assert.equal(b.seed*256,seed);
  if(kind==='remove'){assert(b.skip);continue}
  assert.match(tint,/^[0-9a-f]{6}$/i);
  assert(Math.abs(Math.hypot(nx,nz)-1)<.01);
  assert(h>0&&b.h>0);
  if(!sign)continue;
  signs.add(sign);
  const r=b.rings[0];
  let area=0;
  for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)area+=r[j]*r[i+1]-r[j+1]*r[i];
  for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
    const [a,c]=area>0?[j,i]:[i,j];
    boulevardWall(b,null,r[a],r[a+1],r[c],r[c+1],tools,check);
  }
  if(b.boulevard.extension)assert(b.boulevard.front,'missing frontage '+sign);
}
assert.equal(axes.size,9);
assert(signs.size+9<=36,'lettering atlas is full');
const cars=[];
parkBoulevards(city,Array.from({length:12},(_,i)=>i),cars,12);
let tested=0;
for(const [axis,points]of Object.entries(paths)){
  const road=new Path(points.flat());
  assert(Math.abs(road.length-1000)<.01);
  for(let m=0;m<=1000;m++){
    const {x,z}=road.at(m),q=city.nearestStreet(x,z,()=>true,30);
    assert(q&&q.d<=q.edge.w/2&&!city.roof(x,z)&&city.clearance(x,z,.6)>=.56,axis+' at '+m);
    tested++;
  }
}
console.log({axes:axes.size,sites:ids.size,additional:districts.length,parked:cars.length,tested});
