// Confirm that the optional central infrastructure uses only static batches,
// and never creates tram actors or makes a pavement impassable.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {City,Path} from '../src/city.js';
import {Walks} from '../src/walks.js';
import {centralExtension} from '../src/outer-roads.js';
import {trackPaint,trackStops} from '../src/static-tram.js';
const get=key=>JSON.parse(readFileSync('data/'+key+'.json'));
const base=get('city'),n=base.trams.length;
const rim=centralExtension(get('rim')),city=new City(base,true,rim.extend);
assert.equal(city.trams.length,n);
const w=new Walks(get('walks'),rim.walk);
const supports=[],lines=[];
trackStops(city,[],[],[],()=>{});
city.outerTracks.furnish(city,supports,(a,b)=>lines.push([a,b]));
let tris=0;
const surface={ribbon:p=>{tris+=p.length-2}};
trackPaint(city.outerTracks,{bed:surface,edge:surface,slot:surface,rail:surface});
const totals=[0,0,0,0,0];
for(const {route,pts}of city.outerTracks.runs){
  const path=new Path(pts);totals[route]+=path.length;
  for(let d=0;d<path.length;d+=.5){
    const p=path.at(d);
    assert.ok(city.clearance(p.x,p.z,.87)>=.87&&!city.roof(p.x,p.z),'rail inside obstacle');
  }
}
let count=0;
for(let i=rim.walk.base[1]/2;i<w.a.length;i++){
  const n=Math.ceil(w.length(i)/.25),p=w.pts,a=w.a[i]*2,b=w.b[i]*2;
  for(let k=0;k<=n;k++){
    const x=p[a]+(p[b]-p[a])*k/n,z=p[a+1]+(p[b+1]-p[a+1])*k/n;
    assert.ok(!city.railed(x,z,1.3)&&city.clearance(x,z,.44)>=.44,'interrupted walk '+i);
    count++;
  }
}
assert.ok(totals[1]>700&&totals[2]>850&&totals[4]>2700);
assert.ok(tris<=1200&&supports.length<=55&&lines.length<=215);
console.log({totals,count,tris,supports:supports.length,lines:lines.length});
process.exit(0);
