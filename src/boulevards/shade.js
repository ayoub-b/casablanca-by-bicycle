import * as T from '../../vendor/three.module.js';
import {Path} from '../city.js';
import {paths} from './lots.js';
// Flat-road penumbrae. Cache 2D footprints once, then shear the silhouette
// in the vertex shader as the sun moves. No extra light, render target or pass
// over the city. The ordinary depth buffer keeps people and wheels in front.
export function streetShadows(scene,sky,city){
  const pos=[],opacity=[],idx=[];
  function strip(A,B,C,D,s,t=s){
    const j=pos.length/3;
    pos.push(...A,...B,...C,...D);opacity.push(s,s,t,t);
    idx.push(j,j+1,j+2,j,j+2,j+3);
  }
  function shade(x,z,dx,dz,w,h,d,power){
    const q=(a,b)=>[x+dx*a-dz*b,h,z+dz*a+dx*b];
    strip(q(-w,-d),q(w,-d),q(w,d),q(-w,d),power);
    for(const s of [-1,1]){
      strip(q(-w,s*d),q(w,s*d),q(w+.32,s*(d+.41)),q(-w-.32,s*(d+.41)),power,0);
      strip(q(s*w,d),q(s*w,-d),q(s*(w+.32),-d-.41),q(s*(w+.32),d+.41),power,0);
    }
  }
  const route=new Path(paths.mars.flat());
  for(const [m,d] of [[469,1.3],[583,5.4]]){
    const {x,z,dx,dz}=route.at(m,{});
    shade(x+dz*6.9,z-dx*6.9,-dz,dx,14.4,5.7,d,.54);
    shade(x+dz*6.9,z-dx*6.9,-dz,dx,14,0,d+.1,.13);
  }
  for(const [x,z,nx,nz]of [[1024,3162,-.88,.47],[970,3172,.81,-.59]])
    shade(x,z,nz,-nx,7,5,5,.46);
  shade(-1061.4,4472.2,.354,-.935,19.5,4.35,2.4,.51);
  for(const {x,z,sy,yaw} of city.boulevardPalms||[]){
    const h=sy*8;
    strip([x-.19,0,z],[x+.19,0,z],[x+.14,h,z],[x-.14,h,z],.41);
    for(let i=0;i<16;i++){
      const a=i*2.4+yaw,u=Math.sin(a),v=Math.cos(a),r=2.75+.75*Math.sin(i+z);
      strip([x,h,z],[x+.03,h,z],[x+r*u*.46+.29*v,h+.59,z+r*v*.46-.29*u],[x+r*u*.46-.29*v,h+.59,z+r*v*.46+.29*u],.39,.24);
      strip([x+r*u*.46-.29*v,h+.59,z+r*v*.46+.29*u],[x+r*u*.46+.29*v,h+.59,z+r*v*.46-.29*u],[x+r*u+.02,h-.41,z+r*v],[x+r*u,h-.41,z+r*v],.24,.035);
    }
  }
  const mesh=new T.BufferGeometry();
  mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  mesh.setAttribute('shade',new T.Float32BufferAttribute(opacity,1));mesh.setIndex(idx);
  const m=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    uniforms:{sun:{value:sky.sunDir},cloud:sky.rain,night:sky.night},
    vertexShader:`attribute float shade;uniform vec3 sun;uniform float cloud,night;varying float alpha;
    void main(){
      vec2 p=position.xz-position.y*sun.xz/max(sun.y,.32);
      float strength=position.y<.01?.88:(1.-.77*cloud)*(1.-night)*smoothstep(.05,.4,sun.y);
      alpha=shade*strength*(1.-smoothstep(100.,180.,distance(p,cameraPosition.xz)));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x,.034,p.y,1.);
    }`,
    fragmentShader:`varying float alpha;void main(){gl_FragColor=vec4(.019,.032,.056,alpha);}`
  });
  const o=new T.Mesh(mesh,m);o.renderOrder=2;scene.add(o);
}
