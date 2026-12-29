import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {City} from '../src/city.js';
import {survey} from '../src/address-book.js';
import {planElevations} from '../src/elevations.js';
import {linkDistrict} from '../src/atlas.js';
import {streetFinish} from '../src/axis-height.js';
import {observedHeight} from '../src/observed-blocks.js';

const read=p=>JSON.parse(file('data/'+p+'.json'));
const data=read('city'),part=k=>read('network/'+k);
linkDistrict(data,{parts:part('starts').keys.map(part),shore:part('shore'),profiles:part('profiles'),
  estates:part('west'),verges:part('verges'),path:[[0,0,24000]]});
const city=new City(data);
survey(city);
planElevations(city);
const rows=file('data/network/plaster.csv','utf8').trim().split('\n').slice(1);
const expected=new Map();
for(const line of rows){
  const [x,z,seed,style,rgb,view,kind,id,iou,pixels,ratio]=line.split(',');
  assert.match(rgb,/^[0-9a-f]{6}$/);
  assert.match(view,/^\d+[flr]$/);
  assert.ok(kind==='OSM'||kind==='MS3'||kind==='MS2');
  assert.ok(+id>0&&+iou>=.85&&+pixels>=94&&+ratio>=.65);
  expected.set(x+','+z,[+seed,+style,parseInt(rgb,16)]);
}
assert.equal(expected.size,rows.length);
for(const b of city.buildings){
  if(!b.plaster)continue;
  const r=b.rings[0],k=Math.round(r[0]*10)+','+Math.round(r[1]*10);
  assert.deepEqual(expected.get(k),[b.seed*256,b.style,b.plaster]);
  assert.ok(!(b.front||b.observed||b.bare||b.color||b.skip||b.upperWalls||b.officeForm||b.storefronts||streetFinish(city,b)?.street));
  const other={rings:[r],style:b.style,seed:b.seed+.1};
  assert.equal(observedHeight(other),undefined);
  assert.equal(other.plaster,undefined);
  assert.equal(observedHeight(b),undefined);
  expected.delete(k);
}
assert.equal(expected.size,0);
console.log(rows.length,'unique lots with no change to style, addresses or height');

process.exit(0);
