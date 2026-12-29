import fs from 'node:fs';
import {Path} from '../src/city.js';
import {Flat} from '../src/kit.js';
import {paintLanes} from '../src/lane-paint.js';
import {restoreDistrictLinks} from '../src/edge-links.js';
import assert from 'node:assert/strict';
import {closeOumRabia} from '../src/oum-rabia.js';

{
const data=JSON.parse(fs.readFileSync('data/city.json'));
const tile=JSON.parse(fs.readFileSync('data/network/-3_1.json'))[0];
const links=[3165,3051,3052,1335,3167].map(i=>tile[i][4]);
for(let mask=0;mask<32;mask++){
 const xy=[...Array(data.nodes.length)];
 xy.splice(8824*2,2,-4882.7,3817.4);xy.splice(8841*2,2,-4995,3871.6);
 const edges=new Array(data.edges.length);edges[11748]={b:8824,name:1054};edges[11773]={a:8841};
 const point=(x,z)=>{let i=xy.indexOf(x);if(i===-1){i=xy.length;xy.push(x,z)}return i/2};
 for(const [k,line] of links.entries()){
  if((mask>>k)&1){
   let x=0,z=0;
   for(let j=0;j<line.length;j+=2){x+=line[j];z+=line[j+1]}
   edges.push({a:point(line[0]/10,line[1]/10),b:point(x/10,z/10)});
  }
 }
 const city={edges,nodes:Float32Array.from(xy),names:data.names,bounds:data.bounds};
 closeOumRabia(city,Path);closeOumRabia(city,Path);
 assert.equal(city.edges.length,data.edges.length+5);
 assert.equal(city.nodes.length,data.nodes.length+6);
 assert.equal(new Set(city.edges.slice(-5).map(e=>e.a+','+e.b)).size,5);
}
console.log('32/32 partial loads and duplicate calls OK');
}

const raw=JSON.parse(fs.readFileSync('data/city.json'));
const read=k=>JSON.parse(fs.readFileSync('data/network/'+k+'.json','utf8'));
const tile=read('0_0')[0],west=read('-1_0')[0],segments=[67,28,68,63,62,9,49,48].map(i=>tile[i]).concat([west[25],west[26]]);
const xy=new Float32Array(raw.nodes.length),ids=new Map();
let x=0,z=0;
for(let i=0;i<xy.length;i+=2){x+=raw.nodes[i];z+=raw.nodes[i+1];xy[i]=x/10;xy[i+1]=z/10;ids.set(x+':'+z,i/2)}
const baseIds=new Map();
for (const [, , , ,pts]of segments){
 let x=0,z=0;
 for(let j=0;j<pts.length;j+=2){
  x+=pts[j];z+=pts[j+1];
  if(j===0||j===pts.length-2){let k=x+':'+z;if(ids.has(k))baseIds.set(k,ids.get(k))}
 }
}
const samples=[];
for(let m=0;m<1024;m++){
 const data=new Map(baseIds),extra=[],edges=new Array(raw.edges.length);
 const put=(x,z)=>{let k=x+':'+z;if(!data.has(k)){data.set(k,(xy.length+extra.length)/2);extra.push(x/10,z/10)}return data.get(k)};
 put(-23437,4753);put(-23406,4865);
 for(const [k,[,,one,,pts]] of segments.entries())if(m&(1<<k)){
  let x=0,z=0;for(let j=0;j<pts.length;j+=2){x+=pts[j];z+=pts[j+1]}
  edges.push({a:put(pts[0],pts[1]),b:put(x,z),one});
 }
 const nodes=new Float32Array(xy.length+extra.length);nodes.set(xy);nodes.set(extra,xy.length);
 const city={edges,nodes,names:raw.names.slice()};
 const t=performance.now();restoreDistrictLinks(city,Path);samples.push(performance.now()-t);
 restoreDistrictLinks(city,Path);
 assert.equal(city.edges.length,raw.edges.length+10);
 assert.equal(city.nodes.length,xy.length+14);
 assert.equal(new Set(city.edges.slice(-10).map(e=>e.a+','+e.b)).size,10);
 if(m===0){
  const L={line:new Flat(128),road:new Flat(128),side:new Flat(128),kerb:new Flat()};
  const deg=new Uint8Array(city.nodes.length/2);
  for(const e of city.edges.slice(-10)){
   e.mood=3;
   L.road.ribbon(e.pts,e.w/2);L.side.ribbon(e.pts,e.w/2+e.side);L.kerb.ribbon(e.pts,e.w/2+.18);paintLanes(L,e,deg);
  }
  for(const n of [0,1,2,3,4]){
   const [x,z]=city.nodes.slice(-10+2*n,n===4?undefined:-8+2*n);
   for(const g of [L.road,L.side,L.kerb])g.disc(x,z,7);
  }
  let triangles=0,bytes=0;
  for(const f of Object.values(L))for(const b of f.t.values()){
   triangles+=b.i.length/3;bytes+=b.p.length*4+b.a.length*4+b.i.length*4+4*b.p.length/3;
  }
  console.log({triangles,bytes,metres:city.edges.slice(-10).reduce((s,e)=>s+e.len,0)});
 }
}
samples.sort((a,b)=>a-b);
console.log('1024 partial loads + duplicate, median ms',samples[512],'95th',samples[972]);process.exit(0);
