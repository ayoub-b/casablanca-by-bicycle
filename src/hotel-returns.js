// Sweep the visible street returns along the actual footprint. In this
// coordinate system +x faces right, +z points out of the street entrance.
// Side paths run in facade order (left to right when seen from outside).
export function planReturns(city,s,b){
  const paths=[];
  function path(block,indices){
    const r=block.rings[0],spans=block.upperWalls??=new Map();
    const points=indices.map(i=>{
      const x=r[i]-s.x,z=r[i+1]-s.z;
      return [s.upper.x0-x*s.dx-z*s.dz,x*s.dz-z*s.dx];
    });
    for(let i=1;i<indices.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i];
      spans.set(indices[i],[[0,Math.hypot(u-x,v-z)]]);
    }
    // The survey walks opposite to the mesh tangent. Restore outward
    // normals and a left-to-right UV sweep without changing edge IDs.
    paths.unshift(points.reverse());
  }
  if(s.point===341){
    path(b,[0,2,4,6,8,10,12,14,16]);
    path(b,[18,20]);
    // The footprint already contains the arc. Disable the separate rounded
    // balcony generator or its decks pass through the projecting blade.
    b.round=null;
  }else if(s.point===945){
    path(b,[8,10]);
    path(b,[12,14,16,18]);
  }else if(s.point===40){
    path(b,[14,16]);
    path(b,[18,0]);
  }else if(s.point===41){
    path(b,[2,4]);
    path(b,[6,0]);
  }else if(s.point===43&&s.upper.w>35){
    path(city.buildings[23231],[6,0]);
    path(city.buildings[23233],[2,4]);
  }
  if(paths.length)s.upper.paths=paths;
}

// A miter shared by adjacent faces closes the outside corners of coping,
// reveals and horizontal string courses, even on the seven short arc bays.
function face(ctx,path,i){
  const {quad}=ctx;
  const tangent=k=>{
    if(k<0||k>=path.length-1)return [1,0];
    const [x,z]=path[k],dx=path[k+1][0]-x,dz=path[k+1][1]-z;
    const length=Math.hypot(dx,dz);
    return [dx/length,dz/length,length];
  };
  const [dx,dz,L]=tangent(i);
  const [x,z]=path[i];
  const miter=k=>{
    const [a,b]=tangent(k);
    return (a*dz-b*dx)/(1+a*dx+b*dz);
  };
  const lo=i===0&&dz>0&&dx<.1?0:miter(i-1);
  const hi=i===path.length-2&&dz<0?0:miter(i+1);
  const point=(u,y,v)=>{
    const t=u+v*(u===0?lo:u===L?hi:0);
    return [x+t*dx-v*dz,y,z+t*dz+v*dx];
  };
  function rect(l,r,b,t,v,color,role=0){
    quad(point(l,b,v),point(r,b,v),point(r,t,v),point(l,t,v),color,role);
  }
  function band(y,T,v,color,role=0){
    const b=y-T/2,t=y+T/2;
    rect(0,L,b,t,v,color,role);
    if(ctx.detail){
      quad(point(0,b,.08),point(L,b,.08),point(L,b,v),point(0,b,v),'#66584c');
      quad(point(0,t,v),point(L,t,v),point(L,t,.08),point(0,t,.08),color);
    }
  }
  function panel(u,y,v,W,T,color,role=0){
    rect(u-W/2,u+W/2,y-T/2,y+T/2,v,color,role);
  }
  function block(u,y,v,W,T,D,color,role=0){
    const l=u-W/2,r=u+W/2,b=y-T/2,t=y+T/2,f=v+D/2,p=v-D/2;
    rect(l,r,b,t,f,color,role);
    quad(point(l,b,p),point(l,b,f),point(l,t,f),point(l,t,p),color);
    quad(point(r,b,f),point(r,b,p),point(r,t,p),point(r,t,f),color);
    quad(point(l,b,p),point(r,b,p),point(r,b,f),point(l,b,f),'#897968');
    quad(point(l,t,f),point(r,t,f),point(r,t,p),point(l,t,p),color);
  }
  return {point,L,rect,band,panel,block};
}

const cream='#f7f6f1',sand='#cec4ad',ivory='#e9d8c0',bronze='#9b7550',chalk='#f4f1e9',iron='#36383c';

