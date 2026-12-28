import {occupant} from './occupants.js';

// Only the front return fits the surveyed plot. The stone portal projects
// forward from the wall and keeps the original doorway plane untouched.
export function medinaPortal(ctx){
  const {shop:{point:id,w,h,base,design:{frame}},block,panel,quad,step,
    glass,glassUV,sign,nameUV,white,fan,ceramic,marble,bronze,bulb,planter}=ctx;
  if(![115,188,315].includes(id))return false;
  const sqala=id===115,dada=id===188;
  const radius=Math.min(.18*w,sqala?.99:dada?1.18:.85);
  const height=Math.min(h-.98,2.38),spring=height-((sqala||dada)?.69:0);
  const sand=sqala?'#935226':dada?'#a7855f':'#9b7962';
  block(0,.067,.24,w,.134,.49,sand);
  block(0,h*.5,.087,w,h,.14,base);
  block(0,h-.065,.176,w,.12,.342,sand);
  block(0,h-.035,.187,w,.063,.389,base);
  function arch(x,y,r,ry,z,tone){
    for(let i=0;i<16;i++){
      const point=(k,out)=>[x+Math.cos(k*Math.PI/16)*(r+out),y+Math.sin(k*Math.PI/16)*(ry+out),z];
      quad(point(i,.145),point(i+1,.145),point(i+1,0),point(i,0),i%3?'#a86d42':tone);
    }
  }
  panel(0,(height+step)*.5,.19,radius*2,height-step,white,sqala?7:glass,glassUV);
  if(sqala){
    // Recessed arch. The vault, threshold and returns project towards
    // the pavement while the view through to the garden stays at the back.
    const archPoint=(j,z)=>[radius*Math.cos(j*Math.PI/20),spring+.69*Math.sin(j*Math.PI/20),z];
    for(let i=0;i<20;i++){
      quad(archPoint(i,.203),archPoint(i+1,.203),archPoint(i+1,.599),archPoint(i,.599),i%2?'#71442a':'#60351f');
    }
    arch(0,spring,radius,.69,.604,'#764322');
    fan(0,spring,.608,radius+.15,.84,'#75361d',.045);
    block(0,.068,.472,2*radius,.133,.547,'#96603f');
    for(const s of [-1,1]){
      block(s*(radius+.078),.5*(spring+step),.402,.154,spring-step,.4,'#894821');
      for(let j=0;j<8;j++)panel(s*(radius+.078),step+j*(spring-step)/8,.608,.15,.014,'#542d1a');
      block(s*1.336,.322,.913,.409,.642,.376,'#cf9042',10);
      block(s*1.336,.651,.913,.38,.07,.37,'#e4ab56');
    }
  }
  if(sqala||dada){
    // Fill outside the round head so no rectangular glass corners peek out.
    for(let i=0;i<20;i++){
      const point=k=>[radius*Math.cos(k*Math.PI/20),spring+.69*Math.sin(k*Math.PI/20),.221];
      const a=point(i),b=point(i+1);
      quad(b,a,[a[0],height+.08,.22],[b[0],height+.08,.22],base);
    }
    arch(0,spring,radius,.69,.27,sand);
    fan(0,spring,.284,radius,.69,frame,.062);
    fan(0,spring,.277,radius+.16,.85,sand,.038);
  }
  for(const s of [-1,1]){
    const x=s*(radius+.073);
    block(x,(spring+step)*.5,.218,.153,spring-step,.176,sand);
    block(x,spring*.5,.318,.08,spring,.029,frame);
    if(sqala){
      const blue='#284f95';
      const u=s*w*.349,r=w*.084;
      panel(u,.86,.216,r*2,1.48,blue);
      for(let j=0;j<14;j++){
        const point=k=>[u+Math.cos(Math.PI*k/14)*r,1.6+.7*Math.sin(Math.PI*k/14),.217];
        quad([u,1.6,.217],point(j),point(j+1),[u,1.6,.217],blue);
      }
      arch(u,1.6,r,.7,.234,sand);
      for(let k=-4;k<=4;k++){
        const H=1.48+.7*Math.sqrt(1-(k/5)**2);
        panel(u+r*k/5,.12+H*.5,.221,.013,H,'#192e60');
      }
      for(const y of [.42,1.21]){
        panel(u,y,.235,r*.94,.048,'#1c2028');
        panel(u,y+.012,.239,.041,.19,'#1c2028');
      }
      // A pair of pivoting shutters opened into the street. Plank edges
      // and the black iron studs follow the plane of the leaf.
      const leaf=(a,y,z=0)=>[s*(radius+.074+.52*a),y,.622+.389*a+z];
      const strip=(a,b,y,t,z,C)=>{
        const row=[leaf(a,y,z),leaf(b,y,z),leaf(b,t,z),leaf(a,t,z)];
        if(s<0)row.reverse();
        quad(...row,C);
      };
      for(let i=0;i<6;i++){
        const a=i/6,b=(i+1)/6,top=spring+.537*Math.sqrt(1-b*b);
        strip(a,b,.137,top,0,i%2?blue:'#355da8');
        strip(a,a+.017,.137,top,.005,'#153877');
        if(ctx.detail)for(const y of [.286,.748,1.063,1.68])
          strip(a+.055,a+.104,y,y+.027,.014,'#242222');
      }
      for(const y of [.43,1.29])strip(.03,.97,y,y+.043,.016,'#242222');
    }else{
      const u=s*Math.min(2.18,w*.309);
      const H=height-.34;
      block(u,H*.5,.197,.84,H,.171,sand);
      panel(u,H*.5,.288,.72,H-.1,dada?'#256154':'#5f625e',ceramic);
      panel(u,H-.41,.296,.622,.61,frame);
      for(let j=-3;j<=3;j++)panel(u+j*.082,H-.41,.301,.019,.61,white);
      for(let j=-1;j<=1;j++)panel(u,H-.41+j*.15,.305,.622,.02,white);
      block(u,H-.719,.317,.86,.075,.216,bronze);
      planter(u,.127,.352,.69,.43,dada?'#805037':'#8c6642',12);
      if(!dada){
        for(let j=0;j<3;j++)
          block(s*(radius+.16+j*.07),height*.5,.265+j*.029,.052,height,.112,frame);
      }
    }
  }
  if(!sqala&&!dada){
    block(0,height+.01,.274,radius*2+.641,.134,.214,frame);
    panel(0,height-.238,.233,radius*2,.421,frame);
    for(let k=-6;k<=6;k++){
      const x=k*.106;
      panel(x,height-.238,.248,.021,.373,white);
      fan(x,height-.22,.251,.061,.092,white,.014,6);
    }
    for(const y of [height-.095,height-.341])panel(0,y,.251,1.36,.017,white);
  }
  const ty=(h+height)*.5;
  panel(0,ty,.272,Math.min(w*.68,sqala?2.45:dada?2.76:4.15),(sqala||dada)?.443:.72,white,sign,nameUV);
  for(const s of [-1,1]){
    const x=s*(radius+(sqala?.65:.44));
    block(x,height-.231,.341,.144,.296,.166,bronze);
    panel(x,height-.23,.429,.106,.251,'#ffd88e',bulb);
  }
  if(!sqala)panel(0,.069,.492,w,.108,base,marble);
  return true;
}

