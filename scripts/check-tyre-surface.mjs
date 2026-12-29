import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {City,Grid} from '../src/city.js';
import {linkDistrict} from '../src/atlas.js';
import {tyreSurface} from '../src/tyre-surface.js';
import {cobbled} from '../src/lane-paint.js';

function cross(streets){
  const city={streets:new Grid(50),names:[['Boulevard Al Joulane']],atlas:{network:true}};
  for(const [kind,w,pts] of streets){
    const e={kind,w,pts,name:0,one:1,side:1.75};
    city.streets.addSegment(...pts,[e,2]);
  }
  return (x,z)=>tyreSurface(city,x,z);
}
const foot=[6,1,[-30,0,30,0]],street=[2,12,[0,-30,0,30]],alley=[4,3,[-30,4,30,4]];
for(const order of [[foot,street,alley],[street,alley,foot],[alley,foot,street]]){
  const surface=cross(order);
  assert.equal(surface(5,0),'asphalt');
  assert.equal(surface(5,4),'asphalt');
  assert.equal(surface(7,4),'setts');
  assert.equal(surface(7,0),'paving');
  assert.equal(surface(0,0),'asphalt');
  assert.equal(surface(17,17),'dirt');
  assert.equal(surface(95,385),'paving');
}
assert.equal(cross([[2,4.5,[0,-30,0,30]]])(0,1),'asphalt');
assert.equal(cross([[2,4.1,[0,-30,0,30]]])(0,1),'setts');
const read=k=>JSON.parse(readFileSync(new URL('../data/'+k+'.json',import.meta.url)));
const tile=k=>read('network/'+k);
const raw=read('city');
linkDistrict(raw,{parts:tile('starts').keys.map(tile),shore:tile('shore'),profiles:tile('profiles'),
  estates:tile('west'),verges:tile('verges'),path:[[0,0,24000]]});
const c=new City(raw);
let count=0,unconnected=0,changed=0,kerb=0;
const examples=[];
for(const e of c.edges){
 if(e.kind>=5||cobbled(c,e))continue;
 for(const t of [.1,.5,.9]){
   const p=e.path.at(e.path.length*t);
   const x=p.x+p.dz*.35*e.w,z=p.z-p.dx*.35*e.w;
   assert.equal(tyreSurface(c,x,z),'asphalt',e.id+' '+t);
   count++;
   const q=c.nearestStreet(x,z,s=>s.kind<=6,30);
   if(!c.main[e.a]){unconnected++;continue}
   if(!q||q.d>q.edge.w/2||q.edge.kind===6||cobbled(c,q.edge)){
     changed++;
     if(!q||q.d>q.edge.w/2||q.edge.kind===6)kerb++;
     if(examples.length<5)examples.push([e.id,c.names[e.name][0],q?.edge.kind]);
   }
 }
}
console.log({count,unconnected,changed,kerb,examples});
assert.ok(count>100000&&changed>0);
