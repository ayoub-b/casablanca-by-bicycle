// Brush lettering and cut-metal fasciae. Designed at 384 × 88, also used
// in smaller atlases. The venue name is supplied by the city data.
// These are original designs, not reproductions of brand marks.
const W=384,H=88,arabic=/[\u0600-\u06ff]/;
const fonts=[
  'bold 50px Georgia, serif',
  'italic bold 52px Georgia, serif',
  '600 44px Alexandria, sans-serif',
  '800 43px Alexandria, sans-serif',
  '54px Lalezar, sans-serif',
  '400 43px Alexandria, sans-serif'
];

// Gauthier, Racine, Bourgogne, Palmiers, Hôpitaux, Derb Ghallef,
// Belvédère, Liberté, Sidi Belyout, Beauséjour. Crafts overlap across
// districts, with a different predominance in each.
const districts=[
  [0,0,1,3,7], [1,1,0,4,6], [2,2,7,5,9], [3,3,0,9,1], [4,4,1,6,9],
  [5,5,4,2,7], [6,6,8,1,4], [7,7,6,0,2], [8,8,6,3,0], [9,9,2,3,5]
];
const typefaces=[
  [0,1,2], [5,0,2], [4,1,3], [1,0,2], [3,2,5],
  [3,4,2], [2,0,5], [4,2,1], [0,4,2], [4,1,3]
];

// A few individual compositions. Split the name already on file at the
// indicated word, so spelling and accents still follow corrections.
const layouts=[
  [/^La Cantine de Gauthier$/i,' de ',0,1],
  [/^Organic Kitchen$/i,' Kitchen',1,5],
  [/^Café Rossini$/i,' Rossini',2,1],
  [/^Bloom Chocolaterie$/i,' Chocolaterie',3,0],
  [/^Browse Coffee & Brunch$/i,' Coffee',4,3],
  [/^Boost Coffee Abdelmoumen$/i,' Abdelmoumen',5,4],
  [/^Amoud Belvédère$/i,' Belvédère',6,2],
  [/^Eden Club Cinema$/i,' Cinema',7,4],
  [/^Royal Mansour Casablanca Hotel$/i,' Casablanca',8,0],
  [/^Jean Mermoz\s*\(Café Avion\)$/i,'(',9,1]
];

