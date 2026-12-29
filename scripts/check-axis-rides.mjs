// Select one continuous stretch per eligible sheet. This is intentionally
// offline. The plan carries only two endpoint IDs and a rounded length.
// Rebuild after a routing or survey update with --write.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {routingTable} from '../src/itinerary.js';

const file='facades/reseau.json';
const plan=JSON.parse(fs.readFileSync(file));
const graph=routingTable(fs.readFileSync('data/network/routing.bin'),
  JSON.parse(fs.readFileSync('data/network/starts.json')));
const idx=id=>parseInt(id,36);
const stats={candidates:0,rides:0,metres:0,aligned:0,close:0};
const rebuild=process.argv.includes('--write');

// Compare to the mapped centre lines, including parallel carriageways.
// Reject cross streets even where their centre lines touch the route.
function grid(r){
 const cells=new Map();
 for(const l of r.lines)for(let i=2;i<l.length;i+=2){
  const x=l[i-2],z=l[i-1],X=l[i],Z=l[i+1],dx=X-x,dz=Z-z,len=Math.hypot(dx,dz);
  if(!len)continue;
  const line=[x,z,dx/len,dz/len,len];
  for(let a=Math.floor((Math.min(x,X)-22)/40);a<=Math.floor((Math.max(x,X)+22)/40);a++)
  for(let b=Math.floor((Math.min(z,Z)-22)/40);b<=Math.floor((Math.max(z,Z)+22)/40);b++){
   const k=a*4096+b;
   if(!cells.has(k))cells.set(k,[]);
   cells.get(k).push(line);
  }
 }
 return (x,z,dx,dz)=>{
  let min=Infinity;
  for(const [a,b,u,v,d] of cells.get(Math.floor(x/40)*4096+Math.floor(z/40))||[]){
   if(Math.abs(dx*u+dz*v)<.8)continue;
   const along=Math.min(d,Math.max(0,(x-a)*u+(z-b)*v));
   const D=(x-a-u*along)**2+(z-b-v*along)**2;
   if(D<min)min=D;
  }
  return Math.sqrt(min);
 };
}
function inspect(p,near){
 let on=0,exact=0,off=0,most=0,sharp=0,prev;
 for(let i=2;i<p.length;i+=2){
  const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z,len=Math.hypot(dx,dz);
  if(!len)continue;
  if(len>2){
   if(prev&&prev[0]*dx+prev[1]*dz< -len*.6)sharp++;
   prev=[dx/len,dz/len];
  }
  const n=Math.ceil(len/5);
  for(let j=0;j<n;j++){
   const t=(j+.5)/n;
   const d=near(x+dx*t,z+dz*t,dx/len,dz/len);
   if(d<18){on+=len/n;off=0}else {off+=len/n;most=Math.max(most,off)}
   if(d<7)exact+=len/n;
  }
 }
 return {on,exact,most,sharp};
}

// Grouped roads can contain unrelated streets. The only approved sections
// use the following connected OSM ways, in order. Never search for pairs
// across an entire unnamed district. Line indices refer to reseau.json.
const sections={
  a504:['1we','1wa',[25]], // OSM 893354423
  a510:['1xo','1xk',[10]], // OSM 582765237
  a515:['1yi','1yd',[34,28,29]], // OSM 683540109, 590865550, 662733334
  a517:['1yr','1yp',[3,12,11]], // OSM 579531720, 1059899625, 1059899624
  a530:['1zt','1zq',[4]], // OSM 421653277
  a531:['206','201',[2]], // OSM 131947588
  a533:['21c','20q',[24,25]], // OSM 566342240, 566342241
  a534:['223','222',[2]], // OSM 214253951
  a539:['22z','22w',[1]], // OSM 556368068
  a541:['234','232',[18]], // OSM 483710379
  a542:['24e','24d',[36,23,6,24,40,34]], // OSM 515587631, 422488767, 174260559, 422488769, 550465745, 515586634
};
function section(r,stops){
  stats.candidates++;
  const [a,b,indices]=sections[r.id];
  assert.match(r.name,/^Voies /);
  const A=stops.find(q=>q[0]===a),B=stops.find(q=>q[0]===b);
  assert(A&&B,r.name);
  const t=graph.lookup(idx(a),idx(b));
  assert(t&&Math.max(t.offsetA,t.offsetB)<.1,r.name);
  const d=Math.hypot(A[1]-B[1],A[2]-B[2]);
  assert(d>=225&&t.metres>=240&&t.metres<=1.63*d,r.name);
  const p=t.points;
  for(const [pin,i] of [[A,0],[B,p.length-4]]){
    const dx=p[i+2]-p[i],dz=p[i+3]-p[i+1],h=pin[3]*Math.PI/180;
    assert(dx*Math.sin(h)-dz*Math.cos(h)>.96*Math.hypot(dx,dz),r.name);
  }
  const lines=indices.map(i=>r.lines[i]);
  const {on,exact,most,sharp}=inspect(p,grid({lines}));
  assert(exact>t.metres-.51&&!most&&!sharp,r.name);
  return {route:[a,b,t.metres],on,exact};
}

function suggest(r,stops){
  if(sections[r.id])return section(r,stops);
  if(stops.length<2||/^Voies |autoroute/i.test(r.name))return;
  const pairs=[];
  for(const a of stops)for(const b of stops){
    const d=Math.hypot(b[1]-a[1],b[2]-a[2]);
    if(d>=225)pairs.push({a,b,d});
  }
  if(!pairs.length)return;
  stats.candidates++;
  const near=grid(r);
  pairs.sort((a,b)=>b.d-a.d);
  let best=0,winner;
  // Try both directions, starting with the more distant endpoints.
  // Some one-way systems need a shorter pair to avoid a long detour.
  for(const {a,b,d} of pairs.slice(0,1000)){
    if(d<best*.61)break;
    if((winner?.on||0)>pairs[0].d*.98&&best>d*.85)break;
    const t=graph.lookup(idx(a[0]),idx(b[0]));
    if(!t||t.metres>1.63*d||t.metres<240||Math.max(t.offsetA,t.offsetB)>20)continue;
    const {on,exact,most,sharp}=inspect(t.points,near);
    if(on<.92*t.metres||exact<.78*t.metres||most>80||sharp)continue;
    const score=.65*on+.35*exact-(t.metres-on)*2-.5*most+.05*d;
    if(score<=best)continue;
    best=score;
    winner={route:[a[0],b[0],t.metres],on,exact};
  }
  return winner;
}
const districts=new Set();
for(const r of plan.roads){
  const stops=r.starts.filter(q=>graph.stops[idx(q[0])]>=0);
  const match=suggest(r,stops);
  if(rebuild){
    if(match)r.route=match.route;
    else delete r.route;
  }
  assert.deepEqual(r.route,match?.route,r.name);
  if(!match)continue;
  stats.rides++;
  stats.metres+=r.route[2];
  stats.aligned+=match.on;
  stats.close+=match.exact;
  for(const id of r.districts)districts.add(id);
}
assert.ok(stats.rides>=427&&stats.metres>=581719);
assert.equal(districts.size,plan.districts.length);
if(rebuild)fs.writeFileSync(file,JSON.stringify(plan)+'\n');
console.log(stats);
