// Test the recovered plots against the game without those plots: a roof
// check against the finished district would detect the building itself.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {City} from '../src/city.js';
import {linkDistrict} from '../src/atlas.js';
import {networkStart} from '../src/network.js';

const json=p=>JSON.parse(readFileSync(p+'.json','utf8')),cache=new Map();
function read(k){
  if(!cache.has(k))cache.set(k,json('data/network/'+k));
  return cache.get(k);
}
const db=read('starts'),raw=json('data/city');
const parts=db.keys.map(k=>read(k).slice(0,5));
linkDistrict(raw,{parts,shore:read('shore'),profiles:read('profiles'),estates:read('west'),
  verges:read('verges'),path:[[0,0,24000]]});
const city=new City(raw);
let count=0,samples=0,stops=0,peak=0;
const used=new Set(),streets=new Set();
for(const key of db.keys){
  for(const [,,, [p]] of read(key)[5]||[]){
    count++;
    const vertices=[];
    let x=0,z=0;
    for(let i=0;i<p.length;i+=2){
      x+=p[i];z+=p[i+1];vertices.push([x/10,z/10]);
    }
    for(const [j,[a,b]] of vertices.entries()){
      const [u,v]=vertices[(j+1)%vertices.length],n=Math.ceil(Math.hypot(u-a,v-b)/2);
      for(let k=0;k<n;k++){
        const X=a+(u-a)*k/n,Z=b+(v-b)*k/n;
        samples++;
        assert.ok(city.clearance(X,Z,.21)>=.2&&!city.inSea(X,Z)&&!city.roof(X,Z)&&
          city.open(X,Z,X,Z,.06),key+' '+X+' '+Z);
      }
    }
  }
}
for(const [i,[street]] of db.starts.entries()){
  const ride=await networkStart('route-'+i.toString(36),read);
  let local=0;
  for(const tile of ride.parts)for(const plot of tile[5]){
    const [x,z]=plot[3][0];
    assert.ok(ride.path.some(([u,v])=>(x/10-u)**2+(z/10-v)**2<320**2));
    used.add(plot);local++;
  }
  if(local){stops++;streets.add(street);peak=Math.max(local,peak)}
}
console.log({count,samples,used:used.size,streets:streets.size,stops,peak});
assert.ok(count>4600&&used.size>4000);
process.exit(0);
