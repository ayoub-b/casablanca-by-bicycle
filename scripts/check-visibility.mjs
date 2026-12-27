import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../vendor/three.module.js';

// Resolve the browser's import map without replacing the production code.
// The idle loader's MessageChannel must not keep this Node check alive.
const three=new URL('../vendor/three.module.js',import.meta.url);
const source=(await readFile(new URL('../src/kit.js',import.meta.url),'utf8'))
  .replace("'three'","'"+three+"'")+'\nmc.port1.unref();';
const {Scatter}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const scene=new T.Scene(),g=new T.BoxGeometry(.8,2,.75),mat=new T.MeshBasicMaterial();
let seed=17,checks=0;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
// Give each copy a distinct integer position. Check both the narrow lens
// and cells behind the camera that straddle the wide lens's edge.
const items=Array.from({length:4000},(_,i)=>({x:i%80*8-320,z:(i/80|0)*8-200}));
for(const reach of [.56,.89,1.2])for(const cell of [20,45,90]){
  Scatter.reach=reach;
  const row=new Scatter(scene,items,g,mat,{cell,min:16,max:255,shadow:true,cast:42});
  for(let n=0;n<100;n++){
    const x=rand()*200-100,z=rand()*200-100,yaw=rand()*13-6.5;
    const half=n%4===0?.34:n%4===1?.92:n%4===2?1.38:2.79;
    row.update(x,z,true,yaw,half);
    const visible=new Set(),m=row.mesh.instanceMatrix.array;
    for(let i=0;i<row.mesh.count;i++)visible.add(m[i*16+12]*1024+m[i*16+14]);
    assert.equal(visible.size,row.mesh.count);
    for(const p of items){
      const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz);
      if(d<16*reach || d>255*reach)continue;
      const a=Math.atan2(dx,-dz)-yaw;
      if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))>half)continue;
      assert.ok(visible.has(p.x*1024+p.z),'Lost an in-view object');
      checks++;
    }
    const count=row.mesh.count;
    row.mesh.onBeforeShadow();
    assert.ok(row.mesh.count<=count);
    row.mesh.onAfterShadow();
    assert.equal(row.mesh.count,count);
  }
}
console.log('900 views and shadow passes,',checks,'visible objects retained');
