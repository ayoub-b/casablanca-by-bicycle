// One mesh per active address. Local +X is right when viewed from the
// street, +Z is out of the building. A shop occupies whole existing bays.
import * as T from '../vendor/three.module.js';

import {windowGoods} from './window-goods.js';

const bronze='#b58a54',cream='#ead9b9',ink='#251f20',wood='#633b29';
const sides=[-1,1];
const solid=0,sign=1,glass=2,bulb=3,cloth=4,ceramic=5;
const glassUV=[.008,.994,.992,.206],nameUV=[.004,.196,.996,.004];
const white='#ffffff';

export function frontGeometry(shop){
  const {w,h,seed,district,kind,base,trim}=shop;
  const pos=[],uv=[],colors=[],roles=[],ix=[];
  const palette=new Map();
  function quad(a,b,c,d,color,role=solid,rect=[0,0,1,1]){
    let rgb=palette.get(color);
    if(!rgb){rgb=new T.Color(color).toArray();palette.set(color,rgb)}
    const i=pos.length/3,[l,y,r,t]=rect;
    pos.push(...a,...b,...c,...d);
    uv.push(l,y,r,y,r,t,l,t);
    for(let k=0;k<4;k++){colors.push(...rgb);roles.push(role)}
    ix.push(i,i+1,i+2,i,i+2,i+3);
  }
  function panel(x,y,z,W,H,C,role,rect){
    const l=x-W/2,r=x+W/2,b=y-H/2,t=y+H/2;
    quad([l,b,z],[r,b,z],[r,t,z],[l,t,z],C,role,rect);
  }
  // Returns end against the wall. No hidden rear faces.
  function block(x,y,z,W,H,D,C,role=solid){
    const l=x-W/2,r=x+W/2,b=y-H/2,t=y+H/2,f=z+D/2,p=z-D/2;
    panel(x,y,f,W,H,C,role);
    quad([r,b,f],[r,b,p],[r,t,p],[r,t,f],C,role);
    quad([l,b,p],[l,b,f],[l,t,f],[l,t,p],C,role);
    quad([l,t,f],[r,t,f],[r,t,p],[l,t,p],C,role);
    quad([l,b,p],[r,b,p],[r,b,f],[l,b,f],C,role);
  }
  // Elliptical segment over a door or transom, with varying thickness.
  function fan(x,y,z,rx,ry,c,thickness=.053){
    const arc=(a,k)=>[x+Math.cos(a)*(rx-k),y+Math.sin(a)*(ry-k),z];
    for(let i=0;i<20;i++){
      const a=i*Math.PI/20,b=(i+1)*Math.PI/20;
      quad(arc(a,0),arc(b,0),arc(b,thickness),arc(a,thickness),c);
    }
  }
  const vintage=[0,2,7,9].includes(district);
  const cinema=/cin[eé]|theatre/i.test(shop.name);
  const grand=kind==='hotel'||cinema;
  const organic=/organic kitchen/i.test(shop.name);
  const browse=/browse coffee/i.test(shop.name);
  const frame=grand?bronze:vintage?wood:base;
  const edge=grand?.43:.23+seed%3*.052;
  const full=w-2*edge,inner=full>9.2?7.4:full,lintel=h-(grand?1.14:.96);
  const pattern=district===2||district===5||district===9;
  const stone=grand?'#dbc9ae':seed%3===0?'#c3ab8b':cream;

  block(0,.082,.27,w,.16,.55,'#8e8279');
  block(0,.155,.31,w-.06,.04,.62,'#d7c5aa');
  const doorW=Math.min(grand?2.16:1.55,inner*.34);
  const entry=grand||seed%3===0?0:(inner/2-doorW/2-.17)*(seed%2?1:-1);
  // Panelling and stone aprons leave a gap at the threshold.
  for(const d of sides){
    const l=entry+d*doorW/2,r=inner*d/2,W=Math.abs(r-l),x=(l+r)/2;
    if(W>.28){
      block(x,.35,.148,W,.41,.19,frame);
      panel(x,.36,.25,W-.08,.285,pattern?base:wood,pattern?ceramic:solid);
      block(x,.57,.204,W,.058,.24,bronze);
      const n=Math.max(1,Math.round(W/(grand?1.38:1.95)));
      for(let j=1;j<n;j++)
        block(l+d*W*j/n,(lintel+.56)/2,.136,.061,lintel-.56,.1,frame);
    }
    // A wide frontage gets hinged shutters, sidelights and fluted jambs.
    // Keep merchandise and doors at pedestrian scale regardless of lot width.
    if(full>inner){
      const wing=(full-inner)/2,count=Math.ceil(wing/1.94),span=wing/count;
      block(d*inner/2,lintel/2,.198,.13,lintel,.28,frame);
      for(let i=0;i<count;i++){
        const sx=d*(inner/2+span*(i+.5)),dark=grand?ink:vintage?'#41271e':'#152b2d';
        block(sx,lintel/2,.095,span-.04,lintel,.11,dark);
        block(sx,.44,.177,span-.072,.51,.21,frame);
        panel(sx,.45,.289,span-.21,.33,base,pattern?ceramic:solid);
        block(sx,.709,.17,span,.058,.32,bronze);
        for(const k of sides){
          block(sx+k*(span/2-.085),lintel/2+.24,.204,.059,lintel-.62,.134,frame);
          panel(sx+k*(span/2-.14),lintel/2+.24,.24,.017,lintel-.84,bronze);
        }
        const top=lintel-.58;
        fan(sx,top,.229,span*.5-.14,.39,bronze,.031);
        if(grand||pattern){
          for(let j=-2;j<=2;j++){
            const xo=j*(span-.41)/5;
            block(sx+xo,(top+.81)/2,.183,.034,top-.81,.061,bronze);
          }
          panel(sx,(top+.79)/2,.244,span-.38,.48,base,ceramic);
        }else{
          for(let j=0;j<12;j++){
            const y=.86+j*(top-.86)/12;
            panel(sx,y,.176,span-.355,.042,frame);
          }
        }
        if(organic&&d<0){
          // A cut brass orange branch across the left shutter.
          const stem=1.04;
          block(sx,stem+.64,.238,.023,1.28,.022,trim);
          for(let j=0;j<7;j++){
            const t=j%2?1:-1,a=stem+j*.16,r=sx+t*.43;
            const bottom=[sx,a,.248],top=[r,a+.34,.258];
            const u=[sx+t*.10,a+.24,.273],v=[sx+t*.31,a+.103,.265];
            const leaf=j%2?'#9aa954':'#669258';
            if(t===1)quad(bottom,v,top,u,leaf);
            else quad(bottom,u,top,v,leaf);
          }
          for(const j of [-1,0,1])block(sx+j*.156,2.4-.09*Math.abs(j),.269,.127,.144,.083,'#ea9a2c');
        }else if(i===0){
          const y=top-.23;
          block(sx,y,.31,.215,.48,.186,'#edc789',bulb);
          for(const k of sides){
            block(sx,y+k*.24,.31,.284,.064,.23,ink);
            block(sx+k*.078,y,.415,.017,.48,.039,bronze);
          }
        }
      }
    }
    const u=d*(w-edge)/2;
    block(u,lintel/2,.195,edge,lintel,.35,stone);
    block(u,.41,.24,edge+.042,.51,.46,frame);
    block(u,.69,.24,edge+.045,.069,.48,bronze);
    block(u,lintel-.1,.247,edge+.06,.195,.46,frame);
    block(u,lintel-.25,.23,edge+.032,.076,.455,bronze);
    if(grand||district===4||district===1){
      for(const k of [-1,0,1])block(u+k*edge*.265,lintel/2+.24,.388,.031,lintel-1.11,.044,frame);
    }else{
      panel(u,lintel/2+.2,.375,edge*.61,lintel-1.18,base,ceramic);
    }
    block(entry+d*doorW/2,lintel/2,.177,.104,lintel,.173,frame);
    block(entry+d*.126,1.31,.254,.036,.644,.079,bronze);
    for(const y of [1,1.61])block(entry+d*.126,y,.2,.04,.042,.134,bronze);
  }
  const transom=lintel-.45;
  block(entry,transom/2,.14,.044,transom,.1,frame);
  block(0,transom,.149,inner,.084,.144,frame);
  block(entry,.27,.15,doorW,.204,.137,frame);
  if(grand||vintage){
    fan(entry,transom,.25,doorW/2,.43,bronze);
    for(const d of sides){
      const x=entry+d*doorW/2;
      if(Math.abs(x)<inner/2-.61){
        block(x,1.98,.33,.23,.36,.16,'#ffe7ba',bulb);
        for(const y of [1.79,2.18])block(x,y,.328,.295,.06,.244,ink);
        for(const k of sides)block(x+k*.088,1.98,.416,.022,.37,.025,bronze);
      }
    }
  }
  // Shallow cornice and fascia, inset lettering sized to the name.
  block(0,(h+lintel)/2,.182,w,h-lintel,.34,base);
  const sh=grand?.84:.72,sw=Math.min(full-.08,grand?5.51:4.83,Math.max(3.37,shop.name.length*.159+1.59));
  for(const d of sides){
    const len=(w-sw)/2-.32;
    if(len>.18){
      const x=d*(sw/2+.12+len/2);
      for(const k of sides)panel(x,(h+lintel)/2+k*.19,.361,len,.018,bronze);
      const a=Math.min(.138,len*.25),y=(h+lintel)/2;
      if(browse){
        panel(x,y-.05,.373,.31,.14,trim);
        panel(x,y-.14,.374,.47,.02,trim);
        fan(x+.16,y-.075,.376,.10,.118,trim,.024);
        for(const k of [-1,0,1])panel(x+k*.065,y+.092,.373,.015,.083,trim);
      }else if(!grand)quad([x-a,y,.363],[x,y-a,.363],[x+a,y,.363],[x,y+a,.363],trim);
    }
    block(d*(sw/2+.024),(h+lintel)/2-.024,.383,.048,sh,.08,bronze);
    block(0,(h+lintel)/2-.024+d*sh/2,.384,sw+.092,.036,.082,bronze);
  }
  block(0,h-.063,.28,w,.124,.57,stone);
  block(0,h-.147,.253,w,.039,.505,bronze);
  block(0,lintel+.04,.249,w,.08,.51,bronze);
  panel(0,(h+lintel)/2-.024,.37,sw,sh,white,sign,nameUV);
  if(kind==='hotel'){
    // Brass stanchions and a carpet draped over the edge of the stone stair.
    const rug=doorW*.89,red='#992536';
    block(0,.183,.37,rug,.016,.54,red);
    panel(0,.096,.639,rug,.173,red);
    block(0,.019,.78,rug,.01,.32,red);
    for(const d of sides){
      const x=d*(doorW/2+.24),u=d*(rug/2-.052);
      block(u,.193,.37,.025,.006,.54,trim);
      panel(u,.096,.642,.025,.173,trim);
      block(u,.025,.78,.025,.006,.32,trim);
      block(x,.23,.46,.23,.10,.23,ink);
      block(x,.31,.46,.176,.09,.176,bronze);
      block(x,.74,.46,.062,.82,.062,bronze);
      block(x,1.09,.46,.136,.045,.136,ink);
      block(x,1.19,.46,.125,.146,.125,trim);
      // Slender outer portals either side of the lobby glass.
      block(d*doorW/2,lintel/2,.287,.16,lintel,.22,bronze);
      block(d*doorW/2,lintel/2,.401,.064,lintel,.03,ink);
    }
    block(0,transom,.292,doorW+.16,.17,.22,bronze);
    block(0,transom-.08,.404,doorW+.18,.042,.034,trim,bulb);
  }
  if(grand){
    const depth=cinema?1.32:1.68,W=Math.min(w-.35,cinema?w:5.74);
    block(0,lintel-.094,depth*.5,W,.2,depth,base);
    for(const y of [lintel-.19,lintel-.07])block(0,y,depth,W,.04,.078,bronze);
    const count=Math.floor(W/(cinema?.235:.58));
    for(let j=0;j<count;j++){
      const x=W*((j+.5)/count-.5);
      block(x,lintel-.126,depth+.019,.061,.063,.071,'#ffe4a8',bulb);
    }
    for(const d of sides){
      const x=d*(w/2-.94);
      for(let j=0;j<3;j++)block(x+j*d*.126,h-.55,.386,.044,.33+.17*j,.058,bronze);
    }
  }else if(kind==='cafe'||kind==='eat'||kind==='bakery'){
    const depth=.78+(seed%5)*.084,drop=Math.min(lintel-2.27,.41),y=lintel+.055;
    const steps=2*Math.ceil(inner*.97)+1;
    for(let j=0;j<steps;j++){
      const l=-inner/2+inner*j/steps,r=l+inner/steps;
      const tint=j%2&&vintage?trim:base;
      quad([l,y-drop,depth],[r,y-drop,depth],[r,y,.23],[l,y,.23],tint,cloth);
      quad([l,y,.23],[r,y,.23],[r,y-drop,depth],[l,y-drop,depth],tint,cloth);
      panel((l+r)/2,y-drop-.084,depth,r-l,.168,tint,cloth);
      if(!vintage&&j%2)panel(l,y-drop-.083,depth+.003,.024,.166,trim);
    }
    for(const d of sides){
      const x=d*inner/2;
      const a=[x,y-drop,depth],b=[x,y-drop,.23],c=[x,y,.23];
      quad(a,b,c,c,base,cloth);quad(c,b,a,a,base,cloth);
      block(x,y-drop-.041,(depth+.23)/2,.035,.038,depth-.23,bronze);
    }
    block(0,y-drop-.164,depth,inner,.032,.03,trim);
  }
  windowGoods(shop,{block,panel,quad,inner,entry,doorW,ceramic});
  // Write the broadest, rearmost layers last for early depth rejection.
  panel(0,lintel/2,.081,inner,lintel,white,glass,glassUV);
  panel(0,h/2,.048,w,h,base);
  const g=new T.BufferGeometry();
  for(const [key,list,size] of [['position',pos,3],['uv',uv,2],['role',roles,1],['color',colors,3]])
    g.setAttribute(key,new T.Float32BufferAttribute(list,size));
  g.setIndex(ix);g.computeVertexNormals();
  return g;
}
