// Pick a tree once. The trunk uses the crown's exact transforms, colour,
// visibility and shadow prefix even when the rolling refresh is interrupted.
import * as THREE from '../vendor/three.module.js';
import { Pack, Scatter, trimRigid } from './kit.js';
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
      if(this.infill)this.trunk.infill=this.mesh.infill;
      this.trunk.count=this.mesh.count;
      this.trunk.visible=this.mesh.visible;
    }
    return true;
  }
}

// Mid and near keep textured bark. In the distance the stem is part of
// the leaf cards and cannot separate from the crown under any cap.
export function treeBands(scene,items,shape,leaf,bark,phone,network,gaps){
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
  // Reuse a live bark-and-foliage batch even at the closest distance.
  // Three ficus or dates, four fan palms. At most 1,740 extra triangles.
  if(gaps?.length){
    mid.infill=new Pack(fan?fanHeads(gaps):gaps);
    mid.infill.limit=fan?4:3;
  }
  if(network){
    near.lowMax=mid.lowMin=palm?34:27;
    mid.lowMax=far.lowMin=palm?142:108;
  }
  near.nextDetail=mid;mid.nextDetail=far;
  mid.follows=far.follows=true;
  return [near,mid,far];
}

// The local street observations are positions on real road geometry, not
// a surveyed trunk inventory. Hold on to existing trees wherever possible.
// Only the inferred avenue rows can change shape. All roots stay put.
export function matchGroves(city,blocked,rows,first,lamps,colors){
  const stops=city.atlas?.groves;
  if(!stops?.length)return;
  const gaps={0:[],8:[],13:[]},occupied=new Map();
  const key=(x,z)=>Math.floor(x/16)*4096+Math.floor(z/16);
  // Only allocate buckets which intersect our few measured positions.
  for(const [x,z]of stops)occupied.set(key(x,z),[]);
  function mark(t,k){
    for(let i=Math.floor((t.x-4)/16);i<=Math.floor((t.x+4)/16);i++)
      for(let j=Math.floor((t.z-4)/16);j<=Math.floor((t.z+4)/16);j++)
        occupied.get(i*4096+j)?.push([t,k]);
  }
  rows.forEach((row,k)=>row.forEach((t,i)=>mark(t,i<first[k]?-1:k===3?0:k)));
  for(const t of lamps)mark(t,-2);
  for(const [x,z,k,dm]of stops){
    if(blocked(x,z)||city.clearance(x,z,2)<2||!city.open(x,z,x,z,.49,2)||
      city.railed(x,z,3.7)||city.roof(x,z))continue;
    let dist=16,tree,kind;
    for(const [t,h]of occupied.get(key(x,z))){
      const d=(t.x-x)**2+(t.z-z)**2;
      if(d<dist&&(h!==-2||d<2.25)){dist=d;tree=t;kind=h}
    }
    if(tree&&kind!==k)continue;
    const q=Math.abs(Math.sin(x*12.9+z*78.2)),h=dm*.1*(.94+.10*q);
    const t=tree||{x,z,yaw:q*40,color:colors[Math.floor(q*97)%colors.length]};
    t.sy=h/[6.35,8,13][k];
    t.s=t.sz=k===0?.73+h*.045:k===1?.96:.61+Math.min(.4,h*.036);
    if(k===2&&t.sy<.72)t.crownScale=t.s*.92;
    if(!tree){gaps[[0,8,13][k]].push(t);mark(t,-1)}
  }
  return gaps;
}
