// What happens to the picture after the city is drawn: contact shade in the corners, glow round bright things, haze towards the sun, and the final grade.
import {Motion, temporal, reproject, halton} from './temporal.js';
import * as THREE from '../vendor/three.module.js';
const VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', HF = THREE.HalfFloatType;
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), qs = new THREE.Scene(); quad.frustumCulled = false; qs.add(quad);
const pass = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
const POS = `uniform sampler2D tDepth;uniform mat4 uInv;uniform vec2 uNF;float lin(float d){return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}vec3 pos(vec2 uv){float d=texture2D(tDepth,uv).x;vec4 p=uInv*vec4(uv*2.-1.,d*2.-1.,1.);return p.xyz/p.w;}`;

export class Post {
  constructor(r, lean = false) { // lean: half the memory for the picture, for phones
    const small = lean && r.extensions.has('EXT_color_buffer_float') ? { type: THREE.UnsignedInt101111Type, format: THREE.RGBFormat } : {};
    this.r = r; const rt = (o = {}) => new THREE.WebGLRenderTarget(2, 2, { type: HF, depthBuffer: false, ...small, ...o }); this.main = rt({ depthBuffer: true, samples: 0 }); this.main.depthTexture = new THREE.DepthTexture(2, 2, THREE.UnsignedIntType);
    this.ao = [rt({ type: THREE.UnsignedByteType, format: THREE.RGBAFormat }), rt({ type: THREE.UnsignedByteType, format: THREE.RGBAFormat })]; this.mip = Array.from({ length: 5 }, () => [rt(), rt()]); const V2 = () => ({ value: new THREE.Vector2() }), inv = { value: new THREE.Matrix4() }, nf = V2(), dep = { value: this.main.depthTexture };
    this.lean=lean;
    this.motion=new Motion();
    this.jitter=new THREE.Vector2();
    this.previousRotation=new THREE.Quaternion();
    this.savedProjection=new THREE.Matrix4();
    this.history=[0,1].map(()=>rt({type:HF,format:THREE.RGBAFormat}));
    this.frame=0;
    this.mAO = pass(`varying vec2 vUv;${POS}uniform vec2 uPx;uniform float uProj,uLight;uniform vec3 uSunV;
      #ifdef LITE
      #define TAPS 2
      #define SCALES 1
      #else
      #define TAPS 3
      #define SCALES 2
      #endif
      float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
      // This pass runs at half size. Its UVs can fall exactly between two
      // full-resolution depth texels. Roundoff used to flip neighbouring
      // reads between rows, creating false creases across flat pavement.
      // Reconstruct each point on the ray through the depth texel centre.
      vec2 depthCentre(vec2 uv){
        return (floor(uv*vec2(textureSize(tDepth,0))+.002)+.5)*uPx;
      }
      void main(){
        vec2 centre=clamp(depthCentre(vUv),1.5*uPx,1.-1.5*uPx);
        float d0=texture2D(tDepth,centre).x;
        if(d0>=.99999){gl_FragColor=vec4(1.);return;}
        vec3 p=pos(centre);
        vec2 dx=vec2(uPx.x,0.),dy=vec2(0.,uPx.y);
        vec3 r=pos(centre+dx)-p,l=p-pos(centre-dx),u=pos(centre+dy)-p,b=p-pos(centre-dy);
        vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(u.z)<abs(b.z)?u:b));
        float occ=0.,ph=ign(gl_FragCoord.xy);for(int s=0;s<SCALES;s++){float R=SCALES==1?1.32:(s==0?.52:2.6);float px=clamp(R*uProj/-p.z,3.*uPx.y,.32);float o=0.;
          for(int i=0;i<4;i++){float a=(float(i)+ph)*1.5707963;vec2 dir=vec2(cos(a)*uPx.x/uPx.y,sin(a));float h=0.;
            for(int j=1;j<=TAPS;j++){float t=(float(j)-.45+ph*.48)/float(TAPS);vec3 q=pos(depthCentre(centre+dir*px*t*t))-p;float q2=dot(q,q);float c=dot(q,n)/sqrt(q2+1e-6)-.09;h=max(h,c*max(0.,1.-q2/(R*R)));}
            o+=h;}
          occ+=o*(SCALES==1?.40:(s==0?.23:.26));}
        // Trace a short segment toward the directional light to catch tire,
        // sole and sill shadows smaller than a shadow map texel.
        float contact=0.;
        if(-p.z<42. && uLight>.01 && dot(n,uSunV)>.045) {
          float range=clamp(-p.z*.035,.16,.76);
          vec3 a=p+n*.016;
          for(int i=1;i<=4;i++) {
            float t=(float(i)-.6*ph)*.25;
            vec3 b=a+uSunV*(range*t*t);
            vec2 uv=centre+(b.xy/(-b.z)-p.xy/(-p.z))*uProj*vec2(uPx.x/uPx.y,1.);
            float dz=-b.z-lin(texture2D(tDepth,uv).r);
            float hit=smoothstep(.012,.036,dz)*(1.-smoothstep(.085,.24,dz));
            contact=max(contact,hit*(1.-t*.52));
          }
        }
        float shade=(1.-min(.82,occ*1.31))*(1.-contact*uLight*.72);
        gl_FragColor=vec4(shade,0.,0.,1.);}`, { tDepth: dep, uInv: inv, uNF: nf, uPx: V2(), uProj: { value: 1 },uLight:{value:1},uSunV:{value:new THREE.Vector3()} });
    this.mBlur = pass(`varying vec2 vUv;${POS}uniform sampler2D tA;uniform vec2 uDir;void main(){float z=lin(texture2D(tDepth,vUv).x),s=0.,w=0.;for(int i=-3;i<=3;i++){vec2 u=vUv+uDir*float(i);float k=exp(-float(i*i)*.12)*exp(-abs(lin(texture2D(tDepth,u).x)-z)/(z*.02+.03));s+=texture2D(tA,u).r*k;w+=k;}gl_FragColor=vec4(s/w,0.,0.,1.);}`, { tDepth: dep, uInv: inv, uNF: nf, tA: { value: null }, uDir: V2() });
    // Single bilateral cross on mobile, two separable filters on High.
    this.mCross=pass(`varying vec2 vUv;${POS}
      uniform sampler2D tA;uniform vec2 uPx;
      void main(){
        float z=lin(texture2D(tDepth,vUv).r);
        float sum=texture2D(tA,vUv).r*1.46,weight=1.46;
        for(int i=0;i<4;i++){
          vec2 off=i<2?vec2(i==0?-1.:1.,0.):vec2(0.,i==2?-1.:1.);
          vec2 uv=vUv+off*2.*uPx;
          float d=lin(texture2D(tDepth,uv).r)-z;
          float k=1./(1.+abs(d)/(.028+.017*z));
          sum+=k*texture2D(tA,uv).r;weight+=k;
        }
        gl_FragColor=vec4(sum/weight,0.,0.,1.);
      }`,{tDepth:dep,uInv:inv,uNF:nf,uPx:V2(),tA:{value:this.ao[0].texture}});
    this.mDown = pass(`varying vec2 vUv;uniform sampler2D tA;uniform vec2 uPx;uniform float uCut;vec3 g(vec2 o){vec3 c=min(texture2D(tA,vUv+o*uPx).rgb,vec3(24.));if(uCut>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uCut,uCut*3.,l)/(1.+l*.12);}return c;}void main(){gl_FragColor=vec4(g(vec2(0.))*.25+(g(vec2(-1.))+g(vec2(1.))+g(vec2(-1.,1.))+g(vec2(1.,-1.)))*.125+(g(vec2(-2.,0.))+g(vec2(2.,0.))+g(vec2(0.,2.))+g(vec2(0.,-2.)))*.0625,1.);}`, { tA: { value: null }, uPx: V2(), uCut: { value: 0 } });
    this.mUp = pass(`varying vec2 vUv;uniform sampler2D tA,tB;uniform vec2 uPx;void main(){vec3 s=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture2D(tA,vUv+vec2(i,j)*uPx).rgb*(i==0?2.:1.)*(j==0?2.:1.)/16.;gl_FragColor=vec4(texture2D(tB,vUv).rgb+s*.9,1.);}`, { tA: { value: null }, tB: { value: null }, uPx: V2() });
    this.mOut = pass(`varying vec2 vUv;uniform sampler2D tC,tA,tB;${POS}uniform float uAO,uBloom,uSeed,uNight;uniform vec2 uPx;uniform vec3 uSunV,uSunC,uHaze;uniform float uShut,uRain;${reproject}
      void main(){vec3 c=texture2D(tC,vUv).rgb;float d=texture2D(tDepth,vUv).x;vec3 p=pos(vUv);float z=length(p),sky=step(.99999,d);
        #ifdef SHARP
          vec3 e=texture2D(tC,vUv+vec2(uPx.x,0.)).rgb+texture2D(tC,vUv-vec2(uPx.x,0.)).rgb+texture2D(tC,vUv+vec2(0.,uPx.y)).rgb+texture2D(tC,vUv-vec2(0.,uPx.y)).rgb;vec3 s=c+(c-e*.25)*.35;c=mix(c,clamp(s,c*.6,c*1.5),1.-sky);
        #endif
        #ifdef BLUR
          vec3 prior=previous(p);
          vec2 vel=(vUv-prior.xy-uDrift)*uShut;
          float span=length(vel/uPx);
          #ifdef COMPACT
          const int taps=1;
          const float threshold=1.65;
          #else
          const int taps=2;
          const float threshold=1.1;
          #endif
          if(span>threshold && prior.z>0. && sky<.5){
            vel*=min(1.,13./span);
            vec3 energy=c;float weight=1.;
            for(int i=-taps;i<=taps;i++){
              if(i==0)continue;
              vec2 uv=vUv+vel*(float(i)*.42/float(taps));
              float dz=abs(lin(texture2D(tDepth,uv).x)+p.z);
              float k=(1.-smoothstep(.06-.02*p.z,.22-.11*p.z,dz))*(1.-.16*abs(float(i)));
              energy+=texture2D(tC,uv).rgb*k;
              weight+=k;
            }
            c=energy/weight;
          }
        #endif
        float ao=mix(1.,texture2D(tA,vUv).r,uAO*(1.-sky)*exp(-z/155.)*mix(.48,1.,smoothstep(.5,2.,z)));
        float lu=dot(c,vec3(.3,.6,.1));
        c*=mix(vec3(ao),vec3(1.),smoothstep(.6,3.,lu))*mix(vec3(1.),vec3(.965,.99,1.04),1.-ao);
        float sd=max(0.,dot(normalize(p),uSunV));
        vec3 dir=mat3(uCam)*normalize(p);
        float density=mix(.00178,.0043,uRain)*(1.-uNight*.45);
        float air=(1.-exp(-density*max(0.,z-5.)))*(1.-sky)*exp(-max(dir.y,0.)*2.7);
        c=mix(c,uHaze*vec3(.79,.90,1.06),air*.84);
        c+=uSunC*(pow(sd,5.)*.17+pow(sd,30.)*.24)*(air*1.6+sky*.26);
        c+=texture2D(tB,vUv).rgb*uBloom;gl_FragColor=vec4(max(c,0.),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        c=gl_FragColor.rgb;float l=dot(c,vec3(.2126,.7152,.0722));// Display-referred print curve after AgX. Protect highlights and keep a
        // small cool toe in shaded streets without tinting emissive colours.
        c=clamp(mix(vec3(l),c,mix(.94,1.43,smoothstep(.07,.38,l))),0.,1.);
        c=mix(c,c*c*(3.-2.*c),mix(.49,.33,uNight));
        c*=mix(vec3(.90,.99,1.086),vec3(1.061,1.014,.958),smoothstep(.21,.76,l));
        c+=vec3(.006,.011,.023)*(1.-smoothstep(0.,.32,l));
        vec2 v=vUv-.5;c*=1.-dot(v,v)*.245;float n=fract(sin(dot(gl_FragCoord.xy+uSeed,vec2(12.9898,78.233)))*43758.5453)-.5;c+=n*(.006+.006*uNight);gl_FragColor=vec4(c,1.);
      }`, { tC: { value: this.main.texture }, tA: { value: null }, tB: { value: null }, tDepth: dep, uInv: inv, uNF: nf, uAO: { value: 1 }, uBloom: { value: .5 }, uSeed: { value: 0 }, uNight: { value: 0 }, uPx: V2(), uSunV: { value: new THREE.Vector3() }, uSunC: { value: new THREE.Color() }, uHaze: { value: new THREE.Color() }, uMe: { value: new THREE.Vector3(0, -99, 0) }, uWas: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Matrix4() }, uShut: { value: 0 } });
    const o=this.mOut.uniforms;
    Object.assign(o,{tMove:{value:this.motion.texture},uDrift:V2(),uRain:{value:0}});
    const {uWas,uCam,uMe,uPx,tMove,uDrift}=o;
    this.resolve=pass('varying vec2 vUv;'+POS+temporal,{
      tNow:{value:this.main.texture},tPast:{value:null},uHistory:{value:0},
      uWas,uCam,uMe,uPx,tMove,uDrift,tDepth:dep,uInv:inv,uNF:nf
    });
    this.mOut.toneMapped = true; this.white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); this.white.needsUpdate = true; this.size = new THREE.Vector2(); this.full = this.glow = true; this.black = new THREE.DataTexture(new Uint8Array(4), 1, 1); this.black.needsUpdate = true;
  }
  draw(m, target) { quad.material = m; this.r.setRenderTarget(target); this.r.render(qs, qcam); }
  quality(level,thrift) {
    const changed=this.full!==(level>1);
    this.full=level>1;
    this.contact=level>0;
    this.accumulate=level>0 && !thrift;
    this.frame=0;
    this.mAO.defines=this.full?{}:{LITE:1};
    if(changed)this.mAO.needsUpdate=true;
    this.w=0;
  }
  fit(){
    this.r.getDrawingBufferSize(this.size);
    const {x:w,y:h}=this.size;
    if(this.w===w && this.h===h)return;
    this.w=w;this.h=h;this.frame=0;
    this.taa=this.accumulate && w*h<=(this.lean?2350000:4200000);
    this.main.setSize(w,h);
    for(const rt of this.history)rt.setSize(this.taa?w:2,this.taa?h:2);
    for(const rt of this.ao)rt.setSize(this.contact?Math.ceil(w/2):2,this.contact?Math.ceil(h/2):2);
    // Return unused attachments after a quality change, including the
    // last upsample target (the deepest level has no upsample pass).
    const n=this.glow?(this.full?this.mip.length:3):0;
    this.mip.forEach((levels,i)=>levels.forEach((t,j)=>{
      if(i+j>=n)t.setSize(2,2);
      else t.setSize(Math.max(2,w>>(i+1)),Math.max(2,h>>(i+1)));
    }));
  }
  render(scene,cam,sky,life){
    this.fit();
    const {r,w,h,mOut:O}=this,o=O.uniforms,prev=o.uCam.value.elements;
    const cut=!this.frame || Math.hypot(cam.position.x-prev[12],cam.position.y-prev[13],cam.position.z-prev[14])>1.6 ||
      Math.abs(cam.quaternion.dot(this.previousRotation))<.988 || Math.abs(sky.hour-this.hour)>.12 ||
      sky.rain.value!==o.uRain.value || Math.abs(cam.fov-this.fov)>1.4;
    if(cut){this.frame=0;o.uShut.value=0}
    this.previousRotation.copy(cam.quaternion);
    this.hour=sky.hour;this.fov=cam.fov;
    this.savedProjection.copy(cam.projectionMatrix);
    const [x,y]=this.taa && this.frame ? halton[(this.frame-1)%8]:[0,0];
    o.uDrift.value.set((x-this.jitter.x)/w,(y-this.jitter.y)/h);
    this.jitter.set(x,y);
    cam.projectionMatrix.elements[8]-=2*x/w;
    cam.projectionMatrix.elements[9]-=2*y/h;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    try {
      r.setRenderTarget(this.main);r.render(scene,cam);
      this.calls={calls:r.info.render.calls,triangles:r.info.render.triangles};
      o.uCam.value.copy(cam.matrixWorld);
      o.uInv.value.copy(cam.projectionMatrixInverse);
      o.uNF.value.set(cam.near,cam.far);o.uPx.value.set(1/w,1/h);
      o.uSunV.value.copy(sky.sunDir).transformDirection(cam.matrixWorldInverse);
      o.uRain.value=sky.rain.value;
      if(this.taa || O.defines?.BLUR!==undefined)this.motion.update(life,cam,o.uWas.value,cut);
      o.tC.value=this.main.texture;
      if(this.taa) {
        const next=this.frame%2,resolve=this.resolve.uniforms;
        resolve.uHistory.value=cut?0:1;
        resolve.tPast.value=this.history[1-next].texture;
        this.draw(this.resolve,this.history[next]);
        o.tC.value=this.history[next].texture;
      }
      if(this.contact){
        const u=this.mAO.uniforms;
        u.uPx.value.copy(o.uPx.value);
        u.uProj.value=cam.projectionMatrix.elements[5]*.5;
        u.uLight.value=Math.min(1,sky.sun.intensity*.20);
        u.uSunV.value.copy(o.uSunV.value);
        this.draw(this.mAO,this.ao[0]);
        if(!this.full){
          this.mCross.uniforms.uPx.value.copy(o.uPx.value);
          this.draw(this.mCross,this.ao[1]);
        } else {
        const b=this.mBlur.uniforms;
        b.tA.value=this.ao[0].texture;b.uDir.value.set(2/w,0);this.draw(this.mBlur,this.ao[1]);
        b.tA.value=this.ao[1].texture;b.uDir.value.set(0,2/h);this.draw(this.mBlur,this.ao[0]);
        }
      }
    let up = null; if (this.glow) { const d = this.mDown.uniforms, U = this.mUp.uniforms, n = this.full ? this.mip.length : 3; for (let i = 0; i < n; i++) { const src = i ? this.mip[i - 1][0] : this.main; d.tA.value = src.texture; d.uPx.value.set(1 / src.width, 1 / src.height); d.uCut.value = i ? 0 : 1.32; this.draw(this.mDown, this.mip[i][0]); }
    up = this.mip[n - 1][0]; for (let i = n - 2; i >= 0; i--) { U.tA.value = up.texture; U.tB.value = this.mip[i][0].texture; U.uPx.value.set(1 / up.width, 1 / up.height); this.draw(this.mUp, up = this.mip[i][1]); } }
      o.tA.value=this.contact?this.ao[this.full?0:1].texture:this.white;
      o.tB.value=up?up.texture:this.black;
      o.uSeed.value=(o.uSeed.value+7.31)%97;
      o.uNight.value=sky.night.value;
      o.uBloom.value=(this.full?.076:.11)+.131*sky.night.value;
      o.uSunC.value.copy(sky.sun.color).multiplyScalar(sky.sun.intensity*.22*(1-sky.night.value*.8));
      o.uHaze.value.copy(sky.horizon);
      this.draw(O,null);
      o.uWas.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
      this.frame++;
    } finally {
      cam.projectionMatrix.copy(this.savedProjection);
      cam.projectionMatrixInverse.copy(this.savedProjection).invert();
    }
  }
}

