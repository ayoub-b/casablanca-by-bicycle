// Measured against the shop bays, not the full building footprint. Only the
// street register is photographed at Rif, Lutetia, Eden and the two cafés.
// Repeat their visible materials and rhythms conservatively above the crop.
export const heritageIds=[108,144,186,254,285,428,497,725,861];
export const narrowIds=[144,285,428,497];
const stone=10,iron='#322f2c',sides=[-1,1];
const glass=['#3c4748','#495359','#465153','#565854','#394244'];
const ivory='#ebe4d6';

export function upperHeritage(c){
  if(!heritageIds.includes(c.id))return false;
  const {id,w,h,H,block}=c;
  const plaster=id===285?'#8a4240':id===725?'#705345':id===144?'#c2af96':ivory;
  block(0,(h+H)*.5,.05,w,H-h,.12,plaster,stone);
  if(id===108)bondi(c);
  if(id===285)sekkat(c);
  if(id===861)eden(c);
  if(id===144)rif(c);
  if(id===428)lutetia(c);
  if(id===497)fish(c);
  if(id===254)fleurs(c);
  if(id===186||id===725)apartments(c);
  return true;
}

// Tilting hopper lights: leave an actual opening visible below, with the
// interior in shadow and a narrow, differently oriented reflection outside.
function hopper({panel,quad,detail},x,y,z,W,H,depth){
  panel(x,y,z,W,H,'#242932');
  const a=[x-W/2,y-H/2+.065,z+depth],b=[x+W/2,y-H/2+.065,z+depth];
  const d=[a[0],y+H/2,z+.02],c=[b[0],d[1],d[2]];
  const inset=(p,s)=>[p[0]+s*(detail?.029:0),p[1],p[2]];
  quad(inset(a,1),inset(b,-1),inset(c,-1),inset(d,1),'#64615b',8);
  if(!detail)return;
  quad([a[0],a[1]-.035,a[2]], [b[0],b[1]-.035,b[2]],b,a,'#504c43');
  for(const [p,q] of [[a,d],[b,c]]){
    const t=p[0]<x?.029:-.029;
    const r=[p[0]+t,p[1],p[2]],s=[q[0]+t,q[1],q[2]];
    if(t>0)quad(p,r,s,q,iron);
    else quad(r,p,q,s,iron);
  }
}

// Bondi. The open sashes are offset from one another, two over the café
// and one a storey higher. The warm reflected block breaks across the grid.
function bondi(c){
  const {w,h,H,block,panel,pane,quad,detail}=c;
  const W=w*.79,X=-w*.024,Y=h+.235,T=H-Y-.29,U=W/9,V=T/8;
  block(X,Y+T/2,.276,W+.095,T,.34,'#5e554d');
  for(let j=0;j<8;j++)for(let i=0;i<9;i++){
    const x=X+(i-4)*U,y=Y+V*(j+.5);
    if((j===1&&(i===1||i===4))||(j===4&&i===4)||(j===6&&i===7)){
      hopper(c,x,y,.458,U-.038,V-.034,.34);
    }else{
      const k=(i*17+j*7)%11;
      const warm=j<[2,3,3,4,4,4,3,2,2][i];
      const tint=warm?['#ecdcba','#bbaa8c','#dbcca8']:['#829dbd','#6588b3','#698bb4'];
      pane(x,y,.457,U-.036,V-.033,tint[k%3],(i<4&&j===4)||(i>5&&j===1)?.48:0);
      if(detail&&warm){
        // A foreshortened cornice and shaded reveals seen across joints.
        // Slight pitch discrepancies break up its reflection panel by panel.
        const b=y+V*(.31-.048*i)+.009*k,a=x-.48*U,d=x+.48*U;
        const edge=(X,Y)=>[X,Y-.078*(X-x),.465];
        quad(edge(a,b-.112),edge(d,b-.112),edge(d,b),edge(a,b),'#9c8b73',8);
        quad(edge(a,b),edge(d,b),edge(d,b+.054),edge(a,b+.054),'#fff3d4',8);
        if(j<3)panel(x+(k%4-2)*.077,b-.328,.464,U*.442,.343,'#827c71',8);
      }
    }
  }
  for(const s of sides){
    const A=(w-W)*.5-s*X,x=s*(w-A)*.5;
    block(x,Y+T/2,.164,A,T,.106,'#d9c8a9',stone);
    for(let i=0;i<3;i++){
      const y=Y+T*(i+.54)/3;
      panel(x,y,.225,A*.725,T*.246,'#665b48');
      pane(x,y,.234,A*.725-.09,T*.246-.13,'#686d6b',i===1?.4:0);
      if(detail){
        panel(x,y-.23,.247,A*.725,.04,'#d0b998');
        block(x,y-T*.123,.273,A*.756,.071,.135,'#baaa91',stone);
      }
    }
  }
  block(0,H-.145,.296,w,.29,.388,'#e1cfb1',stone);
  block(0,h+.1175,.3,w,.235,.395,'#c7b89e',stone);
  if(!detail)return;
  for(let i=0;i<=9;i++)block(X+(i-4.5)*U,Y+T*.5,.473,.029,T,.046,'#7c7467');
  for(let j=1;j<8;j++)panel(X,Y+V*j,.489,W,.021,'#a39175');
  condenser(c,-.443*w,h+.61,.261);
}

