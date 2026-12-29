import {reflectPass,passGlass} from './shop-traffic.js';
import * as T from '../vendor/three.module.js';
import {PHONE,THRIFT} from './device.js';
import {floorCull} from './floor-cull.js';
import {flutter} from './hotel-wind.js';
import {shelter} from './reveals.js';
import {opposite,reflection,projectGlass} from './street-glass.js';
import {picture} from './surface.js';
import {frontGeometry} from './shopfront.js';
import {uploadOnce,releaseImage} from './upload.js';

// On the light path a uniform texture fetch was quicker at Maârif with
// identical pixels. Keep the high-detail path selective for larger walls.
// Derivatives must be evaluated before the non-uniform branch.
const atlasRead=THRIFT
  ? `// Only printed surfaces and lower glazing use ink. Other quads
     // share a single texel instead of anisotropically filtering the
     // entire atlas across a narrow bronze or marble return.
     bool ink=(vRole>.5&&vRole<2.5)||(vRole>6.5&&vRole<7.5);
     vec3 printInk=texture2D(map,ink?st:vec2(.5)).rgb;`
  : `vec2 dx=dFdx(st),dy=dFdy(st);
     vec3 printInk=vec3(1.);
     if((vRole>.5&&vRole<2.5)||(vRole>6.5&&vRole<7.5))
       printInk=textureGrad(map,st,dx,dy).rgb;`;

