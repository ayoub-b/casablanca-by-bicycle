// Architectural readings of the neighbourhoods. These assignments specify
// a built type for the mapped wall, not a claim of photographic provenance.
// Keep their evidence levels in the survey unchanged.
const schemes={
  civic:[943,983,1063,464,287,513,1208,1212,1210,1240,1211,1360,1205,520,1204,683,
    1203,1213,1290,1292,590,1016,1214,425,602,1040,724,257,664,228,811,927,1339,1232,
    719,1233,1047,1248,213,936,323,1199,1229,1236],
  curtain:[32,14,8,17,9,10,105,293,18,68],
  ocean:[140,490,516,1291,1282,810,450,890,442,1308,1163,100,107,81,91,192,766,913,901,489,248,378,394,963,418,1266,333,570,885,
    111,770,1091,220,935,596,687,97,57,587,1185,864,160,119,793,819,419,313,90,541],
  atelier:[1158,319,523,301,892,1071,484,1280,1259,1134,1164,991,939,1256,467,704,914,1107,1156,498,618,1120,1274,1162,1066,820,1011,1159,897,1103,1174,812,
    1146,1168,1101,1067,521,831,930,1244,1278,84,246],
  court:[115,188,315,738,781,997,130,151,83,217,339,629,124,475,1272,191,267,441,691,154,70,123,543,136,1354,1281,79,777],
  deco:[614,399,116,1188,1343,762,1068,1279,1078,241,199,438,1033,585,221,640,722,190,688,357,582,616,1315,899,557,937,304,359,103,92,122,888,
    924,795,786,1034,270,142,1038,1173,953,1165,329,906,171,1021,1330,326,148,872],
  screen:[216,1049,1370,1179,1379,1331,247,1087,351,1124,324,729,1373,1171,951,299,527,356,801,162,252,268,400,195,1269,600,446,258,1363,424,654,159,976,218,1035,
    46,204,790,48,39,1323,1380,1346,1310,662,158,423,946,325],
  loggia:[407,455,126,445,430,1347,1371,692,737,1150,271,734,776,708,143,227,1383,1338,1374,1378,1289,1381,408,402,625,703,327,276,176,261,262,689,611,597,184,392,212,51,904,256,106,1270,
    542,1268,1267,1275,1313,690,717,505,855,818,580,134,748,584,500,697,638,549,866,366,788,685,684,
    880,870,925,607,273,153,622,923,769,534,709,209,269,1326,1328,1324,1293,320,668,1307,
    1306,1302,1319,1317,1316,1298,1352,1318,1242,330,1312,414,720,178,670,821,210,780]
};
export const districtWalls=new Map();
for(const [type,ids] of Object.entries(schemes))for(const id of ids)districtWalls.set(id,type);

const tones=[
  ['#ebe2d3','#faf3e6','#966c4c','#465c59'],['#ddd8ca','#eee9db','#3a625f','#373e41'],
  ['#e7d4be','#faf0da','#843e2e','#5e4536'],['#e3e1dc','#f5f4ed','#4f6772','#38434a'],
  ['#d9cbb9','#f1e8dc','#706055','#344441'],['#e7decf','#faf4ed','#416375','#434746']
];
const shadows=['#344041','#344650','#484944','#57534c','#514c46','#374045'];
const dark='#342d28',gold='#bb8e56',sides=[-1,1];
function palette(id){
  return tones[((id*19)^(id>>3))%tones.length];
}

