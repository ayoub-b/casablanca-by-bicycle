import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { createRequire } from 'node:module'; import { extname, join, normalize } from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), root = fileURLToPath(new URL('..', import.meta.url)), out = process.argv[2], types = { '.mp3': 'audio/mpeg', '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const srv = createServer(async (q, r) => { try { const p = normalize(decodeURIComponent(q.url.split('?')[0])); const b = await readFile(join(root, p.endsWith('/') ? p + 'index.html' : p)); r.writeHead(200, { 'content-type': types[extname(p)] || (p.endsWith('/') ? 'text/html' : 'application/octet-stream') }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0); const url = `http://localhost:${srv.address().port}/`;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: process.env.NATIVE_GPU ? ['--enable-pinch'] : ['--enable-pinch', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let bad = 0; const ok = (n, v, x = '') => { console.log(v ? 'ok  ' : 'FAIL', n, x); if (!v) bad++; };
try{
  const p=await browser.newPage();
  await p.route('**/src/main.js',r=>r.fulfill({contentType:'text/javascript',body:''}));
  p.on('console',m=>{ if(m.type()==='error')ok('no shader errors',false,m.text().slice(-800)) });
  p.on('pageerror',e=>ok('no exception',false,e.message));
  await p.goto(url);
  const movie=!!process.env.MOVIE;
  await p.evaluate(async movie=>{
    const T=await import('three'),{Bike}=await import('./src/bike.js'),{Rider}=await import('./src/rider.js');
    const {changeVehicle}=await import('./src/vehicles.js');
    const {loadPerson,loadCloth}=await import('./src/people.js');
    const {startReaction,advanceReaction}=await import('./src/feedback.js');
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1.66,.08,40);
    camera.position.set(1.62,1.85,4.35);camera.lookAt(.69,.83,0);
    const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
    const w=movie?800:430,h=movie?480:260;
    renderer.setSize(movie?w:w*3,movie?h:h*3);
    renderer.toneMapping=T.AgXToneMapping;renderer.toneMappingExposure=.8;
    renderer.shadowMap.enabled=true;
    renderer.setClearColor(0xe4dbce);
    scene.add(new T.HemisphereLight(0xfffaff,0xffddbe,1.66));
    const key=new T.DirectionalLight(0xfff2dc,4.6);
    key.position.set(3,5,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.018;
    scene.add(key);
    const floor=new T.Mesh(new T.PlaneGeometry(25,25),new T.MeshStandardMaterial({color:'#989896'}));
    floor.rotation.x=-Math.PI*.5;floor.receiveShadow=true;scene.add(floor);
    const b=new Bike(scene,{bounds:[-100,-100,100,100],solid:{near(){}}});
    const [rig,cloth]=await Promise.all([loadPerson('rider'),loadCloth('rider')]);
    b.rider=new Rider(rig,b,cloth);b.first=false;
    const poses=[0,.24,.42,.55,.88,1.44,1.89,2.38,2.95];
    let frame=0;
    window.trial=(mode,start=0)=>{
      if(!start){
        b.impact=null; b.supportFoot=0;
        changeVehicle(b,mode); b.v=0;b.plant=0;
        b.pose();startReaction(b,{side:1,fore:0,v:11,kind:'car'});
        frame=0;
      }
      const frames=movie?[start/24]:poses;
      renderer.setScissorTest(!movie);
      frames.forEach((time,i)=>{
        while(frame<Math.round(time*120)){
          advanceReaction(b,1/120);b.update(1/120,{go:0,turn:0});frame++;
        }
        if(!movie){
          renderer.setScissor((i%3)*w,(2-Math.floor(i/3))*h,w,h);
          renderer.setViewport((i%3)*w,(2-Math.floor(i/3))*h,w,h);
        }
        renderer.render(scene,camera);
      });
      return renderer.domElement.toDataURL('image/png').split(',')[1];
    };
  },movie);
  const {writeFile}=await import('node:fs/promises');
  for(const mode of movie?['bicycle']:['bicycle','motorbike','skateboard']){
    for(let i=0;i<(movie?74:1);i++){
      const png=await p.evaluate(([mode,i])=>window.trial(mode,i),[mode,i]);
      if(out)await writeFile(join(out,mode+(movie?String(i).padStart(3,'0'):'')+'.png'),Buffer.from(png,'base64'));
    }
    ok(mode+' tumble rendered',true);
  }
}finally{await browser.close();srv.close()}
process.exitCode=bad?1:0;
