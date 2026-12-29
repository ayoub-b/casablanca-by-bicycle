import * as THREE from '../vendor/three.module.js';
import { jointAt } from './body-language.js';
import {place} from './kit.js';

// Bake the centres of both soles beside the animated wrist. Work from the
// corrected matrices, including the second skeleton and seated poses.
export function bakeSoles(p,anim,frames) {
  const feet=new Float32Array(frames*6);
  for(const [side,L] of ['L','R'].entries()) {
    const foot=p.bones.indexOf('foot'+L),toe=p.bones.indexOf('toe'+L);
    const a=p.joints[foot],b=p.joints[toe];
    for(let i=0;i<frames;i++)for(let axis=0;axis<3;axis++) {
      const row=(i*p.bones.length+foot)*12+axis*4;
      const tip=row+(toe-foot)*12;
      const ankle=anim[row]*a[0]+anim[row+1]*a[1]+anim[row+2]*a[2]+anim[row+3];
      const front=anim[tip]*b[0]+anim[tip+1]*b[1]+anim[tip+2]*b[2]+anim[tip+3];
      feet[i*6+side*3+axis]=.48*ankle+.52*front;
    }
  }
  return feet;
}

// Local occlusion remains attached to moving objects even on frames when
// the larger sun map isn't refreshed. Pack opacity in the unused Y scale
// of the flat quad. One instanced draw, no texture reads or depth writes.
export class Contacts {
  constructor(scene,capacity,carts,benches,trays=[]) {
    const plane=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2);
    const mat=new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,
      vertexShader:`
        varying vec2 uv0;varying float strength;
        void main(){
          strength=instanceMatrix[1].y;
          uv0=position.xz;
          gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec2 uv0;varying float strength;
        void main(){
          float t=max(0.,1.-dot(uv0,uv0));
          gl_FragColor=vec4(.003,.0035,.005,strength*t*t);
        }`
    });
    this.mesh=new THREE.InstancedMesh(plane,mat,capacity*3+144);
    this.mesh.name='contact';
    this.mesh.count=0;
    this.mesh.frustumCulled=false;
    this.mesh.renderOrder=9;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(this.mesh);
    this.carts=carts;
    this.benches=benches;
    this.trays=trays;
    this.point=new THREE.Vector3();
  }
  patch(x,z,yaw,w,l,d) {
    if(d<.008 || this.n>=this.mesh.instanceMatrix.count)return;
    place(this.mesh.instanceMatrix.array,this.n++,x,.036,z,yaw,w,d,l);
  }
  trolley(x,z,yaw,eye){
    this.patch(x,z,yaw,.59,.93,.56);
    if((eye.x-x)**2+(eye.z-z)**2>13**2)return;
    const c=Math.cos(yaw),s=Math.sin(yaw);
    for(const a of [-.25,.25])for(const b of [-.31,.31])
      this.patch(x+c*a-s*b,z+s*a+c*b,yaw,.123,.16,.9);
  }
  begin(p,eye) {
    this.n=0;
    if(p.body && !p.onFoot && p.group.visible)this.player(p);
    for(const c of this.carts)if((c.x-eye.x)**2+(c.z-eye.z)**2<45*45) {
      this.patch(c.x,c.z,c.yaw,1.52,.88,.48);
      for(const s of [-1,1])this.patch(c.x+s*.55*Math.cos(c.yaw),c.z+s*.55*Math.sin(c.yaw),c.yaw,.38,.48,.32);
    }
    for(const a of this.trays)if((a.x-eye.x)**2+(a.z-eye.z)**2<45*45)
      this.patch(a.x,a.z,a.yaw,.96,.89,.76);
    for(const b of this.benches)if((b.x-eye.x)**2+(b.z-eye.z)**2<40*40)
      if(b.plaza) {
        this.patch(b.x,b.z,b.yaw,2.14,.91,.69);
        for(const d of [-1,1])this.patch(b.x+d*.94,b.z,b.yaw,.42,.56,.67);
      }else this.patch(b.x,b.z,b.yaw,1.24,.63,.36);
  }
  person(q,w,yaw,pose,sx,sz,d,close,y) {
    if(q.passenger)return;
    if(pose===9){
      this.patch(q.X,q.Z,yaw,.48,1.35,.46);
      return;
    }
    const s=q.sits?1.32:1;
    // Keep an unbroken penumbra through the shoe LOD change. One
    // stronger body patch replaces two overlapping distant ellipses.
    this.patch(q.X,q.Z,yaw,.72*s*sx,.84*s*sz,.54);
    if(d>22)return;
    const data=w.alternate(q)?w.otherSoles:w.soles;
    const n=w.p.frames,c=Math.cos(yaw),k=Math.sin(yaw);
    const shoes=close && q.shoes ? Math.round(q.shoes*65536):0;
    const sideX=shoes?((shoes&63)-32)/96:0;
    const sideZ=shoes?(((shoes>>6)&63)-32)/96:0;
    const lift=shoes?((shoes>>12)-8)*.008:0;
    const sole=i=>jointAt(data,6,i,n,q.ph,w.drawPlant,w.drawPose);
    const fade=Math.min(1,(22-d)*.2);
    for(let j=0;j<=3;j+=3) {
      const side=Math.sign(data[j]);
      const height=y+q.size*(sole(j+1)+Math.max(0,side*lift));
      const air=Math.max(0,Math.min(1,(height-.075)*6.5));
      if(air>=1)continue;
      const x=(sole(j)+side*sideX)*sx;
      const z=(sole(j+2)+side*sideZ)*sz;
      this.patch(q.X+c*x-k*z,q.Z+k*x+c*z,yaw,(.192+.1*air)*sx,(.324+.1*air)*sz,.86*(1-air)*fade);
    }
  }
  player(b) {
    const yaw=b.yaw+b.slide,c=Math.cos(yaw),s=Math.sin(yaw);
    const fall=b.impact?.fall, bank=b.impact?.bank||0;
    const board=b.vehicle==='skateboard',moto=b.vehicle==='motorbike';
    const cart=b.vehicle==='carrossa', x=b.group.position.x,z=b.group.position.z;
    if(cart){
      this.patch(x-.57*s,z+.57*c,yaw,1.15,1.67,.51);
      this.patch(x+1.53*s,z-1.53*c,yaw,.66,1.5,.4);
      return;
    }
    const tip=Math.sin(bank);
    this.patch(x+c*tip*.5,z+s*tip*.5,yaw,board?.28:.52,moto?1.44:board?.61:1.18,board?.47:.21+.17*Math.abs(tip));
    for(const sign of [-1,1]){
      const along=sign>0?(board?.22:moto?.68:.59):(board?-.22:moto?-.66:-.50);
      const offset=tip*(board?.05:.33);
      this.patch(x+s*along+c*offset,z-c*along+s*offset,yaw,(moto?.19:.125)+.3*Math.abs(tip),.29+.17*Math.abs(tip),.54);
    }
    const r=b.rider;
    if(!r || !(fall || b.plant>.01 || board))return;
    b.body.updateWorldMatrix(true,false);
    for(const [bone,width,length,height,gain] of joints){
      const v=this.point.copy(r.P[r.ix[bone]]).applyMatrix4(b.body.matrixWorld);
      const near=Math.min(1,(height-v.y)/(.64*height));
      if(near>0)this.patch(v.x,v.z,yaw-(fall?.angle||0),width,length,near*gain);
    }
  }
}
const joints=[
  ['footR',.165,.265,.25,.58],['footL',.165,.265,.25,.58],
  ['llegL',.32,.37,.31,.36],['llegR',.32,.37,.31,.36],
  ['hips',.53,.39,.61,.58],['chest',.53,.4,.6,.62],['head',.31,.27,.54,.42],
  ['handL',.19,.16,.22,.53],['handR',.19,.16,.22,.53],
  ['farmL',.25,.17,.3,.39],['farmR',.25,.17,.3,.39]];
