// Plan the landing in the rider's frame. The impulse is already resolved by
// impact.js. A scrape along a panel is different from losing the front wheel.
export const recovery=2.86;
export function ease(a,b,t){
  const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return u*u*(3-2*u);
}
const threshold={bicycle:7.25,motorbike:9.1,skateboard:5.5};

export function landing(b,e,side,fore) {
  const limit=threshold[b.vehicle];
  if(!limit || e.glancing || b.onFoot || e.v<limit)return null;
  let sign=Math.sign(Math.abs(side)>.23 ? side : b.lean||b.steer||b.supportFoot||1);
  // Look for a free verge. On a head-on stop either side is possible.
  // Never send the rider through the bumper after a broadside impact.
  const room=s=>{
    if(!b.city?.clearance)return 3;
    const c=Math.cos(b.yaw), k=Math.sin(b.yaw);
    for(let d=.42;d<2.8;d+=.22) {
      if(b.city.clearance(b.x+c*d*s,b.z+k*d*s,.48)<.35)return d;
    }
    return 3;
  };
  let space=room(sign);
  if(space<2.45 && Math.abs(side)<.35 && room(-sign)>space) {
    sign=-sign;
    space=room(sign);
  }
  const speed=Math.min(1,(e.v-limit)/6);
  const reach=Math.min(1.48+.38*speed+(b.wet?.17:0),Math.max(.66,space-.89));
  // In a narrow lane roll along the street, away from the contact.
  const angle=space<1.8?-sign*(fore>0?-1:1)*1.13:0;
  const height=b.vehicle==='motorbike'?.98:b.vehicle==='skateboard'?1.:1.07;
  const lift=.12+.48*speed;
  const flight=(lift+Math.sqrt(lift*lift+2*9.81*(height-.225)))/9.81;
  return {sign,reach,speed,angle,height,lift,flight,land:.065+flight,fore};
}

export function advanceFall(b,h,t) {
  const f=h.fall;
  const travel=Math.max(0,t-.065), u=Math.min(1,travel/f.flight);
  const strike=travel-f.flight;
  // The unweighted hips follow gravity until the shoulder and outer thigh
  // take the load. Short compression followed by a damped rebound.
  const drop=f.height+f.lift*travel-4.905*travel*travel;
  const rise=ease(1.05,1.63,t), stand=ease(1.57,2.14,t);
  const mount=ease(2.12,recovery,t);
  const skid=1-Math.exp(-Math.max(0,strike)*(b.wet?5:7));
  const compression=strike>0?-.049*Math.exp(-10*strike)*Math.sin(25*strike):0;
  f.y=(strike<0?drop:.225+compression)+.30*rise+.445*stand;
  f.x=f.sign*((.84*u+.16*skid)*f.reach-(f.reach-.99)*rise-.46*stand);
  f.z=.17-.26*f.fore*u+.12*rise-(.18-.26*f.fore)*stand;
  f.roll=-f.sign*(1.404*ease(.08,f.land+.045,t)-1.12*rise-.284*stand);
  f.rise=rise; f.stand=stand; f.mount=mount;
  f.weight=ease(.045,.235,t)*(1-mount);
  f.camera=ease(.045,.59,t)*(1-ease(2.18,recovery,t));
  const tipping=ease(.04,f.land+.04,t);
  const bounce=strike>0?.11*Math.exp(-7*strike)*Math.sin(21*strike):0;
  const liftBike=ease(1.69,2.38,t);
  const bank=b.vehicle==='skateboard'?.16:b.vehicle==='motorbike'?1.14:1.26;
  h.bank=f.sign*(bank*tipping-bounce)*(1-liftBike);
  h.stagger=tipping*(1-rise);
  h.brace=ease(0,.15,t)*(1-ease(.27,.75,t));
  h.sway=-h.side*h.brace;
  h.pitch=h.fore*h.brace;
  h.roll=-h.side*h.brace;
  h.nod=-.55*h.brace;
  h.recover=mount;
  b.supportFoot=f.sign;
}
