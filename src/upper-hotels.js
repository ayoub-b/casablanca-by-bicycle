import {returns,standard} from './hotel-returns.js';
// The map determines the wall, datum and roofline. Widths below are projected
// onto that real frontage. The register in facades/sources.json distinguishes
// full elevations from references that show only the entrance or a corner.
// For those partial views the unseen floors continue the visible module.
export const hotelIds=[
  37,40,41,43,47,52,54,55,60,65,66,73,85,117,139,146,152,197,206,214,
  223,243,277,295,321,334,341,349,365,375,397,403,472,510,515,536,537,540,
  779,871,945,949,1039,1085
];

const chalk='#eee9dd',milk='#f7f6f1',stone='#cec4ad',bronze='#9b7550',
  black='#252629',grey='#655f58',ink='#302723',blue='#446070',jade='#57716f';
const sides=[-1,1];
const limit=(v,a,b)=>Math.max(a,Math.min(v,b));
const count=(v,n=1,m=18)=>limit(Math.round(v),n,m);
const paneTints=[blue,'#344959','#64747a','#415660','#607888','#394752'];

// Paint a glazed vertical loggia without text textures or an additional draw.
// The Prince de Paris sign sits forward of the stained corner strip.
function hotelLetters({panel,block},x,y,z,W,H){
  const pitch=H/5.6,sw=Math.min(.09,W*.12);
  block(x,y,z-.084,W,H,.14,milk);
  panel(x-W*.46,y,z,sw*.58,H,bronze);
  for(const d of sides)panel(x+d*.491*W,y,z+.004,.018,H,'#f3c894',3);
  const a=.27*W,b=.34*pitch;
  const strokes=[
    [[-a,0,sw,b*2],[a,0,sw,b*2],[0,0,a*2,sw]],
    [[-a,0,sw,b*2],[a,0,sw,b*2],[0,b,a*2,sw],[0,-b,a*2,sw]],
    [[0,b,2*a,sw],[0,0,sw,2*b]],
    [[-a,0,sw,b*2],[0,b,a*2,sw],[0,0,1.8*a,sw],[0,-b,2*a,sw]],
    [[-a,0,sw,b*2],[0,-b,2*a,sw]]
  ];
  for(const [k,letter] of strokes.entries())
    for(const [u,v,w,h] of letter)panel(x+u,y+pitch*(2-k)+v,z,w,h,black);
}

// A compact rooftop wordmark at architectural scale. Keep the letter
// strokes in the geometry so the hotel does not fetch another texture.
function marriottSign({quad,panel,w,H,detail}){
  const y=H-.865,x=-w*.442;
  function stroke(A,B,t,C){
    const dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy),a=-dy*t/(2*L),b=dx*t/(2*L);
    const p=(u,v,d)=>[x+u+d*a,y+v+d*b,.353];
    quad(p(...A,-1),p(...B,-1),p(...B,1),p(...A,1),C);
  }
  const M=[[0,-.55],[.38,.55],[.96,-.49],[1.32,.55],[1.866,-.49]];
  for(let i=1;i<M.length;i++)stroke(M[i-1],M[i],.26,'#a8212b');
  if(!detail)return;
  const R=[[0,0,0,1],[0,1,.75,1],[.75,1,.75,.49],[.75,.49,0,.49],[.34,.49,.79,0]];
  const T=[[0,1,.81,1],[.406,1,.406,0]];
  const letters=[
    [[0,0,0,1],[0,1,.41,.19],[.41,.19,.82,1],[.82,1,.82,0]],
    [[0,0,.38,1],[.38,1,.76,0],[.15,.42,.613,.42]],R,R,[[.41,1,.41,0]],
    [[0,.09,0,.91],[0,.91,.7,.91],[.7,.91,.7,.09],[.7,.09,0,.09]],T,T
  ];
  for(const [j,glyph] of letters.entries())for(const [a,b,c,d] of glyph){
    const u=j*.82+2.35;
    stroke([u+.69*a,(b-.5)*.81],[u+.69*c,(d-.5)*.81],.099,'#302d2b');
  }
  panel(x+5.029,y-.588,.348,5.975,.043,'#b4aba2');
}

