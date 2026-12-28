// Six mapped businesses. The architecture and stock are interpretations.
// Names and interior scenes share the regular 512px shop atlas.
const styles={
  799:['#193432','#f0d7a1','#b78958'],
  659:['#f5e3b8','#23594c','#43948b'],
  620:['#673138','#fce6bd','#cd995e'],
  259:['#124352','#fce8be','#cca168'],
  1286:['#232423','#f3e4c2','#c3864e'],
  1336:['#f5e8d2','#842638','#a43340'],
};

export function localMarquee(g,{point:id}){
  if(!styles[id])return false;
  const [base,text,trim]=styles[id];
  g.save();
  g.beginPath();g.rect(0,0,384,88);g.clip();
  g.fillStyle=base;g.fillRect(0,0,384,88);
  g.textAlign='center';g.textBaseline='middle';
  function word(label,x,y,w,font){
    g.font=font;g.fillStyle=text;g.fillText(label,x,y,w);
  }
  g.fillStyle=trim;
  if(id===799){
    for(const y of [5,8,79,82])g.fillRect(7,y,370,1);
    word('Le Beaubourg',192,47,338,'italic bold 56px Georgia, serif');
  }else if(id===659){
    g.fillRect(190,14,2,60);
    word('MARCHÉ',94,28,155,'700 31px Alexandria, sans-serif');
    word('MAÂRIF',94,62,155,'700 31px Alexandria, sans-serif');
    word('سوق المعاريف',284,42,158,'bold 38px sans-serif');
  }else if(id===620){
    for(const x of [22,236])g.fillRect(x,33,125,1.8);
    word('Vida',192,32,118,'italic bold 54px Georgia, serif');
    word('PÂTISSERIE   •   ARTISAN BOULANGER',192,70,347,'600 18px Alexandria, sans-serif');
  }else if(id===1286){
    g.beginPath();g.ellipse(45,44,27,27,0,0,Math.PI*2);g.fill();
    g.fillStyle=base;
    for(let i=0;i<4;i++)g.fillRect(15,48+i*6,60,2);
    word('Café',126,46,74,'italic 35px Georgia, serif');
    word('K Y O T O',268,46,191,'600 48px Alexandria, sans-serif');
  }else if(id===1336){
    for(const x of [51,333]){
      for(const s of [-1,1]){
        g.strokeStyle='#4b5636';g.lineWidth=3;g.beginPath();g.moveTo(x,18);
        g.quadraticCurveTo(x+s*4,35,x+s*14,51);g.stroke();
        g.beginPath();g.ellipse(x+s*14,55,14,13,0,0,Math.PI*2);g.fill();
        g.fillStyle='#ffcb9d';g.beginPath();g.ellipse(x+s*14-4,51,3,2,-.55,0,Math.PI*2);g.fill();
        g.fillStyle=trim;
      }
      g.fillStyle='#56663b';g.beginPath();g.ellipse(x+8,19,10,5,-.4,0,Math.PI*2);g.fill();g.fillStyle=trim;
    }
    word('4 Cerises',192,33,188,'italic bold 51px Georgia, serif');
    word('P Â T I S S E R I E',192,70,205,'700 18px Alexandria, sans-serif');
  }else{
    for(const x of [48,336]){
      g.save();g.translate(x,44);
      g.rotate(Math.PI/4);g.fillRect(-14,-14,28,28);g.restore();
    }
    word('فيروز',192,23,145,'bold 36px sans-serif');
    word('F A Y R O U Z',192,65,231,'bold 33px Georgia, serif');
  }
  g.restore();return true;
}

