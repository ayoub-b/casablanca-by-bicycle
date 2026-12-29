// Exercise the actual assisted controller, bicycle, track and Life.train
// without a WebGL context. Only trams are present. A pass at the FAR does
// not guarantee a safe crossing in mixed traffic.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assistedDriver} from './assisted-driver.mjs';
import {City} from '../src/city.js';
import {crossing} from '../src/crossing.js';
import {linkDistrict} from '../src/atlas.js';
import {tramScan} from '../src/tram-safety.js';

globalThis.matchMedia=()=>({matches:false});
globalThis.fetch=async url=>new Response(readFileSync(new URL(url)));
const {Bike}=await import('../src/bike.js');
const {Life}=await import('../src/life.js');
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const load=key=>JSON.parse(read('data/'+key+'.json'));
const study=await crossing('traversee-atlantique',key=>load('network/'+key));
const {track}=study;
const raw=load('city');
linkDistrict(raw,study);
const city=new City(raw);

// Anchor by location even when an upstream routing change shifts mileage.
const marker=track.project(996.08,-191.03),origin=track.at(marker.s-24);
assert.ok(marker.d<2,'Atlantic ride crosses the FAR test location');
const rails=city.trams.filter(t=>t.length>500 && t.project(marker.x,marker.z).d<6);
assert.equal(rails.length,2,'two FAR tracks');

function pass(rail,offset,speed,hz,other=null,scan=tramScan){
  const tram=(path,x,v)=>({path,s:path.project(marker.x,marker.z).s+x,v,wait:0});
  const trams=[tram(rail,offset,speed)];
  if(other!==null)trams.push(tram(rails.find(r=>r!==rail),other,9));
  const mesh={count:0,setColorAt(){},instanceMatrix:{array:new Float32Array(16*16)}};
  const life={fine:1,tram:999,mEnd:[mesh,mesh],mMid:[mesh,mesh],news:[],cars:[],mopeds:[],
    people:[],departures:[],trams,aheadList:Life.prototype.aheadList,ahead:Life.prototype.ahead};
  const steer=assistedDriver(track,city,life,scan);
  const a=origin;
  const bike=Object.assign(Object.create(Bike.prototype),{
    city,vehicle:'bicycle',x:a.x-2.4*a.dz,z:a.z+2.4*a.dx,yaw:Math.atan2(a.dx,-a.dz),pose(){},
    v:6,steer:0,lean:0,spin:0,rearSpin:0,crank:0,bump:0,h:0,vh:0,rough:.1,slide:0,skid:0,
    wob:0,dist:0,brake:0,clock:0,gear:1,effort:0,exposure:0
  });
  const dt=1/hz;
  for(let i=0;i<32.5*hz;i++){
    bike.update(dt,steer(bike,dt));
    life.tram=999;
    mesh.count=0;
    for(const t of trams){
      const {x,z}=bike;
      Life.prototype.train.call(life,t,dt,bike,bike);
      // At walking speed there may be a push without a crash event.
      if(x!==bike.x || z!==bike.z || life.news.length)return 'contact';
    }
    if(bike.x>1020)return 'pass';
  }
  return 'timeout';
}

function run(label,range){
  let count=0;
  for(const args of range()){
    const [rail,...params]=args;
    assert.equal(pass(...args),'pass',label+' track '+rails.indexOf(rail)+' '+params);
    count++;
  }
  console.log(label,count,'clear passages');
}
if(process.argv.includes('--compare')){
  // The control differs only by disabling the forecast. Tram movement,
  // collision response and the walking-speed gap search stay active.
  const results={contact:0,pass:0,timeout:0};
  for(const rail of rails)for(const v of [0,5,9])for(let x=-42;x<=53;x+=5)
    results[pass(rail,x,v,20,null,()=>null)]++;
  console.log('FAR, 20 Hz, forecast disabled',results);
}
run('FAR, 20 Hz',function*(){
  for(const rail of rails)for(const v of [0,5,9])for(let x=-42;x<=53;x+=5)yield [rail,x,v,20];
});
if(process.argv.includes('--full')){
  run('FAR, 30/60/120 Hz',function*(){
    for(const hz of [30,60,120])for(const rail of rails)for(const v of [0,5,9])
      for(let x=-42;x<=53;x+=10)yield [rail,x,v,hz];
  });
  run('FAR, two trams',function*(){
    for(const rail of rails)for(let y=-76;y<=40;y+=12)for(let x=-50;x<=50;x+=10)
      yield [rail,x,9,20,y];
  });
}
process.exit(0);
