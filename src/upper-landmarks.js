// Map dimensions always win over the number of storeys visible in a
// reference. The hotel register describes each crop and its limitations.
export const landmarks=new Set([36,45,104,141,169,310,404,479,492,13,19,20,21,34,87]);
const chalk='#f2ede4',plaster='#e6dac8',ivory='#f6f1e8',iron='#363538',
  slate='#514b46',brass='#a28257',ink='#292831',green='#254335',sides=[-1,1];
const glass=['#3b454c','#435464','#514c44','#455157','#495b68'];

function stroke(quad,x,y,u,v,z,t,colour){
  const k=.5*t/Math.hypot(u-x,v-y),a=(y-v)*k,b=(u-x)*k;
  quad([x-a,y-b,z],[u-a,v-b,z],[u+a,v+b,z],[x+a,y+b,z],colour);
}

// The street photograph of Organic Kitchen shows an asymmetric opening
// and actual diamond ironwork immediately above the slatted fascia.
function racine({w,h,H,detail,quad,block,pane,panel}){
  const pitch=(H-h-.47)/7,dx=w/4;
  for(let i=0;i<7;i++){
    const b=h+i*pitch;
    for(let j=0;j<4;j++){
      const x=(j-1.5)*dx;
      const balcony=j===3||j===0;
      const Y=b+pitch*(balcony?.435:.532),T=pitch*(balcony?.738:.447);
      panel(x,Y,.116,.788*dx,T+.106,iron);
      pane(x,Y,.133,.756*dx,T,'#494c4d',(i+j)%3===1?.438:0);
      panel(x,Y,.157,.058,T,iron);
      if(!balcony){
        block(x,b+.407,.221,dx-.11,.814,.314,chalk,10);
        if(detail&&i%2===1)panel(x-.18*dx,Y,.168,.363*dx,T,'#aa9485');
        continue;
      }
      const W=.889*dx,Z=.962;
      block(x,b+.083,.493,W,.166,.929,chalk);
      block(x,b+1.062,Z,W,.059,.054,iron);
      for(const d of sides)block(x+d*W*.49,b+.615,.529,.042,.944,.868,iron);
      panel(x,b+.956,Z,W,.037,iron);
      for(let k=-2;k<=2;k++){
        const X=x+W*.196*k;
        panel(X,b+.556,Z,.033,.832,iron);
        if(detail&&i<=2)for(const d of sides)for(const f of sides)
          stroke(quad,X,b+.561+.325*d,X+f*.23,b+.561,Z+.011,.031,iron);
      }
    }
  }
}

// Casablanca Finance City. The four towers share a white fretwork railing.
// Stagger the balcony noses and vary the growth by stack, not by frame.
function gardens({w,h,H,id,quad,panel,pane,block,detail}){
  const floors=Math.max(1,Math.round((H-h-.51)/3.17)),dy=(H-h-.51)/floors;
  const n=Math.min(8,Math.max(3,Math.round(w/3.67))),dx=w/n;
  for(let i=0;i<floors;i++){
    const b=h+i*dy,z=1.228+.13*Math.cos(id*.76+i*.83);
    const at=(t,Y,extra)=>[w*t*.5,Y,z+extra-.694*Math.pow(t,6)];
    for(let j=0;j<n;j++){
      const X=dx*(j+.5)-w*.5;
      pane(X,b+dy*.472,.138,dx-.316,dy*.777,'#41494b',((i+id+3*j)%7<2)?.64:0);
      panel(X,b+dy*.472,.157,.059,dy*.777,iron);
    }
    const steps=detail?6:4;
    for(let k=0;k<steps;k++){
      const u=2*k/steps-1,v=u+2/steps;
      const strip=(a,c,C)=>quad(at(u,b+a,0),at(v,b+a,0),at(v,b+c,0),at(u,b+c,0),C);
      strip(-.11,.168,chalk);
      strip(1.007,1.091,ivory);
      quad([w*.5*u,b-.11,.091],[w*.5*v,b-.11,.091],at(v,b-.11,0),at(u,b-.11,0),'#b2a991');
      const count=detail&&i<3?4:1;
      for(let l=0;l<count;l++){
        const a=u+l*(v-u)/count,c=a+(v-u)/count;
        for(const d of sides){
          const y=d>0?.16:1.021,t=1.181-y;
          quad(at(a,b+y-.045,.012),at(c,b+t-.045,.012),at(c,b+t+.045,.012),at(a,b+y+.045,.012),chalk);
        }
      }
      if((id+k*13+i*5)%3===1){
        const t=(u+v)/2;
        const [X,,Z]=at(t,b,.194);
        panel(X,b+.677,Z,1.541,.664,ivory);
        for(let l=-2;l<=2;l++){
          const a=Math.sin(l*8.46+i*3.1+id),U=X+l*.315;
          const y=b+.447+a*.638,t=b+1.428+.34*a;
          if(detail&&i<6)quad([U-.34,y+.033,Z+.041],[U+.256,y-.181,Z+.03],
            [U+.248,t+.212,Z+.03],[U-.412,t-.145,Z+.03],a<0?'#344d23':'#849432');
          quad([U-.087,y,Z+.068],[U+.114,y-.22,Z+.063],[U+.372,t,Z+.085],
            [U-.311,t-.174,Z+.101],l%2?green:a>0?'#68743e':'#467142');
        }
      }
    }
  }
}