// Four tall fins and the roof blade continue exactly the shafts set out by
// heritageStudy. Full-height spandrel glass, curtain-wall transoms, narrow
// punched windows in the oxide-red wings, limestone and ochre entrance.
function sekkat(c){
  const {w,h,H,pane,block,panel,detail}=c;
  const W=.572*w,L=-.394*w,F=W/4,T=H-h-.49,Y=h+T*.5;
  for(let i=0;i<4;i++){
    const x=L+(i+.5)*F,U=F-.295;
    panel(x,Y,.134,U+.12,T,'#3f4040');
    for(let j=0;j<4;j++){
      const y=h+T*j/4,V=T/4;
      for(let k=0;k<4;k++){
        const X=x+(k-1.5)*U/4;
        const tint=['#587f83','#689895','#67949a','#598789'][(k+j+i*3)%4];
        pane(X,y+V*.613,.146,U/4-.024,V*.754,tint,(i===1&&j===0)||(j===2&&i>1)?.58:0);
        pane(X,y+V*.115,.146,U/4-.024,V*.192,'#497674');
      }
      panel(x,y+V*.739,.16,U,.027,'#34393b');
      if(detail){
        block(x,y+V*.229,.168,U,.033,.049,'#514f47');
        panel(x,y+V*.018,.163,U,.019,'#938c7d');
      }
    }
    if(detail)for(let k=-1;k<=1;k++)block(x+k*U/4,Y,.163,.025,T,.055,'#494744');
  }
  for(let j=0;j<=4;j++){
    const x=L+F*j,end=j===0||j===4,B=end?.202:.345;
    block(x,Y,.221,B,T,.226,end?'#ede2c9':'#8c3938',stone);
    if(!detail)continue;
    panel(x-B/2+.016,Y,.339,.032,T,end?'#c1ad94':'#692d2e');
    if(!end)for(let k=1;k<16;k++)panel(x,h+T*k/16,.341,B,.014,'#6f302c');
  }
  for(const s of sides){
    const x=w*(s<0?-.449:.246);
    for(let i=0;i<3;i++){
      const y=h+T*(i+.49)/3;
      panel(x,y,.121,w*.057,.788,'#452a29');
      pane(x,y-.04,.131,w*.046,.577,'#364448',i===0&&s<0?.36:0);
      panel(x,y-.04,.149,.025,.59,'#957566');
      if(detail)block(x,y-.368,.167,w*.059,.054,.107,'#b4957c');
    }
  }
  block(w*.385,(h+H)*.5,.214,w*.143,H-h,.206,'#eae0ca',stone);
  // Replace the low shop-only title with the high ochre pavilion, its
  // bilingual stone tablet and the deep shadow of the covered entrance.
  const E=w*.336,B=w*.273,cap=h+T*.218,bottom=2.246;
  block(E,(cap+bottom)/2,.481,B,cap-bottom,.81,'#e4be7f',stone);
  block(E,cap+.047,.535,B+.083,.094,.888,'#eed0a0',stone);
  panel(E,bottom+(cap-bottom)*.55,.891,B*.949,(cap-bottom)*.806,'#ffffff',1,[.005,.196,.995,.004]);
  panel(E,bottom/2,.61,B,bottom,'#171a1c');
  for(const side of sides){
    const x=E+side*(B/2-.121);
    block(x,bottom/2,.594,.244,bottom,.58,'#ecd19c',stone);
    pane(E+side*B*.217,1.02,.632,B*.408,1.932,'#292521',side<0?.29:0);
    if(detail){
      panel(x-side*.133,bottom/2,.875,.046,bottom,'#9b7955');
      panel(E+side*B*.214,1.01,.653,.036,1.923,'#977854');
      panel(E+side*.079,1.06,.676,.023,.517,'#d7b78d');
    }
  }
  block(E,bottom-.087,.71,B-.404,.174,.322,'#513a2b');
  if(detail)block(E,bottom-.129,.935,B-.366,.055,.16,'#c7ae83');
  if(detail){
    for(const s of sides)panel(E+s*B*.474,(cap+bottom)/2,.898,.029,cap-bottom,'#c7a578');
  }
  block(L+W*.5,H-.245,.274,W+.412,.49,.332,'#ece0c5',stone);
  panel(L+W*.5,H-.457,.446,W+.412,.064,'#ad9c84');
  if(detail){
    for(let i=1;i<8;i++)panel(w*.385,h+(H-h)*i/8,.322,w*.143,.016,'#b8ab96');
    for(let j=1;j<6;j++)panel(L+W*j/6,H-.245,.451,.017,.49,'#b8ab96');
  }
}

