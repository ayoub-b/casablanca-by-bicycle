// The two sides of the tram bend on Place des Nations Unies. The bank's
// glass base follows the light-coloured refurbishment photographed in 2022.
import * as THREE from '../vendor/three.module.js';
import { builder } from './facade.js';

const porcelain='#eeeae1', sill='#cdc5b7', brass='#ac895b', ink='#233338';
const cream='#f1e7d2', sand='#c3ae8a', wine='#6e2723';

// One sheet. Glass is sampled on the wall behind the modelling, so the
// projecting fins and reveals cast real shadows onto the blinds.
function atlas(tex) {
  const regions={};
  const map=tex(1024,1024,g=>{
    function part(id,x,y,w,h,draw){
      regions[id]=[(x+2)/1024,1-(y+h-2)/1024,(x+w-2)/1024,1-(y+2)/1024];
      g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();
      draw(w,h);g.restore();
    }
    const fill=(c,...r)=>{g.fillStyle=c;g.fillRect(...r);};
    function glass(w,h,stops){
      const gr=g.createLinearGradient(0,0,w*.22,h);
      stops.forEach(([u,c])=>gr.addColorStop(u,c));
      fill(gr,0,0,w,h);
    }
    function label(text,font,x,y,w,c){
      g.textAlign='center';g.textBaseline='middle';g.font=font;g.fillStyle=c;
      g.fillText(text,x,y,w);
    }
    part('bank',0,0,512,128,(w,h)=>{
      fill('#f4f3ef',0,0,w,h);
      fill('#096c57',13,12,104,104);
      for(const [x,y,a] of [[85,36,.03],[51,51,-.3],[45,87,.3],[73,89,.35]]){
        g.save();g.translate(x,y);g.rotate(a);g.fillStyle='white';g.beginPath();
        g.moveTo(-20,-8);g.lineTo(17,-12);g.lineTo(5,14);g.lineTo(3,-2);
        g.lineTo(-16,9);g.lineTo(-5,-3);g.fill();g.restore();
      }
      g.shadowColor='#25211b80';g.shadowBlur=3;g.shadowOffsetY=4;
      label('BMCI','900 78px Arial',217,68,175,'#19252b');
      label('GROUPE BNP PARIBAS','900 32px Arial',401,66,182,'#19252b');
    });
    regions.star=[15/1024,910/1024,114/1024,1010/1024];
    regions.shortBank=[2/1024,898/1024,311/1024,1022/1024];
    regions.lantern=[970/1024,544/1024,981/1024,551/1024];
    part('cafe',512,0,512,128,(w,h)=>{
      fill(wine,0,0,w,h);
      for(const y of [10,115])fill('#edc699',4,y,w-8,3);
      label('CAFÉ DE FRANCE','bold 64px Georgia, serif',256,67,462,'#fff0c8');
    });
    for(let i=0;i<8;i++)part('room'+i,128*i,128,128,256,(w,h)=>{
      glass(w,h,[[0,'#081822'],[.56,'#244051'],[1,'#121d23']]);
      for(let x=6;x<122;x+=3)fill('#e2d5b628',x,0,1,h);
      for(let y=9;y<[24,46,74,114,211,237,53,174][i];y+=5){
        fill('#776c55',4,y,120,5);
        fill(i%2?'#b8b2a1':'#d6cebf',4,y,120,4);
      }
      for(const x of [1,122])fill('#1d2c30',x,0,5,h);
      fill('#273339',0,43,w,5);fill('#c2cacc',0,223,w,4);
      fill('#03182668',0,0,w,14);
    });
    // Reflect the broken line of the façades across the square.
    for(let i=0;i<4;i++)part('pane'+i,128*i,384,128,384,(w,h)=>{
      glass(w,h,[[0,'#284555'],[.5,'#99bac7'],[.82,'#66868c'],[1,'#1e2d31']]);
      const start=[122,156,111,137][i];
      fill('#eed8b44b',0,start,w,168);
      for(let y=start+6;y<322;y+=44) {
        for(let x=5;x<120;x+=40)fill('#1e393a29',x,y,28,30);
      }
      if(i===2) {
        fill('#d2b68444',65,24,59,321);
        for(let y=42;y<325;y+=52) fill('#9c845638',73,y,43,30);
      }
      // The opaque spandrel behind the lower sheet, office shades above.
      for(let x=2;x<w;x+=6)fill('#192b3729',x,12,2,111);
      fill('#0e26396a',3,0,w-6,16);
      for(let x=12;x<w;x+=20)fill('#304a5633',x,253,1,118);
      for(let j=0;j<3;j++){
        fill(j?'#d0e7e749':'#10202f59',0,j*128,w,124);
        fill('#273132',0,j*128,w,3);
        fill('#d0e6ea',0,j*128+3,w,2);
        for(const x of [7,119])fill('#f5f2e7',x,8+j*128,3,3);
      }
      fill('#274457',0,0,3,h);fill('#d4dfe2',124,0,4,h);
    });
    part('fret',512,384,128,384,(w,h)=>{
      fill('#efefeb',0,0,w,h);
      g.scale(1,.1875);for(let i=9;i<w;i+=18)for(let y=9;y<h/.1875;y+=18){
        for(const [offset,c] of [[2,'#fff'],[0,'#bbbcbc']]){
          g.beginPath();g.arc(i,y+offset,6,0,Math.PI*2);g.fillStyle=c;g.fill();
        }
      }
    });
    for(let i=0;i<3;i++)part('lounge'+i,640+i*128,384,128,384,(w,h)=>{
      glass(w,h,[[0,'#241812'],[.5,'#5c3726'],[1,'#211812']]);
      for(let x=6;x<124;x+=7)fill('#231c1b65',x,34,3,254);
      if(i===0)for(let y=140;y<242;y+=43){
        for(let x=9;x<120;x+=11){
          const height=12+(x+3*i+y)%18;
          fill(['#7f7660','#a77146','#345344','#aea38e'][(x+y+i)%4],x,y-height,8,height);
          fill('#dfc7a6',x,y-height*.58,8,7);
        }
        fill('#ceac71',0,y,128,4);
      }
      if(i===0){fill('#8b4e2f',0,263,w,91);fill('#d59b5f',0,259,w,5);}
      if(i===1){
        fill('#181f21',6,95,116,226);
        for(let k=0;k<4;k++){
          fill('#334748',14+k*27,111,19,114);
          fill('#b59968',10+k*27,236,16,5);
        }
        fill('#936441',18,252,95,7);fill('#302410',61,258,5,45);
      }
      if(i===2) {
        for(let k=0;k<15;k++)fill(k%2?'#472e1c':'#312416',k*9,88,9,175);
        fill('#291918',5,139,112,85);fill('#905534',9,143,104,77);
        fill('#b48353',12,152,99,36);fill('#583e2d',13,184,96,33);
        fill('#2d2423',9,234,103,74);fill('#795339',0,308,128,6);
      }
      const x=42+i*19;
      const light=g.createRadialGradient(x,94,5,x,94,83);
      light.addColorStop(0,'#ffb566b5');light.addColorStop(1,'#d3772400');
      fill(light,0,0,w,229);fill('#e3b979',x-1,0,2,85);
      fill('#ffe2a9',x-19,85,38,10);fill('#fff6de',x-8,95,16,6);
      // Backlit bar, brass lamps, café chairs and framed street prints.
      if(i===2){
        for(let j=0;j<16;j++){
          const y=156+(j*14)%19;
          fill('#473832',11+j*5,y,6,185-y);
          fill('#f1c778',13+j*5,y+4,2,3);
        }
        fill('#322424',83,154,5,34);
        for(let d=-3;d<4;d++)fill('#3d3128',85+d*3,151+Math.abs(d)*2,4,4);
      }
      if(i===1){
        fill('#794832',12,202,45,40);fill('#c6985f',16,208,37,29);
        for(let y=211;y<235;y+=5)fill('#59432b',20,y,25,2);
        for(const x of [5,93]) {
          fill('#432c25',x,239,28,57);
          fill('#bb7346',x+3,243,22,32);
          for(let k=0;k<3;k++)fill('#794635',x+7+6*k,243,3,33);
        }
      }
      fill('#20323623',0,0,w,h);
      fill('#ffdaa31a',7,125,18,168);
      fill('#ffdaa31a',27,125,4,168);
      for(const p of [2,121])fill('#302a22',p,0,5,h);
    });
    part('shades',768,768,128,256,(w,h)=>{
      glass(w,h,[[0,'#805b3d'],[.46,'#c38f55'],[1,'#986446']]);
      for(let x=14;x<w;x+=29)fill('#64351e16',x,0,9,h);
      for(let y=2;y<h;y+=7){
        fill('#452f229c',3,y,w-6,2);
        fill('#dfc7a6ab',3,y+2,w-6,1);
      }
      fill('#6d392b',0,h-8,w,4);fill('#c1a06f',5,h-3,w-9,3);
      for(let y=14;y<h;y+=23)fill('#ccb09447',6+y%16,y,6,3);
    });
    part('door',896,768,128,256,(w,h)=>{
      g.scale(.5,1);w=256;
      glass(w,h,[[0,'#141920'],[.38,'#4e686b'],[.67,'#233635'],[1,'#10151c']]);
      for(let k=0;k<4;k++){
        fill('#162728b0',k*64,21,59,103);
        fill('#edd1a337',k*64,134,58,87);
        fill('#a7804b87',k*64,134,58,3);
        fill('#182731ac',k*64,163,58,3);
      }
      for(const x of [38,167])fill('#ffe7b5',x,82,45,2);
      for(const x of [6,124,244])fill('#473227',x,0,6,h);
      fill('#443225',0,47,w,6);fill('#443225',0,225,w,12);
    });
    part('menu',128,768,128,256,(w,h)=>{
      fill('#16332f',0,0,w,h);
      for(const y of [10,58,231])fill('#f5dfb6',8,y,112,2);
      label('Café de France','italic bold 16px Georgia',64,35,111,'#ffe5ae');
      for(const [k,line] of ['قهوة','Espresso','Noss noss','Atay • menthe','Jus d’orange','Msemen','حرشة'].entries())
        label(line,'italic 15px Georgia',64,78+k*23,108,'#fff6e2');
    });
    part('patisserie',256,896,512,72,(w,h)=>{
      fill('#12413b',0,0,w,h);
      label('PÂTISSERIE   •   حلويات','bold 34px Georgia, serif',256,39,457,'#ffe4a8');
      for(const y of [6,64])fill('#daac6e',5,y,w-10,2);
    });
    part('valance',256,968,512,56,(w,h)=>{
      fill('#692a24',0,0,w,h);
      label('C A F É   D E   F R A N C E','bold 31px Georgia',256,29,400,'#ffe1aa');
      for(const y of [5,50])fill('#daac6e',5,y,w-10,2);
    });
    part('shutter',0,768,128,256,(w,h)=>{
      fill('#b69868',0,0,w,h);
      for(let y=0;y<256;y+=6)fill('#96866e',0,y,256,2);
      fill('#47382849',0,0,256,25);fill('#69594c',0,0,10,h);
    });
    part('arabic',256,768,512,128,(w,h)=>{
      fill(wine,0,0,w,h);
      label('مقهى فرنسا','bold 80px Arial',256,64,465,'#ffedcb');
    });
  });
  return {map,regions};
}

