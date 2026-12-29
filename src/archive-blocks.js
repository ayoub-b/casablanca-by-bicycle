import {shopTrim} from './shop-trim.js';
// Neighbouring Carte.ma street views, interpreted against existing
// OSM / Microsoft footprints. Estimated heights unless levels are tagged.
// The first two coordinates identify the building at decimetre resolution.
// The final list addresses individual wall starts, in rendering order.
// Neither a frontage nor a gate here creates a new route or destination.
export const archiveRows=[
  [32967,51924,123,'3003900r',16.7,.601,.799,'#ebdaca',2,[33893,51228]],
  [62675,-22540,228,'3000660l',9.55,-.422,-.907,'#e6e2d5',2,[61966,-22210]],
  [34939,-8745,234,'3000755r',7.4,.269,.963,'#eee4ce',2,[34939,-8745]],
  [47901,-5233,207,'3000886l',8.55,.161,.987,'#eee8d8',2,[47909,-5183]],
  [47312,-5113,71,'3000886l',7.65,.165,.986,'#e9dfc5',2,[47560,-5126,47312,-5113]],
  [99732,-28686,247,'3001230r',7.25,.594,.805,'#dfd0b6',2,[99732,-28686]],
  [119247,-21466,129,'3000364l',12.15,-.474,-.881,'#dfa28b',2,[119247,-21466,119520,-21714]],
  [44205,-11971,0,'3000728l',12.5,-.445,-.895,'#e9d8b8',4,[43650,-12725]],
  [49952,58934,255,'3003320r',10.3,.5,.866,'#f1e2ca',2,[50177,59038,50042,59014,50015,59079]],
  [40963,-11316,90,'3000736l',12.9,-.432,-.902,'#e7e2d9',4,[40571,-11128,40971,-11244]],
  [87131,30679,16,'3003120l',16.7,-.626,-.779,'#e4d7b6',2,[86917,30851]],
  [86688,31044,106,'3003120l',7.4,-.631,-.776,'#e4ddcb',2,[86688,31044]],
  [37168,-9515,180,'3000747l',8.2,-.374,-.927,'#e8ded3',2,[37168,-9515]],
  [-31684,28880,168,'2001051l',20.2,.591,.806,'#ebe2d3',2,[-31432,28878]],
  [9114,36630,60,'000872r',8.45,-.105,-.995,'#e7d2ab',2,[9114,36630,9264,36595]],
  [-40085,65284,5,'2002036r',9.8,-.81,-.59,'#eee9df',4,[-40510,65217,-40373,64474]],
  [72878,-9668,99,'3001555l',8.8,-.84,-.543,'#cc8165',4,[72123,-9562]],
  [86187,23286,154,'3003044r',13.5,-.041,.999,'#eee6db',2,[86450,23406]],
  [106912,-32682,128,'3000458r',10.3,-.47,.883,'#e3cebb',4,[106661,-31447]]
];
const glass='#747d7d',stone='#b2a08c',ivory='#f1ebe2',ink='#4d4644',blue='#356486';
export function archiveWall([seed,ref,,,,base,,walls],x,z,L,H,{panel,cap,strip,panes,bays,tools,dx,dz,t}){
  let wall=-1;
  for(let i=0;i<walls.length;i+=2)
    if(Math.round(x*10)===walls[i]&&Math.round(z*10)===walls[i+1])wall=i/2;
  if(wall<0)return false;
  const ribbon=(p,q,y,tint=base)=>cap(p,q,y,.14,.28,tint);
  const blade=(u,v,y,col)=>cap(u+.12,v-.12,y,.17,.71,col);
  ribbon(0,L,H-.2);
  if(ref==='3000660l'){
    // Zenata. Raised showroom glazing above a pale plinth. The dark
    // corner spine returns vertically into a deeper canopy at the door.
    const a=L*.105,c=L*.255;
    strip(0,a,base,[.54,H-.65,'#536168',15]);
    strip(a,c,base,[0,3.8,'#50575b',15],[4.12,5.08,ink],[5.35,7.3,glass,15]);
    blade(a,c,4,ivory);
    bays(c,L,9,(u,v,i)=>{
      strip(u,u+.51,ivory);
      strip(u+.51,v,base,[0,.64,stone],[.84,1.53,'#79766c'],[1.53,7.23,i%3?'#829396':'#718485',15]);
    });
    cap(c,L,1.45,.17,.45);
    cap(a,L,7.55,.56,.81);
    ribbon(0,L,H-.66,stone);
  }else if(ref==='3000747l'){
    // Ben Aicha. A projecting central stair and a pair of tall doors,
    // a dentilled attic and two distinct depths of balcony.
    const a=L*.342,c=L*.615;
    const wing=(u,v,count)=>bays(u,v,count,(p,q,i)=>{
      const edge=(q-p)*.28;
      strip(p,p+edge,base,[0,.71,stone]);
      strip(p+edge,q-edge,base,[.87,3.51,'#77635b',15],[4.95,7.14,ink,15]);
      strip(q-edge,q,base,[0,.71,stone]);
      cap(p+edge-.19,q-edge+.19,3.55,.18,.22);
      if(!i)cap(p,q,4.32,.42,.55);
    });
    wing(0,a,3);wing(c,L,3);
    bays(a,c,3,(u,v,i)=>{
      strip(u,u+.66,ivory);
      strip(u+.66,v-.58,base,[0,3.35,i===0?'#874638':'#6d4e42',4],[4.52,7.39,ink,15]);
      strip(v-.58,v,ivory);
    });
    cap(a,c,3.99,.53,.85);
    cap(a-.3,c+.3,H-.89,.43,.65);
    ribbon(0,L,H-.63);
    bays(0,L,31,(u,v)=>cap(u,u+.32,H-.4,.19,.16,ivory));
  }else if(ref==='2001051l'){
    // Yacoub El Mansour, six levels per OSM. The brown centre is
    // interrupted by paired windows between two stacks of balconies.
    const a=L*.305,c=L*.733,maroon='#393239';
    if(tools.fine)shopTrim('mansour',tools,x,z,dx,dz,seed/256,a,c,L);
    const wing=(p,q)=>bays(p,q,2,(u,v,i)=>{
      const outer=(p===0)!==!!i;
      strip(u,u+.43,base);
      strip(u+.43,v,base,[0,3.46,ink,outer?13:15],...panes(5,outer?4.05:4.71,3.18,outer?2.45:1.55));
      if(outer)for(let j=0;j<5;j++)cap(u,v,4.02+j*3.18,.56,.79,ivory);
    });
    wing(0,a);wing(c,L);
    bays(a,c,2,(p,q)=>{
      strip(p,p+.78,maroon);
      strip(p+.78,q-.78,maroon,[0,3.3,ink,15],...panes(5,4.78,3.18,1.5,'#8e9498'));
      strip(q-.78,q,maroon);
    });
    cap(0,L,3.49,.28,.69,stone);
  }else if(ref==='000872r'){
    // Frames 000871–73. The awning only belongs to the first wall.
    if(wall){
      bays(0,L,3,(u,v)=>{
        strip(u,u+.81,ivory);
        strip(u+.81,v,ivory,[0,2.67,'#a6998a',13],[4.67,6.71,glass,15]);
      });
      ribbon(0,L,3.57,ivory);
    }else{
      const sand='#dbbb86',cream='#eee2c3',slate='#343441';
      const slats=Array.from({length:7},(_,i)=>[4.27+i*.66,4.87+i*.66,slate]);
      const l=.76,r=4.31,top=2.76;
      strip(0,l,cream,[0,3.44,sand,10]);
      // Keep the doorway open to the room below the awning. The staggered
      // blockwork and the metal shutter are specific to frames 872 and 873.
      panel(l,r,top,3.44,sand,10);panel(l,r,3.44,5.24,cream);
      panel(l,r,5.24,6.53,'#d7cdb5',13);panel(l,r,6.53,H,cream);
      strip(r,5.84,cream,[0,3.44,sand,10]);
      strip(5.84,8.07,cream,[0,2.65,'#85858a'],[2.65,3.44,sand,10],...slats);
      strip(8.07,9.42,cream,[0,3.44,sand,10],...slats);
      strip(9.42,L-2.28,cream,[0,3.44,sand,10]);
      strip(L-2.28,L,cream,[0,2.83,'#d4c8ad',13],[2.83,3.44,sand,10]);
      cap(.28,5.11,3.82,1.04,.21,'#8e2341');
      cap(0,L,3.53,.17,.56,'#917759');
      ribbon(5.84,9.42,H-.39,slate);
      if(!tools.fine){
        // Estimated interior, inside the existing solid. Tables stay on
        // the café side of the threshold. No street furniture on the walk.
        const pt=(u,d)=>[x+dx*u-dz*d,z+dz*u+dx*d];
        const face=(u,d,v,e,y,Y,col)=>
          tools.wall(t,...pt(u,d),...pt(v,e),y,Y,Y+.5,seed/256,8,tools.colour(col));
        const lid=(u,v,d,e,y,col,up=1)=>
          tools.lid(t,[pt(u,d),pt(v,d),pt(v,e),pt(u,e)],y,tools.colour(col),seed/256,up);
        const deep=3.45;
        lid(l,r,0,deep,.067,'#977766');
        lid(l,r,0,deep,top,'#3e2f30',-1);
        for(const [u,start,end] of [[l,0,deep],[r,deep,0]]){
          face(u,start,u,end,0,1.19,'#593735');
          face(u,start,u,end,1.19,top,'#947761');
        }
        face(l,deep,r,deep,0,top,'#342831');
        face(l,.03,r,.03,0,.125,'#674f47');
        face(l,.04,r,.04,2.39,top,'#2d2531');
        face(l,.02,r,.02,2.52,2.59,'#ae9788');
        face(r-1.42,2.25,r,2.25,0,.98,'#754a36');
        face(r-1.42,2.67,r-1.42,2.25,0,.98,'#4e352f');
        lid(r-1.42,r,2.25,2.67,.98,'#d1af8f');
        for(const u of [l+.44,r-.44]){
          face(u-.045,.61,u+.045,.61,.067,.75,'#403335');
          face(u-.36,.23,u+.36,.23,.74,.82,'#a78160');
          lid(u-.36,u+.36,.23,.95,.82,'#d2b88e');
          face(u-.265,1.07,u+.265,1.07,.59,1.02,'#744132');
          for(const j of [-.21,.21])face(u+j-.03,1.07,u+j+.03,1.07,.067,.59,'#af9f8c');
        }
      }
      if(tools.fine)shopTrim('modibo',tools,x,z,dx,dz,seed/256,.28,5.11,L);
    }
  }else if(ref==='3000364l'){
    // The salmon school wings use continuous paired panes and a
    // regular rhythm of projecting buttresses, never a line of shops.
    bays(0,L,wall?3:6,(u,v,i)=>{
      strip(u,u+.61,i===1?'#bd806e':base);
      strip(u+.61,v-.36,base,...panes(3,1.36,3.91,1.91,'#5c6872'));
      strip(v-.36,v,base);
    });
    for(const y of [3.47,7.38,11.29])ribbon(0,L,y,'#b67c69');
  }else if(ref==='3000728l'){
    // Two rows of industrial lights above the red-brown dado.
    bays(0,L,23,(u,v,i)=>{
      strip(u,u+.96,base,[0,1.82,'#a17861']);
      strip(u+.96,v,base,[0,1.82,'#a17861'],[2.89,5.87,glass,15],[8.46,10.97,i%4?glass:'#939b94',15]);
    });
    cap(0,L,7.26,.37,.31,'#af875e');
  }else if(ref==='3000886l'){
    // Low workshops on two adjoining mapped footprints.
    const ochre='#d2ae76';
    bays(0,L,Math.max(2,Math.round(L/5.6)),(u,v,i)=>{
      strip(u,u+.37,ivory);
      strip(u+.37,v,base,[0,.87,stone],[2.13,3.63,i===1?ink:glass,15],[4.72,H-.23,ochre]);
      if(i%2===0)cap(u+.32,v,3.76,.18,.31);
    });
    ribbon(0,L,4.68,ivory);
  }else if(ref==='3001230r'){
    // Blue and white corrugated clerestory over a blockwork wall.
    const gate=L*.726;
    bays(0,gate,5,(u,v,i)=>{
      strip(u,u+.25,ivory,[0,.7,blue]);
      strip(u+.25,v,base,[0,.7,blue],[.7,4.81,'#b49976',10],[5.1,H-.17,i%2?ivory:blue]);
    });
    strip(gate,L,base,[0,4.14,blue,4],[4.14,4.98,ink,15],[5.1,H-.17,blue]);
    cap(0,L,4.97,.21,.33);
    bays(0,L,16,(u,v)=>cap(u,u+.31,H-.32,.13,.26,blue));
  }else if(ref==='3001555l'){
    const a=L*.24,c=L*.65;
    strip(0,a,ivory,[0,3.47,'#586781',4],[3.47,5.51,stone]);
    bays(a,c,4,(u,v,i)=>{
      strip(u,u+.48);
      strip(u+.48,v,base,[0,2.67,'#b5a893',10],[3.62,5.23,i===0?'#546475':glass,15]);
    });
    strip(c,L,ivory,[0,.9,stone],[4,5.78,glass,15]);
    cap(a,c,5.35,.24,.64);
    ribbon(0,L,2.71,ivory);
  }else if(ref==='3000736l'){
    const count=Math.max(2,Math.round(L/5.6));
    bays(0,L,count,(u,v)=>{
      strip(u,u+.52);
      strip(u+.52,v,base,...panes(3,1.08,3.73,2.53));
    });
    for(const y of [3.74,7.47,11.2])ribbon(0,L,y);
  }else if(ref==='2002036r'){
    // Pale rounded-head openings, individually stepped in the existing
    // opaque batch. The side wings retain their much smaller square lights.
    bays(0,L,wall?4:13,(u,v,i)=>{
      const w=(v-u)*.27,a=u+w,c=v-w;
      strip(u,a);strip(c,v);
      if(!wall&&i<8)strip(a,c,base,[1.34,2.59,glass,15],[5.61,6.65,glass,15]);
      else{
        panel(a,c,0,1.12,base);
        panel(a,c,1.12,3.05,glass,15);
        panel(a,c,3.05,5.25,base);
        panel(a,c,5.25,7.52,ink,15);
        bays(a,c,9,(p,q,k)=>{
          const y=7.52+1.07*Math.sqrt(1-((k-4)/4.5)**2);
          panel(p,q,7.52,y,ink);
          panel(p,q,y,H,base);
        });
      }
    });
    ribbon(0,L,4.18,stone);
  }else if(ref==='3000458r'){
    bays(0,L,5,(u,v,i)=>{
      strip(u,u+.69,'#c87a68');
      strip(u+.69,v,i%2?ivory:base,[0,1.01,'#ab735b'],[1.64,4.69,ink,15],[6.02,8.48,glass,15]);
    });
    ribbon(0,L,5.26);
  }else if(ref==='3003120l'){
    if(seed===106){
      strip(0,L,base,[0,.77,stone],[2.53,3.91,glass,15]);
      ribbon(0,L,4.13);
    }else{
      bays(0,L,6,(u,v,i)=>{
        strip(u,u+.72,i%3?'#cfbd9d':ivory);
        strip(u+.72,v,base,...panes(5,1.31,3.18,1.54));
      });
    }
  }else{
    // Mixed rows: workshop shutters, slim balconies and deep overhangs.
    const long=ref==='3003900r',tyres=ref==='3003044r',villa=ref==='3000755r';
    const n=long?23:tyres?5:Math.max(2,Math.round(L/4.7));
    const levels=long?4:tyres?3:villa?1:2;
    bays(0,L,n,(u,v,i)=>{
      const frame=long?'#b45d4c':tyres?'#d9b795':'#dec1a2',a=u+.46,c=v-.36;
      const trim=long?(i%4===0?'#426a53':i%4===2?blue:'#7b5b4b'):tyres?blue:stone;
      strip(u,a,base,[0,.72,stone]);strip(c,v,base);
      strip(a,c,base,[0,2.82,trim,i%3?13:12],[2.82,3.36,trim],
        ...panes(levels,4.22,3.2,1.86,i%3?glass:ink));
      if(i%3===0)for(let j=0;j<levels;j++)cap(u,v,3.85+j*3.2,.49,.5,frame);
      if(!long||i%4!==0)blade(u,v,2.62,trim);
    });
    cap(0,L,3.43,.25,.3,tyres?ivory:'#bc7861');
  }
  return true;
}