function eden(c){
  const {w,h,H,block,panel,pane,detail}=c;
  const U=w/3,V=(H-h-.42)/3,W=U-.57,A=V*.594;
  for(let j=0;j<3;j++){
    const y=h+j*V+.42;
    for(let i=0;i<3;i++){
      const x=U*(i-1),B=W/3;
      panel(x,y+A/2,.13,W+.19,A+.206,'#b4a899',stone);
      panel(x,y+A/2,.141,W+.088,A+.09,'#423f3a');
      for(let k=-1;k<=1;k++){
        const X=x+k*B;
        pane(X,y+.32*A,.153,B-.044,A*.637,glass[(j+i+3+k)%5],(i===2&&j===1)?.54:0);
        if(k===1&&(j+i)%3===1)hopper(c,X,y+A*.84,.155,B-.057,A*.307,.246);
        else pane(X,y+.84*A,.153,B-.044,A*.303,'#4c5153');
        if(!detail)continue;
        if((k===-1&&i===0)||k===1&&j===2){
          const Y=y+A*.233;
          panel(X,Y,.164,B-.049,A*.418,'#8e8379');
          for(let n=0;n<6;n++)panel(X,Y+.125*(n-2.5),.17,B-.06,.021,'#625850');
        }
        panel(X,y+A*.84,.187,.028,A*.308,'#c2b8a6');
      }
      for(const s of sides){
        panel(x+s*B/2,y+A/2,.18,.046,A,'#b6ad9e');
        if(detail){
          block(x+s*(W+.21)/2,y+A/2,.193,.139,A+.22,.165,'#e4dbca',stone);
          panel(x+s*(W-.021)/2,y+A/2,.181,.045,A,'#93897e');
        }
      }
      panel(x,y+A*.659,.196,W,.079,'#c3b9ab');
      block(x,y-.068,.192,W+.242,.131,.163,'#c4baaa',stone);
      if(detail){
        block(x,y+A+.05,.177,W+.273,.087,.134,'#dcd0bb',stone);
        for(let k=0;k<6;k++){
          const D=.031+Math.sin(k*7+i)*.017;
          panel(x+W*(k/6-.426),y-.138-D,.121,.046,2*D,'#b7a99a');
        }
      }
    }
    panel(0,y+V*.803,.118,w,.028,'#c3b4a2');
  }
  block(0,H-.145,.242,w,.29,.27,'#eee5d9',stone);
  if(detail){
    const x=-w*.214;
    block(x,6.237,.296,1.04,.04,.48,'#635d53');
    for(const s of sides)block(x+s*.43,5.888,.24,.055,.871,.25,'#494741');
    for(const X of [x+.726,x+.993])block(X,5.227,.797,.043,1.995,.046,'#6f685f');
    for(const y of [4.261,5.208,6.21])block(x+.859,y,.796,.325,.043,.039,'#776b59');
    // Triangulated back stays and the rods holding the small snack marquee.
    for(let j=0;j<4;j++){
      const a=x+(j%2?.726:.993),b=x+(j%2?.993:.726),y=4.26+j*.489;
      c.quad([a-.017,y,.841],[a+.017,y,.841],[b+.017,y+.49,.841],[b-.017,y+.49,.841],'#575452');
    }
    const u=w*.26;
    block(u,4.157,1.04,1.018,.085,.493,'#685341');
    for(const s of sides){
      const X=u+s*.369;
      c.quad([X-.018,4.157,1.157],[X+.018,4.157,1.157],
        [X+.018,4.945,.212],[X-.018,4.945,.212],iron);
      panel(X,3.682,1.203,.031,.894,'#b29975');
    }
  }
}