// Only build the sections between the actual tenancy limits. Where
// a neighbouring shop is present the caller omits its interval.
export function landmarkWing({id,h,block,panel,pane,detail},l,r){
  const W=r-l,X=(l+r)/2;
  const masonry=id===404||id===492||id===45;
  const colour=masonry?plaster:iron;
  panel(X,h*.5,.087,W,h,colour,10);
  if(W<1.3)return;
  const n=Math.ceil(W/3.93),pitch=W/n;
  for(let j=0;j<n;j++){
    const x=l+pitch*(j+.5);
    pane(x,h*.464,.111,pitch*.865,h*.79,'#272421',j%3===0?.511:.231);
    panel(x,h*.686,.134,pitch*.88,.053,brass);
    if(detail)panel(x,h*.461,.149,.061,h*.813,iron);
    block(x-pitch*.424,h*.5,.238,.138*pitch,h,.341,colour);
    if(masonry)panel(x-pitch*.424,h*.49,.419,.066,h*.933,'#e1bf90',3);
  }
  block(X,h-.168,.327,W,.296,.591,colour);
  panel(X,h-.227,.634,W,.036,'#d0995b',3);
}

export function upperLandmark(ctx){
  const {w,h,H,id,detail,panel,pane,block,quad}=ctx;
  const cream=id===404?plaster:chalk;
  const D=H-h,c=(h+H)*.5;
  if(ctx.shop.upper.paths)returns(ctx);
  panel(0,c,.094,w,D,cream,10);
  block(0,H-.118,.252,w,.236,.459,cream);
  if(id===87){racine(ctx);return true}
  if(id===36){
    // Barceló Anfa. The street side steps back from the corner while
    // individual loggias turn toward the morning sun.
    const n=6,m=5,dx=w/m,dy=(D-.398)/n;
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const b=h+i*dy,x=dx*(j+.5)-w*.5;
      const left=x-.486*dx,right=x+.486*dx;
      const Z=i-j>2?.334:1.174;
      if((j+2*i)%3!==0)panel(x+dx*.326,b+dy*.514,.229,dx*.237,.91*dy,i%3===1?brass:"#8c4c30");
      const l=j%2?.483:Z,r=j%2?Z:.483;
      const A=Y=>[left,Y,l],B=Y=>[right,Y,r];
      pane(x,b+.519*dy,.171,.921*dx,.892*dy,'#364656',(j+i)%3?.327:.797);
      panel(x,b+.506*dy,.187,.055,.867*dy,iron);
      block(left+.086,b+dy*.5,l*.5,.155,dy,l,j%3===0?'#976348':ivory);
      quad(A(b),B(b),B(b+.133),A(b+.133),chalk);
      quad([left,b,.094],[right,b,.094],B(b),A(b),'#99826b');
      quad(A(b+.147),B(b+.147),B(b+.829),A(b+.829),'#495858',8.086);
      quad(A(b+.83),B(b+.83),B(b+.887),A(b+.887),iron);
      if(detail)panel(x,b+dy-.169,.201,.637,.067,'#edb573',3);
    }
    block(0,h+.075,.48,w,.178,.931,iron);
    return true;
  }
  if(id<30){gardens(ctx);return true}
  if(id===45){
    // Mövenpick. Three deep vertical slot windows and a stepped parapet.
    const dx=w*.228,r=dx*.419;
    for(let j=-1;j<=1;j++){
      const X=j*dx,top=H-1.161-.491*Math.abs(j);
      const n=detail?12:6;
      for(const [b,t] of [[h+.698,h+D*.315],[h+D*.38,top]]){
        pane(X,(b+t)/2,.137,r*2,t-b,'#2d6277',.18);
        for(let k=0;k<n/2;k++){
          const at=(i,d)=>[X-r*Math.cos(i*Math.PI/n),(d>0?t:b)+d*r*Math.sin(i*Math.PI/n),.138];
          quad(at(n-k,-1),at(k,-1),at(k+1,-1),at(n-k-1,-1),'#2d6277',8.18);
          quad(at(k,1),at(n-k,1),at(n-k-1,1),at(k+1,1),'#2d6277',8.18);
        }
        panel(X,(t+b)/2,.163,.039,t-b+1.9*r,iron);
        for(let y=b+.549;y<t;y+=1.385)panel(X,y,.169,2*r,.041,iron);
        for(const d of sides)block(X+d*(r+.048),(b+t)/2,.183,.086,t-b,.174,ivory);
      }
      block(X,top+r+.094,.238,dx,.178,.327,chalk);
    }
    return true;
  }
  if(id===104){jmSuites(ctx);return true}
  const cap=id===492?.94:.629;
  const n=Math.max(1,Math.min(18,Math.round((D-cap)/3.149)));
  const dy=(D-cap)/n;
  const bays=({169:4,141:5,310:6,492:5,479:3,404:10})[id]||
    Math.min(11,Math.max(3,Math.round(w/3.45)));
  const dx=w/bays;
  const stem=id===310?.136*w:id===169?.137*w:0;
  const pitch=(w-stem)/bays;
  const offset=id===310?stem:0;
  block(0,h+.164,.263,w,.247,.411,id===310||id===169||id===141?iron:cream);
  if(stem){
    const X=id===310?(stem-w)*.5:(w-stem)*.5;
    block(X,c,.382,stem,D,.599,iron);
    panel(X,c,.698,stem*.632,D-.218,id===310?'#405763':slate,id===310?8.385:0);
    if(id===169){
      const R=.26*stem;
      for(let k=0;k<6;k++){
        const a=(k-3)*Math.PI/6,b=a+Math.PI/6;
        const pt=(t,d)=>[X+d*R*Math.cos(t),H-.984+R*Math.sin(t),.714];
        quad(pt(a,-1),pt(a,1),pt(b,1),pt(b,-1),cream);
      }
    }
    for(let i=0;i<n;i++)panel(X,h+i*dy+.21,.716,stem*.658,.054,brass);
  }
  if(id===34){
    // No reliable visual match for the Palais Mirabeau. Keep the concrete
    // bands and their exact length, varying the lowered blinds by bay.
    for(let i=0;i<n;i++){
      const b=h+i*dy;
      block(0,b+.356,.436,w,.691,.783,cream);
      for(let j=0;j<bays;j++){
        const X=-w/2+dx*(j+.5);
        pane(X,b+.572*dy,.156,dx-.265,dy*.547,glass[(i+j)%5],(i+j)%4===0?.392:0);
        panel(X,b+.572*dy,.177,.083,dy*.552,iron);
        if(detail&&(i+j*13)%5===0)panel(X,b+.771*dy,.197,dx-.264,.432,plaster);
      }
    }
    return true;
  }
  for(let i=0;i<n;i++){
    const bottom=h+i*dy,Y=bottom+dy*.539;
    for(let j=0;j<bays;j++){
      const X=-w*.5+offset+pitch*(j+.5);
      const key=(i*17+j*31+id)%11;
      const colour=glass[key%5],lamp=key<3?.69:0;
      const W=pitch*(id===492?.49:id===404?.574:id===169?.817:.661);
      const T=dy*(id===492?.743:id===310?.708:.56);
      if(id===310){
        // Fold the glazed hotel bays out towards the street.
        const ridge=.876,half=W*.5;
        for(const d of sides){
          const at=(u,v)=>[X+half*u,Y+T*v,ridge-.651*Math.abs(u)];
          const a=d<0?-1:0,b=d<0?0:1;
          quad(at(a,-.5),at(b,-.5),at(b,.5),at(a,.5),colour,8+lamp+.017);
          for(const y of [-.54,.493])quad(at(a,y),at(b,y),at(b,y+.052),at(a,y+.052),iron);
          panel(X+d*half,Y,.24,.078,T,iron);
        }
        panel(X,Y,ridge+.014,.064,T,iron);
        block(X,Y-T*.58,.491,W+.058,.124,.823,cream);
        continue;
      }
      panel(X,Y,.112,W+.138,T+.132,slate);
      pane(X,Y,.134,W,T,colour,lamp);
      if(detail||id===141)panel(X,Y,.154,id===141?.161:.068,T,id===141?cream:iron);
      if(id===404||id===492){
        const z=id===492?.536:.412;
        block(X,Y-.5*T,.241,W+.366,.106,.424,ivory);
        panel(X,Y-.311*T,z,W+.289,.067,iron);
        if(detail)for(let k=-3;k<=3;k++)panel(X+k*.147*W,Y-.403*T,z,.028,.193*T,iron);
      }
    }
    if(id===141||id===492||id===404){
      block(0,bottom+.116,.246,w,.16,.381,ivory);
      if(id===404)panel(0,bottom+.148,.448,w,.046,'#f8c685',3);
    }
    if(id===479){
      block(0,bottom+.163,.376,w,.27,.652,i%3===2?brass:ivory);
      block(dx*(i%2?.54:-.54),Y,.322,.269,dy,.548,i%2?ivory:brass);
    }
    if(id===169){
      const X=(i%2?1:-1)*pitch-.5*stem;
      block(X,bottom+.5*dy,.218,.173,dy,.296,iron);
      block(-stem*.5,bottom+.27,.252,w-stem,.42,.354,ivory);
    }
  }
  if(id===141){
    const X=ctx.x0,W=ctx.shop.w;
    block(X,h+.066,.8,W,.221,1.546,ivory);
    for(const d of sides)block(X+d*W*.415,h*.5,.331,.534,h,.532,slate);
  }
  return true;
}

