import {uploadOnce} from './upload.js';
// Two fitted entrances, at the mapped commercial footprints on the south
// forecourt of Californie Mall and the west face of Marjane Mers Sultan.
import * as THREE from '../vendor/three.module.js';
import {entrance,cartReturns} from './forecourt.js';
import {Shape,paint} from './kit.js';
function sign(){
  const c=document.createElement('canvas');
  c.width=1536;c.height=256;
  const g=c.getContext('2d');
  g.fillStyle='#09408f';g.fillRect(0,0,c.width,c.height);
  g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
  g.font='bold 142px Alexandria, sans-serif';g.fillText('marjane',397,119,684);
  g.font='172px Lalezar, sans-serif';g.fillText('مرجان',1189,124,517);
  g.fillStyle='#ffd240';g.beginPath();
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,r=i%2?40:76;
    g.lineTo(824+Math.cos(a)*r,128+Math.sin(a)*r);
  }
  g.fill();
  const t=uploadOnce(new THREE.CanvasTexture(c));t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  return new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.42,roughness:.43});
}
export function malls(scene,city) {
  cartReturns(scene,city);
  const logo=sign(),skin=paint({roughness:.61}),window=new THREE.MeshStandardMaterial({
    color:0x284456,roughness:.13,metalness:.48,envMapIntensity:1.32
  });
  for (const [x,z,yaw,span] of [[-1889,5655.31,-.053,162],[2399.7,3687.1,-1.4245,132]]) {
    const group=new THREE.Group(),s=new Shape(),panes=new Shape();
    group.position.set(x,0,z);group.rotation.y=yaw;
    const box=(w,h,d,x,y,z,color)=>s.box(w,h,d,{at:[x,y,z],color});
    const blue='#163e78',white='#e5e3d8',grey='#6f797e',gold='#fdba21';
    box(span,11.06,.36,0,5.55,.18,white);
    for(let i=-span/2;i<span/2;i+=1.38)box(.055,10.6,.066,i,5.6,.393,'#a5a49f');
    box(span,.81,.45,0,10.86,.39,blue);
    box(span,.25,.5,0,10.35,.42,gold);
    box(span,1.39,.54,0,.7,.27,'#aba8a1');
    box(46,8,.74,0,4,.72,blue);
    box(43,.5,4.6,0,4.86,2.69,white);
    box(43,.79,.26,0,5.03,4.93,blue);
    box(43,.145,.29,0,4.60,4.94,gold);
    box(27,5.2,.92,0,8.48,1.08,blue);
    for(let i=-10;i<=10;i++) {
      panes.box(1.935,4.31,.24,{at:[2*i,2.19,1.21]});
      box(.086,4.56,.31,2*i+.96,2.28,1.33,grey);
      box(1.89,.12,.08,2*i,1.32,1.384,i%2?gold:white);
    }
    for(const i of [-17,-11,-5,5,11,17]){
      box(.32,4.56,.32,i,2.28,4.13,white);
      box(.49,.69,.49,i,.345,4.13,grey);
      box(.52,.095,.52,i,.77,4.13,gold);
      const X=x+Math.cos(yaw)*i+Math.sin(yaw)*4.13,Z=z-Math.sin(yaw)*i+Math.cos(yaw)*4.13;
      city.addSolid(X,Z,X+.01,Z,.244);
    }
    for(let i=-3;i<=3;i++)box(.12,.95,.12,i*1.2,.475,5.7,gold);
    for(const side of [-1,1]) {
      box(8.6,3,.44,side*27,1.5,.65,'#53636c');
      for(let j=0;j<20;j++)box(8.5,.025,.1,side*27,.12+j*.145,.91,'#87969b');
      for(let j=0;j<12;j++) {
        const X=side*(11.7+.3*j);
        box(.03,.44,.74,X,.56,2.72,grey);
        box(.038,.05,.79,X,.93,2.81,blue);
        for(const z of [2.4,3.04])box(.065,.14,.08,X,.11,z,'#24272b');
      }
    }
    const letters=new THREE.Mesh(new THREE.PlaneGeometry(25,4.17),logo);letters.position.set(0,8.47,1.56);
    entrance(group,s);
    const frame=new THREE.Mesh(s.build(),skin);
    frame.castShadow=frame.receiveShadow=true;
    const glass=new THREE.Mesh(panes.build(),window);glass.receiveShadow=true;
    for(const obj of [frame,glass,letters]){obj.layers.enable(1);obj.renderOrder=10;group.add(obj)}
    scene.add(group);
  }
}

// Short parking bays on either side of the mapped drive to Mers Sultan.
// Cars share the established fleet's LODs, lighting, probes and collision grid.
export function forecourt(scene,city,cars,pick,rng) {
  const shape=new Shape(),yaw=.1463,c=Math.cos(yaw),s=Math.sin(yaw);
  const position=(u,v)=>[2372+u*c+v*s,3678-u*s+v*c];
  const white='#ded7bd';
  for(const side of [-1,1]) for(const u of [-5,5]){
    for(let i=0;i<11;i++){
      const v=side*(8.4+i*2.83);
      const [x,z]=position(u,v);
      const [a,b]=position(u-2.25,v),[X,Z]=position(u+2.25,v);
      if(!city.open(a,b,X,Z,1.22) || city.clearance(x,z,3)<2.6)continue;
      for(const edge of [-1,1]){
        const [px,pz]=position(u,v+edge*1.39);
        shape.box(4.64,.008,.046,{at:[px,.021,pz],rot:[0,yaw,0],color:white});
      }
      if(rng()<.44)continue;
      const car=pick(rng,false);
      cars.push({x,z,yaw:yaw+(rng()<.34?1:-1)*Math.PI*.5+(rng()-.5)*.11,s:.97,...car});
      city.addSolid(x-c*1.27,z+s*1.27,x+c*1.27,z-s*1.27,.86);
    }
  }
  // Wayfinding pylons either side of the central aisle.
  for(const side of [-1,1]){
    const [x,z]=position(-8.1,side*6.6);
    if(!city.open(x,z,x,z,.49))continue;
    shape.box(.11,2.65,.11,{at:[x,1.33,z],color:'#696863'});
    shape.box(.21,1.35,.76,{at:[x,2.76,z],rot:[0,yaw,0],color:'#11458a'});
    for(const dir of [-1,1]) {
      const [a,b]=position(-8.1+dir*.11,side*6.6);
      shape.box(.03,.13,.74,{at:[a,2.2,b],rot:[0,yaw,0],color:'#febb1d'});
      for(const [dy,dz,h,w] of [[0,.21,.76,.1],[.33,0,.1,.42],[-.04,0,.1,.42],[.15,-.17,.46,.1]]){
        shape.box(.03,h,w,{at:[a+dz*s*dir,2.89+dy,b+dz*c*dir],rot:[0,yaw,0],color:white});
      }
    }
    city.addSolid(x,z,x+.01,z,.16);
  }
  const mesh=new THREE.Mesh(shape.build(),paint());
  mesh.receiveShadow=mesh.castShadow=true;
  mesh.layers.enable(1);mesh.renderOrder=10;scene.add(mesh);
}