export function localInterior(g,{point:id},photos){
  if(!styles[id])return false;
  const market=id===659,baker=id===620,fayrouz=id===259,kyoto=id===1286;
  const dark='#271914';
  g.save();g.beginPath();g.rect(0,0,512,384);g.clip();
  function fill(c,...r){g.fillStyle=c;g.fillRect(...r)}
  function oval(c,x,y,rx,ry,r=0){
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,r,0,2*Math.PI);g.fill();
  }
  // Select an individual bay from the existing stock atlas, retaining the
  // painted shelves when running without images.
  function display(index,x,y,w,h){
    const img=index<8?photos?.boutiques:photos?.displays;
    if(!img)return;
    const cols=index<8?4:3,k=index<8?index:index-8;
    const W=img.width/cols,H=img.height/2;
    g.drawImage(img,(k%cols+.013)*W,(Math.floor(k/cols)+.013)*H,.974*W,.974*H,x,y,w,h);
    fill('#52270d32',x,y,w,h);
  }
  const shade=g.createLinearGradient(0,0,0,384);
  for(const [t,c] of [[0,dark],[.24,market?'#999474':'#ad6437'],[.47,'#473529'],[.6,'#261e19'],[1,'#886345']])
    shade.addColorStop(t,c);
  fill(shade,0,0,512,384);
  // Ceiling joists converge on the rear wall.
  for(let n=-4;n<=4;n++){
    const x=256+114*n;
    g.fillStyle='#1f18157a';g.beginPath();
    g.moveTo(x,0);g.lineTo(x+13,0);g.lineTo(261+n*38,108);g.lineTo(256+n*38,108);g.fill();
  }
  fill(dark,0,104,512,8);
  if(id===1336){
    // Chilled cases fill the right two windows. The glazed door sits to the left.
    fill('#e2bd82',7,111,107,213);
    fill('#351c18',21,119,78,221);
    display(1,121,110,171,140);
    display(9,314,110,178,134);
    for(const x of [117,306]){
      fill('#6d422f',x,204,182,155);
      fill('#35282a',x+2,208,178,106);
      for(let j=0;j<2;j++){
        const y=250+53*j;
        fill('#f7d8af',x+2,y,178,3);fill('#ffecb8',x+2,y-39,178,2);
        for(let i=0;i<5;i++){
          const X=x+19+i*36,C=(i+j+x)%3?'#ece2c1':'#693524';
          oval('#ab916b',X,y-4,16,5);
          fill(C,X-13,y-22,26,17);
          fill('#8b4935',X-13,y-12,26,2);
          oval('#f8dfae',X,y-22,13,4);
          for(let k=-1;k<=1;k++)oval(k?'#bc272b':'#621e1e',X+6*k,y-25,3,4);
        }
      }
      fill('#fff6de21',x,209,182,107);
      fill('#fff6de50',x+22,209,9,107);
      fill('#fff6de50',x+35,209,3,107);
    }
  }else if(market||baker){
    // Leave the central aisle clear between the two runs of display cases.
    for(const side of [0,298]){
      fill('#241912',side,113,214,220);
      for(let j=0;j<5;j++){
        const y=147+39*j;
        fill('#694124',side,y,214,9);
        fill('#e0b07b',side,y,214,2);
        fill('#ffdc96',side,y+8,214,2);
        for(let i=0;i<5;i++){
          const x=side+i*43;
          if(market){
            const color=['#c6361e','#7c972c','#e38515','#7a4127','#ecd353'][(i+j*3+side)%5];
            for(let k=0;k<15;k++){
              const u=x+6+7.5*(k%5)+2*Math.sin(k),v=y-4-7*Math.floor(k/5)+2*Math.sin(k*2+i);
              oval(color,u,v,4.6,4.5);oval('#44110e68',u+1,v+2,4,2);
              oval('#fff59b90',u-1,v-2,1.8,1.1);
            }
          }else if(j<2){
            for(let k=0;k<5;k++){
              const u=x+8*k;
              oval('#a95d26',u,y-14,4,15,.28);
              for(let n=0;n<3;n++)oval('#efb656',u-n*1.7,y-23+n*7,3,1.6,.4);
            }
          }else{
            fill('#d2b88e',x+2,y-2,39,2);
            for(let k=0;k<3;k++){
              const u=x+4+12*k;
              fill(i%2?'#9c542f':'#e0b970',u,y-12,9,10);
              oval('#fff0c8',u+4,y-12,5,3);
              oval('#bd2b1d',u+4,y-15,2.4,2.4);
            }
          }
        }
      }
      fill('#33261f',side,316,214,68);
      for(let n=0;n<16;n++)fill('#745033',side+n*13.4,316,10,68);
    }
    if(baker){
      display(1,4,115,207,200);
      display(9,301,115,207,158);
    }else{
      display(8,3,114,208,156);
      display(0,304,114,205,156);
    }
  }else{
    // Lit bottle niches, benches and tables with different place settings.
    for(let i=0;i<8;i++){
      const x=64*i;
      fill(fayrouz?'#173438':'#35251c',x,111,58,118);
      for(let j=0;j<3;j++){
        const y=143+j*32;
        fill('#f1b571',x,y,58,2);
        for(let n=0;n<7;n++){
          const c=['#843717','#73642c','#b97828'][(i+j+n)%3],h=10+6*Math.cos(n*5+j);
          fill(c,x+n*8+2,y-h,5,h);fill(c,x+n*8+3,y-h-5,2,6);
          fill('#f4d293',x+n*8+2,y-h*.6,5,3);
        }
      }
    }
    display(fayrouz?13:4,fayrouz||kyoto?330:15,105,167,133);
    if(kyoto){
      fill('#262927',14,109,186,117);
      for(let j=0;j<7;j++){
        const y=121+14*j;
        fill('#dcc49f',26,y,52+19*Math.sin(2*j),4);
        fill('#b49876',96,y,54+9*Math.sin(3*j),3);
        fill('#f6d990',171,y,14,4);
      }
    }
    fill(fayrouz?'#216064':kyoto?'#805135':'#793725',0,235,512,74);
    for(let x=0;x<512;x+=13)fill('#110c0a55',x,235,2,68);
    for(const x of [47,156,360,464]){
      fill(dark,x-4,279,8,102);
      oval('#563825',x,283,45,9);oval('#eec895',x,279,45,8);
      for(const s of [-1,1]){
        oval('#ffead6',x+s*26,277,12,4);
        if(kyoto){
          fill('#e9d8b8',x+s*26-5,268,10,8);
          oval('#422b20',x+s*26,268,5,1.7);
        }else{
          fill('#eee4b9',x+s*16,261,1,16);oval('#efdbac',x+s*16,260,4,5);
        }
      }
      fill('#3c2014',x-4,248,8,30);fill('#ffdf8a',x-3,244,6,12);
    }
  }
  for(const x of [54,157,256,355,458]){
    const y=99+28*Math.cos(.02*x);
    fill(dark,x-1,0,2,y);
    const glow=g.createRadialGradient(x,y,3,x,y,62);
    glow.addColorStop(0,'#ffd57fbb');glow.addColorStop(1,'#ffa24900');
    fill(glow,x-62,y-62,124,124);
    oval('#e09235',x,y,fayrouz?8:15,fayrouz?22:9);
    oval('#fff0c6',x,y+5,fayrouz?6:14,fayrouz?14:4);
  }
  g.restore();return true;
}