export function upperHotel(ctx){
  const {id,w,h,x0,H,panel,block,pane,quad,detail}=ctx;
  if(!hotelIds.includes(id)||H<=h)return false;
  const D=H-h,c=(h+H)/2,half=w/2;
  const tint=(i,j)=>paneTints[(i*13+j*31+id)%paneTints.length];
  // Stable room occupancy. Avoid long diagonal bands of identical windows.
  const lit=(i,j)=>{
    const value=Math.sin(id*5.13+i*83.1+j*37.75)*471.37;
    const r=value-Math.floor(value);
    return r<.34?.54+r:0;
  };
  const base=color=>panel(0,c,.093,w,D,color,10);
  // Edge reveals distinguish a deep return from a dark painted line.
  function ledge(x,y,W,T,Z,color){
    if(detail)block(x,y,(.094+Z)/2,W,T,Z-.094,color);
    else panel(x,y,Z,W,T,color);
  }
  function sash(x,y,W,T,i,j,z=.14,color=tint(i,j),split=true){
    if(detail){
      panel(x,y+.014,z-.013,W+.102,T+.138,grey);
      panel(x,y+.014,z-.006,W+.064,T+.087,black);
    }
    pane(x,y,z,W,T,color,lit(i,j));
    if(detail&&split){
      panel(x,y,z+.012,.044,T,ink);
      panel(x,y-T*.5,z+.02,W+.147,.061,stone);
      if((j+3*i+id)%5===0)panel(x,y+T*.374,z+.009,W,.212*T,'#b3a68e');
    }
  }

  if(id===197){
    // Delta Atlas. Concave centre with tile inlays, glazed curved cheeks
    // and continuous white stringcourses wrapping below the corner windows.
    base('#aeaeab');
    const floors=5,pitch=(D-1.06)/floors;
    const steps=detail?16:8;
    const at=(i,y,z)=>{
      const t=2*i/steps-1;
      return [half*t,y,z+.71*Math.sin(Math.PI*t)**2];
    };
    function sweep(y,t,z,C,role=0,soffit=false){
      for(let j=0;j<steps;j++){
        const a=at(j,y,z),b=at(j+1,y,z);
        quad(a,b,at(j+1,y+t,z),at(j,y+t,z),C,role);
        if(soffit&&detail)quad(a,[a[0],y,.08],[b[0],y,.08],b,'#ada598');
      }
    }
    for(let i=0;i<floors;i++){
      const y=h+i*pitch;
      sweep(y,pitch*.392,.47,milk,0,true);
      if(detail)sweep(y+.186,.08,.495,'#ada99c');
      sweep(y+.39*pitch,.612*pitch,.215,blue,8);
      // The third balcony crosses the entire curved face. The other
      // storeys have slim guards on the glazed cheeks only.
      if(i===2){
        sweep(y+.321*pitch,.244,.768,chalk,0,true);
        for(const offset of [.58,1.04])sweep(y+.39*pitch+offset,.044,.74,grey);
      }
      if(detail)for(let k=0;k<steps;k++){
        if(i!==2&&k>=5&&k<steps-5)continue;
        const Y=y+.39*pitch,Z=i===2?.74:.38;
        const [x,t,z]=at(k+.5,Y+.51,Z);
        panel(x,t,z,.032,1.035,black);
        if(i!==2)quad(at(k,Y+.92,Z),at(k+1,Y+.92,Z),at(k+1,Y+.97,Z),at(k,Y+.97,Z),black);
      }
      for(const sign of sides){
        for(let j=0;j<3;j++){
          const [x,Y,z]=at((.5+sign*(.253+.087*j))*steps,y+pitch*.695,.238);
          panel(x,Y,z,.08,pitch*.61,'#342b24');
        }
      }
      const n=detail?8:4;
      function fascia(t,Y,z=0){
        return at((.5+.436*t)*steps,Y,.488+z);
      }
      for(let j=0;j<n;j++){
        const a=j/n-.5,b=a+1/n,Y=y+.39*pitch;
        quad(fascia(a,Y),fascia(b,Y),fascia(b,y+pitch),fascia(a,y+pitch),chalk,10);
      }
      // The blue-and-silver inlay follows the face of the concave stucco.
      // Straight decals would intersect the glass towards the curved wings.
      for(let j=0;j<(detail?3:2);j++){
        const Y=y+(.518+.139*j)*pitch;
        for(let k=0;k<n;k++){
          const a=(k/n-.5)*.732,b=a+.732/n;
          quad(fascia(a,Y,.051),fascia(b,Y,.051),fascia(b,Y+.029,.051),fascia(a,Y+.029,.051),blue);
        }
        if(detail)for(let k=-3;k<=3;k++){
          const a=k*.097-.027,b=a+.054,V=Y+((k+j)%2===0?.054:-.049);
          quad(fascia(a,V,.056),fascia(b,V,.056),fascia(b,V+.084,.056),fascia(a,V+.084,.056),
               (j+k)%3?blue:'#7b9996');
        }
      }
    }
    sweep(H-1.06,1.06,.459,milk,0,true);
    if(detail){
      for(let j=-5;j<=5;j++)panel(j*.377,H-.446,.754,.033,.831,grey);
      panel(0,H-.046,.774,3.813,.049,grey);
    }
    sweep(H-.123,.115,.47,'#c7c7ba');
    return true;
  }
  if(id===43){
    // Royal Mansour. Three rooms across the chamfer above the marble porch,
    // a glazed salon in a bronze cage and an overhanging terrace slab.
    const ivory='#e9d8c0',warm='#cbb596';
    base(ivory);
    returns(ctx,lit,hotelLetters);
    // A pale recessed backing leaves the occupied right bay clear.
    // The adjacent footprint is not exactly coplanar with the middle one.
    panel(0,h/2,.006,w,h,ivory,10);
    // Standalone studies may lack the Sushi Bar mesh. Follow its surveyed
    // tangent precisely and stay behind the neighbour's own glazing.
    if(w>35){
      const at=(u,y,v)=>[u,y,.015+.00439*(u-7.012)+v];
      for(let i=0;i<5;i++){
        const b=19.886-i*2.554,a=b-2.446;
        quad(at(a,.36,0),at(b,.36,0),at(b,h-.338,0),at(a,h-.338,0),'#493c32',8.221);
        quad(at(a,h-.697,.005),at(b,h-.697,.005),at(b,h-.631,.005),at(a,h-.631,.005),bronze);
      }
    }
    // A projecting canopy joins the two colonnades above the main entrance.
    ledge(0,h+.075,w,.15,1.121,'#7f633d');
    ledge(0,h-.049,w,.09,1.026,'#ccb38c');
    for(let j=0;j<20;j++){
      const X=(j-9.5)*w/20;
      panel(X,h-.092,1.032,.142,.051,'#ffb363',3);
    }
    for(const dir of sides){
      for(let j=0;j<3;j++){
        const X=dir*(8.1+5.23*j);
        ledge(X,h*.5,.386,h,.559,ivory);
        ledge(X,.22,.52,.44,.588,warm);
      }
    }
    ledge(0,h+.164,w,.32,.827,ivory);
    const crown=limit(.226*D,2.52,6.1),top=H-crown;
    const n=count((top-h)/3.18,1,18),pitch=(top-h)/n;
    const bays=w>26?9:3,step=w/bays;
    for(let i=0;i<n;i++){
      const y=h+(i+.5)*pitch;
      const joint=y-pitch*.42;
      panel(0,joint,.219,w,.116,'#b79e7e');
      if(detail){
        panel(0,joint+.099,.224,w,.083,'#fff0d6');
        quad([-half,joint-.058,.093],[half,joint-.058,.093],
             [half,joint-.058,.219],[-half,joint-.058,.219],'#957e61');
      }
      for(let j=0;j<bays;j++){
        const x=(j-(bays-1)/2)*step,W=.447*step;
        if(detail)panel(x,y,.136,W+.17,.557*pitch,bronze);
        pane(x,y,.159,W,.495*pitch,tint(i,j),lit(i,j));
        if((j+2*i)%6===1)panel(x,y+pitch*.155,.171,W,.164*pitch,'#988163');
        if(detail||i<5){
          for(const d of sides)panel(x+d*W/6,y,.174,detail?.035:.057,.495*pitch,bronze);
        }else if(i<11)panel(x,y,.173,.057,.495*pitch,bronze);
      }
    }
    for(let j=1;j<bays;j++)panel(j*step-half,(h+top)/2,.106,.022,top-h,warm);
    const Y=top+.431*crown,posts=bays*3;
    for(let j=0;j<posts;j++){
      const x=w*((j+.5)/posts-.5);
      // The whole roof salon shares a single warm circuit.
      panel(x,Y,.156,w/posts-.04,.88*crown,'#3b454d',8+(12.33/16));
      panel(x-w/(2*posts)+.026,Y,.191,.051,.907*crown,ink);
    }
    for(const y of [Y-.14*crown,Y+.23*crown])panel(0,y,.19,w,.045,ink);
    ledge(0,top,w,.16,.314,ivory);
    // Two projecting courses, lit from their lower faces. The stepped
    // bronze eaves and salon glazing continue onto both lateral streets.
    ledge(0,H-.873,w,.231,1.076,'#302825');
    ledge(0,H-.471,w,.563,.439,'#4e433d');
    ledge(0,H-.118,w,.236,1.382,bronze);
    panel(0,H-.208,1.389,w,.064,'#f3bf80',3);
    const crest=w*.145;
    panel(0,H-.468,.455,crest,.541,'#9b2518');
    for(let i=0;i<27;i++){
      const u=((i+.5)/27-.5)*w;
      if(Math.abs(u)>crest/2)panel(u,H-.487,.492,.05,.535,'#b4956f');
      if(detail){
        panel(u,H-.989,1.081,.213,.082,'#ffc079',3);
        block(u,H-.672,.769,.087,.937,.573,'#645846');
      }
    }
    for(let j=0;j<bays;j++){
      const u=((j+.5)/bays-.5)*w;
      panel(u,top+.094,.33,step-.12,.045,'#bb8950',3);
      if(detail){
        panel(u,top+.288,.318,step-.156,.035,bronze);
        for(let i=0;i<4;i++)panel(u+(i-1.5)*step*.214,top+.779,.26,.038,1.256,bronze);
      }
    }
    for(const dir of sides){
      const U=dir*(half-.356);
      ledge(U,(h+top)/2,.355,top-h,.237,'#d7c6ae');
      for(let j=0;j<n;j++)panel(U,h+pitch*(j+.08),.249,.357,.097,'#a28866');
    }
    return true;
  }
  if(id===40){
    // Marriott. Individual paired punches sit between full-height fins. The
    // dark lantern over the lobby is the only break in the repeated grid.
    base('#dedfdc');
    returns(ctx,lit,hotelLetters);
    const N=count(w/3.08,4,19),dx=w/N;
    const floors=count((D-1.799)/3.36,2,12),dy=(D-1.799)/floors;
    for(let i=0;i<floors;i++){
      const y=h+dy*(i+.54);
      for(let j=0;j<N;j++){
        const x=-half+dx*(j+.5);
        const V=dy*(i===floors-1?.558:.436);
        pane(x,y,.147,.728*dx,V,tint(i,j),lit(i,j));
        if(detail){
          panel(x,y,.175,.116*dx,V,'#ebece6');
          if((i+j)%3===1)panel(x,y+.324*V,.168,.713*dx,.197*V,'#968c7b');
        }
      }
    }
    for(let j=1;j<N;j++){
      const x=-half+j*dx;
      ledge(x,c,.212,D,.323,milk);
      panel(x+.181,c,.164,.15,D,'#8e908e');
      if(detail)panel(x+dx*.5,c,.135,.234,D,'#c7c9c6');
    }
    for(let i=0;i<5;i++){
      const X=-half+(i+.42)*dx*2.35;
      ledge(X,h*.5,.429,h,.552,milk);
      ledge(X,.143,.526,.286,.593,grey);
      ledge(X,h-.26,.595,.52,.851,stone);
    }
    ledge(0,h+.055,w,.246,.826,stone);
    const W=Math.min(ctx.shop.w*.77,w*.86),x=limit(x0,-half+W/2,half-W/2);
    panel(x,h+.84,.318,W,1.68,'#23252c');
    for(let j=-2;j<3;j++){
      const u=x+j*.19*W;
      panel(u,h+.816,.342,W*.166,1.632,'#1f355a',8+(3.91/16));
      ledge(u-.092*W,h+.877,.089,1.75,.416,'#d4c8ad');
    }
    ledge(0,H-.083,w,.166,.305,milk);
    if(w>16)marriottSign(ctx);
    return true;
  }
  if(id===54||id===41){
    // Gare Casa-Port. The Novotel reference has a two-storey hall
    // and ranks of narrow ribbon windows in a pale stone grid.
    base(id===54?'#f0efea':'#e2dfd7');
    if(id===41)returns(ctx,lit,hotelLetters);
    const n=id===41?17:count(D/3.44,1,27),pitch=D/n;
    const m=id===41?16:count(w/3.91,2,detail?16:9),span=w/m;
    const W=span*(id===54?.481:.648),T=pitch*(id===54?.518:.342);
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const y=h+pitch*(i+.548),x=span*(j+.5)-half;
      const office=id===54&&i>=7;
      pane(x,y,.151,office?span*.924:W,office?.69*pitch:T,office?jade:tint(i,j),lit(i,j));
      if(id===41&&(i+3*j)%7===2)
        panel(x,y+T*.351,.163,W,T*.284,'#978976');
      if(detail&&(id===54||i<14)||id===41&&!detail&&i<7){
        panel(x,y,.173,detail?.046:.064,office?pitch*.69:T,grey);
        if(!office&&i<(detail?6:2)){
          panel(x,y-T/2,.176,W+.142,.058,grey);
          panel(x,y+T/2,.17,W+.047,.054,'#8e8d85');
        }
      }
    }
    for(let i=1;i<n;i++)panel(0,h+i*pitch,.119,w,id===41?.063:.024,'#b5b4b1');
    if(id===41){
      // The glass drum of the two-height entrance comes from hotel-lobbies.
      // Continue the courses and portal in stone alongside it.
      const gate=x0-ctx.shop.w*.5-5.02;
      panel(x0,h+pitch*.5,.204,ctx.shop.w,pitch,stone,10);
      panel(x0+ctx.shop.w*.5+2.55,h+pitch*.5,.188,5.1,pitch,milk,10);
      for(let i=1;i<5;i++)panel(x0+ctx.shop.w*.5+2.55,h+pitch*i/5,.194,5.1,.022,'#b5b4b1');
      panel(gate,h+pitch*.49,.212,9.89,pitch*1.022,stone);
      pane(gate,h+pitch*.46,.236,8.93,pitch*.884,'#171c1e',.02);
      ledge(gate,h+pitch*.94,10.06,.31,.965,stone);
      for(let j=-2;j<=2;j++){
        panel(gate+j*1.55,h+pitch*.46,.251,.057,pitch*.884,'#4e4b46');
        panel(gate+j*1.55,h+pitch*.84,.262,.376,.052,'#ffb96a',3);
      }
      for(const d of sides)ledge(gate+d*4.65,h+pitch*.5,.461,pitch,.86,milk);
      if(detail)for(let k=-4;k<=4;k++)panel(x0+k*.811,h+pitch*1.18,.153,.102,.069,'#9cc7f0',9);
    }
    for(let j=1;j<m;j++)panel(-half+span*j,c,.117,.025,D,'#a7a5a4');
    if(id===54){
      const x=limit(x0+.48*ctx.shop.w,-half+1.4,half-1.4);
      const levels=Math.min(7,n);
      panel(x,h+pitch*levels/2,.182,2.2,pitch*levels,milk);
      for(let i=0;i<levels;i++)pane(x,h+pitch*(i+.5),.193,.916,pitch-.128,'#6595a9');
      if(n>7)ledge(0,h+pitch*7,w,.35,.42,'#767b7d');
      for(const d of sides)ledge(x+d*.989,h+pitch*levels/2,.095,pitch*levels,.285,'#afb4ae');
      for(let j=1;j<levels;j++)panel(0,h+pitch*j,.139,w,.055,'#b5b4b1');
      ledge(0,h+.197,w,.394,.578,milk);
    }
    ledge(0,H-.123,w,.246,.276,stone);
    return true;
  }
  if(id===341){
    base(milk);
    const pitch=D/count(D/3.3,1),x=limit(x0,-half+2.01,half-2.01);
    // Four grey glazed shafts with proud white reveals; the main pair
    // straddles the projecting hotel blade on the acute corner.
    const shafts=[x-.87,x+.87,-half+1.097,half-1.17].sort((a,b)=>a-b);
    for(const [j,X] of shafts.entries()){
      if(j&&X-shafts[j-1]<1.4)continue;
      panel(X,c,.127,1.667,D,'#464848');
      for(let i=0;i<D/pitch-.1;i++){
        const Y=h+pitch*(i+.53);
        sash(X,Y,1.308,.731*pitch,i,j,.174,'#485862');
        panel(X,Y-.426*pitch,.183,1.31,.282,'#99a5a8');
      }
      for(const d of sides)ledge(X+d*.774,c,.188,D,.421,chalk);
    }
    for(const dir of sides){
      const offset=x+dir*6.047;
      if(Math.abs(offset)>half-1.96)continue;
      for(let k=0;k<2;k++){
        const X=offset+dir*k*1.155;
        panel(X,c,.127,1.105,D,'#434341');
        for(let i=0;i<D/pitch-.1;i++)sash(X,h+pitch*(i+.54),.941,.72*pitch,i,k,.188,'#465263');
        ledge(X+dir*.54,c,.115,D,.33,stone);
      }
    }
    // Chamfer the two reveals towards the projecting HOTEL blade.
    // These facets return to the wall above the entrance and below the cornice.
    const tip=1.169;
    ledge(x,c,.378,D,tip,'#d5d4ce');
    for(const dir of sides){
      const u=x+dir*1.679;
      ledge(u,c,.224,D,.718,milk);
      panel(u+dir*.083,c,.721,.018,D,'#b48961',3);
      const left=dir<0?u-.111:u+.111,right=left+dir*.655;
      const a=[left,h,.714],b=[right,h,.108],C=[right,H,.108],d=[left,H,.714];
      if(dir<0)quad(b,a,d,C,'#c7c4c0');
      else quad(a,b,C,d,'#e1e1dc');
      for(let j=0;j<D/pitch-.1;j++){
        const Y=h+(j+.187)*pitch;
        panel(x+dir*.87,Y,.234,1.312,.113,'#90a3a6');
        if(detail){
          ledge(x+dir*.87,Y+.055,1.341,.062,.437,'#aaa9a1');
          panel(x+dir*.87,Y+.652,.255,1.301,.037,'#879697');
        }
      }
    }
    ledge(0,H-.124,w,.248,1.336,black);
    ledge(0,h+.138,w,.276,.518,'#d0cec6');
    returns(ctx,lit,hotelLetters);
    return true;
  }

  if(id===945){
    // Hôtel Transatlantique, Art Deco arcades above the carved doorway.
    const S=limit(ctx.shop.w*.676,4,w*.61),X=limit(x0,-half+S/2,half-S/2);
    const stucco='#e1d7c6',mint='#457974',terrace=H-1.42,pitch=(terrace-h)/3;
    base('#ebe7dd');
    returns(ctx,lit,hotelLetters);
    function opening(x,y,W,T,z,arch){
      pane(x,y,z,W,T,mint,.61);
      panel(x,y,z+.016,.041,T,ink);
      panel(x,y-.05*T,z+.018,W,.04,ink);
      if(!arch)return;
      const apex=y+T/2,rx=W*.5,ry=W*.37;
      const n=detail?9:4;
      for(let j=0;j<n;j++){
        const point=(k,r,d)=>[x-(rx+r)*Math.cos(k*Math.PI/n),apex+(ry+r)*Math.sin(k*Math.PI/n),z+d];
        const a=point(j,0,0),b=point(j+1,0,0);
        quad([a[0],apex,z],[b[0],apex,z],b,a,mint,8);
        quad(point(j,0,.024),point(j+1,0,.024),point(j+1,.085,.024),point(j,.085,.024),stucco);
      }
    }
    block(X,(terrace+h)*.5,.207,S,terrace-h,.219,chalk);
    for(let i=0;i<3;i++){
      const y=h+(i+.463)*pitch;
      for(let j=-1;j<2;j++){
        const W=S*(j===0?.296:.138);
        opening(X+j*S*.271,y,W,pitch*.462,.334,i!==0);
      }
      ledge(X,y-pitch*.268,S*.855,.149,.611,stucco);
      if(detail){
        for(const d of sides){
          const u=X+d*S*.419;
          block(u,y+.038*pitch,.294,.206,.99*pitch,.362,stucco);
          block(u,y-pitch*.276,.431,.353,.236,.422,stone);
        }
      }
      if(i===0){
        const Y=y-pitch*.249,B=S*.886;
        // Broad stone floor with two stepped corbels, returned rails
        // and shaped balusters over the entrance.
        block(X,Y,.749,B,.191,1.016,stucco);
        block(X,Y+.881,1.157,B,.113,.201,chalk);
        for(const d of sides){
          const x=X+d*(B/2-.155);
          block(x,Y+.487,1.118,.278,.791,.258,chalk);
          if(!detail)continue;
          block(x,Y+.879,.741,.169,.108,.82,stucco);
          for(let k=0;k<3;k++)block(x,Y-.187-k*.148,.714-.087*k,.397-.058*k,.164,.911-.174*k,stone);
        }
        for(let k=-8;k<=8;k++){
          const x=X+k*.049*B;
          panel(x,Y+.463,1.134,.096,.771,chalk);
          if(detail){
            panel(x,Y+.205,1.15,.161,.218,stucco);
            panel(x,Y+.724,1.15,.145,.164,stucco);
          }
        }
      }else{
        panel(X,y-pitch*.12,.555,S*.79,.036,ink);
        ledge(X,y-pitch*.314,S*.447,.143,.787,stone);
      }
    }
    ledge(X,terrace-.168,S+.28,.376,.672,stucco);
    panel(X,H-.775,.224,S*.912,1.12,'#42443d');
    for(let j=-2;j<=2;j++)panel(X+j*.209*S,H-.75,.301,.148,1.34,chalk);
    ledge(X,H-.15,S+.366,.292,.827,chalk);
    for(const dir of sides){
      const L=half-dir*X-S/2;
      if(L<1.38)continue;
      const n=count(L/3.62);
      for(let i=0;i<3;i++)for(let j=0;j<n;j++){
        const x=X+dir*(S/2+(j+.5)*L/n),y=h+(i+.486)*pitch;
        const W=Math.min(1.38,L/n*.527);
        opening(x,y,W,pitch*.47,.152,j===0&&detail);
        if(detail){
          ledge(x,y-.234*pitch,W+.167,.129,.367,stone);
          if(i===0&&j%2===1){
            panel(x,y-.092*pitch,.382,W+.14,.042,'#457974');
            for(let k=-3;k<=3;k++)panel(x+k*W/7,y-.159*pitch,.387,.025,.136*pitch,'#457974');
          }
          if((i+j)%3===1){
            block(x+.26,y-.236*pitch,.28,.51,.356,.285,'#b3af9d');
            panel(x+.262,y-.236*pitch,.43,.294,.237,'#665f53');
          }
        }
      }
      ledge(X+dir*(S+L)*.5,terrace,L,.197,.438,stucco);
      if(L>5)for(let k=1;k<L-1;k+=2.05){
        const x=X+dir*(S/2+k);
        const ix=Math.floor(k/2),red='#a21e23',green='#1d5945';
        const palette=[[red,red,red],['#214277',chalk,red],[green,chalk,red],[red,chalk,red]][ix%4];
        standard(quad,[x,h-.017,.167],[x+.179*dir,h+1.153,1.033],dir*.698,.228,palette,k*dir,detail);
      }
    }
    return true;
  }
  if(id===540){
    // Rania. Deep, continuous pointed bay and a blue glass half-round head.
    base('#e5dfce');
    const W=w*.376,T=D-2.614;
    for(let i=0;i<5;i++){
      const y=h+.766+(i+.5)*T/5;
      pane(0,y,.178,W,T/5-.059,'#30626e',i===2?.55:0);
      panel(0,y,.184,.037,T/5,bronze);
    }
    for(const d of sides){
      panel(d*W*.53,c,.202,.16,D-.97,stone);
      ledge(d*w*.453,c,w*.086,D,.287,chalk);
    }
    for(let i=0;i<16;i++){
      const edge=(j,r)=>[(W*.5+r)*Math.cos(Math.PI*j/16),H-1.848+(W*.5+r)*Math.sin(Math.PI*j/16),.179];
      const A=edge(i,0),B=edge(i+1,0),C=[0,H-1.848,.179];
      quad(C,A,B,C,'#30626e',8);
      quad(A,edge(i,.143),edge(i+1,.143),B,stone);
    }
    ledge(0,H-.177,w,.35,.512,stone);
    return true;
  }
  // Reflective ribbon windows. The spandrel widths and glass colour follow
  // the visible upper floors, including the horizontal rails of the ONOMO.
  const ribbon=ribbons[id];
  if(ribbon){
    const [cladding,glass,ratio,span]=ribbon;
    base(cladding);
    const n=count((D-.25)/3.35),m=count(w/span,2,21),pitch=(D-.25)/n,W=w/m;
    for(let i=0;i<n;i++){
      const y=h+pitch*(i+.54);
      for(let j=0;j<m;j++){
        const x=(j+.5)*W-half;
        pane(x,y,.147,W-(id===65?.121:.052),ratio*pitch,glass,lit(i,j));
        if(detail&&!(id===510&&i>8)){
          panel(x,y,.16,.031,ratio*pitch,black);
          if((j+2*i+id)%4===0)panel(x,y+ratio*pitch*.274,.161,W-.091,ratio*pitch*.348,'#657370');
        }
      }
      panel(0,y-ratio*pitch/2,.196,w,.08,grey);
      if(id===37||id===47||id===510)panel(0,y+pitch*.435,.135,w,.034,grey);
    }
    if(id===223){
      const T=Math.min(4.38,D*.69);
      for(let j=0;j<=m+1;j++){
        const x=-half+.114+j*(w-.228)/(m+1);
        ledge(x,H-T/2,.087,T,.642,'#ae5727');
        if(detail)panel(x,H-T/2,.646,.025,T,'#ebaf6b');
      }
    }else if(id===37||id===66||id===510){
      const x=id===37?.144*w:-.156*w,W=id===37?w*.246:w*.189;
      for(let i=0;i<n;i++){
        const y=h+pitch*(i+.5);
        pane(x,y,.211,W,pitch-.15,id===37?'#705a48':'#253c45',lit(i,0));
      }
      for(const d of sides)ledge(x+d*W/2,h+D/2,.149,D,.331,cladding);
    }
    if(id===60){
      for(const d of sides)ledge(d*(half-.57),c,1.12,D,.28,'#69473f');
      for(let j=0;j<=m;j++)ledge((w-2.44)*(j/m-.5),c,.136,D,.26,chalk);
    }
    ledge(0,H-.106,w,.212,.445,id===60?ink:cladding);
    return true;
  }
  return rooms(ctx,sash,base,ledge);
}

