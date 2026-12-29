import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {City} from '../src/city.js';
import {records,viewRecord} from '../src/front-records.js';
import {survey} from '../src/address-book.js';
import {planElevations} from '../src/elevations.js';
import {district,linkDistrict,studyStart} from '../src/atlas.js';
import {rotate,preset,updateLook} from '../src/free-look.js';

const g={yaw:0,up:0,id:null};
for(let i=0;i<100;i++)rotate(g,.12,.02);
assert.ok(Math.abs(g.yaw-(12-4*Math.PI))<.00001);
assert.ok(g.up>1 && g.up<Math.PI/2);
const wait=()=>{ for(let i=0;i<100;i++)updateLook(g,.03,4); };
const offset=g.yaw;
wait();assert.equal(g.yaw,offset);
preset(g,'rear');wait();assert.equal(g.yaw,Math.PI);assert.equal(g.up,0);
preset(g,'rear');wait();assert.equal(g.yaw,0);
preset(g,'left');rotate(g,.9,0);wait();assert.ok(Math.abs(g.yaw-.9)<1e-8);
preset(g,'center',true);assert.equal(g.yaw,0);
console.log('Full turn, hold, rear, override and recenter OK');

const read=k=>JSON.parse(readFileSync('data/'+k+'.json','utf8'));
assert.equal(new Set(records.map(r=>r[0])).size,records.length);
for(const sector of new Set(records.map(r=>r[6]))){
  const raw=read('city');
  if(sector)linkDistrict(raw,await district('atlas-'+sector,k=>read('atlas/'+k)));
  const city=new City(raw);
  assert.equal(survey(city).size,864);
  planElevations(city);
  for(const row of records.filter(r=>r[6]===sector)){
    const [id,photo,fr,x,z,bearing]=row,slug='vue-'+id;
    assert.equal(viewRecord(slug),row);
    const matches=city.buildings.filter(b=>b.front===row);
    assert.equal(matches.length,1,slug);
    const [b]=matches;
    assert.ok(!b.skip&&!b.bare&&!b.storefronts&&!b.upperWalls,slug);
    const lookYaw=(photo.endsWith('l')?-1:1)*Math.PI/2;
    const start=studyStart(city,{x,z,bearing,fr,slug,front:row[8]});
    assert.ok(start?.arrival && start.lookYaw*lookYaw>0,slug);
    const [a,c,A,C]=row[8],yaw=start.arrival.yaw+start.lookYaw;
    const dx=(a+A)/2-start.x,dz=(c+C)/2-start.z;
    assert.ok((dx*Math.sin(yaw)-dz*Math.cos(yaw))/Math.hypot(dx,dz)>.999,slug+' faces away');
  }
  console.log(sector||'Central city',records.filter(r=>r[6]===sector).length,'unique walls and clear starts OK');
}

import {viewFragment,attachView} from '../src/free-look.js';
const link=viewFragment(33.58,-7.63,Math.PI*2+.1,{yaw:.92,up:-.27},'first');
const p={x:1,z:2},street={roof:()=>0,inSea:()=>false,clearance:()=>2};
attachView(p,link,street);
assert.equal(p.camera,'first');
assert.ok(Math.abs(p.arrival.yaw-.1)<1e-5 && Math.abs(p.lookYaw-.92)<1e-5 && p.lookUp===-.27);
for (const h of ['#@33.58,-7.63',link+'/extra',link.replace('0.9200','NaN')]){
  const other={x:1,z:2};attachView(other,h,street);assert.ok(!other.arrival);
}
console.log('Shared view and plain location links OK');

process.exit(0);