export function diningTrim(ctx){
  const {shop:{point:id,w,design:{frame}},block,panel,fan,width,step,lintel,entry,doorW,bulb,bronze}=ctx;
  if(id===88||id===203){
    for(const s of [-1,1]){
      const W=(width-doorW)*.5;
      ctx.planter(s*(doorW+W)*.5,step,.355,W*.9,.456,'#292822',Math.floor((ctx.detail?23:12)*W));
    }
    if(id===88)for(let x=-w*.48;x<w*.48;x+=.227)
      panel(x,lintel-.08,1.029,.053,.054,'#ffe59c',bulb);
  }
  if(id===118){
    for(let i=0;i<Math.floor(width/.307);i++){
      const x=-width*.5+.157+i*.307;
      if(Math.abs(x-entry)<doorW*.51)continue;
      block(x,(lintel+step)*.5,.267,.021,lintel-step,.047,'#efeade');
      for(const y of [.29,lintel-.48])fan(x,y,.294,.136,.16,frame,.025,ctx.detail?7:4);
    }
    for(const y of [.28,lintel-.48])panel(0,y,.299,width,.05,frame);
    block(-width*.403,1.286,.341,.873,1.27,.079,'#805432');
    panel(-width*.403,1.286,.384,.79,1.16,'#22221f');
    for(let j=0;j<8;j++)panel(-width*.403,1.727-.124*j,.39,.56-.041*(j%3),.023,'#ddd6bc');
  }
  if(id===76||id===94){
    for(const s of [-1,1]){
      const x=s*(doorW*.5+(width-doorW)*.25),W=(width-doorW)*.5;
      block(x,.307,.214,W,.36,.15,frame);
      for(let i=0;i<4;i++){
        const u=x-W*.5+W*(i+.5)*.25;
        panel(u,.296,.293,W*.25-.072,.267,bronze);
        panel(u,.296,.299,W*.25-.11,.236,frame);
      }
      if(id===94){
        for(let j=0;j<7;j++)block(x-W*.5+j*W/6,1.23,.245,.031,1.518,.059,frame);
        block(x,1.988,.211,W,.076,.152,frame);
        fan(x,1.993,.304,W*.48,lintel-2.013,bronze,.038);
      }
      block(s*(doorW*.5+.127),1.989,.322,.18,.38,.186,bronze);
      panel(s*(doorW*.5+.127),1.989,.42,.134,.327,'#f8cb7c',bulb);
    }
  }
}

