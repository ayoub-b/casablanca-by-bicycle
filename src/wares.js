import {counterCards,hangingSigns} from './counter-cards.js';
import {Color} from '../vendor/three.module.js';
import { Shape, Scatter, paint } from './kit.js';
import { trades, isTrading } from './commerce.js';

// Each counter is built just once. The stock is a separate instanced mesh
// so a whole trade can pack up when its shutters come down.
const wood = '#8d552f', gold = '#c99e52', dark = '#3a3028', cream = '#fff0cc';
const inks = ['#1a5857','#993932','#edb955','#3c5180','#eadac2','#552d49'];
function stock(type) {
  const s = new Shape();
  // Four individually removable items, numbered in sale order.
  function item(index,draw) {
    const start=s.m.length;
    draw();
    if(index>=1 && index<=4)s.m.fill(index,start);
  }
  const box = (w,h,d,x,y,z,color,angle=0) => s.box(w,h,d,{at:[x,y,z],color,rot:[angle,0,0]});
  const cylinder = (r,h,x,y,z,color) => s.cyl(r,r,h,8,{at:[x,y,z],color});
  if (type===0) {
    // Coloured glass and mineral water bottles, crates of oranges.
    for(let i=0;i<7;i++) {
      const x=-.77+i*.122, c=i%2?'#477e67':'#5e939d';
      cylinder(.052,.24,x,1.01,-.79,c);
      cylinder(.026,.092,x,1.17,-.79,c);
      cylinder(.054,.078,x,1.02,-.79,i%2?cream:'#b84129');
      cylinder(.03,.022,x,1.226,-.79,gold);
    }
    for(let i=0;i<16;i++) item(i+1,()=>s.ball(.091,{at:[.145+i%4*.18,1.01+.045*(i%2),-.78+Math.floor(i/4)*.154],
      color:i%2?'#ec8b20':'#d86612'},6));
    box(.87,.15,.035,.43,.98,-.9,wood);
  } else if(type===1) {
    for(let j=0;j<4;j++) for(let i=0;i<3+j%2;i++) {
      const x=-.63+j*.42, y=.93+.079*i;
      item(i===2+j%2?j+1:0,()=>{
        s.cyl(.187,.2,.08,12,{at:[x,y,-.61],color:i%2?'#ce8139':'#efb661'});
        box(.163,.006,.02,x,y+.04,-.61,'#93501f');
      });
    }
    for(let i=0;i<5;i++) box(.25,.035,.19,-.65+i*.31,.926,-.824,'#e1ac55',-.19);
  } else if(type===2) {
    for(let i=0;i<9;i++){
      const x=-.77+i*.19, h=Math.abs(x)<.31?.22:.64+.15*(i%3);
      const start=s.m.length;
      cylinder(.092,h,x,.9+h/2,-.48,inks[i%6]);
      cylinder(.095,.035,x,.98,-.48,gold);
      cylinder(.05,.024,x,.91+h,-.48,cream);
      if(i%2)s.m.fill((i+1)/2,start);
      box(.185,.5,.06,x,.7,-.925,inks[(i+2)%6]);
      box(.186,.036,.065,x,.52,-.93,gold);
    }
  } else if(type===3) {
    box(1.59,.63,.08,0,1.2,-.41,dark);
    for(let i=0;i<12;i++) {
      const x=-.66+i%6*.26, y=1.04+Math.floor(i/6)*.27;
      const start=s.m.length;
      box(.139,.225,.043,x,y,-.47,inks[(i+Math.floor(i/6))%6]);
      box(.044,.045,.02,x+.036,y+.074,-.5,dark);
      box(.072,.027,.02,x,y-.044,-.5,cream);
      if(i>0 && i<5)s.m.fill(i,start);
    }
  } else if(type===4) {
    for(let j=0;j<2;j++) {
      const z=-.85+j*.18, y=1.02+j*.27;
      box(1.68,.22,.075,0,y,z+.03,wood);
      for(let i=0;i<5;i++) {
        const x=-.64+i*.32;
        const start=s.m.length;
        box(.3,.39,.044,x,y+.08,z,cream,.19);
        box(.257,.06,.02,x,y+.22,z-.011,inks[(i+j)%6],.19);
        box(.16,.132,.02,x+.04,y+.099,z-.044,inks[(i+j+3)%6],.19);
        if(!j && i<4)s.m.fill(i+1,start);
      }
    }
  } else {
    // Ribbed brass kettle, glasses, a tray and a small stack of saucers.
    cylinder(.29,.023,-.4,.916,-.64,gold);
    s.ball(.156,{at:[-.4,1.077,-.64],color:'#ced2c3'},9);
    cylinder(.105,.029,-.4,1.226,-.64,gold);
    cylinder(.03,.058,-.4,1.269,-.64,dark);
    s.tube([[-.29,1.04,-.64],[-.184,1.075,-.64],[-.133,1.2,-.64]],.024,{color:gold},6);
    s.torus(.106,.02,{at:[-.56,1.08,-.64],color:dark},5,10);
    for(let i=0;i<4;i++) {
      cylinder(.048,.15,-.039+i*.128,.982,-.76,'#b87735');
      cylinder(.049,.024,-.039+i*.128,1.045,-.76,cream);
      cylinder(.14,.02,.61,.931+i*.028,-.6,cream);
    }
  }
  // Crimped brass clips and a dark timber frame over the counter.
  const side=type===5?.73:-.72;
  box(.037,1.04,.034,side,1.391,-.818,wood);
  box(.473,.583,.04,side,1.55,-.862,dark);
  for(const d of [-1,1]){
    box(.038,.041,.046,side+d*.155,1.816,-.907,gold);
    box(.023,.583,.055,side+d*.224,1.55,-.89,wood);
  }
  return s.build();
}

