import assert from 'node:assert/strict';
import { Rhythm } from '../src/rhythm.js';
import { Conversations } from '../src/conversations.js';
import { Soundscape } from '../src/soundscape.js';

const originalRandom=Math.random;
for(const seed of [147,238,361]) {
  let state=seed;
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  Math.random=random;
  const rhythm=new Rhythm(random);
  const last={}, counts={}, rests={sparrow:26,gull:32,cricket:37};
  const cafe=new Conversations(), topics=new Map();
  const clock={currentTime:0};
  const pairs=[false,true].map((f,i)=>Object.assign([0,1].map(n=>({X:2+i+n,Z:-2,f,sits:true,here:true})),{distance:3+i}));
  const street={buffers:{neighbours:true,friends:true},nextVoice:0,c:clock,utter(){
    this.nextVoice=clock.currentTime+.4;
    const scene=cafe.scene;
    if(scene.turn) return;
    assert.ok(!(topics.get(scene.topic)>clock.currentTime-1200));
    topics.set(scene.topic,clock.currentTime);
  }};
  const play={chat:0,bubble(){},h:{audio:{on:true,street},set:{lang:'fr'},G:{
    sky:{hour:16},life:{pairs},bike:{x:0,z:0,yaw:0}
  }}};
  let next=0,minGap=Infinity;
  for(let t=0;t<3600;t+=.25) {
    clock.currentTime=t;
    play.chat-=.25;
    cafe.update(play);
    if(t<next)continue;
    const night=t>2400?1:0, sea=t>=1200 && t<2400?.85:0;
    const {wait,name}=rhythm.next(t,{v:0,rider:{},night,green:.4},.2,sea,1-night,true,t<street.nextVoice);
    next=t+wait;
    if(!name)continue;
    if(name==='gull')assert.ok(sea);
    if(name==='cricket')assert.ok(night);
    const gap=t-(last[name]??-Infinity);
    assert.ok(gap>=rests[name]);
    last[name]=t;
    minGap=Math.min(minGap,gap);
    counts[name]=(counts[name]||0)+1;
  }
  assert.ok(topics.size>=2 && counts.sparrow && counts.gull && counts.cricket);
  for(const size of [2,3,4]) {
    const takes=Array.from({length:120},()=>rhythm.take('bank'+size,size));
    for(let i=0;i<takes.length;i+=size) assert.equal(new Set(takes.slice(i,i+size)).size,size);
    assert.ok(takes.every((n,i)=>!i || takes[i-1]!==n));
  }
  console.log({seed,counts,minGap,topics:[...topics.keys()]});
}
Math.random=originalRandom;
const street=new Soundscape({c:{currentTime:1},on:true});
street.buffers.voices=true;
const heard=[];
street.utter=(...args)=>heard.push(args);
for(const t of [1,2,41,92]) {
  street.c.currentTime=t;
  street.speak('بالاك!',{f:true},0,.1);
}
assert.equal(heard.length,2);
