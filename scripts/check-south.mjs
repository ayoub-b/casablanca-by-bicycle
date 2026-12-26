import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {City} from '../src/city.js';
import {Finder} from '../src/find.js';
import {Walks} from '../src/walks.js';
import {south,southernPlace} from '../src/south.js';
const get=async name=>JSON.parse(await readFile(new URL('../data/'+name+'.json',import.meta.url)));
const city=new City(await get('city')), finder=new Finder(city), walks=new Walks(await get('walks'));
finder.data=await get('places');
const size=[];
for(const p of south){
  const {x,z,slug}=p;
  for(const name of [p.fr,p.ar,...p.aliases]){
    const results=finder.search(name,{x:0,z:0});
    assert.ok(results.slice(0,3).some(q=>q.slug===slug),name);
  }
  assert.ok(finder.inside(x,z));
  assert.deepEqual(finder.spot(southernPlace(slug)),p.arrival);
  const road=city.route(0,0,x,z);
  assert.ok(road?.length>3000,slug);
  let blocked=0;
  for(let i=0;i<road.length;i++){
    const q=road.at(i);
    if(city.clearance(q.x,q.z,.8)<.58||city.roof(q.x,q.z))blocked++;
  }
  const b=city.buildings.filter(b=>Math.hypot(b.rings[0][0]-x,b.rings[0][1]-z)<450);
  size.push(b.length);
  const villas=b.filter(b=>b.style===5).length;
  console.log(slug,Math.round(road.length),'m',blocked,'blocked samples',b.length,'buildings',villas,'villas');
  assert.equal(blocked,0);
  assert.ok(walks.pick(x,z,()=>.46)>=0,slug+' pavements');
  if(slug==='californie')assert.ok(villas>.65*b.length);
  if(slug==='ain-chock')assert.ok(villas<.1*b.length && size[1]>1.35*size[0]);
}
