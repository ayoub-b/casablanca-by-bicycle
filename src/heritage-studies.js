// Historic street-level studies. The upper fifth of the existing atlas is
// the sign. Where the entrance is opaque, the lower portion holds joinery,
// ironwork and vegetation instead of an unrelated commercial interior.
export function heritageMarquee(g,shop){
  const i=shop.point;
  if(![191,267,285,304,861].includes(i))return false;
  g.save();
  g.beginPath();g.rect(0,0,384,88);g.clip();
  const fill=(c,...a)=>{g.fillStyle=c;g.fillRect(...a)};
  const text=(s,x,y,w,h,face,c)=>{
    g.save();g.font=face;g.textAlign='center';g.textBaseline='middle';
    g.translate(x,y);g.scale(w/g.measureText(s).width,h/36);
    g.fillStyle='#16090088';g.fillText(s,1.3,1.9);g.fillStyle=c;g.fillText(s,0,0);g.restore();
  };
  if(i===861){
    fill('#283d73',0,0,384,88);
    g.strokeStyle='#fffcde';g.lineWidth=1.5;g.strokeRect(4,4,376,80);
    g.save();g.translate(384,0);g.rotate(Math.PI/2);
    text('CINÉMAS',44,25,72,17,'bold 44px Georgia,serif','#fff9ec');
    Array.from('EDENCLUB').forEach((ch,j)=>text(ch,44,55+j*42,52,35,'bold 44px Georgia,serif','#fff9ec'));
    g.restore();
  }else if(i===191){
    fill('#081e56',0,0,384,88);
    const light=g.createLinearGradient(0,0,384,88);
    light.addColorStop(0,'#00000066');light.addColorStop(.4,'#405eb352');light.addColorStop(1,'#0a0a225e');
    fill(light,0,0,384,88);
    text('AL-MOUNIA',192,50,345,78,'900 48px Alexandria, sans-serif','#efd285');
  }else if(i===267){
    fill('#e5dfcf',0,0,384,88);
    text('La Corrida',192,30,216,39,'italic 44px Georgia,serif','#523823');
    text('ARÈNES DE CASABLANCA',192,67,326,21,'bold 44px sans-serif','#292722');
  }else if(i===285){
    fill('#deb46e',0,0,384,88);
    text('جامعة الحسن الثاني',192,9,175,9,'bold 44px sans-serif','#453e2c');
    text('UNIVERSITÉ HASSAN II',192,20,180,7,'bold 44px sans-serif','#52422a');
    fill('#ece5da',126,26,132,21);fill('#21395b',169,27,87,12);
    text('BUMS',212,33,72,8,'bold 44px sans-serif','#ebeff3');
    for(let n=0;n<5;n++)fill('#365481',131+n*7,30-n%2*2,4,13);
    text('المكتبة الجامعية محمد السقاط',192,55,247,9,'bold 44px sans-serif','#4d4735');
    text('BIBLIOTHÈQUE UNIVERSITAIRE',192,66,300,9,'bold 44px sans-serif','#3a301f');
    text('MOHAMED SEKKAT',192,77,202,9,'bold 44px sans-serif','#3a301f');
  }else{
    fill('#efdbba',0,0,384,88);
    text('Restaurant',64,16,92,17,'bold 44px Georgia,serif','#59442c');
    text('Don Camillo',186,53,251,48,'bold 44px Georgia,serif','#422819');
    fill('#996f46',313,56,52,15);
    for(let k=0;k<4;k++)fill('#e9cea1',328+6*k,59,3,9);
  }
  g.restore();
  return true;
}

