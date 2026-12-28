import * as T from '../vendor/three.module.js';
import {PHONE,THRIFT} from '../src/device.js';
import {frontGeometry} from './shopfront.js';
import {uploadOnce,releaseImage} from '../src/upload.js';

// On the light path a uniform texture fetch was quicker at Maârif with
// identical pixels. Keep the high-detail path selective for larger walls.
// Derivatives must be evaluated before the non-uniform branch.
const atlasRead=THRIFT
  ? 'vec3 printInk=texture2D(map,st).rgb;'
  : `vec2 dx=dFdx(st),dy=dFdy(st);
     vec3 printInk=vec3(1.);
     if((vRole>.5&&vRole<2.5)||(vRole>6.5&&vRole<7.5))
       printInk=textureGrad(map,st,dx,dy).rgb;`;

function material(image,night,spare){
  const map=uploadOnce(new T.Texture(image));
  map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.needsUpdate=true;
  if(spare){spare.map=map;return spare}
  const m=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.7,envMapIntensity:1.04});
  m.onBeforeCompile=s=>{
    s.uniforms.uDusk=night;
    s.vertexShader='attribute float role; varying float vRole; varying vec3 vLocal;\n'+s.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRole=role;vLocal=position;');
    s.fragmentShader='varying float vRole; varying vec3 vLocal;uniform float uDusk;\n'+s.fragmentShader
      .replace('#include <map_fragment>',`
        float pane=0.;
        vec2 st=vMapUv;
        if(vRole>1.5 && vRole<2.5){
          pane=1.;
          vec3 ray=normalize(vViewPosition);
          // Project into the room behind the outer glazing. Derivatives of
          // position and UV share the local orientation on each flat pane.
          vec3 eyeX=normalize(cross(viewMatrix[1].xyz,normalize(vNormal)));
          vec2 shift=vec2(dot(ray,eyeX),-dot(ray,viewMatrix[1].xyz));
          st=clamp(st-shift*vec2(.124,.18)/max(.4,dot(ray,normalize(vNormal))),
                   vec2(.007,.207),vec2(.993,.993));
        }
        ${atlasRead}
        if(vRole>.5 && vRole<2.5) diffuseColor.rgb*=printInk;
        if(pane>.5){
          vec3 n=normalize(vNormal),v=normalize(vViewPosition);
          vec3 refl=inverseTransformDirection(reflect(-v,n),viewMatrix);
          float angle=1.-max(0.,dot(v,n));
          float edgeShade=smoothstep(.204,.35,vMapUv.y)*smoothstep(0.,.07,min(vMapUv.x,1.-vMapUv.x));
          float skyBand=smoothstep(.09,.43,refl.y);
          vec3 glint=mix(vec3(.028,.021,.018),vec3(.39,.55,.72),skyBand);
          totalEmissiveRadiance+=glint*(.125+.83*angle*angle)*(1.-.94*uDusk);
          totalEmissiveRadiance+=printInk*mix(.61,1.54,uDusk)*(.46+.54*edgeShade);
          diffuseColor.rgb*=.41;
        }else if(vRole<.5){
          float grime=.5+.5*sin(vLocal.x*34.7+sin(vLocal.x*12.7)+vLocal.y*.8);
          diffuseColor.rgb*=1.-(.17+.16*grime)*(1.-smoothstep(.1,.78,vLocal.y));
        }else if(vRole<1.5){
          totalEmissiveRadiance+=printInk*(.19+uDusk*.94);
        }else if(vRole<3.5){
          totalEmissiveRadiance+=diffuseColor.rgb*(.82+3.1*uDusk);
        }else if(vRole>9.5){
          vec2 uv=vLocal.xy;
          float streak=sin(uv.x*9.1+sin(uv.x*5.7+uv.y*.19));
          diffuseColor.rgb*=.966+.037*streak+.015*sin(uv.y*13.+uv.x*2.7);
        }else if(vRole>7.5){
          pane=1.;
          vec3 n=normalize(vNormal),v=normalize(vViewPosition);
          vec3 dir=inverseTransformDirection(reflect(-v,n),viewMatrix);
          float angle=1.-clamp(dot(n,v),0.,1.);
          float horizon=smoothstep(-.06,.53,dir.y);
          vec3 light=mix(vec3(.045,.037,.034),vec3(.30,.46,.64),horizon);
          float edge=min(min(st.x,1.-st.x),min(st.y,1.-st.y));
          float mask=.48+.52*smoothstep(.0,.075,edge);
          // The pane seed travels with the model, including on oblique views.
          float key=fract((vRole-8.)*16.);
          float blind=smoothstep(.0,.024,st.y-(1.-key*.44*step(.54,key)));
          float curtain=1.-smoothstep(.0,.026,min(st.x,1.-st.x)-.27*key);
          float fold=.86+.14*sin(vLocal.x*36.);
          mask*=mix(.67,1.08,key)*(.82+.18*st.y);
          light=mix(light,vec3(.36,.315,.255)*fold,curtain*.5+blind*.36);
          diffuseColor.rgb*=.42*fold*mask;
          // The same apartment keeps its shade and colour temperature.
          float lamp=floor((vRole-8.)*16.)/15.;
          float falloff=.53+.47*smoothstep(.03,.46,1.-st.y);
          vec3 warmth=mix(vec3(1.,.42,.14),vec3(.76,.81,.94),key*key);
          float source=falloff*(.39+.72*fract(7.31*key))*(1.-.67*blind);
          source*=mix(.72+.28*st.y,fold,curtain);
          totalEmissiveRadiance+=mask*(light*(.28+angle*angle*.65)*(1.-.94*uDusk)
             +warmth*source*lamp*uDusk);
        }else if(vRole>6.5){
          diffuseColor.rgb*=printInk;
        }else if(vRole>5.5){
          vec2 uv=vLocal.xy;
          float line=uv.y*7.+uv.x*9.+sin(uv.y*7.+sin(uv.x*17.));
          float vein=1.-smoothstep(.0,.17,abs(sin(line)));
          diffuseColor.rgb*=.97+.04*sin(uv.x+line*.33)-.13*vein;
        }else if(vRole>4.5){
          vec2 p=abs(fract(vLocal.xy*6.)-.5);
          float d=abs(p.x+p.y-.41);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.69,.49,.21),.89*(1.-smoothstep(.026,.06,d)));
        }
      `)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.69,.16,pane);');
  };
  return m;
}

