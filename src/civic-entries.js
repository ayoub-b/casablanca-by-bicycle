// Entrances and elevations drawn in local metres. The west-facing glass
// inherits the same sky, street reflections and occlusion as the shop fronts.
export const civic=new Set([156,318,501,1279,99,211,278,869,1276]);
const ivory='#f1e7d4',sand='#d6b590',shadow='#302723',pine='#134b46',ash='#a69377';
const sides=[-1,1];
function nameplate(ctx,x,y,z,w,h){
  ctx.panel(x,y,z,w,h,'#ffffff',1,[.004,.196,.996,.004]);
}
function stripe({quad},x,y,u,v,z,t,C,role=0){
  const k=t*.5/Math.hypot(u-x,v-y),a=(y-v)*k,b=(u-x)*k;
  quad([x-a,y-b,z],[u-a,v-b,z],[u+a,v+b,z],[x+a,y+b,z],C,role);
}

export function portal(ctx){
  const {shop,block,panel,quad,detail}=ctx;
  const {point:id,w,h,kind}=shop;
  const mosque=kind==='mosque',beth=id===318,lourdes=id===156;
  if(id===501){
    panel(0,h/2,.055,w,h,'#f1efe6');
    panel(0,h/2,.068,w*.41,h,shadow);
    for(const s of sides){
      const x=w*.357*s;
      panel(x,h*.49,.074,2.1,h*.71,'#344042');
      for(const q of sides){
        block(x+q*.96,h*.49,.14,.12,h*.72,.19,ivory);
        block(s*w*.18+q*.22,h*.5,.763,.24,h,1.3,ivory);
      }
      for(let j=0;j<4;j++)panel(x+(j-1.5)*.49,h*.51,.081,.05,h*.66,ivory);
      block(s*.82,h*.421,.212,1.61,h*.817,.23,'#494239');
      panel(s*.82,h*.46,.335,1.41,h*.678,'#ffffff',2,s<0?[.064,.989,.5,.211]:[.5,.989,.936,.211]);
      block(s*1.72,1.743,.325,.141,2.966,.167,'#274039');
      for(let j=0;j<12;j++)panel(s*1.72,.44+j*.235,.417,.108,.188,ivory,5);
      block(x,h*.309,.241,2.33,.092,.211,'#242f33');
      for(let j=-4;j<=4;j++)panel(x+j*.236,h*.238,.348,.037,.532,'#242f33');
      block(s*.131,h*.445,.37,.036,.61,.094,'#ceb26d');
    }
    // Six dark terrazzo treads, radiating from the centre of the porch.
    for(let i=0;i<6;i++){
      const radius=w*.283-i*.102;
      const tread=(j,y,z)=>{const a=j/12-.5;return [a*2*radius,y,z-.97*a*a]};
      for(let j=0;j<12;j++){
        const Y=.023+i*.091,Z=1.83-i*.237;
        quad(tread(j,Y,Z),tread(j+1,Y,Z),tread(j+1,Y+.091,Z),tread(j,Y+.091,Z),'#25232a');
        quad(tread(j,Y+.091,Z),tread(j+1,Y+.091,Z),tread(j+1,Y+.091,Z-.261),tread(j,Y+.091,Z-.261),'#635c58');
      }
    }
    for(const side of sides){
      const X=side*w*.394;
      ctx.planter(side*w*.328,.11,.73,.68,.58,'#b49d7d',14);
      const greens=['#36472c','#6a823d','#4c622e','#627641','#2f492b'];
      ctx.shrub(X,.02,.84,2.4,1.35,greens);
      // Fan palms and low agaves frame the stairs. Fold each leaf along
      // its rib so that the sun picks out a different edge as it moves.
      for(let cluster=0;cluster<3;cluster++){
        const x=X+side*(cluster===0?.37:cluster===1?-1.07:.64);
        const y=cluster===0?1.39:.13,z=cluster===0?.62:1.26;
        if(!cluster)block(x,y/2,z,.135,y,.15,'#655337');
        const n=detail?22:14;
        for(let i=0;i<n;i++){
          const a=(i/(n-1)-.5)*2.82+.04*side;
          const L=(cluster===0?1.78:.84)*(.87+.25*Math.sin(i*37+x));
          const u=Math.sin(a),v=Math.cos(a),r=L*.073;
          const base=[x,y,z],tip=[x+u*L,y+v*L,z+.27+.16*Math.cos(i*13)];
          const mid=[x+u*L*.58,y+v*L*.58,z+.358];
          const edge=d=>[mid[0]+d*v*r,mid[1]-d*u*r,z+.214];
          quad(base,edge(1),tip,mid,greens[i%5]);
          quad(base,mid,tip,edge(-1),greens[(i+2)%5]);
        }
      }
    }
    // Pendant lantern suspended inside the porch.
    block(0,h-.21,1.07,.037,.42,.037,shadow);
    block(0,h-.61,1.07,.26,.38,.26,'#d7b57b',3);
    for(const y of [h-.42,h-.81])block(0,y,1.07,.325,.063,.325,shadow);
    for(const d of sides)block(.119*d,h-.61,1.21,.031,.36,.04,shadow);
    nameplate(ctx,-w*.355,h*.878,.28,2.32,.42);
    return true;
  }
  if(!mosque&&kind!=='worship')return false;
  const stone=beth?'#d8bf93':lourdes?ivory:['#eed9b4','#ebdfce','#f4e3bf','#dfa577'][id%4];
  const wood=beth?'#662e1e':lourdes?'#b47c49':['#134741','#59382a','#6a3523','#304d53'][id%4];
  const tile=beth?'#394743':['#195356','#324564','#457563','#76503a'][id%4];
  const W=Math.min(w*.41,h*(lourdes?.62:.5)),R=W/2,base=.19;
  const spring=h*(mosque?.538:.611),rise=Math.min(R*1.14,h-spring-.44);
  panel(0,h/2,.055,w,h,stone);
  for(let k=0;k<3;k++)block(0,.034+.061*k,.312,w-.06-k*.28,.062,.61-k*.14,'#c7b59d');
  if(lourdes){
    for(const s of sides){
      panel(s*w*.256,h*.47,.071,w*.48,h*.87,'#464039');
      for(let j=0;j<4;j++)block(s*(R+.16+j*w*.083),h/2,.27,.12,h,.462,ivory);
      for(let j=0;j<3;j++)block(s*(R+.72+j*.33),h/2,.16,.046,h,.13,'#c1b292');
      block(s*(R+.51),h*.84,.76,W*.53,.19,1.48,ivory);
    }
    block(0,h*.84,.77,W,.19,1.49,ivory);
    nameplate(ctx,0,h*.838,1.52,2.14,.176);
  }else{
    block(0,h-.106,.19,w,.212,.36,ivory);
    block(0,h-.209,.162,w,.061,.36,tile);
    const n=detail?22:14;
    const edge=(j,r,y,z)=>{
      const a=j*Math.PI/n;
      return [r*Math.cos(a)*(1+(mosque?.18:0)*Math.sin(2*a)**2),
        spring+y*(mosque?1-Math.abs(Math.cos(a))**1.35:Math.sin(a)),z];
    };
    for(let i=0;i<n;i++){
      const arc=(a,b,z,C)=>quad(edge(i,R+b,rise+b,z),edge(i+1,R+b,rise+b,z),
        edge(i+1,R+a,rise+a,z),edge(i,R+a,rise+a,z),C);
      quad(edge(i,R,rise,.137),edge(i+1,R,rise,.137),[0,spring,.137],[0,spring-.001,.137],wood);
      arc(0,.094,.219,shadow);arc(.094,.2,.234,tile);
      arc(.2,.353,.27,i%2?sand:ivory);
      if(detail)arc(.123,.153,.242,i%2?'#c2984f':ivory);
    }
    const width=Math.min(w*.23,2.07),X=(w*.5+R+.35)/2;
    nameplate(ctx,-X,h*.52,.338,Math.min(width,(w*.5-R-.37)*.86),.33);
    for(const s of sides){
      block(s*(R+.158),spring/2,.142,.32,spring,.177,tile);
      block(s*(R+.17),spring/2,.234,.113,spring,.136,ivory);
      for(const y of [.29,spring-.055])block(s*(R+.17),y,.245,.31,.169,.177,sand);
      if(beth){
        block(s*(R+.57),spring/2,.296,.25,spring,.413,ivory);
        for(let j=0;j<4;j++)panel(s*(R+.57)+.049*(j-1.5),spring/2,.505,.017,spring-.31,ash);
        block(s*(R+.57),spring,.29,.45,.17,.48,ivory);
      }
      if(w>6.1){
        block(s*X,h*.67,.22,.21,.53,.27,shadow);
        panel(s*X,h*.67,.363,.141,.32,'#f8cb82',3);
        if(detail)for(let j=0;j<5;j++)panel(s*X,h*.67+.059*(j-2),.37,.17,.014,shadow);
      }
      if(mosque){
        const W=w*.5-R-.37;
        panel(s*(w*.5-W*.5),.544,.075,W,.74,tile);
        if(detail)for(let k=0;k<Math.floor(W/.27);k++){
          const x=s*(R+.5+k*.27);
          quad([x,.32,.083],[x+.128,.535,.083],[x,.75,.083],[x-.128,.535,.083],ivory,5);
        }
      }
    }
  }
  const top=lourdes?h*.807:spring;
  panel(0,(top+base)/2,.136,W,top-base,wood);
  for(const s of sides){
    const x=s*R*.5;
    for(let j=0;j<(detail?9:4);j++)
      panel(s*R*j/(detail?9:4),(top+base)/2,.14,.012,top-base,shadow);
    for(const y of [base+.12,top-.12])panel(x,y,.158,R-.08,.087,shadow);
    if(beth||mosque){
      const Y=top*.65;
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6,b=a+Math.PI/6;
        stripe(ctx,x+R*.33*Math.cos(a),Y+R*.33*Math.sin(a),x+R*.33*Math.cos(b),Y+R*.33*Math.sin(b),.174,.043,shadow);
        if(detail)stripe(ctx,x,Y,x+R*.28*Math.cos(a),Y+R*.28*Math.sin(a),.177,.032,'#a27645');
      }
    }
    block(s*.081,.98,.195,.037,.27,.097,'#bb9051');
  }
  return true;
}