// Shaded reveal and glass disc, also used for the wall ventilator and
// the grilles of the AC units. Plane tangents all face the pavement.
function disc({quad,detail},x,y,z,r,trim,fill){
  const n=detail?16:8;
  const p=(a,k)=>[x+r*k*Math.cos((a+.5)*2*Math.PI/n),y+r*k*Math.sin((a+.5)*2*Math.PI/n),z];
  for(let i=0;i<n;i++){
    quad(p(i,1),p(i+1,1),p(i+1,.82),p(i,.82),i<n/2?trim:'#746a5d');
  }
  for(let i=0;i<n/2-1;i++)quad(p(i,.82),p(i+1,.82),p(n-i-2,.82),p(n-i-1,.82),fill);
}

function condenser(c,x,y,z){
  const {panel,block,detail}=c;
  block(x,y,z+.142,.843,.521,.31,'#c7c3b9',stone);
  if(!detail)return;
  disc(c,x+.12,y,z+.305,.222,'#9b9686','#393634');
  for(let i=-2;i<=2;i++)panel(x+.12,y+i*.059,z+.313,.35-.025*i*i,.012,'#8a8477');
  panel(x-.266,y+.113,z+.307,.15,.043,'#767f89');
  for(const s of sides)block(x+s*.29,y-.286,z+.142,.046,.054,.413,'#7f7060');
}