// Ground-floor infill between the surveyed addresses. The vestibule
// belongs to the apartments above. Leave the shop's own panels alone.
export function districtBase(ctx,l,r){
  const {h,pane,panel,block,id,detail}=ctx;
  const [stone,trim,wood,iron]=palette(id);
  const W=r-l,X=(l+r)/2;
  panel(X,h*.5,.073,W,h,stone,10);
  block(X,.172,.137,W,.344,.19,'#95877a');
  block(X,h-.162,.222,W,.324,.319,trim);
  if(W<1.46)return;
  const n=Math.max(1,Math.floor(W/2.95)),span=W/n;
  for(let j=0;j<n;j++){
    const x=l+span*(j+.5),entrance=j===(r<=ctx.x0?n-1:0);
    const wide=span*(entrance?.7:.81),base=entrance?.135:.47,top=h-.532;
    const y=(base+top)/2,T=top-base;
    panel(x,y,.111,wide+.145,T+.175,dark);
    pane(x,y,.12,wide,T,entrance?'#372f29':'#37403d',entrance?.43:.15);
    panel(x,top-.394,.156,wide,.075,iron);
    panel(x,y,.157,.068,T,iron);
    if(entrance){
      block(x,.071,.29,wide+.26,.142,.483,'#b3a494');
      block(x,top+.11,.351,wide+.3,.104,.54,wood);
      panel(x,top-.1,.173,wide*.32,.043,'#ffd593',3);
      if(detail)for(const d of sides)panel(x+d*.115,1.185,.193,.038,.403,gold);
    }else{
      panel(x,base+.24,.172,wide,.48,wood);
      if(detail)for(const d of sides)panel(x+d*wide*.27,y,.179,.046,T,iron);
    }
    block(x+span*.454,h*.5,.189,.104,h,.236,trim);
  }
}

// A raised stucco archivolt, with a matching curved head of glazing. Both
// the intrados and extrados are continuous at the vertical spring lines.
function arch({quad,panel,detail},x,y,r,iron,stone,role){
  const R=r+.115,n=detail?8:4;
  const p=(j,a,z)=>[x-a*Math.cos(j*Math.PI/n),y+a*.88*Math.sin(j*Math.PI/n),z];
  for(let j=0;j<n;j++){
    quad(p(j,r,.176),p(j+1,r,.176),p(j+1,R,.176),p(j,R,.176),stone);
    quad(p(j,r,.141),p(j+1,r,.141),p(j+1,r,.176),p(j,r,.176),iron);
    if(j<n/2)quad(p(j,r,.142),p(n-j,r,.142),p(n-j-1,r,.142),p(j+1,r,.142),iron,role);
  }
  panel(x,y,.178,r*2,.056,iron);
}

// Streamline Moderne balconies. Quarter-round ends turn towards the
// wall, with a recessed dark reveal below each separate concrete slab.
function liner({quad,panel,detail},y,trim,iron,w,centre){
  const radius=Math.min(.845,w*.09),L=w/2-radius-.097;
  const arc=(d,a)=>[centre+d*(L+radius*Math.sin(a)),.141+radius*Math.cos(a)];
  const count=detail?4:2;
  function strip(A,B,b,t,C){
    quad([A[0],y+b,A[1]],[B[0],y+b,B[1]],[B[0],y+t,B[1]],[A[0],y+t,A[1]],C);
  }
  const front=[[...arc(-1,0)],[...arc(1,0)]];
  for(let i=1;i<=count;i++){
    const a=i*Math.PI/(2*count);
    front.unshift(arc(-1,a));front.push(arc(1,a));
  }
  for(let i=1;i<front.length;i++){
    const A=front[i-1],B=front[i];
    strip(A,B,-.067,.551,trim);
    strip(A,B,.551,.623,iron);
    strip(A,B,.832,.879,iron);
    if(detail)strip(A,B,.717,.746,iron);
    quad([A[0],y-.067,.09],[B[0],y-.067,.09],[B[0],y-.067,B[1]],[A[0],y-.067,A[1]],'#9c9186');
  }
  for(let j=-3;j<=3;j++)panel(centre+j*L/3,y+.731,.152+radius,.037,.239,iron);
}

