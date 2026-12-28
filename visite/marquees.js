import {southMarquee} from './south-shops.js';
import {localMarquee} from './local-shops.js';
import {iloliMarquee} from '../src/iloli-study.js';
import {amoudMarquee} from '../src/amoud-study.js';
import {hotelMarquee} from '../src/hotel-studies.js';
import {heritageMarquee} from '../src/heritage-studies.js';
import {cafeMarquee} from '../src/cafe-studies.js';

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
    g.save();g.font=font||face.sans;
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
  }else{
    const sh=d.sub?32:d.type==='script'?50:43;
    word(d.text,192,d.sub?33:45,334,sh);
    if(d.sub)word(d.sub,192,66,Math.min(317,20*d.sub.length),15,face.sans);
  }
  g.restore();
}
