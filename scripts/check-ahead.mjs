import {readFileSync} from 'node:fs';
import {compileFunction} from 'node:vm';
import assert from 'node:assert/strict';

// Only the two query methods are needed. Their module also sets up WebGL.
const source=readFileSync(new URL('../src/life.js',import.meta.url),'utf8');
const lo=source.indexOf('  aheadList(p)'),hi=source.indexOf('  /** Is there',lo);
assert.ok(lo>0&&hi>lo);
const life=compileFunction('return new class {\n'+source.slice(lo,hi)+'\n}')();
let seed=123456;
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function actor(i){
 const a=rnd()*Math.PI*2;
 return Object.freeze({X:i===2?undefined:rnd()*110-55,Z:rnd()*110-55,off:i%13===1,
   v:rnd()*11,pace:rnd()*2,dx:Math.sin(a),dz:-Math.cos(a),half:[.9,2.15,5.9][i%3]});
}
function expected(p,yaw,v){
 const fx=Math.sin(yaw),fz=-Math.cos(yaw);
 let best=9;
 for(const list of [life.cars,life.mopeds,life.people])for(const c of list){
  const walk=list===life.people,x=c.X-p.x,z=c.Z-p.z;
  if(c.off || c.X===undefined || Math.abs(x)>=(walk?17:42) || Math.abs(z)>=(walk?17:42) || x*fx+z*fz< -2.5)continue;
  const dx=walk?fx:c.dx,dz=walk?fz:c.dz,s=walk?c.pace:c.v;
  const h=walk?.85:c.half+1.1,w=walk?.85:list===life.cars?1.6:1;
  for(let t=.2;t<Math.min(best,3.2);t+=.2){
   const X=x+(c.dx*s-fx*v)*t,Z=z+(c.dz*s-fz*v)*t;
   if(Math.abs(X*dx+Z*dz)<h&&Math.abs(Z*dx-X*dz)<w){best=t;break;}
  }
 }
 return best;
}
const p={x:0,z:0};
for(let i=0;i<60;i++){
 life.cars=Object.freeze(Array.from({length:i%4?66:0},(_,j)=>actor(j)));
 life.mopeds=Object.freeze(Array.from({length:i%3?17:0},(_,j)=>actor(j)));
 life.people=Object.freeze(Array.from({length:i%2?170:0},(_,j)=>actor(j)));
 p.x=rnd()*25;p.z=rnd()*25;
 const near=life.aheadList(p);
 for(let j=0;j<22;j++){
  const yaw=rnd()*6.28,v=[8,4,0][j%3];
  assert.equal(life.ahead(p,yaw,v,near),expected(p,yaw,v));
 }
}
for(const key of ['cars','mopeds','people']){
 const d=key==='people'?17:42;
 life[key]=[-d,-d+.00001,0,d-.00001,d].map(X=>({X,Z:0}));
 assert.deepEqual(life.aheadList({x:0,z:0})[key],life[key].slice(1,4));
}
console.log('1320 assisted queries matched, including pedestrians and empty pools. Boundary checks passed.');
