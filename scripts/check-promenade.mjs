import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {City,Path} from '../src/city.js';
import {linkDistrict} from '../src/atlas.js';
import {trackwork,trackStops} from '../src/static-tram.js';
import {routingTable} from '../src/itinerary.js';
import {locations,onRide,hint} from '../src/ride-book.js';
import {chapter,studied,startWalk,referenceLabel} from '../src/promenade.js';
const json=name=>JSON.parse(readFileSync(new URL('../'+name+'.json',import.meta.url)));
const read=key=>json('data/network/'+key);
const catalog=read('starts'),data=json('data/city'),all=[[0,0,35000]];
linkDistrict(data,{parts:catalog.keys.map(read),shore:read('shore'),path:all,profiles:read('profiles'),
  estates:read('west'),verges:read('verges'),trackwork:trackwork(read('trackwork'),all)});
const city=new City(data);
trackStops(city,[],[],[],()=>{});
// The game has already queried and indexed roofs before it opens the menu.
city.roof(0,0);city.roofLimit=128;
const graph=routingTable(readFileSync(new URL('../data/network/routing.bin',import.meta.url)),catalog);
const paths=json('facades/traversees').map(({id})=>{
  // The simplified lines on the public plan can differ from the actual ride.
  const slug='traversee-'+id,line=read(slug).line;
  let x=0,z=0;
  return {slug,path:new Path(line.map((n,i)=>(i%2?(z+=n):(x+=n))/10))};
});
for(const id of ['wl-1fe','1n7-1o9']){
  const plan=graph.lookup(...id.split('-').map(x=>parseInt(x,36)));
  paths.push({slug:'traversee-'+id,path:new Path(plan.points)});
}
const points=locations(json('facades/reseau'));
let series=0,photos=0,creative=0,longest=0,firsts=0,worst=0,repeatedAngles=0;
for(const {path,slug} of paths){
  const refs=onRide(points,path);
  const pts=path.pts.slice();
  assert.equal(path.journal,undefined);
  for(let offset=0;offset+500<path.length;offset+=1880){
    const t=performance.now();
    const shots=chapter(path,refs,offset,city);
    worst=Math.max(worst,performance.now()-t);
    assert.ok(shots.length>0&&shots.length<=3,slug+' '+offset);
    assert.deepEqual(chapter(path,refs,offset,city),shots);
    if(!offset){
      firsts+=shots.length;
      longest=Math.max(longest,shots[0].s);
      console.log(slug,shots.map(p=>Math.round(p.s)+' '+(p.id||['axis','left','right'][p.prompt])).join(', '));
    }
    const rows=[];
    startWalk(path,shots,rows,slug);
    let s=offset;
    for(const shot of shots){
      assert.ok(shot.s>s&&(s===offset||shot.s-s>=135));
      const p=path.at(shot.s);
      assert.ok(!city.inSea(p.x,p.z)&&!city.roof(p.x,p.z)&&!city.railed(p.x,p.z,2));
      assert.ok(city.clearance(p.x,p.z,2)>=1.2);
      assert.ok(shot.s<path.length-39);
      s=shot.s;
      assert.equal(studied(shot,rows,slug),false);
      const rider={x:p.x,z:p.z,v:.3,yaw:shot.yaw};
      const h=hint(shots,new Set(),rider);
      assert.ok(h?.ready&&h.p.key===shot.key);
      assert.ok(!hint(shots,new Set(),{...rider,v:3}).ready);
      assert.ok(!hint(shots,new Set(),{...rider,yaw:shot.yaw+Math.PI}).ready);
      const entry={id:shot.id,walk:slug+'/'+shot.key};
      rows.push(entry);
      assert.ok(studied(shot,rows,slug));
      if(shot.id){
        assert.ok(points.some(p=>p.id===shot.id));
        photos++;
      }else{
        assert.ok(shot.far>=16&&Math.max(shot.left,shot.right)>=12);
        const previous=shots[shots.indexOf(shot)-1];
        if(previous&&Math.cos(previous.yaw-shot.yaw)>Math.cos(.8))repeatedAngles++;
        assert.ok(!studied(shot,rows,slug+'-other'));
        creative++;
      }
    }
    let draws=0;
    const g=new Proxy({},{get:(_,key)=>()=>{if(key==='fill')draws++}});
    path.journal.mark(g,{x:-1e8,z:-1e8,yaw:0},1);
    assert.equal(draws,0);
    path.journal.mark(g,shots[0],1);assert.equal(draws,1);
    startWalk(path,shots,rows,slug);
    path.journal.mark(g,shots[0],1);assert.equal(draws,1);
    assert.deepEqual(path.journal.pending,[]);
    series++;
  }
  assert.deepEqual(pts,path.pts);
}
const p=points.find(p=>p.id==='nj');
for(const lang of ['fr','ar','en']){
  const labels=points.filter(q=>q.fr===p.fr).map(q=>referenceLabel(q,lang));
  assert.equal(new Set(labels).size,labels.length);
}
assert.equal(chapter(new Path([0,0,0,-80]),[]).length,0);
assert.deepEqual(chapter(new Path([0,0,0,-800]),[],0,{clearance:()=>0}),[]);
console.log({routes:paths.length,series,firsts,photos,creative,repeatedAngles,longest,worst});
process.exit(0);
