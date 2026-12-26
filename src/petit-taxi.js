// Pick up a customer on the near pavement using a red cab already in
// traffic. The shop, pedestrian and cab all keep the same actor object.
import { nearRider, openGap } from './curbside.js';
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const roadside={};

function clear(city,x,z,X,Z,r) {
  const count=Math.ceil(Math.hypot(X-x,Z-z)/.35)||1;
  for(let i=0;i<=count;i++) {
    const a=x+(X-x)*i/count,b=z+(Z-z)*i/count;
    if(city.clearance(a,b,r)<r || city.railed(a,b,r+.8))return false;
  }
  return true;
}

export function cancelFare(c) {
  const f=c.fare;
  if(!f)return;
  f.q.fare=null;
  f.q.seeking=false;
  f.q.look=0;
  c.fare=null;
  c.dodge=0;
}

export function hail(life,c,bike) {
  if(c.fare || c.model!=='taxi' && c.model!=='uno' ||
     c.edge.rail || c.edge.w<5.7 || c.edge.w>12 || c.v<1.6 || c.ghost>0 ||
     c.edge.len-c.s<18 || c.X===undefined || c.impactBrake>0)return;
  const e=c.edge;
  // People coming from a shop get first chance. A small fraction of
  // through pedestrians also look for a ride. Never interrupt a delivery.
  const locals=life.people,customers=life.departures.length;
  for(let i=0;i<customers+(locals?.length||0);i++) {
    let q=i<customers?life.departures[i]:locals[i-customers];
    if(!q.seeking || q.off || q.order || q.wave || q.fare || q.points || q.wait>0 || q.hop ||
        life.city.walks.over[q.link] || Math.hypot(q.X-bike.x,q.Z-bike.z)>58)continue;
    const dx=c.dx,dz=c.dz,along=(q.X-c.X)*dx+(q.Z-c.Z)*dz;
    if(along<Math.max(11,c.v*1.95) || along>34)continue;
    const curb=e.path.project(q.X,q.Z);
    const s=c.dir===1?curb.s:e.len-curb.s;
    if(s<c.s+9 || s>e.len-7 || e.signals?.some(l=>l.dir===c.dir && Math.abs(l.s-s)<12))continue;
    e.path.at(curb.s,roadside);
    if((roadside.dx*dx+roadside.dz*dz)*c.dir<.985)continue;
    const side=(q.Z-curb.z)*dx-(q.X-curb.x)*dz;
    if(side<e.w*.5+.28 || side>e.w*.5+3.1)continue;
    const lane=e.w*.5-1.09;
    const X=curb.x-dz*lane+dx*.6,Z=curb.z+dx*lane+dz*.6;
    if(nearRider(bike,X,Z,3.8) ||
       !clear(life.city,X-dx*2.7,Z-dz*2.7,X+dx*1.4,Z+dz*1.4,1.04) ||
       !clear(life.city,q.X,q.Z,curb.x-dz*(lane+1.23),curb.z+dx*(lane+1.23),.34) ||
       life.cars.some(o=>o!==c && !o.off && Math.hypot(o.X-X,o.Z-Z)<o.half+2.55))continue;
    if(i>=customers) {
      if(customers>=28 || life.wet && q.umbrella)return;
      // The pooled walker can be reassigned off camera once the
      // passenger owns their appearance and pavement cursor.
      const passenger={...q,paid:true,behind:null};
      q.off=true;
      life.on.people--;
      life.departures.push(passenger);
      q=passenger;
    }
    c.fare=q.fare={q,c,stage:'hail',age:0,t:0,dx,dz,X,Z,lane,edge:e};
    return;
  }
}

// A cab can't accelerate over a lower speed demanded by a signal or a bike.
export function fareSpeed(life,c,bike,dt,want) {
  const f=c.fare;
  f.age+=dt;
  f.t+=dt;
  if(f.stage==='ride')return want;
  if(f.stage==='sit'){c.long=c.stuck=0;return 0;}
  if(f.stage==='gap') {
    if(f.t<1.4 || !openGap(life,c,bike))return 0;
    f.stage='ride';
    c.dodge=0;
    return want;
  }
  const gap=(f.X-c.X)*f.dx+(f.Z-c.Z)*f.dz;
  if(f.edge!==c.edge || f.age>21 || c.impactBrake>0 || gap<-.8 ||
    (f.stage==='hail' && (f.age>11 || nearRider(bike,f.X,f.Z,2.4)))) {
    cancelFare(c);
    return want;
  }
  c.long=c.stuck=0;
  c.dodge=f.lane-(c.edge.one?0:Math.min(c.edge.w*.22,3.2));
  if(f.stage!=='hail')return 0;
  if(gap<.46 && c.v<.43) {
    const handle=c.model==='uno'?1.1:1.;
    const x=c.X-f.dx*handle-f.dz*1.39,z=c.Z-f.dz*handle+f.dx*1.39;
    if(!clear(life.city,f.q.X,f.q.Z,x,z,.32) || Math.hypot(f.X-c.X,f.Z-c.Z)>.73) {
      cancelFare(c);
      return want;
    }
    Object.assign(f,{stage:'approach',t:0,x,z});
    c.v=c.mx=c.mz=0;
    return 0;
  }
  return Math.min(want,Math.max(0,gap)*1.44,Math.sqrt(Math.max(0,gap)*6.4));
}

