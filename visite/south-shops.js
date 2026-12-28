// Each shop shares one worker-painted tile with its nameplate. The two
// patisseries have different windows but use the same nameplate.
import {amoudMarquee} from '../src/amoud-study.js';
export function southMarquee(g,shop){
  const id=shop.point;
  if(id===330||id===352)return amoudMarquee(g,{point:333,w:shop.w});
  if(id!==945)return false;
  g.save();
  g.fillStyle='#cec1aa';g.fillRect(0,0,384,88);
  g.fillStyle='#302723';g.textAlign='center';
  g.font='bold 22px Georgia, serif';g.fillText('H Ô T E L',192,27);
  g.font='bold 34px Georgia, serif';g.fillText('TRANSATLANTIQUE',192,68,353);
  g.restore();return true;
}
export function southInterior(g,shop){
  const id=shop.point;
  if(id===945){
    // Receding amber vestibule behind the white carved surround.
    g.save();
    const rect=(c,...a)=>{g.fillStyle=c;g.fillRect(...a)};
    const warm=g.createRadialGradient(246,102,7,253,123,185);
    warm.addColorStop(0,'#ffec96');warm.addColorStop(.38,'#e58d31');warm.addColorStop(1,'#482011');
    rect(warm,0,0,512,384);
    rect('#4d2016',201,109,108,193);
    rect('#9e4923',209,117,92,181);
    for(let i=0;i<5;i++){
      const x=210+18*i;
      rect('#44271e',x,122,16,169);
      rect('#a86439',x+2,126,12,101);
      rect('#eab36d',x+5,139,3,68);
    }
    for(const dir of [-1,1])for(let i=0;i<3;i++){
      const x=253+dir*(64+i*34),y=100-29*i;
      rect('#7c371d',x,y,4,284-y);
      rect('#f1b85f',x+4,y,3,284-y);
      rect('#ffe294',x-11,y+46,22,25);
      rect('#fffad0',x-7,y+49,14,18);
    }
    for(let i=0;i<9;i++){
      const x=255+(i-4)*7,y=65+Math.cos(i*1.57)*7;
      rect('#8c4a24',x,0,2,y);rect('#fff4ab',x-2,y,7,11);
    }
    rect('#63261c',0,300,512,84);
    for(let i=0;i<8;i++)rect('#d99956',170+i*24,301,6,79);
    g.restore();return true;
  }
  if(id!==330&&id!==352)return false;
  // Keep the glazed door's etched ear at Anfa. Californie's corner cases
  // are unobstructed, with pendant lamps and a warmer ceiling.
  g.save();g.beginPath();g.rect(0,0,512,384);g.clip();
  const fill=(c,...r)=>{g.fillStyle=c;g.fillRect(...r)};
  const room=g.createLinearGradient(0,0,0,384);
  for(const [t,c] of [[0,'#805328'],[.23,'#f8bc60'],[.38,'#9b5b24'],[.64,'#482614'],[1,'#c59563']])room.addColorStop(t,c);
  fill(room,0,0,512,384);
  for(let n=0;n<12;n++){
    const X=n*45+8;
    fill('#fff2cf',X,47,9,4);
    fill('#b87f45',X,131,3,118);
    fill('#4c2912',X,136,39,73);
    for(let i=0;i<4;i++){
      fill('#b77a29',X+i*9+3,156,6,36);
      fill('#e7c793',X+i*9+3,165,6,13);
    }
    if(n%2){
      fill('#49301c',X,70,1.2,68);
      fill('#f7b755',X-6,130,13,12);
      fill('#fff7b4',X-5,141,11,5);
    }
  }
  for(const x of [6,260]){
    fill('#c4996a',x,186,244,116);
    for(let i=0;i<3;i++){
      const y=188+24*i;
      fill('#86501e',x+2,y,240,21);
      for(let j=0;j<20;j++){
        const c=['#b46329','#d6a838','#f6d69a','#833520'][(i*3+j+x)%4];
        fill(c,x+3+12*j,y+9,9,10);
        fill('#ffdc94',x+3+12*j,y+8,9,3);
        fill('#ca4620',x+6+12*j,y+6,3,3);
      }
      fill('#fff1aa',x,y+21,244,3);
    }
    for(let k=0;k<4;k++)fill('#fff5cc66',x+60*k+1,188,3,70);
  }
  if(id===352){
    g.save();g.translate(248,360);g.rotate(.287);
    fill('#fff6decd',-.65,-106,1.3,106);
    g.fillStyle='#fff6deb5';
    for(let i=0;i<4;i++)for(const s of [-1,1]){
      g.beginPath();g.ellipse(s*9,-24-i*21,5.7,16,.617*s,0,Math.PI*2);g.fill();
    }
    g.beginPath();g.ellipse(0,-109,6,19,0,0,Math.PI*2);g.fill();g.restore();
  }
  g.restore();
  if(id===352){
    // Blue reflected street and palm in the tall left-hand window.
    g.save();
    const sky=g.createLinearGradient(0,0,0,384);
    sky.addColorStop(0,'#3780b9');sky.addColorStop(.51,'#95c4dd');sky.addColorStop(1,'#153240');
    g.fillStyle=sky;g.fillRect(0,0,173,384);
    g.fillStyle='#244e66';g.fillRect(0,151,173,139);
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){
      g.fillStyle='#385c6c';g.fillRect(2+i*31,155+j*43,27,39);
      g.fillStyle='#162e3e';g.fillRect(4+i*31,158+j*43,21,24);
    }
    g.fillStyle='#23322e';g.fillRect(67,36,13,340);
    for(let k=0;k<37;k++){
      const sign=k%2?-1:1;
      g.beginPath();g.moveTo(73,56);
      g.quadraticCurveTo(73+sign*48,10+k*.4,73+sign*(25+k*1.35),35+k*3);
      g.lineWidth=2;g.strokeStyle=k%3?'#1a4533':'#2e5e37';g.stroke();
    }
    g.restore();
  }
  return true;
}
export function southStudy(ctx){
  const {shop,panel,block,column,fan,planter,quad,sign,bulb,glass,white,
    nameUV,glassUV,sides,marble}=ctx;
  const {w,h,point:id}=shop;
  if(id===945){
    const stucco='#efe6d6',bronze='#624a34';
    panel(0,h/2,.065,w,h,'#987966',10);
    block(0,.39,.122,w,.78,.197,'#645a5a',marble);
    block(0,h*.5,.169,3.98,h,.196,stucco);
    panel(0,1.942,.283,1.657,2.866,white,glass,[.36,.94,.64,.26]);
    for(const s of sides){
      column(s*1.37,.205,.371,.181,h-.86,stucco);
      block(s*.853,1.942,.308,.095,2.91,.061,bronze);
      block(s*1.019,1.953,.334,.23,2.929,.113,'#dfd2bd');
      block(s*.924,1.953,.402,.045,2.929,.046,stucco);
      block(s*.835,3.244,.34,.244,.269,.116,stucco);
      for(let j=0;j<8;j++){
        const X=s*1.845,Y=.866+j*.304;
        quad([X-.107,Y,.281],[X,Y-.122,.281],[X+.107,Y,.281],[X,Y+.122,.281],'#b4a089');
        panel(X,Y,.283,.076,.078,stucco);
      }
      block(s*1.637,2.34,.491,.061,1.08,.054,bronze);
      for(const y of [2.043,2.19,2.633])block(s*1.637,y,.513,.178,.095,.151,bronze);
      block(s*1.637,2.444,.507,.141,.266,.113,'#ffdea6',bulb);
      for(const d of sides)block(s*1.637+d*.08,2.435,.577,.018,.411,.022,bronze);
      block(s*1.637,2.746,.551,.097,.119,.078,bronze);
      planter(s*2.08,.07,.372,.48,.455,'#693829',13);
      for(const j of [0,1,2,3])panel(s*(2.49+.604*j),1.645,.078,.018,2.938,'#785e51');
    }
    for(let j=0;j<6;j++){
      block(0,.046+.086*j,.871-.114*j,2.32,.091,.207,'#c7beb0');
      block(0,.049+.086*j,.878-.114*j,1.069,.098,.212,'#762d27');
    }
    for(let k=-6;k<=6;k++){
      block(k*.279,3.539,.368,.176,.263,.165,'#ccbea9');
      // Five facets are sufficient for each 18 cm blind arch.
      const pt=(j,t)=>[k*.279+(.097-t)*Math.cos(j*Math.PI/5),3.416+(.118-t)*Math.sin(j*Math.PI/5),.457];
      for(let j=0;j<5;j++)quad(pt(j,0),pt(j+1,0),pt(j+1,.037),pt(j,.037),stucco);
    }
    block(0,h-.296,.428,4.234,.592,.819,stucco);
    panel(0,h-.279,.849,3.196,.48,white,sign,nameUV);
    for(const d of sides){
      panel(d*.668,1.98,.295,.042,2.85,'#d7ad64');
      for(const y of [1.32,1.93,2.54,3.06])panel(d*.801,y,.377,.058,.103,'#ffde81',bulb);
    }
    panel(-w*.343,2.64,.097,2.324,.63,'#b99f98',7,nameUV);
    return true;
  }
  if(id!==330&&id!==352)return false;
  const anfa=id===352,C=anfa?'#ba774d':'#863720',black='#30221a';
  const x=anfa?w*.021:-w*.134;
  panel(0,h*.5,.074,w,h,'#f3eadc');
  panel(0,h*.454,.097,w-.207,h*.899,white,glass,glassUV);
  block(0,h-.159,.257,w,.318,.483,'#eee4d6');
  block(0,.111,.274,w,.222,.541,C);
  if(anfa){
    const a=-w*.463,b=-w*.194;
    for(let j=0;j<=4;j++)block(a+j*(b-a)/4,h/2,.143,.062,h,.106,black);
    for(let j=1;j<5;j++)block((a+b)/2,j*h/5,.145,b-a,.045,.112,black);
    for(const X of [-.48*w,-.16*w,.165*w,.472*w])block(X,h/2,.236,.453,h,.241,'#f6efe5');
    for(const s of sides){
      panel(x+s*2.045,h/2,.136,1.303,h,'#f5ecdf');
      panel(x+s*2.045,.848,.141,1.303,1.696,C,marble);
    }
    // Recessed transom and paired window behind the dark outer arch.
    const center=.319*w,R=w*.143;
    panel(center,2.83,.159,.285*w,1.657,'#ac9580');
    block(center,2.716,.186,1.26,.714,.052,black);
    for(const s of sides){
      panel(center+s*.294,2.716,.223,.521,.616,'#77685a');
      block(center+s*(R-.135),.989,.347,.27,1.978,.126,'#312920');
    }
    for(let k=0;k<16;k++){
      const arc=j=>[center-R*Math.cos(j*Math.PI/16),1.94+1.633*Math.sin(j*Math.PI/16),.327];
      const p=arc(k),q=arc(k+1);
      quad(p,q,[q[0],3.593,.327],[p[0],3.593,.327],'#f3e7d8');
    }
    fan(center,1.94,.414,R,1.639,'#312920',.27);
    block(x,3.126,.165,w*.322,1.218,.069,'#f3e7d8');
    for(let j=0;j<4;j++)block((.183+j*.092)*w,1.087,.217,.092,2.024,.211,black);
  }else{
    // The white buttress leans out over the beds at the left of the stairs.
    const l=-w*.5,r=-w*.257,t=-w*.381;
    quad([l,.09,.498],[r,.09,.498],[t,h-.28,.498],[l,h-.28,.498],'#efe6db');
    quad([r,.09,.498],[r+.184,.09,.178],[t+.184,h-.28,.178],[t,h-.28,.498],'#c4b8aa');
    quad([r,.216,.122],[x-1.304,.216,.122],[x-1.304,h-.274,.122],[t,h-.274,.122],'#b99f84');
    block(w*.252,3.354,.374,w*.493,.801,.707,C);
    block(w*.252,2.958,.489,w*.491,.054,.496,'#4e251c');
    for(let i=0;i<5;i++)panel(w*(.056+i*.095),2.886,.179,.093,.025,'#ffe0a6',bulb);
    for(let j=0;j<=5;j++){
      const X=w*(.034+j*.0878);
      block(X,1.55,.147,.079,2.824,.146,black);
      panel(X,3.36,.732,.016,.764,'#592619');
    }
    block(w*.25,2.261,.173,w*.445,.052,.095,black);
    for(let k=0;k<3;k++)block(x,.058+k*.091,.699-k*.125,w*.36-k*.319,.108,.334,'#dacbb7');
    planter(-w*.401,.146,.414,1.69,.212,'#bd9467',13);
    // Trimmed crowns, with darker facets on their underside.
    for(const [X,Y,radius] of [[-4.97,1.32,.488],[-4.36,1.78,.574],[-3.85,1.04,.406]]){
      block(X,Y/2,.511,.106,Y,.094,'#6a452d');
      const point=(i,j)=>{
        const u=(i/8-.5)*Math.PI,v=(j/3-.5)*2.956;
        return [X+radius*Math.sin(u)*Math.cos(v),Y+radius*Math.sin(v),.521+.176*Math.cos(v)*Math.cos(u)];
      };
      for(let j=0;j<3;j++)for(let i=0;i<8;i++){
        const c=['#334923','#516b28','#779339'][j];
        quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),c);
      }
    }
    for(let k=0;k<4;k++)block(w*(.109+.104*k),.275,.374,.071,.113,.063,'#ffd392',bulb);
  }
  for(const s of sides){
    if(anfa){
      block(x+s*1.337,1.336,.235,.885,2.672,.274,C,marble);
      block(x+s*.887,1.229,.311,.049,2.458,.155,black);
    }else block(x+s*1.316,h/2,.232,.264,h,.246,C,10);
    block(x+s*.088,1.345,.183,.034,1.728,.113,'#d7cdb5');
    block(x+s*.925,3.677,.617,.041,.039,.384,black);
    block(x+s*.925,3.674,.84,.127,.072,.157,'#fff0c8',bulb);
  }
  if(anfa){
    fan(x,2.284,.384,1.114,.505,C,.235);
    fan(x,2.284,.394,.907,.303,black,.046);
    block(x,2.021,.17,1.745,.042,.095,black);
  }else fan(x,2.256,.349,1.418,.579,C,.176);
  block(x,3.145,.258,3.118,.866,.195,C);
  panel(x,3.143,.371,3.03,.791,white,sign,[.008,.194,.471,.005]);
  block(x,2.72,.572,3.15,.064,.576,'#faf4e5');
  return true;
}
