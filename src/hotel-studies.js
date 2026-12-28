import {cornerLobby} from './hotel-returns.js';
// The street-facing footprint is fixed by the map. Rebuild the entrance
// within that bay, projecting the roof independently of its pavement base.
export function hotelStudy(ctx){
  const {shop,quad,panel,block,plaque,planter,sign,glass,bulb,cloth,marble,
    nameUV,glassUV,white,bronze,sides}=ctx;
  const {point:id,w,h}=shop;
  if(![40,43,54,197,341].includes(id))return false;
  if(id===341&&shop.upper?.paths)return cornerLobby(ctx);
  const black='#151419',silver='#a7a5a1',milk='#f6eddc',brass='#a67f54';
  // A curved ribbon with optional soffit or top surface. Keep UVs
  // continuous across the seams of lettering and revolving glass.
  function ribbon(x,r,b,t,depth,n,color,role,rect,cap){
    const u=f=>rect&&rect[0]+(rect[2]-rect[0])*f;
    const edge=(f,y)=>[x+r*(2*f-1),y,depth(2*f-1)];
    for(let i=0;i<n;i++){
      const l=i/n,a=(i+1)/n;
      const uv=rect&&[u(l),rect[1],u(a),rect[3]];
      const A=edge(l,b),B=edge(a,b),C=edge(a,t),D=edge(l,t);
      quad(A,B,C,D,color,role,uv);
      if(cap){
        const y=cap==='top'?t:b,L=[A[0],y,.04],R=[B[0],y,.04];
        if(cap==='top')quad(D,C,R,L,color,role);
        else quad(A,L,R,B,black);
      }
    }
  }
  function round(x,b,z,r,H,c,role,n=10){
    const pos=(k,y)=>[x-r*Math.cos(Math.PI*k/n),y,z+r*Math.sin(Math.PI*k/n)];
    for(let i=0;i<n;i++)quad(pos(i,b),pos(i+1,b),pos(i+1,b+H),pos(i,b+H),c,role);
  }
  function portal(x,b,W,H,c,z=.15){
    for(const k of [-1,0,1])block(x+k*W/2,b+H/2,z,k===0?.035:.065,H,.078,c);
    for(const y of [b+.05,b+H])block(x,y,z,W,.084,.085,c);
    for(const k of sides){
      block(x+k*.123,b+1.12,z+.067,.039,.73,.079,c);
      panel(x+k*.123,b+1.12,z+.108,.011,.719,milk);
    }
  }
  function glazing(x,W,b,H,tint=white,z=.081){
    panel(x,b+H/2,z,W,H,tint,glass,glassUV);
  }
  // Diffuse backing remains visible at the edges of deep recesses.
  panel(0,h/2,.035,w,h,black);
  if(id===40){
    // Marriott. Four splayed granite risers, blue glass gable and black
    // stone cheeks enclosing the brass two-storey vestibule.
    const dark='#100f14',blue=['#253d61','#1c3455','#1b3150','#22334e'];
    const opening=w*.312;
    glazing(0,opening+.23,.36,3.54,'#dec29b');
    for(let k=0;k<4;k++){
      const arc=t=>.62-.083*k-.22*t*t;
      ribbon(0,w*.301-k*.091,k*.103,(k+1)*.103,arc,12,'#625855',0,undefined,'top');
      ribbon(0,w*.301-k*.091,k*.103+.081,(k+1)*.103,t=>arc(t)+.003,12,'#d7c8b3');
    }
    const door=opening*.776;
    block(0,3.23,.158,door+.08,1.3,.111,'#493e37');
    for(let k=-1;k<=1;k++){
      panel(k*door/3,3.23,.22,door/3-.031,1.229,k===0?'#423e3d':'#3e3a34');
      panel(k*door/3-.286,3.23,.224,.017,1.22,'#948679');
    }
    portal(0,.41,door,2.14,'#635646',.22);
    for(const s of sides){
      const X=s*w*.33,W=w*.34;
      block(X,1.557,.265,W,3.11,.439,dark);
      for(let j=0;j<5;j++)for(let k=0;k<5;k++)
        panel(X+(j-2)*W/5,(k+.5)*.622,.491,W/5-.012,.612,
          ['#201e21','#211d22','#1b191d','#242123'][(j*5+k*3)%4],marble);
      plaque(s*w*.301,2.125,.53,1.59,1.087,dark);
      block(s*door*.251,1.496,.216,.054,2.13,.052,brass);
      panel(s*door*.366,1.48,.252,door*.209,2.052,'#473728');
      panel(s*door*.365,1.065,.259,door*.208,.029,brass);
      block(s*w*.369,.294,.38,w*.178,.585,.44,'#88827b',marble);
      for(let k=0;k<2;k++){
        const x=s*w*(.33+k*.052),y=.907+.15*k;
        block(x,.692,.414,.304,.23,.33,black);
        block(x,.819,.454,.058,.191,.072,'#755744');
        for(let l=-6;l<=6;l++){
          const dx=Math.sin(l*.64+x)*.301;
          const dy=.117+.098*Math.cos(l*1.72);
          quad([x-.017,y,.5],[x+.017,y,.5],[x+dx,y+dy,.56],[x+dx*.53-.032,y+dy*.86,.512],
            ['#546539','#4b672d','#344f32'][(l+6)%3]);
        }
      }
      // The three bands above the tall lower pane step back at the head.
      const r=w*.41;
      for(let i=0;i<4;i++){
        const Y=h+.37-[0,.18,.39,.69][i],H=[.18,.21,.30,.702][i],Z=1.5+i*.059;
        const edge=(u,y,z)=>[s*u*r,y-u*(.617+i*.037),z-u*.77];
        const face=(top,base,z,c)=>{
          const a=edge(0,base,z),b=edge(1,base,z),c1=edge(1,top,z),d=edge(0,top,z);
          if(s>0)quad(a,b,c1,d,c);else quad(b,a,d,c1,c);
        };
        face(Y,Y-H,Z,blue[i]);
        if(i===3){
          const a=edge(0,Y-H+.049,Z+.008),b=edge(.94,Y-H+.088,Z+.008);
          const c=edge(.94,Y-.249,Z+.008),d=edge(0,Y-.141,Z+.008);
          if(s>0)quad(a,b,c,d,'#304970');else quad(b,a,d,c,'#274265');
        }
        face(Y,Y-.042,Z+.006,black);
        if(i===3){
          const l=edge(.018,Y-H+.049,Z+.014),r=edge(.978,Y-H+.049,Z+.014);
          const a=[l[0],l[1]+.021,l[2]],b=[r[0],r[1]+.021,r[2]];
          if(s>0)quad(l,r,b,a,'#e1aa6c',bulb);else quad(r,l,a,b,'#e1aa6c',bulb);
        }
        const a=edge(0,Y,Z),b=edge(1,Y,Z);
        const c=[b[0],b[1],.035],d=[0,Y,.035];
        quad(a,b,c,d,black);quad(a,d,c,b,black);
        for(let k=1;k<5;k++){
          const t=k/5;
          const l=edge(t,Y-H,Z+.009),u=edge(t,Y-.04,Z+.009);
          quad(l,[l[0]+.012,l[1],l[2]], [u[0]+.012,u[1],u[2]],u,'#12203a');
        }
      }
      for(let i=0;i<5;i++)panel(s*(.19+i*.29),3.124-i*.059,1.687-i*.054,.038,.021,milk,bulb);
    }
    return true;
  }
  if(id===43){
    // Royal Mansour. Full-height veined slabs, inset bronze studs,
    // a setback lobby and two uncluttered drums under the metalwork.
    const stone='#edd6bd',onyx='#373134',r=3.264;
    glazing(0,4.35,.305,3.49,'#76645c');
    portal(0,.303,2.41,2.97,black);
    for(let j=0;j<3;j++){
      const W=2*r+.39-j*.142;
      block(0,.054+.101*j,.318-.055*j,W,.106,.628-j*.11,stone,marble);
      panel(0,.07+.101*j,.637-.11*j,W,.033,'#9b7952');
    }
    for(const s of sides){
      const span=w/2-r;
      block(s*(r+span/2),h/2,.225,span,h,.39,'#836e5c');
      for(let j=0;j<4;j++)for(let k=0;k<4;k++){
        const x=s*(r+j*span/4),y=k*h/4;
        panel(x+s*span/8,y+h/8,.428,span/4,h/4,
          [stone,'#f1dfcb','#e8d0b4','#efdbc4'][(13*j+7*k)%4],marble+.25);
        if(k&&j){
          const a=[x-.063,y,.44],b=[x,y-.088,.44],c=[x+.063,y,.44],d=[x,y+.088,.44];
          quad(a,b,d,d,'#795439');quad(b,c,d,d,bronze);
        }
      }
      block(s*(r+2.151)/2,1.929,.127,r-2.151,3.84,.186,'#cbb195',marble);
      const X=s*2.347;
      for(let j=0;j<6;j++)
        round(X,.3+j*.542,.302,.298,.54,j%2?'#e7cfb1':stone,marble);
      round(X,.302,.302,.309,.092,brass);
      // Broken veins continue over the curved drum, not across the air.
      for(let j=0;j<3;j++){
        const edge=(u,off)=>{
          const a=Math.PI*(.17+.067*u);
          return [X-.304*Math.cos(a),.58+j*1.012+u*.049+.11*Math.sin(1.165*u+j*1.81+s)+off,
            .302+.304*Math.sin(a)];
        };
        for(let k=0;k<9;k++)
          quad(edge(k,0),edge(k+1,0),edge(k+1,.014+.027*(k%2)),edge(k,.023),'#b99576');
      }
      for(let k=-1;k<=1;k++){
        // Stepped bronze wall sconces flank the portal.
        const x=s*(r+1.374+k*.258),len=k===0?.772:.491;
        block(x,h-.471-len*.5,.485,.057,len,.119,'#704d35');
        for(let j=0;j<9;j++)
          panel(x,h-.471-len*(j+.5)/9,.553,k===0?.151:.101,len*.049,bronze);
        panel(x,h-.479-len,.548,.036,.093,bronze);
      }
    }
    plaque(r+1.374,1.637,.488,.729,.897,onyx);
    block(0,h-.232,.184,2*r,.465,.33,stone,marble);
    block(0,3.673,.987,2*r+.33,.224,1.91,onyx);
    for(let j=-4;j<=4;j++)block(.779*j,3.521,.964,.077,.106,1.791,black);
    block(0,3.559,1.918,2*r+.295,.024,.049,brass);
    return true;
  }
  if(id===54){
    // Ibis. The revolving door sits to the right of a glazed curtain wall.
    const C=.75,paper='#eeeff1',red='#b63327',steel='#43474a',W=w-1.11;
    panel(0,1.629,.081,W,3.257,'#809da7',glass,[.018,.789,.263,.236]);
    for(let i=0;i<6;i++)block(W*(i/5-.5),1.65,.116,.032,3.3,.055,'#566069');
    for(const y of [.53,2.31])panel(0,y,.147,W,.032,'#39444f');
    for(const s of sides)block(s*(w-.553)/2,h/2,.143,.553,h,.243,paper);
    block(0,h-.467,.145,w,.934,.248,paper);
    block((C-1.136-W/2)/2,.235,.21,W/2+C-1.136,.47,.201,paper);
    block(C,h-.421,.27,2.73,.315,.054,steel);
    plaque(C,h-.421,.349,.498,.487,red);
    // Outer arch, cylindrical glass shell, two bright jambs and turnstile.
    const depth=u=>.163+.435*Math.sqrt(Math.max(0,1-u*u));
    ribbon(C,1.009,0,2.37,depth,16,'#a8b1bc',glass,glassUV);
    for(const y of [.03,1.158,2.347])ribbon(C,1.013,y,y+.044,u=>depth(u)+.008,16,silver);
    ribbon(C,1.015,2.388,2.568,u=>depth(u)+.023,16,'#797471');
    for(const k of [-1,-.68,0,.68,1]){
      const x=C+k*1.009;
      block(x,1.208,depth(k),.052,2.416,.11,k===0?black:silver);
      panel(x+.01,1.208,depth(k)+.057,.011,2.416,white);
    }
    const shade=u=>1.527-1.368*u**4;
    ribbon(C,2.408,2.561,3.073,shade,16,steel,0,undefined,'bottom');
    ribbon(C,2.408,3.076,3.092,shade,16,'#7b8286');
    ribbon(C,2.408,2.538,2.559,shade,16,'#29292d');
    for(const s of sides){
      for(const z of [.176,.447]){
        const x=C+s*(z<.3?1.912:2.141);
        round(x,.05,z,.093,2.514,red);
        round(x,.043,z,.099,.063,'#7c3023');
      }
    }
    block(0,.026,.295,w,.052,.588,'#9b998f');
    // Red fabric sling chairs seen through the left bay.
    for(const x of [-2.814,-2.131]){
      const A=[x-.253,.215,.451],B=[x+.253,.215,.451];
      quad(A,B,[x+.253,.876,.175],[x-.253,.876,.175],red,cloth);
      for(const s of sides){
        const X=x+s*.271;
        quad([X-.015,.057,.56],[X+.014,.057,.56],[X+.014,.901,.172],[X-.015,.901,.172],silver);
        quad([X-.021,.063,.193],[X+.021,.063,.193],[X+.021,.387,.55],[X-.021,.387,.55],silver);
      }
    }
    // Low fabric hammock with two tubular stays.
    for(const s of sides){
      const X=-2.356+s*.79;
      quad([X-s*.37,.075,.489],[X-s*.324,.075,.49],[X+.031,.822,.59],[X-.008,.822,.59],steel);
    }
    const sling=(u,t)=>[-2.356+u*.76,.268+.492*u*u+t,.603-.069*u*u];
    for(let j=0;j<12;j++){
      const l=j/6-1,r=l+1/6;
      for(let k=0;k<3;k++)quad(sling(l,k*.037),sling(r,k*.037),sling(r,(k+1)*.037),sling(l,(k+1)*.037),
        ['#702220','#b33e2b','#dd5d36'][k],cloth);
    }
    return true;
  }
  if(id===197){
    // Delta Atlas. Stone piloti and a concave blue fascia. The right
    // opening is a shaded passage rather than a second shop window.
    const C=-1.273,stone='#c5bcae',dark='#343737',pale='#e9e9e2',pc='#d9d4c9';
    glazing(C,3.52,.083,2.564,'#95a2a3');
    portal(C,.089,2.46,2.234,dark);
    block(C,2.58,.121,3.643,.105,.113,dark);
    block(0,.042,.303,w,.084,.602,'#8f9090');
    block(0,2.968,.145,w,.638,.209,stone,marble);
    for(const [x,W] of [[-4.109,2.191],[1.121,1.24],[4.724,1.09]]){
      block(x,1.344,.153,W,2.642,.174,stone,marble);
      for(let j=1;j<=6;j++)panel(x,j*.47,.244,W,.021,dark);
      for(let j=-1;j<=1;j++)panel(x+j*W*.277,1.625,.245,.011,3.25,'#958f82');
    }
    for(const k of [-1,0,1]){
      const x=-4.404+k*.395;
      panel(x,1.51,.255,.313,1.812,'#53636b',glass,[.531,.91,.716,.392]);
    }
    for(let k=0;k<4;k++){
      const W=.487,x=1.992+k*.552;
      panel(x,1.319,.072,W,2.639,'#292a29');
      panel(x,1.574,.076,.359,1.89,'#22231f');
      panel(x,.337,.078,W,.017,'#958f82');
      panel(x,2.469,.078,W,.067,'#504a46');
    }
    for(let k=0;k<5;k++){
      const y=2.27+.166*k;
      panel(2.956,y,.338,1.092+.321*k,.132,k%2?'#393735':'#191818');
    }
    const curve=t=>.981+.612*Math.sin(t*2.7)**2;
    ribbon(0,w/2,3.191,h,curve,22,pale,0,undefined,'bottom');
    ribbon(0,w/2,h-.121,h-.031,t=>curve(t)+.01,22,'#acaa9d');
    ribbon(0,1.707,3.204,3.807,t=>curve(3.414*t/w)+.014,10,white,sign,nameUV);
    for(const x of [-3.974,-.337,2.292,4.331]){
      const z=x>4?.242:.379;
      round(x,.083,z,.213,3.11,pc,marble);
      for(let j=0;j<4;j++)round(x,.583+j*.793,z,.221,.026,'#777069',0,10);
      for(let j=0;j<2;j++)round(x,.135+j*3,z,.231,.062,stone);
    }
    return true;
  }
  // Prince de Paris. Rounded dark corner and floating white lettering band.
  const skirt=t=>(.132+.405*(1-t*t)),outer=t=>1.38-.973*t*t;
  ribbon(0,2.347,.185,3.047,skirt,14,'#5d6b77',glass,glassUV);
  portal(0,.183,1.865,2.369,black,.529);
  block(0,.087,.308,w,.174,.609,'#373132');
  for(const s of sides){
    const W=w/2-2.37;
    panel(s*(2.344+W/2),1.519,.081,W,2.587,'#565260',glass,
      s===1?[.742,.955,.985,.202]:[.017,.951,.269,.211]);
    for(let j=0;j<5;j++)block(s*(2.347+W*j/4),1.618,.139,.034,2.778,.079,black);
    for(let j=1;j<=3;j++)block(s*(.384+j*.482),1.617,skirt((.384+j*.482)/2.347),.049,2.875,.063,black);
    block(s*(2.349+W/2),2.971,.158,W,.44,.227,black);
    for(let j=0;j<2;j++)planter(s*(2.101+.871*j),.18,.426,.45,.528,black,16);
  }
  block(0,h-.564,.167,w,1.127,.287,'#f1ece2');
  ribbon(0,2.669,2.893,3.373,outer,14,white,sign,nameUV,'bottom');
  ribbon(0,2.669,2.853,2.894,outer,14,black);
  for(const s of sides){
    const x=s*1.452;
    block(x,h-.272,.43,.383,.548,.459,'#eeeadf');
    panel(x,h-.271,.67,.308,.389,'#afa89f');
    for(let k=0;k<4;k++){
      const X=s*(2.505+.527*k);
      const flag=s<0?[['#ac1b2b'],['#ede6dc'],['#1b1716','#ac1a1e','#e7b33d'],['#147383']][k]:
        [['#ad1d27'],['#b75557'],['#b2848f'],['#ded0c2']][k];
      const P=(u,v)=>[X+s*(.296*u+.377*v),3.049+.659*u-.169*v-.072*Math.sin(v*Math.PI),
        .34+.623*u+.083*v+.065*Math.sin(u*4.86+v*1.37+k)];
      const A=P(0,0),B=P(1,0);
      const a=[A[0]-.024,A[1],A[2]],b=[B[0]-.024,B[1],B[2]];
      quad(A,B,b,a,black);quad(a,b,B,A,black);
      for(let j=0;j<flag.length;j++){
        const l=.22+.78*j/flag.length,r=.22+.78*(j+1)/flag.length;
        for(let m=0;m<3;m++){
          const a=P(l,m/3),b=P(r,m/3),c=P(r,(m+1)/3),d=P(l,(m+1)/3);
          quad(a,b,c,d,flag[j],cloth);quad(d,c,b,a,flag[j],cloth);
        }
      }
      if(s<0&&k===1){
        const [u,v,z]=P(.61,.5);
        round(u,v-.066,z+.03,.062,.133,'#ad2027');
      }
    }
  }
  return true;
}