// A short portal only. Do not recast the neighbouring units along the
// 40 m wall as part of the Rif. The photo only shows its stone jambs,
// scalloped marquee and one condenser. Upper bays are an interpretation.
function rif(c){
  const {w,h,H,block,panel,pane,detail}=c;
  const V=(H-h-.32)/4;
  // Continue the existing shallow marquee towards the pavement. The new
  // soffit sits above head height with a darker slot behind its wavy edge.
  const B=c.shop.w-.89,z=2.775;
  block(0,3.635,2.351,B,.499,.904,'#ebdfce',stone);
  panel(0,3.731,z+.034,B*.89,.387,'#ffffff',1,[.005,.196,.995,.004]);
  const count=detail?36:18;
  const edge=(j,dy,d)=>[B*(j/count-.5),3.347+.061*Math.cos(12*Math.PI*j/count)+dy,z+d];
  for(let j=0;j<count;j++){
    c.quad(edge(j,0,.077),edge(j+1,0,.077),edge(j+1,.136,.077),edge(j,.136,.077),'#fff9ef');
    if(detail){
      c.quad(edge(j,0,-.139),edge(j+1,0,-.139),edge(j+1,0,.077),edge(j,0,.077),'#ae9b84');
    }
  }
  for(const s of sides){
    const X=s*(B/2-.05);
    block(X,3.316,1.781,.136,.186,1.994,'#d8c6b0',stone);
    // Warm flush lights inset in both rows and a chamfered reveal.
    const C='#fce7bc';
    for(let j=0;j<(detail?3:1);j++){
      const x=s*(1.569+.063*j),Z=2.09+j*.251;
      c.quad([x-.087,3.379,Z-.064],[x+.087,3.379,Z-.064],
        [x+.087,3.379,Z+.064],[x-.087,3.379,Z+.064],C,3);
    }
    if(detail){
      panel(s*(B/2+.065),1.69,1.129,.185,3.164,'#ad957d',stone);
      panel(s*(B/2-.03),1.691,1.132,.047,3.166,'#705a42');
    }
  }
  for(const s of sides){
    const x=s*(w/2-.224);
    block(x,(H+h)/2,.217,.448,H-h,.219,'#c7af91',stone);
    block(x-s*.346,(H+h)/2,.166,.197,H-h,.117,'#a99985',stone);
    if(detail)for(let k=1;k<24;k++)panel(x,h+(H-h)*k/24,.334,.448,.016,'#9d876f');
  }
  for(let j=0;j<4;j++){
    const y=h+(j+.474)*V,W=w*.239,A=V*.53;
    block(0,y-V*.302,.191,w-.936,.107,.18,'#e1d3bb',stone);
    for(const s of sides){
      const x=w*.236*s;
      panel(x,y,.129,W+.194,A+.141,'#7d6c5a');
      pane(x,y,.144,W,A,glass[j],j===2&&s>0?.52:0);
      panel(x,y,.155,.052,A,'#463c30');
      panel(x,y+A*.28,.169,W,.053,'#594332');
      if(detail){
        for(const t of sides)block(x+t*(W+.093)*.5,y,.171,.112,A+.156,.118,'#e7d8c0',stone);
        for(let k=0;k<4;k++)panel(x,y-A*.392+k*.167,.198,W+.196,.029,'#493827');
        for(const t of sides)block(x+t*W*.39,y-A*.264,.193,.032,A*.446,.121,'#6f5434');
      }
    }
    disc(c,0,y+.34,.127,.389,'#f3e7d3','#443d36');
    if(detail)for(let k=-1;k<=1;k++)block(.165*k,y-.672,.16,.084,.962,.103,'#dbcaac',stone);
    if(j===0)condenser(c,w*.35,h+.418,.12);
  }
  for(let j=0;j<3;j++)block(0,H-.267+.107*j,.196+j*.037,w,.106,.177+.071*j,j===1?'#af9a83':ivory,stone);
}

