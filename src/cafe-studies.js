// The three storefronts use the same material and tile budget as every other
// address. The last 124 rows of their interior atlas carry joinery and foliage.
const organic=87,cantine=186,bondi=108;
const study=id=>id===organic||id===cantine||id===bondi;
function random(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0) / 4294967296);
}
const timber=[.006,.995,.994,.934];
const room=[.008,.68,.992,.21];
const print=7;

export function cafeStudy({shop,block,panel,quad,sign,glass,bulb,cloth,white,sides,nameUV}){
  const {point:id,w,h}=shop;
  if(!study(id))return false;
  const rand=random(id),frame='#241f1d',post='#382721',oak='#e4b489';
  const base=h-(id===organic?1.17:id===cantine?.72:.39);
  const ledge=id===cantine?.9:.12;
  const middle=id===organic?w*.113:id===cantine?.28:w*.28;
  const doorX=id===organic?w*.34:id===cantine?middle:-w*.165;
  function bay(l,r,sill,columns,top){
    const W=r-l,x=(r+l)/2;
    for(const a of [l,r])block(a,(base+sill)/2,.144,.082,base-sill,.163,frame);
    for(const y of [sill,top,base])block(x,y,.155,W,.07,.155,frame);
    for(let i=1;i<columns;i++){
      const X=l+W*i/columns;
      block(X,(base+sill)/2,.147,.044,base-sill,.097,frame);
      panel(X+.015,(base+sill)/2,.197,.008,base-sill,'#76685a');
    }
    if(id===organic){
      for(let j=0;j<columns;j++)panel(l+W*(j+.5)/columns,(base+top)/2,.184,.029,base-top,frame);
      panel(x,(base+top)/2,.192,W,.032,frame);
    }
  }
  function plant(x,z,W,H,leafHeight,variant,y=.115){
    const t=y+H,C=id===cantine?'#8a6b55':'#a47854';
    block(x,y+H/2,z,W,H,.37,C);
    if(id!==cantine)panel(x,y+H/2,z+.19,W,H,white,print,timber);
    block(x,t,z,W+.022,.028,.39,id===bondi?frame:oak);
    block(x,t+.016,z,W*.93,.021,.274,post);
    panel(x,t-.034,z+.197,W,.015,post);
    if(id===bondi)for(const d of sides)block(x+d*W*.48,y+H/2,z+.193,.037,H,.042,frame);
    const top=t+leafHeight;
    const r=W*(id===cantine?.61:id===organic?.439:.49);
    for(let i=0;i<5;i++){
      const X=x+(rand()-.5)*r*1.6;
      quad([x-.021,t-.02,z+.12],[x+.021,t-.02,z+.12],[X+.018,t+.75*leafHeight,z],[X-.018,t+.75*leafHeight,z],post);
    }
    // A convex canopy with a central fold, side returns and irregular tips.
    const bottom=t+leafHeight*(id===cantine?.39:id===organic?.22:.06),mid=(top+bottom)/2;
    const U=(variant%4)*.25;
    function segment(a,b,c,d,l,r,u,v){
      quad(a,b,c,d,white,print,[U+.006+.238*l,.918-.164*u,U+.006+.238*r,.918-.164*v]);
    }
    const crown=[x+r*(rand()-.5)*.9,top,z+.09];
    for(const s of sides){
      const edge=[x+s*r,mid,z],base=[x+s*r*(id===bondi?.96:.69),bottom,z+.04];
      const tip=[x+s*r*(id===bondi?.97:.66),top-(.055+rand()*.16)*leafHeight,z+.06];
      const c=[x,bottom-.035,z+.18],m=[x,mid,z+.28];
      if(s>0){
        segment(c,base,edge,m,.5,1,0,.5);segment(m,edge,tip,crown,.5,1,.5,1);
      }else{
        segment(base,c,m,edge,0,.5,0,.5);segment(edge,m,crown,tip,0,.5,.5,1);
      }
    }
    if(id===organic&&W>.51||id===cantine){
      for(let j=0;j<7;j++){
        const X=x+(rand()-.5)*r*1.93,Y=mid+rand()*(top-mid)*1.44;
        const Z=z+.29;
        quad([x-.009,t,z],[x+.009,t,z],[X+.01,Y,Z],[X-.01,Y,Z],post);
        for(const s of sides){
          const l=X+s*.124;
          quad([X,Y-.12,Z],[l,Y-.04,Z+.04],[l,Y+.04,Z+.06],[X,Y-.04,Z+.01],s>0?'#466224':'#7f9637');
        }
      }
    }
    for(let j=0;j<30;j++){
      const a=j*2.4,b=.026+rand()*.071,dx=Math.sin(a)*b;
      const X=x+r*(.73+.345*rand())*Math.cos(a),Y=mid+(top-bottom)*(.32+.234*rand())*Math.sin(a);
      const Z=z+.114+rand()*.064;
      quad([X-b,Y-.062,Z],[X+b*.66,Y-.023,Z+.013],[X+dx,Y+b*1.23,Z+.019],[X-b,Y-.062,Z],
        ['#355123','#728a39','#53712a','#23462b','#466730'][j%5]);
    }
  }
  const wall=id===organic?'#c79363':id===cantine?'#d9cdb9':'#bfa588';
  panel(0,h/2,.033,w,h,wall);
  block(0,.052,.28,w,.104,.57,'#b7a89c');
  panel(id===bondi?doorX:0,(base+.09)/2,.104,id===bondi?w*.548:w-.21,base-.09,white,glass,room);
  block(0,(base+h)/2,.163,w,h-base,.29,wall);
  if(id===organic){
    // Separate left dining room, timber pier and right-hand door.
    const l=-w*.44,r=w*.446;
    bay(l,.044*w,ledge,4,base-.775);
    bay(.182*w,r,ledge,3,base-.775);
    block(w*.291,1.057,.196,.067,1.92,.1,frame);
    for(const [x,W] of [[-.47*w,.06*w],[middle,.138*w],[.473*w,.054*w]]){
      block(x,base/2,.215,W,base,.25,wall);
      panel(x,base/2,.344,W,base,'#e4b687',print,timber);
      for(let j=1;j<12;j++)panel(x,base*j/12,.345,W,.011,'#825336');
    }
    block(0,base+.029,.457,w,.118,.938,wall);
    panel(0,base+.043,.929,w,.091,white,print,timber);
    for(let j=-3;j<=3;j++)block(j*w/7.8,base-.037,.76,.062,.015,.075,frame);
    panel(0,h-.527,.321,w,1.043,post);
    for(let k=0;k<14;k++)block(w*((k+.5)/14-.5),h-.525,.339,.062,1.045,.04,wall);
    for(let k=0;k<9;k++){
      const y=h-.067-k*.116;
      block(0,y,.392,w,.079,.086,wall);
      panel(0,y,.44,w,.078,white,print,timber);
    }
    block(0,h-.455,.476,w*.369,.924,.097,post);
    panel(0,h-.451,.529,w*.368,.903,white,sign,nameUV);
    const heights=[1.13,1.62,1.43,.93,1.56];
    for(const [i,height] of heights.entries())plant(w*(-.432+.148*i),.51,.138*w,.406,height,i);
    plant(w*.47,.382,w*.054,.31,1.17,0);
    plant(middle,.414,.325,.175,.369,1,1.74);

  }else if(id===cantine){
    const left=-w*.445,right=w*.442;
    const top=base-.42;
    for(const s of sides){
      const l=s<0?left:middle+1.02,r=s<0?middle-1.02:right;
      const X=(l+r)/2;
      bay(l,r,ledge,3,top);
      block(X,.471,.173,r-l,.932,.24,wall);
      block(X,ledge+.043,.225,r-l+.052,.054,.23,'#675d50');
      for(const [a,b] of [[s<0?-w*.5:right,s<0?left:w*.5],
        [middle+s*.59,middle+s*1.02]]){
        const x=(a+b)/2;
        block(x,base/2,.21,Math.abs(a-b),base,.256,wall);
        block(x,1.62,.367,.133,.387,.105,'#ffd680',bulb);
        for(const y of [1.414,1.825])block(x,y,.385,.163,.046,.128,frame);
      }
      plant(X-.387,.494,.56,.323,s<0?.91:1.415,s+1);
      plant(X+.466,.535,.53,.27,s>0?.81:1.445,s+2);
    }
    bay(middle-.59,middle+.59,.135,2,2.342);
    const l=middle-.741,r=middle+.741,b=2.425;
    const a=[l,b,1.042],c=[r,b,1.042],d=[r,base,.293],e=[l,base,.293];
    quad(a,c,d,e,'#15141c',cloth);quad(e,d,c,a,'#15141c',cloth);
    block(middle,b-.05,1.032,r-l,.103,.057,'#1b1820');
    block(middle,base-.034,.31,r-l,.086,.092,'#202027');
    panel(-.217*w,h-.366,.313,.443*w,.562,white,sign,nameUV);
  }else{
    // The full mapped wall includes the adjoining recessed lobby.
    const l=-.439*w,r=.109*w,split=2.072,W=r-l;
    const dark='#271d1b',sandstone='#ccad8a';
    for(const [x,width] of [[-.47*w,w*.06],[.136*w,w*.053],[.415*w,w*.17]]){
      block(x,h/2,.185,width,h,.298,sandstone);
      for(let j=1;j<9;j++)panel(x,h*j/9,.335,width,.014,'#93775e');
    }
    const a=doorX-.895,b=doorX+.895;
    for(const x of [l,r])block(x,base/2,.154,.1,base,.156,frame);
    for(const x of [a,b])block(x,split/2,.163,.076,split,.117,frame);
    for(const x of [doorX-W*.227,doorX+W*.227])
      block(x,(base+split)/2,.143,.064,base-split,.098,frame);
    for(const y of [split,base])block(doorX,y,.163,W,.091,.169,frame);
    for(const x of [(l+a)/2,(b+r)/2]){
      block(x,.145,.186,a-l,.087,.164,frame);
      block(x,split/2,.142,.03,split,.09,frame);
    }
    block(doorX,base+.113,.47,W+.36,.338,.778,dark);
    for(const y of [base-.065,base+.303])block(doorX,y,.49,W+.389,.044,.824,'#744837');
    panel(doorX,base+.118,.866,W+.36,.271,'#4e3229');
    for(const side of sides){
      const X=doorX+side*(W/2+.24);
      block(X,2.38,.483,.023,.163,.426,dark);
      block(X,2.33,.691,.154,.11,.152,dark);
      block(X,2.269,.691,.249,.029,.212,'#dcd3b3',bulb);
    }
    const x=r-.981,y=2.737,R=.565;
    for(let j=0;j<32;j++){
      const p=i=>[x+R*Math.cos(i*Math.PI/16),y+R*Math.sin(i*Math.PI/16),.26];
      quad([x,y,.26],p(j),p(j+1),[x,y,.26],'#ffec81');
    }
    panel(x,y,.261,.875,.414,white,sign,nameUV);
    const lobby=.246*w;
    panel(lobby,h*.5,.087,.167*w,h,'#332922');
    block(lobby,base,.357,.167*w,.315,.57,'#ad8b70');
    panel(lobby,1.295,.118,.15*w,2.42,'#2c2723');
    panel(lobby,1.311,.121,.133*w,2.19,'#4c4540');
    block(lobby,1.32,.153,.045,2.39,.079,dark);
    for(let i=0;i<4;i++)block(lobby,.05+i*.039,.49-.096*i,.171*w,.081,.126,'#a19387');
    for(const d of sides)for(let k=0;k<2;k++)
      plant(doorX+d*(1.56+k*1.345),.48,1.34,.56,.597+rand()*.129,k+(d+1));
    plant(w*.415,.47,1.55,.529,.81,0);
    // The needles are grouped into drooping whorls on a slender trunk.
    const tree=w*.429;
    block(tree,1.96,.415,.086,3.8,.079,post);
    for(let k=0;k<8;k++)for(const d of sides){
      const X=tree+d*(1.03-.091*k+rand()*.31),Y=1.14+k*.367+rand()*.183,Z=.48+rand()*.085;
      quad([tree,Y,.46],[X,Y+.229,Z],[X,Y+.267,Z],[tree,Y+.04,.46],post);
      for(let j=0;j<8;j++){
        const x=tree+(X-tree)*(j+rand())/8,y=Y+j*.032+rand()*.12,b=.055+rand()*.111;
        quad([x-b,y-.047,Z],[x+b,y-.08,Z],[x+d*b*.91,y+b*1.25,Z+.093],[x-b,y-.047,Z],j%3?'#344632':'#445736');
      }
    }
  }
  if(id===bondi)return true;
  const handle=id===organic?.348*w:doorX;
  for(const s of sides)block(handle+s*.059,1.17,.239,.027,.539,.095,'#927b5e');
  return true;
}