export function localStudy(ctx){
  const {shop,panel,block,quad,plaque,planter,fan,sides,white,cream,ink,wood,
    glass,glassUV,bulb,cloth,ceramic,marble}=ctx;
  const {point:id,w,h}=shop;
  if(!styles[id])return false;
  const [base,text,trim]=styles[id];
  const market=id===659,fayrouz=id===259,baker=id===620;
  const frame=market?text:baker?'#6a422c':base;
  const top=h-(market?.9:baker?.96:.81);
  const door=market?.96:.82;
  const entry=id===1336?-w*.386:0;
  panel(0,h/2,.055,w,h,white,glass,glassUV);
  block(0,.067,.228,w,.134,.456,'#958577');
  block(entry,top/2,.115,.045,top,.104,frame);
  block(entry,2.38,.152,2*door,.08,.157,frame);
  block(0,(h+top)/2,.17,w,h-top,.296,base);
  block(0,h-.053,.237,w,.106,.423,frame);
  block(0,top+.018,.196,w,.09,.38,trim);
  for(const s of sides){
    block(entry+s*door,top/2,.15,.123,top,.27,frame);
    block(entry+s*.113,1.21,.223,.03,.69,.136,trim);
    block(s*(w/2-.133),top/2,.215,.266,top,.41,frame);
    block(s*(w/2-.132),.28,.235,.264,.316,.436,ink);
  }

  if(id===799){
    // Brass railings, two relief panels in each bay and a hung fabric canopy.
    plaque(0,h-.448,.391,4.21,.52,trim);
    const span=w/2-door;
    for(const s of sides){
      const x=s*(door+span/2);
      block(x,.38,.175,span,.48,.274,frame);
      block(x,.62,.22,span,.045,.276,trim);
      block(x,2.265,.11,span,.081,.19,frame);
      for(let j=1;j<=5;j++){
        const X=s*(door+span*j/6);
        block(X,1.74,.146,.039,2.26,.126,frame);
        panel(X-.009,1.51,.214,.008,1.53,trim);
      }
      for(const d of sides){
        const X=x+d*span*.23;
        panel(X,.372,.315,span*.433,.338,trim);
        panel(X,.372,.32,span*.427,.3,'#22453f');
        panel(X,.372,.325,span*.393,.242,frame);
      }
      block(x,.995,.52,span,.043,.039,trim);
      for(const d of [-1,0,1])block(x+d*(span/2-.26),.58,.52,.034,.826,.034,frame);
      planter(s*(w/2-.75),.14,.335,.866,.386,'#6e3a23',13);
    }
    const a=[-w/2,2.54,.99],b=[w/2,2.54,.99],c=[w/2,top,.215],d=[-w/2,top,.215];
    quad(a,b,c,d,frame,cloth);quad(d,c,b,a,'#17292a',cloth);
    block(0,2.45,.973,w,.18,.042,frame,cloth);
    panel(0,2.385,.999,w,.018,cream);
    for(let j=1;j<14;j++){
      const x=w*(j/14-.5);
      quad([x-.01,2.542,.994],[x+.01,2.542,.994],[x+.01,top,.222],[x-.01,top,.222],trim);
    }
  }else if(market){
    // Glazed tile jambs, segmented canvas and produce bins tilted to the street.
    plaque(0,h-.494,.416,3.83,.684,frame);
    for(let i=0;i<17;i++){
      const l=w*(i/17-.5),r=l+w/17;
      const a=[l,2.482,.984],b=[r,2.482,.984],c=[r,top,.253],d=[l,top,.253];
      const tint=i%2?base:frame;
      quad(a,b,c,d,tint,cloth);quad(d,c,b,a,tint,cloth);
      const n=(l+r)/2;
      panel(n,2.407,.984,r-l,.15,tint,cloth);
      quad([l,2.333,.984],[n,2.267,.984],[r,2.333,.984],[n,2.359,.984],tint,cloth);
    }
    const span=w/2-door-.39;
    for(const s of sides){
      const x=s*(door+.08+span/2);
      for(let i=0;i<6;i++)panel(s*(w/2-.133),.65+i*.399,.425,.24,.388,trim,ceramic);
      block(x,.349,.294,span,.432,.495,wood);
      for(let k=0;k<4;k++)panel(x,.192+.106*k,.547,span,.074,'#a76c3d');
      for(let i=0;i<4;i++){
        const X=x+(i-1.5)*span/4,u=span/8-.017;
        const tint=['#c34325','#7a8a2c','#f09a2a','#c8ae38'][(i+s+1)%4];
        block(X,.637,.364,2*u,.154,.401,'#905627');
        quad([X-u,.67,.558],[X+u,.67,.558],[X+u,.939,.15],[X-u,.939,.15],tint);
        for(let k=0;k<8;k++){
          const a=X+u*((k%4)-1.5)*.49,b=.75+.09*(k%2)+.052*Math.sin(5*k+i),z=.536-.019*k;
          const c=k%3?tint:'#ffba51';
          quad([a-.056,b,z],[a,b-.058,z+.026],[a+.063,b,z],[a,b+.078,z-.04],c);
        }
      }
    }
  }else if(baker){
    // Ribbed oak pilasters and a pale stone pastry counter under brass lamps.
    plaque(0,h-.514,.426,3.72,.736,trim);
    const span=w/2-door;
    for(const s of sides){
      const x=s*(door+span/2);
      block(x,.323,.187,span,.38,.278,cream,marble);
      block(x,.552,.238,span,.079,.367,'#e1ccac',marble);
      block(x,1.258,.182,span,.038,.231,trim);
      block(x,2.36,.134,span,.083,.176,frame);
      for(let k=1;k<=3;k++)block(s*(door+k*span/4),1.713,.117,.037,2.276,.116,frame);
      for(const k of [.217,span-.509]){
        const X=s*(door+k);
        block(X,1.49,.195,.316,2.77,.273,wood);
        for(let j=-2;j<=2;j++)block(X+j*.061,1.49,.336,.037,2.768,.063,'#a46b46');
      }
      for(let k=0;k<3;k++){
        const X=x+(k-1)*1.13;
        block(X,2.705,.495,.028,.465,.023,trim);
        block(X,2.466,.495,.291,.146,.204,trim);
        panel(X,2.382,.584,.222,.051,'#ffdea4',bulb);
      }
    }
    block(0,top-.036,.428,w,.102,.821,base);
    panel(0,top-.07,.842,w,.014,trim);
  }else if(id===1336){
    // Two projecting awnings over the chilled cases, outside a side entrance.
    const start=entry+door+.14,span=(w/2-.28-start)/2;
    plaque(start+span,h-.445,.399,3.456,.623,trim);
    block(entry,2.748,.197,1.55,.56,.235,trim);
    for(let i=0;i<5;i++)panel(entry,2.541+i*.086,.319,1.49,.018,'#ea9b70');
    for(let j=0;j<2;j++){
      const x=start+(j+.5)*span,l=x-span/2+.103,r=x+span/2-.103;
      block(x,.349,.22,span,.43,.344,base,marble);
      block(x,.562,.258,span,.066,.418,trim);
      block(x,1.655,.153,.045,2.203,.163,'#af8762');
      block(x,2.256,.117,span,.056,.16,'#af8762');
      for(const s of sides){
        const X=x+s*(span/2-.067);
        block(X,1.69,.184,.128,2.7,.255,'#d7b788');
        panel(X,1.74,.317,.038,2.42,trim);
      }
      const a=[l,2.502,.888],b=[r,2.502,.888],c=[r,top,.247],d=[l,top,.247];
      quad(a,b,c,d,trim,cloth);quad(d,c,b,a,'#732532',cloth);
      panel(x,2.411,.888,r-l,.184,trim,cloth);
      for(let k=0;k<12;k++){
        const p=l+(r-l)*k/12,q=l+(r-l)*(k+1)/12;
        quad([p,2.326,.89],[p+.061,2.263,.89],[q-.061,2.263,.89],[q,2.326,.89],trim,cloth);
      }
      panel(x,2.358,.896,r-l,.014,base);
    }
    block(start+span,1.57,.246,.23,2.892,.244,base,marble);
    block(start+span,.39,.272,.31,.507,.348,trim);
    for(let k=-2;k<=2;k++)panel(start+span+.039*k,1.793,.374,.013,2.21,'#b68c66');
  }else if(id===1286){
    // Tall charcoal screens shade the outside tables. Warm light under the
    // thin cornice separates the café from the residential floors.
    plaque(0,h-.447,.397,4.118,.612,base);
    block(0,top-.051,.536,w,.122,.907,frame);
    panel(0,top-.096,.994,w,.016,trim);
    const span=w/2-door-.1;
    for(const s of sides){
      const x=s*(door+span/2);
      block(x,.259,.196,span,.254,.234,'#47342a');
      block(x,2.324,.138,span,.114,.219,base);
      block(x,.414,.181,span,.06,.33,trim);
      for(let i=1;i<6;i++)block(s*(door+i*span/6),1.659,.114,.039,2.554,.097,base);
      for(let i=0;i<10;i++){
        const X=s*(w/2-.295-i*.137);
        block(X,1.666,.307,.056,2.577,.232,'#604533');
        panel(X-.013,1.655,.426,.018,2.54,trim);
      }
      for(let i=0;i<5;i++){
        const X=s*(door+.424+i*.934);
        panel(X,top-.123,.98,.12,.021,'#ffdea4',bulb);
        for(let j=0;j<3;j++)panel(X,2.483+.17*j,.196,.86,.021,'#855937');
      }
      for(const i of [1,2.82]){
        const X=s*(door+i);
        block(X,.172,.434,.55,.084,.269,base);
        block(X,.52,.436,.06,.657,.081,ink);
        block(X,.855,.407,.712,.048,.367,trim);
        block(X+s*.081,.937,.434,.12,.107,.116,cream);
        panel(X+s*.081,.979,.498,.121,.011,wood);
      }
      planter(s*(w/2-.896),.134,.348,1.158,.387,base,11);
    }
  }else if(fayrouz){
    // Three recessed arches edged in brass. Fill each spandrel up to the lintel.
    plaque(0,h-.419,.429,2.86,.63,trim);
    for(const x of [0,-w*.31,w*.31]){
      const r=x===0?.85:.946,y=2.025,ry=.858;
      for(let k=0;k<16;k++){
        const arc=j=>[x-r*Math.cos(j*Math.PI/16),y+ry*Math.sin(j*Math.PI/16),.301];
        const a=arc(k),b=arc(k+1);
        quad(a,b,[b[0],top,.301],[a[0],top,.301],cream,marble);
      }
      fan(x,y,.329,r+.045,ry+.045,base,.121);
      fan(x,y,.336,r-.039,ry-.039,trim,.025);
      for(const s of sides){
        block(x+s*(r-.017),y/2,.171,.124,y,.302,base);
        panel(x+s*(r-.043),y/2,.333,.024,y,trim);
      }
      if(!x)continue;
      block(x,.384,.168,2*r,.496,.284,base);
      for(let j=-2;j<=2;j++)panel(x+j*.337,.39,.315,.331,.428,'#35858a',ceramic);
      block(x,.638,.217,2*r,.067,.341,trim);
      for(let k=-2;k<=2;k++)block(x+k*.31,1.405,.122,.025,1.464,.066,base);
    }
    for(const s of sides){
      block(s*1.03,top/2,.174,.339,top,.282,cream,marble);
      block(s*3.23,top/2,.175,.42,top,.281,cream,marble);
      block(s*1.03,1.864,.375,.182,.463,.122,trim);
      panel(s*1.03,1.864,.441,.104,.375,'#ffc471',bulb);
      for(const y of [1.777,1.951])panel(s*1.03,y,.446,.113,.024,base);
    }
  }
  return true;
}
