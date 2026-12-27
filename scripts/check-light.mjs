// Fixed first-person phone camera, deterministic simulation and lighting.
// Run on both revisions. Only settled frames from the live renderer are saved.
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {extname,join,normalize} from 'node:path';
import {fileURLToPath} from 'node:url';
const {chromium}=createRequire(import.meta.url)('playwright');
const root=process.env.RIDE_ROOT||fileURLToPath(new URL('..',import.meta.url));
const out=process.argv[2],labels=process.argv.slice(3);
await mkdir(out,{recursive:true});
const types={'.mp3':'audio/mpeg','.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2'};
const srv=createServer(async(q,r)=>{
  try {
    const path=normalize(decodeURIComponent(q.url.split('?')[0]));
    let b=await readFile(join(root,path.endsWith('/')?path+'index.html':path));
    if(process.env.FAST && path==='/src/main.js'){
      b=b.toString().replace('await b0(wait);','').replace('shadowTick = 0; paintAll(); ui.job(null);','shadowTick=0;ui.job(null);');
    }
    r.writeHead(200,{'content-type':types[extname(path.endsWith('/')?'index.html':path)]||'application/octet-stream'});r.end(b);
  }catch{r.writeHead(404);r.end()}
});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+srv.address().port+'/';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:process.env.NATIVE_GPU?[]:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const level=+(process.env.LEVEL||1),width=+(process.env.WIDTH||844),height=+(process.env.HEIGHT||390);
const phone=!process.env.DESKTOP;
const shots=[
  ['market',731.0015668,-26.74023,1.05,.08,16,false,1596],
  ['rialto',498.98695,67.198,.34,.13,15,false,1283],
  ['ocean',-775.1447,-1506.8674,-.14,.09,18.55,false,4550],
  ['bread',518,178,-2.108,.1,15],
  ['wet',420,-40,1.80,.08,17.4,true],
  ['night',521,28,-1.89,.1,20.45],
  ['californie',-341.1,5941.01,-1.85,.11,15],
  ['ain-chock',2044.68,6407.42,-.57,.1,15],
  ['marjane',-1883.26,5712.97,-.10,.12,16],
  ['return',-1893.5,5695,.33,-.04,16],
  ['drissia',2349.95,3680.16,1.71,.12,16],
  ['ou',-765.56,5726.96,-1.76,.10,16],
  ['quds',2041.15,6091.3,-1.99,.1,16],
];
try {
  const page=await browser.newPage({viewport:{width,height},locale:'en-GB',hasTouch:phone,isMobile:phone});
  page.on('pageerror',e=>{console.error(e);process.exitCode=1});
  page.on('console',m=>{if(m.type()==='error'||/THREE\.(WebGLProgram|WebGLShader)/.test(m.text())){console.error(m.text().slice(0,1700));process.exitCode=1}});
  await page.addInitScript(()=>{window.requestAnimationFrame=f=>{window.__raf=f;return 1};Date.now=()=>1780100223345;let seed=17;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)});
  await page.goto(url+'?place='+encodeURIComponent(process.env.START||'5km'));
  await page.waitForFunction(()=>window.ride&&!ride.busy(),null,{timeout:420000,polling:50});
  await page.evaluate(level=>{
    ride.level(0);ride.level(level);
    document.querySelector('[data-mode=ride]').click();
    const {act,G,state}=ride;
    act.set('flow',false);act.set('cam','first');act.set('clearView',true);
    window.testLine=state().route;
    G.renderer.setPixelRatio(1);
  },level);
  if(process.env.START){
    const landing=await page.evaluate(async slug=>{
      const {southernPlace}=await import('./src/south.js');
      const p=southernPlace(slug),{G,act}=ride;
      if(!p || Math.hypot(G.bike.x-p.x,G.bike.z-p.z)>1 || !act.link(p).endsWith('?place='+slug))throw Error('Incorrect arrival');
      return [p.fr,G.bike.x,G.bike.z];
    },process.env.START);
    console.log('arrival',landing);
  }
  if(process.env.FORECOURT)console.log('forecourt',await page.evaluate(async()=>{
    const {customers}=await import('./src/mall-walk.js'),{city}=ride.G;
    const paths=new Set(customers(q=>q).map(q=>q.mall.route.path));
    const {trolleyPose,roundPoint}=await import('./src/trolley.js');
    let a=trolleyPose(8.46);
    for(let i=0;i<21;i++){
      const b=roundPoint(i);
      for(let j=0;j<=60;j++){
        const x=a.x+(b.x-a.x)*j/60,z=a.z+(b.z-a.z)*j/60;
        if(city.clearance(x,z,1)<.34)throw Error('Obstructed handle check '+i);
      }
      a=b;
    }
    for(let d=0;d<8.46;d+=.05){
      const {x,z,cx,cz}=trolleyPose(d);
      if(city.clearance(x,z,1)<.34 || city.clearance(cx,cz,1)<.42)
        throw Error('Trolley obstructed at '+JSON.stringify({d,x,z,cx,cz}));
    }
    let samples=0,min=1,closest;
    for(const path of paths)for(let s=0;s<path.length;s+=.05){
      const {x,z}=path.at(s),gap=city.clearance(x,z,1);
      if(gap<min){min=gap;closest=[x,z]}
      samples++;
    }
    if(paths.size<4||min<.34)throw Error('Obstructed shopping route '+JSON.stringify({min,closest}));
    return {paths:paths.size,samples,min,closest};
  }));
  if(process.env.PROFILE)await page.evaluate(()=>{
    const {scene,cam,renderer,scatters}=ride.G;
    window.profile=[];
    scene.traverse(m=>{
      if(!m.isMesh)return;
      const label=scatters.findIndex(q=>q.mesh===m);
      const before=m.onBeforeRender,after=m.onAfterRender;
      let t,c;
      m.onBeforeRender=function(...a){
        before.apply(this,a);
        t=renderer.info.render.triangles;c=renderer.info.render.calls;
      };
      m.onAfterRender=function(...a){
        if(a[2]===cam){
          const mat=a[4];
          const tag=m.name||mat.name||mat.customProgramCacheKey?.().slice(0,39);
          profile.push([renderer.info.render.triangles-t,renderer.info.render.calls-c,
            label,tag,m.count||1,m.geometry.attributes.position?.count,m.type]);
        }
        after.apply(this,a);
      };
    });
  });
  console.log('ready',level,width,height);
  for(const row of shots){
    if(labels.length&&!labels.includes(row[0]))continue;
    // Reuse measured camera transforms to remove sub-pixel head bob between
    // versions. The game still streams and simulates the view normally.
    const reference=process.env.POSES && await readFile(join(process.env.POSES,row[0]+'.json'),'utf8').then(JSON.parse,()=>null);
    const {png,...info}=await page.evaluate(({row,samples,check,reference})=>{
      const [name,x,z,look,up,hour,rain,s]=row;
      const {act,G,gaze,step,set}=ride;
      const {bike,sky,renderer,post,scene,cam}=G;
      const a=s&&testLine.at(s),yaw=a?Math.atan2(a.dx,-a.dz)+look:look;
      if(!!rain!==!!set.rain)act.set('rain',!!rain);
      act.hour(hour);
      Object.assign(bike,{x,z,yaw,v:0,steer:0,lean:0});
      Object.assign(gaze,{yaw:0,up,hold:20});
      for(let i=0;i<118;i++)step(.02,i*20);
      if(reference){
        cam.position.fromArray(reference.eye);
        cam.quaternion.fromArray(reference.rotation);
        cam.updateMatrixWorld();
      }
      if(name==='return'){
        const worker=Array.from(G.life.cell.values()).flat().find(q=>q.trolley);
        if(!worker?.trolley.visible||worker.travel<.85||!Number.isFinite(worker.ph))
          throw Error('Trolley return failed');
      }
      renderer.shadowMap.needsUpdate=true;
      const projection=cam.projectionMatrix.clone();
      const stats=[];
      const capture=()=>{
        post.mOut.uniforms.uSeed.value=13;
        if(window.profile)profile.length=0;
        ride.draw();
        if(!cam.projectionMatrix.equals(projection))throw Error('Projection leaked from temporal pass');
        stats.push([post.frame,post.resolve?.uniforms.uHistory.value,post.motion?.count]);
      };
      for(let k=0;k<samples;k++)capture();
      if(check){
        if(!sky.u.uRadiance || !post.taa || !post.contact || !post.glow)throw Error('Inactive light pass');
        if(rain && !G.ground.mirror.uniforms.uMirror.value)throw Error('Missing planar reflection');
        if(stats[0][1]!==0 || stats.at(-1)[1]!==1)throw Error('History invalidation');
      }
      const png=renderer.domElement.toDataURL('image/png').split(',')[1];
      if(png.length<25000||renderer.getContext().isContextLost())throw Error('Missing WebGL capture '+name);
      const info={name,png,hour,x,z,yaw,up,eye:cam.position.toArray(),rotation:cam.quaternion.toArray(),stats,...ride.info(),profile:window.profile?.slice()};
      if(check && name==='market'){
        const v=cam.position.clone();
        for(let i=0;i<3;i++){
          step(.025,2390+i*25);
          projection.copy(cam.projectionMatrix);
          cam.position.x+=.035*i;
          cam.updateMatrixWorld();
          capture();
        }
        if(!stats.slice(-3).some(q=>q[2]>0))throw Error('No moving actor velocities');
        if(post.mOut.uniforms.uShut.value<=0)throw Error('Inactive shutter');
        cam.position.x+=8;cam.updateMatrixWorld();capture();
        if(stats.at(-1)[1]!==0 || post.mOut.uniforms.uShut.value!==0)throw Error('Camera cut smeared');
        cam.position.copy(v);cam.updateMatrixWorld();
      }
      return info;
    },{row,reference,samples:+(process.env.SAMPLES||1),check:!!process.env.CHECK});
    console.log(JSON.stringify({...info,profile:undefined}));
    await writeFile(join(out,row[0]+'.png'),Buffer.from(png,'base64'));
    await writeFile(join(out,row[0]+'.json'),JSON.stringify(info));
  }
  if(process.env.LADDER)for(const level of [0,2,1]){
    const summary=await page.evaluate(l=>{
      ride.level(l);
      const {post,renderer}=ride.G;
      ride.draw();
      const p=renderer.domElement.toDataURL();
      if(p.length<25000 || post.taa!==(l>0) || post.full!==(l>1) || post.frame!==1)throw Error('Quality switch '+l);
      return {level:l,history:post.taa,full:post.full,contact:post.contact};
    },level);
    console.log('switch',summary);
  }
} finally {await browser.close();srv.close()}