/** The city as the cars see it: a small cube picture taken at the rider, renewed one side at a time. */
export class Probe {
  constructor(r, scene, pm) { this.r = r; this.scene = scene; this.pm = pm; this.rt = new THREE.WebGLCubeRenderTarget(256, { type: HF, generateMipmaps: false }); this.one = new THREE.WebGLRenderTarget(256, 256, { type: HF, generateMipmaps: false }); this.calm = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: this.one.texture } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;uniform sampler2D t;void main(){vec3 c=texture2D(t,v).rgb;gl_FragColor=vec4(c.r+c.g+c.b<1e6?min(c,vec3(9.)):vec3(1.),1.);}' }); this.cam = new THREE.CubeCamera(.6, 1500, this.rt); this.side = -1; this.at = null; this.users = []; this.rest = 0; for (const c of this.cam.children) c.layers.set(1); }
  /** env: what they mirror until the first picture is ready; it has the same size, so no shader changes later. */
  use(env, ...m) { this.users.push(...m); for (const q of m) q.envMap = env; }
  wetRoads(sky,active) {
    if(this.reflectRoad!==active) {
      this.at=null;
      this.side=-1;
    }
    this.reflectRoad=active;
    for(const m of this.ground){
      if(!active || this.at===null || !this.env)m.envMap=sky;
      m.envMapIntensity=active?.87:.5;
    }
  }
  update(x, z, hour) {
    if (this.rest-- > 0) return;
    if (this.side < 0) { if (this.at && Math.hypot(x - this.at[0], z - this.at[1]) < 18 && Math.abs(hour - this.at[2]) < .12) return; this.at = [x, z, hour]; this.cam.position.set(x, 1.5, z); this.cam.updateMatrixWorld(true); if (this.cam.coordinateSystem !== this.r.coordinateSystem) { this.cam.coordinateSystem = this.r.coordinateSystem; this.cam.updateCoordinateSystem(); this.cam.updateMatrixWorld(true); } this.side = 0; }
    const r = this.r; this.rest = this.pause ?? 2; r.setRenderTarget(this.one); r.render(this.scene, this.cam.children[this.side]); r.setRenderTarget(this.rt, this.side); quad.material = this.calm; r.render(qs, qcam); r.setRenderTarget(null); // one glint thousands of times brighter than white would set every car alight
    if (++this.side < 6) return;
    this.side=-1;
    // The PMREM input and output are distinct. Reuse the filtered
    // destination for every 18 m refresh instead of allocating another.
    if(this.env && this.faceSize!==this.rt.width){
      this.env.dispose();
      this.env=null;
    }
    this.faceSize=this.rt.width;
    this.env=this.pm.fromCubemap(this.rt.texture,this.env);
    for(const m of this.users)m.envMap=this.env.texture;
    if(this.reflectRoad)for(const m of this.ground)m.envMap=this.env.texture;
  }
}
