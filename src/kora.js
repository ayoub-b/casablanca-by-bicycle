// Zevaco's Kora. The painted steel hoops are great-circle arcs in several
// intersecting planes. Keep the four existing openings clear for the rider.
import * as THREE from '../vendor/three.module.js';
import {Shape} from './kit.js';

export function kora(g,city,x,z,mesh){
  const red=new Shape(),green=new Shape(),base=new Shape();
  const tau=Math.PI*2,r=7.3;
  const point=(a,y)=>[Math.cos(a)*r,y,Math.sin(a)*r];
  const entry=p=>{
    const angle=Math.atan2(p[2],p[0])-tau/24;
    return p[1]<2.7 && Math.cos(4*angle)>.53;
  };
  for(let i=0;i<12;i++){
    const a=tau*i/12;
    if(i%3){
      const [x0,,z0]=point(a,0),[x1,,z1]=point(a+tau/12,0);
      city.addSolid(x+x0,z+z0,x+x1,z+z1,.2);
      const arc=new THREE.TorusGeometry(r,.165,7,10,tau/12).rotateZ(a).rotateX(Math.PI/2);
      red.add(arc,{at:[0,.16,0]});
      base.add(arc,{at:[0,.06,0],scale:[1.043,1.42,1.043],color:'#dbcbb4'});
    }
    for(const [tilt,rad,frame] of [[.25,.092,red],[.91,.083,red],[-.64,.046,green]]){
      const path=[];
      for(let j=0;j<=32;j++){
        const theta=Math.PI*j/32,u=Math.cos(theta)*r,v=Math.sin(theta)*r;
        const p=[Math.cos(a)*u-Math.sin(a)*v*Math.sin(tilt),.14+v*Math.cos(tilt),
          Math.sin(a)*u+Math.cos(a)*v*Math.sin(tilt)];
        if(!entry(p))path.push(p);
      }
      frame.tube(path,rad,{},30,5);
    }
  }
  for(const a of [0,1,2,3]){
    const theta=tau*(a/4+1/24);
    for(const side of [-1,1]){
      const [u,,v]=point(theta+side*.26,0);
      red.cyl(.084,.11,2.77,7,{at:[u*.97,1.39,v*.97]});
    }
  }
  const steel=(shape,color,glow)=>{
    const mat=new THREE.MeshStandardMaterial({color,roughness:.43,metalness:.4,emissive:glow});
    mesh(g,shape.build(),mat);return mat;
  };
  const main=steel(red,'#b52f23','#e11b12'),braces=steel(green,'#107d5c','#00c787');
  mesh(g,base.build(),new THREE.MeshStandardMaterial({vertexColors:true}));
  return n=>{main.emissiveIntensity=.02+n*.71;braces.emissiveIntensity=.04+n*.89};
}
