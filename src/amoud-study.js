// Belvédère, boulevard Émile Zola. All three blinds and the two pastry
// posters share the existing marquee strip. Interior coordinates stay full width.
function ear(g,x,y,w,h,ink){
  g.save();
  g.translate(x,y);g.scale(w/2,h);g.fillStyle=ink;
  g.beginPath();g.moveTo(0,0);g.bezierCurveTo(.12,.07,.29,.26,0,.4);
  g.bezierCurveTo(-.29,.26,-.12,.07,0,0);g.fill();
  for(const s of [-1,1]){
    g.save();g.scale(s,1);
    for(let i=0;i<3;i++){
      const v=.57+i*.205,u=.53+i*.218;
      g.beginPath();g.moveTo(.01,v);
      g.bezierCurveTo(.04,v-.225,u*.8,v-.15,u,v-.52);
      g.bezierCurveTo(u,v-.177,u*.92,v,.01,v);g.fill();
    }
    g.restore();
  }
  g.restore();
}
export function amoudMarquee(g,shop){
  if(shop.point!==333)return false;
  g.save();g.beginPath();g.rect(0,0,384,88);g.clip();
  const brown='#412315',pale='#fffdfa';
  const wash=g.createLinearGradient(0,0,0,88);
  wash.addColorStop(0,'#e1e2e5');wash.addColorStop(.9,pale);wash.addColorStop(1,'#c4b8ad');
  g.fillStyle=wash;g.fillRect(0,0,384,88);
  const title=(s,x,y,w,h,font='Georgia,serif',color=brown)=>{
    g.save();g.font='600 40px '+font;g.fillStyle=color;
    g.textAlign='center';g.textBaseline='middle';
    g.translate(x,y);g.scale(w/g.measureText(s).width,h/30);g.fillText(s,0,0);g.restore();
  };
  ear(g,92,7,17,40,brown);
  g.fillStyle=brown;
  for(const d of [-1,1])g.fillRect(92+d*25-16,46,32,1.8);
  title('A M O U D',92,60,82,17);
  g.fillRect(51,74,82,2);
  // The wide, shallow blinds stretch the atlas horizontally. Compensate
  // for the mapped bay width so the calligraphy stays almost square.
  const span=shop.w/3;
  g.save();
  g.translate(235,44);
  g.scale(96*.494/(span*.81*88),1);
  g.strokeStyle=brown;g.fillStyle=brown;g.lineWidth=5.1;
  g.lineCap='round';g.lineJoin='round';
  g.beginPath();
  g.moveTo(2,31);g.lineTo(2,-32);
  g.bezierCurveTo(13,-23,34,-8,24,1);
  g.bezierCurveTo(9,17,-6,9,-12,1);
  g.bezierCurveTo(-15,15,-26,15,-26,8);
  g.bezierCurveTo(-26,-6,-10,5,-12,20);
  g.bezierCurveTo(-15,32,-26,34,-35,31);
  g.moveTo(-12,19);g.bezierCurveTo(13,28,21,23,34,5);
  g.stroke();
  for(const [x,y] of [[-5,-28],[20,27]]){
    g.beginPath();g.moveTo(x,y-5);g.lineTo(x+4,y);g.lineTo(x,y+5);g.lineTo(x-4,y);g.fill();
  }
  g.restore();
  for(const [x,fruit,label] of [[311,'#e3b513','LEMON'],[359,'#bc4e1f','ALPHONSO']]){
    title(label,x,11,36,7,'sans-serif',fruit);
    title(x<330?'Fortes':'La reine',x,23,27,6);
    title(x<330?'sensations':'des mangues',x,30,30,6);
    title(x<330?'Citron':'Madagascar',x,37,22,5,'serif',fruit);
    for(const [dx,y] of [[-8,56],[8,59],[0,64]]){
      const cream=g.createRadialGradient(x+dx-2,y-2,1,x+dx,y,9);
      cream.addColorStop(0,'#fff7bd');cream.addColorStop(.74,fruit);cream.addColorStop(1,brown);
      g.fillStyle=cream;g.beginPath();g.ellipse(x+dx,y,8,6,.22,0,Math.PI*2);g.fill();
      g.fillStyle='#74852a';g.fillRect(x+dx,y-6,5,1.6);
    }
    title('AMOUD',x,78,19,3);
  }
  g.restore();return true;
}
export function amoudInterior(g,shop){
  if(shop.point!==333)return false;
  g.save();g.beginPath();g.rect(0,0,512,384);g.clip();
  const fill=(color,...rect)=>{g.fillStyle=color;g.fillRect(...rect)};
  const glow=g.createLinearGradient(0,0,0,384);
  for(const [pos,c] of [[0,'#32221a'],[.19,'#75542e'],[.28,'#eea220'],[.48,'#493122'],[.8,'#38241b'],[1,'#c39162']])glow.addColorStop(pos,c);
  fill(glow,0,0,512,384);
  for(let i=0;i<8;i++){
    const x=i*68+12;
    fill('#312016',x,85,2,152);
    fill('#ffefb5',x,47,5,4);
    fill('#ffca6780',x-3,46,11,6);
  }
  for(const [x,y,w,skew] of [[15,98,243,0],[298,92,197,0],[6,140,223,-.19],[289,133,211,.21]]){
    g.save();g.translate(x,y);g.transform(1,skew,0,1,0,0);
    fill('#412819',0,0,w,166);fill('#c2a286',0,103,w,52);
    for(let j=0;j<3;j++){
      const t=31*j;
      fill('#523221',0,t,w,32);fill('#f5b940',0,t+17,w,11);
      for(let k=6;k<w-2;k+=9){
        const h=6+(k+3*j+x)%9;
        fill('#a8571b',k-3,t+23-h,7,h);
        fill(['#feeab3','#d14326','#f9b738','#623321'][(k+j+x)%4],k-3,t+20-h,7,5);
        fill('#fff2c6',k-1,t+19-h,3,2);
      }
      fill('#ffe89f',0,t+24,w,4);fill('#fffac6',0,t+24,w,1.5);
    }
    for(let u=0;u<w;u+=55){fill('#c4b594',u,0,2,150);fill('#fff5d92a',u+4,0,9,92)}
    g.restore();
  }
  // Etched wheat on the bottom half of each glass pair.
  for(const x of [85,256,427]){
    g.save();g.translate(x-19,357);g.scale(.72,1);g.rotate(.47);
    ear(g,0,-169,77,164,'#fffaedd9');g.restore();
  }
  g.restore();return true;
}
export function amoudStudy(ctx){
  const {shop,panel,block,quad,sign,glass,bulb,white,sides}=ctx;
  if(shop.point!==333)return false;
  const {w,h}=shop,step=.096,span=w/3,bay=span*.555,pier=span*.096;
  const peach='#ff984d',sand='#bc844e',steel='#88837c',brown='#52321b';
  const shoulder=h*.55,top=h*.605,head=h*.519;
  const strip=(x,y,z,W,H,left,right)=>panel(x,y,z,W,H,white,sign,[left/384,.194,right/384,.006]);
  panel(0,h/2,.055,w,h,peach);
  block(0,step*.5,.221,w,step,.437,'#c8a980');
  for(const k of [-1,0,1]){
    const x=k*span;
    panel(x,(head+step)/2,.106,bay,head-step,white,glass,
      [(x-bay/2)/w+.5,.994,(x+bay/2)/w+.5,.206]);
    panel(x,(top+head)/2,.121,bay,top-head,'#f3ded1');
    for(let j=0;j<4;j++)panel(x,head+.02+j*.051,.137,bay,.012,'#a1846a');
    panel(x,(head+step)/2,.133,.029,head-step,brown);
    for(const s of sides){
      const X=x+s*(bay+pier)/2;
      block(X,shoulder/2,.179,pier,shoulder,.176,sand);
      for(let j=0;j<7;j++){
        const Y=shoulder*(j+.5)/7;
        panel(X,Y,.269,pier,shoulder/7-.014,['#c48f58','#d29a60','#bb824f'][(j+k+1)%3]);
        panel(X,Y-shoulder/14,.27,pier,.009,'#775434');
      }
      panel(X,shoulder+.077,.267,pier,.155,'#b67e49');
      block(x+s*.067,(head+step)/2,.174,.017,head-step-.1,.042,'#d7cdbb');
      for(const y of [step+.063,head-.052])panel(x+s*(bay/2-.06),y,.156,.121,.045,steel);
    }
    // A shallow segmental arch with tapered stone voussoirs and a dark soffit.
    const inner=(t,z=0)=>[x+t*bay/2,shoulder+(top-shoulder)*(1-t*t),.259+z];
    const outer=(t,z=0)=>[x+t*(bay/2+pier),shoulder+.153+(top-shoulder+.094)*(1-t*t),.269+z];
    for(let j=0;j<11;j++){
      const a=j/5.5-1,b=(j+1)/5.5-1;
      quad(inner(a),inner(b),outer(b),outer(a),['#be874f','#c58d55','#b97c41','#cc955d'][j%4]);
      quad(inner(a+.002,.002),inner(a+.014,.002),
        outer(a+.014,.002),outer(a+.002,.002),'#805432');
      const A=inner(a),B=inner(b);
      quad([A[0],A[1]-.035,.13],[B[0],B[1]-.035,.13],B,A,brown);
    }
    const y=h-.754,L=span*.81;
    strip(x,y+.242,.383,L,.494,...(k?[187,283]:[2,182]));
    const A=[x-L/2,y-.119,.951],B=[x+L/2,y-.119,.951],C=[x+L/2,y,.365],D=[x-L/2,y,.365];
    quad(A,B,C,D,white);quad(D,C,B,A,'#ddd1bb');
    block(x,y-.131,.95,L,.03,.038,white);
    for(const s of sides){
      const u=x+s*L/2;
      block(u,y+.098,.32,.022,.795,.142,steel);
      quad([u-.011,y-.33,.278],[u+.011,y-.33,.278],[u+.011,y-.134,.946],[u-.011,y-.134,.946],steel);
      block(x+s*.48,y-.106,.297,.09,.054,.092,steel);
      panel(x+s*.48,y-.12,.348,.069,.021,'#ffde87',bulb);
    }
  }
  for(const s of sides){
    const x=s*span/2;
    block(x,1.125,.167,span*.286,2.25,.214,'#fce5cd');
    strip(x,1.294,.282,span*.286,1.892,...(s<0?[289,333]:[337,381]));
  }
  return true;
}