// Furnishing cues based on the interior references, under the same glazing.
export function diningRoom(g,shop,p){
  const {fill,oval,poly,vert,glow,palm,counter,pendant,rand}=p;
  const id=shop.point;
  const sqala=id===115,dada=id===188,bennis=id===315;
  if(sqala){
    // The bastion opens onto a planted courtyard beyond a deep passage.
    fill(vert(0,384,'#1c1210','#3d251a','#966240'),0,0,512,384);
    for(let i=0;i<8;i++){
      const W=222-i*18;
      const color=i%2?'#3a2117':'#4b2d1f';
      oval(color,256,152,W,W*.54);
      fill(color,256-W,152,2*W,226-11*i);
    }
    const day=vert(116,265,'#8fb9ba','#f7dca0','#a57845');
    oval(day,256,157,77,52);
    fill(day,179,156,154,102);
    for(const x of [180,330])palm(x,247,1.31);
    poly('#593b29',0,384,179,254,333,254,512,384);
    for(let i=0;i<9;i++){
      const y=254+i*i*2.03,w=78+i*i*2.9;
      fill('#ad7751',256-w,y,w*2,1.6);
    }
    for(let i=-3;i<=3;i++)
      poly('#281c17',255+i*27,254,257+i*27,254,259+i*88,384,253+i*88,384);
    for(const x of [86,426]){
      fill('#211910',x-3,72,6,99);
      oval('#d18c39',x,172,10,19);glow(x,172,45,'#e6842b81');
    }
    return;
  }
  if(dada||bennis){
    const c=bennis?'#353e60':dada?'#125647':'#325886';
    fill(vert(0,384,'#332114','#d99052','#493120'),0,0,512,384);
    for(let i=0;i<6;i++)for(let j=0;j<14;j++){
      const x=j*40,y=214+i*36;
      poly(c,x,y,x-17,y+18,x,y+36,x+17,y+18);
      poly('#ecdabc',x,y+4,x-12,y+18,x,y+32,x+12,y+18);
    }
    if(bennis){
      // Almond biscuits, honey pastries and tiled walls in the pastry shop.
      for(let j=0;j<3;j++){
        const y=95+71*j;
        fill('#452612',22,y,470,55);
        fill('#c4b397',32,y+43,450,8);
        for(let l=0;l<3;l++)for(let i=0;i<17-l;i++){
          const x=51+i*25+l*13,v=y+38-11*l;
          oval(['#cc8438','#f4c679','#a36223'][j],x,v,14,7);
          oval('#f5dda1',x-3,v-3,6,2);
        }
      }
      counter(6,302,500,62,c);return;
    }
    fill('#c48f60',81,18,350,192);
    for(let j=0;j<3;j++){
      const x=144+j*111;
      oval('#493126',x,122,45,65);fill('#493126',x-45,122,90,104);
      oval('#ffe4a8',x,86,8,13);glow(x,86,58,'#ffb243ae');
      for(let i=0;i<4;i++)fill(c,x-46+i*31,134,3,69);
    }
    for(const x of [51,425])palm(x,271,1.77);
    for(const x of [98,397]){
      oval(c,x,292,78,32);oval('#e6d3ac',x,279,72,24);
      oval('#b08142',x,278,33,12);oval('#f5e1b4',x,273,20,7);
    }
    if(dada){
      fill('#193f33',0,166,512,52);
      for(let j=0;j<13;j++){
        const x=21+39*j;
        fill('#d7b576',x,170,23,37);fill(c,x+3,175,17,28);
      }
      for(const x of [141,358])palm(x,247,1.22);
      oval('#d6ba7c',256,291,80,31);oval('#235652',256,286,72,23);
      fill('#c9a167',243,216,26,70);oval('#ffe3a3',256,223,56,11);
      oval('#5c8c85',256,219,51,7);
      fill('#d9f5da',253,187,6,31);
      for(const x of [201,306])fill('#fffccc99',x,224,4,58);
      for(const x of [77,256,426]){
        fill('#462b19',x-2,0,4,66);
        oval('#ffb655',x,79,20,38);glow(x,79,81,'#ffb64695');
      }
    }
    return;
  }
  const bodega=id===76,kim=id===118,marley=id===88;
  if(id===203||id===68){
    for(let k=0;k<3;k++){
      p.frame(15+166*k,58,151,154,k===1?9:1);
      pendant(82+166*k,64,18);
    }
    if(id===68){
      for(let i=0;i<9;i++){
        const x=48+52*i;
        fill('#4b301f',x,230,31,104);
        fill('#ad7950',x+3,236,25,61);
      }
      occupant(g,shop,142,275,1,'guest',0);
      occupant(g,shop,311,275,-1,'guest',1);
      counter(49,281,421,31,'#af7843');
    }else{
      occupant(g,shop,181,238,1,'staff',1);
      counter(30,244,452,70,'#443128');
      p.stock(9,53,245,404,58,.04,.68,.92,.3);
    }
    return;
  }
  const warm=kim?'#d2aa70':'#b77736';
  fill(vert(30,275,'#170e0b',warm,'#29170e'),0,0,512,281);
  for(let l=0;l<2;l++){
    const a=20+256*l;
    fill('#312014',a,49,215,164);
    for(let j=0;j<3;j++){
      const y=99+49*j;
      fill('#a9673a',a,y,215,6);
      fill('#f5c680',a,y,215,1);
      for(let k=0;k<15;k++){
        const x=a+4+14*k,h=19+13*rand();
        const c=['#2f261c','#392a1d','#694227','#324233'][(j+k)%4];
        fill(c,x,y-h,11,h);fill(c,x+3,y-h-8,5,8);
        fill(k%2?'#e1c98b':'#973725',x+1,y-14,9,9);
        fill('#fff6dc88',x+1,y-h,1,10);
      }
    }
  }
  if(id===94){
    fill(vert(76,127,'#532919','#331810','#713326'),16,69,480,134);
    for(let j=0;j<3;j++){
      const y=77+j*39;
      for(let k=0;k<6;k++){
        const x=32+k*76;
        fill('#201915',x,y,49,26);fill('#231c15',x+43,y+7,26,10);
        fill(k%2?'#b8a074':'#e2cb9a',x+16,y,17,26);
        fill('#eee1c854',x+2,y+5,43,3);
      }
      fill('#b87f4e',19,y+26,473,5);
    }
  }else if(kim||marley){
    p.frame(24,62,149,154,4);
    p.frame(323,62,157,154,13);
    for(let j=0;j<5;j++)fill('#b18552',193+j*30,57,3,155);
    if(marley){
      for(const x of [31,246,469])palm(x,263,1.39);
      for(const x of [96,361])for(let i=0;i<6;i++){
        oval('#f5dd9c',x+23*Math.cos(i),89+22*Math.sin(i),9,10);
        glow(x,90,52,'#ffe9b360');
      }
    }
  }
  if(bodega)for(let k=0;k<17;k++){
    const x=k*30,y=34+29*Math.sin(k*.2);
    poly(['#da9a24','#852715','#c2681e','#597332'][k%4],x,y,x+28,y+1,x+13,y+37);
  }
  if(id!==94)occupant(g,shop,kim?108:333,222,kim?1:-1,'staff',0);
  counter(32,224,448,65,kim?'#775031':'#6c2e1b');
  if(bodega){
    for(let j=0;j<7;j++){
      const x=57+j*64;
      for(const d of [-1,1])fill('#2e1b15',x+d*12,253,5,81);
      oval('#592218',x,252,23,9);oval('#be623c',x,249,21,6);
    }
  }else for(const x of [117,372]){
    occupant(g,shop,x-39,291,1,'guest',x);
    fill('#3d281b',x-6,295,12,53);
    oval(kim?'#ab773e':'#f8e6c6',x,290,80,11);
    for(const u of [x-27,x+21]){
      fill('#dcc1a7',u,264,2,24);oval('#f3d9b8',u,266,6,10);oval('#672623',u,267,5,6);
    }
  }
  for(const x of [84,244,418])pendant(x,bodega?106:85,22);
  if(kim)palm(447,290,1.23);
}
