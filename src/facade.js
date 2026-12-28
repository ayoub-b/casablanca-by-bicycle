// Local x runs left to right from the street, positive z points towards the viewer.
import * as THREE from '../vendor/three.module.js';
import { Shape } from './kit.js';
import { slab } from './mosque.js';
import { paving } from './pavement.js';

// One batch per finish per building, including the returns and roof.
export function builder(root,mesh,materials,regions){
  const stone=new Shape(),sheet={},block=new THREE.BoxGeometry().toNonIndexed();
  const pillar=new THREE.CylinderGeometry(.92,1,1,10).toNonIndexed();
  function face(ax,az,bx,bz){
    const len=Math.hypot(bx-ax,bz-az),u=(bx-ax)/len,v=(bz-az)/len,ry=-Math.atan2(v,u);
    const at=(x,y,z)=>[ax+u*x-v*z,y,az+v*x+u*z];
    const add=(geo,x,y,z,color,scale=1)=>stone.add(geo,{color,at:at(x,y,z),rot:[0,ry,0],scale});
    const box=(x,y,z,w,h,d,c)=>add(block,x,y,z,c,[w,h,d]);
    const column=(x,y,z,r,h,c)=>add(pillar,x,y,z,c,[r,h,r]);
    function panel(name,x,y,z,w,h,type='decor',depth=0){
      const o=sheet[type]??={p:[],uv:[],ix:[]},i=o.p.length/3;
      const [l,b,r,t]=regions[name];
      if(name==='flag'){
        for(let j=0;j<=12;j++){
          const f=j/12,d=.19*Math.sin(f*9+x)*f;
          for(const k of [-1,1]){
            o.p.push(...at(x+w*(f-.5),y+h*k/2-f*(.18+d*.5),z+d+k*.36));
            o.uv.push(l+(r-l)*f,k===1?t:b);
          }
          const a=i+j*2;
          if(j)o.ix.push(a-2,a,a+1,a-2,a+1,a-1);
        }
        return;
      }
      for(const [dx,dy] of [[-1,-1],[1,-1],[1,1],[-1,1]])
        o.p.push(...at(x+dx*w/2,y+dy*h/2,z+dx*depth/2));
      o.uv.push(l,b,r,b,r,t,l,t);
      o.ix.push(i,i+1,i+2,i,i+2,i+3);
    }
    const pave=(...span)=>paving(sheet,materials,at,box,...span);
    return {len,ry,at,add,box,column,panel,pave};
  }
  function shell({rings,h},color,foundation=.3){
    const [points,...holes]=rings.map(ring=>{
      const loop=[];
      for(let i=0;i<ring.length;i+=2)loop.push(new THREE.Vector2(ring[i],-ring[i+1]));
      return loop;
    });
    const mass=slab(points,holes,h+foundation).rotateX(-Math.PI/2);
    stone.add(mass,{color,at:[0,-foundation,0]});
    return points.map((a,i)=>{
      const b=points[(i+1)%points.length];
      return face(b.x,-b.y,a.x,-a.y);
    });
  }
  function finish(){
    mesh(root,stone.build(),materials.stone);
    for(const [key,{p,uv,ix}] of Object.entries(sheet)){
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      geo.setIndex(ix);geo.computeVertexNormals();
      const mat=materials[key];
      // The local reflection probe is shared with the rider. Keep the
      // printed and enamel signs separate from the glass beneath them.
      if(['glass','office','cafe','room','lit','lobby'].includes(key)){
        mat.userData.glazing=true;
        mat.roughness=Math.min(.21,mat.roughness);
        mat.envMapIntensity=key==='glass'?1.42:1.12;
      }
      mesh(root,geo,mat).castShadow=false;
    }
  }
  return {face,shell,stone,finish};
}
