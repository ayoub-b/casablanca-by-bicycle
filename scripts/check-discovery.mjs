// node scripts/check-discovery.mjs
import {highlights,localNames} from '../src/highlights.js';
// Test every departure on the static street graph. The addresses job in
// scripts/check.mjs exercises actual guidance and cancellation in Chromium.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {City} from '../src/city.js';
import {Finder} from '../src/find.js';
import {survey} from '../src/address-book.js';
import {Discovery} from '../src/discovery.js';

const read=name=>JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url)));
const city=new City(read('city')), shops=survey(city), finder=new Finder(city);
finder.data=read('places');
const places=finder.all, bySlug=new Map(places.filter(p=>p.slug).map(p=>[p.slug,p]));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// Only inspect a pavement extension when the projected road misses the
// arrival radius. The final in-game route also depends on live obstacles.
function clear(a,b,limit){
  const length=distance(a,b);
  if(length>=limit)return false;
  for(let i=0;i<length;i++){
    const t=i/length;
    if(city.clearance(a.x+t*(b.x-a.x),a.z+t*(b.z-a.z),1.2)<1)return false;
  }
  return true;
}
const store={
  get(key,fallback){return this[key]??fallback},
  set(key,record){this[key]=structuredClone(record)}
};

const book=new Discovery(shops,store);
assert.equal(shops.size,864);
for(const id of highlights)assert.ok(shops.has(id),String(id));
for(const [id,names] of Object.entries(localNames)){
  const s=shops.get(+id);
  for(const name of names)assert.ok(finder.search(name,s).some(v=>v.slug===s.slug),name);
}
for(const theme of ['','cafe','hotel','icons']){
  book.theme=theme;
  let trips=0,legs=0,extensions=0;
  for(const start of shops.values()){
    const origin=bySlug.get(start.slug).arrival;
    book.seen.clear();
    assert.ok(book.visit(start.slug));
    const {picks,chain}=book.nearby(places,origin);
    assert.ok(chain,start.name);
    assert.equal(picks.length,3,start.name);
    assert.equal(new Set(picks.map(p=>p.slug)).size,3,start.name);
    const stops=[origin];
    for(const place of picks){
      const label=start.name+' → '+place.fr;
      if(theme==='icons')assert.ok(highlights.has(book.bySlug.get(place.slug).point),label);
      else if(theme)assert.equal(place.kind,theme,label);
      assert.ok(place.arrival&&!place.off,label);
      assert.ok(stops.every(q=>distance(q,place.arrival)>16),label);
      assert.ok(book.visit(place.slug),label);
      const a=stops.at(-1),b=place.arrival;
      const road=city.route(a.x,a.z,b.x,b.z);
      assert.ok(road&&Number.isFinite(road.length)&&road.length>0,label);
      // The guide can extend the final segment to a clear pavement.
      // It can also take a short, unobstructed path from the previous stop.
      const end={x:road.pts.at(-2),z:road.pts.at(-1)};
      const gap=distance(end,b);
      if(gap>=25){
        assert.ok(clear(end,b,80)||clear(a,b,220),label+' road ends '+gap.toFixed(2)+' m short');
        extensions++;
      }
      stops.push(b);
      legs++;
    }
    trips++;
  }
  console.log(theme||'mixed',trips,'rides,',legs,'legs,',extensions,'requiring a clear link off the street graph');
}

// A single unvisited address remains available even inside the exclusion
// radius. Completion, duplicates and stale entries must survive a reload.
const last=shops.get(945), pos=bySlug.get(last.slug).arrival;
book.theme='';
book.seen=new Set(shops.keys());
book.seen.delete(last.point);
const final=book.nearby(places,pos);
assert.equal(final.chain,false);
assert.deepEqual(final.picks.map(p=>p.slug),[last.slug]);
assert.ok(book.visit(last.slug));
assert.equal(book.visit(last.slug),false);
assert.equal(book.visit('unknown'),false);
const restored=new Discovery(shops,store);
assert.equal(restored.seen.size,shops.size);
assert.equal(restored.nearby(places,pos).picks.length,0);
store.get('casa.discoveries').ids.push(-1,last.point);
assert.equal(new Discovery(shops,store).seen.size,shops.size);

// Passing behind a wall or seeing a loading placeholder must not count.
restored.seen.clear();
const active=new Map([[last,{}]]);
const point=d=>({x:last.x+d*last.dz,z:last.z-d*last.dx});
restored.pass(city,point(-4),active);
restored.pass(city,point(4),new Map());
restored.pass({roof:()=>true},point(4),active);
assert.equal(restored.seen.size,0);
restored.pass(city,point(4),active);
assert.deepEqual([...restored.seen],[last.point]);
console.log('Last stop, persistence and street-side checks passed');
