import * as THREE from '../vendor/three.module.js';

// A building edge needs just its two endpoints. The four corners and six
// indices of each strip can be shared across the city. Bucket once so that
// walking or driving another 32 m only copies the nearby cells.
const CELL=128, STEP=32;
export class Edges {
  constructor(width,range){
    this.width=width;
    this.range=range;
    this.cells=new Map();
    this.count=0;
    this.lastX=Infinity;
  }
  add(x,z,X,Z){
    const i=Math.floor((x+X)*.5/CELL), j=Math.floor((z+Z)*.5/CELL);
    const key=i*65536+j;
    let c=this.cells.get(key);
    if(!c){
      c={x:(i+.5)*CELL,z:(j+.5)*CELL,r:0,ends:[]};
      this.cells.set(key,c);
    }
    const dx=Math.max(Math.abs(x-c.x),Math.abs(X-c.x));
    const dz=Math.max(Math.abs(z-c.z),Math.abs(Z-c.z));
    c.r=Math.max(c.r,dx*dx+dz*dz);
    c.ends.push(x,z,X,Z);
    this.count++;
  }
  build(mat,order,y=0,shade=false){
    for(const c of this.cells.values()){
      c.ends=new Float32Array(c.ends);
      c.r=Math.sqrt(c.r)+this.width+STEP;
    }
    // A fixed capacity even on jumps from the map. Only the occupied
    // prefix is sent again and no old GPU buffers wait to be collected.
    const g=new THREE.InstancedBufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0, 0,1,0, 1,0,0, 1,1,0],3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0, 0,1,0, 0,1,0, 0,1,0],3));
    g.setIndex([0,2,1,2,3,1]);
    g.setAttribute('aEnds',new THREE.InstancedBufferAttribute(new Float32Array(this.count*4),4)
      .setUsage(THREE.DynamicDrawUsage));
    g.instanceCount=0;
    // The same winding, side, and metre widths as Flat.ribbon(left, 0).
    const expand=`attribute vec4 aEnds;
      vec3 edgePoint(){
        vec2 d=aEnds.zw-aEnds.xy;
        vec2 p=mix(aEnds.xy,aEnds.zw,position.x)
          +normalize(vec2(d.y,-d.x))*${this.width.toFixed(2)}*(1.-position.y);
        return vec3(p.x,0.,p.y);
      }`;
    if(shade){
      mat.vertexShader=expand+`varying float v;
        void main(){v=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(edgePoint(),1.);}`;
    }else{
      const compile=mat.onBeforeCompile,key=mat.customProgramCacheKey()+'-edge-'+this.width;
      mat.customProgramCacheKey=()=>key;
      mat.onBeforeCompile=s=>{
        compile(s);
        s.vertexShader=expand+'\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=edgePoint();');
      };
    }
    const m=this.mesh=new THREE.Mesh(g,mat);
    m.position.y=y;
    m.renderOrder=order;
    m.receiveShadow=!shade;
    m.frustumCulled=false; // position is the unit quad, not the world bounds
    m.visible=false;
    return m;
  }
  focus(x,z,reach){
    if(reach===this.reach && (this.lastX-x)**2+(this.lastZ-z)**2<STEP*STEP)return;
    this.lastX=x;this.lastZ=z;this.reach=reach;
    const g=this.mesh.geometry,a=g.attributes.aEnds;
    let n=0;
    for(const cell of this.cells.values()){
      if((cell.x-x)**2+(cell.z-z)**2>(this.range*reach+cell.r)**2)continue;
      a.array.set(cell.ends,n);
      n+=cell.ends.length;
    }
    this.mesh.visible=n>0;
    g.instanceCount=n/4;
    a.clearUpdateRanges();
    if(n){a.addUpdateRange(0,n);a.needsUpdate=true;}
  }
}
export function perimeters(buildings){
  const lawn=new Edges(11,800),side=new Edges(2.4,800),hem=new Edges(1.7,300);
  for(const b of buildings){
    const p=b.rings[0],strip=b.style===5?lawn:side;
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
      const x=p[j],z=p[j+1],X=p[i],Z=p[i+1],length=Math.hypot(X-x,Z-z);
      if(length>3)strip.add(x,z,X,Z);
      if(length>1.2)hem.add(x,z,X,Z);
    }
  }
  return {lawn,side,hem,focus(x,z,reach){
    lawn.focus(x,z,reach);side.focus(x,z,reach);hem.focus(x,z,reach);
  }};
}
