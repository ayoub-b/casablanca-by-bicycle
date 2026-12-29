import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import { Scatter } from '../src/kit.js';
globalThis.matchMedia=()=>({matches:false});
const {treeBands}=await import('../src/tree-bands.js');
const trees=[];
for(let i=0;i<850;i++)for(const sector of [0,4000]) {
  const d=.5+i*1.17, a=Math.sin(i*37.72)*2.6;
  trees.push({x:sector+Math.sin(a)*d,z:Math.cos(a)*d,yaw:i*.33,
    s:.81,sy:i%2?.28:1,sz:.86,color:new THREE.Color('#d5e4d8')});
}
let pairs=0,integrated=0,reversals=0;
for(const phone of [true,false])for(const network of [true,false])for(const kind of [0,1,2,8,13]){
  const scene=new THREE.Scene(),mat=new THREE.MeshBasicMaterial();
  const bands=treeBands(scene,trees,kind,mat,mat,phone,network);
  const [near,mid,far]=bands;
  assert.equal(near.nextDetail,mid);
  assert.equal(mid.nextDetail,far);
  assert(mid.follows&&far.follows);
  assert.equal(scene.children.length,5);
  const g=far.mesh.geometry, p=g.attributes.position;
  const start=kind>2?0:p.count-16;
  const heights=Array.from({length:16},(_,i)=>p.getY(start+i));
  assert(Math.min(...heights)<=0&&Math.max(...heights)>=(kind>2?kind:4));
  assert(g.attributes.aMove.array.slice(start,start+16).every(v=>v===0));
  for(let f=0;f<80;f++){
    Scatter.reach=[.4,.6,.8,1,1.25][Math.floor(f/16)];
    const j=f%16,x=j<8?0:4000,z=(j%8)*3.25,yaw=j%8<4?0:Math.PI;
    if(j%8===0)for(const l of bands)l.update(x,z,true,yaw,.48);
    else if(near.update(x,z,false,yaw,.48)){
      mid.update(x,z,false,yaw,.48);far.update(x,z,false,yaw,.48);
    }
    if(j%8===4)reversals++;
    assert.deepEqual(near.last,mid.last);
    assert.deepEqual(mid.last,far.last);
    const seen=new Set();
    for(const l of bands){
      const m=l.mesh,t=l.trunk;
      for(let i=0;i<m.count;i++){
        assert(!seen.has(l.rows[i]));
        seen.add(l.rows[i]);
      }
      if(!t){integrated+=m.count;continue}
      pairs+=m.count;
      assert.equal(t.count,m.count);
      assert.equal(t.instanceMatrix,m.instanceMatrix);
      assert.equal(t.instanceColor,m.instanceColor);
      assert.equal(t.visible,m.visible);
      const n=m.count;
      t.onBeforeShadow();m.onBeforeShadow();assert.equal(t.count,m.count);
      t.onAfterShadow();m.onAfterShadow();assert.equal(t.count,n);assert.equal(m.count,n);
    }
  }
}
assert(pairs&&integrated);
console.log({pairs,integrated,reversals});
process.exit(0);
