// The return attendant starts at the end of the forecourt, lines the
// basket up with the nested row and walks it under the shelter. Distances
// are measured at the feet. The wheels follow a wider arc around the bend.
const R=1.41, straight=5.64, bend=straight+R*Math.PI/2, end=bend+.59;
export function trolleyPose(d) {
  const turn=Math.min(Math.PI*.5,Math.max(0,d-straight)/R);
  const x=-1888.55-Math.min(d,straight)-R*Math.sin(turn);
  const z=5691.61-R*(1-Math.cos(turn))-Math.max(0,d-bend);
  const yaw=turn-Math.PI/2;
  return {x,z,yaw,cx:x+.818*Math.sin(yaw),cz:z-.818*Math.cos(yaw)};
}
export function attend(q,rider,dt,hour) {
  const cart=q.trolley;
  const near=Math.hypot(rider.x+1892,rider.z-5691);
  q.here=hour>=8 && hour<22.5;
  if(near>60 || !q.here){
    q.travel=0;q.speed=0;q.linger=0;
    cart.visible=false;
    if(!q.here)return;
  }
  let p=trolleyPose(q.travel);
  const remaining=end-q.travel;
  const fx=Math.sin(p.yaw),fz=-Math.cos(p.yaw);
  const dx=rider.x-p.cx,dz=rider.z-p.cz;
  const along=dx*fx+dz*fz;
  const blocked=along>-.98 && along<2.6 && Math.abs(dx*fz-dz*fx)<1.17;
  const speed=blocked || near>34?0:Math.min(1.09,Math.sqrt(2.56*remaining),q.travel>straight-.42?.84:1.09);
  q.speed+=Math.max(-3.4*dt,Math.min(1.55*dt,speed-q.speed));
  const dist=Math.min(remaining,q.speed*dt);
  q.travel+=dist;
  p=trolleyPose(q.travel);
  q.x=p.x;q.z=p.z;q.X=q.x;q.Z=q.z;
  if(q.travel>=end)q.linger+=dt;
  q.yaw=p.yaw+.84*Math.max(0,Math.min(1,(q.linger-1.6)*1.24));
  q.walking=dist>.01*dt;
  q.wait=blocked?(q.wait||0)+dt:0;
  cart.visible=near<60;
  cart.position.set(p.cx,0,p.cz);
  cart.rotation.y=-p.yaw;
  return dist;
}
