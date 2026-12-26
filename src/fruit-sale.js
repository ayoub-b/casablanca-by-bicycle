// The tray positions share the market's local frame. Both speakers are
// at the open end of a counter. Keep the centre of the passage clear.
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const mix=(a,b,t)=>a+(b-a)*t;
export function oranges(put,tray) {
  const {x,z,yaw}=tray,c=Math.cos(yaw),s=Math.sin(yaw);
  const local=(u,v)=>({x:x+c*u-s*v,z:z+s*u+c*v});
  const buyer=put({...local(-1.04,-1.34),yaw:yaw+Math.PI-.09,market:true,who:0});
  const seller=put({...local(-.94,-.32),yaw:yaw-.09,market:true,who:3});
  const sale={buyer,seller,yaw,scale:local(-.21,-.19),at:Infinity};
  buyer.sale=seller.sale=sale;
  buyer.pair=[buyer,seller];
  return sale;
}

// The last voiced line asks for two kilos. Pick up the bag only
// after the order, then leave it with the customer until out of view.
export function fruitPose(q,pose,T) {
  const sale=q.sale,t=T-sale.at;
  if(t<0)return pose;
  const reach=ease((t-.05)/.61),turn=ease((t-1.42)/.73);
  if(q===sale.seller){
    q.yaw=sale.yaw-.09+1.32*reach*(1-turn);
    return mix(pose,4.76,reach*(1-ease((t-2.86)/.77)));
  }
  q.yaw=sale.yaw+Math.PI-.09+.75*ease((t-3.1)/1.1);
  return mix(pose,4.71,ease((t-1.96)/.57)*(1-ease((t-2.91)/1.03)));
}

export function weigh(sale,T) {
  const t=T-sale.at;
  if(t<0 || sale.buyer.handTime!==T || sale.seller.handTime!==T)return;
  // A single bag, first on the metal pan, then at the seller's grip,
  // then descending with the buyer's wrist. Interpolate the shortest yaw.
  const a=sale.seller,b=sale.buyer;
  const up=ease((t-1.19)/.66), pass=ease((t-2.1)/.75);
  const angle=Math.atan2(Math.sin(b.yaw-a.yaw),Math.cos(b.yaw-a.yaw));
  return {
    x:mix(mix(sale.scale.x,a.handX,up),b.handX,pass),
    z:mix(mix(sale.scale.z,a.handZ,up),b.handZ,pass),
    y:mix(mix(1.502,a.handY,up),b.handY,pass)+.11*Math.sin(up*Math.PI)+.08*Math.sin(pass*Math.PI),
    yaw:a.yaw+angle*pass, size:mix(mix(1,a.size,up),b.size,pass)
  };
}
