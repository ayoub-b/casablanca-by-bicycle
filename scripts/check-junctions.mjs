// Stress-test the rider and one turning driver on clear synthetic streets.
// Both vehicles move. A hook on the rider's predictor provides a comparison
// without changing traffic behaviour, the curve, brakes or collision model.
import assert from 'node:assert/strict';
import {assistedDriver} from './assisted-driver.mjs';
import {Path} from '../src/city.js';
globalThis.matchMedia=()=>({matches:false});
const {Life}=await import('../src/life.js');
const {Bike}=await import('../src/bike.js');
const city={clearance:(x,z,r)=>r,nearestStreet:()=>null,bounds:[-500,-500,500,500],solid:{near(){}}};
function scene(use,model,angle,rider,phase,wet,hz=20){
 const dx=Math.cos(angle),dz=Math.sin(angle),dt=1/hz;
 const out={path:new Path([0,0,dx*300,dz*300]),len:300,w:10,kind:1,one:0};
 const edge={path:new Path([-100,0,0,0]),len:100,w:10,kind:1,one:0};
 const moped=model==='moped',half=moped?.9:2.15,v=5;
 const c={id:1,model,edge,dir:1,v,s:84,X:-17,Z:moped?4:2.2,dx:1,dz:0,yaw:Math.PI/2,half,
  checkFare:100,cl:0,car:true,plan:{edge:out,dir:1,cosine:dx}};
 const life=Object.assign(Object.create(Life.prototype),{city,cars:moped?[]:[c],mopeds:moped?[c]:[],
   fleet:{[model]:[{}]},on:{},want:{},news:[],people:[],departures:[],trams:[],tram:999,
   spare(){return false},unseen(){return true},yields:(c,v)=>v,time:{value:0},wet});

 const [ux,uz,x,z]=rider;
 const dist=18+phase;
 const track=new Path([x-dist*ux,z-dist*uz,x+65*ux,z+65*uz]);
 const steer=assistedDriver(track,city,life,undefined,use?undefined:()=>0);
 const b=Object.assign(Object.create(Bike.prototype),{
  city,vehicle:'bicycle',x:x-dist*ux,z:z-dist*uz,yaw:Math.atan2(ux,-uz),pose(){},
  v:6,steer:0,lean:0,spin:0,rearSpin:0,crank:0,bump:0,h:0,vh:0,rough:.1,slide:0,skid:0,
  wob:0,dist:0,brake:0,clock:0,gear:1,effort:0,exposure:0,wet
 });
 let contact=false;
 for(let i=0;i<hz*45;i++){
   b.update(dt,steer(b,dt));
   const x0=b.x,z0=b.z;
   if(moped)life.moped(c,dt,b,b,true);
   else life.drive(c,dt,b,b,false,Math.sin(b.yaw),-Math.cos(b.yaw));
   if(life.news.some(n=>n.k==='crash'))return 'crash';
   if(x0!==b.x||z0!==b.z)contact=true;
   if((b.x-x)*ux+(b.z-z)*uz>15)return contact?'brush':'pass';
 }
 return 'timeout';
}
const riders={parallel:[1,0,0,4],inside:[1,0,0,.5],opposite:[-1,0,0,-3.5],
  crossLeft:[0,1,-4,0],crossRight:[0,-1,-4,0]};
const results={pass:0,brush:0,crash:0,timeout:0};
const control={...results},compare=process.argv.includes('--compare');
for(const [id,rider] of Object.entries(riders)){
  for(const model of ['moped','sedan'])for(const degrees of [-105,-90,-60,60,90,105])
  for(const phase of [-6,-3,0,3,6])for(const wet of [false,true]){
    // This one starting arrangement already overlaps at time zero.
    if(id==='parallel' && model==='moped' && phase===0)continue;
    const args=[model,degrees*Math.PI/180,rider,phase,wet];
    if(compare)control[scene(false,...args)]++;
    const outcome=scene(true,...args);
    results[outcome]++;
    if(outcome!=='pass')console.log(outcome,id,model,degrees,phase,wet?'wet':'dry');
  }
}
if(compare)console.log('Prediction disabled',control);
console.log('Prediction enabled',results);
assert.equal(Object.values(results).reduce((a,b)=>a+b),588);
assert.equal(results.timeout,0);
assert.ok(results.crash<=3 && results.brush+results.crash<=8,'new conflict in the junction grid');
process.exit(0);
