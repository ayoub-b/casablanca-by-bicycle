// Run from the repository root with node scripts/check-projection.mjs.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Path, apart, closest} from '../src/city.js';
import {crossing} from '../src/crossing.js';

// Exhaustive reference. In particular, keep the first segment in a tie.
function reference({pts:p,cum},x,z,from=0,to=Infinity){
  let index=-1,best=Infinity;
  for(let i=0;i<cum.length-1;i++){
    if(cum[i+1]<from || cum[i]>to)continue;
    const d=apart(x,z,p[2*i],p[2*i+1],p[2*i+2],p[2*i+3]);
    if(d<best){best=d;index=i;}
  }
  if(index<0)return {d:Infinity,s:0};
  const k=2*index;
  const hit=closest(x,z,p[k],p[k+1],p[k+2],p[k+3]);
  hit.s=cum[index]+hit.t*(cum[index+1]-cum[index]);
  return hit;
}

let checks=0;
function check(track,...args){
  assert.deepStrictEqual(track.project(...args),reference(track,...args));
  checks++;
}
const read=path=>JSON.parse(readFileSync(path+'.json','utf8'));
const cache=new Map();
const get=key=>{
  if(!cache.has(key))cache.set(key,read('data/network/'+key));
  return cache.get(key);
};
const routes=read('facades/traversees');
for(const {id,metres} of routes){
  const {track}=await crossing('traversee-'+id,get);
  assert.ok(Math.abs(track.length-metres)<1,id);
  for(let i=0;i<track.cum.length;i++){
    const s=track.cum[i],p=track.at(s);
    check(track,track.pts[2*i],track.pts[2*i+1]);
    check(track,p.x+p.dz*3,p.z-p.dx*3);
    check(track,p.x,p.z,s-5,s+30);
  }
  for(let i=0;i<=512;i++){
    const {x,z,dx,dz}=track.at(i*track.length/512);
    check(track,x-dz*1.6,z+dx*1.6);
    check(track,x+1400*Math.cos(i),z+2100*Math.sin(i));
  }
}
// Repeated crossings, duplicate points, very uneven blocks and both sides of
// the size threshold. Include a final partial block of exactly one segment.
for(const n of [2,255,256,257,258,513]){
  const pts=[];
  for(let i=0;i<n;i++)pts.push(...[[-1,-1],[1,1],[1,1],[-1,1],[1,-1],[1e4,0]][i%6]);
  for(const a of [pts,new Float32Array(pts)]){
    const t=new Path(a);
    for(const q of [[0,0],[1,1],[0,0,10,20],[0,0,t.length+1],[0,0,0,-1],[1e5,1e4]])
      check(t,...q);
  }
}
console.log(routes.length,'crossings,',checks,'exact projection comparisons passed');
// kit.js uses a MessageChannel for browser frame scheduling.
process.exit(0);
