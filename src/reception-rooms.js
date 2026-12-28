import {occupant} from './occupants.js';

// Optional foyer interpretations, independently of exterior references.
// The lobby is behind the same full-height pane as the other interiors.
const scheme={
  1279:['#47674a','#c79e6c','courtyard'],
  104:['#34484e','#7c736a','library'],
  169:['#754333','#b78860','gallery'],
  45:['#642934','#d7bd99','gallery'],
  141:['#a28453','#ab845e','atrium'],
  310:['#33565c','#985432','library'],
  404:['#255c53','#ccac7a','courtyard'],
  479:['#575161','#918974','atrium'],
  492:['#512c23','#a78355','courtyard'],
};
export function receptionRoom(g,shop,p){
  if(shop.kind==='tower'||[99,211,278,869,501,1276].includes(shop.point)||
      shop.kind==='office'&&!shop.design.program&&shop.point!==1091){
    civicHall(g,shop,p);
    return true;
  }
  const colors=scheme[shop.point];
  if(!colors)return false;
  const [accent,stone,room]=colors;
  const {fill,oval,poly,vert,glow,palm,counter,print,pendant,label,rand}=p;
  const id=shop.point,left=id===104||id===169||id===141||id===404;
  const dark='#1c1817',gold='#e9cd8c';
  const desk=left?112:400,sofa=512-desk;
  fill(vert(26,258,dark,stone,'#42332c'),0,41,512,247);
  fill(vert(288,96,'#352424','#b8996f','#48362c'),0,288,512,96);
  for(let j=0;j<7;j++)fill('#2e1f1b66',0,295+j*j*2.7,512,1);
  if(room==='library'){
    for(let i=0;i<5;i++){
      const x=18+97*i;
      fill(dark,x,55,88,193);
      for(let j=0;j<4;j++){
        const y=95+47*j;
        fill(vert(y-38,38,'#d4914e','#362520'),x,y-38,88,38);
        if(id===104)for(let k=0;k<8;k++){
          const h=14+rand()*19;
          fill([accent,'#865633','#574334','#bba687'][k%4],x+4+10*k,y-h,8,h);
          fill(gold,x+4+10*k,y-7,8,2);
        }else{
          oval(stone,x+44,y-12,14,12);
          fill('#503428',x+38,y-29,12,10);
        }
      }
    }
  }else if(room==='courtyard'){
    for(let k=0;k<4;k++){
      const x=60+k*130;
      oval('#d9b786',x,117,60,74);
      oval(accent,x,117,54,68);
      fill(vert(112,155,accent,dark),x-54,117,108,155);
      oval('#fbefbd',x,96,10,19);glow(x,110,52,'#ecb7629d');
      for(const d of [-1,1])fill('#e2bd82',x+d*56-2,115,4,151);
    }
    palm(256,279,1.58);
  }else if(room==='gallery'){
    for(const x of [30,203,351]){
      const w=x===203?107:136;
      fill(accent,x,68,w,193);
      print(x+9,78,w-18,135,(id+x)%3,'');
      glow(x+w/2,80,71,'#ffd28e60');
    }
  }else{
    for(let j=0;j<6;j++){
      const u=155+j*15;
      fill(dark,u,54+j*19,512-u*2,234-j*22);
      fill(gold,u,54+j*19,512-u*2,3);
      for(const x of [u,511-u])fill(stone,x,54+j*19,2,234-j*22);
    }
    for(let i=0;i<48;i++){
      const x=256+rand()*200-100,y=39+rand()*70+(100-Math.abs(256-x))*.56;
      fill('#dfc08383',x,0,1,y);oval('#ffeea9',x,y,2,5);
      glow(x,y,13,'#fff2b560');
    }
  }
  occupant(g,shop,desk-16,235,left?1:-1,'reception',id);
  counter(desk-106,238,211,69,accent);
  fill('#1f2021',desk+19,204,41,24);fill('#746b58',desk+39,227,4,4);
  label(id%2?'RÉCEPTION':'ACCUEIL',desk,266,12,127,gold);
  for(const x of [sofa-46,sofa+46]){
    fill(dark,x-35,280,72,42);fill(accent,x-36,239,74,63);
    fill(stone,x-33,280,66,8);fill('#130f0d7b',x-36,289,74,14);
  }
  if(room!=='atrium')for(let k=0;k<3;k++)pendant(sofa+43*(k-1),65+rand()*36,15);
  palm(left?484:27,319,1.01);
  return true;
}

