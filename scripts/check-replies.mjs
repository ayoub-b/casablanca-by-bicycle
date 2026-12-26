import {strict as assert} from 'node:assert';
import {Conversations} from '../src/conversations.js';

// Simulate the short interval between the end of one take and the next.
// A greeting must still be able to interrupt the original pair.
for(const interruption of ['none','ringing','ended']){
  const pair=[{X:1,Z:0,here:true,served:true},{X:2,Z:0,here:true}];
  const conversation=new Conversations();
  conversation.scene={pair,people:pair,topic:'order',order:true,lines:[0,1],turn:0};
  const calls=[];
  const street={
    buffers:{neighbours:true},nextVoice:0,c:{currentTime:0},
    utter(name,start,len,person){
      this.nextVoice=this.c.currentTime+len+.12;
      this.voice={person};
      calls.push(person);
    }
  };
  const play={bubble(){},chat:0,h:{audio:{on:true,street},set:{lang:'en'},
    G:{bike:{x:0,z:0,yaw:0},life:{}}}};
  conversation.advance(play);
  assert.equal(calls[0],pair[0]);
  street.c.currentTime=conversation.next=street.nextVoice-.035;
  street.voice=null;
  if(interruption!=='none'){
    street.nextVoice+=.7;
    if(interruption==='ringing')street.voice={person:{}};
  }
  conversation.advance(play);
  if(interruption!=='none'){
    assert.equal(calls.length,1);
    street.voice=null;street.c.currentTime=street.nextVoice;
    conversation.advance(play);
  }
  assert.equal(calls[1],pair[1]);
}
console.log('Audio-clock reply after onended, active and completed interruptions passed');