export function upperDistrict(ctx){
  const {id,h,H,w,detail,panel,pane,block,quad}=ctx;
  const type=districtWalls.get(id);
  const [stone,trim,wood,iron]=palette(id);
  if(id===115||id===188||id===315)return medina(ctx);
  // Bd d'Anfa, archive 1000875l. Keep the mapped restaurant counter.
  // A white frame surrounds each band of narrow glass office bays.
  if(id===339){
    const dy=(H-h)/5;
    panel(0,(H+h)/2,.12,w,H-h,'#404448');
    for(let i=0;i<5;i++){
      const y=h+(i+.5)*dy;
      for(let j=0;j<9;j++){
        const dx=(w-.96)/9,x=dx*(j-4);
        pane(x,y,.161,dx-.065,dy-.52,j%3?'#49606d':'#647a85',i===2&&j===5?.35:.02);
        if(detail)block(x-dx/2,y,.22,.055,dy-.47,.14,'#909492');
      }
      block(0,y+dy/2-.21,.36,w,.42,.52,'#f3ecd9');
    }
    for(const s of [-1,1])block(s*(w/2-.25),(H+h)/2,.34,.5,H-h,.54,'#e6daca');
    return true;
  }
  if(type==='curtain')return curtainWall(ctx);
  if(type==='civic')return civic(ctx,stone,trim,wood,iron);
  const atelier=type==='atelier',court=type==='court',ocean=type==='ocean';
  const screen=type==='screen',deco=type==='deco';
  const top=H-(deco?.844:court?.667:.49);
  const floors=Math.max(1,Math.round((top-h)/(atelier?3.65:3.18)));
  const dy=(top-h)/floors;
  const pitch=atelier?4.13:court?2.91:screen?3.17:3.32;
  const n=Math.max(1,Math.min(10,Math.round(w/pitch))),dx=w/n;
  const Y=(h+top)/2;
  // A stair tower breaks up the long curved balconies on one side.
  // Reserve that stack at every floor so no doors end in mid-air.
  const stair=ocean&&n>=4?[0,1,-1,0,1][id%5]:0;
  const deck=i=>ocean&&(stair!==0||i===0||(i+id)%3!==2);
  if(stair){
    const u=stair*(w-dx)*.5;
    panel(u,Y,.113,dx-.182,top-h-.426,trim,10);
    for(const d of sides)block(u+dx*.433*d,Y,.219,.119,top-h-.282,.271,trim);
  }
  const crown=screen||atelier?iron:trim;
  const rich=detail&&floors*n<=42;
  panel(0,(h+H)/2,.095,w,H-h,stone,10);
  block(0,h+.13,.283,w,.25,.467,trim);
  panel(0,h+.279,.183,w,.057,'#8e7962');
  block(0,H-.117,.278,w,.234,.481,crown);
  if(deco||court){
    block(0,top+.153,.276,w,.145,.372,trim);
    panel(0,top+.299,.129,w,.127,court?'#366c60':wood);
    if(detail)for(let k=0;k<w-.48;k+=.37)panel(-w*.5+.268+k,top+.299,.143,.115,.115,trim);
  }
  for(let j=0;j<n;j++){
    const x=dx*(j+.5)-w*.5;
    const stairs=stair&&(stair>0?j===n-1:j===0);
    const pilaster=deco&&(j===0||j===n-1||n>=5&&j===Math.floor(n/2));
    if(pilaster){
      panel(x,Y,.103,dx*.839,top-h-.24,'#c7b9a6',10);
      for(const d of sides){
        block(x+d*dx*.389,Y+.223,.235,.179,top-h+.04,.279,trim);
        panel(x+d*dx*.389,Y+.193,.383,.059,top-h-.143,wood);
      }
      block(x,H-.345,.299,dx*.874,.279,.424,trim);
      for(let k=-1;k<=1;k++)panel(x+k*.151,H-.358,.518,.075,.22,wood);
    }
    if(screen||atelier){
      const offset=x-dx*.455;
      block(offset,Y,.34,.163,top-h,.554,atelier?iron:trim);
      if(screen)panel(offset+.01,Y,.632,.058,top-h,wood);
    }
    for(let i=0;i<floors;i++){
      const b=h+dy*i;
      // Stable variation of blind height, hinge angle and window light.
      const k=(Math.imul(id*431+i*109+j*283,2654435761)>>>16);
      const light=k%11<3?.36+.055*(k%7):0;
      if(stairs){
        pane(x,b+.519*dy,.142,.368*dx,.636*dy,iron,.29);
        for(let l=-1;l<=1;l++)panel(x+l*dx*.116,b+.519*dy,.163,.044,.636*dy,trim);
        continue;
      }
      const bay=id===542?j===n-1:type==='loggia'&&((j+id)%3===1||n===1);
      const archTop=court&&(i===0||i===floors-1||n*floors<28&&i%2===0)||deco&&!pilaster&&i===floors-1;
      const W=dx*(archTop?.445:atelier?.839:screen?.832:bay?.766:deco?.556:ocean?.613:.476);
      const radius=W*.5;
      const B=b+dy*(bay||deck(i)?.121:atelier?.163:.249);
      const T=dy*(bay||deck(i)?.736:atelier?.68:screen?.583:.573)-(archTop?radius*.88:0);
      const y=B+T/2,t=B+T;
      const frame=screen||atelier?iron:wood;
      const glass=shadows[k%shadows.length];
      panel(x,y,.125,W+.147,T+.147,frame);
      pane(x,y,.142,W,T,glass,light);
      panel(x,y,.155,.05,T,frame);
      if(id===542&&!bay||id===766&&i===0&&j===n-1)grille(panel,x,y,W,T);
      if(archTop){
        arch(ctx,x,t,radius,frame,trim,8+light);
        for(const d of sides)panel(x+d*(radius+.057),y,.175,.115,T,trim);
      }else if(k%4===0){
        const shade=T*(.174+.059*(k%6));
        panel(x,t-shade*.5,.163,W,shade,k%5?'#b8ab96':wood);
        if(detail)panel(x,t-shade,.176,W,.055,'#726557');
      }
      if(detail)panel(x,y+T*.229,.192,W,.045,frame);
      if(screen){
        // External brise-soleil paired with a setback dark spandrel.
        panel(x,B-.291,.139,W,.526,iron);
        const Z=.496+.053*(id%4);
        if(detail&&i<6)block(x,t+.122,Z*.5,dx*.912,.119,Z,trim);
        else panel(x,t+.122,Z,dx*.912,.119,trim);
        if(detail&&k%3)for(let l=0;l<3;l++)
          panel(x+W*(.266+l*.094),y,Z+.024,.081,T,wood);
      }else if(atelier){
        for(const d of sides)panel(x+d*W*.256,y,.17,.047,T,iron);
        if(detail)for(let l=0;l<4;l++){
          const u=x-W*.5+W*.25*l;
          const v=u+.247*W;
          quad([u,t-.442,.374],[v,t-.442,.374],[v,t,.161],[u,t,.161],glass,8+light);
        }
      }else if(bay||deco&&i===0||court&&i===1){
        const M=Math.min(dx-.136,W+.546),z=bay?.981:.724;
        block(x,b+.284,z*.5,M,.122,z,trim);
        if(bay&&id%2)panel(x,b+.692,z,M,.728,wood);
        else pane(x,b+.691,z+.011,M-.104,.631,'#435052',0);
        panel(x,b+1.068,z+.048,M,.067,iron);
        if(detail&&i<4)for(let l=-3;l<=3;l++)panel(x+l*M*.136,b+.692,z+.034,.036,.741,iron);
      }else if(!deck(i)){
        if(rich&&i<2)block(x,B-.048,.249,W+.266,.113,.336,trim);
        else panel(x,B-.048,.219,W+.266,.113,trim);
        if(!archTop&&k%3&&rich)for(const d of sides){
          const a=x+d*(radius+.081),u=a+d*dx*.164,z=.231+(k%5)*.069;
          const A=[a,B,.17],D=[a,t,.17],C=[u,t,z],F=[u,B,z];
          if(d>0)quad(A,F,C,D,wood);else quad(F,A,D,C,wood);
        }
      }
    }
  }
  for(let i=0;i<floors;i++){
    const b=h+dy*i;
    if(deck(i))liner(ctx,b+.327,trim,iron,stair?w-dx:w,-stair*dx*.5);
    if(!i&&(id===542||id===766))laundry(ctx,id===542?w*.25:0,b,iron);
    if(atelier)block(0,b+.184,.304,w,.249,.527,iron);
    if(deco&&i===floors-1)block(0,b+.055,.244,w,.124,.354,trim);
  }
  return true;
}