export function returns(ctx,lit,letters){
  const {id,shop,detail,h,H,quad,w}=ctx;
  const prince=id===341;
  for(const [side,path] of (shop.upper.paths||[]).entries()){
    const last=path.length-2;
    for(let k=0;k<=last;k++){
      const f=face(ctx,path,k),{L,point,rect,band,panel,block}=f;
      const arc=L<1.6;
      rect(0,L,.01,H,.094,id===43?ivory:id===40?'#dedfdc':id===41?'#e2dfd7':chalk,10);
      // Narrow closure strips turn the relief around the main facade.
      if(k===(side?0:last)){
        const end=side?0:L,dir=side?1:-1;
        const wall=(depth,y)=>[dir*w/2,y,depth];
        function seam(b,t,v,color){
          const a=point(end,b,v),B=wall(v,b),c=wall(v,t),d=point(end,t,v);
          if(side)quad(B,a,d,c,color);
          else quad(a,B,c,d,color);
        }
        seam(0,H,.094,id===43?ivory:chalk);
        if(id===40){
          seam(H-.166,H,.305,cream);
          seam(h-.068,h+.178,.826,sand);
        }else if(id===41)seam(H-.246,H,.276,sand);
        else if(id===945)seam(H-1.52,H-1.32,.438,chalk);
        else{
          seam(H-.236,H,prince?1.336:1.382,prince?iron:bronze);
          if(!prince)seam(H-.988,H-.758,1.076,'#302825');
          seam(h-.074,h+.15,prince?.518:1.121,prince?chalk:bronze);
        }
      }
      if(id===945){
        transatlantique(ctx,f,side,k,lit);
      }else if(id===40||id===41){
        portHotel(ctx,f,side,lit);
      }else if(prince){
        const pitch=(H-h)/8;
        band(H-.124,.248,1.336,iron);
        band(h+.138,.276,.518,'#d0cec6');
        if(!arc)band(h-.195,.382,.546,chalk);
        const shafts=arc?1:4,span=L/shafts;
        for(let j=0;j<shafts;j++){
          const u=span*(j+.5),B=arc?.76:1.39;
          if(!arc||k===1||k===2||k===4||k===5){
            panel(u,(h+H)/2,.122,B+.082,H-h-.42,'#535358');
            for(let i=0;i<8;i++){
              const Y=h+pitch*(i+.53);
              const power=lit(i,7*k+3*side+j);
              panel(u,Y,.152,B,.73*pitch,'#415969',8+power);
              panel(u,Y-.366*pitch,.186,B+.07,.096,'#afb4b2');
              if(detail)panel(u,Y,.18,.036,.73*pitch,iron);
            }
            if(detail)for(const d of [-1,1])block(u+d*(.5*B+.023),(h+H)*.5,.206,.068,H-h-.4,.184,chalk);
          }
          if(arc)continue;
          panel(u,(h-.51)*.5,.141,span-.061,h-.53,'#26221f',8.111);
          panel(u,h*.636,.15,span-.048,.074,bronze);
          block(u-.47*span,h*.46,.189,.15,.92*h,.264,'#383938');
          if(detail)panel(u,h*.446,.173,.045,h*.824,bronze);
        }
        if(arc&&(k===0||k===6)){
          block(L*.5,(h+H)*.5,.331,.879,H-h,.528,chalk);
          panel(L*.5,H-.27,.604,.863,.197,iron);
          panel(L*.5,(h+H)*.5,.599,.032,H-h-.613,'#d8ae7f',3);
        }
        if(arc&&k===3){
          block(L/2,(h+H)/2,.426,.942,H-h,.647,chalk);
          for(const d of [-1,1])panel(L/2+d*.432,(h+H)*.5,.754,.034,H-h-.22,'#acb8bb',3);
          block(L/2,H-3.414,.624,1.255,4.987,1.041,'#aaa9a1');
          block(L/2,H-5.885,.834,1.388,.137,1.321,chalk);
          letters(f,L/2,H-3.368,1.277,1.184,4.824);
        }
      }else{
        const top=H-6.1,pitch=(top-h)/17,m=3,span=L/m;
        band(H-.118,.236,1.382,bronze);
        band(H-.473,.564,.439,'#4e433d');
        band(H-.873,.231,1.076,'#302825');
        rect(0,L,H-.24,H-.176,1.389,'#f3bf80',3);
        band(top,.16,.314,ivory);
        band(h+.075,.15,1.121,'#7f633d');
        band(h-.049,.09,1.026,'#ccb38c');
        for(let i=0;i<17;i++){
          const y=h+(i+.5)*pitch,Y=y-pitch*.42;
          rect(0,L,Y-.059,Y+.059,.218,'#b79e7e');
          if(detail)rect(0,L,Y+.057,Y+.14,.223,'#fff0d6');
          for(let j=0;j<m;j++){
            const u=span*(j+.5),W=.447*span;
            if(detail)panel(u,y,.136,W+.17,.557*pitch,bronze);
            panel(u,y,.159,W,.495*pitch,'#425463',8+lit(i,9+side*3+j));
            if(detail||i<7)panel(u,y,.175,.052,.495*pitch,bronze);
          }
        }
        for(let j=0;j<9;j++){
          const u=L*(j+.5)/9;
          panel(u,top+2.629,.156,L/9-.044,5.368,'#3b454d',8+12.33/16);
          panel(u-L/18+.025,top+2.629,.198,.047,5.428,iron);
          panel(u,H-.487,.492,.05,.535,'#b4956f');
          if(detail)panel(u,H-.989,1.081,.213,.082,'#ffc079',3);
        }
        for(let j=0;j<m;j++){
          const u=span*(j+.5);
          panel(u,h*.485,.133,span-.178,h-.328,'#39332c',8.22);
          block(u-span*.437,h*.483,.321,.328,h*.966,.508,ivory);
          panel(u,h-.127,1.033,.154,.052,'#ffb363',3);
          panel(u,top+.094,.33,span-.12,.045,'#bb8950',3);
        }
      }
    }
  }
}

