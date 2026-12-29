import {strict as assert} from 'node:assert';
import * as T from '../vendor/three.module.js';
import {Scatter} from '../src/kit.js';
import {StreetShade,underShade} from '../src/street-contact.js';
import {Contacts} from '../src/contact.js';
globalThis.matchMedia=()=>({matches:false});
const {treeBands}=await import('../src/tree-bands.js');
const scene=new T.Scene(),mat=new T.MeshBasicMaterial();
const color=new T.Color('#dacfc0');
const fleet=Array.from({length:850},(_,i)=>({
  x:i%25*5-60,z:(i/25|0)*8-125,yaw:i%3,s:.94,color
}));
const roots=Array.from({length:220},(_,i)=>({
  x:i%15*7-50,z:(i/15|0)*9-60,yaw:i*.81,s:.78,sy:i%2?.32:1,color
}));
const list=treeBands(scene,roots,13,mat,mat,true,true);
const trees=new Map(roots.map(t=>[t.x+','+t.z,t]));
const shade=new StreetShade(scene,fleet,list);
const ref=new Scatter(scene,fleet,...underShade(1.75,4.2),{max:shade.max,cap:500,step:shade.step,rigid:true});
const m=shade.mesh,a=m.instanceMatrix,gpu=a.array.slice();
let checks=0,stems=0,vehicles=0;
for(const reach of [.4,.6,1,1.25]){
  Scatter.reach=reach;
  for(let f=0;f<80;f++){
    const x=(f%20)*2.1-20,z=(f%40)*1.6-28,yaw=f<40?0:Math.PI;
    const pose=[x,z,true,yaw,.51];
    for(const l of list)l.update(...pose);
    shade.update(...pose);ref.update(...pose);
    const version=a.version;
    shade.update(...pose);
    assert.equal(a.version,version);
    const cars=ref.mesh.count;
    assert(m.count>=cars&&m.count<=500);
    assert.deepEqual(a.array.subarray(0,cars*16),ref.mesh.instanceMatrix.array.subarray(0,cars*16));
    vehicles+=cars;
    const ids=new Set();
    for(let i=cars;i<m.count;i++){
      const j=i*16,X=a.array[j+12],Z=a.array[j+14];
      assert.equal(a.array[j+5],0);
      assert(Math.abs(a.array[j]*1.375-a.array[j+10]*2.6)<1e-5);
      assert(Math.hypot(X-x,Z-z)<=34.01);
      const key=X+','+Z;
      assert(trees.has(key)&&!ids.has(key));
      ids.add(key);stems++;
    }
    if(m.count<500){
      const selected=new Set();
      for(const row of list)if(row.trunk){
        const b=row.mesh.instanceMatrix.array;
        for(let i=0;i<row.mesh.count;i++){
          const X=b[i*16+12],Z=b[i*16+14],key=X+','+Z;
          selected.add(key);
          if(Math.hypot(X-x,Z-z)<17)assert(ids.has(key));
        }
      }
      for(const id of ids)assert(selected.has(id));
    }
    if(f%8<3)continue;
    for(const {start,count} of a.updateRanges)gpu.set(a.array.subarray(start,start+count),start);
    a.clearUpdateRanges();
    assert.deepEqual(gpu.subarray(0,m.count*16),a.array.subarray(0,m.count*16));
    checks++;
  }
}
assert(stems>0&&vehicles>0);
for(const l of list)l.update(5000,5000,true,0,.51);
shade.update(5000,5000,true,0,.51);
assert.equal(m.count,0);
assert(!m.visible);
const c=new Contacts(scene,15,[],[]);
const w={alternate:()=>false,p:{frames:1},soles:[-.12,.06,0,.12,.4,0],drawPlant:0,drawPose:0};
const p={X:0,Z:0,size:1,ph:0};
c.n=0;
c.person(p,w,0,-1,1,1,2,true,0);
assert.equal(c.n,2,'only the planted shoe and body cast a patch');
c.person(p,w,0,-1,1,1,32,false,0);
assert.equal(c.n,3,'one distant contact instead of two');
c.person({...p,passenger:true},w,0,-1,1,1,2,true,0);
assert.equal(c.n,3);
console.log({checks,stems,vehicles});
process.exit(0);