// A passing bicycle or scooter can reach the hinge during the swing.
export function doorClear(life,c,p) {
  const x=c.X-c.dz*1.36-c.dx*.62,z=c.Z+c.dx*1.36-c.dz*.62;
  const crosses=(X,Z,vx,vz,r)=>{
    const a=X-x,b=Z-z;
    const t=Math.max(0,Math.min(1.32,-(a*vx+b*vz)/(vx*vx+vz*vz||1)));
    return (a+vx*t)**2+(b+vz*t)**2<r*r;
  };
  if(nearRider(p,x,z,1.27) || crosses(p.x,p.z,p.v*Math.sin(p.yaw),-p.v*Math.cos(p.yaw),
      p.vehicle==='carrossa'?3.2:1.55))return false;
  return !life.mopeds.some(m=>!m.off && crosses(m.X,m.Z,m.dx*m.v,m.dz*m.v,1.49));
}

// One hinge and angle for the visible door and its swept contact box.
// The short-lived box belongs to the fare, even when the cab is offscreen.
export function cabPanel(c,car) {
  const f=c.fare;
  if(!(f.open>.006)){f.panel=null;return;}
  const hinge=car.cab[0]+(car.cab[1]-car.cab[0])*car.pil[0];
  const half=(car.pil[1]-car.pil[0])*(car.cab[1]-car.cab[0])*.5;
  const cx=Math.cos(c.yaw),sz=Math.sin(c.yaw),side=car.W*.5-.04;
  const hx=c.X+cx*side-sz*hinge,hz=c.Z+sz*side+cx*hinge;
  const yaw=c.yaw-1.15*f.open;
  const X=hx-Math.sin(yaw)*half,Z=hz+Math.cos(yaw)*half;
  const a=f.panel ||= {};
  a.prevX=a.X??X;a.prevZ=a.Z??Z;a.prevYaw=a.yaw??yaw;
  a.X=X;a.Z=Z;a.hx=hx;a.hz=hz;a.yaw=yaw;a.half=half;
}

// One brief wave, look at the driver, approach the rear seat only at rest.
// Hold on the pavement for a filtering scooter or an arriving rider.
export function board(life,q,bike,eye,dt) {
  const f=q.fare,c=f.c;
  if(c.off || c.fare!==f){ cancelFare(c);q.fare=null;return; }
  let pose=3;
  const look=Math.atan2(c.X-q.X,q.Z-c.Z);
  q.yaw+=wrap(look-q.yaw)*Math.min(1,dt*6);
  if(f.stage==='hail') {
    const u=f.t;
    pose=3-(1.4+.33*Math.sin(u*11))*ease(u/.38)*(1-ease((u-1.2)/.54));
  } else if(f.stage==='approach') {
    const x=f.x-q.X,z=f.z-q.Z,d=Math.hypot(x,z);
    if(d<.04) {
      if(doorClear(life,c,bike)){f.stage='sit';f.t=0;}
    }
    else {
      const step=Math.min(d,dt*q.pace),X=q.X+x*step/d,Z=q.Z+z*step/d;
      if(!nearRider(bike,X,Z,1.25) && !life.mopeds.some(m=>!m.off &&
          Math.hypot(X-m.X,Z-m.Z)<1.55)) {
        q.X=X;q.Z=Z;q.ph+=step/life.stride(q);
        pose=-1;
      }
    }
  }
  if(f.stage==='sit' || f.stage==='gap' || f.stage==='ride') {
    const dx=Math.sin(c.yaw),dz=-Math.cos(c.yaw);
    // Stand back at the handle while the door clears the sill. Fold
    // into the seat, then let the door land on the latch behind us.
    const t=f.stage==='sit'?ease((f.t-.62)/1.14):1;
    const small=c.model==='uno';
    const handle=small?1.1:1.;
    const side=1.39-1.04*t,back=handle+((small?.78:.66)-handle)*ease((t-.05)/.67);
    f.open=f.stage==='sit'?ease(f.t/.62)*(1-ease((f.t-1.83)/.58)):0;
    q.X=c.X-dx*back-dz*side;q.Z=c.Z-dz*back+dx*side;
    q.yaw+=wrap(c.yaw-q.yaw)*t;
    // Keep the purchase on the wrist until the shopper bends, then
    // ease it towards the knees as they settle on the rear bench.
    f.lap=ease((t-.24)/.76);
    q.passenger=t>.15;
    pose=t===0 ? 3.12+1.23*Math.sin(f.t*Math.PI/.62) : 3+3*ease(t*1.62);
    if(f.stage==='sit' && f.t>=2.31) {
      f.stage='gap';f.t=0;
      life.door={x:q.X,z:q.Z,at:life.time.value,small:c.model==='uno'};
    }
    // Travel with the moving vehicle after the door closes.
    life.show(q,eye,q.yaw,pose,.095*t-.093*Math.sin(Math.PI*t));
    return;
  }
  life.show(q,eye,q.yaw,pose);
}