// Both the turns and the omitted upper-wall details share the same OSM
// edge IDs. The renderer walks the outline opposite to the survey order.
export function landmarkPlan(shop,building){
  const indices=shop.point===45?[[12,10],[8,6,4,2]]:
    shop.point===141?[[6,4],[2,0]]:shop.point===492?[[10,8],[6,4,2]]:null;
  if(!indices)return;
  const r=building.rings[0],paths=[];
  for(const path of indices){
    const pts=path.map(i=>{
      const x=r[i]-shop.x,z=r[i+1]-shop.z;
      return [shop.upper.x0-x*shop.dx-z*shop.dz,x*shop.dz-z*shop.dx];
    });
    for(let i=1;i<path.length;i++){
      const [x,z]=pts[i-1],[u,v]=pts[i];
      building.upperWalls.set(path[i-1],[[0,Math.hypot(u-x,v-z)]]);
    }
    paths.push(pts);
  }
  shop.upper.paths=paths;
}

// Miter each shared corner on the bisector of the two facade normals.
// Terminate the free ends flush with the limit of our survey.
function returns({shop,id,detail,h,H,w,quad}){
  const central=id===492,farah=id===141;
  const cap=central?.94:.629;
  const n=Math.max(1,Math.min(18,Math.round((H-h-cap)/3.149))),dy=(H-h-cap)/n;
  for(const [side,path] of shop.upper.paths.entries()){
    const last=path.length-2;
    const axis=k=>{
      if(k<0||k>last)return [1,0];
      const [x,z]=path[k],a=path[k+1][0]-x,b=path[k+1][1]-z;
      const L=Math.hypot(a,b);
      return [a/L,b/L,L];
    };
    for(let k=0;k<=last;k++){
      const [dx,dz,L]=axis(k),[x,z]=path[k];
      const mit=m=>{
        const [a,b]=axis(m);
        return (a*dz-b*dx)/(1+a*dx+b*dz);
      };
      const a=k||side?mit(k-1):0,b=k<last||!side?mit(k+1):0;
      const p=(u,y,v)=>{
        const t=u+v*(u===0?a:u===L?b:0);
        return [x+t*dx-v*dz,y,z+t*dz+v*dx];
      };
      const rect=(l,r,b,t,v,C,role=0)=>quad(p(l,b,v),p(r,b,v),p(r,t,v),p(l,t,v),C,role);
      function ledge(y,B,z,C){
        rect(0,L,y,y+B,z,C);
        quad(p(0,y,.09),p(L,y,.09),p(L,y,z),p(0,y,z),'#978774');
      }
      rect(0,L,.01,H,.094,chalk,10);
      ledge(H-.236,.236,.482,ivory);
      if(farah||central)ledge(h+.031,.176,.436,ivory);
      if(k===(side?0:last)){
        const d=side?1:-1,end=side?0:L;
        function joint(lo,hi,v,C){
          const A=[d*w/2,lo,v],B=p(end,lo,v),U=p(end,hi,v),V=[d*w/2,hi,v];
          if(side)quad(A,B,U,V,C);else quad(B,A,V,U,C);
        }
        joint(0,H,.094,chalk);
        joint(H-.236,H,.482,ivory);
      }
      const m=Math.max(1,Math.round(L/(farah?3.5:central?2.89:3.64)));
      const step=L/m;
      for(let j=0;j<m;j++){
        const X=step*(j+.5),B=step*(central?.49:farah?.661:.614);
        const l=X-B*.5,r=X+B*.5;
        rect(X-step*.411,X+step*.411,.294,h-.369,.153,ink,8.243);
        rect(X-.029,X+.029,.29,h-.369,.182,brass);
        rect(j*step+step*.017,j*step+step*.102,.036,h-.2,.333,central?plaster:slate);
        if(id===45){
          rect(j*step+.02,j*step+.176,h,H-.29,.245,'#dcd7cc');
          rect(l-.126,r+.126,h+.157,H-.639,.123,'#d3d5d2');
        }
        for(let i=0;i<n;i++){
          const Y=h+dy*(i+.539),T=dy*(central?.743:.56);
          const light=(i*17+j*31+k*23+side*13+id)%11<3;
          if(detail||central)rect(l-.057,r+.057,Y-.5*T-.062,Y+.5*T+.062,.143,slate);
          rect(l,r,Y-.5*T,Y+.5*T,.158,id===45?'#3a6576':glass[(i+j)%5],light?8.582:8.018);
          if(farah||detail)rect(X-.063,X+.063,Y-.5*T,Y+.5*T,.179,farah?chalk:iron);
          if(central){
            rect(l-.179,r+.179,Y-.5*T-.058,Y-.5*T+.06,.344,ivory);
            rect(l-.106,r+.106,Y-.32*T,Y-.32*T+.066,.438,iron);
            if(detail)for(let f=-3;f<=3;f++){
              const u=X+f*B*.139;
              rect(u-.019,u+.019,Y-.5*T,Y-.32*T,.438,iron);
            }
          }
        }
      }
      if(farah||central)for(let i=1;i<n;i++)ledge(h+i*dy+.036,.16,.437,ivory);
      if(id===45)for(let i=1;i<4;i++)ledge(H-.334-i*.265,.184,.284-i*.032,'#c7cace');
    }
  }
}

