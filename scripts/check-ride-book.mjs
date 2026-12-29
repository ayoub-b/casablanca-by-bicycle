import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {locations,onRide,hint,readEntries,writeEntries} from '../src/ride-book.js';
import {Path} from '../src/city.js';
import {attachView,viewFragment} from '../src/free-look.js';
import {Finder,toGeo} from '../src/find.js';
import {corridor} from '../src/network.js';

// Alignment and speed determine eligibility. Free views do not grant a viewpoint.
const json=name=>JSON.parse(readFileSync(new URL('../facades/'+name+'.json',import.meta.url)));
const points=locations(json('reseau'));assert.equal(points.length,1046);
let photoPoints=0,routeMatches=0;
for(const p of points){
  const q=hint(points,new Set(),{...p,v:1});
  assert.ok(q.ready&&q.p.id===p.id);
  assert.ok(!hint(points,new Set(),{...p,v:5}).ready);
  assert.ok(!hint([p],new Set(),{...p,v:1,yaw:p.yaw+Math.PI}).ready);
  assert.ok(!hint([p],new Set([p.id]),{...p,v:1}));
  assert.ok(!hint([p],new Set(),{...p,v:1,up:.9}).ready);
  assert.equal(hint([p],new Set(),{...p,v:1,yaw:p.yaw-Math.PI/2}).turn,90);
  assert.equal(hint([p],new Set(),{...p,v:1,yaw:p.yaw+Math.PI/2}).turn,-90);
  photoPoints++;
}
const routes=json('traversees'),times=[];
for(const r of routes){
  const path=new Path(r.points);
  const t=performance.now(),rows=onRide(points,path);
  times.push(performance.now()-t);
  assert.ok(rows.length>0&&rows===onRide(points,path));
  const seen=new Set();
  assert.ok(onRide(points,path).every((p,i)=>!i||rows[i-1].s<=p.s));
  for(const p of rows){
    const rider={...p,v:0};
    const h=hint(points,seen,rider,path);
    assert.ok(h?.ready&&h.p.id===p.id);
    seen.add(h.p.id);routeMatches++;
  }
}
const road=new Path([0,0,0,-300,300,-300]);
const stops=[{x:3,z:-140,yaw:0,id:'1'},{x:-2,z:-145,yaw:Math.PI,id:'2'},{x:130,z:-300,yaw:Math.PI/2,id:'3'}];
const at={x:1,z:0,yaw:0,v:6};
assert.equal(hint(stops,new Set(),at,road).p.id,'1');
assert.equal(hint(stops,new Set(['1']),at,road).p.id,'3');
assert.equal(hint(stops,new Set(['1','3']),at,road),null);
assert.equal(hint(stops,new Set(),at).direct,true);
const storage={setItem(k,v){this[k]=v},getItem(k){return this[k]}};
const url='?place=traversee-wl-1fe'+viewFragment(33.45,-7.687,.1,{yaw:Math.PI,up:.2},'first');
const row={url,title:'Casablanca',image:'data:image/jpeg;base64,UkNBS0g=',id:'nj'};
assert.ok(writeEntries([row,{...row,url:'https://example.com'},{...row,image:'foo'},{...row,id:'../../'}],storage));
assert.deepEqual(readEntries(storage),[row]);
assert.ok(!writeEntries([row],{setItem(){throw Error()}}));
assert.deepEqual(readEntries({getItem:()=>'{'}),[]);
console.log({photoPoints,routeMatches,routes:routes.length,maxMsOnOpen:Math.max(...times)});

// Pass a view on every corridor through the real sharing and restore code.
// This checks coordinates and camera data, independent of scenery and traffic.
const db=JSON.parse(readFileSync(new URL('../data/network/starts.json',import.meta.url)));
let err=0;
for(let i=0;i<db.starts.length;i++){
  const slug='route-'+i.toString(36),area=corridor(db,slug),[,east,z0,cap]=db.starts[i];
  const yaw=cap*Math.PI/180,x=east+1.6*Math.cos(yaw),z=z0+1.6*Math.sin(yaw);
  const city={atlas:area,roof:()=>0,inSea:()=>false,clearance:()=>2,nearestStreet:()=>null};
  const link='?place='+slug+viewFragment(...toGeo(x,z),yaw,{yaw:Math.PI/2,up:.12},'first');
  assert.ok(writeEntries([{url:link,title:area.fr}],storage));
  const saved=readEntries(storage)[0],url=new URL(saved.url,'https://example.test/jeu/');
  assert.equal(url.searchParams.get('place'),slug);
  const point=new Finder(city).point(url.hash.slice(1));
  attachView(point,url.hash,city);assert.equal(point.camera,'first');
  const error=Math.hypot(point.arrival.x-x,point.arrival.z-z);
  assert.ok(error<.01);err=Math.max(err,error);
}
console.log(db.starts.length,'bookmark round trips, worst position error in metres',err);
process.exit(0);
