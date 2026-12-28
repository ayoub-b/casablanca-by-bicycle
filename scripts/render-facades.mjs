// Render every address with the live WebGL material and the streaming worker.
// node scripts/render-facades.mjs <output-directory> [point IDs...]
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {join,normalize,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {once} from 'node:events';

const {chromium}=createRequire(import.meta.url)('playwright');
const root=fileURLToPath(new URL('../',import.meta.url));
const [out,...ids]=process.argv.slice(2);
if(!out)throw Error('Provide an output folder');
await mkdir(out,{recursive:true});
const mime={'.json':'application/json','.js':'text/javascript','.webp':'image/webp',
  '.woff2':'font/woff2','.jpg':'image/jpeg','.png':'image/png'};
const server=createServer(async(req,res)=>{
  try{
    const path=normalize(decodeURIComponent(req.url.split('?')[0]));
    const bytes=await readFile(join(root,path));
    res.writeHead(200,{'content-type':mime[extname(path)]||'application/octet-stream'});
    res.end(bytes);
  }catch{res.writeHead(404);res.end()}
}).listen(0,'127.0.0.1');
await once(server,'listening');
const url='http://127.0.0.1:'+server.address().port+'/';
let browser;
try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const p=await browser.newPage();
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await p.route('**/favicon.ico',r=>r.fulfill({status:204}));
  await p.goto(url+'data/places.json');
  const list=await p.evaluate(async({upper,night,street})=>{
   const T=await import('/vendor/three.module.js');
   const {City}=await import('/src/city.js');
   const {survey}=await import('/src/address-book.js');
   const {storefronts}=await import('/src/fronts.js');
   const city=new City(await fetch('/data/city.json').then(r=>r.json()));
   const {picture,waiting}=await import('/src/surface.js');
   picture('plaster_c.webp',true);await Promise.all(waiting);
   const all=survey(city);
   if(upper)(await import('/src/elevations.js')).planElevations(city);
   const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
   renderer.toneMapping=T.AgXToneMapping;renderer.toneMappingExposure=1.07;
   renderer.setSize(upper?720:592,upper?720:296);
   const scene=new T.Scene(),sky={night:{value:night?1:0}},ref={envMap:null},cam=new T.PerspectiveCamera(33,upper?1:2,.05,480);
   scene.background=new T.Color(night?'#1a2636':'#c6bcad');
   const sun=new T.DirectionalLight('#fff0d6',night?.14:2.08);
   sun.position.set(-4,6,6);
   scene.add(sun,new T.HemisphereLight('#fffaff','#e9c2a8',night?.25:1.64));
   const ground=new T.Mesh(new T.PlaneGeometry(350,350), new T.MeshStandardMaterial({color:'#c4b8aa'}));
   ground.rotation.x=-Math.PI*.5;scene.add(ground);
   const floor=new T.Mesh(new T.PlaneGeometry(350,290),new T.MeshStandardMaterial({color:'#dbcbb7'}));
   floor.position.z=-.03;scene.add(floor);
   const sites=new Map([...all].map(([i,s])=>[i,[s.x,s.z]]));
   const roof=city.roof.bind(city);
   for(const [i,s] of all){s.x=i*200;s.z=0}
   const f=storefronts(scene,city,sky,ref);
   window.photo=async i=>{
     const s=all.get(i);
     const [X,Z]=sites.get(i);
     city.roof=(x,z)=>roof(X+x-s.x,Z+z);
     f.focus(s.x,0);await f.ready();
     const front=f.active.get(s);
     if(!front||f.active.size!==1)throw Error(s.name);
     front.position.set(0,0,0);front.rotation.y=0;
     const blade=s.design?.sign==='blade'; const d=Math.max(s.w*.96,(s.h+(blade?2.8:.22))*1.92)+.5;
     cam.position.set(-d*.095,s.h*.47,d);cam.lookAt(0,s.h*.49+(blade?1.18:.09),0);
     if(upper){
       floor.position.z=[40,41,43,341,945,45,141,492].includes(i)?-490:-.03;
       cam.fov=33;
       const {w,H,x0}=s.upper||{w:s.w,H:s.h,x0:0};
       const distance=Math.max(w,H)*1.92+1.6;
       cam.position.set(-x0-distance*.13,H*.38,distance);
       cam.lookAt(-x0,H*.49,0);
       if(i===45){cam.position.set(45,18,65);cam.lookAt(12,31,-6);cam.fov=52}
       if(i===141){cam.position.set(41,13,51);cam.lookAt(3,17,-4);cam.fov=42}
       if(i===492){cam.position.set(22,4,26);cam.lookAt(6,5,-4);cam.fov=41}
       if(i===945){cam.position.set(-50,9,54);cam.lookAt(-3.63,8.94,-9.09);cam.fov=43.5}
       if(i===40){cam.position.set(62,18,66);cam.lookAt(-13.5,18.5,-17.6);cam.fov=37.5}
       if(i===41){cam.position.set(-48,17,72);cam.lookAt(4.76,31.84,-6.93);cam.fov=48.3}
       cam.updateProjectionMatrix();
       if(i===341){cam.position.set(45,10,46);cam.lookAt(5,15,0)}
       if(i===43){cam.position.set(83,18,98);cam.lookAt(0,32,-2)}
     }
     if(street){
       // Oblique pedestrian view. Check overhangs and the occupied bays below.
       const d=Math.min(19,Math.max(11,s.w*1.12));
       cam.fov=52;cam.updateProjectionMatrix();
       cam.position.set(d*.43,1.67,d);
       cam.lookAt(0,s.h*.94,0);
       if(i===341){cam.position.set(15,1.67,5.85);cam.lookAt(8.01,3.8,-1.305)}
     }
     renderer.render(scene,cam);
     const current=JSON.stringify(renderer.info.memory); if(window.usage&&window.usage!==current)throw Error('growth '+window.usage+' '+current);window.usage=current;
     return renderer.domElement.toDataURL('image/webp',.86).split(',')[1];
   };
   return [...all.values()].filter(s=>!upper||s.upper).map(s=>s.point);
  },{upper:!!process.env.ELEVATIONS,night:!!process.env.DUSK,street:!!process.env.OBLIQUE});
  const selected=ids.length?ids.map(Number):list;
  for(const n of selected){
    if(!list.includes(n))throw Error('Unknown point '+n);
    const pic=await p.evaluate(i=>window.photo(i),n);
    await writeFile(join(out,n+'.webp'),Buffer.from(pic,'base64'));
  }
  if(errors.length)throw Error(errors.join('\n'));
  console.log(selected.length,'renders, stable allocations',await p.evaluate(()=>window.usage));
}finally{
  await browser?.close();
  server.close();
}