// Brush strokes on a shared baseline. Capitals and descenders deliberately
// extend above and below the connecting strokes.
const strokes={
  O:'M13 1C3 -2 -5 19 5 19C14 20 19 0 11 1C4 2 4 14 17 10',
  K:'M1 7Q5 -2 9 2L3 19M18 1Q15 7 6 11C10 8 10 20 17 17',
  C:'M13 6C20 -8 1 4 2 15Q3 25 17 14',
  L:'M1 11C9 10 18 -5 10 1C5 5 7 15 1 19Q3 16 15 19L17 17',
  G:'M14 5C14 -7 -3 8 3 17Q7 22 13 12L9 25Q4 28 8 22L17 15M9 11L16 10',
  a:'M10 10C7 6 0 14 2 18Q5 21 10 10L8 16Q8 21 14 15',
  n:'M0 16L5 10L3 18C7 12 13 5 10 14Q8 21 15 15',
  g:'M10 11C6 5 -2 18 3 18Q6 18 10 10Q6 30 1 26Q-1 24 14 15',
  r:'M0 16L5 9Q11 10 8 13Q6 21 13 15',
  i:'M0 16L5 10Q0 24 10 15M6 6L6.5 5',
  c:'M9 12C13 5 0 11 2 17Q4 21 13 15',
  h:'M0 16C14 4 9 -5 6 3L2 19C6 13 13 5 10 14Q8 21 15 15',
  e:'M0 16C17 10 5 5 2 15Q1 23 14 15',
  t:'M0 16L9 3C6 10 -1 26 13 15M2 9L12 8',
  d:'M9 11C4 5 -2 20 3 18Q9 17 14 1Q3 26 16 15',
  u:'M0 15L5 10C-2 23 7 19 11 10Q6 22 15 15'
};
function lettering(g,text,y,W,H){
  const advance=c=>c===' '?9:c==='i'?9:'OLKCG'.includes(c)?16:12;
  const length=[...text].reduce((n,c)=>n+advance(c),0);
  g.save();g.translate(192-W/2,y);g.scale(W/length,H/20);
  g.strokeStyle='#291a15';g.lineJoin='round';g.lineCap='round';g.lineWidth=1.96;
  for(const c of text){
    if(c!==' ')g.stroke(new Path2D(strokes[c]));
    g.translate(advance(c),0);
  }
  g.restore();
}

