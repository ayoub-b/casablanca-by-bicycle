import assert from 'node:assert/strict';
import {uploadOnce,uploadQueue} from '../src/upload.js';
import {RideLog,localReport,clearReport,faultInfo} from '../src/diagnostics.js';
import {City} from '../src/city.js';

const turn=()=>new Promise(resolve=>setImmediate(resolve));
const decoded=[],released=[],uploaded=[];
const decode=async i=>{
  decoded.push(i);
  if(i===2)throw new Error('test decode failure');
  return {i,close:()=>released.push(i)};
};
const items=Array.from({length:10},(_,i)=>[i,image=>uploaded.push(image.i)]);
const queue=uploadQueue(items,decode);
await turn();
assert.deepEqual(queue.pending(),{decoding:0,waiting:2,remaining:8});
assert.equal(decoded.length,2,'a paused renderer must stop the decoder');
queue();
await turn();
assert.deepEqual(decoded,[0,1,2,3],'a bad texture must release its slot');
assert.deepEqual(uploaded,[0]);
queue();
queue.cancel();
await turn();
assert.deepEqual(released.sort(),[3,4],'cancel frees queued and in-flight images');
assert.equal(queue(),0);
const canvas={width:512,height:512,getContext(){}};
const texture=uploadOnce({image:canvas});
assert.equal(canvas.width,512);
texture.onUpdate();
assert.equal(canvas.width+canvas.height,0);
assert.equal(texture.onUpdate,null);
console.log('Bounded decodes, cancellation, upload cleanup passed');

// Cross more roof tiles than fit, then return to the first block.
// Zeroes in the recycled tile must not inherit the previous building.
const city=Object.create(City.prototype);
city.bounds=[0,0,50000,500];
city.roofLimit=128;
city.buildings=Array.from({length:250},(_,i)=>{
  const x=i*128+i%5*10;
  return {h:i%75+1,rings:[[x,0,x+6,0,x+6,6,x,6]]};
});
for(const i of [...city.buildings.keys(),0,1,2]){
  const x=i*128+i%5*10;
  assert.equal(city.roof(x+2,1),i%75+1);
  assert.equal(city.roof(x+12,1),0);
  assert.ok(city.roofs.size<=128);
}
assert.equal(city.roofs.size,128);
console.log('Roof heights and 2 MiB tile limit passed');

const storage=new Map();
Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value),
  removeItem:key=>storage.delete(key)
}});
let now=1000;
const tab=new Map();
globalThis.sessionStorage={
  getItem:key=>tab.get(key),setItem:(key,value)=>tab.set(key,value),
  removeItem:key=>tab.delete(key)
};
const start=(navigation='navigate')=>new RideLog({navigation},()=>({frames:now}),()=>now);
let log=start();
log.state('active');
for(let i=0;i<2000;i++)log.tick(now+=100);
assert.equal(log.current.samples.length,20);
assert.equal(log.current.samples.at(-1).ms-log.current.samples[0].ms,95000);
assert.equal(start().interrupted,false,'separate visit');
const interrupted=start('reload');
assert.ok(interrupted.interrupted,'same active tab reloaded unexpectedly');
assert.equal(interrupted.previous.state,'unfinished');
assert.equal(interrupted.previous.lastState,'active');
interrupted.state('left');
const clean=start();
clean.stop('webglcontextlost');
clean.state('left');
clean.stop('load-error');
assert.equal(localReport().current.state,'webglcontextlost');
assert.equal(start().previous.state,'webglcontextlost');
clearReport();
assert.deepEqual(localReport(),{current:null,previous:null});
log=start();
log.state('active');
log.state('left');
assert.equal(start('reload').previous,null,'normal pagehide is not an incident');
assert.equal(start('reload').interrupted,false);
// iOS can reconstruct a killed tab as an ordinary navigation. Preserve
// the incident even if it ended during loading or just before pagehide.
const iphone=navigation=>new RideLog({iphone:true,navigation},()=>({frames:123}),()=>++now);
for(const phase of ['loading','active','background']){
  clearReport();
  const first=iphone('navigate');
  first.state(phase);
  const retry=iphone('navigate');
  assert.ok(retry.interrupted,'iPhone restore after '+phase);
  assert.equal(retry.previous.lastState,phase);
  tab.clear();
  assert.ok(!iphone('navigate').interrupted,'new tab');
  assert.ok(iphone('reload').interrupted,'lost session marker on reload');
  tab.set('casa.active.v1','another-tab');
  assert.ok(!iphone('reload').interrupted,'unrelated tab');
  first.state('left');
  assert.ok(!iphone('reload').interrupted,'normal pagehide');
}
const stale=iphone('navigate');
stale.state('active');
now+=31*60*1000;
assert.ok(!iphone('reload').interrupted,'expired record');
clearReport();
const details=faultInfo(new TypeError('private search'),'https://example.org/src/main.js?private=1',19);
assert.deepEqual(details,{name:'TypeError',module:'main.js',line:19});
Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw new Error('unavailable')}});
log=start();
log.stop('webglcontextlost');
assert.equal(log.report().persistent,false);
assert.equal(log.report().current.faults[0].kind,'webglcontextlost');
console.log('Bounded diagnostics, abrupt interruption, normal exit and blocked storage passed');
