import {southMarquee} from './south-shops.js';
import {localMarquee} from './local-shops.js';
import {iloliMarquee} from './iloli-study.js';
import {amoudMarquee} from './amoud-study.js';
import {hotelMarquee} from './hotel-studies.js';
import {heritageMarquee} from './heritage-studies.js';
import {cafeMarquee} from './cafe-studies.js';

// One nameplate in the upper fifth of the same texture as the interior.
// Coordinates here are in design units. The street mesh controls aspect ratio.
export function drawMarquee(g,shop){
  if(southMarquee(g,shop)||localMarquee(g,shop)||iloliMarquee(g,shop)||amoudMarquee(g,shop)||hotelMarquee(g,shop)||cafeMarquee(g,shop)||heritageMarquee(g,shop))return;
  const {point:i,design:d}=shop;
  const vertical=d.sign==='blade';
  const base=i===85?'#221f1c':d.base;
  const ink=d.ink;
  g.save();
  g.beginPath();g.rect(0,0,384,88);g.clip();
  const face={sans:'500 46px Alexandria, sans-serif',serif:'bold 53px Georgia, serif',
    bold:'800 46px Alexandria, sans-serif',script:'italic bold 52px Georgia, serif'};
  g.fillStyle=base;g.fillRect(0,0,384,88);
  const grad=g.createLinearGradient(0,0,0,88);
  grad.addColorStop(0,'#00000023');grad.addColorStop(.28,'#ffffff0d');grad.addColorStop(1,'#23150914');
  g.fillStyle=grad;g.fillRect(0,0,384,88);
  g.textAlign='center';g.textBaseline='middle';
  function word(s,x,y,width,h,font=face[d.type],color=ink){
    if(!s)return;
    g.save();g.font=/[\u0600-\u06ff]/.test(s)?'52px Lalezar, Alexandria, sans-serif':font||face.sans;
    const m=g.measureText(s);
    const size=(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)||40;
    const offset=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5;
    g.translate(x,y);
    g.scale(width/Math.max(1,m.width),h/size);
    g.fillStyle='rgba(12,9,5,.65)';g.fillText(s,1.2,offset+2);
    g.fillStyle=color;g.fillText(s,0,offset);
    g.restore();
  }
  if(vertical){
    // Rotated UVs preserve individual upright glyphs on the street blade.
    g.translate(384,0);g.rotate(Math.PI/2);
    const letters=Array.from(d.text.replace(/\s/g,''));
    const top=d.sub?57:22,step=(366-top)/letters.length;
    if(d.sub)word(d.sub,44,28,77,14,face.bold);
    for(const [j,l] of letters.entries())word(l,44,top+(j+.5)*step,l==='I'?13:53,Math.min(44,step*.83));
    g.strokeStyle=ink;g.lineWidth=1;g.strokeRect(4,5,80,374);
  }else if(i===248){
    word(d.text,192,54,258,37, '48px Georgia,serif');
    g.strokeStyle=ink;g.lineWidth=2;
    for(let w of [4,10,16]){
      g.beginPath();g.moveTo(192,6);g.bezierCurveTo(192-w,17,192-w,26,192,29);
      g.bezierCurveTo(192+w,26,192+w,17,192,6);g.stroke();
    }
  }else if(i===182){
    word('FITNESS PARK',192,37,324,49,'italic 900 46px Alexandria, sans-serif');
    g.fillStyle='#ffcb18';g.fillRect(28,72,328,4);
  }else if(i===315){
    word(d.text,192,28,332,37,face.script,'#fff8e4');
    word('Habous',192,66,139,27,face.script,'#fff8e4');
  }else if(i===203){
    word('RESTAURANT',92,46,124,23,face.serif);
    word('PAUL',272,40,142,51,face.serif);
  }else if(d.chain){
    word(d.text,192,44,Math.min(308,116+d.text.length*21),d.type==='script'?61:53,face[d.type]);
  }else if(!d.level&&!d.sub){
    const t=d.text,arabic='52px Lalezar, Alexandria, sans-serif';
    const match=t.match(/^(Boulangerie P[âa]tisserie|Caf[eé]|Restaurant|Snack) +(.{3,})$/i);
    const mark=(x,color)=>{
      g.fillStyle=color;
      g.beginPath();g.ellipse(x,44,24,29,0,0,Math.PI*2);g.fill();
    };
    if(/[؀-ۿ]/.test(t)){
      word(t,192,43,318,64,arabic);
    }else if(match&&(/snack|boulangerie/i.test(t)||i%3===0)){
      // Separate Arabic and Latin lettering, as on bilingual fascia panels.
      const sub=/boulangerie/i.test(t)?'مخبزة وحلويات':/snack/i.test(t)?'سناك':/restaurant/i.test(t)?'مطعم':'مقهى';
      const baker=shop.kind==='bakery';
      word(match[2],143,44,229,48,baker?face.script:face.bold);
      g.fillStyle=ink;g.fillRect(276,14,1.4,60);
      word(sub,325,41,79,baker?34:49,arabic);
    }else if(/sushi|wok|jap|viet|thai|thaï|seoul/i.test(t)){
      mark(36,'#b53526');
      for(const x of [30,39]){
        g.fillStyle='#ffedda';g.fillRect(x,26,2,36);
      }
      word(t.replace(/(\w)casablanca$/i,'$1 Casablanca').toUpperCase(),220,45,282,45,face.sans);
    }else if(/juice|^jus /i.test(t)){
      mark(42,'#e38919');
      g.fillStyle=ink;
      for(let j=0;j<8;j++){
        g.save();g.translate(42,44);g.rotate(j*Math.PI/4);g.fillRect(0,-21,1.8,20);g.restore();
      }
      word(t,215,44,266,52,face.script);
    }else if(/pizz|forno|napoli|trattoria/i.test(t)){
      for(const [x,c] of [[15,'#2c633f'],[338,'#ae3026']]){
        g.fillStyle=c;g.fillRect(x,37,31,5);g.fillRect(x+4,48,23,3);
      }
      word(t,192,44,263,58,face.script);
    }else if(/coffee|espresso|caff[eè]|tea/i.test(t)){
      const light=i%2===0;
      word(light?t.toUpperCase():t,192,44,304,light?42:55,light?face.sans:face.script);
      if(light){
        g.fillStyle=ink;
        for(const x of [19,365]){g.save();g.translate(x,44);g.rotate(Math.PI/4);g.fillRect(-6,-6,12,12);g.restore()}
      }
    }else if(shop.kind==='eat'&&i%3===0){
      g.strokeStyle=ink;g.lineWidth=1.5;g.strokeRect(7,7,370,74);
      word(t.toUpperCase(),192,45,286,42,face.serif);
    }else{
      const strong=i%4===0&&d.type==='serif';
      word(strong?t.toUpperCase():t,192,44,t.length<7?275:321,52,strong?face.bold:face[d.type]);
    }
  }else{
    const sh=d.sub?32:d.type==='script'?50:43;
    word(d.text,192,d.sub?33:45,334,sh);
    if(d.sub)word(d.sub,192,66,Math.min(317,20*d.sub.length),15,face.sans);
  }
  g.restore();
}
