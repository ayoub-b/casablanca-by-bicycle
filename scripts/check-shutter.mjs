import {aimState,makeShutter} from '../src/shutter.js';
import assert from 'node:assert/strict';
const where={append(node){this.btn=node;node.isConnected=true}};
globalThis.document={getElementById:name=>name==='where'?where:null,createElement:tag=>({
  tag,style:{},setAttribute(name,val){this[name]=val},remove(){this.isConnected=false;delete where.btn}
})};
const g=new Proxy({},{get:(_,key)=>()=>{}});
const deg=Math.PI/180;
let tests=0;
for(const lang of ['fr','en','ar']){
 const bike={x:0,z:0,v:0,yaw:0},head={bike,lang,yaw:0,up:0};
 let active=true,calls=0,saved=0;
 const ctrl=makeShutter(()=>{calls++;return active?head:null},()=>{saved++;return 5});
 const shot={x:0,z:0,yaw:0};
 for(let a=-180;a<180;a+=10){
   shot.yaw=deg*a;
   for(let diff=-180;diff<=180;diff+=5){
     head.yaw=deg*(a+diff);
     if(Math.abs(diff)===25||Math.abs(diff)===180)continue;
     const state=aimState(shot,bike,head);
     assert.equal(state,Math.abs(diff)<25?4:diff<0?1:0);
     tests++;
   }
 }
 for(const v of [-10,-.4,.4,10]){
   bike.v=v;ctrl.draw(g,bike,1,shot);assert.equal(calls,0);assert.ok(!where.btn)
 }
 bike.v=0;head.yaw=0;shot.yaw=-Math.PI/2;
 ctrl.draw(g,bike,1,shot);assert.equal(where.btn['aria-disabled'],'true');
 assert.ok(!ctrl.trigger());assert.equal(saved,0);
 head.yaw=shot.yaw;head.up=.6;ctrl.draw(g,bike,1,shot);
 assert.ok(!ctrl.trigger());assert.equal(saved,0);
 head.up=0;ctrl.draw(g,bike,1,shot);
 assert.equal(where.btn['aria-disabled'],'false');
 active=false;assert.ok(!ctrl.trigger());assert.equal(saved,0);
 active=true;bike.v=.8;assert.ok(!ctrl.trigger());bike.v=0;
 bike.x=20.1;assert.ok(!ctrl.trigger());bike.x=0;
 assert.ok(where.btn.onclick());assert.equal(saved,1);assert.ok(!ctrl.trigger());assert.equal(saved,1);
 ctrl.hide();assert.ok(!where.btn);assert.ok(!ctrl.trigger());
}
console.log({tests,langs:['fr','en','ar'],saved:'one only',stale:'ignored',moving:'hidden',input:'X and button'});