export function civicWall(ctx){
  const {id,h,H,w,x0,block,pane,panel,quad,detail,shop}=ctx;
  const t=H-h,m=h+t/2,mall=id===278,train=id===869,tech=id===1276;
  const stone=tech?'#c2af8d':id===318?'#ddbf97':'#f0e9de';
  panel(0,m,.059,w,t,stone);
  for(const [l,r] of shop.upper.wings){
    const x=(l+r)/2,W=r-l;
    panel(x,h/2,.059,W,h,stone);
    block(x,.18,.15,W,.36,.25,ash);
    if(W>1.3){
      pane(x,h*.55,.086,W-.61,h*.62,train?'#355363':'#544843',.24);
      const n=Math.floor(W/.84);
      for(let j=1;j<n;j++)panel(l+W*j/n,h*.55,.099,.063,h*.64,ivory);
    }
  }
  function lattice(x,y,W,T,n,f,C){
    pane(x,y,.122,W,T,C,.24);
    for(let j=0;j<=n;j++)block(x-W*.5+j*W/n,y,.19,.075,T,.156,detail&&j%3===0?ivory:ash);
    for(let i=0;i<=f;i++)panel(x,y-T*.5+i*T/f,.272,W,.085,ivory);
  }
  if(id===156){
    const W=Math.min(w*.72,shop.w*.95),X=x0;
    lattice(X,m,W*.65,t*.88,6,9,'#292d38');
    for(const s of sides){
      for(let j=0;j<3;j++)block(X+s*W*(.321+.062*j),m,.57+j*.11,.22,t,1+j*.21,ivory);
      block(X+s*W*.535,m,.83,.65,t,1.609,ivory);
      const a=s*W*.59,b=0,y=H-.64;
      stripe(ctx,X+a,y,X+b,H-.085,1.684,.57,ivory);
      quad([X+a,y,.07],[X+a,y,1.68],[X,H-.09,1.68],[X,H-.09,.07],ivory);
      if(w>2*W){
        const L=s<0?-w/2:X+a,R=s<0?X+a:w/2;
        if(R-L>1.4)lattice((L+R)/2,h+t*.23,R-L-.81,t*.399,5,4,'#61524b');
      }
    }
  }else if(id===501){
    const W=w*.514;
    for(const side of sides){
      lattice(side*W*.256,m,W*.228,t*.59,2,1,'#494949');
      block(side*W*.131,m,.47,.23,t*.79,.79,ivory);
    }
    for(const s of sides){
      const X=s*w*.355;
      lattice(X,m,w*.134,t*.60,2,1,'#434948');
      for(const d of [.203,.318])panel(X,h+t*d,.411,w*.154,.043,'#353131');
      for(let j=-5;j<=5;j++)panel(X+j*w*.015,h+t*.262,.41,.031,t*.147,'#353131');
      block(X,h+t*.163,.22,w*.18,.22,.346,ivory);
      block(X,H-.62,.33,w*.256,.35,.602,ivory);
    }
    // A continuous bowed balcony with a solid soffit and two fine handrails.
    const point=(i,y)=>{const a=i/16-.5;return [a*W,y,1.81-4.74*a*a]};
    for(let i=0;i<16;i++){
      const band=(y,a,c)=>quad(point(i,y),point(i+1,y),point(i+1,y+a),point(i,y+a),c);
      band(h,.51,ivory);
      for(const y of [h+.91,h+1.37])band(y,.054,shadow);
      band(H-.55,.47,ivory);
      for(const y of [H-.55,h]){
        const x0=point(i,y)[0],x1=point(i+1,y)[0];
        quad([x0,y,.057],[x1,y,.057],point(i+1,y),point(i,y),'#e1d6c1');
      }
      band(H-.583,.042,'#ad9c84');
      band(H-.115,.049,shadow);
      if(detail){
        band(h+1.23,.036,shadow);
        for(const y of [h+.91,h+1.23]){
          const a=point(i,y),b=point(i+1,y);
          const mid=[(a[0]+b[0])/2,y===h+.91?y+.182:y-.182,(a[2]+b[2])/2];
          for(const [u,v] of [[a,mid],[mid,b]])
            quad(u,v,[v[0],v[1]+.029,v[2]],[u[0],u[1]+.029,u[2]],shadow);
        }
      }
      const [x,,z]=point(i,h);
      block(x,h+.94,z,.042,.92,.048,shadow);
      quad(point(i,H-.08),point(i+1,H-.08),[x+W/16,H-.08,.057],[x,H-.08,.057],ivory);
    }
  }else if(id===1279){
    const f=Math.max(2,Math.round(t/3));
    lattice(0,m,w*.76,t*.94,4,f,'#3b4c5a');
    for(let j=0;j<f;j++){
      const Y=h+(j+.5)*t/f;
      panel(-w*.153,Y,.285,w*.155,t/f-.19,j%2?'#a5825a':'#d4b989');
      block(0,Y-t/f*.39,.398,w*.783,.29,.581,ivory);
    }
    for(const s of sides)block(s*w*.44,m,.317,w*.118,t,.612,ivory);
    block(0,H-.391,.398,w,.782,.77,ivory);
    nameplate(ctx,w*.134,H-1.28,.783,w*.417,.82);
  }else if(tech){
    for(const s of sides){
      block(s*w*.397,m,.45,w*.206,t,.81,stone);
      for(let i=0;i<5;i++)panel(s*w*.397+(i-2)*w*.029,m,.869,.014*w,t*.78,'#534e4a');
    }
    lattice(0,H-t*.221,w*.59,t*.34,9,3,'#3d6078');
    lattice(0,h+t*.189,w*.59,t*.342,9,3,'#405565');
    panel(0,m,.083,w*.59,t*.208,'#454341');
    stripe(ctx,-w*.28,m,w*.31,h+.6,1.09,.67,ivory);
  }else if(train||mall){
    const W=mall?w*.44:w*.926;
    lattice(0,m,W,t*.91,train?14:7,5,'#435367');
    block(0,H-.174,train?1.062:.29,w,.347,train?2.06:.53,ivory);
    if(mall)for(const s of sides){
      block(s*w*.36,h+.21,.35,w*.272,.451,.64,ash);
      for(let j=0;j<24;j++){
        const len=.21+Math.abs(Math.sin(j*47+id))**4*1.158;
        panel(s*w*(.235+j*.011),h+.66-len/2,.68,.013*w,len,j%3?pine:'#4a5a35');
      }
    }
    nameplate(ctx,0,H-.739,.381,Math.min(w*.45,6.8),.71);
  }else{
    const n=id===318?3:id===99?5:2,rows=Math.max(1,Math.floor(t/3.3));
    for(let j=0;j<n;j++)for(let k=0;k<rows;k++){
      const x=w*((j+.5)/n-.5),y=h+t*(k+.5)/rows;
      lattice(x,y,w/n*.62,t/rows*.67,2,2,id===211?'#35546c':'#52473b');
      block(x,y+t/rows*.357,.27,w/n*.73,.125,.451,ivory);
    }
    block(0,H-.16,.29,w,.32,.54,ivory);
  }
  return true;
}
