// Run from any directory. The regular constructor must preserve its source.
// The live network loader can instead transfer ownership of that one parse.
// --all adds a free start, a large crossing and a trip with an intermediate stop.
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {crc32} from 'node:zlib';
import {City} from '../src/city.js';
import {linkDistrict,localWalks,studyStart} from '../src/atlas.js';
import {networkStart} from '../src/network.js';
import {crossing} from '../src/crossing.js';
import {routingTable} from '../src/itinerary.js';
import {Walks} from '../src/walks.js';

globalThis.matchMedia=()=>({matches:false});
const {Finder,toGeo}=await import('../src/find.js');
const {Bike}=await import('../src/bike.js');
const read=name=>file(new URL('../'+name,import.meta.url));
const main=read('src/main.js').toString();
function source(a,b){
  const first=main.indexOf(a),last=main.indexOf(b,first);
  assert(first>=0&&last>first,'Update test for changed loader');
  return main.slice(first,last);
}
// Check the actual recovery callback. Restoration must never try to rebuild
// a city from released data. Both restart buttons reload the requested URL.
for(const IPHONE of [false,true]){
  const href='https://example.test/?place=traversee-1n7-1o9&at=352#@33.595,-7.62';
  let retry,loaded,stored=0;
  const noop=()=>{};
  const scope={URL,IPHONE,broken:false,clearTimeout,resizeTimer:undefined,loadMore:null,
    log:{stop:noop},act:{release:noop},audio:{},set:{},window:{ride:{}},
    keep(){stored++},left:noop,showRecovery(lang,exporter,action){retry=action},
    location:{href,reload(){loaded=href},replace(url){loaded=url.href}}};
  runInNewContext(source('function graphicsInterrupted(', "canvas.addEventListener('webglcontextcreationerror")+
    'graphicsInterrupted({type:"webglcontextlost"});',scope);
  assert.equal(loaded,undefined);assert.equal(stored,1);
  retry();
  const url=new URL(loaded);
  if(IPHONE){assert.equal(url.searchParams.get('startup'),'light');url.searchParams.delete('startup')}
  assert.equal(url.href,href);
}
assert.doesNotMatch(source('const city=new City(raw','boot().catch').split(';').slice(1).join(';'),/\braw\b/);
const released=['nodes','names','edges','buildings','south','infill','ground','walls','garden','trees','trams','rails'];
const net=key=>JSON.parse(read('data/network/'+key+'.json'));
const graph=routingTable(read('data/network/routing.bin'),net('starts'));
const lookup=(a,b)=>graph.lookup(parseInt(a,36),parseInt(b,36));
const budget=Uint8Array.from(read('data/network/via.bin')).buffer;
const jumper=source('function putBike(', 'const toStart =');
function jump(city,point){
  const bike=Object.assign(Object.create(Bike.prototype),{city,vehicle:'bicycle',pose(){}});
  const scope={G:{bike,city,props:{arrivalProps:[]}},point,preferredCamera:null,play:null,
    stops:null,preset(){},gaze:{},resetReaction(){}};
  runInNewContext(jumper+'putBike(point.x,point.z,point.yaw);',scope);
  const {x,z}=bike;
  assert(Number.isFinite(x+z));
  const nearest=city.nearestStreet(x,z);
  assert(nearest);
  return [x,z,nearest.edge.id,city.clearance(x,z,3),city.roof(x,z),city.railed(x,z,1.8)];
}
async function run(id,transfer){
  const study=id.startsWith('route-')?await networkStart(id,net):await crossing('traversee-'+id,net,lookup,budget);
  assert(study?.parts.length,id);
  const raw=JSON.parse(read('data/city.json'));
  linkDistrict(raw,study);
  assert(raw.atlas?.network);
  // A read after a field is released must fail, even if it is optional.
  const dropped=new Set();
  const guarded=new Proxy(raw,{
    get(target,key){assert(!dropped.has(key),'read after release '+key);return target[key]},
    set(target,key,value){
      assert(transfer&&released.includes(key)&&value===null,'unexpected write '+key);
      dropped.add(key);target[key]=value;return true;
    }
  });
  const city=transfer?new City(guarded,true):new City(guarded);
  if(transfer)assert.deepEqual(dropped,new Set(released));
  else assert.equal(dropped.size,0);
  city.walks=new Walks(localWalks(city,JSON.parse(read('data/walks.json'))));
  city.roofs=null;city.roofLimit=128;
  const first=studyStart(city,study)?.arrival;
  assert(first,id);
  const finder=new Finder(city);
  const geo=toGeo(first.x,first.z);
  const saved=finder.point('@'+geo.map(v=>v.toFixed(5)).join(','));
  assert(saved&&!saved.off,id);
  const end=study.track?.at(study.track.length)||first;
  const jumps=[first,{x:-1082,z:-1212,yaw:0},{...end,yaw:0},first].map(p=>jump(city,p));
  assert.deepEqual(jumps[0],jumps.at(-1));
  let crc=0;
  function add(v){
    const bytes=ArrayBuffer.isView(v)?new Uint8Array(v.buffer,v.byteOffset,v.byteLength):
      Buffer.from(JSON.stringify(v));
    crc=crc32(bytes,crc);
  }
  add(city.nodes);add(city.names);add(city.trees);add(city.garden.length);
  for(const a of city.garden)add(a);
  for(const b of city.buildings)for(const r of b.rings)add(r);
  for(const w of city.walls)add(w.pts);
  for(const rows of Object.values(city.ground))for(const p of rows)for(const r of p)add(r);
  for(const path of [...city.trams,...city.rails])add(path.pts);
  for(const e of city.edges)add(e.pts);
  for(const a of ['d','what','then'])add(city.solid[a]);
  for(const a of ['pts','spots','a','b','first','links','over','zebra'])add(city.walks[a]);
  return {id,crc,jumps,location:[saved.x,saved.z],roadCount:city.edges.length};
}
const cases=['1n7-1o9'];
if(process.argv.includes('--all'))cases.push('route-1ji','1ji-1ih','1dd-hk-1gu');
for(const id of cases){
  const before=await run(id,false),after=await run(id,true);
  assert.deepEqual(after,before,id);
  console.log(id,before.crc,'identical before and after transfer');
}
process.exit(0);
