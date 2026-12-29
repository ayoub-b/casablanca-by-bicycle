// Pick a tree once. The trunk uses the crown's exact transforms, colour,
// visibility and shadow prefix even when the rolling refresh is interrupted.
import * as THREE from '../vendor/three.module.js';
import { Scatter, trimRigid } from './kit.js';
import { fronds, palmTrunk, ficus, ficusTrunk } from './plants.js';
import { fanHeads } from './avenue-trees.js';

class TreeBatch extends Scatter {
  constructor(scene,items,crown,leaf,opts,trunk,bark) {
    super(scene,items,crown,leaf,opts);
    if(!trunk)return;
    const m=this.mesh, t=this.trunk=new THREE.InstancedMesh(trunk,bark,1);
    t.instanceMatrix=m.instanceMatrix;
    t.instanceColor=m.instanceColor;
    t.visible=false;
    t.count=0;
    t.renderOrder=m.renderOrder;
    t.frustumCulled=false;
    t.castShadow=t.receiveShadow=true;
    let n=0;
    t.onBeforeShadow=()=>{ n=t.count; t.count=this.short?this.all:Math.min(n,this.close); };
    t.onAfterShadow=()=>{t.count=n};
    trimRigid(t);
    scene.add(t);
  }
  update(x,z,force,yaw,half) {
    if(!super.update(x,z,force,yaw,half))return false;
    if(this.trunk){
      this.trunk.count=this.mesh.count;
      this.trunk.visible=this.mesh.visible;
    }
    return true;
  }
}

// Mid and near keep textured bark. In the distance the stem is part of
// the leaf cards and cannot separate from the crown under any cap.
export function treeBands(scene,items,shape,leaf,bark,phone,network){
  const palm=shape===8||shape===13,fan=shape===13,flat=shape===2;
  const row=fan?fanHeads(items):items;
  const make=(g,min,max,cap,trunk)=>new TreeBatch(scene,row,g,leaf,
    {min,max,cap,step:8,shadow:!!trunk},trunk,bark);
  const a=palm?60:flat?42:45,b=palm?240:flat?160:170;
  const near=make(palm?(fan?fronds(44,5,13,1,.62):fronds(52,7,8)):
    ficus(flat?380:330,flat?.56:.62,shape),0,a,palm?120:flat?50:90,
    palm?palmTrunk(shape,fan?10:14,fan?.62:1):ficusTrunk(flat?8:9,shape,flat?5:6));
  const mid=make(palm?(fan?fronds(30,3,13,1.2,.62):fronds(34,4,8,1.15)):
    ficus(flat?120:110,flat?.95:1,shape),a,b,palm?900:flat?200:450,
    palm?palmTrunk(shape,6,fan?.62:1,true):ficusTrunk(4,shape,2));
  const far=make(palm?(fan?fronds(phone?11:14,2,13,1.8,.62,phone,true):
    fronds(phone?13:17,phone?2:3,8,1.7,1,phone,true)):
    ficus(flat?44:40,flat?1.45:1.5,shape,true),b,palm?1500:flat?1100:1200,
    palm?(fan?3000:3500):flat?900:2000);
  if(network){
    near.lowMax=mid.lowMin=palm?34:27;
    mid.lowMax=far.lowMin=palm?142:108;
  }
  near.nextDetail=mid;mid.nextDetail=far;
  mid.follows=far.follows=true;
  return [near,mid,far];
}