// Cladding, tint, glazed fraction and mullion centres in metres.
const ribbons={
   37:['#d9d6ce','#556370',.39,3.54],
   47:[chalk,'#3c4755',.48,3.32],
   60:['#e6ddc9','#658987',.737,3.67],
   65:['#cfaf7b','#343953',.651,3.14],
   66:['#d3d8d8','#477b81',.546,2.77],
  146:['#222728','#356070',.95,2.68],
  223:['#34414e','#406287',.897,2.99],
  365:[black,'#364041',.841,2.67],
  510:['#dddedc','#51797e',.655,2.86]
};

// Wall, bay pitch, width and height ratios of the opening and number of
// repeated levels when the photograph gives an unambiguous count. The
// height of a room is constrained by the height of the mapped structure.
const bays={
   52:[milk,3.8,.57,.53],
   55:[milk,2.77,.779,.486],
   73:['#e4d7bc',3.84,.622,.439],
   85:[chalk,2.39,.831,.662],
  117:['#e9d5bd',3.27,.691,.628,7],
  139:['#b69584',4.26,.79,.64],
  152:['#d4d1ce',2.93,.493,.81],
  206:['#eee8df',3.31,.603,.451],
  214:['#d8cbb8',4.62,.692,.404],
  243:[milk,2.903,.672,.527,4],
  277:['#e6e5df',2.685,.55,.845],
  295:['#e3cfaa',3.96,.663,.71],
  321:['#e8e4de',3.38,.543,.72],
  334:['#c6a37a',3.29,.552,.572,6],
  349:['#e5e0d1',3.54,.487,.708,5],
  375:[chalk,3.29,.515,.558],
  397:['#e4dabc',3.672,.599,.654],
  403:['#544f50',3.843,.722,.648],
  472:[milk,3.491,.405,.599],
  515:['#ebe9e8',3.436,.536,.506],
  536:['#af916f',2.744,.775,.765],
  537:['#dcc5a3',4.149,.795,.716],
  779:['#b8aa96',3.383,.493,.648],
  871:['#c4b8a7',3.422,.762,.79],
  949:['#d8c8a9',3.521,.609,.562],
  1039:['#cdb7a5',3.557,.733,.77],
  1085:['#cf8973',3.844,.512,.692]
};
function rooms(ctx,sash,base,ledge){
  const {w,h,H,id,detail,quad,panel,pane,block,x0}=ctx;
  const [color,target,width,height,floors]=bays[id],D=H-h,c=h+D/2;
  base(color);
  const head=id===243?1.115:id===349?.973:.41;
  const top=H-head,n=floors||count((top-h)/3.27);
  const m=count(w/target,2,detail?21:15),W=w/m,T=(top-h)/n;
  const dense=m*n>83;
  for(let i=0;i<n;i++){
    const y=h+T*(i+.533);
    const course=id===206&&i<2?'#544641':id===321&&i===1?'#282628':color;
    if(course!==color)panel(0,y-.033*T,.103,w,T,course);
    const line=id===334||id===243||id===349||id===397||id===1085;
    if(line)ledge(0,h+i*T+.06,w,.121,.37,course);
    else if(id===403||id===55||id===537||id===206)
      panel(0,h+i*T+.071,.128,w,.039,id===403?ink:stone);
    for(let j=0;j<m;j++){
      const x=-w/2+(j+.5)*W;
      let tint=(i+j+id)%2?blue:'#405261';
      if(id===55||id===1039||id===403)tint=jade;
      if(id===515||id===139||id===206&&i<2)tint='#3b3e4b';
      if(id===117&&i>=2&&Math.abs(x)<.14*w)continue;
      if(id===243&&Math.abs(x)>.39*w){
        panel(x,y,.111,W-.07,T,'#926d51');
        if(detail)panel(x,y+.418*T,.129,W-.22,.138,'#b89571');
      }
      const A=W*width,B=T*height;
      if(dense){
        pane(x,y,.156,A,B,tint,(i+j*7)%4===0?.81:0);
        if(detail)panel(x,y,.182,.047,B,grey);
      }else sash(x,y,A,B,i,j,.162,tint);
      if(id===536){
        const depth=.224+.113*((j*3+i*2)%4);
        ledge(x,y-B/2,W-.057,.117,depth,stone);
        if(detail)ledge(x-A/2,y,.113,B,depth,'#92785d');
      }
      if(id===295||id===515||id===349||id===206&&i>1){
        const trim=id===515?'#53535a':id===295?'#b49a7f':stone;
        if(detail){
          for(const d of sides)panel(x+d*(A/2+.116),y,.206,.161,B+.226,trim);
          panel(x,y+B/2+.087,.228,A+.414,.147,trim);
        }
        if(id!==349)ledge(x,y-B/2-.078,A+.436,.14,.319,trim);
      }
      if(id===349){
        // Hotel Majestic. Paired brackets carry the shallow projection
        // over each casement. The corridor over the entrance sits higher.
        const Y=y-B/2;
        ledge(x,Y,A+.597,.169,.487,milk);
        if(detail&&i<3){
          for(const d of sides){
            const X=x+d*A*.385;
            quad([X-.105,Y-.469,.157],[X+.105,Y-.469,.157],
              [X+.105,Y-.067,.437],[X-.105,Y-.067,.437],stone);
            panel(x+d*(A*.5+.197),y,.208,.082,B,'#9b9383');
          }
          panel(x,Y+.578,.398,A+.436,.056,ink);
          for(let k=-2;k<=2;k++)panel(x+k*A*.224,Y+.318,.384,.031,.51,grey);
        }
      }
      if(id===1085||id===321||id===334&&(j===0||j===m-1)||id===537||id===397&&j===0){
        const Y=y-B/2,deep=id===537||id===397,Z=deep?.792:.382;
        ledge(x,Y,A+.218,.128,Z,id===1085?stone:course);
        panel(x,Y+.586,Z-.04,A+.173,.067,id===1085?creamStone:grey);
        if(detail)for(let k=-3;k<=3;k++)
          panel(x+k*A*.143,Y+.29,Z-.061,id===1085?.124:.032,.592,id===1085?creamStone:grey);
        if(deep)panel(x,Y+.265,Z-.088,A+.164,.345,course);
      }
      if(id===403||id===85){
        panel(x,y-B*.26,.223,A+.022,.036,grey);
        if(detail)panel(x,y-B*.37,.212,A,B*.213,'#71958e',8);
      }
    }
  }
  if(id===117){
    // Curved cobalt centre of the Palace d'Anfa with paired steel braces.
    const bottom=h+2*T,steps=detail?12:6;
    const edge=(i,y,z=0)=>{const a=(i/steps-.5)*Math.PI;return [.151*w*Math.sin(a),y,.24+1.092*Math.cos(a)+z]};
    for(let j=0;j<steps;j++){
      const A=edge(j,bottom),B=edge(j+1,bottom),C=edge(j+1,top),E=edge(j,top);
      quad(A,B,C,E,'#205789',8);
      if(detail)quad(edge(j,bottom,.019),edge(j+.057,bottom,.019),edge(j+.057,top,.019),edge(j,top,.019),ink);
      for(let i=2;i<n;i++){
        const Y=h+i*T;
        quad(edge(j,Y,.014),edge(j+1,Y,.014),edge(j+1,Y+.105,.014),edge(j,Y+.105,.014),ink);
      }
    }
    for(let k=-5;k<=5;k++)block(k*w*.027,H-.112,.732,.095,.209,1.416,ink);
    for(const d of sides)for(let i=3;i<n;i++){
      const X=d*.171*w,Y=h+i*T;
      ledge(X,Y,.095*w,.107,.687,bronze);
    }
  }
  if(id===52||id===73||id===55||id===277||id===1039){
    const R=Math.min(m/2,id===73?2:1),X=limit(x0,-w/2+W*R,w/2-W*R);
    for(const d of sides)ledge(X+d*(W*R-.085),c,.162,D,.37,color);
  }
  if(id===85||id===403||id===375||id===214){
    for(let j=1;j<m;j++)panel(j*W-w/2,c,.109,.024,D,id===403?ink:stone);
  }
  if(id===243){
    // Imperial's clock and paired curved roof returns.
    const radius=.434;
    for(let j=0;j<12;j++){
      const a=2*Math.PI*j/12;
      panel(radius*Math.sin(a),H-.55+radius*Math.cos(a),.242,.077,.081,ink);
    }
    panel(0,H-.614,.258,.039,.266,ink);
    panel(.119,H-.493,.271,.266,.037,ink);
  }
  const cap=id===536?bronze:id===349?creamStone:color;
  ledge(0,H-.102,w,.204,.492,cap);
  if(id===349||id===334||id===1085)ledge(0,H-.338,w,.094,.343,stone);
  return true;
}
const creamStone='#f4e3c9';