// Concrete schools and clinics on the south side tend to favour grouped
// ribbon windows with fixed sun shields, not private balconies.
function civic({id,h,H,w,panel,pane,block,detail,shop},stone,trim,wood,iron){
  const clinic=shop.kind==='health',D=H-h-.32;
  const floors=Math.max(1,Math.round(D/3.35)),dy=D/floors;
  const m=Math.max(2,Math.round(w/4.18)),dx=w/m;
  const stair=(id%3===0?0:m-1),accent=clinic?'#477171':wood;
  panel(0,h+D*.5+.16,.094,w,D+.32,stone,10);
  block(0,H-.146,.295,w,.292,.497,trim);
  for(let i=0;i<floors;i++){
    const b=h+i*dy;
    const shade=clinic?.417:.664;
    block(0,b+.284,shade,w,.177,shade*1.93,trim);
    for(let j=0;j<m;j++){
      const x=dx*(j+.5)-w*.5,y=b+.558*dy;
      if(j===stair){
        const W=dx*.694;
        panel(x,b+dy*.5,.157,W,dy,accent);
        for(let l=-1;l<=1;l++)pane(x+l*W*.294,y,.173,W*.169,dy*.474,'#36443f',.36);
        continue;
      }
      const T=dy*(clinic?.478:.562),W=dx*.841;
      pane(x,y,.136,W,T,'#3b4e56',(i+2*j+id)%6===1?.587:.061);
      panel(x,y,.184,.078,T,iron);
      if(detail){
        panel(x,y+.284*T,.203,W,.056,trim);
        for(const d of sides)panel(x+d*.362*W,y,.203,.049,T,iron);
      }
      if((j+id)%2===0)panel(x,y-T*.5-.135,.165,W,.221,accent);
    }
  }
  return true;
}