// Hotel lettering occupies the same top strip as every shop in the street.
// Draw in the aspect ratio of the finished plaque, even for the small bronze M.
export function hotelMarquee(g,shop){
  const id=shop.point;
  if(![40,43,54,197,341].includes(id))return false;
  const H=100,W=({40:144,43:81,54:103,197:568,341:1112})[id];
  g.save();
  g.scale(384/W,88/H);
  g.beginPath();g.rect(0,0,W,H);g.clip();
  const grad=g.createLinearGradient(0,0,W,H);
  const [a,b]=({40:['#1c1b20','#141219'],43:['#322e34','#201f29'],
    54:['#d34537','#a6201f'],197:['#4159a0','#283278'],341:['#e8e3d6','#fcf5e8']})[id];
  grad.addColorStop(0,a);grad.addColorStop(1,b);
  g.fillStyle=grad;g.fillRect(0,0,W,H);
  function word(label,x,y,w,h,color,face='600 55px Alexandria, sans-serif'){
    g.save();
    g.font=face;g.textAlign='center';g.textBaseline='alphabetic';
    const m=g.measureText(label),A=m.actualBoundingBoxAscent||42,D=m.actualBoundingBoxDescent||0;
    g.translate(x,y);
    g.scale(w/m.width,h/(A+D));
    g.fillStyle='#160d1099';g.fillText(label,1,(A-D)/2+1.6);
    g.fillStyle=color;g.fillText(label,0,(A-D)/2);g.restore();
  }
  function poly(color,...p){
    g.beginPath();g.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    g.closePath();g.fillStyle=color;g.fill();
  }
  if(id===40){
    poly('#c92032',46,10,60,7,82,57,68,57,58,33,51,50,45,56,31,56,36,51,41,49,54,25);
    poly('#b21930',66,14,79,10,99,57,85,57);
    word('M A R R I O T T',72,68,123,12,'#f3ede4');
    word('C A S A B L A N C A',72,85,104,10,'#ded1c1');
  }else if(id===43){
    const gold='#d7aa70';
    poly(gold,27,19,34,19,34,21,36,21,36,23,38,23,38,25,40,25,40,27,
      42,25,44,25,44,23,46,23,46,21,48,21,48,19,54,19,54,54,46,54,46,44,
      44,41,41,39,39,39,36,42,35,45,35,54,27,54);
    word('ROYAL MANSOUR',40.5,68,69,7,gold);
    word('C A S A B L A N C A',40.5,80,40,3.8,gold);
  }else if(id===54){
    word('ibis',51.5,45,77,39,'#fff6f1','700 56px Arial,sans-serif');
    word('H O T E L S',51.5,77,33,6,'#ffe5d9');
  }else if(id===197){
    for(let j=0;j<2;j++){
      const x=22+19*j;
      poly('#dea275',x,74,x+27,28,x+54,74,x+47,74,x+27,42,x+7,74);
    }
    word('HÔTEL DELTA ATLAS',322,52,425,42,'#e6e9f4');
  }else{
    word('PRINCE DE PARIS',556,51,927,47,'#271d1c','italic bold 60px Georgia,serif');
  }
  g.restore();
  return true;
}

