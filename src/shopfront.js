import {portal} from './civic-entries.js';
import {medinaPortal,diningTrim} from './casa-counters.js';
import {outsideFirst} from './front-depth.js';
import {novotel} from './hotel-lobbies.js';
import {southStudy} from './south-shops.js';
import {localStudy} from './local-shops.js';
import {buildElevation} from './elevations.js';
import {iloliStudy} from './iloli-study.js';
import {amoudStudy} from './amoud-study.js';
// One mesh per active address. Local +X is right when viewed from the
// street, +Z is out of the building. A shop occupies whole existing bays.
import * as T from '../vendor/three.module.js';

import {cafeStudy} from './cafe-studies.js';
import {hotelStudy} from './hotel-studies.js';
import {heritageStudy} from './heritage-studies.js';
import {windowGoods} from './window-goods.js';

const bronze='#b58a54',cream='#ead9b9',ink='#251f20',wood='#633b29';
const sides=[-1,1];
const solid=0,sign=1,glass=2,bulb=3,cloth=4,ceramic=5,marble=6;
const glassUV=[.008,.994,.992,.206],nameUV=[.004,.196,.996,.004];
const white='#ffffff';

export function frontGeometry(shop,detail=true){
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
  function fan(x,y,z,rx,ry,c,thickness=.053,segments=20){
    const arc=(a,k)=>[x+Math.cos(a)*(rx-k),y+Math.sin(a)*(ry-k),z];
    for(let i=0;i<segments;i++){
      const a=i*Math.PI/segments,b=(i+1)*Math.PI/segments;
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
  const cap=royal?'#282524':d.awningColor||base;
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
  const ctx={shop,detail,quad,panel,block,column,slats,fan,planter,shrub,plaque,canopy,
    wall,metal,width,step,lintel,doorW,entry,sign,glass,bulb,cloth,ceramic,
    marble,solid,nameUV,glassUV,ink,cream,white,wood,bronze,sides};
  if(id===41)novotel(ctx);
  else if(!portal(ctx)&&!southStudy(ctx)&&!localStudy(ctx)&&!iloliStudy(ctx)&&!amoudStudy(ctx)&&!cafeStudy(ctx)&&!hotelStudy(ctx)&&!heritageStudy(ctx))standardFront();

  function standardFront(){
    if(medinaPortal(ctx))return;
    block(0,step*.5,.24,w,step,.48,sidewalk);
    block(0,step-.012,.345,w,.025,.32,'#c5b7a4');
    if(hotel){
      for(let k=0;k<2;k++)
        block(entry,.052+k*.07,.447,doorW+1.6-k*.28,.076,.476-k*.16,sidewalk);
    }
    for(const s of sides){
      const x=s*(w+width)/4;
      block(x,lintel/2,.158,jamb,lintel,.27,wall);
      if(feature==='marble'||thick||feature==='stone'||id===184){
        const nx=Math.ceil(jamb/1.26),ny=Math.ceil(lintel/.82);
        for(let j=0;j<nx;j++)for(let k=0;k<ny;k++){
          const X=x+(j+.5-nx*.5)*jamb/nx,Y=(k+.5)*lintel/ny;
          panel(X,Y,.298,jamb/nx-.022,lintel/ny-.018,wall,marble);
        }
      }else if(feature==='fins'||feature==='slats'||id===146){
        const n=Math.max(2,Math.floor(jamb/.135));
        for(let j=0;j<n;j++)
          block(x+jamb*((j+.5)/n-.5),lintel/2,.324,.057,lintel,.075,frame);
      }
      block(x,.25,.187,jamb,.25,.32,frame);
      if([47,65,349,871,510,73].includes(id))
        column(s*(width/2+.065),step,.297,.19,lintel-step,cream);
      else block(s*width/2,lintel/2,.149,bloom?.096:.074,lintel,.156,metal);
    }
    const dress=kind==='bakery'||kind==='cafe'||kind==='eat';
    // Keep documented elevations intact. Other doors follow their trade:
    // timber joinery for traditional shops, narrow single-leaf metal doors
    // for counter service, glass with brass fittings for confectioners.
    const generic=!d.level&&!hotel&&!film&&!blade;
    const type=!generic?'original':d.program?'steel':
      feature==='arch'||/artisan|riad|orient|thé|tea|مكتبة/i.test(shop.name)?'timber':
      /snack|juice|keb|sushi|tako|pizz|burger|bocadillo/i.test(shop.name)?'single':
      kind==='bakery'||feature==='brass'||seed%4===0?'brass':
      seed%3===0?'timber':seed%3===1?'single':'steel';
    const timber=type==='timber',single=type==='single',brass=type==='brass';
    const casing=timber?'#734830':brass?'#ab875e':single?'#ada99c':frame;
    const apron=dress&&(bloom||!d.level||[392,212,81].includes(id));
    for(const s of sides){
      const a=entry+s*doorW/2,b=s*width/2,W=Math.abs(b-a),x=(a+b)/2;
      if(W<.19)continue;
      const c=Math.max(1,Math.round((d.panes-1)*W/(width-doorW)));
      const plinth=apron?.57:film?.36:step+.08;
      block(x,(plinth+step)/2,.138,W,plinth-step,.172,film?'#373733':frame);
      block(x,plinth,.173,W,.039,.232,metal);
      if(generic&&apron&&(timber||brass||feature==='tile')){
        const n=Math.max(1,Math.round(W/.97));
        for(let j=0;j<n;j++){
          const X=a+s*W*(j+.5)/n;
          panel(X,.342,.231,W/n-.052,.337,casing);
          panel(X,.342,.239,W/n-.097,.28,timber?wood:base,feature==='tile'?ceramic:solid);
        }
      }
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
        const bars=Math.ceil(W/(.73));
        for(let j=1;j<bars;j++)panel(a+s*W*j/bars,(lintel+plinth)/2,.174,.034,lintel-plinth,frame);
        for(let j=1;j<5;j++)panel(x,plinth+(lintel-plinth)*j/5,.178,W,.038,frame);
      }else if(feature==='arch'&&!portico){
        fan(x,lintel-.66,.253,W*.48,.627,frame,.085);
      }
      if(id===146||id===871||id===223||id===365){
        const n=Math.ceil(W/.25);
        for(let j=0;j<n;j++)block(a+s*W*(j+.5)/n,lintel/2,.159,.044,lintel,.113,frame);
      }
      if(feature==='planters'&&id!==88&&id!==203||id===184||id===365)
        planter(x,step,.376,Math.min(.91*W,.65),.39,id===184?'#553b29':'#64584a',16);
      if(id===206||id===871){
        panel(x,(lintel+step)/2,.135,W,lintel-step,'#b19b7c');
        for(let j=0;j<W/.12-1;j++){
          const X=x-W*.5+.06+.12*j;
          panel(X,(lintel+step)/2,.14,.088,lintel-step,'#d7c4a4');
          panel(X+.03,(lintel+step)/2,.143,.029,lintel-step,'#e1d5bc');
        }
      }
      if(id===1039){
        const n=Math.floor(W/.17);
        for(let k=0;k<n;k++)block(x-W/2+.102+k*.17,lintel/2,.27,.036,lintel,.091,bronze);
      }
      if(id===254){
        for(const k of sides){
          const X=x+k*W*.5;
          quad([X,plinth,.12],[X-k*W*.026,plinth,.12],[X-k*W*.37,lintel,.12],[X,lintel,.12],id===254?'#a73625':cream);
        }
      }
    }
    if(generic){
      const midpoint=(transom+step)*.5;
      const split=single?entry-(entrySide||1)*doorW*.199:entry;
      const shoe=timber?.57:single?.18:brass?.33:.12;
      for(const s of sides){
        const x=entry+s*doorW*.5;
        block(x,(step+lintel)*.5,.205,timber?.166:.103,lintel-step,.279,casing);
        panel(x+.023*s,(step+lintel)*.5,.349,.023,lintel-step,brass?cream:ink);
        const W=Math.abs(split-x),u=(x+split)*.5;
        panel(u,step+shoe*.5,.221,W,shoe,casing);
        if(timber||brass){
          panel(u,step+shoe*.5,.226,W-.126,shoe-.086,timber?bronze:frame);
          panel(u,step+shoe*.5,.23,W-.174,shoe-.142,timber?wood:base);
        }
        if(single&&s!==(entrySide||1))continue;
        const handle=split+s*(single?.145:.114),h=brass?.96:timber?.34:single?.42:.68;
        block(handle,1.22,.265,.042,h,.166,timber||brass?bronze:ink);
        panel(handle,1.22,.352,.014,h-.028,cream);
      }
      block(split,midpoint,.186,timber?.114:.064,transom-step,.158,casing);
      block(entry,transom,.19,doorW,.117,.263,casing);
      if(timber){
        fan(entry,transom+.036,.246,doorW*.46,lintel-transom-.054,bronze,.048);
        for(let j=-2;j<=2;j++){
          const a=j*.48,x=entry+.59*Math.sin(a),y=transom+.053+.292*Math.cos(a);
          quad([entry-.013,transom,.24],[entry+.013,transom,.24],[x+.013,y,.24],[x-.013,y,.24],bronze);
        }
      }else if(single){
        for(let j=0;j<4;j++)panel(entry,transom+.11+j*.074,.235,doorW-.091,.042,frame);
      }else{
        panel(entry,transom+.045,.33,doorW,.017,cream);
        panel(entry,1.04,.138,doorW,.037,casing);
      }
      if(timber||brass||entrySide){
        const mat=timber?'#833321':brass?'#492621':'#353432';
        block(entry,step+.009,.345,doorW-.072,.017,.427,mat);
        if(detail)for(let j=0;j<3;j++)panel(entry,.083+j*.014,.512,doorW-.105,.007,mat);
      }
      if(single&&awning==='none'&&entrySide){
        const awningW=doorW+.41,depth=.846;
        canopy(entry,awningW,seed%2?'#8f3727':base,depth,.187);
        for(const s of sides)panel(entry+s*(awningW*.5-.129),lintel-.253,depth+.005,.068,.168,cream);
      }
      if(!single&&!timber)block(0,transom,.129,width,.061,.118,frame);
      else if(timber&&detail){
        for(const s of sides){
          const a=entry+s*doorW/2,b=s*width/2,W=Math.abs(b-a);
          if(W<.35)continue;
          panel((a+b)*.5,transom,.194,W,.071,casing);
          const n=Math.ceil(W/.36);
          for(let j=1;j<n;j++)panel(a+s*W*j/n,(lintel+transom)*.5,.19,.039,lintel-transom,casing);
        }
      }
    }else{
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
    // Cornice, side brackets and the fascia behind the nameplate.
    const fascia=h-lintel,center=h-fascia*.5;
    block(0,center,.161,w,fascia,.295,wall);
    block(0,h-.038,.2,w,.075,.41,wall);
    panel(0,h-.096,.314,w,.032,ink);
    if(feature==='slats'||id===184){
      const count=Math.ceil(fascia/.14);
      panel(0,center,.314,w,fascia,'#352219');
      slats(0,center,w,fascia,.345,count,id===184?'#ccc5b3':wall);
      for(let j=0;j<Math.ceil(w/1.87);j++)block(-w*.5+.12+j*1.87,center,.366,.063,fascia,.05,wall);
    }
    if(feature==='bricks'||feature==='stone'){
      for(let j=1;j<w;j++)panel(j-w*.5,center,.311,.012,fascia-.09,frame);
    }
    if(bloom){
      for(const y of [lintel,h-.1])panel(0,y,.341,w,.023,bronze);
      for(const s of sides)for(const x of [width/2,w/2-.16])
        panel(x*s,h/2,.345,.024,h-.1,bronze);
    }
    if(id===365||id===537||id===214){
      for(const k of [-2,-1,1,2]){
        const x=k*w*.195;
        block(x,h-.16,.508,.024,1.36,.026,bronze);
        const y=h+.458;
        const color=Math.abs(k)===1?'#bd1c2a':'#aa3032';
        quad([x-.31,y-.55,.74],[x,y-.38,.51],[x,y,.51],[x-.31,y-.12,.74],color,cloth);
        quad([x-.58,y-.52,.81],[x-.31,y-.55,.74],[x-.31,y-.12,.74],[x-.58,y-.09,.81],color,cloth);
      }
    }
    if(blade){
      if(awning!=='none')canopy(0,w,cap,1.07,0);
      const tall=id===428?4.1:id===397?2.45:id===540?2.71:3.34;
      const x=id===169?w*.433:(id===397||id===139||id===47?1:-1)*w*.29,Y=lintel+.04;
      const W=.59;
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
    }else{
      const canopyName=d.sign==='canopy'&&awning!=='none';
      const sw=Math.min(w-.51,bloom?3.36:
        Math.max(2.23,Math.min(d.text.length*.266+1.31,6.8)));
      const H=canopyName?.505:d.sub?.664:.552;
      const x=id===41?w*.35:0;
      const y=canopyName?lintel+.04:center-.025;
      const box=d.sign==='box';
      const W=id===41?1.4:sw;
      const depth=hotel?1.39:1.02;
      if(awning!=='none'){
        const wide=hotel?Math.min(w-.27,Math.max(sw+.2,width*.66)):width;
        const slope=awning==='flat'||canopyName?0:Math.min(.46,lintel-2.27);
        canopy(0,wide,cap,depth,slope);
      }
      if(box||canopyName)plaque(x,y,canopyName?depth+.06:.438,W,H,frame);
      else panel(x,y,.398,W,H,white,sign,nameUV);
    }
    if(id===184||id===871){
      const W=doorW*.91,C=id===871?'#822438':'#29282c';
      block(0,step+.011,.391,W,.021,.448,C);
      panel(0,step*.5,.618,W,step,C);
      for(const s of sides)block(s*(doorW*.5+.17),1.25,.198,.153,2.42,.144,metal);
    }
    diningTrim(ctx);
    if(apron)windowGoods(shop,{block,panel,quad,inner:width,entry,doorW,ceramic});
    panel(0,lintel/2,.081,width,lintel,white,glass,glassUV);
    panel(0,h/2,.046,w,h,wall);
  }
  const ground=ix.length;
  if(shop.upper&&!buildElevation(shop,detail,{block,panel,quad}))throw Error('Missing elevation '+shop.point);
  const g=new T.BufferGeometry();
  g.userData.groundIndices=ground;
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('role',new T.Float32BufferAttribute(roles,1));
  // Keep the atlas and linear colours precise even on thin gold letters
  // and dark shop fittings. WebGL decodes normalized integers on fetch.
  function unorm16(list,size){
    const data=new Uint16Array(list.length);
    for(let i=0;i<list.length;i++){
      const v=list[i];
      if(!(v>=0&&v<=1))throw Error('Invalid shop attribute at '+shop.point);
      data[i]=Math.round(v*65535);
    }
    return new T.BufferAttribute(data,size,true);
  }
  g.setAttribute('uv',unorm16(uv,2));
  g.setAttribute('color',unorm16(colors,3));
  g.setIndex(new T.BufferAttribute(outsideFirst(pos,ix,ground),1));g.computeVertexNormals();
  // Accumulate face normals at full precision before the final packing.
  const normal=g.attributes.normal.array,packed=new Int8Array(normal.length);
  for(let i=0;i<normal.length;i++)packed[i]=Math.round(normal[i]*127);
  g.setAttribute('normal',new T.BufferAttribute(packed,3,true));
  return g;
}