// Serial painting avoids bursts of uploads on arrival. A worker owns the
// source images and font faces. Older WebKit can paint in an idle callback.
function painter(size){
  let worker,main,unsupported=!globalThis.OffscreenCanvas||!globalThis.Worker;
  async function fallback(shop){
    main??=import('./window-tile.js').then(async api=>[api,await api.samples()]);
    const [api,photos]=await main;
    await new Promise(done=>globalThis.requestIdleCallback?
      requestIdleCallback(done,{timeout:160}):setTimeout(done,16));
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=size;
    return api.paintWindow(canvas,shop,photos);
  }
  return async shop=>{
    if(!unsupported){
      try{
        worker??=new Worker(new URL('./window-worker.js',import.meta.url),{type:'module'});
        const image=await new Promise((resolve,reject)=>{
          const timeout=setTimeout(reject,10000);
          worker.onmessage=e=>{clearTimeout(timeout);resolve(e.data)};
          worker.onerror=()=>{clearTimeout(timeout);reject()};
          worker.postMessage({shop,size});
        });
        if(image)return image;
      }catch{ /* Worker modules and worker fonts are optional. */ }
      worker?.terminate();unsupported=true;
    }
    return fallback(shop);
  };
}

export function storefronts(scene,city,sky,reference){
  const active=new Map(),paint=painter(THRIFT?480:PHONE?512:768);
  const grid=new Map(),cap=THRIFT?5:PHONE?7:12,radius=THRIFT?66:92;
  const cell=(x,z)=>Math.floor(x/100)*4096+Math.floor(z/100);
  for(const s of city.addresses.values()){
    const k=cell(s.x,s.z);
    if(!grid.has(k))grid.set(k,[]);
    grid.get(k).push(s);
  }
  let x0=Infinity,z0=Infinity,queue=[],current=[],pending,spare;
  const dist=s=>(s.x-x0)**2+(s.z-z0)**2;
  async function drain(){
    while(queue.length){
      const s=queue.shift();
      if(active.has(s))continue;
      try{
        const image=await paint(s);
        if(!current.includes(s) || active.size>=cap){releaseImage(image);continue}
        const m=material(image,sky.night,spare);
        spare=null;
        const mesh=new T.Mesh(frontGeometry(s,!THRIFT&&!PHONE),m);
        mesh.position.set(s.x,0,s.z);
        mesh.rotation.y=Math.atan2(s.dz,-s.dx);
        mesh.receiveShadow=true;
        // Write opaque depth before the much more expensive city wall shader.
        mesh.renderOrder=3;
        mesh.onBeforeRender=()=>{m.envMap=reference.envMap};
        mesh.name=s.name;
        scene.add(mesh);active.set(s,mesh);
      }catch(e){console.warn('Storefront unavailable',s.name,e)}
    }
  }
  function focus(x,z){
    if((x0-x)**2+(z0-z)**2<36)return;
    x0=x;z0=z;
    const k=cell(x,z),near=[];
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const rows=grid.get(k+i*4096+j);
      if(rows)for(const s of rows)if(dist(s)<=radius*radius)near.push(s);
    }
    near.sort((a,b)=>dist(a)-dist(b));
    if(near.length>cap)near.length=cap;
    for(const [s,m] of active)if(!near.includes(s)){
      scene.remove(m);active.delete(s);
      m.geometry.dispose();
      if(m.material.map.onUpdate)releaseImage(m.material.map.image);
      m.material.map.dispose();m.material.map=null;
      // Preserve one compiled program across gaps between shops. All texture
      // storage can be returned immediately, even when leaving the district.
      if(spare)m.material.dispose();
      else spare=m.material;
    }
    current=near;
    queue=near.filter(s=>!active.has(s));
    if(queue.length&&!pending)pending=drain().finally(()=>{pending=null});
  }
  return {focus,ready:()=>pending??Promise.resolve(),active};
}