// Use the original courtyard as a hole in both the roof and the shell.
function block(building,regions,root,mesh,materials) {
  const model=builder(root,mesh,materials,regions);
  const faces=model.shell(building,building.color,.18).map(({len:w,box,panel,at,ry,pave})=>{
    const band=(y,h,d,color,over=0)=>box(w/2,y,d/2-.025,w+over,h,d+.05,color);
    const pane=(id,x,y,z,width,height,key='glass')=>panel(id,x,y,z,width,height,key);
    return {box,w,pane,band,at,ry,pave};
  });
  return {faces,stone:model.stone,finish:model.finish};
}

function bank({faces,stone,finish},city) {
  for(const [i,f] of faces.entries()){
    if(i===2 || i===10)continue;
    const {w,box,band,pane}=f, street=i<=3||i===11;
    const n=Math.max(2,Math.round(w/(street?1.86:3.3))), bay=w/n;
    for(let j=0;j<8;j++){
      const y=15.85+3.26*j;
      if(street){
        band(y+.55,.13,.61,porcelain,.21);
        band(y-1.11,.095,.43,sill,.18);
      }
      for(let k=0;k<n;k++){
        const x=(k+.5)*bay,r=(17*k+9*j+11*i+j*k*3)%37;
        pane('room'+(r%8),x,y,.045,street?bay-.26:1.55,2.1,r<7?'office':'glass');
        if(street)box(x-bay/2+.065,y,.19,.25,2.18,.44,porcelain);
      }
    }
    band(40.97,.35,.49,porcelain,.29);
    if(!street)continue;
    // The glass curtain wall bridges a deep double-height entry. Its
    // perforated ceramic jambs align with groups of three light bays.
    const count=Math.max(1,Math.round(w/6.4)),span=w/count;
    f.pave(0,w,.02,i===3?1.42:.94,'bank');
    for(let k=0;k<count;k++){
      const x=(k+.5)*span, open=i===3&&(k===2||k===3);
      box(x-span/2+.12,6.1,.42,.76,12.4,.91,porcelain);
      if(open){
        for(const s of [-1,1]){
          box(x+s*1.85,3.8,1.1,.57,7.61,.62,porcelain);
          const [X,,Z]=f.at(x+s*1.85,0,1.1);
          city.addSolid(X,Z,X,Z,.36);
        }
        box(x,7.52,.8,span,.17,1.64,sill);
        for(const side of [-1,1]){
          const a=x+side*1.85;
          for(let y=1.5;y<7.5;y+=1.51)box(a,y,1.417,.57,.019,.01,'#8e928d');
          box(a,.14,1.1,.62,.17,.66,'#aba79f');
          if(side===1){
            box(a,1.35,1.43,.2,.29,.064,ink);
            box(a,1.39,1.47,.128,.05,.01,'#a6c198');
          }
        }
        // A bank of bronze ceiling spots and a recessed mat.
        for(let l=-1;l<=1;l++)stone.cyl(.156,.136,.045,10,{at:f.at(x+l*1.45,7.42,.97),color:'#e5d6b6'});
        box(x,.123,.84,3.2,.124,1.55,'#997f69');
        box(x,.227,.612,3.12,.126,1.19,'#cfbda4');
        box(x,.293,.48,2.41,.016,.765,'#384345');
        for(const y of [.167,.27])box(x,y,y>.2?1.208:1.617,3.16,.031,.042,brass);
        const a=x-1.85;
        box(a,1.83,1.453,.496,.709,.084,brass);
        pane('star',a,1.923,1.499,.414,.415,'sign');
        box(a,1.606,1.499,.315,.041,.013,ink);
        // Green enamel and bronze on the entrance transom.
        if(k===2){
          box(x,3.43,.234,2.55,.987,.116,brass);
          pane('shortBank',x,3.43,.299,2.47,.918,'sign');
        }
      }
      pane('fret',x-span/2+.12,6.1,.89,.73,12.33,'decor');
      for(let j=0;j<4;j++){
        const a=x+(j-1.5)*(span-.66)/4+.1;
        const lo=open?7.53:3.88;
        pane('pane'+((k+j)%4),a,(lo+12.02)/2,.47,(span-.64)/4,12.02-lo,'glass');
        pane(open?'door':'room'+((i+1+j)%3),a,lo/2,.055,(span-.64)/4,lo,open?'office':'glass');
        box(a-(span-.64)/8,(lo+12.02)/2,.47,.045,12.02-lo,.086,'#53656a');
      }
      box(x,open?7.49:3.84,.32,span,.17,.71,sill);
      if(!open){
        box(x,.15,.25,span,.18,.51,'#8b908b');
        for(let l=-1;l<=1;l++)box(x+.1+l*(span-.64)/4,1.96,.14,.059,3.8,.14,'#536065');
        box(x,3.05,.14,span,.082,.14,'#536065');
        box(x,1.34,.116,span,.041,.03,'#a8b2ad');
        if(i===3&&(k===1||k===4)){
          const a=x+(k===1?.58:-.58);
          box(a,.264,.436,3.57,.352,.719,'#b5afa2');
          box(a,.466,.437,3.73,.069,.83,sill);
          for(let l=-1;l<=1;l++)box(a+l*1.12,.35,.805,.022,.21,.023,'#817768');
        }
      }
      for(let j=1;j<3;j++)box(x,(open?7.53:3.88)+(12.02-(open?7.53:3.88))*j/3,.49,span,.073,.08,'#45585b');
      if(open){
        for(const s of [-1,1])box(x+s*1.24,2.13,.14,.12,4.2,.19,ink);
        box(x,4.28,.14,2.57,.14,.19,ink);
        for(const s of [-1,1])box(x+s*.18,1.36,.26,.055,1.25,.13,brass);
      }
    }
    band(13.13,2.45,.99,porcelain,.56);
    if(i===3||i===0){
      const width=i===3?12.42:6.14;
      box(w/2,13.13,1.045,width+.18,2.63,.32,porcelain);
      pane(i===3?'bank':'shortBank',w/2,13.13,1.23,width,2.28,'sign');
    }
  }
  faces[3].box(18,42.15,-7,19,2.2,9,sill);
  faces[3].box(18,43.32,-7,19.5,.15,9.5,porcelain);
  finish();
}

