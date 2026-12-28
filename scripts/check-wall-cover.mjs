import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {wallCover} from '../src/wall-cover.js';

// Independent ray/rectangle intersection at both caps of every cylinder
// removed by the batched-mesh sorting callback, from both sides of the wall.
let seed=719, hidden=0;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const camera=new T.PerspectiveCamera(65,1.8,.1,9000);
for(let i=0;i<200;i++){
  const phi=rand()*6.28,tx=Math.cos(phi),tz=Math.sin(phi),w=10+rand()*65,H=7+rand()*29;
  const x=rand()*5000-2500,z=rand()*5000-2500;
  const mesh={at:[[x,z,w,H]],visible:true,getVisibleAt:()=>true,setCustomSort(fn){this.sort=fn;}};
  const geometry={boundingBox:{min:{y:0}},cover:[[x-w/2*tx,z-w/2*tz,tx,tz,w,H]]};
  const tiles=[[geometry]];
  for(let k=0;k<200;k++){
    mesh.at.push([x+rand()*800-400,z+rand()*800-400,rand()*75,rand()*160]);
    tiles.push([{boundingBox:{min:{y:-rand()*400}}}]);
  }
  wallCover()(mesh,tiles);
  const items=mesh.at.map((_,index)=>({index,z:rand()}));
  const order=items.slice().sort((a,b)=>a.z-b.z);
  const distance=(i%2?-1:1)*(2+rand()*32),along=(rand()-.5)*w*1.3;
  const X=x+distance*tz+along*tx,Z=z-distance*tx+along*tz,Y=1+rand()*3;
  camera.position.set(X,Y,Z);camera.updateMatrixWorld();
  const draws=items.slice();
  mesh.sort(draws,camera);
  const jitter=items.slice(), p=camera.projectionMatrix.elements;
  p[8]=.5/512; p[9]=-.6/320;
  mesh.sort(jitter,camera);
  assert.deepEqual(jitter,draws);
  p[8]=p[9]=0;
  const keep=new Set(draws);
  assert(keep.has(items[0]));
  assert.deepEqual(draws,order.filter(o=>keep.has(o)));
  for(const item of items)if(!keep.has(item)){
    hidden++;
    const [u,v,r,top,bottom]=mesh.at[item.index];
    for(let n=0;n<64;n++){
      const a=u+r*Math.cos(n*Math.PI/32),b=v+r*Math.sin(n*Math.PI/32);
      const f=distance/((X-a)*tz-(Z-b)*tx);
      assert(f>0 && f<1);
      assert(Math.abs((X+(a-X)*f-x)*tx+(Z+(b-Z)*f-z)*tz)<w/2);
      assert(Y+(bottom-Y)*f>0 && Y+(top-Y)*f<H);
    }
  }
  const expectAll=cam=>{const list=items.slice();mesh.sort(list,cam);assert.deepEqual(list,order);};
  expectAll(new T.OrthographicCamera());
  camera.near=.85;camera.updateProjectionMatrix();expectAll(camera);
  camera.near=.1;camera.updateProjectionMatrix();
  camera.position.y=15;camera.updateMatrixWorld();expectAll(camera);
  camera.position.y=Y;camera.updateMatrixWorld();mesh.visible=false;expectAll(camera);
}
assert(hidden>1000);
console.log('200 camera positions, 40,000 test blocks,',hidden,'complete occlusions verified');
