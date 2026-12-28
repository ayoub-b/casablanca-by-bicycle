import assert from 'node:assert/strict';
import {Encounters,respond} from '../src/encounters.js';
import {replies} from '../src/replies.js';
import {relevance} from '../src/local-talk.js';

const first={face:3,f:true},other={face:3,f:true};
assert.equal(respond(first,'greet',1,0),'hello');
assert.equal(respond(first,'greet',5,0),'again');
assert.equal(respond(first,'greet',9,0),undefined);
assert.equal(respond(first,'greet',30,0),'back');
assert.equal(respond(first,'brush',33,4),'touch');
assert.equal(respond(first,'greet',55,0),'wary');
assert.equal(respond(other,'greet',55,0),'hello');
assert.equal(respond(first,'yield',65,0),'ease');
assert.equal(respond(first,'greet',85,0),'back');
assert.equal(respond(first,'greet',2000,0),'hello');
assert.equal(respond(other,'fall',120,0),'help');
assert.equal(respond(other,'greet',170,7),'rush');
assert.equal(respond(other,'scare',180,5),'warn');
assert.equal(respond(other,'yield',500,0),'thanks');
assert.ok(relevance('regular',{returnedAt:23},{now:24,bike:{vehicle:'bicycle'}})>0);
assert.equal(relevance('regular',{returnedAt:23},{now:24,bike:{vehicle:'motorbike'}}),null);
assert.equal(Object.keys(replies).length,39);

// Server replies after a pedestrian has moved, a wall intervenes, sound
// is muted, or the simulation reuses a pedestrian object.
for(const mode of ['normal','moved','wall','recycled','mute','late','superseded']) {
  const calls=[],clock={currentTime:0};
  let held=0;
  const s={c:clock,exchange:async()=>({duration:1}),retain(){held++;return ()=>held--},
    utter(name){calls.push(name)}};
  const e=new Encounters(),q={X:0,Z:-3,f:true,face:3};
  const audio={street:s,on:true},bike={x:0,z:0,yaw:0,v:1};
  const play={chat:0,h:{audio,set:{lang:'fr'},G:{bike,life:{},city:{roof:()=>mode==='wall'?5:0}}},bubble(){}};
  e.offer(play,{k:'greet',person:q});
  if(mode==='superseded')e.offer(play,{k:'brush',person:q});
  await e.pending.ready;
  assert.equal(held,1);
  if(mode==='moved')bike.x=20;
  if(mode==='recycled')q.encounter=null;
  if(mode==='mute')audio.on=false;
  clock.currentTime=mode==='late'?3:.5;
  const result=e.update(play);
  assert.equal(result,mode==='normal'?'3-hello':mode==='superseded'?'3-touch':undefined);
  assert.equal(calls.length,result?1:0);
  assert.equal(held,0);
}
console.log('Personal memory, cooldowns, priority, cancellation and release passed');