export function cafeMarquee(g,shop){
  const id=shop.point;
  if(id===cantine){
    g.fillStyle='#d9cdb9';g.fillRect(0,0,384,88);
    lettering(g,'La Cantine de Gauthier',9,357,52);
    return true;
  }
  if(id!==organic&&id!==bondi)return false;
  g.save();
  g.fillStyle=id===organic?'#dfb488':'#ffed86';
  g.fillRect(0,0,384,88);
  const rand=random(361);
  g.textAlign='center';g.textBaseline='middle';
  if(id===organic){
    for(let i=0;i<650;i++){
      g.fillStyle=i%2?'#77321911':'#ffffff21';
      g.fillRect(rand()*384,rand()*88,rand()*37,rand()*1.3);
    }
    const ink='#362115';
    g.strokeStyle=ink;g.fillStyle=ink;g.lineWidth=2.1;
    for(const s of [-1,1])for(let i=0;i<9;i++){
      const a=i/8*2.35-1.42,x=192+s*34*Math.cos(a),y=18+15*Math.sin(a);
      g.beginPath();g.moveTo(192,40);
      g.bezierCurveTo(195-s*3,15,x,28,x,y);g.stroke();
      g.beginPath();g.ellipse(x,y,5,2.1,s*a,0,Math.PI*2);g.fill();
    }
    lettering(g,'Organic Kitchen',36,278,27);
    g.font='600 8px Alexandria, sans-serif';
    g.fillText('HEALTHY RESTAURANT & FOOD MARKET',192,77);
  }else{
    g.translate(192,0);g.scale(.84,1);
    g.fillStyle='#33271e';g.font='800 61px Alexandria, sans-serif';
    for(let j=0;j<5;j++)g.fillText('BONDI'[j],(j-2)*74,31,34);
    g.font='600 15px Alexandria, sans-serif';g.fillText('C O F F E E   K I T C H E N',0,73);
  }
  g.restore();return true;
}

