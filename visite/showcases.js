import {southInterior} from './south-shops.js';
import {localInterior} from './local-shops.js';
import {hotelInterior} from '../src/hotel-studies.js';
import {iloliInterior} from '../src/iloli-study.js';
import {amoudInterior} from '../src/amoud-study.js';
import {heritageInterior} from '../src/heritage-studies.js';
import {cafeInterior} from '../src/cafe-studies.js';

// A recessed view, lit from within, behind the actual glass and door frames.
// Coordinates are in a 512 × 384 tile. Both atlases use their upright orientation.
export function drawInterior(g,shop,photos){
  if(southInterior(g,shop)||localInterior(g,shop,photos)||hotelInterior(g,shop)||iloliInterior(g,shop)||amoudInterior(g,shop)||cafeInterior(g,shop)||heritageInterior(g,shop))return;
  const {kind,district,base,trim}=shop, name=shop.name.toLowerCase();
  let state=Math.imul(shop.seed,0x9e3779b1);
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const cool=kind==='pharmacy'||kind==='office', lobby=kind==='office'||kind==='hotel';
  const cafe=kind==='cafe', eat=kind==='eat', pale=cool?'#c9efef':'#ffc17b', dark='#170f0b';
  const wood=cool?'#516664':['#71432c','#8d5434','#522e27','#5c3c29'][district%4];
  const white=cool?'#f6fffe':'#fff0c8';
  g.save();g.beginPath();g.rect(0,0,512,384);g.clip();
  const fill=(c,...a)=>{g.fillStyle=c;g.fillRect(...a)};
  const oval=(c,x,y,w,h)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()};
  const poly=(c,x,y,...p)=>{
    g.fillStyle=c;g.beginPath();g.moveTo(x,y);
    for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    g.closePath();g.fill();
  };
  const shader=(m,...colors)=>{
    colors.forEach((c,i)=>m.addColorStop(i/(colors.length-1),c));
    return m;
  };
  const vert=(y,h,...colors)=>shader(g.createLinearGradient(0,y,0,y+h),...colors);
  const glow=(x,y,r,c)=>{
    const m=shader(g.createRadialGradient(x,y,0,x,y,r),c,c.slice(0,7)+'00');
    fill(m,x-r,y-r,2*r,2*r);
  };
  const label=(title,x,y,size,w,c)=>{
    g.textBaseline='middle';g.textAlign='center';g.fillStyle=c;
    g.font='600 '+size+'px Georgia, serif';
    g.save();g.translate(x,y);g.scale(.83,1.09);g.fillText(title,0,0,w*1.1);g.restore();
  };
  // Sample a fraction of a single cell, leaving a gutter at its borders.
  function stock(id,x,y,w,h,u=.012,v=.012,a=.976,b=.976){
    const display=id>=8,img=display?photos.displays:photos.boutiques;
    if(!img)return;
    const cols=display?3:4,k=display?id-8:id;
    const dx=img.width/cols,dy=img.height/2;
    g.drawImage(img,(k%cols+u)*dx,(Math.floor(k/cols)+v)*dy,a*dx,b*dy,x,y,w,h);
  }
  function frame(x,y,w,h,id){
    fill(dark,x-7,y-8,w+14,h+18);
    fill(wood,x-6,y-7,w+12,h+14);
    fill(trim,x-3,y-3,w+6,h+6);
    stock(id,x,y,w,h);
    fill(vert(y,h,'#160d0a6b','#28170c05','#170c0969'),x,y,w,h);
  }
  function pendant(x,y,r){
    fill('#1d130d',x-1,0,2,y);
    fill('#bc8b53',x-3,y-9,6,9);
    poly(base,x-r,y+r*.48,x-r*.64,y-r*.35,x+r*.64,y-r*.35,x+r,y+r*.48);
    oval(white,x,y+r*.48,r,.17*r);
    oval('#fffbe8',x,y+r*.56,r*.25,r*.16);
    glow(x,y+r*.51,r*2.7,'#ffb34172');
    glow(x,y+r*.5,r*.63,'#ffecafaf');
  }
  function palm(x,y,s){
    g.save();g.translate(x,y);g.scale(s,s);
    oval('#170e0bb0',0,1,39,7);
    for(let j=0;j<21;j++){
      const dx=rand()*109-55,h=47+rand()*99-Math.abs(dx)*.79;
      g.beginPath();g.moveTo(0,-29);g.quadraticCurveTo(dx*.52,-h-11,dx,-h);
      g.quadraticCurveTo(dx*.73,-h+23,0,-29);
      g.fillStyle=['#283a24','#384929','#66793c','#99a452'][j%4];g.fill();
    }
    const shade=shader(g.createLinearGradient(-24,0,24,0),'#341f18','#be8855','#794929','#391f16');
    poly(shade,-22,-40,22,-40,16,-2,-16,-2);fill(shade,-24,-44,48,8);
    fill('#edc58372',-24,-44,48,2);g.restore();
  }
  // Strongest light falls across the counter, with contact shadows below.
  function counter(x,y,w,h,colour){
    fill('#140c09aa',x-5,y+5,w+10,h+7);
    fill(colour,x,y,w,h);
    for(let j=1;j<w-3;j+=6){
      fill('#130e0c58',x+j,y,2,h);fill('#ffe5bd2c',x+j+2,y,1,h);
    }
    fill(vert(y,h,'#130f0a93','#33180600','#160e0a92'),x,y,w,h);
    for(let j=0;j<38;j++){
      const u=x+rand()*(w-11),v=y+rand()*(h-5);
      fill(j%3?'#220e0847':'#ffc88846',u,v,rand()*8+2,1);
    }
    fill(trim,x,y+h-9,w,2);
    fill(vert(y-8,11,white,trim,'#915931','#44301e'),x-4,y-8,w+8,11);
  }
  // Original miniature prints for picture houses, galleries and dining rooms.
  function print(x,y,w,h,motif,title){
    g.save();g.translate(x,y);g.scale(w/100,h/140);
    fill('#110e0d',-5,-5,110,150);fill(trim,-3,-3,106,146);
    const sky=['#329a9b','#d66b41','#3c5a75','#297b99'][motif];
    fill(vert(0,125,sky,'#efc477'),0,0,100,140);
    oval('#ffe9a8',motif===1?35:68,41,21,21);
    for(let i=0;i<2;i++){
      const c=i?'#193136':'#ede7d3';
      for(let a=0;a<99;a+=10){
        const top=50+i*29+rand()*22;
        fill(c,a,top,10,128-top);
        if(!i)fill(sky,a+2,top+3,4,6);
      }
    }
    if(motif===0){
      for(const a of [16,49]){
        const y=a===49?56:33;
        poly('#21423d',a,y,a+4,y,a+1,96,a-5,96);
        for(let i=0;i<8;i++){
          const t=i*Math.PI/4;
          poly('#193836',a,y,a+Math.cos(t)*18,y+Math.sin(t)*13+4,
            a+Math.cos(t+.43)*10,y+Math.sin(t+.43)*10);
        }
      }
    }else if(motif===3){
      // Aéropostale poster in the café named for the aviator.
      poly('#434540',9,66,34,52,77,43,91,36,82,49,44,60);
      poly('#273738',38,55,26,34,35,32,55,51,60,78,52,81);
      poly('#273738',70,46,74,34,79,33,81,44);
      oval('#efe3c1',25,58,3,9);
    }else if(motif===1){
      fill('#263d41',69,34,11,66);fill('#213537',71,26,7,10);
      poly('#17242b',69,27,74,19,80,27);
      fill('#fff2be',72,37,5,8);
    }else{
      poly('#222d38',0,96,28,21,35,21,59,96);
      poly('#455872',35,21,46,22,82,96,59,96);
      for(let j=0;j<10;j++)fill('#f5da99',29-j*1.1,27+j*6,7+2*j,2.4);
    }
    fill('#152428',0,107,100,33);
    if(title)label(title,50,123,14,92,'#ffebc1');
    g.restore();
  }
  function board(x,items){
    fill(wood,x-6,104,121,139);fill('#1d2925',x,110,109,127);
    label('La carte',x+54,127,15,97,white);fill(trim,x+13,142,84,1);
    for(const [i,t] of items.entries())label(t,x+54,157+19*i,12,99,white);
  }
  // Full-height, backlit cases. A low rack of fresh produce is visible in
  // juice bars, porcelain and hand-hammered pots in the tea rooms.
  function niche(x,w,fruit){
    const y=77;
    fill('#22140d',x-6,y-7,w+12,173);
    fill(wood,x-4,y-5,w+8,170);
    fill('#312318',x,y,w,161);
    for(let i=0;i<3;i++){
      const b=y+51*i;
      fill(vert(b,46,'#ffb7579a','#9a631f54','#130b0a5c'),x,b,w,46);
      fill('#fcdf95',x+2,b,w-4,2);
      if(fruit&&i===1){
        // Clear necks and broad shoulders break up the rows of produce.
        for(let j=0;j<7;j++){
          const a=x+w*(j+.5)/7;
          const c=['#efaa27','#ad3d25','#93ae45'][j%3];
          fill('#eee1ba',a-4,b+5,8,13);
          fill(white,a-5,b+5,10,3);
          poly('#ebdeb8',a-4,b+13,a+4,b+13,a+9,b+21,a+9,b+44,a-9,b+44,a-9,b+21);
          fill(c,a-8,b+21,16,22);
          fill('#fffbd1a9',a-6,b+19,2,20);
          fill(white,a-4,b+27,8,8);
        }
      }else if(fruit){
        for(let l=0;l<3;l++){
          const a=x+l*w/3;
          const c=['#d18b26','#ac3422','#889238','#69944b','#eabb3d','#ab5423','#e18723','#67402b','#c7ae4b'][l+3*i];
          fill('#482f22',a,b+21,w/3,21);
          for(let j=0;j<20;j++){
            const cx=a+6+j%5*(w/3-14)/4,cy=b+17+Math.floor(j/5)*7+rand()*4;
            oval('#2d130850',cx+.5,cy+1,6,6);
            oval(c,cx,cy,5,6);
            oval('#fff1a780',cx-1.6,cy-2,1.9,1.2);
          }
          fill('#c48948',a+1,b+35,w/3-2,10);fill('#ffedbd',a+w/6-8,b+34,16,7);
          fill('#43362c',a+w/6-5,b+37,8,2);
        }
      }else{
        for(let j=0;j<3;j++){
          const p=x+(j+.5)*w/3;
          if((i+j)%3===1){
            const copper=shader(g.createLinearGradient(p-11,0,p+10,0),'#682919','#ffe2a1','#b36a31','#5c2813');
            oval(copper,p,b+33,11,11);fill(copper,p-6,b+19,12,5);
            oval(trim,p,b+17,3,3);
            poly(copper,p-7,b+38,p-16,b+22,p-7,b+29);
          }else{
            for(let k=0;k<2+(i+j)%2;k++){
              const cy=b+43-k*10;
              oval('#563724',p,cy,12,2);
              poly(vert(cy-10,10,white,'#c7a77e'),p-9,cy-10,p+9,cy-10,p+6,cy,p-6,cy);
              oval(white,p+9,cy-6,4,3);
            }
          }
        }
      }
      fill(wood,x,b+45,w,6);fill(trim,x,b+45,w,1.5);
    }
    for(const a of [x,x+w-4])fill('#f0b96835',a,y,4,155);
  }
  // Perspective ceiling with recessed lighting and a floor in the same grid.
  fill(vert(0,318,dark,wood,'#241510'),0,0,512,384);
  poly(vert(0,72,'#110f0d',wood),0,0,512,0,423,72,89,72);
  for(const x of [119,391])for(const y of [26,59]){
    const p=x+(x-256)*(60-y)/96;
    oval(white,p,y,10,2.1);glow(p,y,29,pale+'60');
  }
  fill(vert(290,94,'#36261e',cool?'#b4bebe':'#b38660','#634b3b'),0,290,512,94);
  for(let i=-5;i<=5;i++)
    poly('#2a1c1966',256+i*43,290,257+i*43,290,257+i*79,384,255+i*79,384);
  for(const y of [292,304,321,346,381])fill('#2b201863',0,y,512,1);
  fill(base,78,67,356,226);
  fill(vert(67,227,'#160e09a8','#fff3cd1c','#180d08b3'),78,67,356,226);
  for(const x of [76,431]){
    fill(wood,x,68,6,227);fill(trim,x+2,68,1,227);
    glow(x,135,90,pale+'35');
  }
  // Staggering the recessed and foreground bays keeps adjoining trades distinct.
  const right=shop.point===108||shop.seed%2===0;
  const cinema=kind==='culture'&&/cin[eé]|th[eé][aâ]tre/.test(name);
  if(cinema||kind==='culture'&&/galerie|gallery|art|culturel/.test(name)){
    for(let x=14;x<512;x+=13)
      fill(cinema?'#741e22':'#dfc99e',x,62,11,231);
    fill(vert(74,222,'#14080b9e','#edc06a10','#160e08ad'),0,64,512,232);
    const count=cinema||shop.seed%2===0?3:2;
    for(let i=0;i<count;i++){
      const x=40+432*(i+.5)/count;
      const w=count===2?158:90;
      print(x-w/2,91,w,141,(i+district+shop.seed)%3,cinema?['CASA','الغروب','MÉDINA'][i]:'');
      fill('#e0b15a',x-24,243,48,7);
      pendant(x,60,21);
    }
    if(cinema){
      poly('#721f22',156,292,356,292,483,384,29,384);
      for(const x of [70,439]){
        fill(trim,x,229,4,111);oval('#eabb65',x+2,229,7,7);
        oval('#382018',x+2,339,19,4);
      }
      counter(144,267,224,64,'#6e201f');
      label('B I L L E T S',256,293,18,186,white);
      glow(256,279,105,'#efbf683e');
    }else{
      palm(452,322,1.05);palm(37,315,.92);
    }
  }else if(/choco|pralin|neuhaus|bruges/.test(name)){
    for(let i=0;i<3;i++){
      const x=47+144*i;
      fill(wood,x,68,132,174);fill('#381d17',x+5,73,122,164);
      for(let row=0;row<3;row++){
        const y=118+52*row;
        if((row+i)%3===1){
          stock(9,x+5,y-40,122,40,.015,.675,.96,.175);
          fill(trim,x+5,y,122,3);continue;
        }
        for(let j=0;j<4;j++){
          const a=x+10+j*29,h=15+rand()*21;
          fill([trim,base,'#ae5136','#e6b694'][Math.floor(rand()*4)],a,y-h,26,h);
          fill('#ffdea3ad',a+12,y-h,3,h);fill('#ffdea3bc',a,y-h*.51,26,3);
        }
        fill('#d0a563',x+4,y,124,3);
        fill(vert(y,27,'#edb75b76','#f3cb6900'),x+5,y+3,122,27);
      }
      pendant(x+62,51,17);
    }
    counter(23,284,464,61,base);
    for(let i=0;i<5;i++){
      const x=33+i*89;
      for(let j=0;j<4;j++){
        const y=220+j*15;
        fill('#825433',x,y,87,11);
        for(let l=0;l<6;l++){
          const a=x+l*14+8;
          oval(['#5f2d19','#40211b','#ca8548','#ebd1ac','#94431e'][i],a,y,6,6);
          oval('#ffdc9280',a-2,y-2,2,1.4);
        }
        fill(trim,x,y+7,85,2);
      }
      fill(white,x+25,265,36,13);fill('#483928',x+31,270,24,2);
    }
    fill('#dce7dc2a',30,205,444,71);
    for(const x of [29,207,474])fill('#e1c180',x,201,4,81);
    fill('#ffefce',26,201,451,4);
  }else if(shop.point===375){
    // Sepia street poster behind the glazing along Abdelmoumen.
    fill('#483725',0,0,512,384);
    fill(vert(0,320,'#e3cf90','#b8a260','#61522e'),93,0,419,384);
    for(let k=0;k<6;k++){
      const x=135+k*66,y=72+rand()*65;
      const tint=k%2?'#383224':'#615234';
      oval(tint,x,y,20,30);oval('#ad985d',x+5,y+5,14,24);
      fill(tint,x-23,y-20,49,12);
      poly(tint,x-20,y+33,x+15,y+27,x+35,291,x-32,294);
      fill('#25221a',x-11,285,11,74);fill('#25221a',x+5,285,11,74);
      fill('#4b3822',x-1,y+1,19,4);
    }
    label('CASABLANCA',362,304,24,235,'#e1cc91');
  }else if(lobby&&shop.seed%5!==0){
    // Keep distinct sight lines behind hotel glass. Unverified interiors
    // are suggestions of lobbies, not tenant photographs.
    const marble=shop.point===43,atrium=[41,54,55,60,510,223,285].includes(shop.point);
    const C=marble?'#dbbb8d':atrium?'#a1a896':shop.seed%2?'#886447':'#694d3d';
    const warm=marble?'#ffeac0':atrium?'#def6f9':'#ffd492';
    const rightX=right?333:122;
    fill(vert(24,314,'#231c14',C,'#271e19'),0,0,512,384);
    fill(vert(36,260,'#292321','#171412','#433128'),138,41,236,262);
    for(let i=0;i<5;i++){
      const x=148+17*i,w=216-34*i,Y=52+19*i;
      fill('#251f1b',x,Y,w,247-i*26);
      for(const X of [x,x+w-5]){
        fill(C,X,Y,5,243-26*i);
        fill(warm,X+1,Y+17,1.3,112);
      }
      fill(C,x,Y,w,4);fill(warm,x+w*.31,Y+11,w*.38,2);
    }
    if(marble){
      for(const x of [70,440])for(let i=0;i<13;i++){
        fill(vert(40,224,'#9b7952','#ffe8b5','#906134'),x+i*4-26,33,3,242);
      }
      for(let j=0;j<52;j++){
        const x=256+(rand()-.5)*95,y=38+rand()*124-Math.abs(x-256);
        fill('#dcac74',x,0,.72,y);oval(warm,x,y,2,6);glow(x,y,11,'#ffecb271');
      }
    }else if(atrium){
      fill(vert(16,246,'#617282','#213039','#9a8b76'),0,16,512,243);
      for(let j=0;j<27;j++){
        const h=21+rand()*102;fill('#404d52',j*21,218-h,21,h);
        for(let i=0;i<4;i++)fill('#a4b7c345',j*21+2,222-h+i*14,12,4);
      }
      for(let j=0;j<7;j++)fill('#191b1d',j*84,0,3,264);
      for(let j=0;j<3;j++)fill('#1c2226',0,53+j*76,512,3);
      fill('#d0a76e',210,71,91,3);
    }else{
      for(const x of [25,383]){
        fill('#4e3826',x,42,104,219);
        for(let j=0;j<24;j++)fill('#251f1a',x+j*4,42,1.5,219);
        print(x+17,72,65,112,(shop.seed+x)%4,'');
      }
      if(shop.seed%2===0)counter(rightX-62,214,177,73,wood);
      else for(const x of [112,360]){
        fill('#291b17',x-47,243,92,55);fill(C,x-43,245,84,24);fill('#908073',x-42,275,82,2);
        fill('#2b201a',x-41,298,5,16);fill('#2b201a',x+37,298,5,16);
      }
      palm(right?50:462,297,.78);
      for(let k=0;k<3;k++)pendant(rightX-40+k*40,65+rand()*41,12);
    }
    for(let k=0;k<8;k++)fill('#ffebb02b',0,304+k*k*1.6,512,1);
    poly('#fae3c520',20,380,199,297,282,296,210,384);
    fill(vert(0,248,'#303a4499','#72879721','#a49a8714'),0,0,512,270);
  }else if(lobby){
    const reception=kind==='hotel';
    for(let x=85;x<430;x+=7) {
      fill('#180d0ca3',x,74,2,214);fill('#edb8883a',x+2,74,1,214);
    }
    fill(wood,145,67,222,193);
    fill(vert(69,192,'#201212e3','#42271a22','#201212ac'),145,69,222,192);
    for(const x of [145,365]){
      fill(trim,x,68,2,178);glow(x+1,158,56,pale+'68');
    }
    // Bronze fretwork around the reception desk on the larger hotels.
    if(reception&&district===8){
      for(const x of [100,381]){
        fill('#301c13',x,78,32,144);
        for(let y=83;y<214;y+=12)for(const u of [108,124]){
          poly('#c08241',u,y,u+6,y+5,u,y+10,u-6,y+5);
          poly('#ffde93',u,y+2,u+3,y+5,u,y+8,u-3,y+5);
        }
        glow(x+16,155,67,'#ffb93d58');
      }
    }
    // Clocks with narrow brass bezels over the reception desk.
    const clocks=shop.seed%3===0?0:1;
    for(let i=-clocks;i<=clocks;i++){
      const x=256+i*45;g.save();g.translate(x,0);g.scale(.72,1);g.translate(-x,0);
      oval('#3c2b21',x,123,15,15);oval(trim,x,122,14,14);oval('#252421',x,122,12,12);
      fill(white,x,112,1,10);
      g.save();g.translate(x,122);g.rotate(i*2.6+.7);fill(white,-.5,-8,1,9);g.restore();g.restore();
    }
    label(reception?'R É C E P T I O N':'A C C U E I L',256,160,14,174,white);
    label(reception?'الاستقبال':'مرحبا',256,182,14,148,trim);
    for(let x=0;x<512;x+=37)fill('#ffdfaa35',x,307,3,58);
    counter(104,234,305,69,base);
    for(const x of [171,327]){
      fill('#1c1e1a',x-18,205,36,19);fill('#2e2722',x-2,223,4,5);
      fill('#f7ecd921',x-17,206,34,1);
    }
    for(const x of [121,391]){
      fill('#b4884c',x,189,2,37);poly(white,x-15,206,x-10,187,x+10,187,x+15,206);
      glow(x,198,45,pale+'60');
    }
    palm(right?76:435,322,1.34);palm(right?425:85,284,.84);
    if(reception){
      for(const x of [175,242,306]){
        const y=43+rand()*28;
        fill(trim,x,0,1,y);oval('#885934',x,y,18,18);oval(white,x,y,15,15);
        for(let i=-2;i<=2;i++)fill('#9f6b3b',x+5*i,y-13,1,26);
        glow(x,y,49,'#ffd69b78');
      }
    }
  }else if(cafe||eat){
    const x=right?80:226,y=right?310:96;
    const healthy=/organic|bonheur|v[eé]g[eé]|green|healthy/.test(name);
    const fast=/burger|kfc|donald|snack|takos|bocadillo/.test(name);
    const asian=/sushi|wok|asia|thai|thaï|china|viet|jap|iloli/.test(name);
    const italian=/pizz|toscana|ferrarino|itali|luigi/.test(name);
    const brunch=/brunch|browse/.test(name);
    const takeaway=/boost|cups|espresso/.test(name);
    if(shop.point===186||shop.point===304){
      frame(58,72,177,177,4);
      frame(277,81,170,155,13);
    }else if(healthy){
      niche(x+9,185,true);
    }else if(brunch){
      niche(x+11,177,false);
    }else if(fast){
      fill('#211718',x,74,201,156);
      stock(8,x+4,81,193,74,.007,.688,.979,.27);
      for(let j=0;j<20;j++){
        const a=x+7+j*9.3;
        fill(j%3?'#91553a':white,a,163,9,38);
        fill('#ed9863',a,163,9,5);
      }
      fill(trim,x+2,155,196,3);fill(trim,x+2,199,196,3);
    }else if(eat&&!healthy&&shop.seed%3===1){
      print(x+2,83,91,142,shop.seed%3,'');
      print(x+111,83,91,142,(shop.seed+1)%3,'');
    }else{
      const table=shop.seed%2?13:4;
      // Use narrower wall bays for square imagery on a wide horizontal frontage.
      frame(x+11,73,149,201,table);
      for(let i=0;i<7;i++){
        fill(wood,x+168+i*5,73,3,173);fill('#ecc37463',x+168+i*5,73,1,173);
      }
    }
    if(shop.point===186||shop.point===87||shop.point===304){
      if(shop.point===87)frame(y,81,120,165,4);
    }else if(/avion|mermoz/.test(name))print(y,85,110,154,3,'CASABLANCA');
    else if(brunch)board(y,['Brunch','Café filtre','Omelette','Msemen']);
    else if(cafe&&!takeaway){
      if(shop.seed%2)niche(y,112,false);
      else frame(y,95,113,151,13);
    }
    else board(y,healthy?['Granola','Avocat','Salades','Jus pressés']:
      fast?['Menu','Sandwich','Frites','Boissons']:
      asian?['Entrées','Plats','Desserts','Boissons']:
      italian?['Pizza','Pasta','Dolci','Caffè']:
      cafe?['Espresso','Cappuccino','Latte','Atay']:
      [['Entrées','Plats','Desserts','Boissons'],['Salades','Grillades','Pâtisserie','Thé à la menthe']][shop.seed%2]);
    counter(x-18,249,245,56,wood);
    if(shop.point===186||shop.point===304){
      frame(58,72,177,177,4);
      frame(277,81,170,155,13);
    }else if(healthy){
      for(let i=0;i<6;i++){
        const a=x+6+i*16,h=27+rand()*8;
        fill(['#f69a2f','#ad2326','#87b14c'][i%3],a,240-h,14,h);
        fill('#ecdeba',a-1,240-h,16,3);fill('#f8ebbb',a+5,232-h,2,12);
        fill('#fffae473',a+1,243-h,2,h-6);
      }
    }else if(cafe&&!takeaway){
      stock(9,x+5,206,92,34,.04,.68,.92,.3);
      fill('#efdea443',x+5,206,92,34);
    }else for(let i=0;i<6;i++){
      const a=x+9+i*16,h=rand()*13+22;
      fill(base,a,240-h,13,h);
      fill(trim,a+3,234-h,7,8);fill(white,a,223,13,9);
      fill('#fff8d983',a+2,242-h,2,h-5);
    }
    for(const u of [x+148,x+196]){
      oval('#24110e',u,239,14,3);fill(white,u-9,226,18,12);oval('#4a2b17',u,226,8,2);
      oval(trim,u+10,231,4,4);oval('#552e21',u+10,231,2,2);
    }
    if(brunch)print(right?431:3,81,77,134,0,'');
    if(takeaway){
      const a=right?431:1;
      fill(wood,a,73,79,157);stock(12,a+3,75,73,151,.21,.03,.398,.574);
    }
    palm(right?468:42,315,healthy?1.32:.98);
    if(healthy||takeaway)palm(right?25:484,324,1.14);
    const booth=fast||brunch||asian||shop.seed%5===1;
    const square=healthy||brunch||booth||shop.seed%4===0;
    for(const k of [0,1]){
      const t=(k?359:141)+(rand()-.5)*47,b=k?318:305;
      oval('#1d110fab',t,b+48,63,10);
      if(takeaway&&k===1){
        // High bar, stools and a pair of tall paper cups.
        for(const z of [-1,1]){
          const a=t+z*56;
          fill('#241713',a-4,b-37,7,82);fill(trim,a-4,b-37,1,77);
          fill(wood,a+z*22,b-21,6,61);oval(base,a+z*22,b-21,15,4);
          fill(dark,a+z*22-10,b+17,22,3);
          poly(white,a-10,b-66,a+10,b-66,a+7,b-42,a-7,b-42);
          fill('#41281c',a-11,b-68,22,3);fill(base,a-8,b-60,16,11);
        }
        fill(wood,t-75,b-42,150,8);fill(trim,t-75,b-42,150,2);
        continue;
      }
      if(booth){
        fill('#301c17',t-80,b-47,160,91);
        fill(vert(b-46,57,wood,base,'#201619'),t-77,b-45,154,56);
        for(let l=-6;l<=6;l++)fill('#ffecd926',t+12*l,b-44,2,53);
        fill(wood,t-81,b+6,162,9);
        fill('#ebc16b',t-80,b-46,160,2);
      }else for(const d of [-1,1]){
        const a=t+58*d;
        for(const z of [-11,11])fill(dark,a+z,b+14,4,30);
        fill('#271c1a',a-10,b-25,21,34);
        fill(base,a-9,b-21,19,21);fill(wood,a-12,b-26,24,3);
        fill(wood,a-20,b+10,39,5);
      }
      fill('#211916',t-3,b,7,43);oval('#1f1611',t,b+43,23,4);
      if(square){
        fill('#432420',t-58,b,116,7);
        poly(eat?trim:wood,t-48,b-11,t+48,b-11,t+59,b+3,t-59,b+3);
      }else{
        oval('#39261e',t,b,57,12);oval(eat?'#e7d6b7':'#9a6547',t,b-4,56,10);
      }
      oval('#f2e7cb',t-21,b-4,14,3);
      if(eat){
        oval(healthy?'#71913c':'#b37633',t-21,b-7,11,4);
        for(let j=0;j<12;j++)oval(['#819044','#d49047','#ac3c2a'][j%3],t-29+rand()*16,b-7-rand()*5,2,2);
      }else fill('#d4c197',t-27,b-14,13,9);
      if(shop.point===186||shop.point===304){
      frame(58,72,177,177,4);
      frame(277,81,170,155,13);
    }else if(healthy){
        fill('#edb539',t+35,b-23,9,16);fill('#f5e1b5',t+36,b-32,2,17);
      }
      fill('#987550',t+15,b-22,6,19);
      for(let n=0;n<6;n++)oval(n%2?'#8a9639':'#5f762c',t+13+rand()*11,b-19-rand()*12,3,5);
      if(k===1&&!fast)oval('#eec485',t+18,b-29,3.8,4);
    }
    const count=2+shop.seed%4;
    for(let j=0;j<count;j++){
      const t=42+(j+.5)*428/count;
      pendant(t,42+rand()*49,count===2?31:count===3?21:15);
    }
  }else{
    const pair=kind==='pharmacy'?[2,2]:kind==='bakery'?[1,9]:kind==='culture'?[7,12]:
      /mobile|télé|phone|tech|gsm/.test(name)?[5,11]:
      /caftan|tissu|mode|styl|atelier|confection|fashion/.test(name)?[3,10]:
      /outil|droguerie|quincaill/.test(name)?[6,6]:
      /restoquip/.test(name)?[4,13]:
      /[ée]picerie|marché|market|aliment|bim|supeco/.test(name)?[0,8]:
      [[3,10],[0,8],[5,11]][shop.seed%3];
    const x=right?35:179;
    frame(x,33,298,288,pair[0]);
    const a=right?333:5;
    frame(a,53,172,221,pair[1]);
    counter(a-5,253,180,73,base);
    if(cool){
      fill('#c9eef32e',0,37,512,284);
      for(const y of [27,61]){
        fill('#dcffff',116,y,280,4);glow(256,y,96,'#ccffff49');
      }
      for(const c of ['#133720','#4effaa']){
        const o=c==='#133720'?3:0;
        fill(c,a+69+o,119+o,34,90);fill(c,a+41+o,147+o,90,34);
      }
      glow(a+86,164,92,'#35ff985e');
    }else{
      pendant(a+83,62,20);
      if(kind==='bakery'){
        stock(9,a+8,193,154,53,.028,.668,.95,.316);
        for(let i=0;i<4;i++){
          fill('#efe2bc',a+12+i*38,232,26,10);
          fill('#614931',a+16+i*38,236,16,2);
        }
      }
      if(kind==='culture')stock(12,a+9,213,152,34,.015,.6,.87,.161);
    }
  }
  // A little unevenness in the old timber and plaster at the room edges.
  for(const a of [0,438]){
    for(let j=0;j<29;j++){
      const x=a+rand()*70, y=63+rand()*210, h=10+rand()*53;
      fill(j%3?'#1e0a0613':'#ffd1920d',x,y,1+rand()*6,h);
    }
  }
  // Keep the side reveals darker and let the middle of the scene read
  // through the separate moving glass layer, even in direct daylight.
  fill(shader(g.createLinearGradient(0,0,512,0),'#0c0907d0','#18110918','#2a140600','#190c0521','#0d0a08d0'),0,0,512,384);
  fill(vert(0,384,'#0706048c','#30170404','#1a140b00','#16090422','#080604c7'),0,0,512,384);
  g.restore();
}
