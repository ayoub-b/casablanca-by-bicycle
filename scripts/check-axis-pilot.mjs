// Run node scripts/check-axis-pilot.mjs from the repository root. Check
// the advertised routes with the real steering and bicycle dynamics at
// 20 Hz. Use the complete static graph and its parking spaces, without
// moving traffic, pedestrians, or objects added only by the renderer.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assistedDriver} from './assisted-driver.mjs';
import {linkDistrict,studyStart} from '../src/atlas.js';
import {City,Path} from '../src/city.js';
import {parkingPlan,parkedCars} from '../src/parking.js';
import {routingTable} from '../src/itinerary.js';

globalThis.matchMedia=()=>({matches:false});
const {Bike}=await import('../src/bike.js');
const read=name=>JSON.parse(readFileSync(name+'.json','utf8'));
const tile=name=>read('data/network/'+name);
const catalog=tile('starts'),raw=read('data/city');
const graph=routingTable(readFileSync('data/network/routing.bin'),catalog);
linkDistrict(raw,{parts:catalog.keys.map(tile),shore:tile('shore'),profiles:tile('profiles'),
  estates:tile('west'),verges:tile('verges'),trackwork:tile('trackwork'),path:[[0,0,24000]]});
const city=new City(raw);
parkingPlan(city);
const parked=parkedCars(city,[1,2,3,4,5]);
const routes=read('facades/reseau').roads.filter(r=>r.route);
assert.ok(routes.length>=374 && parked.length>=615);
const hz=20,dt=1/hz;
const stats={arrived:0,parked:parked.length,plannedMetres:0,riddenMetres:0,maxOffset:0};

function follow({name,route:[from,to,length]}){
  const key='traversee-'+from+'-'+to;
  const label=name+' ('+key+')';
  const proposal=graph.lookup(parseInt(from,36),parseInt(to,36));
  assert.equal(proposal?.metres,length,label);
  const track=new Path(proposal.points),start=track.at(0),end=track.at(track.length);
  const bearing=Math.atan2(start.dx,-start.dz)*180/Math.PI;
  const origin=studyStart(city,{slug:key,fr:name,x:start.x,z:start.z,bearing,track})?.arrival;
  assert.ok(origin,'No safe start on '+label);
  const life={cars:[],mopeds:[],people:[],departures:[],trams:[],ahead:()=>9};
  const b=Object.assign(Object.create(Bike.prototype),{
    city,vehicle:'bicycle',x:origin.x,z:origin.z,yaw:origin.yaw,pose(){},v:0,
    steer:0,lean:0,spin:0,rearSpin:0,crank:0,bump:0,h:0,vh:0,rough:.1,slide:0,skid:0,
    wob:0,dist:0,brake:0,clock:0,gear:1,effort:0,exposure:0,wet:false
  });
  const collide=b.collide;
  b.collide=function(...args){
    const x=b.x,z=b.z,result=collide.apply(b,args);
    if(Math.hypot(b.x-x,b.z-z)>.002)assert.fail('Static contact on '+label+' at '+b.dist+' m');
    return result;
  };
  const steer=assistedDriver(track,city,life);
  let progress=0,last=0;
  for(let i=0;i<hz*(120+track.length*.45);i++){
    b.update(dt,steer(b,dt));
    if(Math.hypot(b.x-end.x,b.z-end.z)<6){
      stats.arrived++;
      stats.riddenMetres+=b.dist;
      stats.plannedMetres+=length;
      return;
    }
    if(i%5===0){
      const q=track.project(b.x,b.z);
      stats.maxOffset=Math.max(stats.maxOffset,q.d);
      if(q.s>progress+1){progress=q.s;last=i;}
      if(i-last>hz*120)break;
    }
  }
  assert.fail('No arrival on '+label+' after '+progress+' m');
}
for(const route of routes)follow(route);
assert.equal(stats.arrived,routes.length);
assert.ok(stats.maxOffset<3.5);
console.log(stats);
process.exit(0);