// The angle entrance occupies the full curved section between the two
// streets. The projection uses the same miters as its eight-storey reveals.
export function cornerLobby({shop,quad,panel,block,glass,sign,detail}){
  const paths=shop.upper.paths;
  const {w,x0}=shop.upper,door=shop.h;
  const line=paths[1],faces=line.slice(0,-2).map((_,k)=>face({quad},line,k));
  function vertex(u,y,v){
    const t=Math.max(0,Math.min(faces.length,u+3.5));
    const i=Math.min(Math.floor(t),faces.length-1);
    const {point,L}=faces[i],a=point(0,y,v),b=point(L,y,v);
    return [a[0]+(b[0]-a[0])*(t-i)-x0,y,a[2]+(b[2]-a[2])*(t-i)];
  }
  const dark='#1c2026',cream='#eee9e3',brass='#a67f54';
  function ribbon(l,r,b,t,v,color,role,uv){
    const A=vertex(l,b,v),B=vertex(r,b,v),C=vertex(r,t,v),D=vertex(l,t,v);
    quad(A,B,C,D,color,role,uv);
  }
  // The straight part of the frontage contains the glazed lounge adjacent
  // to the entrance. The entrance itself faces both streets.
  const length=w*.5,dx=length/5;
  panel(0,door*.5,.047,length,door,dark);
  block(0,door-.522,.213,length,1.044,.358,'#504c50');
  for(let i=0;i<5;i++){
    const X=(i-2)*dx;
    panel(X,1.611,.104,dx-.08,2.969,'#6a7485',glass,[.011+i*.193,.96,.204+i*.193,.229]);
    block(X-.49*dx,1.601,.131,.078,3.015,.104,brass);
    panel(X,2.196,.196,dx,.05,dark);
    if(detail)panel(X,3.218,.397,dx-.133,.077,'#e5b46d',3);
  }
  for(let j=-3;j<=3;j++){
    const l=j-.5,r=j+.5;
    const u=q=>.006+.988*(q+3.5)/7;
    ribbon(l,r,.113,2.973,.228,'#c7c4c3',glass,[u(l),.987,u(r),.211]);
    ribbon(l,r,.01,.139,.337,'#464344');
    ribbon(l,r,2.914,3.74,.233,'#282528');
    ribbon(l,r,3.631,door+.004,.38,cream);
    ribbon(l,l+.041,.132,2.97,.265,dark);
    ribbon(l,r,2.42,2.492,.264,dark);
    // Suspended fascia follows the curve. Continue lettering across facets.
    const z=q=>1.245-.048*q*q;
    const edge=(q,y)=>vertex(q,y,z(q)),n=q=>.004+.992*(q+2.5)/5;
    quad(edge(l,2.972),edge(r,2.972),edge(r,3.416),edge(l,3.416),
      j===-3||j===3?cream:'#ffffff',Math.abs(j)===3?0:sign,
      Math.abs(j)===3?undefined:[n(l),.196,n(r),.004]);
    quad(vertex(l,2.972,.156),vertex(r,2.972,.156),edge(r,2.972),edge(l,2.972),dark);
    quad(edge(l,3.416),edge(r,3.416),vertex(r,3.416,.15),vertex(l,3.416,.15),'#9c8a7c');
    if(detail)ribbon(l+.325,r-.325,2.865,2.914,.27,'#edc290',3);
  }
  for(const d of [-1,1]){
    ribbon(d*.084-.021,d*.084+.021,1.041,1.729,.37,brass);
    for(let k=0;k<3;k++){
      const u=d*(1.71+k*.709);
      const A=vertex(u,3.396,.498),B=vertex(u+d*.18,4.379,1.427);
      const c=(d<0?['#a62426','#e4dfd6','#1c704c']:['#a92424','#ece6c9','#273e6a'])[k];
      standard(quad,A,B,d*.471,.287,[c,c,c],k+d*4,detail);
    }
  }
  return true;
}