// The tower shops occupy a strip along a much longer street. Continue
// the lobby's metal fins, and vary reflected sky by vertical stack.
function curtainWall({id,h,H,w,pane,panel,block,detail}){
  const steel=id%2?'#a1a7aa':'#373d47';
  const blue=id%3?'#3e5a6c':'#586467';
  const n=Math.max(1,Math.round((H-h-.476)/3.53)),dy=(H-h-.476)/n;
  const m=Math.max(3,Math.round(w/2.132)),dx=w/m;
  panel(0,(h+H)*.5,.099,w,H-h,steel);
  for(let i=0;i<n;i++){
    const y=h+dy*(i+.524);
    for(let j=0;j<m;j++){
      const x=dx*(j+.5)-w*.5;
      pane(x,y,.144,dx-.056,.755*dy,blue,(i*7+j*19+id)%13===0?.572:.036);
    }
    if(i%4===0)block(0,y-.437*dy,.198,w,.129,.324,steel);
    else panel(0,y-.436*dy,.155,w,.088,'#191e29');
  }
  if(detail)for(let j=1;j<m;j++){
    const x=dx*j-w*.5;
    block(x,(h+H)*.5,.252,.106,H-h,.332,steel);
    panel(x,(h+H)*.5,.427,.042,H-h,'#a7a5a1');
  }
  block(0,H-.195,.251,w,.39,.45,steel);
  return true;
}