// Lutetia. A rounded lacquer-red return with brass nosings, layered
// behind the vertical blade sign. The curved soffit is visible from below.
function lutetia(c){
  const {w,h,H,block,panel,pane,quad,detail}=c;
  const V=(H-h)/3,X=-w*.029,R=.832;
  // Continue the narrow vertical alphabet above the LUTETIA blade.
  const shaft=-w*.29;
  panel(shaft+.402,(h+H)*.5,.251,.116,H-h,'#3f2a28');
  if(detail){
    const shapes=[
      ['a','b','f'],['e'],['f','g','j'],['a','b','c','f'],
      ['d','h','f','g'],['a','c','f','g']
    ];
    const strokes={
      a:[-.17,.253,.17,.253],b:[-.17,-.253,.17,-.253],c:[-.17,0,.17,0],
      d:[-.17,.253,0,-.017],h:[0,-.017,.17,.253],e:[0,-.253,0,.253],
      f:[-.17,.253,-.17,-.253],g:[.17,-.253,.17,.253],j:[-.17,.253,.17,-.253]
    };
    for(const [j,glyph] of shapes.entries())for(const k of glyph){
      const [a,b,x,y]=strokes[k],Y=H-.876-j*.853,L=Math.hypot(x-a,y-b);
      const u=.022*(y-b)/L,v=-.022*(x-a)/L;
      const p=(l,t,d)=>[shaft+l+u*d,Y+t+v*d,.277];
      quad(p(a,b,1),p(x,y,1),p(x,y,-1),p(a,b,-1),'#85483c');
    }
  }
  block(-w*.296,(h+H)*.5,.161,w*.137,H-h,.106,'#e1daca',stone);
  for(let j=0;j<3;j++){
    const y=h+V*j;
    pane(-w*.421,y+V*.561,.141,w*.089,V*.633,'#4e4b46');
    block(-w*.421,y+V*.217,.193,w*.12,.099,.176,'#dad1c0',stone);
    panel(w*.133,y+V/2,.132,w*.729,V,'#443531');
    for(let i=0;i<5;i++){
      const x=w*(.04+i*.093);
      pane(x,y+V*.544,.161,w*.086,V*.736,'#383432',i===1&&j===0?.37:0);
      if(detail)panel(x,y+V*.728,.176,w*.089,.036,'#776451');
    }
    const n=detail?10:4;
    const arc=(i,Y,r)=>i===n+1?[w*.498,Y,.148+r]:
      [X-r*Math.cos(i*Math.PI/(2*n)),Y,.148+r*Math.sin(i*Math.PI/(2*n))];
    for(let i=0;i<=n;i++){
      const band=(b,t,r,C)=>quad(arc(i,b,r),arc(i+1,b,r),arc(i+1,t,r),arc(i,t,r),C);
      const base=[X,y,.148],edge=i===n?[w*.498,y,.148]:[X+.004,y,.148];
      if(i===n)quad(base,edge,arc(i+1,y,R+.046),arc(i,y,R+.046),'#48352b');
      else quad(arc(i,y,.014),arc(i+1,y,.014),arc(i+1,y,R+.046),arc(i,y,R+.046),'#47342a');
      band(y,y+.132,R+.046,'#632d23');
      band(y+.132,y+.96,R,'#a33e32');
      band(y+.96,y+1.034,R+.017,'#d2a15d');
      if(detail){
        band(y+.14,y+.193,R+.018,'#d1a26d');
        band(y+1.035,y+1.074,R+.028,'#75412b');
        quad(arc(i,y+.132,R+.046),arc(i+1,y+.132,R+.046),arc(i+1,y+.132,R),arc(i,y+.132,R),'#69372a');
      }
    }
    quad(arc(n+1,y,R),arc(n+1,y,0),arc(n+1,y+1.034,0),arc(n+1,y+1.034,R),'#873326');
    for(let k=0;k<3;k++)panel(w*.322,y+1.23+k*.226,.817,w*.35,.035,'#241e1a');
    for(const s of sides)block(w*(.322+.169*s),y+1.412,.779,.056,.826,.094,'#211d1a');
  }
  block(0,H-.185,.34,w,.37,.497,'#8a382f',stone);
  block(0,H-.292,.397,w,.042,.606,'#ce9e5e');
}

