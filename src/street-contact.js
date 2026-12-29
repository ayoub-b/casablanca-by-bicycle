// Cars and roots share a quad, program and instance layout. A zero Y
// scale marks a tree. The car footprint dimensions are unchanged.
import * as THREE from '../vendor/three.module.js';
import {Scatter,Pack,place} from './kit.js';

export function underShade(w,l) {
  const g=new THREE.PlaneGeometry(w+1,l+1).rotateX(-Math.PI/2);
  const m=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{h:{value:new THREE.Vector2(w/2,l/2)}},
    vertexShader:`
      uniform vec2 h;
      varying vec2 v;varying float root;
      void main(){
        vec4 p=instanceMatrix*vec4(position,1.);
        p.y+=.023;
        v=position.xz;
        root=-1.;
        if(instanceMatrix[1].y==0.){
          v/=h+.5;
          vec2 d=instanceMatrix[3].xz-cameraPosition.xz;
          root=1.-smoothstep(196.,676.,dot(d,d));
        }
        gl_Position=projectionMatrix*modelViewMatrix*p;
      }`,
    fragmentShader:`
      uniform vec2 h;
      varying vec2 v;varying float root;
      void main(){
        float alpha;
        if(root>=0.){
          float r=dot(v,v);
          float base=1.-smoothstep(.014,.195,r);
          float shade=max(0.,1.-r);
          alpha=root*(.54*base+.27*shade*shade);
        }else{
          vec2 d=abs(v)-h+.43;
          float s=length(max(d,0.))+min(max(d.x,d.y),0.)-.43;
          float body=.82*(1.-smoothstep(-.39,.49,s));
          vec2 q=(abs(v)-h*vec2(.88,.635))*vec2(3.43,2.4);
          float tyre=max(0.,1.-dot(q,q));
          alpha=body+(1.-body)*.89*tyre*tyre;
        }
        gl_FragColor=vec4(.002,.003,.005,alpha);
      }`
  });
  return [g,m];
}

// Reuse the selected tree rows. No new spatial grid, frame callbacks
// or buffers. Cars have priority and the existing 500-quad limit holds.
export class StreetShade extends Scatter {
  constructor(scene,cars,vegetation) {
    super(scene,'live',...underShade(1.75,4.2),{max:190,cap:500,step:8,rigid:true});
    this.load(0,Pack.of(cars,this.cell));
    this.trees=vegetation.filter(row=>row.trunk);
  }
  update(x,z,force,yaw,half){
    if(!super.update(x,z,force,yaw,half))return false;
    const m=this.mesh,attribute=m.instanceMatrix,out=attribute.array;
    let n=m.count,first=this.cap;
    for(const row of this.trees){
      const a=row.mesh.instanceMatrix.array;
      const end=Math.min(row.close,row.mesh.count);
      for(let i=0;i<end&&n<this.cap;i++){
        const j=i*16,X=a[j+12],Z=a[j+14];
        if((X-x)**2+(Z-z)**2>34**2)continue;
        // Every static Pack has a distinct range of row IDs, even if a
        // tree changes detail band or a parked car replaces it next time.
        const id=row.rows[i];
        if(!id||this.rows[n]!==id){
          const radius=.56+Math.min(1.24,Math.sqrt(a[j]**2+a[j+2]**2));
          place(out,n,X,0,Z,0,radius/1.375,0,radius/2.6);
          this.rows[n]=id;
          first=Math.min(first,n);
        }
        n++;
      }
    }
    if(first<n){
      // A hidden draw may have pending car rows. Keep their upload too.
      const r=attribute.updateRanges[0];
      if(r){
        const stop=Math.max(r.start+r.count,n*16);
        r.start=Math.min(r.start,first*16);
        r.count=stop-r.start;
      }else attribute.addUpdateRange(first*16,(n-first)*16);
      attribute.needsUpdate=true;
    }
    m.count=this.all=n;
    m.visible=n>0;
    return true;
  }
}
