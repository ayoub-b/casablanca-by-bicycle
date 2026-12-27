import * as THREE from '../vendor/three.module.js';
import { Scatter } from './kit.js';

// A sub-metre detail layer on the pavement. The city lighting grid can't
// resolve individual piers. Project each wall's footprint instead, keeping
// the same bay count, opening hours and phase as the shop shader.
export function threshold(x,z,X,Z,n,style,seed,height,counter) {
  const sd=Math.round(seed*256)/256;
  const length=Math.hypot(X-x,Z-z);
  const shops=counter || (style===0 ? sd*7%1>.50 && length>4.5 : sd*7%1>.35 && length>6);
  const arcade=shops && style===1 && height>13.5;
  // Encode the profile in the unused vertical scale of the flat strip.
  return {x:(x+X)*.5,z:(z+Z)*.5,yaw:Math.atan2(Z-z,X-x),s:length,
    sy:n+(arcade?.75:shops?.5:.25),sz:2+sd};
}
export function thresholds(scene,items,night,open) {
  const g=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI*.5).translate(0,0,-.45);
  const m=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{night,open},
    vertexShader:`
      varying vec4 bay;
      varying vec3 info;
      void main(){
        float code=instanceMatrix[1].y, count=floor(code);
        float span=length(instanceMatrix[0].xz), depth=length(instanceMatrix[2].xz);
        float u=uv.x*count;
        vec4 p=instanceMatrix*vec4(position,1.);
        p.y=.039;
        bay=vec4(u,span/count,-position.z*depth,fract(code));
        info=vec3(count,depth-2.,length(cameraPosition-p.xyz));
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      uniform float night,open;
      varying vec4 bay;
      varying vec3 info;
      float hash(vec2 p){
        p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);
        return fract((p.x+p.y)*p.x);
      }
      void main(){
        float x=abs(fract(bay.x)-.5)*bay.y;
        float z=max(0.,bay.z);
        float pier=max(0.,.5*bay.y-x-.39);
        float arch=step(.62,bay.w), shop=step(.38,bay.w);
        float distance2=pier*pier+z*z;
        float foot=1.-smoothstep(.0,.76,distance2);
        float blanket=.43*exp(-z*3.1)+.25*exp(-z*14.);
        float shade=mix(blanket,.12*exp(-z*2.)+.70*foot,arch);
        float fade=smoothstep(.0,.12,min(bay.x,info.x-bay.x)*bay.y)*(1.-smoothstep(27.,46.,info.z));
        float warmth=0.;
        vec3 colour=vec3(.002,.003,.004);
        if(night>.001 && shop>.5){
          float r=hash(vec2(floor(bay.x)+info.y*311.,info.y*77.));
          float pool=(1.-smoothstep(.18,.48,x/bay.y))*(1.-smoothstep(.1,1.9,z));
          warmth=step(r,open+.06*arch)*night*pool*(.16+.2*fract(r*13.));
          colour+=warmth*mix(vec3(1.,.51,.22),vec3(.51,.84,1.),smoothstep(.26,.86,fract(r*51.31)));
        }
        float opacity=max(shade,warmth);
        gl_FragColor=vec4(colour,opacity*fade);
      }`
  });
  const result=new Scatter(scene,items,g,m,{max:140,cap:680,step:4});
  result.mesh.name='shop thresholds';
  result.mesh.renderOrder=8;
  return result;
}

// Same hash and opening fraction as the glass behind the pier. Match
// shader precision before taking the fractional part of a large product.
function windowSeed(bay,seed) {
  const f=Math.fround;
  let x=f((bay+seed*311)*f(.1031))%1, y=f(seed*77*f(.103))%1;
  const d=f(f(x*f(y+f(33.33)))+f(y*f(x+f(33.33))));
  x=f(x+d);y=f(y+d);
  return f(f(x+y)*x)%1;
}

// Use the wall transforms already gathered for the visible pavement.
// The light tapers out over a few metres and narrows behind a pier.
// 6 bits of azimuth, 6 of intensity and one for the colour temperature.
export function windowLight(mesh,x,z,night,open) {
  let best=0,bearing=0,cool=0;
  const a=mesh.instanceMatrix.array;
  for(let i=0;i<mesh.count*16;i+=16){
    const count=Math.floor(a[i+5]),profile=a[i+5]-count;
    if(profile<.4)continue;
    const dx=x-a[i+12],dz=z-a[i+14];
    const span=Math.hypot(a[i],a[i+2]),u=a[i]/span,v=a[i+2]/span;
    const depth=dx*v-dz*u;
    if(depth<0 || depth>5.5)continue;
    const along=dx*u+dz*v,width=span/count;
    const bay=(along+span*.5)/width;
    if(bay<0 || bay>=count)continue;
    const seed=Math.round((Math.hypot(a[i+8],a[i+10])-2)*256)/256;
    const hue=windowSeed(Math.floor(bay),seed);
    if(hue>open+(profile>.6?.06:0))continue;
    const offset=(.5-bay%1)*width;
    const energy=night*(.7+.3*(hue*112.7%1))*(1-depth/5.5)**1.35*
      Math.min(1,(width*.5-Math.abs(offset))/.65);
    if(energy<=best)continue;
    best=energy;
    bearing=Math.atan2(offset*v+depth*u,offset*u-depth*v);
    cool=hue*51.31%1>.56?4096:0;
  }
  const strength=Math.round(Math.min(1,best)*63);
  return strength ? cool+64*strength+(Math.round(bearing*32/Math.PI)&63) : 0;
}
