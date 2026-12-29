import assert from 'node:assert/strict';
import {oppositeProfile} from '../src/opposite.js';
import {City} from '../src/city.js';
import {readFileSync} from 'node:fs';
import {survey} from '../src/address-book.js';
import {planElevations} from '../src/elevations.js';
import {observedWall} from '../src/observed-blocks.js';

// Simulate the signed attributes sent to the shader. The upper style
// bits are free only on glass. The two words must remain non-negative.
function decoded([a,b]){
  const [seed,style]=new Int16Array([a+.5,15+16*b]);
  assert.ok(seed>=0&&style>0&&style%16===15);
  const c=Math.floor(style/16);
  const grid=(seed&4095)|((c&255)<<12);
  return {depth:(seed>>12)+((c>>8)<<3),heights:[0,1,2,3,4].map(i=>2*((grid>>(4*i))&15))};
}
for(const [nx,nz] of [[0,1],[1,0],[.6,.8],[-.8,-.6]])for(let depth=6;depth<=62;depth+=2){
  let reads=0;
  const height=[0,12,22,4,43];
  const fn=oppositeProfile((x,z)=>{
    reads++;
    if(x*nx+z*nz<depth-.01)return 0;
    return height[2+Math.round((z*nx-x*nz)/16)];
  });
  const result=fn(0,0,nx,nz);
  assert.deepEqual(decoded(result),{depth,heights:[0,12,22,4,30]});
  const n=reads;
  assert.equal(fn(-5*nz,5*nx,nx,nz),result);
  assert.equal(n,reads);
}
assert.deepEqual(decoded(oppositeProfile(()=>0)(12,0,1,0)),{depth:24,heights:[0,0,0,0,0]});
import {linkDistrict} from '../src/atlas.js';
const read=k=>JSON.parse(readFileSync(new URL('../data/'+k+'.json',import.meta.url)));
const tile=k=>read('network/'+k);
const raw=read('city');
linkDistrict(raw,{parts:tile('starts').keys.map(tile),shore:tile('shore'),profiles:tile('profiles'),
  estates:tile('west'),verges:tile('verges'),path:[[0,0,24000]]});
const city=new City(raw);
survey(city);planElevations(city);
let panels=0,probes=0,open=0,mixed=0;
const profile=oppositeProfile((x,z)=>{probes++;return city.roof(x,z)});
const noop=()=>{};
const tools={free:(x,z)=>city.roof(x,z),colour:noop,flat:noop,fine:false,
 wall(t,x,z,X,Z,y,h,H,seed,style){
   if(style!==15)return;
   const L=Math.hypot(X-x,Z-z);
   if(L<.05)return;
   const {depth,heights}=decoded(profile((x+X)/2,(z+Z)/2,(Z-z)/L,(x-X)/L));
   assert.ok(depth>=6&&depth<=62);
   if(heights.every(h=>!h))open++;
   if(new Set(heights).size>1)mixed++;
   panels++;
 }};
for(const b of city.buildings)if(b.observed){
  const r=b.rings[0];
  for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
    observedWall(b,{},r[j],r[j+1],r[i],r[i+1],tools,noop);
    observedWall(b,{},r[i],r[i+1],r[j],r[j+1],tools,noop);
  }
}
console.log({panels,probes,open,mixed});
assert.ok(panels>20&&mixed>0&&probes<=145*panels);

process.exit(0);