// Only translate an explicitly named activity, never infer it from
// ambiguous map categories (a gallery can also be a residence).
const captions=[
  [/pharmacie/i,'صيدلية'],[/\b(?:coffee|caf[eé](?:$|\s)|caffè)/i,'مقهى'],
  [/\brestaurant/i,'مطعم'],[/\bh[oô]tels?\b/i,'فندق'],
  [/\b(?:cin[eé]|cin[eé]ma)\b/i,'سينما'],[/\bboulangerie/i,'مخبزة'],
  [/\bgalerie (?:d['’]art|art)/i,'معرض فني'],[/\bbibliothèque/i,'مكتبة']
];

function typeset(g,name,font,space){
  g.font=font;
  // Split bilingual names before trying a balanced break in long names.
  // Never separate letters of an Arabic word for tracking.
  const bi=name.match(/^(.+?)\s+[-–|]?\s*([\u0600-\u06ff].*)$/);
  if(bi&&!arabic.test(bi[1]))return bi.slice(1);
  if(g.measureText(name).width<space*1.7)return [name];
  let result=[name],best=Infinity;
  for(let i=0;i<name.length;i++)if(name[i]===' '){
    const l=name.slice(0,i),r=name.slice(i+1);
    const cost=Math.max(g.measureText(l).width,g.measureText(r).width);
    if(cost<best){best=cost;result=[l,r]}
  }
  return result;
}

function letter(g,text,x,y,w,h,face,ink,shadow,tracking){
  g.save();
  const rtl=arabic.test(text);
  g.font=rtl?'700 44px Alexandria, sans-serif':fonts[face];
  g.direction=rtl?'rtl':'ltr';
  if('letterSpacing' in g)g.letterSpacing=(rtl?0:tracking)+'px';
  const m=g.measureText(text),height=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
  const sy=Math.min(1.48,h/(height||45)),sx=Math.min(sy,w/(m.width+5));
  // Cap the difference between horizontal and vertical scale to keep
  // even block capitals legible on a long shop name.
  g.translate(x,y);
  g.scale(sx,Math.min(sy,Math.max(.63,sx*1.34)));
  const base=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5;
  if(shadow){
    g.fillStyle=shadow;g.fillText(text,1.3,base+2.6);
  }
  g.fillStyle=ink;g.fillText(text,0,base);
  g.restore();
}

// Small trade illustrations are engraved like the borders, without any
// initials, slogans or insignia. The cup and loaf use the same copperplate.
function engraving(g,x,y,kind,ink){
  g.save();g.translate(x,y);g.strokeStyle=ink;g.lineWidth=2.3;g.lineCap='round';
  g.beginPath();
  if(kind==='cafe'){
    g.moveTo(-14,-5);g.lineTo(10,-5);
    g.bezierCurveTo(10,15,-14,15,-14,-5);
    g.moveTo(10,-4);g.bezierCurveTo(21,-7,19,6,9,5);
    g.moveTo(-17,12);g.lineTo(15,12);
    for(let i=-1;i<=1;i++){
      const a=i*6;g.moveTo(a-1,-10);g.bezierCurveTo(a+4,-13,a-5,-16,a,-19);
    }
  }else if(kind==='bakery'){
    g.ellipse(0,0,18,8,-.52,0,Math.PI*2);
    for(let i=-1;i<=1;i++){
      g.moveTo(i*7-3,-6-i*4);g.lineTo(i*7+1,1-i*4);
    }
  }else if(kind==='eat'){
    for(let i=-1;i<=1;i++){g.moveTo(-8+4*i,-14);g.lineTo(-8+4*i,-4)}
    g.moveTo(-12,-4);g.quadraticCurveTo(-8,3,-4,-4);g.moveTo(-8,0);g.lineTo(-8,14);
    g.moveTo(9,14);g.lineTo(9,-14);g.quadraticCurveTo(3,-11,3,1);g.lineTo(9,1);
  }else{
    for(let i=0;i<2;i++){g.rect(-9,-9,18,18);g.rotate(Math.PI/4)}
    g.moveTo(4,0);g.arc(0,0,4,0,Math.PI*2);
  }
  g.stroke();g.restore();
}

export function drawMarquee(g,shop){
  const {name,kind,district,seed,base,trim}=shop;
  // Scramble consecutive address ids without touching the game's RNG.
  let n=Math.imul(seed,0x9e3779b9);
  const pick=count=>{
    n=Math.imul(n,1664525)+1013904223|0;
    return Math.floor((n>>>0)*count/4294967296);
  };
  const layout=layouts.find(([match])=>match.test(name));
  const style=layout?.[2]??districts[district][pick(5)];
  const face=layout?.[3]??typefaces[style][pick(3)];
  const flip=style===4||!layout&&pick(style===8?3:6)===0;
  const ink=flip?base:trim,paint=flip?trim:base;
  const antique=[0,2,6,7,8,9].includes(style);
  const relief=flip?'#fff5d88a':'#140e0acf';
  const accent=flip?'#56311163':'#fff4d550';
  const rule=(x,y,w,h,c=ink)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const box=(x,y,w,h,l=1.5,c=ink)=>{g.lineWidth=l;g.strokeStyle=c;g.strokeRect(x,y,w,h)};
  const reflect=f=>{
    g.save();f();g.translate(W,0);g.scale(-1,1);f();g.restore();
  };
  g.save();
  g.beginPath();g.rect(0,0,W,H);g.clip();
  g.globalAlpha=1;g.globalCompositeOperation='source-over';
  g.textAlign='center';g.textBaseline='alphabetic';
  g.lineJoin='round';
  rule(0,0,W,H,paint);
  let center=W/2,space=344,height=56,tracking=0;
  const caption=!layout&&!arabic.test(name)&&pick(4)!==0&&captions.find(([match])=>match.test(name))?.[1];
  const illustration=!layout&&!caption&&name.length<20&&pick(3)===0&&
    (kind==='cafe'&&/caf[eé]|coffee/i.test(name)||kind==='eat'&&/restaurant|snack|pizza|bistro|burger|sushi/i.test(name)
      ||kind==='bakery'&&/boulanger|brioche|pain/i.test(name));
  switch(style){
    case 0: // gilded mouldings, stepped returns
      box(6,7,372,74,2);
      reflect(()=>{
        rule(6,11,45,1.6);rule(6,75,45,1.6);
        for(const y of [12,76]){
          g.save();g.translate(13,y);g.rotate(Math.PI/4);rule(-4,-4,8,8);g.restore();
        }
      });
      tracking=1.1;space=328;height=53;break;
    case 1: // pale brass brushed horizontally, generous spacing
      for(let y=3;y<87;y+=3)rule(0,y,W,.7,'#fff6df11');
      rule(0,6,W,1.7,accent);rule(0,80,W,1.7,accent);
      tracking=3.1;height=45;break;
    case 2: // hand-painted waves on an enamel band
      for(const y of [7,77]){
        g.beginPath();g.moveTo(0,y);
        for(let x=0;x<W;x+=24)g.quadraticCurveTo(x+12,y+7,x+24,y);
        g.strokeStyle=ink;g.lineWidth=2.4;g.stroke();
      }
      height=51;break;
    case 3: // olive sprays on the ends
      reflect(()=>{
        g.strokeStyle=ink;g.lineWidth=1.6;g.beginPath();g.moveTo(27,65);g.quadraticCurveTo(13,49,22,25);g.stroke();
        for(let i=0;i<4;i++){
          g.fillStyle=ink;g.beginPath();g.ellipse(i%2?25:14,28+i*8,3,8.5,i%2?.83:-.69,0,Math.PI*2);g.fill();
        }
      });
      tracking=.8;space=296;break;
    case 4: // banded opal glass box
      rule(0,69,384,13);rule(0,66,384,1.4);
      height=48;
      break;
    case 5: // signwriter's slanted edge stripes
      reflect(()=>{
        for(let i=0;i<3;i++){
          g.save();g.translate(8*i-6,0);g.transform(1,0,-.18,1,14,0);
          rule(0,0,5,88,i===0?accent:ink);g.restore();
        }
      });
      space=306;break;
    case 6: // Moderne fins across black glass
      reflect(()=>{
        for(let i=-2;i<=2;i++)rule(0,42+i*7,37-9*Math.abs(i),3.7);
      });
      rule(0,7,W,1.5,accent);rule(0,79,W,1.5,accent);
      tracking=2;space=295;break;
    case 7: // bulb-edged cinema valance
      for(let x=6;x<384;x+=12)for(const y of [8,80]){
        g.fillStyle=ink;g.beginPath();g.arc(x,y,1.85,0,Math.PI*2);g.fill();
      }
      height=52;break;
    case 8: // eight-pointed tilework
      box(5,6,374,76,1.7,accent);
      reflect(()=>engraving(g,27,44,'tile',ink));space=288;tracking=1;break;
    case 9: // painted canvas with a double woven selvedge
      for(const y of [7,74]){
        rule(0,y,W,1.4);rule(0,y+6,W,1.4);
        for(let x=0;x<W;x+=18)rule(x,y,9,7);
      }
      height=47;break;
  }
  if(caption&&name.length<=23){
    const w=caption.length>5?90:74,mid=style===4?36:44;
    letter(g,caption,center+space/2-w/2,mid,w-3,33,3,ink,relief,0);
    rule(center+space/2-w-9,mid-17,1.8,34,accent);
    center-=w/2+10;space-=w+20;
  }else if(illustration&&![3,6,8].includes(style)){
    const left=center-space/2;
    engraving(g,left+22,style===4?36:44,kind,ink);
    rule(left+48,style===4?16:24,1.5,40,accent);
    center+=32;space-=64;
  }
  const title=([0,2,5].includes(face)&&name.length<24)?name.toUpperCase():name;
  const y=style===4?36:44;
  if(layout){
    const at=name.toLowerCase().indexOf(layout[1].toLowerCase());
    const lead=name.slice(0,at).trim(),end=name.slice(at).trim();
    if(style===2){
      letter(g,lead,61,y,78,26,0,ink,relief,1);
      rule(115,24,1.5,40,ink);
      letter(g,end,245,y,212,49,face,ink,relief,1.7);
    }else{
      const capitals=[1,3,6,7,8].includes(style);
      letter(g,capitals?lead.toUpperCase():lead,center,y-11,space,height*.61,face,ink,relief,tracking+.55);
      const sub=[0,5,9].includes(style)?end:end.toUpperCase();
      letter(g,sub,center,y+height*.337,space*.8,height*.32,2,ink,relief,2.4);
      if([0,5,6,7,8].includes(style)){
        reflect(()=>rule(center-space*.5,y+height*.34,space*.1,1.5,ink));
      }
    }
  }else{
    const lines=typeset(g,title,fonts[face],space);
    const dy=lines.length===2?(height+6)/4:0;
    lines.forEach((s,i)=>letter(g,s,center,y+(i?dy:-dy),space,
      lines.length===2?height*.46:height,face,ink,relief,tracking));
  }
  // Raised rim, rain streaks at fasteners and fine chips near the ends.
  const sheen=g.createLinearGradient(0,0,0,H);
  for(const [t,col] of [[0,'#00000066'],[.065,'#fffbe61e'],[.42,'#fff5dd06'],[.87,'#0e060619'],[1,'#0d030754']])sheen.addColorStop(t,col);
  rule(0,0,W,H,sheen);
  if(antique){
    for(let j=0;j<90;j++)rule(pick(W),pick(2)?pick(15):H-1-pick(15),1+pick(4),.6+pick(2),'#f8e6bf2a');
    for(const x of [9,375])for(const y of [15,72]){
      rule(x-1,y,2,6+pick(8),'#29130a35');
      rule(x-2,y-2,4,4,'#210f0e90');rule(x-2,y-2,3,2,'#fffdeea0');
    }
  }
  g.restore();
}