// Rail spacing and roller-shutter depth follow the first-floor photos.
// Offset patterns across floors so lights and blinds belong to units.
function apartments(c){
  const {id,h,H,w,block,panel,pane,detail}=c;
  const black=id===725,rows=black?3:5,columns=black?5:9,U=w/columns,V=(H-h-.338)/rows;
  if(id===186){
    // Project the apron over the corner bay of La Cantine.
    const X=c.x0-c.shop.w*.248,B=c.shop.w*.489,b=h+.203,Z=1.04;
    block(X,b,.569,B,.219,.973,'#c8b7a0',stone);
    panel(X,b-.089,Z+.021,B,.049,'#73675d');
    for(let j=0;j<(detail?5:3);j++)panel(X,b+.228+j*(detail?.183:.366),Z,B-.113,.047,iron);
    for(const d of sides){
      const x=X+d*(B*.5-.088),a=d<0?.147:Z,t=d<0?Z:.147;
      panel(x,b+.567,Z+.019,.047,.94,iron);
      c.quad([x,b+.906,a],[x,b+.906,t],[x,b+.969,t],[x,b+.969,a],iron);
      if(detail)block(x,b-.181,.456,.215,.194,.589,'#c9b9a2',stone);
    }
  }
  if(black)for(const s of sides)block(w*.417*s,(H+h)*.5,.136,w*.166,H-h,.057,'#44302a',stone);
  for(let j=0;j<rows;j++){
    const base=h+j*V;
    for(let i=0;i<columns;i++){
      const x=(i+.5)*U-w/2,shallow=black&&i%2===0;
      const W=U*(black?.68:.432),A=V*(shallow?.429:.654),y=base+V*(shallow?.651:.504);
      const k=(i*17+j*11+j*i*3)%13,z=black?.174:.124;
      if(detail||black)panel(x,y,z,W+.127,A+.134,black?'#a8977f':'#6d665c');
      pane(x,y,z+.014,W,A,glass[k%5],k===3||k===1||k===9?.61:0);
      panel(x,y,z+.032,.058,A,shallow?'#b9aa90':iron);
      const drop=A*[.29,.125,.061,.14,.53,.74,.36,.33,.15,.21,.94,.18,.55][k];
      panel(x,y+(A-drop)*.5,z+.048,W,drop,black?'#b8a484':'#c3b8a0');
      if(detail){
        panel(x,y+A/2+.065,z+.143,W+.143,.131,black?'#785944':'#d7cfbb',stone);
        panel(x,y+A/2-drop,z+.055,W,.046,'#7b6955');
        if(drop>.64&&j<2)for(let n=1;n<5;n++)panel(x,y+A/2-drop*n/5,z+.057,W,.017,'#9f927d');
      }
      if(shallow)continue;
      if(!black&&i===0&&j===0)continue;
      const corner=!black&&i<2&&j<2;
      const B=W+(corner?.451:.251),b=y-A/2,zRail=corner?.662:.342;
      if(detail){
        if(j<2)block(x,b-.092,corner?.419:.237,B,.184,corner?.658:.284,black?'#745749':'#bcb2a4',stone);
        else panel(x,b-.092,.379,B,.184,black?'#745749':'#bcb2a4',stone);
        for(const s of sides)panel(x+s*W*.419,b+.447,zRail-.011,.033,.901,iron);
        if(corner)for(const s of sides){
          const X=x+s*(B/2-.053);
          const l=s<0?.129:zRail,r=s<0?zRail:.129;
          c.quad([X,b+.843,l],[X,b+.843,r],[X,b+.908,r],[X,b+.908,l],iron);
          panel(X,b+.447,zRail,.043,.901,iron);
        }
        if(black)panel(x,b+.392,.315,W,.609,'#5a5550');
      }
      const bars=detail?(j<2?6:4):2;
      for(let n=0;n<bars;n++)panel(x,b+.874-.758*n/(bars-1),zRail,B-.087,n?.031:.062,iron);
    }
    if(!black&&(j===0||j===3)){
      const x=(-4+.342)*U;
      condenser(c,x,base+V*.714,.132);
      disc(c,x+.705,base+V*.761,.129,.232,'#af9f88','#332c25');
    }
  }
  block(0,H-.169,.232,w,.338,.245,black?'#836453':'#e4dece',stone);
}