const movingGlass=!PHONE&&!THRIFT;
function material(image,night,spare,street,shade,time){
  const cover=new T.DataTexture(shade.data,shade.width,shade.height,T.RedFormat);
  cover.magFilter=cover.minFilter=T.LinearFilter;
  cover.needsUpdate=true;
  const state=spare?.userData??{streets:[new T.Vector4(),new T.Vector4(),new T.Vector4()],scale:new T.Vector3(),cover:{value:null}};
  state.cover.value=cover;
  state.scale.fromArray(shade.uv);
  state.streets.forEach((v,i)=>v.fromArray(street[i]));
  const map=uploadOnce(new T.Texture(image));
  map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.needsUpdate=true;
  if(spare){
    if(state.track){state.track.last=-1;state.track.id=null;state.pass.w=0}
    spare.map=map;return spare;
  }
  // On recovery / low-memory devices the sky and opposite street already
  // supply the pane reflection. Avoid a second convolution lookup per
  // fragment on those devices. Retain the sun, hemisphere and shadows.
  const m=THRIFT?new T.MeshLambertMaterial({map,vertexColors:true}):
    new T.MeshStandardMaterial({map,vertexColors:true,roughness:.7,envMapIntensity:1.04});
  if(movingGlass){
    state.pass=new T.Vector4(0,0,0,0);
    state.paint=new T.Vector4();
    if(time)state.track={time,last:-1,id:null};
  }
  m.userData=state;
  m.onBeforeCompile=s=>{
    if(movingGlass){
      s.uniforms.uPass={value:state.pass};
      s.uniforms.uPassPaint={value:state.paint};
    }
    s.uniforms.uCover=state.cover;
    s.uniforms.uScale={value:state.scale};
    s.uniforms.uFront={value:state.streets[0]};
    s.uniforms.uLeft={value:state.streets[1]};
    s.uniforms.uRight={value:state.streets[2]};
    s.uniforms.uLime={value:picture('plaster_c.webp',true)};
    s.uniforms.uDusk=night;
    s.uniforms.uBreeze=time??{value:0};
    s.vertexShader=flutter+'uniform vec4 uFront,uLeft,uRight; varying vec4 vOpposite;varying float vAlong;attribute float role; flat varying float vRole; varying vec3 vLocal;\n'+s.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRole=role;vLocal=position;if(role>10.5)transformed=billow(position,uv);'+projectGlass);
    s.fragmentShader='flat varying float vRole; varying vec3 vLocal;uniform float uDusk; uniform vec3 uScale;uniform sampler2D uCover;\n'+reflection+(movingGlass?passGlass:'')+s.fragmentShader
      .replace('#include <map_fragment>',`
        float pane=0.;
        {
        vec2 faceUV=vLocal.xy*uScale.xy+vec2(uScale.z,0.);
        float lip=0.;
        if(vLocal.z>-.012&&vLocal.z<2.452)lip=textureLod(uCover,faceUV,0.).r*2.452;
        float contact=smoothstep(.008,.44,lip-vLocal.z)*smoothstep(-.012,.045,vLocal.z);
        float shade=1.-.49*contact;
        vec2 lime=(vLocal.xy+vec2(.87,.037)*vLocal.z)*.219;
        vec2 lx=dFdx(lime),ly=dFdy(lime);
        vec2 st=vMapUv;
        vec2 footprint=fwidth(st);
        vec3 n,v;
        float incidence=0.;
        bool glazing=vRole>1.5 && vRole<2.5;
        if(glazing || (vRole>7.5 && vRole<=9.5)){
          n=normalize(vNormal);v=normalize(vViewPosition);
          incidence=dot(v,n);
        }
        if(glazing){
          pane=1.;
          // Project into the room behind the outer glazing. Derivatives of
          // position and UV share the local orientation on each flat pane.
          vec3 eyeX=normalize(cross(viewMatrix[1].xyz,n));
          vec2 shift=vec2(dot(v,eyeX),-dot(v,viewMatrix[1].xyz));
          st=clamp(st-shift*vec2(.124,.18)/max(.4,incidence),
                   vec2(.007,.207),vec2(.993,.993));
        }
        ${atlasRead}
        if(vRole>.5 && vRole<2.5) diffuseColor.rgb*=printInk;
        if(pane>.5){
          float angle=1.-max(0.,incidence);
          float edgeShade=smoothstep(.204,.35,vMapUv.y)*smoothstep(0.,.07,min(vMapUv.x,1.-vMapUv.x));
          vec3 glint=facingStreet(n,v,incidence,uDusk);
          ${movingGlass?'glint=reflectPass(glint,v,n,incidence,uDusk);':''}
          totalEmissiveRadiance+=glint*(.108+.86*angle*angle)*(.35+.65*edgeShade);
          totalEmissiveRadiance+=printInk*mix(.61,1.54,uDusk)*(.46+.54*edgeShade);
          diffuseColor.rgb*=.41;
        }else if(vRole<.5){
          vec3 grain=textureGrad(uLime,lime,lx,ly).rgb;
          float wet=1.-smoothstep(.03,.94,vLocal.y+grain.g*.51-.37);
          diffuseColor.rgb*=clamp(.24+grain,.59,1.18)*mix(vec3(1.),vec3(.62,.54,.48),wet);
        }else if(vRole<1.5){
          totalEmissiveRadiance+=printInk*(.19+uDusk*.94);
        }else if(vRole<3.5){
          totalEmissiveRadiance+=diffuseColor.rgb*(.82+3.1*uDusk);
        }else if(vRole>10.5){
          diffuseColor.rgb*=.94+.06*sin(st.x*14.+st.y);
        }else if(vRole>9.5){
          vec3 grain=textureGrad(uLime,lime,lx,ly).rgb;
          vec2 run=vec2(1.57,.095);
          float wash=textureGrad(uLime,lime*run,lx*run,ly*run).g;
          float damp=1.-smoothstep(.43,.79,wash);
          diffuseColor.rgb*=clamp(.08+grain*1.21,.56,1.13)
            *mix(vec3(1.),vec3(.69,.64,.59),damp);
        }else if(vRole>7.5){
          pane=1.;
          float angle=1.-clamp(incidence,0.,1.);
          vec3 light=facingStreet(n,v,incidence,uDusk);
          float edge=min(min(st.x,1.-st.x),min(st.y,1.-st.y));
          float mask=.48+.52*smoothstep(.0,.075,edge);
          // The pane seed travels with the model, including on oblique views.
          float key=fract((vRole-8.)*16.);
          float blind=smoothstep(.0,.024,st.y-(1.-key*.44*step(.54,key)));
          float curtain=1.-smoothstep(.0,.026,min(st.x,1.-st.x)-.27*key);
          float fold=.86+.14*sin(vLocal.x*36.);
          mask*=mix(.67,1.08,key)*(.82+.18*st.y);
          light=mix(light,vec3(.36,.315,.255)*fold,(curtain*.5+blind*.36)*(1.-uDusk));
          diffuseColor.rgb*=.42*fold*mask;
          // The same apartment keeps its shade and colour temperature.
          float lamp=floor((vRole-8.)*16.)/15.;
          float falloff=.53+.47*smoothstep(.03,.46,1.-st.y);
          vec3 warmth=mix(vec3(1.,.42,.14),vec3(.76,.81,.94),key*key);
          float source=falloff*(.39+.72*fract(7.31*key))*(1.-.67*blind);
          source*=mix(.72+.28*st.y,fold,curtain);
          totalEmissiveRadiance+=mask*(light*(.31+angle*angle*.65)
             +warmth*source*lamp*uDusk);
        }else if(vRole>6.5){
          diffuseColor.rgb*=printInk;
        }else if(vRole>5.5){
          vec2 uv=vLocal.xy;
          float line=uv.y*7.+uv.x*9.+sin(uv.y*7.+sin(uv.x*17.));
          float vein=1.-smoothstep(.0,.17,abs(sin(line)));
          diffuseColor.rgb*=.97+.04*sin(uv.x+line*.33)-.13*vein;
          if(vRole>6.125){
            // A joint narrower than a pixel still covers a fraction of
            // that pixel. Filter it rather than leaving gaps in the mesh.
            vec2 seam=1.-smoothstep(vec2(0.),footprint+.007,min(st,1.-st));
            vec2 weight=seam*min(vec2(1.),.018/(footprint+.001));
            diffuseColor.rgb*=1.-.39*max(weight.x,weight.y);
          }
        }else if(vRole>4.5){
          vec2 p=abs(fract(vLocal.xy*6.)-.5);
          float d=abs(p.x+p.y-.41);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.69,.49,.21),.89*(1.-smoothstep(.026,.06,d)));
        }
        diffuseColor.rgb*=shade;
        #ifdef LAMBERT
          // Ambient skylight outside the direct sun. The material keeps
          // the image-based reflection on the full quality path.
          totalEmissiveRadiance+=vColor.rgb*diffuseColor.rgb*mix(vec3(.29,.335,.397),vec3(.014,.019,.032),uDusk);
        #endif
        totalEmissiveRadiance*=mix(shade,1.,.51+.49*uDusk);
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

export function storefronts(scene,city,sky,reference,cars=[]){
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
        const geo=frontGeometry(s,!THRIFT&&!PHONE);
        const shade=shelter(s,geo.attributes.position.array,THRIFT||PHONE);
        const m=material(image,sky.night,spare,opposite(city,s),shade,sky.time);
        spare=null;
        const mesh=new T.Mesh(geo,m);
        mesh.position.set(s.x,0,s.z);
        mesh.rotation.y=Math.atan2(s.dz,-s.dx);
        mesh.receiveShadow=true;
        // Write opaque depth before the much more expensive city wall shader.
        mesh.renderOrder=3;
        const floors=s.upper&&floorCull(geo);
        if(floors||!THRIFT)mesh.onBeforeRender=(renderer,scene,camera)=>{
          if(!THRIFT)m.envMap=reference.envMap;
          if(movingGlass){
            const u=m.userData;
            reflectPass(s,camera.position,cars,u.streets[0].w,u.pass,u.paint,u.track);
          }
          if(floors)floors(camera,mesh.matrixWorld);
        };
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
      m.material.userData.cover.value.dispose();
      m.material.userData.cover.value=null;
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
