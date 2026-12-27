// Run from the repository root with Playwright and WebGL 2 support.
// FAST=1 skips the expensive shader warmup on software GL.
// IPHONE=1 tests a reload with lost session storage and saved High quality.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {extname,join,normalize} from 'node:path';
const {chromium}=createRequire(import.meta.url)('playwright');
const types={'.mp3':'audio/mpeg','.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2'};
const server=createServer(async(q,r)=>{
  try{
    const path=normalize('/'+decodeURIComponent(q.url.split('?')[0]));
    const file=path==='/'?'index.html':path;
    let data=await readFile(join(process.cwd(),file));
    if(process.env.FAST && path==='/src/main.js'){
      data=data.toString().replace('await b0(wait);','').replace('shadowTick = 0; paintAll(); ui.job(null);','shadowTick=0;ui.job(null);');
    }
    r.writeHead(200,{'content-type':types[extname(file)]||'application/octet-stream'});
    r.end(data);
  }catch{r.writeHead(404);r.end()}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/';
let browser;
try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const iphone=!!process.env.IPHONE;
  const page=await browser.newPage({
    userAgent:iphone?'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1':undefined,
    viewport:{width:874,height:402},deviceScaleFactor:3,hasTouch:true,isMobile:true});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
  let navigations=0;
  // Removing the one-time startup flag with replaceState fires a
  // same-document navigation. Count only actual document requests.
  page.on('request',req=>{
    if(req.isNavigationRequest() && req.frame()===page.mainFrame())navigations++;
  });
  await page.addInitScript(()=>{
    // Advance the simulation manually so the GPU can stall independently.
    window.requestAnimationFrame=()=>1;
    const suspend=AudioContext.prototype.suspend;
    AudioContext.prototype.suspend=function(){
      window.suspended=this;
      return suspend.call(this);
    };
    addEventListener('webglcontextrestored',()=>window.restored=true,true);
  });
  const wait=fn=>page.waitForFunction(fn,null,{timeout:420000,polling:50});
  // Seed the last sample with no pagehide, as on abrupt termination.
  await page.goto(url+'diagnostics.html');
  await page.evaluate(async()=>{
    const {RideLog}=await import('./src/diagnostics.js');
    const log=new RideLog({},()=>({mode:'ride',frames:12700}));
    log.state('active');
    history.replaceState(null,'','./');
  });
  if(iphone)await page.evaluate(()=>{
    sessionStorage.clear();
    localStorage.setItem('casa.settings',JSON.stringify({quality:'high'}));
  });
  navigations=0;
  await page.reload();
  await wait(()=>document.querySelector('#recovery[open]'));
  assert.ok(await page.evaluate(()=>!window.ride && !localStorage.getItem('casa.start')));
  const pending=page.waitForEvent('download');
  await page.evaluate(()=>document.querySelector('#save-report').click());
  const early=JSON.parse(await readFile(await (await pending).path(),'utf8'));
  assert.equal(early.diagnostics.previous.state,'unfinished');
  assert.equal(early.diagnostics.previous.samples.at(-1).frames,12700);
  console.log('Unfinished reload stopped before city creation, report retained');
  await page.evaluate(()=>document.querySelector('#restart-ride').click());
  await wait(()=>window.ride&&!ride.busy());
  if(iphone){
    const recovery=await page.evaluate(()=>{
      const sample=ride.diagnostics().current.samples.at(-1);
      return [sample.iphone,sample.recovering,sample.thrift,sample.level,sample.pixelRatio,
        JSON.parse(localStorage.getItem('casa.settings')).quality];
    });
    assert.deepEqual(recovery,[true,true,2,0,.75,'high']);
    console.log('iPhone interrupted ride starts light without overwriting High');
  }
  await page.evaluate(()=>{
    document.querySelector('[data-mode=ride]').click();
    for(let i=0;i<120;i++)ride.step(.025,performance.now()+i*25);
  });
  const map=await page.evaluate(()=>{
    const {maps,bike}=ride.G;
    maps.finish(1e9);
    const mini=document.querySelector('#mini');
    for(const [x,z] of [[731,-27],[-341,5941],[2044,6407],[-1082,-1212]]){
      maps.mini(mini,{...bike,x,z},null,null,new Set());
      if(maps.sheet.width!==512 || maps.sheet.height!==512 ||
         x<maps.x0 || x>maps.x0+512/maps.s || z<maps.z0 || z>maps.z0+512/maps.s)
        throw new Error('Mini map failed to follow rider');
    }
    ride.act.map();
    const big=document.querySelector('#big');
    ride.act.close();
    return {width:big.width,height:big.height,closed:maps.c===null};
  });
  assert.deepEqual(map,{width:0,height:0,closed:true});
  await page.setViewportSize({width:402,height:874});
  await wait(()=>ride.diagnostics().current.samples.some(s=>s.event==='resize'));
  await page.setViewportSize({width:874,height:402});
  await wait(()=>ride.diagnostics().current.samples.filter(s=>s.event==='resize').length>=2);
  // Reproduce a mid-ride loss after the startup watchdog has cleared.
  await wait(()=>!localStorage.getItem('casa.start'));
  console.log('Ready, forcing WebGL loss');
  const pose=await page.evaluate(()=>{
    const {x,z}=ride.G.bike;
    window.lose=ride.G.renderer.getContext().getExtension('WEBGL_lose_context');
    window.lose.loseContext();
    return {x,z};
  });
  await wait(()=>document.querySelector('#recovery[open]'));
  await wait(()=>window.suspended?.state==='suspended');
  await page.waitForTimeout(4600); // exceeds the old automatic reload timeout
  assert.equal(navigations,1);
  await page.evaluate(()=>window.lose.restoreContext());
  await wait(()=>window.restored);
  await page.waitForTimeout(600);
  assert.equal(navigations,1);
  assert.deepEqual(await page.evaluate(()=>{
    ride.step(.04,performance.now());
    const {x,z}=JSON.parse(localStorage.getItem('casa.ride'));
    return {x,z};
  }),pose);
  const event=page.waitForEvent('download');
  await page.evaluate(()=>document.querySelector('#save-report').click());
  const file=await event;
  const report=JSON.parse(await readFile(await file.path(),'utf8'));
  assert.equal(report.diagnostics.current.state,'webglcontextlost');
  const sample=report.diagnostics.current.samples.at(-1);
  assert.equal(sample.event,'webglcontextlost');
  assert.equal(sample.mode,'ride');
  assert.equal(sample.rain,false);
  assert.equal(sample.stage,100);
  assert.equal(sample.mapPixels,512*512);
  assert.deepEqual(sample.buffer,report.diagnostics.current.samples.filter(s=>s.event==='resize').at(-1).detail.requested);
  assert.ok(sample.textures>0 && sample.cell200m.length===2);
  assert.ok(await page.evaluate(()=>document.querySelector('#recovery').open));
  console.log('Graphics restored, report downloaded, still on first page');
  await Promise.all([
    page.waitForNavigation({waitUntil:'domcontentloaded'}),
    page.evaluate(()=>document.querySelector('#restart-ride').click())
  ]);
  await wait(()=>JSON.parse(localStorage.getItem('casa.health.v1'))?.state==='loading');
  assert.equal(navigations,2);
  if(iphone){
    const sample=await page.evaluate(()=>JSON.parse(localStorage.getItem('casa.health.v1')).samples.at(-1));
    assert.equal(sample.thrift,2);
    assert.ok(!page.url().includes('startup=light'));
  }
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('casa.incident.v1')).state),'webglcontextlost');
  await page.goto(url+'diagnostics.html');
  await wait(()=>document.body.textContent.includes('webglcontextlost'));
  assert.equal(await page.locator('canvas').count(),0);
  assert.deepEqual(errors,[]);
  console.log('Explicit restart and independent report reader passed');
}finally{
  await browser?.close();
  server.closeAllConnections();
  server.close();
}
