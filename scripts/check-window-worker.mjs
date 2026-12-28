// CHROMIUM_PATH=/usr/bin/chromium node scripts/check-window-worker.mjs [reference checkout]
// Substitute only the reference worker entry so that both use the same painters.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {join,extname} from 'node:path';
import {once} from 'node:events';
import {City} from '../src/city.js';
import {survey} from '../src/address-book.js';

const root=fileURLToPath(new URL('../',import.meta.url));
const reference=process.argv[2]||root;
const city=new City(JSON.parse(await readFile(join(root,'data/city.json'))));
const shops=survey(city);
const sample=[945,108,186,330,341,659,40,41,43,861,285,352].map(id=>shops.get(id));
const {chromium}=createRequire(import.meta.url)('playwright');
const mime={'.js':'text/javascript','.webp':'image/webp','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/'){res.writeHead(200,{'content-type':'text/html'});res.end('<title>Window test</title>');return}
  try{
    const body=await readFile(path==='/src/reference.js'?join(reference,'src/window-worker.js'):join(root,path));
    res.writeHead(200,{'content-type':mime[extname(path)]});
    res.end(body);
  }catch{res.writeHead(404);res.end()}
}).listen(0,'127.0.0.1');
await once(server,'listening');
let browser;
try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  const page=await browser.newPage();
  await page.goto('http://127.0.0.1:'+server.address().port+'/');
  const results=await page.evaluate(async sample=>{
    const workers=['reference','window-worker'].map(name=>new Worker('/src/'+name+'.js',{type:'module'}));
    function paint(worker,shop,size){
      return new Promise((resolve,reject)=>{
        const id=setTimeout(()=>reject(Error('Timeout '+shop.name)),10000);
        worker.onerror=e=>{clearTimeout(id);reject(Error(e.message))};
        worker.onmessage=e=>{
          clearTimeout(id);
          if(!e.data||e.data.width!==size||e.data.height!==size)reject(Error(shop.name));
          else resolve(e.data);
        };
        worker.postMessage({shop,size});
      });
    }
    const results=[];
    for(const size of [480,512,768]){
      const ctx=new OffscreenCanvas(size,size).getContext('2d',{willReadFrequently:true});
      const pixels=async(w,s)=>{
        const frame=await paint(w,s,size);
        ctx.drawImage(frame,0,0);
        frame.close();
        return ctx.getImageData(0,0,size,size).data;
      };
      for(let j=0;j<sample.length;j+=2){
        const a=sample[j],b=sample[j+1];
        const control=await pixels(workers[0],a);
        const first=await pixels(workers[1],a);
        (await paint(workers[1],b,size)).close();
        const last=await pixels(workers[1],a);
        for(let i=0;i<first.length;i++)if(first[i]!==last[i]||first[i]!==control[i])
          throw Error('Pixel mismatch '+size+' '+a.name+' at '+i);
      }
      const times=[[],[]];
      for(let round=0;round<10;round++)for(const i of round%2?[1,0]:[0,1]){
        const start=performance.now();
        for(const s of sample)(await paint(workers[i],s,size)).close();
        if(round>=2)times[i].push(performance.now()-start);
      }
      results.push({size,times});
    }
    for(const w of workers)w.terminate();
    return results;
  },sample);
  console.log('18 A-B-A pixel comparisons passed, eight warmed batches of 12 paints per size');
  for(const {size,times} of results){
    const medians=times.map(a=>{a.sort((x,y)=>x-y);return (a[3]+a[4])/2});
    console.log(size,'reference and current median ms',medians.map(v=>v.toFixed(2)), 'change %',((medians[1]/medians[0]-1)*100).toFixed(1));
  }
}finally{await browser?.close();server.close()}
