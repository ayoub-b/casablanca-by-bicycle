import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Walks} from '../src/walks.js';
import {Flat} from '../src/kit.js';
import {City} from '../src/city.js';
import {avenues,avenueStart} from '../src/avenues.js';
import {survey} from '../src/address-book.js';
import {planElevations} from '../src/elevations.js';
import {streetFinish} from '../src/axis-height.js';
import {avenueDetails} from '../src/avenue-details.js';

// The road shader interprets the second coordinate as a lateral offset.
const junction=new Flat();
junction.disc(0,0,8,12,true);
const uv=junction.bin(0,0).a.done();
for(let i=1;i<uv.length;i+=2)assert.equal(uv[i],.5);
const walks=new Walks(JSON.parse(readFileSync(new URL('../data/walks.json',import.meta.url))));
const edges=new Set(walks.links.subarray(0,walks.first.at(-1)));
const spawns=new Set([...walks.cells.values()].flat());
assert.ok(walks.a.every((a,i)=>a>=0&&walks.b[i]>=0&&(!walks.over[i]||edges.has(i))));
for(const link of [35663,36151,36155,36163]){
  assert.ok(!edges.has(link)&&!spawns.has(link),'FAR median '+link);
}
assert.ok(spawns.size>100000);
const city=new City(JSON.parse(readFileSync(new URL('../data/city.json',import.meta.url))));
const addresses=survey(city);
planElevations(city);
const instances=[];
avenueDetails(city,(items,geometry)=>{
  for(const item of items)assert.ok(Object.values(item).every(Number.isFinite));
  assert.ok(geometry.attributes.position.array.every(Number.isFinite));
  instances.push(items.length);
});
assert.deepEqual(instances,[35,55,37,93]);
assert.equal(new Set(avenues.map(a=>a[0])).size,20);
assert.equal(addresses.size,864);
for(const [id,,name] of avenues){
  const start=avenueStart(city,'axe-'+id);
  assert.equal(start.fr,name);
  assert.ok(start.arrival,id);
  const road=city.nearestStreet(start.x,start.z,e=>e.axis?.id===id,30);
  assert.ok(road&&road.d<road.edge.w/2,id);
}
for(const slug of ['axe-','axe-constructor','axe-__proto__',null,'far','adresse-501'])
  assert.equal(avenueStart(city,slug),null);
const outer=[];
let treated=0,raised=0,studied=0;
for(const b of city.buildings){
  if(b.originalEave){
    if(b.front){
      assert.ok(!b.officeForm);
      assert.equal(b.h,(b.style===1?4.4:3.9)+3.2*b.front[9]);
      studied++;
    }else if(b.outerStudy){
      assert.ok(!b.officeForm);
      assert.equal(b.h,b.outerStudy[2]);
      outer.push(b.outerStudy[1]);
    }else{
      assert.ok(b.officeForm&&b.h>b.originalEave);
      raised++;
    }
  }
  const finish=streetFinish(city,b);
  if(!finish)continue;
  assert.ok(!b.storefronts && !b.upperWalls);
  assert.ok(finish.form>=1 && finish.form<=8);
  treated++;
}
assert.ok(treated>4000);
assert.equal(raised,24);
assert.equal(studied,97);
assert.deepEqual(outer.sort(),['000872r','1003675r','1004136r','2001051l','2001199r']);
console.log({starts:avenues.length,instances,treated,raised,studied,outer});
process.exit(0);