// Derived drawings of the rooms, reflected opposite elevations and plants.
// They are painted once per streamed address, never in the render loop.
export function cafeInterior(g,shop){
  const id=shop.point;
  if(!study(id))return false;
  const rand=random(id),bond=id===bondi,kitchen=id===organic;
  const rect=(c,...a)=>{g.fillStyle=c;g.fillRect(...a)};
  const oval=(c,x,y,w,h,t=0)=>{
    g.beginPath();g.ellipse(x,y,w,h,t,0,Math.PI*2);g.fillStyle=c;g.fill();
  };
  function gradient(y,h,...colors){
    const c=g.createLinearGradient(0,y,0,y+h);
    colors.forEach((v,i)=>c.addColorStop(i/(colors.length-1),v));return c;
  }
  function poly(color,...p){
    g.beginPath();g.moveTo(p[0],p[1]);for(let k=2;k<p.length;k+=2)g.lineTo(p[k],p[k+1]);
    g.fillStyle=color;g.fill();
  }
  g.save();g.beginPath();g.rect(0,0,512,384);g.clip();
  rect(gradient(0,250,'#181516','#503924','#281e1a','#94806d'),0,0,512,384);
  rect(kitchen?'#272020':'#5f5345',0,73,512,112);
  if(kitchen){
    // Market crates behind the right door, scattered bottles on the left.
    for(const [x,w] of [[11,127],[327,85]]){
      rect('#1e1915',x,60,w,148);
      for(let j=0;j<5;j++){
        const y=86+j*26;
        rect('#815435',x,y,w,4);rect('#ad845e',x,y,w,1);
        for(let i=0;i<16;i++){
          const a=x+4+i*(w-8)/16;
          if(x>300){
            for(let k=0;k<4;k++)oval(['#a83718','#d8b456','#64833c','#94301b','#bf7026'][j],a+rand()*5,y-3-rand()*12,2.73,3.8);
          }else{
            const h=7+rand()*13;
            rect(['#797636','#753327','#635133','#b8a163'][i%4],a,y-h,4,h);rect('#352b26',a+1,y-h-3,2,4);
            rect('#dfcb98',a,y-h*.74,4,4);
          }
        }
      }
    }
    poly('#f2de86',145,6,150,6,178,49,175,49);
    poly('#d1bd7b',203,6,206,6,223,49,221,49);
    rect('#b59b75',197,99,44,74);rect('#484147',200,102,38,66);
    for(let j=0;j<9;j++)rect('#ecd8b2',204,108+j*6,rand()*29,1.3);
  }else{
    // Banquette, wood table edges and pendant pools of light.
    rect('#958674',0,57,512,102);
    for(let j=0;j<6;j++){
      const x=36+j*88;
      rect('#372923',x-24,82,48,57);rect('#b59872',x-20,86,40,49);
      poly('#55382b',x-19,134,x+9,90,x+18,134);
    }
    rect('#372921',0,138,512,27);
    for(let k=0;k<16;k++){
      const x=k*34;
      rect('#1e1a18',x,162,4,44);rect('#432d1f',x-16,162,34,4);
      rect('#c49664',x-16,159,34,3);
      rect('#cdc1ac',x-9,152,6,7);
    }
    for(const x of bond?[67,213,396,470]:[92,155,364,420]){
      const y=bond?105:82;
      rect('#211e18',x,0,1.3,y);
      const c=g.createRadialGradient(x,y,0,x,y,66);
      c.addColorStop(0,'#ffd484dd');c.addColorStop(1,'#ffb03a00');rect(c,x-66,y-66,132,132);
      poly('#fff1bd',x-11,y+4,x-5,y-8,x+5,y-8,x+11,y+4);
      oval('#fff9dc',x,y+4,11,2);
    }
    if(!bond)for(const x of [22,144,335,453]){
      for(let j=0;j<30;j++)rect('rgba(245,207,144,'+(.34+.22*Math.sin(j))+')',x+j,31,1,152);
    }
  }
  // Opposite stucco, shutters and wrought iron are brightest in the transom.
  g.save();g.globalAlpha=bond?.62:kitchen?.195:.118;
  g.translate(0,bond?-9:-44);g.transform(1,-.027,0,1,0,0);
  rect(gradient(0,183,'#82a3c7','#cac8b9','#655d58'),0,0,512,187);
  for(const start of [-49,143,358]){
    rect('#c8bca9',start,12,168,122);
    rect('#f6e5c4',start-1,12,170,7);
    rect('#6e665b',start-1,19,170,5);
    for(let j=0;j<3;j++){
      const x=start+9+j*53;
      rect('#494647',x,37,35,53);rect('#81766c',x+2,37,29,17);
      rect('#e4d8c6',x+19,37,2,52);
      for(let k=0;k<8;k++)rect('#46403a',x+4*k,69,1,19);
      rect('#463832',x-3,68,42,2);
      rect('#e6dccb',x-5,88,45,5);
    }
  }
  g.restore();
  if(bond){
    // Open centre bay, aisle and table legs disappearing into the room.
    rect(gradient(106,145,'#161417','#503219','#bea68f'),194,106,124,153);
    for(const x of [97,152,369,411]){
      rect('#292623',x,76,1,44);
      rect('#c5bfb0',x-4,115,8,7);
      poly('#ffefd3',x-14,127,x-4,121,x+4,121,x+14,127);
      oval('#fff1cd',x,128,14,2);
    }
    poly('#c9b9a8',201,250,234,184,275,184,314,250);
    for(let i=0;i<6;i++){
      for(const s of [-1,1]){
        const x=252+s*(26+i*7);
        rect('#422e23',x,158+i*3,4,21+i*6);
        rect('#b07e50',x-4,157+i*3,12,3);
        oval('#ffcf7e',x,127-i*5,1+i*.36,1+i*.36);
      }
    }
    rect('#e0d1b8',184,244,141,11);
  }
  // Independent patches prevent repeated outlines across a row of tubs.
  for(let n=0;n<4;n++){
    const x=n*128;
    rect(gradient(260,90,'#647b32','#2a4622','#192e1b'),x,260,128,90);
    for(let j=0;j<590;j++){
      const a=rand()*128,b=rand()*86;
      const t=rand()+.39*Math.cos(a*.18+b*.13+n)-.005*b;
      const color=t<.02?'#162f1b':t<.37?'#2e5123':t<.61?'#447531':t<.85?'#66943c':t<1.09?'#8aa84a':'#b0c779';
      oval(color,x+a,261+b,2+rand()*4,1.4+rand(),rand()*3);
    }
  }
  rect('#c19467',0,350,512,34);
  for(let j=0;j<400;j++)rect(j%2?'#55342239':'#fff4c026',rand()*512,350+34*rand(),rand()*105,.7+rand());
  for(let i=1;i<4;i++)rect('#53392b',0,350+i*8,512,1);
  g.restore();return true;
}
