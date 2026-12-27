import * as T from '../vendor/three.module.js';

// Camera reprojection is per pixel. For independent movers a small depth-tested
// grid carries the difference between their current and previous world centres.
// Rasterize conservative bounds without rendering the city a second time.
export class Motion {
  constructor() {
    this.w=144;this.h=80;
    this.data=new Float32Array(this.w*this.h*4);
    this.texture=new T.DataTexture(this.data,this.w,this.h,T.RGBAFormat,T.FloatType);
    this.last=new WeakMap();
    this.screen=new T.Vector3();this.from=new T.Vector3();this.to=new T.Vector3();
  }
  update(life,cam,prev,cut) {
    const {w,h,data,screen,from,to}=this;
    data.fill(0);
    this.count=0;
    for(const group of [life?.cars,life?.mopeds,life?.people,life?.departures,life?.shoppers,life?.returns]){
      if(!group)continue;
      const car=group===life.cars, bike=group===life.mopeds;
      for(const q of group){
        // Track the turning cart separately from its attendant. The
        // wheels follow a wider arc and stay put after the release.
        const basket=group===life.returns && q.isMesh;
        const x=basket?q.position.x:q.X,z=basket?q.position.z:q.Z;
        if(q.off || ((q.mall || q.trolley) && !q.here) || (basket && !q.visible) || !Number.isFinite(x+z) || (x-cam.position.x)**2+(z-cam.position.z)**2>65*65){
          this.last.delete(q);continue;
        }
        let old=this.last.get(q);
        if(!old){this.last.set(q,{x,z});continue}
        const X=old.x,Z=old.z;
        old.x=x;old.z=z;
        const ds=(X-x)**2+(Z-z)**2;
        if(cut||ds<1e-6||ds>3.5**2)continue;
        const bus=q.model==='bus',y=bus?1.57:car?.78:basket?.52:.86;
        screen.set(x,y,z).applyMatrix4(cam.matrixWorldInverse);
        const d=-screen.z;
        if(d<.3)continue;
        screen.applyMatrix4(cam.projectionMatrix);
        const u=(screen.x*.5+.5)*w,v=(screen.y*.5+.5)*h;
        const px=cam.projectionMatrix.elements[5]*h*.5/d;
        const spread=car?(bus?4.7:2):bike?.92:basket?.52:.36;
        const dx=1+px*spread*w/h/cam.aspect,dy=1+px*y*1.08;
        if(u+dx<0||u-dx>w||v+dy<0||v-dy>h)continue;
        from.set(X,y,Z).applyMatrix4(prev);
        to.set(x,y,z).applyMatrix4(prev);
        const vx=(to.x-from.x)*.5,vy=(to.y-from.y)*.5;
        if(!Number.isFinite(vx+vy)||Math.max(Math.abs(vx),Math.abs(vy))>.45)continue;
        this.count++;
        for(let j=Math.max(0,Math.floor(v-dy));j<Math.min(h,v+dy);j++)
        for(let i=Math.max(0,Math.floor(u-dx));i<Math.min(w,u+dx);i++){
          const k=(j*w+i)*4;
          if(data[k+2] && data[k+2]<d)continue;
          data[k]=vx;data[k+1]=vy;data[k+2]=d;data[k+3]=spread+.24;
        }
      }
    }
    this.texture.needsUpdate=true;
  }
}

// Eight centred Halton offsets, in pixels.
export const halton=[[0,-1/6],[-.25,1/6],[.25,-7/18],[-.375,-1/18],[.125,5/18],[-.125,-5/18],[.375,1/18],[-.4375,7/18]];
export const reproject=`
  uniform sampler2D tMove;
  uniform mat4 uWas,uCam;
  uniform vec3 uMe;
  uniform vec2 uDrift;
  vec3 previous(vec3 p){
    vec3 world=(uCam*vec4(p,1.)).xyz;
    vec4 clip=uWas*vec4(world,1.);
    vec2 uv=clip.xy/max(.001,clip.w)*.5+.5;
    vec4 motion=texture2D(tMove,vUv);
    float actor=step(abs(-p.z-motion.z),motion.w)*step(.01,motion.z);
    float own=1.-smoothstep(1.05,1.52,length((world-uMe)*vec3(1.,.80,1.)));
    return mix(vec3(uv-actor*motion.xy,clip.w),vec3(vUv-uDrift,-p.z),own);
  }
`;

// Store linear depth in alpha. Clip history against this frame's cross
// neighbourhood before accumulation. Reject uncovered surfaces and camera cuts.
export const temporal=`
  uniform sampler2D tNow,tPast;
  uniform vec2 uPx;
  uniform float uHistory;
  ${reproject}
  void main(){
    vec3 now=texture2D(tNow,vUv).rgb;
    vec3 p=pos(vUv);
    vec3 q=previous(p);
    vec4 past=texture2D(tPast,q.xy);
    float trust=uHistory;
    if(min(q.x,q.y)<0. || max(q.x,q.y)>1. || q.z<0.)trust=0.;
    float depth=abs(q.z-past.w);
    trust*=1.-smoothstep(.055+.014*q.z,.13+.06*q.z,depth);
    vec3 a=texture2D(tNow,vUv+vec2(uPx.x,0.)).rgb;
    vec3 b=texture2D(tNow,vUv-vec2(uPx.x,0.)).rgb;
    vec3 c=texture2D(tNow,vUv+vec2(0.,uPx.y)).rgb;
    vec3 d=texture2D(tNow,vUv-vec2(0.,uPx.y)).rgb;
    vec3 lo=min(now,min(min(a,b),min(c,d))),hi=max(now,max(max(a,b),max(c,d)));
    vec3 margin=(hi-lo)*.055+.001;
    vec3 old=clamp(past.rgb,lo-margin,hi+margin);
    float speed=length((vUv-q.xy-uDrift)/uPx);
    float change=length(now-old)/(.18+length(now)+length(old));
    float keep=trust*mix(.86,.61,smoothstep(.15,6.,speed))*(1.-.56*smoothstep(.18,.65,change));
    gl_FragColor=vec4(max(mix(now,old,keep),0.),min(12000.,-p.z));
  }
`;
