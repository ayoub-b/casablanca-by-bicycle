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
// After stowing the basket, step back into the aisle and check the
// handle locks one row at a time. Hands only reach out at a handle.
const checks=[3,1,0,2,1,3,0];
export function roundPoint(index){
  const lane=checks[Math.floor(index/3)%checks.length];
  const x=-1896+(lane-1.5)*.8;
  const z=5689.61+(lane===2?0:-.56+.1*Math.sin(lane+5687.4));
  return {x,z:index%3===1?z:5690.72};
}
function rounds(q,rider,dt){
  const i=q.task,atHandle=i%3===1;
  const goal=roundPoint(i);
  const x=goal.x-q.x,z=goal.z-q.z,d=Math.hypot(x,z);
  const target=d<.02?(atHandle?0:Math.PI*.56):Math.atan2(x,-z);
  const delta=Math.atan2(Math.sin(target-q.yaw),Math.cos(target-q.yaw));
  q.yaw+=Math.max(-dt*3.1,Math.min(dt*3.1,delta));
  const dx=rider.x-q.x,dz=rider.z-q.z;
  const blocked=dx*x+dz*z>0 && dx*dx+dz*dz<1.38;
  const speed=blocked || Math.abs(delta)>.42 ? 0 : Math.min(.98,Math.sqrt(4*d));
  q.speed+=Math.max(-dt*4,Math.min(dt*2,speed-q.speed));
  const step=Math.min(d,q.speed*dt);
  if(d>.00001){q.x+=x*step/d;q.z+=z*step/d}
  q.X=q.x;q.Z=q.z;
  q.walking=step>.01*dt;
  q.grip=false;q.release=1;
  if(d<.02 && Math.abs(delta)<.08) {
    q.speed=0;
    const wait=atHandle?3.4+(i%5)*.52:i%3===2?1.4+(i%4)*1.3:.24;
    q.inspect+=dt;
    if(atHandle){
      const blend=Math.max(0,Math.min(1,q.inspect*1.65,(wait-q.inspect)*1.5));
      q.grip=true;q.release=1-blend;
      if(q.inspect>=.66 && q.inspect-dt<.66)q.sound='lock';
    }
    if(q.inspect>=wait){q.inspect=0;q.task=(q.task+1)%(3*checks.length)}
  }
  return step;
}
export function attend(q,rider,dt,hour) {
  const cart=q.trolley;
  const near=Math.hypot(rider.x+1892,rider.z-5691);
  q.here=hour>=8 && hour<22.5;
  if(near>60 || !q.here){
    q.travel=0;q.speed=0;q.linger=0;q.task=0;q.inspect=0;q.sound=null;
    cart.visible=false;cart.brake=0;
    if(!q.here)return;
  }
  if(q.linger>1.3){q.linger+=dt;return rounds(q,rider,dt)}
  q.grip=true;
  let p=trolleyPose(q.travel);
  const remaining=end-q.travel;
  const fx=Math.sin(p.yaw),fz=-Math.cos(p.yaw);
  const dx=rider.x-p.cx,dz=rider.z-p.cz;
  const along=dx*fx+dz*fz;
  cart.brake=Math.max(0,(cart.brake||0)-dt);
  if(cart.brake>0)q.speed=0;
  const blocked=cart.brake>0 || (along>-.98 && along<2.6 && Math.abs(dx*fz-dz*fx)<1.17);
  const speed=blocked || near>34?0:Math.min(1.09,Math.sqrt(2.56*remaining),q.travel>straight-.42?.84:1.09);
  q.speed+=Math.max(-3.4*dt,Math.min(1.55*dt,speed-q.speed));
  const dist=Math.min(remaining,q.speed*dt);
  const before=q.travel;
  q.travel+=dist;
  if(Math.floor(before/.219)!==Math.floor(q.travel/.219))q.sound='wheel';
  p=trolleyPose(q.travel);
  q.x=p.x;q.z=p.z;q.X=q.x;q.Z=q.z;
  if(q.travel>=end){
    if(!q.linger){q.sound='dock';q.speed=0;q.task=0;q.inspect=0}
    q.linger+=dt;
  }
  q.release=Math.min(1,Math.max(0,(q.linger-.25)*1.8));
  q.yaw=p.yaw;
  q.walking=dist>.01*dt;
  q.wait=blocked?(q.wait||0)+dt:0;
  cart.visible=near<60;
  cart.position.set(p.cx,0,p.cz);
  cart.rotation.y=-p.yaw;
  return dist;
}

// A rounded rectangle in the basket's own frame. Rider motion already
// uses 25 cm substeps, including the probes of a carrossa. Resolve the
// normal only, so a glancing pass can slide along the frame.
export function touchTrolley(p,radius,cart){
  if(!cart?.visible)return 0;
  const dx=p.x-cart.position.x,dz=p.z-cart.position.z;
  if(dx*dx+dz*dz>(radius+.6)**2)return 0;
  const c=Math.cos(cart.rotation.y),s=-Math.sin(cart.rotation.y);
  const x=dx*c+dz*s,z=-dx*s+dz*c;
  let u=x-Math.max(-.244,Math.min(.244,x));
  let v=z-Math.max(-.39,Math.min(.39,z));
  const reach=radius+.045,d=Math.hypot(u,v);
  if(d>=reach)return 0;
  let overlap=reach-d;
  if(d>.00001){u/=d;v/=d}
  else{
    // A map jump onto a cart still has a well-defined shortest exit.
    const a=.244-Math.abs(x),b=.39-Math.abs(z);
    u=a<b?(x<0?-1:1):0;v=a<b?0:(z<0?-1:1);
    overlap+=Math.min(a,b);
  }
  const nx=u*c-v*s,nz=u*s+v*c;
  p.x+=nx*overlap;p.z+=nz*overlap;
  cart.brake=.52;
  return Math.abs(nx*Math.sin(p.yaw)-nz*Math.cos(p.yaw));
}
