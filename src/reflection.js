import * as THREE from '../vendor/three.module.js';
import { PHONE } from './device.js';

// Reproject the last local reflection with its own view/projection.
// Reflections on rough spots use the prefiltered levels of the same view.
const reflected=`
  if(uMirror>0. && uRain>.5){
    vec4 clip=uWetVP*vec4(vW.x,0.,vW.z,1.);
    vec2 uv=clip.xy/max(clip.w,.01)*.5+.5;
    float edge=max(abs(uv.x-.5),abs(uv.y-.5));
    float mask=(1.-smoothstep(.425,.5,edge))*(1.-smoothstep(38.,80.,clip.w));
    if(mask>0.){
      float slope=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
      // Air/water Fresnel, accounting for the steeper grazing angle
      // at a rippled surface through its perturbed normal.
      float fresnel=.0204+.9796*pow(1.-slope,5.);
      float film=mix(.68,1.,waterDepth);
      float lod=mix(1.65,.18,waterDepth)+.15*log2(1.+max(0.,clip.w));
      vec2 distortion=gBump*vec2(.055,.108);
      vec3 reflection=textureLod(tWet,uv+distortion,lod).rgb;
      float amount=mask*film*fresnel;
      outgoingLight=mix(outgoingLight,min(reflection,vec3(7.)),amount);
    }
  }`;
export class WetMirror {
  constructor(floor,surfaces) {
    this.floor=floor;
    this.cam=new THREE.PerspectiveCamera();
    this.dir=new THREE.Vector3();
    this.view=new THREE.Matrix4();
    this.uniforms={uMirror:{value:0},tWet:{value:null},uWetVP:{value:this.view}};
    this.lastEye=new THREE.Vector3();this.forward=new THREE.Vector3();
    for(const m of surfaces){
      const compile=m.onBeforeCompile, key=m.customProgramCacheKey();
      m.customProgramCacheKey=()=>key+'-wet';
      m.onBeforeCompile=s=>{
        compile(s);
        Object.assign(s.uniforms,this.uniforms);
        s.fragmentShader=`uniform float uMirror;uniform sampler2D tWet;
          uniform mat4 uWetVP;float waterDepth;\n`+s.fragmentShader
          .replace('float pool=depthAt(w);','float pool=depthAt(w);waterDepth=pool;')
          .replace('#include <opaque_fragment>',reflected+'\n#include <opaque_fragment>');
      };
    }
  }
  render(renderer,scene,camera,enabled) {
    const u=this.uniforms;
    u.uMirror.value=0;
    if(!enabled || camera.position.y>5) {
      if(this.rt){this.rt.dispose();this.rt=null;u.tWet.value=null;}
      return;
    }
    const scale=Math.min(.5,(PHONE?360:640)/Math.max(renderer.domElement.width,renderer.domElement.height));
    const w=Math.ceil(renderer.domElement.width*scale),h=Math.ceil(renderer.domElement.height*scale);
    camera.getWorldDirection(this.dir);
    if(PHONE && this.rt?.width===w && this.rt.height===h && this.hold-->0 &&
       this.lastEye.distanceToSquared(camera.position)<.64 && this.forward.dot(this.dir)>.995) {
      u.uMirror.value=1;
      return;
    }
    this.hold=2;this.lastEye.copy(camera.position);this.forward.copy(this.dir);
    if(!this.rt){
      this.rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,
        generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
      u.tWet.value=this.rt.texture;
    }
    this.rt.setSize(w,h);
    const m=this.cam;
    // Layer one contains architecture and lights. Only nearby objects
    // are legible in water. Cut the far plane and skip the floor itself.
    m.layers.set(1);m.layers.enable(2);
    m.position.copy(camera.position);m.position.y*=-1;
    camera.getWorldDirection(this.dir);this.dir.y*=-1;
    m.up.set(0,1,0).applyQuaternion(camera.quaternion);m.up.y*=-1;
    m.lookAt(this.dir.add(m.position));
    m.fov=camera.fov+5;m.aspect=camera.aspect;m.near=.15;m.far=115;
    m.updateProjectionMatrix();m.updateMatrixWorld();
    this.view.multiplyMatrices(m.projectionMatrix,m.matrixWorldInverse);
    const target=renderer.getRenderTarget(),refresh=renderer.shadowMap.needsUpdate;
    const visible=this.floor.visible;
    this.floor.visible=false;
    renderer.shadowMap.needsUpdate=false;
    try{
      renderer.setRenderTarget(this.rt);
      renderer.render(scene,m);
      this.calls=renderer.info.render.calls;
      this.triangles=renderer.info.render.triangles;
      u.uMirror.value=1;
    }finally{
      renderer.setRenderTarget(target);
      renderer.shadowMap.needsUpdate=refresh;
      this.floor.visible=visible;
    }
  }
}