// Suggest what is visible through each lobby, without claiming an interior
// survey. Reuse the lower part of the window atlas and its live reflections.
export function hotelInterior(g,shop){
  const i=shop.point;
  if(![40,41,43,54,197,341].includes(i))return false;
  g.save();
  g.beginPath();g.rect(0,0,512,384);g.clip();
  const fill=(c,...p)=>{g.fillStyle=c;g.fillRect(...p)};
  const band=(y,h,a,b,c)=>{
    const m=g.createLinearGradient(0,y,0,y+h);
    m.addColorStop(0,a);m.addColorStop(.52,b);m.addColorStop(1,c);
    return m;
  };
  const path=(c,x,y,...p)=>{
    g.beginPath();g.moveTo(x,y);
    for(let n=0;n<p.length;n+=2)g.lineTo(p[n],p[n+1]);
    g.closePath();g.fillStyle=c;g.fill();
  };
  const glow=(x,y,r,c)=>{
    const m=g.createRadialGradient(x,y,0,x,y,r);
    m.addColorStop(0,c);m.addColorStop(1,'#e4b87200');
    fill(m,x-r,y-r,2*r,2*r);
  };
  function oval(c,x,y,w,h){
    g.beginPath();g.ellipse(x,y,w,h,0,0,2*Math.PI);
    g.fillStyle=c;g.fill();
  }
  const warm='#fff2ca',deep='#181618';
  fill(deep,0,0,512,384);
  if(i===41){
    // Through the bowed atrium. A recessed gallery on the mezzanine,
    // a pair of tall piers, pendant lights and lounge seating below.
    fill(band(0,171,'#313641','#c07e3f','#673a1c'),0,0,512,170);
    fill(band(170,214,'#31221e','#945425','#2b1d16'),0,170,512,214);
    for(const x of [51,115,209,279,382,443]){
      fill('#4b3825',x,10,2,70);
      glow(x,83,42,'#ffb04ee8');
      oval('#fff1b1',x,82,6,3);
      fill('#c98635',x-11,86,22,33);
    }
    for(const y of [83,123])fill('#462e1e',0,y,512,5);
    for(let i=0;i<32;i++)fill('#51331c',i*16,83,2,40);
    fill('#765336',0,127,512,26);
    fill('#2e1f19',0,154,512,9);
    for(const x of [0,336]){
      fill('#272127',x,189,174,116);
      fill('#af5520',x+8,216,157,72);
      fill('#6d261d',x+19,248,134,48);
      fill('#b54e24',x+15,279,142,21);
      fill('#ce9652',x,318,173,9);
      glow(x+86,208,53,'#ffb5509e');
    }
    for(const x of [137,339]){
      fill('#28252a',x-5,0,48,322);
      fill('#816547',x,23,34,296);
      fill('#ceab78',x,34,3,259);
      fill('#45404a',x,239,34,81);
    }
    fill('#312323',187,208,135,115);
    fill('#985739',202,252,110,52);
    for(let x=208;x<306;x+=8)fill('#ca8051',x,254,3,50);
    fill('#ebc887',196,247,120,6);
    path('#663127',197,322,315,322,355,384,146,384);
    for(const x of [25,103,198,311,395,486]){
      glow(x,177,22,'#ffac34a8');oval(warm,x,177,5,2);
    }
  }else if(i===40){
    // Marriott. Amber vestibule with bronze, pale green glass fins and
    // warm light spilling onto the dark central carpet.
    fill(band(90,250,'#2e2119','#bd713d','#673417'),0,88,512,247);
    fill(band(282,110,'#bc8854','#f1cd9b','#867153'),0,282,512,110);
    path('#302324',204,283,303,283,364,384,146,384);
    fill('#472b20',151,144,210,120);
    fill('#a85e35',164,155,182,98);
    for(let k=0;k<8;k++)fill('#70391c',180+k*22,156,2,96);
    for(const x of [44,183,321,456]){
      fill('#493326',x-11,93,29,206);
      fill('#9cbaa6',x-8,132,22,157);
      fill('#c4ddba',x-8,132,4,157);
      fill('#f7aa51',x-13,111,33,12);
      glow(x,119,42,'#ffb448ab');
    }
    for(const y of [81,154])for(let n=0;n<9;n++){
      const x=38+55*n;
      glow(x,y,20,'#ffc079bc');oval(warm,x,y,3.8,2.4);
    }
    fill('#432519',199,240,114,42);fill('#f5ce93',197,237,118,5);
    for(let j=0;j<7;j++)fill('#c49860',207+j*16,248,3,33);
    oval('#3b2218',256,222,10,16);
    for(let n=0;n<14;n++)oval(n%2?'#eea34f':'#a02f24',256+20*Math.sin(n*2.39),207+10*Math.cos(n*4.2),5,5);
  }else if(i===43){
    // Royal Mansour. Smoke glass with veined stone returns and a
    // suspended cluster of illuminated drops over an off-axis table.
    fill(band(0,384,'#251d19','#514235','#120f10'),0,0,512,384);
    fill(band(292,92,'#806446','#3b3124','#a17e52'),0,292,512,92);
    for(const x of [23,389]){
      fill('#836546',x,40,101,266);
      for(let n=0;n<5;n++){
        const y=55+n*49;
        path('#5c463c',x,y,x+51,y+27,x+101,y+21,x+99,y+23,x+53,y+30);
      }
      fill('#1d1b19',x-7,35,15,286);fill('#aa8958',x+6,35,2,286);
    }
    for(let j=0;j<9;j++)fill(j%2?'#35281d':'#4a3723',133+j*28,59,26,209);
    for(let j=0;j<23;j++){
      const x=245+Math.sin(j*2.39)*79,y=85+j*2.74+14*Math.cos(j);
      fill('#ac8a56',x,0,1.3,y);glow(x,y,22,'#ffb25493');oval(warm,x,y,2,8);
      fill('#dfc38539',x,322+j%3*8,2,34);
    }
    oval('#211d18',293,279,82,9);fill('#5b4023',276,230,31,48);
    oval('#b7976d',293,227,87,9);oval('#e2cfad',293,223,88,7);
    oval('#443020',293,209,13,16);
    for(let n=0;n<20;n++)oval(n%2?'#9c7d52':'#c3ab84',293+28*Math.sin(n*4),182+15*Math.cos(n),5,6);
    fill('#13171953',0,0,512,384);
  }else if(i===54){
    // Ibis. Blue sky, white office blocks and a fan palm reflected in
    // the outer glazing. The centre of the tile serves the revolving door.
    fill(band(0,384,'#90bcd9','#57798d','#1b2932'),0,0,512,384);
    for(let j=0;j<6;j++){
      const x=j*103-33,y=42+j*18;
      fill('#a5b1b2',x,y,103,198);
      for(let n=0;n<4;n++)for(const p of [x+6,x+41,x+74])
        fill('#344c59',p,y+11+n*49,24,36);
    }
    fill('#10212eab',0,156,512,228);
    for(let n=0;n<25;n++){
      const a=n*2.41;
      path('#263b35',67,114,71+92*Math.cos(a),116+66*Math.sin(a),62,126);
    }
    path('#252c31',57,121,68,124,99,373,81,373);
    fill(band(34,308,'#293238','#35271f','#4b4844'),153,33,216,310);
    for(const x of [165,211,297,344]){
      fill('#929795',x,49,6,284);fill('#cedbd3',x,49,1,284);
      glow(x+7,80,24,'#ffd8a973');oval(warm,x+7,80,6,3);
    }
    fill('#a43b2c',219,229,79,34);fill('#131a1c',207,264,103,9);
    fill('#ffffff48',149,192,218,8);
  }else if(i===197){
    // Delta Atlas. Street reflected in the dark glass of the entry.
    fill(band(0,384,'#374653','#181e24','#494849'),0,0,512,384);
    path('#535358',0,112,319,69,512,88,512,206,0,207);
    for(let n=0;n<13;n++){
      const x=n*41-6;
      fill('#232930',x,104+Math.abs(x-302)*.12,26,41);
    }
    fill('#15161c',0,199,512,86);
    for(let j=0;j<4;j++)fill('#808180',j*142+12,143,12,140);
    fill('#474144',0,281,512,31);
    path('#24292d',0,345,325,299,512,300,512,324,0,362);
    fill('#626467',97,138,4,185);fill('#8c9596',402,117,6,182);
    fill('#07090662',0,0,512,384);
  }else{
    // Prince de Paris. Dark low lobby, deep red bench, side lights and a
    // glazed bar behind the right-hand window.
    fill(band(0,380,'#0e1114','#272327','#16171a'),0,0,512,384);
    fill('#141316',120,84,252,205);fill('#402421',174,124,139,145);
    for(let j=0;j<14;j++)fill('#241413',174+j*10,126,4,144);
    fill('#6d342b',133,236,117,52);fill('#34241f',124,282,143,16);
    fill('#4b423a',396,64,96,212);
    for(let j=0;j<4;j++){
      for(let k=0;k<8;k++)fill(k%3?'#1a2e29':'#714c2c',401+k*11,78+j*45,7,30);
      fill('#aa8964',396,108+j*45,96,4);
    }
    for(const x of [42,104,271,325,467]){
      const y=x%51+94;
      fill('#815439',x,0,1,y);glow(x,y,50,'#dfa45399');
      oval('#d99851',x,y,12,14);oval(warm,x,y+5,9,7);
    }
    for(let n=0;n<6;n++)fill('#16293076',n*88,62,69,271);
  }
  fill(band(0,384,'#06080b6c','#1d202605','#1413174f'),0,0,512,384);
  g.restore();
  return true;
}