// JM Suites. Four panes of unequal length, a rooftop bar behind smoked
// glazing, and one continuous drawing around the windows. The curved
// outlines sit on the wall under the glazing and its metal frames.
function jmSuites({w,H,h,quad,panel,pane,block,detail}){
  const n=4,T=(H-h-1.566)/n;
  const graphite='#424147';
  block(0,h+.153,.39,w,.296,.73,ivory);
  pane(0,H-.827,.155,w-.61,1.076,'#253f51',.408);
  for(let k=-3;k<=3;k++)panel(k*w/7,H-.832,.177,.067,1.131,iron);
  for(let i=0;i<n;i++){
    const b=h+i*T;
    for(const [u,a] of [[-.40,.138],[-.103,.23],[.181,.119],[.389,.16]]){
      const X=w*u,Y=b+.517*T,W=a*w,B=.473*T;
      panel(X,Y,.147,W+.109,B+.141,iron);
      pane(X,Y,.158,W,B,'#385974',i%3===0?.563:.138);
      if(a>.16)panel(X,Y,.169,.046,B,iron);
      block(X,Y-.5*B,.177,W+.112,.063,.175,chalk);
    }
    const parts=detail?11:7;
    for(let k=0;k<parts;k++){
      const X=((k+.5)/parts-.5)*w;
      const Y=b+.047*T;
      const p=v=>{
        const a=v*6.2832,A=1.05*Math.cos(1.48*k+i*3.1);
        const x=.471*Math.cos(a),y=.26*Math.sin(a)+.082*Math.cos(a*3);
        return [X+x*Math.cos(A)-y*Math.sin(A),Y+x*Math.sin(A)+y*Math.cos(A)];
      };
      const steps=detail?8:5;
      for(let f=0;f<steps;f++)stroke(quad,...p(f/steps),...p((f+1)/steps),.118,.058,graphite);
      if(k<parts-1)stroke(quad,X,Y,X+w/parts,Y+.114,.115,.045,graphite);
    }
    for(const [j,u] of [-.266,.068,.282].entries()){
      const at=t=>[w*u+.337*Math.sin(6.283*t*2.35+j+i),b+t*T];
      const steps=detail?14:7;
      for(let k=0;k<steps;k++)stroke(quad,...at(k/steps),...at((k+1)/steps),.121,.064,graphite);
    }
  }
}
