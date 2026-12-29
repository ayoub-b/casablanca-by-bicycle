import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {City} from '../src/city.js';
import {records,viewRecord} from '../src/front-records.js';
import {survey} from '../src/address-book.js';
import {planElevations} from '../src/elevations.js';
import {district,linkDistrict,studyStart} from '../src/atlas.js';
import {nearbySight,visible,labelOf,elevationTarget} from '../src/ride-sights.js';
const counts={seen:0,back:0,occluded:0,selected:0},lost=[];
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
    const f={row,x:a,z:c,X:A,Z:C,cx:(a+A)/2,cz:(c+C)/2,h:b.h,mesh:true},eye={x:start.x,z:start.z,yaw,v:0};
    const target=elevationTarget(f),active=new Map();
    if(visible(city,eye,target,active)){
      counts.seen++;
      const focus=nearbySight(city,eye,active,yaw,null,[f]);
      assert.ok(focus);
      if(focus.key===target.key)counts.selected++;
      assert.ok(labelOf(target,'fr')&&labelOf(target,'ar')&&labelOf(target,'en'));
    }else{
      lost.push(id);
      if((eye.x-target.x)*target.dz-(eye.z-target.z)*target.dx<0)counts.back++;
      else counts.occluded++;
    }
    f.mesh=null;assert.equal(visible(city,eye,target,active),false);
  }
  console.log(sector||'Central city',records.filter(r=>r[6]===sector).length,'unique walls and clear starts OK');
}


assert.equal(counts.back,0);
assert.equal(counts.selected,records.length);
console.log({counts,lost});
process.exit(0);
