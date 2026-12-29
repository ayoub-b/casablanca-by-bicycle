import {readFileSync} from 'node:fs';
import {compileFunction} from 'node:vm';
import assert from 'node:assert/strict';

// Check the two distance clamps independently of routing and rendering.
const source=readFileSync(new URL('../src/life.js',import.meta.url),'utf8');
const lo=source.indexOf('  step(o, dt, v, off)'),hi=source.indexOf('  /** Speed c may keep',lo);
assert.ok(lo>0&&hi>lo);
const step=compileFunction('return ({'+source.slice(lo,hi)+'}).step',['turnPoint','P'])(()=>false,{});
const edge={len:3000,path:{at(s,p){p.x=s;p.z=0;p.dx=1;p.dz=0;return p;}}};
let verified=0;
for(const v of [.1,.5,1.3,1.65,2.1,3.8,5,7,9,10,12,16])for(const dt of [.15,.05,1/30,1/60])for(const dir of [-1,1]){
 const k=1-Math.exp(-dt*5*Math.min(1,v/1.6));
 const max=(v*1.35+.05)*dt,limit=max/k;
 for(const d of [0,.001,1,2.49,2.49999,2.5,2.500001,6,7.5,10,limit,limit+.00001,limit-.00001])for(const a of [0,.31,Math.PI/2,Math.PI]){
   const X=50+d*Math.cos(a),Z=dir+d*Math.sin(a),s=dir===1?50:edge.len-50;
   const o={edge,dir,s,X,Z,v,car:true,yaw:0,half:2.15};
   const lag=Math.hypot(50-X,dir-Z);
   const length=Math.hypot((50-X)*k,(dir-Z)*k);
   const gain=length>max?max/length:1;
   step(o,dt,v,1);
   assert.equal(o.s,s+v*dt*Math.max(0,Math.min(1,1.5-lag/5)));
   assert.equal(o.X,X+(50-X)*k*gain);
   assert.equal(o.Z,Z+(dir-Z)*k*gain);
   verified++;
 }
}
console.log(verified,'vehicle updates match the full distance formula');