export function displays(scene, stores,night,raised) {
  const mat = paint(), board = new Shape();
  board.box(1.78,.74,.57,{at:[0,.48,-.6],color:'#dddddd',tint:1})
    .box(1.86,.075,.64,{at:[0,.856,-.6],color:'#c08c57'});
  for(const x of [-.8,.8]) board.box(.08,.84,.59,{at:[x,.44,-.61],color:dark});
  for(let i=0;i<4;i++) board.box(1.69,.13,.033,{at:[0,.23+i*.16,-.898],color:'#ffffff',tint:1});
  const opts={max:46,cap:36,shadow:true,step:5};
  const items = stores.filter(q=>q.display);
  // Keep the low-poly counter under the seller as far as the crowd renders.
  const palette=['#33765e','#b56d39','#782d40','#2f455e','#4e3729','#195753'].map(c=>new Color(c));
  const fronts=items.map(q=>({...q,color:palette[q.type]}));
  const counters = new Scatter(scene,fronts,board.build(),mat,{...opts,max:130,cap:128,cast:28});
  counters.floorRange = 101;
  // The packed colour channel is free on untinted merchandise. Editing
  // a single byte updates the display on its next local scatter refresh.
  const goods=paint({move:`
    if (aMove>0. && aMove<=floor(instanceColor.r*4.+.5))
      transformed=vec3(0.,.46,-.6);`});
  const wares=trades.map((t,i)=>{
    const rows=items.filter(q=>q.type===i);
    if(i===5)return new Scatter(scene,rows,stock(i),mat,opts);
    const keyed=new Map(rows.map(q=>[Math.round(Math.fround(q.x))*8192+Math.round(Math.fround(q.z)),q]));
    const tagged=rows.map(q=>({...q,color:{r:0,g:0,b:0}}));
    const s=new Scatter(scene,tagged,stock(i),goods,{...opts,shadow:false});
    s.mesh.receiveShadow=true;
    const pack=s.packs.get(0);
    for(let n=0;n<pack.n;n++){
      const q=keyed.get(Math.round(pack.data[7*n])*8192+Math.round(pack.data[7*n+2]));
      q.sold=0;
      q.changeStock=count=>{
        q.sold=count;
        pack.tint[n*3]=Math.round(255*Math.sqrt(count/4));
        s.last=null;
      };
    }
    s.clear=()=>{ for(const q of rows)if(q.sold)q.changeStock(0); };
    return s;
  });
  return {list:[counters,...wares,counterCards(scene,items,night,raised),hangingSigns(scene,stores,night,raised)], hours(h,flags,raised) {
    for (let i=0;i<wares.length;i++) {
      const open = isTrading(trades[i],h);
      const [start,end]=trades[i].hours;
      raised[i]=Math.max(0,Math.min(1,1+Math.min(h-start,end-h)*8));
      if(flags[i] && !open)wares[i].clear?.();
      flags[i] = +open;
      wares[i].hidden = !open;
      wares[i].mesh.visible = open && wares[i].mesh.count>0;
    }
  }};
}
