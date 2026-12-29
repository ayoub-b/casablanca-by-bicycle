import * as T from '../../vendor/three.module.js';
import {Path} from '../city.js';
import {paths} from './lots.js';
// One small atlas for the lettering, one indexed mesh per 110 m cell.
// Local X points right from the pavement and positive Z faces the viewer.
export function boulevardDetails(scene,city){
  if(!city.boulevards)return ()=>{};
  // Keep the horizon. Cull only distant garden boundaries and road surfaces.
  scene.traverse(o=>{
    if(!o.isBatchedMesh)return;
    // With 0.6 light-mode reach this ends at the 1450 m fog horizon.
    if(o.name==='city walls')o.userData.reach=2420;
    if(o.name==='garden walls')o.userData.reach=480;
    if(o.material?.userData?.pools)o.userData.reach=Math.min(o.userData.reach||980,620);
  });
  const tex=document.createElement('canvas');tex.width=tex.height=1024;
  const g=tex.getContext('2d'),cells=new Map(),rows=new Map();
  g.fillStyle='white';g.fillRect(0,0,1024,1024);
  function paint(text,bg,fg){
    if(rows.has(text))return rows.get(text);
    // 36 cells above the four 256 px shop interiors. Leave the last
    // strip white for plain materials. Reserve a 2 px gutter on every side.
    const i=rows.size,x=(i%3)*340,y=Math.floor(i/3)*64;
    if(i>=36)return [.39,.01,0,0];
    g.save();g.translate(x,y);g.scale(340/512,64/96);g.fillStyle=bg;g.fillRect(0,0,512,96);
    g.textAlign='center';g.textBaseline='middle';g.font='800 61px Arial,sans-serif';
    g.fillStyle=fg;g.shadowColor='#25211b50';g.shadowBlur=3;g.shadowOffsetY=3;
    if(text==='Bricodéco'){
      g.textAlign='left';g.font='bold 81px Arial';g.fillStyle='#b61e30';g.fillText('Brico',68,53,190);
      g.beginPath();g.moveTo(24,38);g.lineTo(72,10);g.lineTo(121,38);g.lineTo(104,38);g.lineTo(72,22);g.lineTo(42,38);g.fill();
      g.fillRect(38,39,26,34);g.fillStyle='#edb22c';g.fillRect(43,45,17,21);
      g.fillStyle='#e7ae13';g.fillText('déco',258,53,205);
    }else if(text==='KIA'){
      g.lineWidth=6;g.strokeStyle='#fff';g.beginPath();g.ellipse(256,48,83,41,0,0,Math.PI*2);g.stroke();
      g.font='bold 64px Arial';g.fillText('KIA',256,52,124);
    }else if(text==='Roca'){
      g.font='italic 800 78px Arial';g.fillText(text,256,40,409);
      g.beginPath();g.moveTo(100,86);g.quadraticCurveTo(153,64,277,76);g.quadraticCurveTo(380,87,410,70);g.lineTo(406,79);g.quadraticCurveTo(346,94,260,83);g.fill();
    }else if(text==='Shell'){
      g.beginPath();g.moveTo(209,76);g.lineTo(187,49);
      g.bezierCurveTo(183,-5,329,-5,325,49);g.lineTo(303,76);g.closePath();g.fill();
      g.fillStyle='#ffc82a';g.fillRect(220,70,72,8);
      for(let j=-3;j<=3;j++){
        g.beginPath();g.moveTo(256+j*6,68);g.lineTo(263+j*18,16+3*j*j);g.lineTo(249+j*18,16+3*j*j);g.fill();
      }
    }else g.fillText(text,256,52,465);
    g.restore();
    const uv=[(x+2)/1024,1-(y+62)/1024,336/1024,60/1024];rows.set(text,uv);return uv;
  }
  // Four shop interiors in the unused bottom band of the lettering atlas.
  // Shelves, pale fluorescent tubes and a reflection of the opposite building.
  function display(i){
    const x=256*i;g.save();g.translate(x,784);
    g.fillStyle='#19242c';g.fillRect(0,0,256,216);
    const hues=['#a86d42','#ca9b31','#656b44','#643435','#7e9388','#bfbbb0','#bc775e'];
    for(let j=0;j<5;j++){
      const y=68+29*j;
      for(let m=0;m<17;m++){
        const c=(i*41+m*37+j*17)%hues.length,h=10+c*1.95,b=6+14*m;
        g.fillStyle=hues[c];g.fillRect(b,y-h,12,h);
        g.fillStyle='#f9e5cc99';g.fillRect(b+1,y-h+3,10,3);g.fillRect(b+1,y-6,5,2);
        g.fillStyle='#0005';g.fillRect(b+9,y-h,3,h);
      }
      g.fillStyle='#a5927c';g.fillRect(0,y,256,3);g.fillStyle='#141617';g.fillRect(0,y+3,256,3);
    }
    for(let m=0;m<4;m++){
      g.fillStyle='#e9e9d8';g.fillRect(12+m*67,16,32,2);
      g.fillStyle='#3e3436';g.fillRect(5+m*78,39,4,164);
    }
    const grad=g.createLinearGradient(64,0,104,216);
    grad.addColorStop(0,'#e1f3ff44');grad.addColorStop(.52,'#283d4966');grad.addColorStop(1,'#45525d55');
    g.fillStyle=grad;g.fillRect(0,0,256,216);
    g.fillStyle='#d5ecfa1e';g.beginPath();g.moveTo(20,0);g.lineTo(129,0);g.lineTo(87,216);g.lineTo(0,216);g.fill();
    g.restore();
    return [(x+3)/1024,27/1024,250/1024,210/1024];
  }
  const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry();
  function frame(X,Z,nx,nz){
    const key=Math.floor(X/110)+','+Math.floor(Z/110);
    if(!cells.has(key))cells.set(key,{pos:[],norm:[],col:[],uv:[],idx:[]});
    const {pos,norm,col,uv,idx}=cells.get(key);
    function block(x,y,z,w,h,d,colour,letter=null,angle=0){
      const shape=letter?plane:cube,A=shape.attributes,j=pos.length/3,cs=Math.cos(angle),sn=Math.sin(angle);
      const color=new T.Color(colour);
      for(let i=0;i<A.position.count;i++){
        const a=w*A.position.getX(i),b=h*A.position.getY(i),c=d*A.position.getZ(i);
        const u=x+a*cs+c*sn,v=z+c*cs-a*sn;
        pos.push(X+nz*u+nx*v,y+b,Z-nx*u+nz*v);
        const ax=A.normal.getX(i),az=A.normal.getZ(i),U=ax*cs+az*sn,V=az*cs-ax*sn;
        norm.push(nz*U+nx*V,A.normal.getY(i),-nx*U+nz*V);
        const ao=letter?1:(.69+.31*Math.min(1,Math.max(0,y+b)/1.44))*(.93+.065*A.position.getY(i)+.035*Math.sin(x*5+z*13));
        col.push(color.r*ao,color.g*ao,color.b*ao);
        if(letter)uv.push(letter[0]+A.uv.getX(i)*letter[2],letter[1]+A.uv.getY(i)*letter[3]);
        else uv.push(.39,.01);
      }
      for(const i of shape.index.array)idx.push(i+j);
    }
    const sign=(text,x,y,z,w,h,bg,fg)=>{
      block(x,y,z,w,h,.14,bg);
      block(x,y,z+.077,w,h,0,'white',paint(text,bg,fg));
    };
    return [block,sign];
  }
  const fascia={
    12126:['#365379','#ffffff'],12088:['#ef9b10','#1a2233'],12082:['#006647','#ffffff'],1188:['#662733','#fff1e3'],1201:['#bf1f24','#ffffff'],1131:['#faf9f1','#1d3459'],
    38218:['#be1d30','#fff'],3011:['#aa1234','#fff'],10104:['#c5262e','#fff']
  };
  for(const b of city.buildings){
    const p=b.boulevard;if(!p?.front)continue;
    const {x,z,a,c,L}=p.front;
    const shift=p.id===18228?-7.7:p.id===18327?6.25:p.id===18950?5.52:({1131:5.5,1201:.5,1188:-4.4,38218:-5.5,12126:-5.6}[p.id]||0);
    const [box,sign]=frame(x+a*(L/2-shift),z+c*(L/2-shift),c,-a);
    const arc=p.kind==='arc',brico=p.sign==='Bricodéco',food=p.sign==='KFC',mall=p.kind==='glass';
    const width=Math.min(L-.15,food?9.4:brico?12.8:mall?11.2:p.sign==='Roca'?7.36:14);
    const bg=food?'#b2252c':brico||mall||arc?'#f8f6f1':p.kind==='well'?'#ddd0b6':'#22494c';
    const fg=mall?'#25576a':arc&&!food?'#8a392c':p.kind==='well'?'#ac5251':'#fff6df';
    if(p.extension){
      const size=Math.min(L-.22,({1131:13,1201:9,1188:7}[p.id]||Math.max(3.6,p.sign.length*.49)));
      const palette=[['#23434a','#fff1ca'],['#f1e4d1','#81382d'],['#933f32','#f8f6f2'],['#28354b','#e2ded3']];
      const [ground,ink]=fascia[p.id]??palette[p.id%4];
      if(p.id===38218){
        sign(p.sign,0,4.86,.42,9.2,2.25,ground,ink);
        box(0,1.76,.18,5.82,3.4,.21,'#26333b');
        box(0,.26,.29,5.76,.44,.11,'#55595c');
        box(0,1.35,.31,5.76,.07,.08,'#77939f');
        for(const j of [-1,1]){
          box(j*3.14,1.85,.22,.52,3.7,.42,'#ece7dc');
          box(j*2.6,1.77,.34,.065,3.5,.12,'#b6b7bd');
        }
        box(0,3.32,.34,5.86,.18,.26,'#acaeb1');
        for(let i=-3;i<=3;i++)box(0,2.71+i*.12,.31,5.57,.04,.09,'#3c4240');
        continue;
      }
      if(p.id===12126){
        // Projecting piers, a recessed steel grille and the bilingual lintel.
        box(0,2.2,.15,18,4.34,.28,'#645142');
        for(let i=-2;i<=2;i++){
          box(4.34*i,2.36,.77,.65,4.68,1.62,'#dfb83b');
          box(4.34*i,.29,.83,.75,.57,1.65,'#968977');
        }
        for(let j=0;j<9;j++)box(0,.42+.31*j,.32,17.85,.047,.063,'#998256');
        box(0,4.71,.75,18.5,.47,1.67,'#d5af43');
        sign('ISAAF   إسعاف',-2.16,3.84,1.64,4.12,1.13,'#fbf2e5','#922835');
        continue;
      }
      if(p.id===3011||p.id===10104){
        const span=p.id===3011?L-.14:size;
        box(0,3.32,.57,span,.27,1.36,ground);
        sign(p.sign,0,3.56,1.18,span,.77,ground,ink);
        box(0,3.05,.56,span,.08,1.32,'#f5e7c5');
        for(const side of [-1,1])box(side*(span*.5-.13),1.57,.42,.109,3.12,.14,ground);
        continue;
      }
      const top=p.kind==='ribbon'||mall?4.08:3.53;
      sign(p.sign,0,top,.38,size,.87,ground,ink);
      box(0,top+.48,.27,size+.12,.08,.66,'#d9d3be');
      for(const d of [-1,1])box(d*(size*.5-.04),top*.43,.15,.074,top*.86,.26,ground);
      continue;
    }
    if(p.sign!=='Roca')sign(p.sign,0,p.kind==='well'?14.78:mall?5.12:arc?3.97:3.47,.82,width,brico?1.85:1.10,bg,fg);
    if(mall){
      for(const s of [-1,1])box(s*5.1,4.92,1.06,1.08,9.82,2.38,'#c8b997');
      box(0,9.48,1.06,11.27,1.21,2.38,'#d7c9b3');
      box(0,4.32,1.52,11.2,.37,3.35,'#c9b99b');
      box(0,2.13,.15,9.6,4,.21,'#2e4048');
      for(let j=-7;j<=7;j++){

        for(const d of [-1,1])box(d*5.1,4.91+j*.62,2.262,1.08,.021,.022,'#928475');
      }
      for(let j=0;j<3;j++)box(0,.08+j*.12,2.43-j*.32,9.24,.14,1.66,'#949290');
      for(let j=-3;j<=3;j++)box(j*1.22,6.83,.24,.046,3.9,.1,'#403f43');
      for(const u of [-2.4,2.4])box(u,2,.34,2,3.9,.15,'#52717b');
      for(let j=-9;j<=6;j++)box(j*1.52,12.6,.039,.037,15.2,.066,'#32677c');
      for(let j=-4;j<=4;j++)box(j*1.18,1.94,.41,.08,3.8,.14,'#afb3ad');
    }
    if(p.sign==='Roca'){
      box(-5.41,1.74,.4,3.48,3.15,.22,'#60483c');
      box(-5.41,1.67,.54,3.19,2.91,0,'#fff',display(0));
      box(-5.41,3.26,.63,3.73,.26,.88,'#c7ab8a');
      for(const u of [-6.88,-5.41,-3.96])box(u,1.59,.61,.077,3.01,.077,'#dec1a7');
      for(let m=-3;m<=2;m++){
        box(-5.36+m*.55,3.74,.78,.42,.42,.31,'#64534b');
        box(-5.36+m*.55,3.74,.95,.25,.26,.04,'#3f3631');
      }
      box(0,1.56,.092,width,2.9,.18,'#a8a9a4');
      sign('DC',0,3.63,.88,2.38,1.25,'#4e4c4a','#f7f4e9');
      for(const d of [-1,1]){
        sign('Roca',d*2.445,3.58,.86,2.49,1.12,'#403e40','#f7f4e9');
        for(let j=0;j<12;j++)box(d*2.42+(j-5.5)*.177,1.63,.246,.027,2.65,.054,'#cac9bd');
      }
      for(let j=0;j<5;j++){
        const h=4.53+j*3.23;
        box(0,h,.64,4.92,.17,1.35,'#c9b698');
        box(0,h+.89,1.28,4.91,.068,.07,'#52483c');
        for(let k=-15;k<=15;k++)box(.155*k,h+.48,1.28,.022,.86,.036,'#776957');
      }
      for(const u of [-.49,-.16,.16,.49])box(u*width,1.68,.24,.31,3.15,.42,'#e3d9c4');
      for(let j=0;j<21;j++)box(0,.27+j*.129,.19,width,.03,.044,'#646664');
      for(let j=-2;j<=2;j++){
        box(1.95*j,10.83,.21,.23,13.4,.48,'#d7c6ae');
        for(let l=0;l<4;l++)box(1.95*j,4.76+l*3.23,.33,1.86,.13,.61,'#c7b9a2');
      }
    }
    if(p.kind==='well'){
      for(const j of [-3.6,2.9])for(let i=0;i<6;i++)box(j,4+i*1.78,.47,.74,.03,.06,'#99836a');
      for(let j=0;j<18;j++)box(-3.31+j*.355,7.46,.75,.32,.081,1.46,'#ac8b72');
      box(-.15,7.53,.81,6.6,.18,1.63,'#e3ceaf');
      sign('Wellness',-.15,7.13,1.57,5.87,.74,'#e8ddd3','#985956');
      box(-1,1.56,1.36,L+3.6,3,.54,'#907458');
      box(-1,3.2,1.5,L+4,.3,1.2,'#d6c6b2');
      for(let j=-12;j<13;j++)box(j*.47-1,1.41,1.65,.18,2.55,.18,'#c9b399');
      for(const j of [-3.6,2.9])box(j,8.52,.23,.69,10.4,.43,'#debea5');
    }
    if(arc){
      if(brico){
        box(0,1.59,.23,width,2.97,.35,'#25323a');
        for(let j=-2;j<2;j++){
          box((j+.5)*width/4,1.58,.44,width/4-.1,2.82,.05,j===-2?'#17232e':'#41505a');
          const u=(j+.5)*width/4;
          box(u,1.26,.49,width/4-.18,2.1,0,'#fff',display(j+2));
          box(u,1.29,.53,.047,2.17,.063,'#882a2a');
          box(u,.19,.54,width/4,.17,.13,'#bfb3a1');
          if(j===-2)for(const d of [-1,1])box(u+d*.18,1.06,.62,.044,.52,.082,'#dcd5c7');
          sign(['Entrée','Bricoler','Décorer','Jardiner'][j+2],(j+.5)*width/4,2.69,.55,width/4-.10,.62,['#982631','#bb551c','#dcaf24','#859948'][j+2],'#fff4dd');
        }
      }
      for(let j=-2;j<=2;j++){
        box(j*width/4,1.48,.55,.115,2.93,.27,brico?'#b71e26':'#61534a');
        if(j<2)box((j+.5)*width/4,2.46,.17,width/4,.31,.16,brico?['#992631','#bb551c','#dcaf24','#859948'][j+2]:bg);
      }
      for(let level=0;level<5;level++){
        const y=5.17+level*3.23;
        for(const s of [-1,1]){
          const center=s*1.51+(brico?1.74:0),R=1.44;
          for(let j=0;j<10;j++){
            const t=(j-4.5)*.256,u=center+R*Math.sin(t),v=R*.68*Math.cos(t);
            const theta=Math.atan(.68*Math.tan(t)),w=R*.274*Math.hypot(Math.cos(t),.68*Math.sin(t));
            box(u,y,v,w,.46,.17,'#973242',null,theta);
            for(const dy of [.4,.64,.91])box(u,y+dy,v,w,.039,.037,'#b4b1a9',null,theta);
            if(!(j%2))box(u,y+.54,v,.041,.86,.04,'#b4b1a9');
          }
          box(center,y-.11,.4,1.65*R,.19,.91,'#8e3841');
        }
      }
    }
  }
  const mars=new Path(paths.mars.flat());
  function at(m,dx=0){
    const p=mars.at(m,{});
    return frame(p.x-dx*p.dz,p.z+dx*p.dx,-p.dx,-p.dz);
  }
  // 001917f footbridge and 001919f railway deck. Road is kept level,
  // retaining courses rise beside it. Leave both road surfaces clear.
  for(const [m,w,foot] of [[469,2.6,true],[583,10.8,false]]){
    const [box]=at(m,-6.9),edge=foot?'#468994':'#b4a083',deck=foot?5.92:6.62;
    box(0,deck*.5,-.35,.61,deck,w*.7,'#827563');
    for(const dir of [-1,1]){
      box(dir*13,deck-.58,0,2.21,1.14,w,'#8e816e');
      box(dir*13.6,deck/2,0,1.8,deck,w+.9,'#a1937e');
      if(!foot)box(dir*5.8,deck-.73,0,10.7,.45,w-.18,'#554c45');
    }
    box(0,deck,0,29,foot?.48:1.44,w,edge);
    for(const s of [-1,1]){
      box(s*14,2.8,0,.92,5.76,w,foot?'#998979':'#9e927c');
      box(0,deck+(foot?.97:1.26),s*w*.49,29,.064,.067,'#537573');
      for(let j=-39;j<=39;j++)box(j*.362,deck+(foot?.54:.95),s*w*.49,.04,.86,.04,'#576668');
      box(0,deck-.16,s*w*.5,29,.17,.14,foot?'#285157':'#887c66');
    }
    if(foot){
      for(const j of [-11,-6,-2,2,6,11])box(j,deck-.44,0,.14,.51,w+.21,'#284f55');
      box(0,deck+.71,w*.51,29,.052,.065,'#468994');
      box(0,deck+.25,w*.51,29,.081,.082,'#396874');
    }else{
      for(const k of [-1,1]){
        box(k*6.51,deck-1.11,0,10.81,.38,w-.32,'#332f2b');
        for(let i=0;i<5;i++)box(k*(2.06+i*2.14),deck-1.47,0,.53,.42,w-.21,'#756451');
      }
    }
    for(let j=-5;j<=5;j++)box(0,deck-(foot?.26:.76),j*w/11,28,.16,.13,'#6e6c63');
  }
  for(let m=404;m<714;m+=9){
    const p=mars.at(m,{}),rise=Math.min(1,(m-395)/90,(725-m)/83);
    for(const s of [-1,1]){
      const offset=s>0?5.46:-19.32;
      const [box]=frame(p.x-offset*p.dz,p.z+offset*p.dx,s*p.dz,-s*p.dx);
      for(let j=0;j<3;j++){
        const y=1.64*rise*(.5+j);
        box(0,y,-.55-j*.68,9.12,rise*1.64+.02,1.06,j%2?'#b39374':'#cbab87');
        box(0,y+rise*.82,-.51-j*.68,9.12,.115,1.16,'#dec7a4');
        box(0,y+rise*.82+.15,-.4-j*.68,9,.24,.46,'#738248');
      }
    }
  }
  // Canopies on the two roof polygons from OSM 583812534 and 583617861.
  for(const [x,z,nx,nz] of [[1024,3162,-.88,.47],[970,3172,.81,-.59]]){
    const [box,sign]=frame(x,z,nx,nz);
    for(const s of [-1,1]){
      box(s*3,2.49,0,.51,5,.65,'#d7d2c2');
      box(s*3,.22,0,2,.44,3.2,'#9b9a91');
      box(s*3,1.25,1,1.42,1.92,.62,'#e7dcb6');
      box(s*3,1.59,1.33,1.15,.42,.04,'#25272a');
    }
    for(let j=-3;j<=3;j++){
      box(j*1.9,4.62,0,.031,.044,9.92,'#948d78');
      box(j*1.9,4.57,2.52,.68,.094,.36,'#fff6d2');
    }
    for(const dir of [-1,1]){
      box(dir*3,1.25,-1,1.42,1.92,.62,'#e7dcb6');
      box(dir*3,1.59,-1.33,1.15,.42,.04,'#25272a');
      for(let m=-1;m<=1;m++)box(dir*3+m*.34,1.0,1.34,.14,.44,.07,m?'#226950':'#af2e26');
    }
    box(0,5.06,0,14,.86,10,'#eee8d8');box(0,5.32,0,14.06,.31,10.08,'#faca24');
    box(0,5.09,0,14.1,.14,10.12,'#b03222');
    box(5.85,3.53,4,.26,7.06,.25,'#86837e');sign('Shell',5.85,7,4.15,3.1,1.21,'#fffaf3','#bd3523');
  }
  // The crossing has a pair of tall, two-sided price boards.
  const [pole,label]=frame(1026,3175,.62,.785);
  pole(0,4.4,0,.24,8.8,.26,'#aaa9a1');
  pole(0,7.77,0,3.74,2.65,.32,'#fff8df');
  label('Shell',0,7.81,.17,3.48,1.48,'#fffaf3','#bb3020');
  const [,reverse]=frame(1026,3175,-.62,-.785);
  reverse('Shell',0,7.81,.17,3.48,1.48,'#fffaf3','#bb3020');
  for(const d of [-1,1]){
    pole(0,6.64,d*.17,3.66,.19,.08,'#e3b130');
    pole(0,6.46,d*.17,3.66,.097,.08,'#bd3223');
  }
  for(let j=0;j<9;j++)pole(2.4+j*1.52,.55,2,.07,1.1,.07,'#4e585c');
  for(const [x,z] of [[1024,3162],[970,3172]]){
    const [post]=frame(x,z,.82,-.57);
    for(let i=0;i<5;i++){
      post(-9+i*4,.08,6.6,.072,.022,5.9,'#ebdfcc');
      post(-7+i*4,.10,3.9,1.48,.21,.23,'#c5bca3');
    }
  }
  const [tower]=frame(805,2813,.88,-.475);
  tower(0,15,0,4.4,30,4.4,'#f4e3bf');
  for(const y of [23.9,27,29.8])tower(0,y,0,4.78,.41,4.78,'#508675');
  for(let j=-1;j<=1;j++)tower(j,25.39,2.23,.57,1.68,.12,'#5b6356');
  tower(0,31.7,0,2.28,3.6,2.28,'#eee1bc');tower(0,33.6,0,2.59,.48,2.59,'#44917d');tower(0,35,0,.12,3,.12,'#ccb277');
  // Station has a surveyed footprint but the street elevation is inferred.
  const [hall,board]=frame(-1062.75,4471.75,.935,.354);
  hall(0,3.85,-3.15,39.7,7.7,6.3,'#dfd2b9');
  for(let i=-9;i<=9;i++){
    hall(i*2,3.39,.11,1.91,5.91,.24,i%4?'#365463':'#52737b');
    hall(i*2+1,3.39,.25,.13,6.24,.21,'#afa78b');
  }
  hall(0,4.35,1.52,39,.32,4.24,'#ccc0a3');
  for(let i=-3;i<=3;i++)hall(i*6,2.25,2,.33,4.5,.4,'#ded1b1');
  board("GARE DE L’OASIS",0,6.71,.42,14,1.28,'#1f494d','#f2e7cb');
  board('محطة الوازيس',0,3.93,3.64,9,.99,'#1f494d','#f2e7cb');
  // Glazed departures hall, forecourt bollards and canopy battens.
  for(let i=-9;i<=9;i++){
    hall(i*2,4.12,1.62,.08,.19,4.15,'#796956');
    hall(i*2,.43,5.1,.13,.86,.13,'#505350');
  }
  for(const s of [-1,1]){
    hall(s*9.2,2,1.34,6.33,3.9,.11,'#385257');
    for(let j=-2;j<=2;j++)hall(s*9.2+1.24*j,2.06,1.43,.09,3.94,.09,'#abb8af');
  }
  const [roadSign,board2]=frame(-692.5,3791,.8,-.6);
  roadSign(0,2.05,0,.15,4.1,.15,'#726d61');
  board2('OASIS   ↑',0,3.62,.2,4.76,.94,'#296657','#f7f4e4');
  // Two recessed ticket gates and laminated glass at the station.
  for(const s of [-1,1]){
    for(let j=-1;j<=1;j++){
      const u=s*9.2+1.85*j;
      hall(u,1.46,1.52,1.77,2.8,.12,'#254354');
      hall(u,1.56,1.61,1.8,.076,.05,'#c3c0ae');
      hall(u+.54,1.1,1.69,.048,.61,.082,'#dcd5c3');
    }
    hall(s*9.2,3.26,1.55,6.2,.27,.15,'#977448');
    for(let j=0;j<3;j++)hall(s*9.2,.057+j*.102,3.2-.34*j,6.91,.11,1.59,'#ada79d');
  }
  // Long wall observed from the western parallel road, 2001216l.
  const route=new Path(paths.mecque.flat());
  for(let m=255;m<625;m+=10){
    const p=route.at(m,{}),offset=19;
    const [box]=frame(p.x-p.dz*offset,p.z+p.dx*offset,p.dz,-p.dx);
    box(0,1.07,0,10.22,2.14,.42,'#ba9b7c');box(0,2.14,0,10.22,.13,.49,'#decba9');
    for(const j of [1,2,3,4,5])box(0,j*.35,0,10.21,.028,.44,'#98785e');
    if(m%30===5){
      box(0,4.2,0,.113,8.4,.111,'#5b5950');
      box(0,7.4,0,.12,.087,3.3,'#454940');
      for(const u of [-1,0,1])box(0,7.62,u,30.23,.037,.037,'#453a31');
    }
    for(const k of [-3.9,-1.3,1.3,3.9]){
      const h=1.42+Math.sin(k*4+m)*.36;
      box(k,2.07+h*.5,-1.19,2.72,h,1.92,Math.sin(k+m)>0?'#69754d':'#687943');
      box(k,2.33+h*.5,-1.02,1.76,h,1.2,'#829552');
    }
    box(4.75,1.08,0,.46,2.27,.68,'#b7a085');
  }
  cube.dispose();plane.dispose();
  const map=new T.CanvasTexture(tex);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const mat=new T.MeshLambertMaterial({map,vertexColors:true});
  const tiles=[];
  for(const {pos,norm,col,uv,idx} of cells.values()){
    const geometry=new T.BufferGeometry();
    for(const [k,v,n] of [['position',pos,3],['normal',norm,3],['color',col,3],['uv',uv,2]])
      geometry.setAttribute(k,new T.Float32BufferAttribute(v,n));
    geometry.setIndex(idx);geometry.computeBoundingSphere();
    const mid=geometry.boundingSphere.center.clone();geometry.translate(-mid.x,-mid.y,-mid.z);
    const mesh=new T.Mesh(geometry,mat);
    mesh.position.copy(mid);
    mesh.castShadow=mesh.receiveShadow=true;
    mesh.renderOrder=-1;
    mesh.name='Boulevard '+mid.x.toFixed(0)+' '+mid.z.toFixed(0);
    scene.add(mesh);
    tiles.push({mesh,x:mid.x,z:mid.z,r:geometry.boundingSphere.radius});
  }
  // Update only after a fifteen-metre move, along with the city's ordinary
  // visibility pass. Keep the bounds independent of the shadow camera.
  return (x,z,reach)=>{
    for(const t of tiles)t.mesh.visible=(t.x-x)**2+(t.z-z)**2<(t.r+reach)**2;
  };
}
