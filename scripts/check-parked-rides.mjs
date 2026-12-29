// Follow every road with mapped parking in its legal directions. This
// isolates the curb and static objects from moving traffic. Run from the
// repository root with node scripts/check-parked-rides.mjs.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assistedDriver} from './assisted-driver.mjs';
import {linkDistrict} from '../src/atlas.js';
import {City,Path,apart} from '../src/city.js';
import {parkingPlan,parkedCars} from '../src/parking.js';

globalThis.matchMedia=()=>({matches:false});
const {Bike}=await import('../src/bike.js');
const get=p=>JSON.parse(readFileSync('data/'+p+'.json','utf8'));
const read=k=>get('network/'+k),book=read('starts'),raw=get('city');
linkDistrict(raw,{parts:book.keys.map(read),shore:read('shore'),profiles:read('profiles'),
  estates:read('west'),verges:read('verges'),trackwork:read('trackwork'),path:[[0,0,24000]]});
const city=new City(raw);
parkingPlan(city);
const slots=city.atlas.parking,occupied=parkedCars(city,[1,2,3,4,5]);
assert.ok(slots.length>=615);
assert.equal(occupied.length,slots.length);

function follow(track,bays,hz,wet){
  const life={cars:[],mopeds:[],people:[],departures:[],trams:[],ahead:()=>9};
  const a=track.at(0),b=Object.assign(Object.create(Bike.prototype),{
    city,vehicle:'bicycle',x:a.x,z:a.z,yaw:Math.atan2(a.dx,-a.dz),pose(){},
    v:6,steer:0,lean:0,spin:0,rearSpin:0,crank:0,bump:0,h:0,vh:0,rough:.1,slide:0,skid:0,
    wob:0,dist:0,brake:0,clock:0,gear:1,effort:0,exposure:0,wet
  });
  const dt=1/hz,steer=assistedDriver(track,city,life);
  let min=Infinity;
  for(let i=0;i<hz*(20+track.length*.45);i++){
    b.update(dt,steer(b,dt));
    for(const {x,z,dx,dz} of bays){
      // Capsule in parkedCars, minus both its radius and the bicycle's.
      const d=apart(b.x,b.z,x-dx*1.29,z-dz*1.29,x+dx*1.29,z+dz*1.29)-.42-.83;
      min=Math.min(min,d);
    }
    if(track.project(b.x,b.z).s>track.length-4)return {min,dist:b.dist};
  }
  return null;
}

let edges=0,rides=0,dist=0,min=Infinity;
for(const e of city.edges)if(e.bays){
  edges++;
  const tracks=[e.path];
  if(!e.one){
    const reversed=[];
    for(let i=e.pts.length-2;i>=0;i-=2)reversed.push(e.pts[i],e.pts[i+1]);
    tracks.push(new Path(reversed));
  }
  for(const track of tracks)for(const wet of [false,true])for(const hz of [20,60]){
    const label='edge '+e.id+', '+(track===e.path?'forward':'backward')+', '+hz+' Hz, '+(wet?'wet':'dry');
    const run=follow(track,e.bays,hz,wet);
    assert.ok(run,'did not reach the end of '+label);
    assert.ok(run.min>.75,'curb clearance '+run.min+' m on '+label);
    min=Math.min(min,run.min);
    rides++;
    dist+=run.dist;
  }
}
assert.ok(edges>=163 && rides>=812);
console.log({occupied:slots.length,edges,rides,km:dist/1000,minGapMetres:min});
process.exit(0);
