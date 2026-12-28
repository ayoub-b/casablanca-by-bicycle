// A few figures caught in profile, in the same focal plane as the furniture.
// The counter obscures the apron hem and the table obscures the seated lap.
// This is painted once into the existing tile, never in the animation loop.
const fabrics=['#733933','#485658','#704d32','#937a59','#393b44','#36584c','#50485f','#bd986d'];
const skin=['#a56742','#985a39','#b27d57','#7f492e','#ba8157'];
export function occupant(g,shop,x,y,side,pose,variant){
  const n=shop.point*7+variant*19;
  const seated=pose==='guest',staff=pose==='staff',scarf=!staff&&n%4===0;
  const width=Math.min(1.12,7.3/(shop.w-.56)),height=3.12/(shop.h-.84);
  // Fine detail disappears through the outer glazing. Keep the nose,
  // neck, hands and a single rim of light legible at pavement distance.
  const coat=staff&&n%3!==1?'#e1cfad':fabrics[n%8],face=skin[n%5];
  const hair=n%6===1?'#60594d':'#221b19';
  const shadow='#201713',light='#facf89';
  const path=(c,p)=>{g.fillStyle=c;g.fill(new Path2D(p))};
  const oval=(c,u,v,w,h)=>{g.fillStyle=c;g.beginPath();g.ellipse(u,v,w,h,0,0,6.284);g.fill()};
  const ramp=(a,b,c)=>{
    const l=g.createLinearGradient(-18,0,15,0);
    l.addColorStop(0,a);l.addColorStop(.58,b);l.addColorStop(1,c);return l;
  };
  g.save();
  g.translate(x,y);
  g.scale(side*width*(seated?1.07:.96),height*(seated?.91:1));
  g.globalAlpha=.96;
  if(seated){
    path('#232221','M-12 -4 Q8 -18 33 -3 L37 47 H28 L23 10 L-9 12 Z');
    oval('#181614',37,47,10,3);
  }
  path(ramp('#3f2519',face,'#c38b63'),'M-6 -62 L-5 -81 L6 -82 L8 -63 Z');
  path(ramp(shadow,coat,'#463327'),'M-14 3 Q-17 -12 -18 -37 Q-18 -61 -7 -68 L6 -67 Q17 -58 15 -35 L17 3 Z');
  if(staff){
    path('#302d2a','M-7 -67 L-3 -68 L8 -48 L15 -46 L17 3 L-7 3 L-6 -41 L4 -46 Z');
    path('#a28a62','M-3 -30 H14 V-29 H-3 Z');
  }
  path('#1b161538','M-16 -23 L-5 -13 L15 -8 L-8 -9 Z M-13 -13 L9 -4 L-11 -7 Z');
  g.save();g.translate(3,-83);g.rotate(staff?.21:seated&&n%3===0?.34:-.04);
  path(ramp('#3b251f',face,'#d39265'),'M-9 -6 Q-5 -17 7 -10 L9 -5 L8 -2 L12 3 L9 4 L8 10 Q7 13 0 11 L-7 6 Z');
  path(hair,'M-9 6 Q-15 -4 -9 -12 Q-3 -17 6 -13 L11 -10 L8 -6 L2 -7 L-2 -2 L-3 5 Z');
  oval('#43291c',6,-1,.9,.7);oval(face,-3,2,2,3);
  if(staff&&n%2===0){
    path(ramp('#393026',coat,'#967658'),'M-12 -5 Q-16 -18 -1 -18 Q10 -17 10 -9 L19 -8 L18 -6 L6 -7 Z');
  }else if(!staff&&n%5===3)oval(hair,-10,-10,5,6);
  if(scarf){
    path(ramp('#49352b',fabrics[(n+3)%8],'#b48e67'),'M8 -10 Q-7 -13 -3 3 L8 13 L14 24 L-19 31 L-12 5 Q-17 -16 0 -16 Q6 -16 8 -10');
  }else if(n%3===2){
    path('#352821','M-3 3 L2 7 L9 6 Q10 15 1 12 L-3 8 Z');
  }
  path('#ffdf9a7a','M-10 -10 Q-3 -17 5 -13 L-3 -13 Z');
  g.restore();
  // Near arm. One guest raises a tea glass, others take a note or converse.
  path(ramp('#241e1b',coat,'#63402d'),'M-13 -49 Q-9 -66 1 -52 L5 -24 L16 -14 L10 -6 L-9 -15 Z');
  if(seated&&n%3===1){
    path(face,'M4 -15 L13 -18 L22 -49 L26 -48 L26 -36 L17 -10 L12 -7 Z');
    path('#d7ba81','M16 -57 L26 -57 L25 -45 L17 -45 Z');
    path('#864523','M17 -55 H25 L24 -47 H18 Z');
    oval(face,24,-46,4,5);
  }else{
    path(face,'M10 -12 L15 -16 L31 -9 L37 -8 L41 -4 L29 -3 L14 -6 Z');
    path('#ebae708c','M15 -15 L32 -8 L27 -8 Z');
    if(staff)oval('#e6d3ad',36,-2,12,2);
  }
  path('#ffda9354','M-17 -44 L-16 -56 L-9 -63 L-14 -53 Z');
  g.restore();
}
