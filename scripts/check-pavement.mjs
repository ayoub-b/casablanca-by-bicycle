import {readFileSync as file} from 'node:fs';
import {strict as assert} from 'node:assert';
import {City,Grid} from '../src/city.js';
import {linkDistrict,localWalks,pavementOpen} from '../src/atlas.js';
import {routingTable} from '../src/itinerary.js';
import {crossing} from '../src/crossing.js';
import {parkingPlan} from '../src/parking.js';

let checks=0,thresholds=0,seen=0;
const probe=(city,a,b,c,d)=>{
  const expected=city.open(a,b,c,d,.38);
  assert.equal(pavementOpen(city,a,b,c,d),expected,[a,b,c,d].join(','));
  return expected;
};
// Distances at, just inside and just outside a road's clearance. Wide
// streets can cross a Grid cell ahead of City.open's 9 metre query.
for(const axis of [0,1])for(const boundary of [-100,0,50,15400])
for(const [kind,w] of [[0,19],[1,17],[2,7],[3,6.6],[5,4.2],[6,2],[7,15]])
for(const x of [boundary-9,boundary,boundary+9])for(const eps of [-1e-8,-1e-12,0,1e-12,1e-8]){
  const streets=new Grid(50),city=Object.assign(Object.create(City.prototype),{streets});
  const wall=x+(kind<5?w/2:Math.min(w/2,1.6))+.38+.12+eps;
  const pts=axis?[-9,wall,9,wall]:[wall,-9,wall,9];
  streets.addSegment(...pts,[{kind,w,pts},2]);
  for(const [a,b,c,d] of [[x,0,x,0],[x,2,x,-2],[x-4,0,x,0],[x,0,x-4,0]]){
    if(axis)probe(city,b,a,d,c);else probe(city,a,b,c,d);
    thresholds++;
  }
}
const read=key=>JSON.parse(file('data/network/'+key+'.json'));
const graph=routingTable(file('data/network/routing.bin'),read('starts'));
const routes=JSON.parse(file('facades/reseau.json')).roads.filter(r=>r.route).map(({route:[a,b]})=>a+'-'+b);
const rides=JSON.parse(file('facades/traversees.json')).map(t=>t.id);
const cases=['1ji-1ih','1ih-1ji','1n7-1o9','1o9-1n7','1ji-1jk','2gp-2gq','2fz-2g0','zr-zp'];
const points=['ww-wz-ww','1dd-hk-1gu','z4-1jc-z4','aq-yu-56','148-1yi-171','q7-pf-q7'];
const via=file('data/network/via.bin'),budget=via.buffer.slice(via.byteOffset,via.byteOffset+via.byteLength);
if(process.argv.includes('--via'))cases.splice(0,cases.length,...points);
if(process.argv.includes('--all'))cases.push(...routes,...rides,...points);
const base=JSON.parse(file('data/city.json'));
// A shallow copy of the large unmodified lists, fresh writable arrays for
// all append operations in linkDistrict. Reuse no generated street or grid.
for(const id of new Set(cases)){
  const s=await crossing('traversee-'+id,read,(a,b)=>graph.lookup(parseInt(a,36),parseInt(b,36)),budget);
  assert(s,id);
  if(!s.parts.length)continue;
  const raw={...base,ground:Object.fromEntries(Object.entries(base.ground).map(([k,v])=>[k,v.slice()])),garden:base.garden.map(v=>v.slice()),infill:base.infill.map((v,i)=>i>=118&&i<=123?structuredClone(v):v)};
  for(const k of ['nodes','bounds','edges','names','trees','walls','south'])raw[k]=base[k].slice();
  linkDistrict(raw,s);
  const city=new City(raw);
  assert(city.atlas.network,id);
  const fresh=()=>({points:[],links:[],zebra:[]});
  // No seed data is needed. A previous walking path just determines the
  // delta at its join. All new points, links and crossings must still agree.
  // The legacy network flag disables parking as well. Attach the exact
  // same bays before disabling it to keep both test runs comparable.
  parkingPlan(city);
  city.atlas.network=false;
  const initial=city.crossings.length;
  const open=city.open;
  let n=0;
  city.open=function(a,b,c,d,r){
    assert.equal(r,.38);
    const expected=open.call(this,a,b,c,d,r);
    if(pavementOpen(this,a,b,c,d)!==expected)assert.fail([id,a,b,c,d]);
    n++;return expected;
  };
  const expected=localWalks(city,fresh());
  delete city.open;
  city.atlas.network=true;
  city.crossings.length=initial;
  const actual=localWalks(city,fresh());
  assert.deepEqual(actual,expected,id);
  checks+=n;seen++;
  if(process.argv.includes('--verbose'))console.log(id,seen,n,checks);
}
console.log({thresholds,seen,checks});
process.exit(0);
