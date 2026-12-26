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

// Older gathering places predate the enclosed market. Fit each group
// outside the walls, leaving space for three adults and their gestures.
// Test the actual streets and solids and keep the gate approach clear.
export function marketPavement(city) {
  const spots=city.walks.spots.slice();
  const a=13*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  for(let i=0;i<spots.length;i+=2){
    const dx=spots[i]-749,dz=spots[i+1]-19;
    if(Math.abs(dx)>70 || Math.abs(dz)>50)continue;
    const u=dx*c+dz*s,v=dz*c-dx*s;
    if(Math.abs(u)>60 || Math.abs(v)>31)continue;
    const face=v<0?-1:1;
    let found=false;
    for(const side of [face,-face]){
      for(let j=0;j<38;j++) {
        const along=u+(j%2?1:-1)*Math.ceil(j/2)*3.3;
        if(Math.abs(along)>56 || Math.abs(along)<10 || (side<0 && Math.abs(along+16)<6))continue;
        const x=749+c*along-s*side*32.65,z=19+s*along+c*side*32.65;
        if(city.clearance(x,z,1.4)<1.32 || !city.open(x,z,x,z,1,.25) || city.railed(x,z,2))continue;
        let free=true;
        for(let k=0;k<spots.length;k+=2)if(k!==i && (spots[k]-x)**2+(spots[k+1]-z)**2<8){free=false;break;}
        if(!free)continue;
        spots[i]=x;spots[i+1]=z;
        found=true;
        break;
      }
      if(found)break;
    }
  }
  return spots;
}

// Pass the same face, clothes, stride phase and bag to the ordinary
// pedestrian simulation. The first leg clears the queue at the gate.
export function leaveMarket(sale,life) {
  const q=sale.buyer,city=life.city;
  if(sale.walker || life.departures.length>=32)return;
  for(const [x,z] of [[738.4,-17.32],[737.64,-17.9],[742.8,-17.42]]){
    const exit=city.walks.pavement(x,z,-.974,-.225,city);
    if(!exit || !city.open(q.X,q.Z,x,z,.22,.2))continue;
    let clear=true;
    for(let i=0;i<=14;i++){
      const X=mix(q.X,x,i/14),Z=mix(q.Z,z,i/14);
      if(city.clearance(X,Z,.38)<.31 || city.roof(X,Z)){clear=false;break;}
    }
    if(!clear)continue;
    const {X,Z,who,face,build,size,color,f,yaw,ph}=q;
    sale.walker={...exit,X,Z,who,face,build,size,color,f,yaw,ph,points:[x,z,exit.X,exit.Z],leg:0,
      seeking:true,carry:true,pace:1.23,paid:true,keep:.16,wait:0,avoid:0};
    city.walks.aim(sale.walker);
    life.departures.push(sale.walker);
    q.here=false;
    return;
  }
}