// Service spaces, cultural venues and office towers are never stocked
// like shops. Elevator banks and desk locations vary with the entrance.
function civicHall(g,shop,p){
  const {fill,oval,poly,vert,glow,palm,counter,print,pendant,label,rand}=p;
  const {point:id,seed}=shop;
  const vegetales=[13,19,20,21].includes(id),station=id===869;
  const dark='#1e262a',white='#eaf3ed',steel=vert(63,215,'#628285','#c9cbc0','#4c575c');
  const stone=vegetales?'#ab9677':station?'#748893':['#766458','#967654','#587481','#89664a'][seed%4];
  fill(vert(17,287,dark,stone,'#453931'),0,28,512,265);
  fill(vert(292,92,'#373532','#a8aba2','#555654'),0,292,512,92);
  for(let i=0;i<5;i++)fill('#34231861',0,295+i*i*5,512,1);
  if(station){
    // Wayfinding and seat rows. No invented services or departure times.
    for(let i=0;i<7;i++){
      const x=8+i*72;
      fill(vert(90,180,'#cbdce2','#687d85','#384551'),x,79,67,187);
      fill(dark,x,168,67,5);
    }
    fill('#162a42',44,63,287,100);
    label('DÉPARTS',115,83,17,110,white);
    label('المغادرة',257,83,18,123,white);
    for(let j=0;j<4;j++)for(let k=0;k<6;k++)
      fill(k===5?'#db9955':'#88a4bb',57+k*45,101+13*j,15+rand()*22,6);
    for(let i=0;i<5;i++){
      const x=35+i*54;
      fill(dark,x+9,241,5,64);fill(dark,x+33,241,5,64);
      fill('#305578',x,212,45,46);fill('#979b95',x,255,45,11);
    }
    for(const x of [344,420]){
      fill('#dd8e33',x,170,59,124);fill(dark,x+4,181,51,53);
      fill('#77959e',x+8,185,43,43);fill(dark,x+12,249,34,8);
    }
  }else if(id===99||id===211||id===501){
    const museum=id===99;
    fill(museum?'#513730':id===501?'#e1ccac':'#385670',0,60,512,217);
    for(let j=0;j<3;j++){
      const u=41+j*164;
      if(id===501){
        fill('#452d21',u-7,69,115,149);
        fill('#f1e7cf',u,76,101,135);
        for(let i=0;i<7;i++){
          const x=u+9+rand()*49,y=83+rand()*66;
          fill(['#373030','#165a65','#c04723','#dfae43'][(i+j)%4],x,y,10+rand()*33,18+rand()*33);
        }
      }else if(id===211&&j!==1){
        fill('#ede9d9',u,76,101,135);
        fill('#145295',u+5,81,91,67);
        label(j?'CINÉMA':'CULTURE',u+50,114,17,86,white);
        for(let i=0;i<6;i++)fill('#17364b',u+9,159+i*7,53+rand()*27,3);
      }else print(u,76,101,135,(id+j)%3,'');
      fill('#e5d7b3',u+23,217,54,8);glow(u+52,107,72,'#ffecbb5e');
      if(museum){
        fill('#36261f',u+8,260,84,66);
        fill('#ecd098',u+7,258,86,4);
        oval('#96663a',u+49,235,16,24);oval('#eec576',u+49,214,11,6);
        fill('#efffff31',u+8,191,84,66);fill(white,u+8,191,1,69);
      }
    }
    if(!museum){
      occupant(g,shop,112,248,1,'reception',1);
      counter(43,252,174,57,id===501?'#763d2d':'#16578e');
      palm(452,305,1.02);
    }
  }else if(id===278){
    // Criss-crossed escalators behind the mall's glass entrance.
    for(let j=0;j<6;j++){
      fill('#324045',9+j*84,64,76,202);
      fill('#98a8a6',10+j*84,71,74,63);
      fill('#f1d2a3',10+j*84,169,74,51);
    }
    for(const y of [83,149,241])fill('#e2d5bf',0,y,512,11);
    for(const d of [-1,1]){
      g.save();g.translate(256,0);g.scale(d,1);
      poly(steel,-182,280,161,78,174,97,-153,284);
      for(let j=0;j<23;j++)fill('#242729',-176+14*j,276-8.3*j,18,6);
      poly('#c4dee367',-182,281,157,83,157,45,-182,241);
      poly(dark,-182,241,157,45,157,40,-182,236);
      g.restore();
    }
    palm(41,317,1.05);palm(471,317,1.07);
  }else{
    const desk=seed%2?109:403,elevator=512-desk;
    for(let i=0;i<4;i++){
      const x=elevator-88+i*45;
      fill(steel,x,79,42,207);fill('#24262b',x,74,42,5);
      if(i%2===0)fill('#fdc65f',x+32,66,21,6);
      fill('#f7f7d96c',x+6,88,2,188);
    }
    fill('#413831',elevator-17,164,22,43);
    oval('#efd59b',elevator-6,177,4,4);
    if(vegetales){
      fill('#30452d',desk-97,62,194,163);
      for(let j=0;j<95;j++)oval(['#5f7637','#394f2e','#829353'][j%3],desk-88+rand()*178,70+rand()*149,5,12);
      label(String([13,21,20,19].indexOf(id)+1),desk-25,108,58,71,white);
    }else{
      for(let i=0;i<17;i++)fill('#1e191864',desk-96+12*i,66,5,164);
      label(id===1276?'TECHNOPARK':'ACCUEIL',desk,111,19,159,white);
    }
    if(seed%3||id===1276)occupant(g,shop,desk+17,226,-1,'reception',1);
    counter(desk-91,230,182,76,vegetales?'#695139':dark);
    fill(dark,desk-53,192,42,28);fill('#a5bdc0',desk-50,195,36,22);
    fill(dark,desk-35,219,5,8);
    if(id===1276)for(let k=0;k<3;k++){
      const x=elevator-71+k*54;
      fill(steel,x,217,21,92);fill('#65c68b',x,217,21,4);
      fill('#a9d8e460',x+21,232,29,52);
    }
    palm(248,303,vegetales?1.38:.79);
  }
  for(const x of [55,216,382]){
    fill(white,x,45,76,4);glow(x+37,52,61,'#ffe9b558');
  }
}