// The returns face the smaller streets off Casa-Port. Their construction
// follows the pitch and head heights of the main hotel rather than rotating
// an unrelated retail strip. They share the original frontage draw.
function portHotel(ctx,f,side,lit){
  const {id,h,H,detail}=ctx,{panel,rect,band,block,L}=f;
  const marriott=id===40;
  const floors=marriott?9:17,pitch=(H-h-(marriott?1.799:0))/floors;
  const bays=Math.round(L/(marriott?3.08:3.91)),span=L/bays;
  const piloti=marriott&&side===1;
  for(let j=0;j<bays;j++){
    const u=span*(j+.5);
    // The Marriott atrium opens between white columns under a deep beam.
    const atrium=piloti&&j<5;
    const floor=atrium?2:0;
    for(let i=floor;i<floors;i++){
      const y=h+pitch*(i+(marriott?.54:.548));
      const W=span*(marriott?.728:.648);
      const T=marriott?pitch*(i===floors-1?.558:.436):pitch*.342;
      panel(u,y,.151,W,T,(i+j)%3?'#3f505c':'#586978',8+lit(i,25+j+side*21));
      if(detail||marriott||i<6){
        panel(u,y,.175,marriott?.116*span:.046,T,marriott?'#ebece6':'#655f58');
        if(detail&&(i+j)%4===0)panel(u,y+T*.35,.178,W*.98,T*.143,'#aba08e');
      }
    }
    const base=h+floor*pitch,top=H-base;
    if(marriott){
      if(detail)block(u-span*.48,base+top*.5,.226,.173,top,.289,cream);
      else panel(u-span*.48,base+top*.5,.227,.162,top,cream);
      panel(u-span*.421,base+top*.5,.17,.079,top,'#9b9b97');
    }else{
      panel(u-span*.48,base+top*.5,.12,.034,top,'#b1aa9d');
    }
    panel(u,base*.5,.122,span+.006,base,'#272522');
    panel(u,base*.486,.137,span-.104,base*.891,'#35424a',atrium?8.19:8.31);
    panel(u,base*.624,.166,span,.06,bronze);
    if(detail)panel(u,base*.47,.178,.064,base*.916,bronze);
    if(atrium){
      panel(u,h-.127,.19,span,.224,iron);
      panel(u,h-.106,.21,span*.576,.051,'#f1ae71',3);
      rect(j*span,(j+1)*span,base-.607,base,.447,'#8e8d89');
      if(j%2===0||j===bays-1){
        block(u+span*.252,base*.5,.322,.711,base,.478,cream);
        block(u+span*.252,.219,.334,.78,.438,.51,'#857a6b');
      }
    }else if(j%2===0){
      block(u-span*.39,h*.5,.313,.392,h,.496,cream);
      if(detail)panel(u,h-.43,.22,.719,.049,'#ffd398',3);
    }
  }
  if(marriott){
    band(H-.083,.166,.305,cream);
    if(!piloti)band(h+.055,.246,.826,sand);
    else rect(span*5,L,h-.068,h+.178,.826,sand);
  }else{
    band(H-.123,.246,.276,sand);
    band(h-.169,.238,.425,sand);
    for(let i=1;i<floors;i++){
      const Y=h+i*pitch;
      rect(0,L,Y-.036,Y+.036,.123,'#b5b4b1');
      if(detail)rect(0,L,Y+.042,Y+.092,.135,cream);
    }
  }
}

