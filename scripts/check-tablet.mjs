// Regression check for flat roads and the independent startup recovery controls.
// Run from the repository root with Playwright, WEBKIT=1 for WebKit.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {extname,join,normalize} from 'node:path';
const {chromium,webkit}=createRequire(import.meta.url)('playwright');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2'};
const server=createServer(async(q,r)=>{
  try{
    const path=normalize('/'+decodeURIComponent(q.url.split('?')[0]));
    const file=path==='/'?'index.html':path;
    // Leave main idle to test recovery independently of the 3D app.
    let data=path==='/src/main.js'?'':await readFile(join(process.cwd(),file));
    if(file==='index.html')data=data.toString().replace(/<script type="importmap">.*?<\/script>/,'');
    r.writeHead(200,{'content-type':types[extname(file)]||'application/octet-stream'});
    r.end(data);
  }catch{r.writeHead(404);r.end()}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
  browser=process.env.WEBKIT?await webkit.launch({executablePath:process.env.WEBKIT_PATH}):
    await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
      args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const page=await browser.newPage({viewport:{width:1180,height:820},
    userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(/THREE\.(WebGLProgram|WebGLShader)/.test(m.text()))errors.push(m.text())});
  await page.goto('http://127.0.0.1:'+server.address().port+'/?place=5km');
  const results=await page.evaluate(async()=>{
    const {IPAD,PHONE}=await import('./src/device.js');
    if(!IPAD || !PHONE)throw Error('Desktop-style iPad lost touch controls');
    const T=await import('./vendor/three.module.js'),{Post}=await import('./src/post.js');
    const renderer=new T.WebGLRenderer({canvas:document.querySelector('#view')});
    const scene=new T.Scene(),post=new Post(renderer,true);
    const plane=new T.Mesh(new T.PlaneGeometry(200,200).rotateX(-Math.PI/2),
      new T.MeshBasicMaterial({color:'#777777',polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:40}));
    plane.position.y=-.05;
    scene.add(plane);
    const sky={sun:new T.DirectionalLight('#fff',4),sunDir:new T.Vector3(-.6,.6,.45).normalize(),
      night:{value:0},rain:{value:0},hour:16,horizon:new T.Color('#bfe0fd')};
    const readings=[];
    for(const [w,h,level] of [[1180,820,1],[1180,820,2],[821,1179,1],[844,390,1]]){
      const cam=new T.PerspectiveCamera(w<h?62:42,w/h,.1,9000);
      cam.position.set(0,1.78,4.5);
      cam.lookAt(0,1,0);
      renderer.setSize(w,h,false);
      post.quality(level,0);
      post.glow=true;
      post.render(scene,cam,sky,null);
      const rt=post.ao[post.full?0:1],rw=rt.width,rh=Math.floor(rt.height*.4);
      const pixels=new Uint8Array(rw*rh*4);
      renderer.readRenderTargetPixels(rt,0,0,rw,rh,pixels);
      let min=255;
      for(let y=0;y<rh;y++){
        let sum=0;
        for(let x=0;x<rw;x++)sum+=pixels[(y*rw+x)*4];
        min=Math.min(min,sum/rw);
      }
      readings.push({w,h,level,min});
    }
    return readings;
  });
  for(const test of results)assert.ok(test.min>250,'False shading across flat road '+JSON.stringify(test));
  console.log('Flat pavement',results);
  await page.waitForSelector('#lightStart',{state:'visible',timeout:22000});
  const link=await page.locator('#lightStart').evaluate(a=>a.href);
  assert.ok(link.endsWith('?place=5km&startup=light'));
  await page.locator('#lightStart').click();
  assert.ok(await page.evaluate(async()=>{
    const {LIGHT_START,THRIFT}=await import('./src/device.js');
    return LIGHT_START && THRIFT===2 && !localStorage.getItem('casa.settings');
  }));
  assert.deepEqual(errors,[]);
  console.log('Stalled startup and one-time lighter launch passed');
}finally{
  await browser?.close();
  server.closeAllConnections();
  server.close();
}