export function heritageInterior(g,shop){
  const i=shop.point;
  if(![191,267,285].includes(i))return false;
  let state=i;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  g.save();
  g.beginPath();g.rect(0,0,512,384);g.clip();
  const fill=(c,...a)=>{g.fillStyle=c;g.fillRect(...a)};
  const oval=(c,x,y,w,h,a=0)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,2*Math.PI);g.fill();
  };
  if(i===191){
    // Pierced plaster above the spring line, wrought iron around a nailed door.
    fill('#998977',0,0,512,384);
    for(let x=0;x<512;x+=25)for(let y=0;y<119;y+=31){
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4;
        oval('#eadfce',x+9*Math.sin(a),y+11*Math.cos(a),5.7,2.1,Math.PI/2-a);
      }
      oval('#ede4d9',x,y,4.2,5);
    }
    fill('#0e111b',0,128,512,256);
    g.lineWidth=1.1;g.strokeStyle='#615951';
    for(let x=0;x<512;x+=17){
      fill('#3c3a3b',x,129,1.5,255);
      for(let y=150;y<380;y+=40){
        g.beginPath();g.ellipse(x+8,y,7,15,0,0,Math.PI*2);g.stroke();
        oval('#937c5f',x+8,y-15,2,2);
      }
    }
    g.beginPath();g.ellipse(256,190,132,54,0,Math.PI,2*Math.PI);
    g.lineTo(388,384);g.lineTo(124,384);g.clip();
    for(let x=125;x<388;x+=22){
      fill(['#99512c','#a55b2d','#8c4621','#ab602d'][Math.floor(rand()*4)],x,124,21.5,260);
      for(let j=0;j<20;j++)fill('#491b0b33',x+rand()*21,130+rand()*245,rand()*2,rand()*84);
    }
    const shade=g.createLinearGradient(0,128,0,376);
    shade.addColorStop(0,'#180504bb');shade.addColorStop(1,'#e597422b');
    fill(shade,125,124,262,260);
    for(let x=136;x<383;x+=20)for(let y=146;y<=382;y+=10){
      if(x>162&&x<350&&y%40>16)continue;
      oval('#241814',x,y,3.8,1.8);oval('#eec992',x-1,y-.6,1.35,.49);
    }
    fill('#c39551',207,176,98,31);fill('#604425',218,185,76,7);
    oval('#1e1713',256,231,15,7);oval('#5e4428',256,231,9,4);
  }else if(i===267){
    fill('#263823',0,0,512,384);
    for(let j=0;j<3500;j++){
      const x=rand()*512,y=rand()*216;
      const light=Math.floor(Math.max(0,Math.min(5,rand()*4+Math.cos(x*.041+Math.sin(y*.096))*1.18+Math.sin(y*.059+x*.053)*.82+.4)));
      oval(['#0b2111','#142717','#2c471c','#4d6726','#819d46','#adc76a'][light],x,y,2+rand()*6,1.3+rand()*2.7,rand()*Math.PI);
    }
    fill('#a9673f',0,220,512,164);
    for(let x=0;x<512;x+=17){
      fill('#59341e',x,220,.8,164);
      for(let j=0;j<6;j++)fill('#74472948',x+rand()*16,220+rand()*144,1+rand()*2,28+rand()*112);
    }
    for(const [x,y] of [[43,269],[95,243],[203,260],[346,245],[426,254],[461,324]]){
      oval('#e3d6b9',x,y,18,14);oval('#905735',x,y,12,10);
      fill('#efe8d8',x-9,y-1,18,2);fill('#efe8d8',x-1,y-7,2,14);
    }
  }else{
    const sky=g.createLinearGradient(0,0,0,380);
    sky.addColorStop(0,'#203541');sky.addColorStop(.5,'#527675');sky.addColorStop(1,'#83978a');
    fill(sky,0,0,512,384);
    for(let n=0;n<4;n++){
      const x=128*n;
      for(let y=0;y<384;y+=32){
        if(y%96===0)fill('#17344396',x,y,127,30);
        for(let k=0;k<5;k++)fill(rand()<.4?'#fff5db19':'#1027311a',x+25.6*k,y,25,31);
        fill('#233739',x,y,127,1.3);
      }
      for(let k=0;k<5;k++)fill('#1d2c2d',x+25.6*k,0,1.35,384);
      for(let j=0;j<9;j++)oval('#e4edea0c',x+rand()*128,rand()*195,20+rand()*42,3+rand()*10,-.14);
    }
  }
  g.restore();return true;
}

