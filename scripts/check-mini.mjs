// The narrow mini-map can omit offscreen segments but must keep every
// continuous section touching its footprint, including re-entries.
import assert from 'node:assert/strict';
import fs from 'node:fs';
globalThis.matchMedia=()=>({matches:false});
const {Maps}=await import('../src/map.js');
const cityMap=Object.create(Maps.prototype);
let commands=[];
const g={
  beginPath(){commands=[]},
  moveTo(x,z){this.last=[x,z]},
  lineTo(x,z){commands.push([...this.last,x,z]);this.last=[x,z]},
  stroke(){},drawImage(...args){this.draw=args}
};
const data=JSON.parse(fs.readFileSync('facades/traversees.json','utf8'));
let full=0,local=0;
for(const {points:pts} of data){
  const path={pts};
  cityMap.route(g,path,.5);
  assert.equal(commands.length,pts.length/2-1);
  const all=commands;
  for(let i=0;i<pts.length;i+=8){
    const x=pts[i],z=pts[i+1],r=250;
    cityMap.route(g,path,.5,{x,z},r);
    const needed=all.filter(([a,b,c,d])=>Math.max(a,c)>=x-r&&Math.min(a,c)<=x+r&&Math.max(b,d)>=z-r&&Math.min(b,d)<=z+r);
    if(pts.length>=128)assert.deepEqual(commands,needed);
    full+=all.length;local+=commands.length;
  }
}
assert.ok(local<full*.35);
for(const s of [.16,.45,.8]){
  Object.assign(cityMap,{sheet:{width:1024,height:820},s,x0:-1200,z0:-1100});
  for(const [a,b] of [[6,13],[541,666],[850,17],[1023,819]]){
    const x=cityMap.x0+a/s,z=cityMap.z0+b/s;
    cityMap.localSheet(g,{x,z},250);
    const [,u,v,w,h,X,Z,W,H]=g.draw;
    assert.ok(u>=0&&v>=0&&u+w<=1024&&v+h<=820);
    assert.ok(u<=Math.max(0,a-250*s)&&v<=Math.max(0,b-250*s));
    assert.ok(u+w>=Math.min(1024,a+250*s)&&v+h>=Math.min(820,b+250*s));
    assert.ok(Math.abs((X-cityMap.x0)*s-u)<1e-5&&Math.abs((Z-cityMap.z0)*s-v)<1e-5);
    assert.ok(Math.abs(W*s-w)<1e-5&&Math.abs(H*s-h)<1e-5);
  }
}
console.log({full,local});
