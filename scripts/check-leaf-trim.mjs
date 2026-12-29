import {strict as assert} from 'node:assert';
import * as T from '../vendor/three.module.js';
import {Scatter} from '../src/kit.js';

const cam=new T.PerspectiveCamera(63,1.3,.1,540),scene=new T.Scene();
const g=new T.BoxGeometry(2,7,3).translate(0,3.8,0);
const points=Array.from({length:450},(_,i)=>({
  x:Math.sin(i*17)*i/3,z:Math.cos(i*17)*i/3,s:.8+(i%7)*.09,sy:1.75,yaw:i
}));
const mat=new T.MeshBasicMaterial(),frustum=new T.Frustum(),matrix=new T.Matrix4(),sphere=new T.Sphere();
function ids(mesh){
  const result=[];
  for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,matrix);result.push(matrix.elements[12]);
  }
  return result.sort((a,b)=>a-b);
}
let clipped=0,all=0;
for(const rigid of [false,true])for(const max of [24,135])for(const cap of [41,450])for(const reach of [.56,1]){
  Scatter.reach=reach;
  const make=(rigid=false)=>new Scatter(scene,points,g,mat,{max,cap,rigid,shadow:true,cast:58});
  const base=make(),test=make(rigid),m=test.mesh;
  if(!rigid)test.trimLeaves();
  for(let i=0;i<80;i++){
    const yaw=.079*i,x=Math.cos(yaw)*6,z=Math.sin(yaw)*7;
    for(const s of [base,test])s.update(x,z,false,yaw,.73);
    assert.deepEqual(ids(base.mesh),ids(m));
    for(const mesh of [base.mesh,m])mesh.onBeforeShadow();
    assert.deepEqual(ids(base.mesh),ids(m));
    for(const mesh of [base.mesh,m])mesh.onAfterShadow();
    cam.position.set(x,1.65,z);cam.rotation.set(.33*Math.sin(yaw),-yaw,0,'YXZ');
    cam.updateMatrixWorld(true);
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    const full=m.count;
    m.onBeforeRender(null,scene,cam);
    all+=full;clipped+=full-m.count;
    for(let j=m.count;j<full;j++){
      m.getMatrixAt(j,matrix);
      sphere.copy(g.boundingSphere);if(!rigid)sphere.radius+=.46;sphere.applyMatrix4(matrix);
      assert(!frustum.intersectsSphere(sphere));
    }
    m.onAfterRender();
    assert.equal(m.count,full);
  }
}
assert(clipped>0);
console.log({all,clipped});
process.exit(0);
