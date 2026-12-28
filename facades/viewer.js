// Only loaded from the notebook. Reuse the game's meshes, texture worker,
// day/night uniform, and disposal path. No frame loop while the view is idle.
import * as T from '../vendor/three.module.js';
import {City} from '../src/city.js';
import {survey} from '../src/address-book.js';
import {planElevations} from '../src/elevations.js';
import {picture,waiting} from '../src/surface.js';
import {storefronts} from '../src/fronts.js';

async function setup(){
  const response=await fetch(new URL('../data/city.json',import.meta.url));
  if(!response.ok)throw Error('City data unavailable');
  const city=new City(await response.json()),sites=survey(city);
  planElevations(city);
  const scene=new T.Scene(),sky={night:{value:0}},camera=new T.PerspectiveCamera(36,1.35,.04,600);
  const renderer=new T.WebGLRenderer({antialias:true});
  renderer.toneMapping=T.AgXToneMapping;
  renderer.toneMappingExposure=1.07;
  renderer.setSize(972,720,false);
  const canvas=renderer.domElement;
  canvas.style.cssText='width:100%;height:auto;display:block;cursor:grab;touch-action:pan-y;border-radius:6px';
  const sun=new T.DirectionalLight('#fff0d6',2);
  sun.position.set(-4,6,6);
  const hemi=new T.HemisphereLight('#fffaff','#e9c2a8');
  scene.add(sun,hemi);
  const floor=new T.Mesh(new T.PlaneGeometry(460,460),new T.MeshStandardMaterial({color:'#c4b8aa'}));
  floor.rotation.x=-Math.PI*.5;scene.add(floor);
  picture('plaster_c.webp',true);
  await Promise.all(waiting);
  // Separate addresses for the streaming grid only. Reflect the actual
  // opposite street, even when two entrances share the same wall.
  const real=new Map(),roof=city.roof.bind(city);
  for(const [id,s] of sites){real.set(id,[s.x,s.z]);s.x=id*200;s.z=0}
  const fronts=storefronts(scene,city,sky,{envMap:null});
  return {scene,sky,camera,renderer,canvas,sun,hemi,city,sites,fronts,real,roof};
}

let studio;
export async function inspect(host,id,close){
  studio??=setup().catch(e=>{studio=null;throw e});
  const {scene,sky,camera,renderer,canvas,sun,hemi,city,sites,fronts,real,roof}=await studio;
  if(!host.isConnected)return;
  const s=sites.get(id),[X,Z]=real.get(id);
  city.roof=(x,z)=>roof(X+x-s.x,Z+z);
  fronts.focus(s.x,0);
  await fronts.ready();
  if(!host.isConnected)return;
  const model=fronts.active.get(s);
  if(!model)throw Error('Model unavailable');
  model.position.set(0,0,0);model.rotation.y=0;
  canvas.setAttribute('aria-label',s.name);
  const bar=document.createElement('div');bar.className='split';
  host.replaceChildren(canvas,bar);
  const angle=document.createElement('input');
  angle.type='range';angle.min=-67;angle.max=67;angle.setAttribute('aria-label','Angle de vue');
  const light=document.createElement('button');
  bar.append('Angle',angle,light);
  const box=new T.Box3().setFromBufferAttribute(model.geometry.attributes.position);
  const size=box.getSize(new T.Vector3()),target=box.getCenter(new T.Vector3());
  if(close||!s.upper){
    const blade=s.design.sign==='blade';
    size.set(s.w,s.h+(blade?2.54:.29),1.6);
    target.set(0,size.y*.49,.25);
    if(id===341)target.set(8.01,3.8,-1.305);
  }
  angle.value=s.upper?.paths?({41:-27,945:-39,45:41,341:48}[id]??32):-9;
  const draw=()=>{
    const dark=sky.night.value;
    light.textContent=dark?'Jour':'Nuit';
    sun.intensity=dark?.14:2.08;hemi.intensity=dark?.25:1.64;
    scene.background=new T.Color(dark?'#1a2636':'#d7cdbf');
    const a=Number(angle.value)*Math.PI/180;
    const d=Math.max(size.y,(size.x*Math.cos(a)+size.z*Math.abs(Math.sin(a)))/camera.aspect)*1.69+
      Math.min(size.z*.46,size.y*.58);
    camera.position.set(target.x+Math.sin(a)*d,target.y-size.y*.092,target.z+Math.cos(a)*d);
    camera.lookAt(target);renderer.render(scene,camera);
  };
  angle.oninput=draw;
  light.onclick=()=>{sky.night.value=1-sky.night.value;draw()};
  let start,origin;
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);start=e.clientX;origin=+angle.value};
  canvas.onpointermove=e=>{
    if(!canvas.hasPointerCapture(e.pointerId))return;
    angle.value=origin+(start-e.clientX)*120/canvas.clientWidth;draw();
  };
  draw();
}
