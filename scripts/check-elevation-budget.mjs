// Exercise geometry and disposal independently from WebGL rasterisation.
// Run twice with node scripts/check-elevation-budget.mjs [--phone].
import assert from 'node:assert/strict';
import {records} from '../src/front-records.js';
const mobile=process.argv.includes('--phone');
globalThis.matchMedia=()=>({matches:mobile});
const {streetRelief}=await import('../src/street-relief.js');
const noop=()=>{};
let calls=0;
const ctx=new Proxy({
  createLinearGradient:()=>({addColorStop:noop}),
  fillRect:()=>{calls++}
},{get:(target,k)=>target[k]??noop});
globalThis.document={createElement(type){
  assert.equal(type,'canvas');
  return {getContext:()=>ctx};
}};
const active=new Set(),scene={add:m=>active.add(m),remove:m=>active.delete(m)};
const relief=streetRelief(scene,{night:{value:0}});
let peak=0,pixels=0,triangles=0,largest=0,loaded=0;
for(const row of records){
  const [x,z,X,Z]=row[8],h=4.4+.9+3.2*row[9];
  relief.register(row,x,z,X,Z,h);
  if(row[16])assert.ok(row[16].length===row[10]&&row[17].length===row[10]);
}
const measured=new Set();
function check(x,z){
  relief.focus(x,z);
  let faces=0,size=0;
  for(const f of relief.fronts)if(f.mesh){
    const {mesh}=f;
    assert.ok(active.has(mesh));
    const {map}=mesh.material;
    const {width,height}=map.image,limit=mobile?640:1024;
    assert.ok(width<=limit+1&&height<=limit+17);
    const n=mesh.geometry.index.count/3;
    largest=Math.max(largest,n);
    faces+=n;size+=width*height;
    if(measured.has(f))continue;
    measured.add(f);
    for(const a of Object.values(mesh.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
    assert.ok(n>0&&Number.isInteger(n));
  }
  peak=Math.max(peak,active.size);
  triangles=Math.max(triangles,faces);
  pixels=Math.max(pixels,size);
}
for(const f of relief.fronts){
  check(f.cx,f.cz);
  assert.ok(f.mesh);
  const old=f.mesh,tex=old.material.map;
  check(f.cx+31,f.cz);
  assert.equal(f.mesh,old);
  check(f.cx+175,f.cz);
  assert.equal(f.mesh,old);
  check(f.cx+211,f.cz);
  assert.ok(!f.mesh&&!active.has(old)&&!tex.image);
  loaded++;
}
check(1e6,1e6);
assert.equal(active.size,0);
assert.equal(measured.size,records.length);
// Peaks on this route, including neighbours retained across the 40 m hysteresis.
assert.ok(peak<=5,'Simultaneous relief meshes');
assert.ok(pixels<=(mobile?1700000:4200000),'Visible and retained texture pixels');
assert.ok(largest<=2000 && triangles<=3400,'Elevation geometry budget');
console.log({mobile,loaded,peak,pixels,triangles,largest,calls});
