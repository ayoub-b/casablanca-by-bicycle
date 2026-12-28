// ILOLI's restaurant gallery documents the entrance after dark.
// The mezzanine screen and glass windbreak share one texture and mesh.
export function iloliMarquee(g,shop){
  if(shop.point!==83)return false;
  g.save();
  g.fillStyle='#391d20';g.fillRect(0,0,384,88);
  g.strokeStyle='#ff6439';g.shadowBlur=6;g.shadowColor='#ff3411';
  g.lineWidth=5;g.beginPath();
  for(const x of [38,346]){g.moveTo(x,10);g.lineTo(x,77)}
  for(const x of [82,260]){g.moveTo(x,10);g.lineTo(x,77);g.lineTo(x+42,77)}
  g.moveTo(228,43);g.ellipse(187,43,41,34,0,0,2*Math.PI);
  g.stroke();g.lineWidth=2;g.strokeStyle='#fff0a1';g.stroke();
  g.restore();return true;
}
export function iloliInterior(g,shop){
  if(shop.point!==83)return false;
  g.save();g.beginPath();g.rect(0,0,512,384);g.clip();
  const fill=(c,...a)=>{g.fillStyle=c;g.fillRect(...a)};
  const sky=g.createLinearGradient(0,0,0,384);
  for(const [t,c] of [[0,'#2c150b'],[.27,'#9b5523'],[.41,'#20120f'],[.48,'#d58c45'],[.55,'#542c15'],[.8,'#2b1d13'],[1,'#674533']])sky.addColorStop(t,c);
  fill(sky,0,0,512,384);
  for(let n=0;n<11;n++){
    const x=6+n*49;
    fill('#321513',x,0,4,126);
    fill('#35190e',x,210,29,79);
    for(let i=0;i<5;i++){
      fill('#5a3215',x,217+i*14,28,2);
      for(let j=0;j<5;j++)fill(['#dba451','#603a22','#785b26'][(n+i+j)%3],x+j*5.5,220+i*14,2.4,6);
    }
    fill('#ffbb50',x,205,27,3);
  }
  fill('#dd8e30',145,8,31,115);
  fill('#ffea8b',151,9,20,114);
  for(let y=22;y<121;y+=22)fill('#735023',145,y,31,2);
  for(let n=0;n<13;n++){
    const x=40*n+10,y=247+12*Math.sin(n);
    fill('#482113',x,y+40,6,40);fill('#c68548',x-11,y+40,35,3);
    fill('#1e1109',x,175,1.3,y-178);
    fill('#fdac39',x-2,y-8,5,8);fill('#ffeabc',x-1.6,y-5,3.8,5);
    fill('#ffcd56',x-5,y+32,4,8);
  }
  // Slim bamboo in front of the counter, in several separate clumps.
  for(const x of [23,65,136,380,417,467]){
    for(let j=0;j<6;j++){
      const X=x+j*4;
      const y=246+61*Math.sin(j+X*.3);
      fill('#a28039',X,y,1,345-y);
      for(let k=0;k<8;k++){
        g.fillStyle=['#7b8828','#525628','#a79d4a'][k%3];
        g.beginPath();g.ellipse(X+(k%2?3:-3),y+9*k,5,1.3,k%2?-.7:.7,0,Math.PI*2);g.fill();
      }
    }
    fill('#c9a237',x+3,332,13,6);fill('#ffe987',x+7,332,4,5);
  }
  g.restore();return true;
}
export function iloliStudy(ctx){
  const {shop,panel,block,quad,sign,glass,nameUV,glassUV,white,sides}=ctx;
  if(shop.point!==83)return false;
  const {w,h}=shop,level=2.14,bronze='#81512c',wood='#452628',dark='#271b16';
  panel(0,h/2,.063,w,h,white,glass,glassUV);
  block(0,.081,.235,w,.162,.46,wood);
  block(0,h-.155,.178,w,.31,.29,wood);
  block(0,level,.243,w,.132,.376,wood);
  block(0,(h+level)/2,.161,1.155,h-level-.04,.206,wood);
  panel(0,level+.308,.267,1.091,.403,white,sign,nameUV);
  for(const s of sides){
    const W=(w-1.14)/2;
    for(const x of [.58,.58+W*.54,w/2-.078])
      block(s*x,(h+level)/2,.145,.154,h-level-.023,.234,wood);
    for(let j=0;j<16;j++){
      const x=s*(.612+W*j/16);
      panel(x,(level+h-.22)/2,.19,.021,h-level-.32,bronze);
    }
    block(s*.501,1.15,.168,.042,2,.157,bronze);
    block(s*.058,1.061,.177,.014,1.769,.075,'#edc290');
    block(s*(w/2-.07),level/2,.226,.139,level,.33,wood);
    block(s*(w*.25+.25),.26,.224,w*.5-.48,.229,.292,dark);
    for(let j=0;j<8;j++){
      const x=s*(.523+j*(W-.05)/8);
      block(x,1.18,.316,.025,1.856,.046,bronze);
      panel(x-.008,1.189,.341,.007,1.832,'#d1a167');
    }
    for(const x of [.62,.58+W*.55,w/2-.19]){
      const X=x*s;
      const a=[X-.012,level+.014,.94],b=[X+.012,level+.014,.94];
      const c=[X+.012,3.45,.287],d=[X-.012,3.45,.287];
      quad(a,b,c,d,dark);quad(d,c,b,a,dark);
    }
  }
  const a=[-w/2,level,.975],b=[w/2,level,.975],c=[w/2,level+.064,.191],d=[-w/2,level+.064,.191];
  quad(a,b,c,d,bronze);quad(d,c,b,a,wood);
  block(0,level-.012,.961,w,.053,.064,bronze);
  return true;
}