// Streamline Moderne. Recessed blinds alternate with glass in continuous
// window ribbons. A thinner band of glazing wraps the mezzanine.
function cafe({faces,stone,finish},city) {
  for(const [i,f] of faces.entries()){
    if(i<2||i>15)continue;
    const {w,box,band,pane,at,ry}=f, bend=i>=3 && i<=8;
    const n=Math.max(1,Math.round(w/2.54)),bay=w/n;
    if(i===9||i===10||i===12)f.pave(0,w,.01,i===12?1.38:i===9?2.45:3.53,'cafe');
    const course=(y,h,d,c)=>band(y,h,d,c,bend?d*.24:d*.56);
    course(24.34,.23,.47,cream);
    course(22.13,.18,.57,cream);
    for(let j=0;j<4;j++){
      const y=10.4+j*3.23;
      course(y,1.66,.08,'#493f35');
      course(y+1.57,1.57,.51,cream);
      course(y+.81,.105,.55,porcelain);
      course(y-.88,.12,.52,sand);
      for(let k=0;k<n;k++){
        const x=(k+.5)*bay,r=(i*17+k*5+j*3+k*j)%13;
        const shutter=r<6, lowered=shutter&&r>2;
        if(!shutter||lowered)
          pane('room'+(r%8),x,y,.126,bay-.11,1.67,r>10?'office':'glass');
        if(shutter){
          const h=lowered?.58+.19*(r-3)+.09*(k%3):1.66;
          pane((k+j)%3?'shutter':'shades',x,y+.83-h/2,.165,bay-.11,h,'decor');
          if(lowered)box(x,y+.83-h,.186,bay-.094,.053,.094,'#714c35');
        }
        if(!bend&&r===5)box(x,y-.05,.2,.043,1.55,.081,ink);
        box(x-bay/2+.03,y,.175,.1,1.76,.24,'#725942');
        if(!bend && k%4===2 && j<3){
          for(let l=0;l<4;l++)box(x,y+1.24+l*.22,.58,bay,.095,.15,sill);
        }
        if(!bend && r===9 && j>0){
          box(x,y-.47,.53,.85,.58,.54,porcelain);
          for(let l=0;l<4;l++)box(x,y-.63+l*.1,.811,.58,.046,.039,sill);
        }
      }
    }
    for(let k=0;k<n*2;k++) {
      const x=(k+.5)*bay/2;
      pane('room'+((k+i)%8),x,22.94,.04,bay*.5-.09,1.34,k%6===1?'office':'glass');
      pane('pane'+((k+i)%4),x,7.36,.19,bay*.5-.095,1.98,k%4===1?'office':'glass');
      box(x-bay*.25,7.36,.24,.084,2.1,.39,brass);
    }
    course(8.82,.91,.72,cream);course(8.41,.12,.81,ink);
    course(5.52,1.65,.78,cream);course(6.32,.11,.86,brass);
    const bays=Math.max(1,Math.round(w/4.44)),pitch=w/bays;
    for(let k=0;k<bays;k++){
      const x=(k+.5)*pitch;
      const door=(i===10&&k===2)||(i===12&&k===3);
      if(door){
        pane('door',x,2.24,.074,pitch-.2,4.42,'office');
        for(const s of [-1,1]){
          box(x+s*.18,1.39,.26,.06,1.11,.16,brass);
          box(x+s*.95,1.7,.15,.13,3.4,.22,ink);
        }
        box(x,3.43,.17,pitch,.15,.22,ink);
        box(x,.08,.29,pitch,.16,.68,cream);
      }else{
        const type=(i+k)%3;
        for(let j=0;j<2;j++)pane('lounge'+(i===10&&k===7?j:((type+(k%2?2:1)*j)%3)),x+pitch*(j-.5)/2,2.24,.068,pitch*.5-.025,4.42,'cafe');
        if(!bend&&(i===10||i===12||i===9)){
          // Brass glazing bars, slim translucent transom and dark timber dado.
          box(x,2.66,.102,pitch,.052,.098,brass);
          for(const j of [-1,1])box(x+j*pitch*.25,3.48,.13,.048,1.65,.084,brass);
          if(type===0)box(x,.21,.21,pitch,.42,.49,'#43372e');
        }
        if(!bend && type!==0){
          box(x,.49,.2,pitch-.5,.98,.44,'#4d3225');
          box(x,.99,.24,pitch-.4,.09,.54,brass);
        }
      }
      if(!bend&&(i===10||i===12)&&!door){
        const depth=1.67+(k%3)*.5, pastry=i===10&&k>5;
        const angle=Math.atan(.84/depth);
        stone.box(pitch-.14,.09,Math.hypot(.84,depth),{
          at:at(x,3.68,depth/2),rot:[angle,ry,0,'YXZ'],color:pastry?'#53705e':k%2?'#a58053':'#d1ad75'});
        box(x,3.115,depth,pitch-.14,.316,.11,pastry?'#254738':wine);
        if(!pastry&&k%2===0)pane('valance',x,3.106,depth+.059,2.25,.25,'sign');
        box(x,2.95,depth,pitch-.09,.045,.12,brass);
        for(let t=-3;t<=3;t++){
          stone.box(.105,.014,Math.hypot(.84,depth),{
            at:at(x+t*pitch*.123,3.73,depth/2),rot:[angle,ry,0,'YXZ'],color:'#e9cf9d'});
        }
        for(const s of [-1,1])box(x+s*(pitch/2-.16),3.22,depth/2,.035,.035,depth,brass);
      }
      if(i===10||i===12) {
        const a=x-pitch*.5+.09;
        box(a,2.5,.84,.12,.37,.31,ink);
        stone.cyl(.083,.11,.21,6,{at:at(a,2.52,1.02),color:'#ffe2a8'});
        pane('lantern',a,2.52,1.129,.149,.185,'sign');
        stone.cyl(.057,.165,.102,6,{at:at(a,2.67,1.02),color:ink});
        stone.cyl(.13,.06,.094,6,{at:at(a,2.38,1.02),color:ink});
        if(door){
          box(x,1.9,.197,1.89,.09,.076,brass);
          for(const s of [-1,1]){
            box(x+s*1.5,1.73,.14,.6,1.26,.15,brass);
            pane('menu',x+s*1.5,1.73,.219,.55,1.18,'sign');
          }
        }
      }
      box(x,2.23,.1,.09,4.32,.12,brass);
      box(x-pitch*.5+.09,2.28,.32,bend?.14:.47,4.86,.79,sand);
      if(!bend){
        box(x-pitch*.5+.09,4.3,.44,.68,.39,.99,cream);
        box(x-pitch*.5+.09,.49,.39,.57,.97,.86,'#726050');
      }
    }
    const frontage=i===10||i===11||i===12;
    if(frontage || i===9 || bend){
      const cover=frontage?.9:1.04;
      course(4.21,.22,cover,wine);
      box(w/2,4.02,cover,w+cover*(bend?.23:.33),.36,.13,wine);
      box(w/2,3.83,cover+.02,w+cover*(bend?.23:.33),.052,.15,brass);
    }
    if(i===10||i===12){
      const x=i===10?w*.32:w*.65;
      box(x,5.49,.86,9.82,1.41,.24,wine);
      pane('cafe',x,5.49,.997,9.67,1.38,'sign');
      if(i===10){
        box(w-4.45,5.49,.86,8.66,1.41,.24,'#1b372e');
        pane('patisserie',w-4.45,5.49,.997,8.42,1.25,'sign');
      }
    }
    if(i===11){
      box(w/2,5.49,.87,4.15,1.39,.23,wine);
      pane('arabic',w/2,5.49,1.005,4.09,1.31,'sign');
    }
  }
  // Pots stop short of the entrance. Leave space between the trunk and
  // the carriageway, and register the pottery with the collision grid.
  const greenery=faces[10];
  for(const x of [1.01,8.52,13.89,26.57,34.4]){
    const [X,,Z]=greenery.at(x,0,1.51);
    if(city.railed(X,Z,3.3)||city.clearance(X,Z,1.31)<1.17)continue;
    stone.cyl(.34,.24,.68,9,{at:[X,.34,Z],color:'#805039'});
    stone.cyl(.38,.36,.15,9,{at:[X,.66,Z],color:'#a87753'});
    stone.cyl(.338,.34,.024,9,{at:[X,.744,Z],color:'#473928'});
    stone.cyl(.315,.309,.038,9,{at:[X,.44,Z],color:'#bb8753'});
    // Pots alternate between red geraniums and dwarf date palms.
    const bloom=x>8&&x<14;
    for(let i=0;i<15;i++){
      const a=i*2.39, r=.25+.024*(i%6), h=bloom?.31:.64+.067*(i%8);
      stone.cone(.083,h+.24,4,{at:[X+.54*r*Math.cos(a),.75+h*.4,Z+.54*r*Math.sin(a)],
        rot:[0,-a,-.27-(i%5)*.24,'YXZ'],scale:[1,1,1.85],
        color:['#3a5529','#384826','#617535','#607434','#49622f'][i%5]});
      if(bloom&&i%2===0)stone.ball(.078,{at:[X+.85*r*Math.cos(a),.98+.03*(i%7),Z+.85*r*Math.sin(a)],
        color:i%3?'#ac3b30':'#ea7878'},4);
    }
    city.addSolid(X,Z,X,Z,.34);
  }
  const {w,box,at}=faces[10];
  // The neighbouring pastry counter has two shallow tiers. Trays sit
  // behind the outer brass rails, under the slant of the fabric shades.
  for(const x of [w-6.46,w-2.56]){
    const cakes=x>w-4;
    const [X,,Z]=at(x,0,.62);
    box(x,.49,.5,3.33,.84,.83,'#28483e');
    box(x,.91,.53,3.37,.075,.94,cream);
    for(const a of [-1.6,-.54,.54,1.6]){
      box(x+a,.49,.93,.039,.75,.03,brass);
      box(x+a,1.34,.922,.039,.86,.036,brass);
    }
    if(cakes){
      for(let j=0;j<3;j++){
        const a=x+(j-1)*1.04, h=[1.11,1.337,1.18][j];
        const stand=(r,y,t,c)=>stone.cyl(r,r,t,12,{at:at(a,y,.599),color:c});
        stand(.078,(h+.94)/2,h-.94,brass);
        stand(.313,h,.033,porcelain);
        stand(.244,h+.097,.158,[wine,'#89533b','#cd9853'][j]);
        stand(.248,h+.115,.019,'#ebc48c');
        stand(.251,h+.18,.027,j===2?'#aa492e':cream);
        for(let l=0;l<6;l++){
          const t=l*Math.PI/3;
          stone.ball(.038,{at:at(a+.175*Math.cos(t),h+.214,.599+.175*Math.sin(t)),color:j===1?'#563620':'#be3d26'},4);
        }
      }
    }else for(let l=0;l<2;l++){
      const y=.97+l*.38;
      box(x,y,.59,3.23,.036,.68,brass);
      for(let j=0;j<3;j++){
        const a=x+(j-1)*1.07;
        box(a,y+.048,.6,.96,.061,.55,'#eed2a2');
        for(let q=0;q<6;q++){
          const colour=['#d3914d','#8e542d','#d5a25d','#763626','#f4c679'][(l+j+Math.floor(x))%5];
          stone.cyl(.099,.139,.11+.016*(q%3),6,{at:at(a+(q%3-1)*.298,y+.14,.48+(q>2?.26:0)),color:colour});
        }
        box(a,y+.124,.874,.21,.109,.024,cream);
        box(a,y+.124,.89,.124,.017,.01,'#9b7955');
      }
    }
    box(x,1.753,.57,3.29,.064,.79,brass);
    const [a,,b]=at(x-1.6,0,.62),[c,,d]=at(x+1.6,0,.62);
    if(!city.railed(X,Z,3))city.addSolid(a,b,c,d,.38);
  }
  // Small pavement tables stay under the canopy, well clear of the tracks.
  for(let k=0;k<8;k++){
    const x=(k+.45)*w/8;
    if(k===2||k>=6)continue;
    const [X,,Z]=at(x,0,1.84);
    if(city.railed(X,Z,2.8) || city.clearance(X,Z,1.25)<1.1)continue;
    stone.cyl(.46,.46,.075,14,{at:[X,.81,Z],color:brass});
    stone.cyl(.442,.442,.014,14,{at:[X,.852,Z],color:cream});
    stone.cyl(.085,.14,.76,8,{at:[X,.4,Z],color:ink});
    stone.cyl(.29,.29,.085,8,{at:[X,.07,Z],color:ink});
    if(k%2===0){
      stone.cyl(.126,.118,.024,10,{at:[X,.863,Z],color:sand});
      stone.cyl(.079,.058,.094,8,{at:[X,.92,Z],color:porcelain});
      stone.cyl(.064,.064,.007,8,{at:[X,.966,Z],color:'#483227'});
    }else{
      stone.cyl(.061,.053,.182,8,{at:[X,.95,Z],color:'#884724'});
      for(let j=0;j<4;j++)stone.cone(.03,.095,4,{at:[X+.024*(j-2),1.061,Z],color:'#607439',rot:[0,0,(j-1.5)*.5]});
      box(x-.2,.884,1.87,.22,.041,.32,cream);
    }
    for(const s of [-1,1]){
      const p=x+s*(.69+(k%2)*.08),z=1.84+.16*Math.cos(k*11+s);
      const canvas=k%2?'#965034':wine;
      box(p,.49,z,.47,.09,.49,canvas);
      for(const d of [-1,1]){
        for(const t of [-1,1])box(p+t*.19,.262,z+d*.19,.038,.49,.038,ink);
        box(p+s*.19,.724,z+d*.19,.037,.494,.037,ink);
        box(p,.258,z+d*.19,.39,.032,.029,brass);
      }
      for(let j=0;j<3;j++)box(p+s*.19,.73+j*.084,z,.042,.065,.41,canvas);
    }
    const [x0,,z0]=at(x-.72,0,1.84),[x1,,z1]=at(x+.72,0,1.84);
    city.addSolid(x0,z0,x1,z1,.32);
  }
  box(w*.5,25.15,-7,15,1.54,8.5,sill);
  box(w*.5,25.95,-7,15.4,.15,8.88,porcelain);
  for(let i=0;i<3;i++){
    const x=w*.5-5+i*4.77;
    box(x,26.34,-5.4,1.36,.71,1,'#ada79c');
    for(let j=0;j<4;j++)box(x,26.17+.12*j,-4.88,1.05,.054,.06,ink);
  }
  for(const x of [w*.43,w*.65]){
    box(x,27.28,-6.3,.061,2.78,.061,ink);
    box(x,28.33,-6.3,1.04,.052,.045,ink);
  }
  finish();
}

export function buildNations({root,city,mesh,tex,painted}) {
  if(!city.nations)return;
  const {map,regions}=atlas(tex);
  const surface=(color,roughness)=>new THREE.MeshStandardMaterial({
    map,roughness,metalness:.1,emissiveMap:map,emissive:color,emissiveIntensity:0
  });
  const mats={stone:painted,decor:surface('#ffffff',.72),glass:surface('#ffffff',.24),office:surface('#ffe3b9',.22),
    sign:surface('#fff2d6',.54),cafe:surface('#ffcf95',.38)};
  const build=b=>block(b,regions,root,mesh,mats);
  bank(build(city.nations.bank),city);
  cafe(build(city.nations.cafe),city);
  return n=>{
    mats.office.emissiveIntensity=n*1.53;
    mats.sign.emissiveIntensity=.08+n*.91;
    mats.cafe.emissiveIntensity=.33+n*1.7;
  };
}
