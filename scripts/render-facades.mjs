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
  const list=await p.evaluate(async()=>{
   const T=await import('/vendor/three.module.js');
   const {City}=await import('/src/city.js');
   const {survey}=await import('/src/address-book.js');
   const {storefronts}=await import('/src/fronts.js');
   const city=new City(await fetch('/data/city.json').then(r=>r.json()));
   const all=survey(city);
   const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
   renderer.toneMapping=T.AgXToneMapping;renderer.toneMappingExposure=1.07;
   renderer.setSize(592,296);
   const scene=new T.Scene(),sky={night:{value:0}},ref={envMap:null},cam=new T.PerspectiveCamera(33,2,.02,110);
   scene.background=new T.Color('#c6bcad');
   const sun=new T.DirectionalLight('#fff0d6',2.08);
   sun.position.set(-4,6,6);
   scene.add(sun,new T.HemisphereLight('#fffaff','#e9c2a8',1.64));
   const ground=new T.Mesh(new T.PlaneGeometry(90,90), new T.MeshStandardMaterial({color:'#c4b8aa'}));
   ground.rotation.x=-Math.PI*.5;scene.add(ground);
   const floor=new T.Mesh(new T.PlaneGeometry(90,45),new T.MeshStandardMaterial({color:'#dbcbb7'}));
   floor.position.z=-.03;scene.add(floor);
   for(const [i,s] of all){s.x=i*200;s.z=0}
   const f=storefronts(scene,city,sky,ref);
   window.photo=async i=>{
     const s=all.get(i);
     f.focus(s.x,0);await f.ready();
     const front=f.active.get(s);
     if(!front||f.active.size!==1)throw Error(s.name);
     front.position.set(0,0,0);front.rotation.y=0;
     const blade=s.design?.sign==='blade'; const d=Math.max(s.w*.96,(s.h+(blade?2.8:.22))*1.92)+.5;
     cam.position.set(-d*.095,s.h*.47,d);cam.lookAt(0,s.h*.49+(blade?1.18:.09),0);
     renderer.render(scene,cam);
     const current=JSON.stringify(renderer.info.memory); if(window.usage&&window.usage!==current)throw Error('growth '+window.usage+' '+current);window.usage=current;
     return renderer.domElement.toDataURL('image/webp',.86).split(',')[1];
   };
   return [...all.keys()];
  });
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
