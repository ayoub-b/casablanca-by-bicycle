import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { City } from '../src/city.js';
import { coastRide, rejoin } from '../src/coast-ride.js';
import { PLACES } from '../src/words.js';

const city=new City(JSON.parse(readFileSync(new URL('../data/city.json',import.meta.url))));
const target=coastRide(city);
const route=target.path;
assert(Math.abs(route.length-5000)<.001);
let nearest=Infinity;
for(let s=0;s<=5000;s++) {
  const {x,z,dx,dz}=route.at(s);
  nearest=Math.min(nearest,city.clearance(x,z,3));
  assert(!city.roof(x,z) && nearest>.9,'wall at '+s);
  assert(Math.abs(route.project(x,z).s-s)<.01,'overlapping streets at '+s);
  assert(Math.abs(Math.hypot(dx,dz)-1)<.0001);
}
for(const id of ['rialto','market','port','ricks','mosque']) {
  const {x,z}=PLACES.find(p=>p.id===id);
  const {s,d}=route.project(x,z);
  assert(d<33);
  console.log(id,Math.round(s),'m');
}
for(const bike of [{x:420,z:-40},{x:240,z:-190},{x:-385,z:375}]) {
  const link=rejoin(city,bike,target);
  assert(link && link.project(-37,-1133).d<5 && link.project(target.x,target.z).d<.01);
}
console.log('5 km free ride, 5001 road positions checked, minimum building clearance',nearest.toFixed(2));
