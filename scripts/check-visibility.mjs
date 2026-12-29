import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../vendor/three.module.js';

// The idle loader's MessageChannel must not keep this Node check alive.
const three=new URL('../vendor/three.module.js',import.meta.url);
const source=(await readFile(new URL('../src/kit.js',import.meta.url),'utf8'))
  .replace("'../vendor/three.module.js'","'"+three+"'")+'\nmc.port1.unref();';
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

// A colour-pass reduction must not change shadow rows, trigger uploads or
// persist across two camera directions when the simulation has not stepped.
// Rigid batches move off-axis instances to the tail of each draw range.
// Compare every submitted transform bit for bit, retaining duplicate rows.
// Slots beyond the requested count are recycled from previous frames.
function submitted(mesh){
  const a=mesh.instanceMatrix.array;
  const bits=new Uint32Array(a.buffer,a.byteOffset,mesh.count*16);
  return Array.from({length:mesh.count},(_,i)=>bits.subarray(16*i,16*i+16).join(',')).sort();
}
let omitted=0,draws=0;
const rigidGeo=new T.BoxGeometry(1,2.1,1.3).translate(.9,1.2,-.4);
const staticItems=items.map((p,i)=>({...p,y:i%8*3,s:1+i%4,sy:.65,sz:i%2?-1:2,yaw:i*.33}));
const camera=new T.PerspectiveCamera(60,1.6,.1,9000),matrix=new T.Matrix4(),frustum=new T.Frustum();
const sphere=new T.Sphere(),world=new T.Matrix4();
for(const max of [22,180]){
  const opts={max,cap:600,shadow:true,cast:58,step:4};
  const reference=new Scatter(scene,staticItems,rigidGeo,mat,opts);
  const row=new Scatter(scene,staticItems,rigidGeo,mat,{...opts,rigid:true});
  const m=row.mesh;
  m.rotation.y=.23;m.updateMatrixWorld();
  for(let i=0;i<60;i++){
    const x=rand()*50,z=rand()*50,yaw=rand()*6.28;
    for(const s of [reference,row])s.update(x,z,true,yaw,.84);
    const count=m.count,version=m.instanceMatrix.version;
    assert.equal(count,reference.mesh.count);
    assert.deepEqual(submitted(m),submitted(reference.mesh),'colour pass instances');
    const original=m.instanceMatrix.array.slice();
    for(const turn of [0,.5,2.9]){
      camera.position.set(x,1.7,z);
      camera.rotation.set(.26,yaw+turn,0,'YXZ');
      camera.updateMatrixWorld();
      m.onBeforeRender(null,scene,camera);
      draws++;
      frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      for(let j=m.count;j<count;j++){
        m.getMatrixAt(j,world);
        sphere.copy(rigidGeo.boundingSphere).applyMatrix4(world.premultiply(m.matrixWorld));
        assert(!frustum.intersectsSphere(sphere),'Lost a rigid object touching the camera frustum');
        omitted++;
      }
      m.onAfterRender();
      assert.equal(m.count,count);
      m.onBeforeShadow();reference.mesh.onBeforeShadow();
      assert.equal(m.count,reference.mesh.count);
      assert.deepEqual(submitted(m),submitted(reference.mesh),'shadow pass instances');
      m.onAfterShadow();reference.mesh.onAfterShadow();
      assert.equal(m.count,count);
      assert.equal(m.instanceMatrix.version,version);
    }
    m.onBeforeRender(null,scene,new T.OrthographicCamera());
    assert.equal(m.count,count);
    m.onAfterRender();
    assert.deepEqual(m.instanceMatrix.array,original,'camera passes changed a transform');
  }
}
assert(omitted>0);
console.log(draws,'rigid draws,',omitted,'off-camera copies trimmed, shadow rows identical');