// A pitched staff carries the full hoist. UV.x measures distance from the
// staff on both sides so the breeze never separates the seam from the pole.
export function standard(quad,start,tip,dx,dz,colors,k,detail){
  const stick=(v,d,e)=>[start[0]+(tip[0]-start[0])*v+d,
    start[1]+(tip[1]-start[1])*v,start[2]+(tip[2]-start[2])*v+e];
  for(let i=0;i<3;i++){
    const p=(n,v)=>stick(v,.022*Math.cos(2.0944*n),.022*Math.sin(2.0944*n));
    quad(p(i,0),p(i,1),p(i+1,1),p(i+1,0),'#46413d');
  }
  const cloth=(u,v)=>{
    const wave=.145*u*Math.sin(8.7*u+v*1.98+k*1.67);
    const a=stick(.38+.593*v,dx*u-wave*dz,dz*u+wave*dx);
    a[1]-=u*(.203+.059*Math.sin(k+4*u+v));
    return a;
  };
  const slices=detail?2:1;
  for(let j=0;j<slices;j++)for(let i=0;i<3;i++){
    const l=i/3,r=(i+1)/3,b=j/slices,t=(j+1)/slices;
    const A=cloth(l,b),B=cloth(r,b),C=cloth(r,t),D=cloth(l,t),color=colors[i];
    quad(A,B,C,D,color,11,[l,b,r,t]);
    quad(D,C,B,A,color,11,[l,t,r,b]);
  }
}

// On the two secondary streets of the Transatlantique, the same cream
// stucco, green joinery and marble basement return along the mapped edges.
// The windows on these side elevations are inferred from the street front.
function transatlantique(ctx,f,side,k,lit){
  const {h,H,detail}=ctx,{panel,block,rect,band,L}=f;
  const terrace=H-1.42,pitch=(terrace-h)/3;
  const mint='#457974',limestone='#d8d0bb',stucco='#eee8db';
  band(terrace,.197,.438,stucco);
  band(h-.15,.269,.292,limestone);
  band(.508,.983,.146,'#987c73');
  rect(0,L,1,h-.32,.121,'#e1d6be',10);
  // The mapped step in the east wing turns back on itself. Keep this
  // recessed service wall blind and avoid laying windows over its neighbour.
  if(!side&&k===2)return;
  const width=!side&&k===1?L-5.294:L;
  const n=Math.max(2,Math.round(width/3.43)),span=width/n;
  for(let j=0;j<n;j++){
    const X=(j+.5)*span,W=Math.min(1.38,span*.52);
    panel(X,.48,.203,W,.314,'#332621');
    panel(X,2.25,.148,W+.214,2.224,stucco);
    panel(X,2.25,.162,W,2.056,'#335153',8.185);
    for(let i=-2;i<=2;i++)panel(X+i*W*.156,2.25,.191,.047,2.05,mint);
    for(let i=0;i<3;i++){
      const Y=h+pitch*(i+.486),T=.469*pitch;
      panel(X,Y,.127,W+.147,T+.193,limestone);
      panel(X,Y,.145,W,T,mint,8+lit(i,side*11+k*5+j));
      panel(X,Y,.163,.049,T,'#36514c');
      if(detail)panel(X,Y+.21*T,.177,W,.061,'#344942');
      if(detail)block(X,Y-T*.5,.204,W+.18,.121,.257,limestone);
      if(i===0&&j%2===0){
        block(X,Y-T*.49,.308,W+.343,.106,.461,stucco);
        panel(X,Y-.126,.546,W+.23,.057,mint);
        if(detail)for(let l=-3;l<=3;l++)panel(X+l*W/6,Y-T*.26,.545,.04,T*.369,mint);
      }
    }
  }
}
