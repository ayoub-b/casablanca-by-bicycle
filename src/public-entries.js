import {occupant} from './occupants.js';

// Recurring public spaces use the lights, paint and coordinate system of
// the shop window. Their fixtures are visible from the street, not flyable.
export function publicEntry(g,shop,paint){
  const {fill,oval,poly,vert,glow,palm,counter,print,pendant,label,rand}=paint;
  const {seed,design:{program:p}}=shop;
  const dark='#151b20',light='#eff6ec';
  const pool=p==='pool',gym=p==='fitness',school=p==='school',clinic=p==='health';
  const accent=pool?'#20533d':gym?'#a44628':clinic?'#428a8a':['#a75b37','#285c78','#36735e'][seed%3];
  const left=seed%2===0;
  if(left){g.save();g.translate(512,0);g.scale(-1,1)}
  if(pool||gym){
    fill(vert(44,231,'#171b21','#505461','#241c19'),0,26,512,276);
    for(let i=0;i<6;i++){
      const x=18+80*i;
      fill('#211e1d',x,60,78,213);
      fill(vert(71,171,'#374049','#a3acaa','#363435'),x+3,64,71,207);
      poly('#ffffff20',x+3,70,x+30,70,x+74,199,x+47,199);
      fill(dark,x+3,174,71,4);
    }
    for(let j=0;j<3;j++){
      const x=22+165*j;
      fill(dark,x,47,135,12);fill(light,x+2,57,131,4);glow(x+58,62,81,'#ecffff4b');
    }
    if(pool){
      for(let j=0;j<9;j++){
        const x=34+10*j;
        fill(j%3?'#ae8858':'#c3ac86',x,85,3,155);
        fill('#362c26',x,190,3,47);
      }
      for(const y of [114,219])fill('#824e32',24,y,106,9);
      for(const x of [198,276,355])pendant(x,121,34);
      for(const x of [111,389])fill('#392421',x,266,21,64);
      fill('#4b2620',71,253,382,32);
      fill('#a77239',74,258,375,5);
      poly('#754623',69,255,124,201,395,201,455,255);
      poly(seed%3?'#216550':'#275077',82,251,129,206,390,206,442,251);
      for(const y of [205,251])for(const x of [259,y===205?126:82,y===205?392:441])oval(dark,x,y,8,4);
      for(let i=0;i<11;i++){
        const x=258+rand()*129,y=217+rand()*26;
        oval(dark,x+1,y+1,6,3);oval(['#be4d33','#eee0b4','#d19933','#191c24'][i%4],x,y-3,5,5);
        oval('#fffee6ad',x-1,y-5,1.3,1.3);
      }
    }else{
      // Racked dumbbells, chrome guide rods, bench and sloped treadmills.
      for(let k=0;k<3;k++){
        const y=188+30*k;
        fill('#bcc3b9',33,y,138,4);
        for(let i=0;i<4;i++){
          const x=42+i*34;
          fill('#988a7e',x,y-9,24,5);
          for(const d of [0,18])fill(dark,x+d,y-16,9,18);
        }
      }
      for(const x of [34,163])fill(dark,x,165,5,145);
      for(const x of [219,354]){
        fill(dark,x,288,116,14);
        fill('#d0cfc4',x+5,284,105,4);
        poly(dark,x+93,291,x+99,291,x+83,165,x+75,165);
        fill(dark,x+60,157,48,29);fill(accent,x+64,161,39,19);
        fill('#bfdadf',x+73,166,19,3);
        fill(dark,x+40,196,57,6);
      }
      for(let j=0;j<4;j++)fill('#ffedbd43',11,314+j*13,483,1);
    }
  }else{
    // Lobby entrance facing the street, with a glazed vestibule behind.
    fill(vert(35,243,'#6d756e','#d1d1b3','#9a9f91'),0,39,512,250);
    fill(accent,0,213,512,65);
    fill('#e9e9d8',0,208,512,4);
    const x=175+seed%4*26;
    fill(dark,x,64,98,220);
    for(let j=0;j<4;j++){
      fill('#687577',x+j*9,70+j*22,98-j*18,211-j*22);
      fill(vert(68,200,'#e2efe9','#809496','#2d4649'),x+j*9+4,75+j*22,90-j*18,205-j*22);
      fill(light,x+36,80+j*22,26,4);
    }
    if(school){
      // A bulletin board, drawings pinned at different angles and cubbies.
      fill('#443522',19,85,137,123);fill('#a67747',23,89,129,115);
      for(let j=0;j<6;j++){
        const u=42+(j%3)*42,v=116+(j>2?54:0);
        g.save();g.translate(u,v);g.rotate(rand()*.18-.09);
        fill(j%3===0?'#ead38c':light,-16,-23,34,46);oval('#712e29',0,-19,2,2);
        fill(accent,-11,-11,24,4);
        for(let k=0;k<5;k++)fill('#5b6d6c',-11,-2+4*k,14+rand()*10,1.6);
        g.restore();
      }
      for(let j=0;j<6;j++){
        const u=309+30*j;
        fill(j%2?'#475d6b':accent,u,76,29,206);
        fill('#ebcf99',u+8,93,13,5);
        for(let k=0;k<3;k++)fill('#252121',u+6,115+k*6,16,2);
        fill('#222222',u+21,168,4,12);
      }
      palm(361,306,.74);
    }else{
      fill('#e7eee9',24,92,139,92);
      for(let j=0;j<4;j++){
        fill(accent,31,99+j*21,88-j*4,13);
        fill('#7e9590',129,99+j*21,25,13);
      }
      for(let j=0;j<3;j++){
        const u=51+j*43;
        fill('#334955',u-14,245,3,55);fill('#334955',u+12,245,3,55);
        fill(accent,u-20,210,39,42);fill('#d1d7c6',u-21,250,42,6);
      }
      if(clinic){
        for(const [w,h] of [[11,38],[38,11]])fill('#f5fffa',405-w/2,115-h/2,w,h);
        glow(405,115,42,'#e9fff7ae');
      }else print(341,68,82,132,seed%3,'');
      occupant(g,shop,381,225,1,'staff',4);
      counter(316,231,173,68,accent);
      fill('#22282b',417,191,40,27);fill(dark,435,216,4,10);
    }
    for(let j=0;j<3;j++){
      fill(light,57+j*169,42,68,6);glow(87+j*169,48,83,'#fffff091');
    }
    fill('#a8ced022',0,65,512,216);
  }
  if(left)g.restore();
}