// Match the palettes of the medina portals. La Sqala has one large
// blue-shuttered arch above the entrance. The upper parts at Dar Dada
// and Bennis are interpretations of enclosed residential floors.
function medina(ctx){
  const {w,h,H,id,shop,block,panel,quad,pane,detail}=ctx;
  const wall=shop.base,D=H-h,c=(H+h)*.5;
  if(id===115){
    const W=w*.55,R=W*.244,spring=h+D*.472,base=h+.61;
    panel(0,c,.102,W,D,wall,10);
    // The stone bands run down to the doors on the two flanking walls.
    panel(0,h+.534,.091,w,1.07,wall,10);
    for(const dir of sides)block(dir*(w+W)/4,h+1.062,.194,(w-W)/2,.103,.341,'#a26842');
    for(const d of sides){
      const X=d*(W/2-.155);
      block(X,h/2,.27,.31,h,.24,'#8e4a29');
      for(let i=0;i<12;i++)panel(X,h*i/12,.396,.31,.022,'#683a24');
    }
    const blue='#284f95',clay='#8a4926',shade='#1e3059';
    const point=(k,r,z)=>[r*Math.cos(k*Math.PI/16),spring+r*Math.sin(k*Math.PI/16),z];
    for(let i=0;i<16;i++){
      quad(point(i,R+.28,.185),point(i+1,R+.28,.185),point(i+1,R,.185),point(i,R,.185),i%2?clay:'#9f6136');
      quad(point(i,R,.157),point(i+1,R,.157),[R*Math.cos((i+1)*Math.PI/16),base,.157],
        [R*Math.cos(i*Math.PI/16),base,.157],blue);
    }
    for(let j=-5;j<=5;j++){
      const X=R*j/6,T=spring+Math.sqrt(R*R-X*X);
      panel(X,(base+T)/2,.179,j%3===0?.077:.027,T-base,shade);
    }
    for(const d of sides){
      const U=d*(R+.14);
      block(U,(base+spring)/2,.166,.28,spring-base,.137,clay);
      block(d*(W*.5-.19),c,.173,.371,D,.181,clay);
      if(detail)for(let k=0;k<23;k++){
        panel(d*(W*.5-.19),h+k*D/23,.271,.371,.025,'#6f3a23');
        if(k<12)panel(U,base+k*(spring-base)/12,.241,.28,.022,'#673c20');
      }
      for(let j=0;j<3;j++)
        panel(d*R*.5,base+.27+.445*j,.198,R-.084,.063,shade);
    }
    block(0,base-.17,.246,2*R+.572,.341,.311,clay);
    panel(0,base+.756,.213,2*R,.084,'#83a0be');
    block(0,H-.507,.209,W,.916,.332,wall,10);
    block(0,H-1.026,.344,W,.175,.633,clay);
    block(0,H-.068,.278,W,.136,.44,'#94562b');
    return true;
  }
  panel(0,c,.102,w,D,wall,10);
  const dada=id===188;
  const count=dada?2:3,pitch=w/count,n=3,dy=(D-.65)/n;
  const iron=dada?'#3f5141':'#4e3428',sand=dada?'#b89667':'#927360';
  for(let i=0;i<n;i++)for(let j=0;j<count;j++){
    const x=(j+.5)*pitch-w*.5,b=h+i*dy;
    const W=dada?1.07:.966,T=dy*(dada?.506:.432),y=b+.471*dy;
    panel(x,y,.132,W+.166,T+.21,sand);
    pane(x,y,.157,W,T,iron,(i+j*3)%4===1?.548:.061);
    if(dada)arch(ctx,x,y+T/2,W/2,iron,sand,8.032);
    for(let k=-2;k<=2;k++)panel(x+k*W*.186,y,.213,.039,T,iron);
    block(x,y-.5*T,.216,W+.245,.148,.329,sand);
    if(detail)for(let k=-2;k<=2;k++)panel(x,y+k*T*.19,.224,W,.038,iron);
    if(!dada){
      block(x,y+.51*T,.245,W+.281,.121,.378,'#895837');
      if(detail)for(let k=-3;k<=3;k++)panel(x+k*.186,y+.748*T,.122,.163,.163,'#e1c8b3',5);
    }
  }
  panel(0,H-.515,.156,w,.194,'#ebd4b8',5);
  block(0,H-.283,.293,w,.186,.436,sand);
  block(0,H-.082,.327,w,.164,.563,dada?'#356859':'#634634');
  return true;
}

// Street-level sightlines at Amine and Rossini. Anchor the top edge of
// each piece to the line using the same wind field as the hotel flags.
function grille(panel,x,y,w,h){
  for(let k=-3;k<=3;k++)panel(x+k*w*.147,y,.278,.043,h+.13,dark);
  for(const s of sides)panel(x,y+s*h*.341,.286,w+.147,.058,dark);
}
function laundry({id,panel,quad,block},x,b,iron){
  const z=1.061,H=b+1.694;
  for(const d of sides)block(x+d*1.17,b+1.024,.916,.048,1.446,.293,iron);
  panel(x,H,z,2.38,.026,iron);
  const clothes=id===542?[[-.724,.719,.834,'#e3e1d3'],[.084,.471,.516,'#bc8945'],[.727,.538,.814,'#326563']]:
    [[-.212,1.264,.796,'#993e33'],[.796,.413,.563,'#e7d4a9']];
  for(const [u,w,h,col] of clothes){
    for(let i=0;i<4;i++){
      const pt=(j,t)=>[x+u+w*(j*.25-.5),H-h*t+.026*t*Math.cos(4*j),z+.025+.05*(j%2)];
      quad(pt(i,0),pt(i,1),pt(i+1,1),pt(i+1,0),col,11,[0,i*.25,1,(i+1)*.25]);
    }
    for(const d of sides)panel(x+u+d*w*.409,H,1.169,.041,.117,'#b4976a');
  }
}