export function heritageStudy(c){
  const {shop,panel,block,quad,sign,glass,bulb,marble,ceramic,sides,white,ink,cream,bronze,nameUV,glassUV}=c;
  const {point:i,w,h}=shop;
  if(![144,191,267,285,304,861].includes(i))return false;
  const matte=7;
  const paint=(x,y,z,W,H,uv)=>panel(x,y,z,W,H,white,matte,uv);
  const title=(x,y,z,W,H)=>panel(x,y,z,W,H,white,sign,nameUV);
  const wall=i===285?'#8a4240':i===304?'#efdbba':'#e3dbcd';
  panel(0,h/2,.045,w,h,wall);
  block(0,.067,.28,w,.134,.56,'#ac9882');
  if(i===191){
    const R=1.28,Y=2.14;
    for(const s of sides){
      const W=(w-2*R)/2,x=s*(R+W/2);
      block(x,h/2,.198,W,h,.302,'#ceb698');
      for(let j=1;j<5;j++)panel(x,j*.407,.35,W,.012,'#907d6b');
      for(let j=0;j<3;j++)paint(s*(R+W*(j+.5)/3),h-.808,.354,W/3,1.616,[.01,.44,.99,.208]);
      panel(s*(R+.03),1.145,.357,.139,2.025,'#293660',ceramic);
      const X=s*1.72;
      block(X,2.715,.437,.392,.451,.201,'#edc589',bulb);
      for(const d of sides){
        panel(X+d*.09,2.715,.549,.018,.423,'#9b682f');
        panel(X,2.715+d*.172,.551,.36,.014,'#895728');
      }
      for(const d of sides){
        block(X+.175*d,2.715,.55,.033,.458,.046,bronze);
        block(X,2.715+.218*d,.446,.423,.038,.251,bronze);
      }
      const pot=s*1.61;
      quad([pot-.175,.138,.544],[pot+.175,.138,.544],[pot+.23,.824,.544],[pot-.23,.824,.544],'#1b4e43');
      block(pot,.828,.445,.478,.06,.298,'#2d6c57');
      for(let k=0;k<6;k++){
        const dx=(k-2.7)*.296,top=1.32+Math.abs(Math.sin(k*7.9+s))*(k===0||k===5?1.26:.79),x=pot+s*dx;
        const z=.525+k*.017;
        quad([pot-.023,.842,z],[pot+.023,.842,z],[x+.013,top,z],[x-.013,top,z],'#49612b');
        const pt=(u,d)=>[x+dx*.81*u+d*.143*Math.sin(u*Math.PI),top-.312+.91*u-.37*u*u-d*.055,z+.144*u+.063*Math.abs(d)];
        for(const d of sides)for(let j=0;j<3;j++){
          const a=j/3,b=(j+1)/3,l=Math.min(0,d),r=Math.max(0,d);
          quad(pt(a,l),pt(a,r),pt(b,r),pt(b,l),d>0?'#344d1b':['#739329','#526721','#486321'][k%3]);
        }
      }
    }
    paint(0,1.557,.09,2*R,2.845,[.004,.995,.996,.474]);
    panel(0,3.376,.093,2*R,.91,'#11141b');
    for(let k=0;k<28;k++){
      const point=(j,r,z)=>[r*Math.cos(j*Math.PI/28),Y+r*.8*Math.sin(j*Math.PI/28),z];
      quad(point(k,R,.37),point(k+1,R,.37),point(k+1,R,.096),point(k,R,.096),'#c3ac91');
      quad(point(k,R+.16,.376),point(k+1,R+.16,.376),point(k+1,R,.376),point(k,R,.376),cream);
    }
    const arch=(j,r,z)=>[j*1.43,2.83+r*Math.sqrt(1-j*j),z];
    for(let k=0;k<24;k++){
      const a=k/12-1,b=(k+1)/12-1;
      const A=arch(a,.84,.245),B=arch(b,.84,.245),C=arch(b,.41,1.13),D=arch(a,.41,1.13);
      quad(A,D,C,B,'#09265a');quad(B,C,D,A,'#13234b');
      const p=[D[0],D[1]-.146,D[2]],q=[C[0],C[1]-.146,C[2]];
      quad(p,q,C,D,k%2?'#b98d52':'#d7b574');
      const t=k<5||k>18;
      quad(D,C,arch(b,.84,1.132),arch(a,.84,1.132),t?'#09265a':white,t?0:sign,
        t?undefined:[.004+(k-5)*.992/14,.196,.004+(k-4)*.992/14,.004]);
    }
  }else if(i===267){
    const W=w/2-1.42;
    for(const s of sides){
      const X=s*(1.42+W/2);
      block(X,h/2,.182,W,h,.263,cream);
      paint(X,1.61,.337,W-.32,1.22,[.01,.994,.99,.667]);
      for(let k=0;k<5;k++)panel(X,.193+.185*k,.319,W,.019,'#a99780');
      block(X,1.51,.385,.956,.512,.073,'#221e1d');
      panel(X,1.51,.425,.741,.349,cream);
      panel(X,1.51,.428,.321,.352,'#be9c54');
      for(let k=0;k<12;k++){
        const H=.174+.024*Math.sin(7*k+s);
        block(s*1.131,.22+.181*k,.179,.318+.103*Math.sin(4*k+s),H,.196,k%2?'#a98151':'#886640');
        block(s*1.462,.22+.186*k,.279,.412,H,.226,k%2?'#dfd5c1':'#f1e9d7');
      }
      for(let k=0;k<3;k++){
        const H=1.82+.19*Math.cos(k*5+s);
        const l=.01+.128*(k+1),t=.233+.039*Math.cos(s+k);
        paint(s*(1.21+(W+.21)*(k+.5)/3),h-H/2,.406,(W+.21)/3,H,[s>0?l:.992,.64,s>0?.992:l,t]);
        for(let j=0;j<14;j++){
          const x=s*(1.21+(W+.21)*(k+j/14)/3),y=h-H;
          const v=y-.31*Math.sin(j*5.61+6*k+4*s)**2;
          quad([x-.071,v,.428],[x+.107,v+.092,.428],[x+.074,y+.135,.428],[x-.069,y+.091,.428],['#28491e','#547331','#355224'][j%3]);
        }
      }
      block(s*.45,1.133,.128,.897,2,.132,'#be7840');
      panel(s*.45,1.003,.198,.785,1.724,'#f8f2e5');
      panel(s*.45,1.981,.198,.785,.189,'#30251e',ceramic);
      block(s*.132,1.07,.221,.044,.127,.066,bronze);
    }
    panel(0,1.33,.081,2.84,2.66,'#291d16');
    for(let k=-8;k<=8;k++)panel(k*.146,2.364,.152,.023,.467,'#966f43');
    for(let k=-4;k<=4;k++)block(k*.23,2.17,.155,.221,.135,.184,k%2?'#a98151':'#886640');
    block(0,2.641,.23,2.702,.15,.315,'#e7dfd1');
    title(0,3.074,.159,2.426,.762);
    paint(0,3.663,.411,2.465,.414,[.04,.55,.96,.32]);
    for(let n=0;n<21;n++){
      const x=-1.24+n*.123,y=3.46-.243*x*x-.095*Math.sin(n*2.7)**2;
      quad([x-.087,y,.418],[x+.1,y+.04,.418],[x+.081,3.56,.418],[x-.094,3.53,.418],['#446125','#668736','#284b15'][n%3]);
    }
  }else if(i===285){
    const W=w*.572,left=-w*.394;
    const a=left+W/2;
    paint(a,2.355,.14,W,2.82,[.005,.993,.995,.206]);
    panel(a,.498,.097,W,.736,'#153233');
    for(let k=0;k<5;k++){
      const X=left+W*k/4;
      block(X,2.36,.196,k===0||k===4?.202:.345,2.824,.275,k===0||k===4?'#ede2c9':'#8c3938');
      if(k<4)panel(X,.492,.129,.054,.751,'#252828');
    }
    block(a,3.786,.228,W+.23,.168,.371,cream);
    block(a,.931,.225,W+.26,.235,.367,'#e7dcc9');
    for(let j=0;j<13;j++)block(left+W*j/12,1.177,.331,.074,.324,.082,cream);
    for(let n=0;n<18;n++){
      const x=left+(n+.5)*W/18;
      panel(x,.486,.119,W/18-.024,.646,n%4===0?'#335759':'#416461');
      panel(x,.611,.123,W/18-.024,.029,'#152930');
    }
    for(let j=0;j<4;j++)panel(a,1.08+j*.069,.382,W,.011,bronze);
    for(const s of sides)for(let k=0;k<3;k++){
      const x=s<0?-w*.448:w*.234;
      panel(x,1.602+.818*k,.103,.447,.295,'#352f31');
      panel(x,1.602+.818*k,.109,.013,.295,cream);
    }
    const x=w*.336,B=w*.273;
    block(x,3.323,.199,B*.485,1.089,.239,'#eee4d3');
    panel(x,.684,.104,B,1.368,'#1c1c1e');
    for(let k=-2;k<=2;k++)panel(x+B*k/6,.684,.135,.036,1.368,'#544d49');
    for(const s of sides)block(x+s*(B*.5-.093),.684,.3,.186,1.368,.476,cream);
    block(x,2.039,.319,B,1.465,.542,'#e8c287');
    title(x,2.039,.598,B,1.465);
  }else if(i===304){
    panel(0,1.252,.081,w-.35,2.386,white,glass,glassUV);
    const W=w*.337;
    for(let j=0;j<2;j++){
      const X=(j-.5)*W+.627;
      for(let k=0;k<24;k++)panel(X,.24+k*.091,.188,W-.085,.042,k%3?'#241911':'#563d2a');
      for(const s of sides)panel(X+s*W*.254,1.28,.193,.018,2.21,'#211d19');
    }
    for(const x of [-w*.445,.627-W,.627,.627+W,w*.466]){
      block(x,1.295,.176,.229,2.43,.284,'#352920');
      block(x,2.063,.348,.093,.233,.084,'#ffdea4',bulb);
    }
    title(0,3.42,.156,w*.662,.892);
    for(const x of [-w*.283,w*.283]){
      block(x,3.761,.372,.042,.049,.731,ink);
      block(x,3.739,.683,.218,.088,.155,'#ffe4ab',bulb);
    }
    const L=w/2;
    for(let j=0;j<8;j++){
      const a=-L+w*j/8,b=a+w/8;
      quad([a,2.306,1.381],[b,2.306,1.381],[b,2.921,.167],[a,2.921,.167],j%2?'#b48e66':'#b9956c');
      panel((a+b)/2,2.188,1.382,w/8,.238,'#aa845d');
    }
    for(const x of [-w*.42,.627,w*.394])c.planter(x,.125,.351,.298,.387,'#292521',14);
  }else{
    // Poster rectangles are isolated subregions of the cinema atlas.
    const poster=(n,x,y,z,W,H)=>{
      const u=.135+n*.28125;
      block(x,y,z-.048,W+.103,H+.104,.082,'#201e20');
      paint(x,y,z,W,H,[u,.676,u+.177,.392]);
    };
    if(i===144){
      const W=w-.89;
      panel(0,1.817,.09,W,3.396,'#1c1c21');
      panel(0,2.411,.103,W,1.55,'#554f47');
      for(const s of sides){
        const x=s*(w+W)/4;
        block(x,h/2,.335,(w-W)/2,h,.529,'#c7af91',marble);
        block(s*W/2,1.788,.578,.081,3.38,1.095,'#957a69');
        panel(s*(W/2-.078),1.784,.219,.156,3.338,'#655641');
        for(let j=0;j<2;j++)poster((j+(s>0?1:0))%3,s*(.743+j*.939),2.352,.206,.761,1.019);
        panel(s*1.249,3.087,.209,.469,.155,'#782722');
        for(let j=0;j<5;j++)panel(s*1.249+(j-2)*.061,3.087,.214,.044,.08,'#eed9b7');
        for(let j=0;j<3;j++){
          const X=s*(.619+j*.773);
          panel(X,.846,.147,.708,1.243,j===2?'#151419':'#202528');
          panel(X,1.022,.161,.714,.032,'#a18f6d');
        }
        if(s<0){
          panel(-1.319,.838,.193,1.964,1.329,'#100e10');
          for(let k=0;k<4;k++){
            const H=1.41-.155*k,W=1.962-.321*k;
            panel(-1.319,.146+H,.202,W,.028,'#42312b');
            for(const t of sides)panel(-1.319+t*W/2,.146+H/2,.202,.019,H,'#302623');
          }
          continue;
        }
        block(s*1.114,.443,.201,1.576,.508,.187,'#513a2b');
        block(s*1.114,.713,.211,1.592,.045,.243,'#957746');
      }
      c.column(0,.134,.571,.214,3.239,'#b79e86');
      block(0,3.485,.978,W,.191,1.956,'#eddec5');
      for(const s of sides)for(let k=0;k<4;k++){
        const x=s*(1.245+.119*k),z=.362+.461*k;
        block(x,3.376,z,.162,.042,.146,'#ffe2ac',bulb);
      }
      for(let j=0;j<48;j++){
        const X=k=>W*(k/48-.5),Y=k=>3.341+.045*Math.cos(k*Math.PI/4);
        for(let k=0;k<2;k++){
          const p=(n,y)=>[X(n),Y(n)+.103*k+y,1.98-.046*k];
          quad(p(j,0),p(j+1,0),p(j+1,.109),p(j,.109),k?'#ded4c6':'#f3efe9');
        }
      }
      title(0,3.718,1.925,W*.828,.413);
    }else{
      panel(0,1.568,.098,w,2.879,'#393839');
      for(let j=-1;j<=1;j++){
        poster(j+1,j*1.738,1.582,.254,1.495,2.233);
        block(j*1.738,2.883,.227,1.592,.052,.293,'#675d52');
      }
      for(const s of sides){
        const W=(w-5.22)/2;
        const x=s*(2.61+W/2);
        panel(x,1.568,.115,W-.14,2.79,'#151618');
        if(s<0){
          for(let k=0;k<29;k++)panel(x,.185+.078*k,.16,W-.17,.073,k%2?'#686563':'#797571');
          block(x,2.581,.183,W-.13,.482,.149,'#705a41');
          for(let k=0;k<12;k++)panel(x+(k-5.5)*.24,2.593,.262,.14,.155+.083*Math.cos(k),k%2?'#e7b052':'#d95335');
        }else{
          panel(x,1.44,.151,W-.31,2.538,white,glass,[.066,.993,.94,.748]);
          for(const d of sides)block(x+d*W/4,1.44,.218,.088,2.596,.118,'#40382b');
        }
      }
      block(0,3.052,.665,w,.206,1.311,'#dad6ce');
      for(let j=0;j<36;j++)panel(w*((j+.5)/36-.5),3.051,1.329,w/37,.193,['#cfc7bc','#dbd6cd','#c6bdad'][j%3]);
      const X=-w*.214,Y=3.287,H=3.278,B=.848,z=1.255;
      const blue='#1f2c65';
      for(const y of [Y+.22,Y+H-.29]){
        block(X,y,.472,B+.079,.085,.944,'#676361');
        block(X+B*.831,y,.41,.053,.066,.839,'#676361');
        block(X+B*.917,y,.816,.93,.041,.046,'#5e5752');
        quad([X+B*.56,y,.803],[X+B*.638,y,.803],[X+B*1.197,y-.65,.796],[X+B*1.15,y-.65,.796],'#4c4542');
      }
      block(X,Y+H/2,.858,B+.061,H+.072,.762,blue);
      // The glyphs run clockwise in the atlas. Rotate the first vertex to
      // the lower right to present them vertically in all three directions.
      quad([X+B/2,Y,z],[X+B/2,Y+H,z],[X-B/2,Y+H,z],[X-B/2,Y,z],white,sign,nameUV);
      for(const s of sides){
        const x=X+s*(B/2+.037),l=s>0?z:.465,r=s>0?.465:z;
        quad([x,Y,r],[x,Y+H,r],[x,Y+H,l],[x,Y,l],white,sign,nameUV);
      }
      poster(1,w*.26,3.661,1.188,.788,.949);
    }
  }
  return true;
}
