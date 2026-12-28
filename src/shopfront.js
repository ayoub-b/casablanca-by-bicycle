// One mesh per active address. Local +X is right when viewed from the
// street, +Z is out of the building. A shop occupies whole existing bays.
import * as T from '../vendor/three.module.js';

import {windowGoods} from './window-goods.js';

const bronze='#b58a54',cream='#ead9b9',ink='#251f20',wood='#633b29';
const sides=[-1,1];
const solid=0,sign=1,glass=2,bulb=3,cloth=4,ceramic=5,marble=6;
const glassUV=[.008,.994,.992,.206],nameUV=[.004,.196,.996,.004];
const white='#ffffff';

export function frontGeometry(shop){
  const {w,h,seed,kind,base}=shop;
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
  const {point:id,design:d}=shop;
  const {frame,feature,awning}=d;
  const hotel=kind==='hotel',film=[861,144,428].includes(id),blade=d.sign==='blade';
  const royal=id===43,marriott=id===40,bloom=id===248,organic=id===87,cantine=id===186;
  const portico=royal||id===191||id===267;
  const wall=id===197?'#ebebe4':royal?'#e4ceaf':marriott?'#1a1718':film?'#e7e1d8':id===267?'#b56031':
    id===191?'#d8bd9d':id===54?'#e7e4dc':id===41?'#e0daca':
    blade?'#d5c7b5':d.sign==='box'&&feature==='stone'?'#d9d4c9':base;
  const metal=royal||feature==='brass'||bloom?bronze:frame;
  const short=hotel&&d.sign!=='letters'||film;
  const lintel=h-(organic?1.07:short?.63:.84);
  const width=id===41?w*.49:royal?Math.min(5.1,w*.62):id===191?Math.min(3.35,w*.62):
    id===267?Math.min(4.3,w*.5):bloom?Math.min(6.6,w-.72):
    [184,146,871].includes(id)?Math.min(w*.68,5.1):w-(organic?.89:hotel?.92:.56);
  const jamb=(w-width)/2,entrySide=d.door||0;
  const doorW=Math.min(width*.46,portico?2.54:hotel?2.07:1.41);
  const entry=entrySide*(width/2-doorW/2-.09);
  const grid=organic||id===212||id===81||id===321;
  const thick=feature==='stone'&&hotel||id===285;
  const transom=lintel-(grid?.69:hotel?.55:.41);
  // Per-address side returns, threshold and outer skin. Depth above .6 m
  // is reserved for signs and canopies safely above pedestrians.
  const sidewalk=royal?'#e3dbcf':marriott?'#a29e94':'#95897c';
  const step=hotel?.18:.125;
  block(0,step*.5,.24,w,step,.48,sidewalk);
  block(0,step-.012,.345,w,.025,.32,royal?white:'#c5b7a4');
  if(hotel){
    for(let k=0;k<2;k++)
      block(entry,.052+k*.07,.447,doorW+1.6-k*.28,.076,.476-k*.16,sidewalk);
  }
  function slats(x,y,W,H,z,n,c){
    for(let k=0;k<n;k++)block(x,y-H/2+H*(k+.5)/n,z,W,H/n*.77,.054,c);
  }
  function column(x,y,z,r,H,c){
    const shade=['#958477','#c3b4a0',c,c,c,'#dbccc0','#b9ac9c','#968777'];
    for(let j=0;j<8;j++){
      const point=(k,h)=>[x-r*Math.cos(k*Math.PI/8),y+h,z+r*Math.sin(k*Math.PI/8)];
      quad(point(j,0),point(j+1,0),point(j+1,H),point(j,H),shade[j]);
    }
    block(x,y+.13,z,2*r+.06,.26,2*r+.06,c);
    block(x,y+H-.076,z,2*r+.052,.15,2*r+.052,c);
  }
  function shrub(x,y,z,W,H,green){
    // A trunk splits into individual, irregular lobes instead of a paper cutout.
    block(x,y+H*.41,z,.047,H*.82,.045,wood);
    for(let k=0;k<17;k++){
      const a=k*2.4+x,r=Math.sqrt(k/17),u=x+W*.41*r*Math.cos(a);
      const v=y+H*(.74+.32*r*Math.sin(a)),b=W*(.11+.081*Math.cos(k*11+seed)**2);
      const t=z+.14-.11*r;
      const col=green[(k+seed)%green.length];
      quad([x-.018,y+H*.33,z],[x+.018,y+H*.33,z],[u+.04,v,t],[u-.04,v,t],col);
      quad([u-b,v-.89*b,t],[u+b,v-.62*b,t+.036],[u+b*.65,v+b,t+.067],[u-b*.85,v+.77*b,t+.012],col);
      for(const s of sides){
        const X=u+s*b*.73;
        quad([X-.047,v,t+.069],[X+.05,v-.079,t+.066],[X+.117,v+.084,t+.075],[X,v+.111,t+.063],green[(k+seed+2)%green.length]);
      }
    }
  }
  function planter(x,y,z,W,H,clay,branches){
    block(x,y+H/2,z,W,H,.31,clay);
    block(x,y+H,z,W+.044,.055,.34,clay);
    panel(x,y+H*.28,z+.158,W,.014,'#453833');
    const choices=['#30492c','#456330','#6f853d','#708446','#52764a','#2e502f'];
    if(organic||cantine||id===184||id===108||id===365||id===146){
      for(let j=1;j<4;j++)panel(x,y+j*H/4,z+.161,W,.012,'#423127');
      if(id===108)for(const d of sides)block(x+d*W/2,y+H*.5,z+.155,.033,H,.026,ink);
      shrub(x,y+H,z+.049,W*.93,(id===108?.48:.76)+.55*Math.abs(Math.sin(seed+x*3.5)),choices);
      return;
    }
    for(let j=0;j<branches;j++){
      const rnd=k=>Math.abs(Math.sin(seed*6.37+j*49+k*13.4));
      const X=x+(j/(branches-1)-.5)*W*.89,Y=y+H-.02;
      const t=z+.11*rnd(2),r=.064+.091*rnd(4);
      const h=(.32+rnd(1)*.52)*(portico?1.5:1);
      const dx=(rnd(0)-.5)*.49;
      quad([X,Y,t],[X+dx*.42+r,Y+h*.5,t+.061],[X+dx,Y+h,t],[X+dx*.32-r,Y+.58*h,t+.04],choices[(seed+j)%6]);
    }
  }
  for(const s of sides){
    const x=s*(w+width)/4;
    block(x,lintel/2,.158,jamb,lintel,.27,wall);
    if(feature==='marble'||thick||feature==='stone'||id===184){
      const nx=Math.ceil(jamb/1.26),ny=Math.ceil(lintel/.82);
      for(let j=0;j<nx;j++)for(let k=0;k<ny;k++){
        const X=x+(j+.5-nx*.5)*jamb/nx,Y=(k+.5)*lintel/ny;
        panel(X,Y,.298,jamb/nx-.022,lintel/ny-.018,wall,marble);
        if(royal&&j>0&&k>0){
          const u=X-jamb/nx*.5,v=Y-lintel/ny*.5;
          quad([u-.048,v,.31],[u,v-.07,.31],[u+.048,v,.31],[u,v+.07,.31],bronze);
        }
      }
    }else if(feature==='fins'||feature==='slats'||id===146){
      const n=Math.max(2,Math.floor(jamb/.135));
      for(let j=0;j<n;j++)
        block(x+jamb*((j+.5)/n-.5),lintel/2,.324,.057,lintel,.075,frame);
    }
    block(x,.25,.187,jamb,.25,.32,royal?cream:frame);
    if(royal||[197,47,65,349,871,510,73].includes(id))
      column(s*(width/2+.065),step,.297,royal?.264:.19,lintel-step,royal?'#eedbc1':cream);
    else block(s*width/2,lintel/2,.149,bloom?.096:.074,lintel,.156,metal);
  }
  const dress=kind==='bakery'||kind==='cafe'||kind==='eat';
  const apron=dress&&(bloom||!d.level||[333,392,212,81].includes(id));
  for(const s of sides){
    const a=entry+s*doorW/2,b=s*width/2,W=Math.abs(b-a),x=(a+b)/2;
    if(W<.19)continue;
    const c=Math.max(1,Math.round((d.panes-1)*W/(width-doorW)));
    const plinth=apron?.57:film?.36:step+.08;
    block(x,(plinth+step)/2,.138,W,plinth-step,.172,film?'#373733':frame);
    block(x,plinth,.173,W,.039,.232,metal);
    if(bloom){
      for(let j=0;j<3;j++){
        const X=a+s*W*(j+.5)/3;
        panel(X,.35,.226,W/3-.055,.31,bronze);
        panel(X,.35,.232,W/3-.088,.279,frame,ceramic);
      }
    }
    for(let j=1;j<c;j++){
      const X=a+s*W*j/c;
      block(X,(plinth+lintel)/2,.148,thick?.185:.06,lintel-plinth,.15,thick?wall:frame);
      if(thick)panel(X,(plinth+lintel)/2,.228,.029,lintel-plinth,metal);
    }
    if(grid){
      const bars=Math.ceil(W/(organic?.54:.73));
      for(let j=1;j<bars;j++)panel(a+s*W*j/bars,(lintel+plinth)/2,.174,.034,lintel-plinth,frame);
      for(let j=1;j<5;j++)panel(x,plinth+(lintel-plinth)*j/5,.178,W,.038,frame);
    }else if(feature==='arch'&&!portico){
      fan(x,lintel-.66,.253,W*.48,.627,frame,.085);
    }
    if(id===146||id===871||id===223||id===365){
      const n=Math.ceil(W/.25);
      for(let j=0;j<n;j++)block(a+s*W*(j+.5)/n,lintel/2,.159,.044,lintel,.113,id===285?'#992f24':frame);
    }
    if(cantine){
      block(x,.534,.183,W,.819,.248,wall);
      block(x,.944,.211,W,.052,.28,frame);
      for(const k of sides){
        const X=x+k*(W*.5-.155);
        block(X,lintel*.5,.193,.31,lintel,.268,wall);
        block(X,1.66,.362,.112,.324,.09,'#f8cb7a',bulb);
        for(const y of [1.476,1.843])block(X,y,.379,.141,.04,.109,ink);
      }
      for(let k=-1;k<=1;k++)block(x+k*W*.22,(lintel+.94)/2,.129,.036,lintel-.94,.118,frame);
    }
    if(feature==='planters'||cantine||organic||id===108||id===184||marriott||id===365){
      const n=id===108?(s===-1?3:1):organic&&s<0?4:cantine?Math.max(1,Math.floor(W/1.32)):1;
      const planterW=Math.min(.91*W/n,organic||id===108?1.34:cantine?.92:.65);
      for(let j=0;j<n;j++)planter(a+s*W*((j+.5)/n),step,.376,planterW,.39,organic||id===108?'#a07447':id===184?'#553b29':'#64584a',16);
    }
    if(id===206||id===871){
      panel(x,(lintel+step)/2,.135,W,lintel-step,'#b19b7c');
      for(let j=0;j<W/.12-1;j++){
        const X=x-W*.5+.06+.12*j;
        panel(X,(lintel+step)/2,.14,.088,lintel-step,'#d7c4a4');
        panel(X+.03,(lintel+step)/2,.143,.029,lintel-step,'#e1d5bc');
      }
    }
    if(id===1039||id===304){
      const n=Math.floor(W/.17);
      if(id===1039)for(let k=0;k<n;k++)block(x-W/2+.102+k*.17,lintel/2,.27,.036,lintel,.091,bronze);
      else for(let j=0;j<20;j++)panel(x,lintel-.1-.091*j,.213,W,.073,'#6b5444');
    }
    if(id===254){
      for(const k of sides){
        const X=x+k*W*.5;
        quad([X,plinth,.12],[X-k*W*.026,plinth,.12],[X-k*W*.37,lintel,.12],[X,lintel,.12],id===254?'#a73625':cream);
      }
    }
  }
  // The door has a separate bronze shoe, a frame casting its own shadow,
  // and a second line of light on the cylindrical pulls.
  for(const s of sides){
    block(entry+s*doorW*.5,lintel/2,.156,.095,lintel,.193,frame);
    block(entry+s*.111,1.31,.236,.037,.58,.102,metal);
    panel(entry+s*.111,1.31,.288,.012,.56,cream);
  }
  block(entry,transom/2,.145,.041,transom,.119,frame);
  block(entry,step+.1,.147,doorW,.19,.132,frame);
  if(!bloom)block(0,transom,.129,width,.061,.118,frame);
  if(organic){
    const x=width*.092;
    block(x,lintel/2,.196,1.22,lintel,.23,base);
    for(let j=1;j<11;j++)panel(x,j*lintel/11,.313,1.215,.011,wood);
    block(x,1.43,.327,.245,.224,.19,cream);
    shrub(x,1.51,.37,.352,.234,['#315938','#5a8632','#769541']);
  }
  if(id===108){
    block(0,lintel-1.11,.217,width,.106,.157,frame);
    for(const s of sides)block(s*width*.254,lintel-.56,.193,.055,1.11,.111,frame);
  }
  if(id===365||id===949){
    const W=Math.min(2.64,width*.35);
    if(id===365)block(0,lintel*.5,.204,W*.65,lintel,.246,base);
    for(const s of sides){
      const X=s*(width*.252);
      const n=id===949&&s>0?3:1;
      for(let k=0;k<n;k++){
        const R=W/2+.087*k;
        for(const t of sides)block(X+R*t,lintel*.48,.176+k*.045,.072,lintel*.96,.147,frame);
        block(X,lintel-.28+.089*k,.175+k*.045,2*R,.071,.156,frame);
      }
    }
  }
  if(id===285){
    panel(-.166*w,lintel/2,.247,w*.668,lintel,wall);
    for(let k=0;k<4;k++){
      const W=(w*.63-.24)/4,X=-w/2+.12+(k+.5)*W;
      panel(X,lintel*.5,.253,W-.26,lintel,'#37555e');
      for(let j=-2;j<=2;j++)panel(X+j*(W-.27)/5,lintel*.5,.259,.026,lintel,frame);
      for(let j=0;j<4;j++)panel(X,lintel*(j+.5)/4,.26,W-.26,.03,frame);
      if(k<3)block(X+W/2,lintel*.5,.265,.295,lintel,.27,'#813838');
    }

  }
  if(id===191||id===267){
    panel(0,lintel/2,.169,doorW-.083,lintel,wood);
    for(let j=-6;j<=6;j++)panel(j*.17,lintel/2,.178,.009,lintel,ink);
    for(let j=-4;j<=4;j++)for(const y of [.53,.6,1.41,1.48,2.1])panel(.225*j,y,.19,.031,.031,bronze);
    if(id===191){
      fan(0,lintel-.94,.303,width/2,.926,cream,.19);
      block(0,1.48,.204,.186,.247,.067,bronze);
      panel(0,1.491,.242,.112,.14,ink);
      panel(0,2.025,.201,.484,.154,bronze);
      for(const s of sides){
        panel(s*(width+doorW)/4,lintel/2,.145,(width-doorW)/2,lintel,'#17202a',ceramic);
        const X=s*(width/2+.32);
        block(X,2.08,.38,.26,.427,.214,'#efbc69',bulb);
        for(const k of sides)block(X+k*.115,2.08,.497,.034,.45,.048,bronze);
        for(const y of [1.84,2.32])block(X,y,.38,.35,.064,.239,bronze);
      }
    }else{
      block(0,lintel-.12,.302,width,.226,.173,cream);
      for(const s of sides)panel(s*(width+doorW)/4,lintel/2,.197,(width-doorW)/2,lintel,'#aeb1a2',marble);
    }
    for(const s of sides){
      column(s*(width/2-.1),.18,.27,.12,lintel-1.11,cream);
      if(id===191)planter(s*(width/2+.43),.12,.362,.48,.59,id===191?'#215047':wood,20);
    }
  }
  // Cornice, side brackets and the fascia behind the nameplate.
  const fascia=h-lintel,center=h-fascia*.5;
  block(0,center,.161,w,fascia,.295,wall);
  block(0,h-.038,.2,w,.075,.41,wall);
  panel(0,h-.096,.314,w,.032,ink);
  if(id===267){
    for(const s of sides){
      const X=s*(w+width)/4;
      block(X,.59,.22,jamb,.81,.21,cream);
      block(X,1.57,.344,1.25,.693,.123,frame);
      panel(X,1.57,.415,1.18,.613,ink);
      panel(X,1.57,.42,.55,.49,cream);
      for(let k=0;k<6;k++){
        block(s*(width/2+.18),.211+k*.421,.279,.395,.393,.239,cream);
        panel(X+(k-2.5)*.49,2.25,.317,.14,.151,cream,ceramic);
      }
      for(let j=0;j<4;j++)shrub(s*(width/2+(j+.53)*jamb/4),j===0?2.84:2.26,.319,jamb*.32,1.55-.24*Math.sin(j),['#244928','#567836','#7e983a','#3e622c']);
    }
    panel(0,1.18,.186,doorW-.14,2.31,'#eee4c6');
    block(0,1.18,.197,.082,2.31,.04,frame);
  }
  if(feature==='slats'||id===184){
    const count=Math.ceil(fascia/.14);
    panel(0,center,.314,w,fascia,'#352219');
    slats(0,center,w,fascia,.345,count,id===184?'#ccc5b3':wall);
    for(let j=0;j<Math.ceil(w/1.87);j++)block(-w*.5+.12+j*1.87,center,.366,.063,fascia,.05,wall);
  }
  if(feature==='bricks'||feature==='stone'||royal){
    for(let j=1;j<w;j++)panel(j-w*.5,center,.311,.012,fascia-.09,frame);
  }
  if(bloom){
    for(const y of [lintel,h-.1])panel(0,y,.341,w,.023,bronze);
    for(const s of sides)for(const x of [width/2,w/2-.16])
      panel(x*s,h/2,.345,.024,h-.1,bronze);
  }
  function plaque(x,y,z,W,H,outline=frame){
    block(x,y,z-.045,W+.05,H+.044,.08,outline);
    panel(x,y,z,W,H,white,sign,nameUV);
  }
  function canopy(x,W,color,depth,slope=0){
    const steps=awning==='stripe'?2*Math.floor(W*1.12)+1:1;
    const y=lintel+.019;
    for(let j=0;j<steps;j++){
      const l=x-W/2+j*W/steps,r=l+W/steps,tint=j%2?cream:color;
      const a=[l,y-slope,depth],b=[r,y-slope,depth],c=[r,y,.226],e=[l,y,.226];
      quad(a,b,c,e,tint,cloth);quad(e,c,b,a,tint,cloth);
      panel((l+r)/2,y-slope-.084,depth,r-l,.168,tint,cloth);
    }
    block(x,y-slope-.165,depth,W,.028,.049,color);
    for(const s of sides){
      const X=x+s*W*.5;
      const a=[X,y-slope-.16,depth],b=[X,y-slope-.16,.23],c=[X,y,.23],e=[X,y-slope,depth];
      quad(a,b,c,e,color);quad(e,c,b,a,color);
    }
    if(!slope)for(let k=.43;k<W;k+=.85)
      panel(x-W/2+k,y-.09,depth+.005,.066,.037,'#ffdea2',bulb);
  }
  if(id===341||id===365||id===537||id===214){
    for(const k of [-2,-1,1,2]){
      const x=k*w*.195;
      block(x,h-.16,.508,.024,1.36,.026,bronze);
      const y=h+.458;
      const color=Math.abs(k)===1?'#bd1c2a':'#aa3032';
      quad([x-.31,y-.55,.74],[x,y-.38,.51],[x,y,.51],[x-.31,y-.12,.74],color,cloth);
      quad([x-.58,y-.52,.81],[x-.31,y-.55,.74],[x-.31,y-.12,.74],[x-.58,y-.09,.81],color,cloth);
    }
  }
  const cap=royal?'#282524':d.awningColor||base;
  if(marriott){
    // Blue glass gable between two black marble flanks.
    for(const s of sides){
      const x=s*2.15;
      const apex=[0,h+.64,1.63],edge=[x,lintel,1.63],end=[0,lintel,1.63];
      quad(apex,edge,end,end,cap);quad(apex,end,edge,edge,cap);
      for(let k=0;k<3;k++){
        const r=doorW*.89-k*.156;
        for(let j=0;j<8;j++){
          const p=(j,y)=>[s*r*Math.sin(j*Math.PI/16),y,.63*r*Math.cos(j*Math.PI/16)];
          const y=.085+k*.064;
          const A=p(j,y),B=p(j+1,y),C=p(j+1,y+.064),D=p(j,y+.064);
          if(s>0)quad(A,B,C,D,sidewalk);else quad(B,A,D,C,sidewalk);
          const center=[0,y+.064,0];
          if(s>0)quad(D,C,center,center,cream);else quad(C,D,center,center,cream);
        }
      }
      const a=[0,h+.64,1.66],b=[x,lintel,1.66],c=[x,lintel,.16],e=[0,h+.64,.16];
      quad(a,b,c,e,cap);quad(e,c,b,a,cap);
      for(let j=0;j<3;j++){
        const Y=h+.64-.152*j;
        const A=[0,Y,1.68],B=[x,lintel-.152*j,1.68],C=[x,lintel-.152*j-.153,1.68],D=[0,Y-.153,1.68];
        quad(A,B,C,D,j===1?'#253f62':cap);quad(D,C,B,A,j===1?'#253f62':cap);
      }
      const X=s*w*.333;
      block(X,1.62,.166,w*.32,3.04,.287,base);
      plaque(X,2.38,.354,Math.min(w*.256,1.74),.91);
    }
  }else if(blade){
    if(awning!=='none')canopy(0,w,cap,1.07,0);
    const tall=id===428?4.1:id===397?2.45:id===540?2.71:3.34;
    const x=(id===397||id===139||id===47?1:-1)*w*.29,Y=lintel+.04;
    const W=id===861?.76:.59;
    // Faces read vertically both along the pavement and across the road.
    for(const y of [Y+.29,Y+tall-.3]){
      block(x,y,.345,W+.13,.075,.691,frame);
      for(const s of sides)block(x+s*W*.55,y,.341,.029,.153,.56,frame);
    }
    function litFace(l,b,r,t){
      const start=uv.length;
      quad(l,b,r,t,white,sign);
      uv.splice(start,8,.004,.004,.004,.196,.996,.196,.996,.004);
    }
    const l=x-W/2,r=x+W/2,z=1.07;
    block(x,Y+tall/2,.62,W+.05,tall+.06,.84,base);
    litFace([l,Y,z],[r,Y,z],[r,Y+tall,z],[l,Y+tall,z]);
    for(const s of sides){
      const X=x+s*(W/2+.028),a=.29,b=.998;
      litFace([X,Y,s>0?b:a],[X,Y,s>0?a:b],[X,Y+tall,s>0?a:b],[X,Y+tall,s>0?b:a]);
    }
    if(id===540){
      fan(0,lintel-.79,.31,1.245,.782,cream);
      for(const s of sides)block(s*1.188,(lintel-.79)*.5,.269,.091,lintel-.79,.113,cream);
    }
    if(id===861){
      panel(0,lintel/2,.163,width,lintel,'#393636');
      block(0,lintel+.05,.567,w,.123,1.191,'#b0a7a0');
    }
    if(id===861)for(let j=-1;j<=1;j++){
      block(j*width*.247,1.55,.202,Math.min(1.92,width*.211),2.56,.127,frame);
      panel(j*width*.247,1.55,.274,Math.min(1.79,width*.207),2.44,white,glass,[.135+j*.291+.29,.747,.312+j*.291+.29,.338]);
    }
  }else if(royal){
    canopy(0,Math.min(width+1.23,w),cap,1.54);
    plaque(width*.5+jamb*.46,1.91,.37,.681,.918,'#25202a');
    for(const s of sides)for(let i=1;i<=3;i++)
      panel(s*(width*.5+jamb*.48),2.52+.19*i,.327,.023,.16,bronze);
  }else if(id===191){
    const rx=Math.min(w*.416,1.75),ry=1.03;
    const y=lintel-.48;
    for(let j=0;j<20;j++){
      const corner=(k,z)=>[rx*Math.cos(k*Math.PI/20),y+ry*Math.sin(k*Math.PI/20),z];
      const a=corner(j,1.45),b=corner(j+1,1.45),c=corner(j+1,.18),e=corner(j,.18);
      quad(a,b,c,e,cap);quad(e,c,b,a,cap);
      const u=t=>.5+.493*Math.cos(t*Math.PI/20);
      quad([b[0],y,1.46],[a[0],y,1.46],a,b,white,sign);
      uv.splice(uv.length-8,8,u(j+1),.196,u(j),.196,u(j),.196-.192*Math.sin(j*Math.PI/20),u(j+1),.196-.192*Math.sin((j+1)*Math.PI/20));
    }
    fan(0,y,1.478,rx,ry,cap);
  }else{
    const canopyName=d.sign==='canopy'&&awning!=='none';
    const sw=organic?w*.36:Math.min(w-.51,cantine?w*.36:bloom?3.36:
      Math.max(2.23,Math.min(d.text.length*.266+1.31,6.8)));
    const H=organic?.944:canopyName?.505:d.sub?.664:cantine?.41:.552;
    const x=cantine?-w*.297:id===41?w*.35:id===108?w*.27:id===54?-w*.34:id===285?w*.309:0;
    const y=id===144?lintel+.231:canopyName?lintel+.04:center-.025;
    const box=d.sign==='box'||organic;
    const W=id===41||id===54?1.4:id===285?w*.31:id===108?1.12:sw;
    const depth=id===144?1.62:hotel?1.39:1.02;
    if(awning!=='none'){
      const wide=cantine?doorW+.19:hotel?Math.min(w-.27,Math.max(sw+.2,width*.66)):width;
      const slope=awning==='flat'||canopyName?0:Math.min(.46,lintel-2.27);
      canopy(0,wide,cap,depth,slope);
    }
    if(id===108){
      const R=.51,cy=lintel-.582;
      block(x,lintel,.538,.026,.23,.033,frame);
      for(let j=0;j<24;j++){
        const point=k=>[x+R*Math.cos(k*Math.PI/12),cy+R*Math.sin(k*Math.PI/12),.55];
        quad([x,cy,.55],point(j),point(j+1),[x,cy,.55],'#ecbd32');
      }
      panel(x,cy,.552,.808,.349,white,sign,nameUV);
    }else if(box||canopyName)plaque(x,y,canopyName?depth+.06:.438,W,H,organic?'#b88555':frame);
    else panel(x,y,.398,W,H,white,sign,nameUV);
    if(id===285){
      block(w*.309,1.51,.251,w*.33,3,.337,'#ccad7c');
      for(const s of sides)block(w*.309+1.01*s,.995,.451,.19,1.99,.224,cream);
      panel(w*.309,.71,.433,1.8,1.421,ink);
    }
    if(id===144){
      panel(0,lintel*.5,.252,width,lintel,'#272e2e');
      for(let j=0;j<4;j++)block(0,lintel-.042-j*.055,1.34-j*.29,width,.072,.288,['#d8c9a8','#a69677','#7a6e57','#5d5648'][j]);
      for(const s of sides){
        block(s*(width/2-.068),lintel*.5,.801,.136,lintel,1.19,cream);
        const x=s*w*.258;
        for(let k=0;k<3;k++)
          fan(x+(k-1)*w*.159,lintel-.06,1.505,w*.0795,.087,cream,.079);
        for(let j=0;j<2;j++){
          const X=x+(j-.5)*w*.19;
          panel(X,1.72,.274,Math.min(1.51,w*.138),2.04,white,glass,[.135+j*.291,.747,.312+j*.291,.338]);
        }
        for(const z of [.57,1.06,1.39])block(x,lintel-.035,z,.146,.039,.127,'#ffeabd',bulb);
      }
      column(0,.15,.316,.172,lintel-.26,cream);
    }
    if(id===304){
      for(const s of sides){
        const X=s*(doorW/2+.24);
        block(X,1.87,.345,.2,.44,.155,'#ffdfa1',bulb);
        for(const y of [1.631,2.109])block(X,y,.355,.259,.041,.199,frame);
      }
    }
  }
  if(royal||id===184||id===871){
    const W=doorW*.91,C=royal?cream:id===871?'#822438':'#29282c';
    block(0,step+.011,.391,W,.021,.448,C);
    panel(0,step*.5,.618,W,step,C);
    for(const s of sides)block(s*(doorW*.5+.17),1.25,.198,.153,2.42,.144,metal);
  }
  if(apron)windowGoods(shop,{block,panel,quad,inner:width,entry,doorW,ceramic});
  panel(0,lintel/2,.081,width,lintel,white,glass,glassUV);
  panel(0,h/2,.046,w,h,wall);
  const g=new T.BufferGeometry();
  for(const [key,list,size] of [['position',pos,3],['uv',uv,2],['role',roles,1],['color',colors,3]])
    g.setAttribute(key,new T.Float32BufferAttribute(list,size));
  g.setIndex(ix);g.computeVertexNormals();
  return g;
}