function fleurs(c){
  const {h,H,w,panel,pane,block,detail}=c;
  const U=(w-1.42)/16,V=(H-h)/5;
  for(let j=0;j<5;j++){
    const y=h+V*(j+.45),W=w-1.42,A=V*.576;
    panel(0,y,.128,W,A,'#847d72',stone);
    for(let k=0;k<16;k++){
      const x=(k-7.5)*U;
      pane(x,y,.147,U-.165,A-.195,glass[(j+k*3)%5],(k+3*j)%7<2?.36:0);
      if(detail){
        panel(x,y+.396,.155,U-.142,.047,'#9a8d7e');
        panel(x,y,.164,.053,A-.168,'#978d80');
        if((k+j)%5===0)panel(x,y+.235,.181,U-.194,A*.537,'#897f6f');
      }
    }
    if(detail)for(let k=-7;k<=7;k++)block(k*U,y,.182,.129,A,.148,'#c7bfb1',stone);
    block(0,y-A/2-.073,.203,W,.152,.206,'#c8beae',stone);
    panel(0,y+A/2+.017,.125,W,.061,'#b6ad98');
  }
  if(detail)condenser(c,-w*.139,h+3.095,.128);
  block(0,H-.117,.225,w,.235,.234,'#dccdbb',stone);
}

// Casa Fish. Cables slope down behind the lantern onto the blue-white
// plaster, directly below corrugated sun hoods and black shutter vents.
function fish(c){
  const {w,h,H,panel,pane,block,quad,detail}=c;
  const V=(H-h-.36)/2;
  for(let j=0;j<2;j++){
    const y=h+V*j;
    for(const [u,B,T] of [[-.36,1.34,1.65],[-.103,.54,.67],[.214,1.755,2.24],[.416,.556,.67]]){
      const x=u*w,t=y+V*.764;
      panel(x,t-T/2,.132,B+.136,T+.178,'#625947');
      if(T<1){
        panel(x,t-T/2,.148,B,T,'#262426');
        if(detail)for(let k=0;k<6;k++)panel(x,t-T*.11*(k+1),.167,B,.028,'#483f33');
      }else{
        pane(x,t-T/2,.149,B,T,'#384148',j&&u<0?.59:0);
        panel(x,t-T/2,.17,.073,T,'#b4ad97');
        panel(x,t-.14,.193,B,.284,'#d7c197');
        block(x,t-T-.063,.184,B+.154,.095,.152,'#c5bbaa',stone);
        if(u>0){
          for(let k=0;k<3;k++)panel(x,t-T+.927-k*.379,.418,B+.168,.061,iron);
          if(detail)for(let k=-5;k<=5;k++)panel(x+k*.159,t-T+.471,.407,.032,.944,iron);
          for(const s of sides)block(x+s*(B+.091)/2,t-T+.92,.284,.037,.046,.314,iron);
        }
      }
      const roof=(X,f)=>[X,t+.22-.101*f,.125+.306*f];
      const n=detail?Math.ceil(B/.066):1;
      for(let k=0;k<n;k++){
        const a=x+(B+.264)*(k/n-.5),b=a+(B+.264)/n;
        quad(roof(a,0),roof(b,0),roof(b,1),roof(a,1),k%2?'#606466':'#484b49');
      }
      block(x,t+.113,.418,B+.277,.052,.044,'#2f302b');
    }
  }
  block(0,H-.18,.189,w,.36,.176,'#dad0bf',stone);
  if(!detail)return;
  condenser(c,.085,h+1.995,.137);
  const x=w*.361;
  block(x,h+1.962,.288,.053,.843,.336,iron);
  block(x,h+2.439,.494,.317,.406,.19,'#ffdea1',3);
  block(x,h+2.703,.48,.416,.129,.312,iron);
  for(const s of sides)block(x+s*.146,h+2.442,.594,.031,.416,.037,iron);
  for(let j=0;j<2;j++){
    const line=k=>{
      const a=k/24;
      return [(a-.5)*w,h+.21+.869*(1-a)+.139*Math.sin(6*a)-.069*j*Math.sin(14*a),.258+.014*j];
    };
    for(let k=0;k<24;k++){
      const a=line(k),b=line(k+1);
      quad(a,b,[b[0],b[1]+.027,b[2]],[a[0],a[1]+.027,a[2]],iron);
    }
  }
}
