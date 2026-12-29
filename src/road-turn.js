// Connect the incoming lane and the actual planned exit before reaching
// the node. The ordinary step still applies acceleration, speed limits,
// traffic lights and physical collision response.
const A={},B={},P={};
function nominal(c,e){
 return c.half<1.2?Math.max(1,e.w*(e.one?.32:.5)-1):e.one?0:Math.min(e.w*.22,3.2);
}
function at(t,k,p){
 const u=1-k;
 p.x=u*u*t.ax+2*u*k*t.cx+k*k*t.bx;
 p.z=u*u*t.az+2*u*k*t.cz+k*k*t.bz;
 const x=u*(t.cx-t.ax)+k*(t.bx-t.cx),z=u*(t.cz-t.az)+k*(t.bz-t.cz);
 const n=Math.hypot(x,z);
 p.dx=x/n;p.dz=z/n;
 return p;
}
function planTurn(city,c,off){
 const incoming=c.edge,plan=c.plan,out=plan.edge;
 const span=Math.min(6,incoming.len*.82,out.len*.82,incoming.len-c.s+Math.max(1,c.v*.25));
 if(span<3.5)return null;
 incoming.path.at(c.dir>0?incoming.len-span:span,A);
 out.path.at(plan.dir>0?span:out.len-span,B);
 const ux=A.dx*c.dir,uz=A.dz*c.dir,vx=B.dx*plan.dir,vz=B.dz*plan.dir;
 // The control point is the intersection of the two lane tangents.
 // Reject U-turns, short or parallel edges and backwards tangents.
 const det=ux*vz-uz*vx;
 if(Math.abs(det)<.55||ux*vx+uz*vz<-.5)return null;
 const next=nominal(c,out);
 const ax=A.x-uz*off,az=A.z+ux*off,bx=B.x-vz*next,bz=B.z+vx*next;
 const x=bx-ax,z=bz-az;
 const a=(x*vz-z*vx)/det,b=(z*ux-x*uz)/det;
 if(a<1.3||b<1.3||a>span*2||b>span*2)return null;
 const t={incoming,out,span,ax,az,bx,bz,cx:ax+a*ux,cz:az+a*uz,off,next,elapsed:0,x:c.X,z:c.Z};
 const radius=c.half<1.2?.55:1,reach=Math.max(0,c.half-radius);
 if(city?.clearance)for(let i=1;i<12;i++){
  const p=at(t,i/12,P);
  for(let n=-1;n<=1;n++){
   if(city.clearance(p.x+n*reach*p.dx,p.z+n*reach*p.dz,radius)<radius)return null;
  }
 }
 return t;
}
export function turnPoint(city,c,off,p,dt=.05){
 if(c.delivery||c.model==='bus')return false;
 if(c.X===undefined||c.fare){c.turn=c.checkedTurn=null;return false;}
 const e=c.edge;
 let t=c.turn;
 if(t && e!==t.incoming && (e!==t.out||c.s>=t.span))t=c.turn=null;
 if(!t && c.plan && !c.plan.exit && c.plan.edge!==e && c.plan.cosine<.84 && c.plan.cosine>-.5 && e.len-c.s<=10 && c.checkedTurn!==c.plan){
  c.checkedTurn=c.plan;
  t=c.turn=planTurn(city,c,off);
 }
 if(!t)return false;
 const a=e===t.incoming?c.s-e.len:c.s;
 if(Math.abs(a)>=t.span)return false;
 // Only count failed movement under power. Yielding and red lights
 // never expire. If a link is blocked, resume the ordinary step without
 // touching the vehicle position, velocity, priority or impact checks.
 if(c.v<=1.5 || (c.X-t.x)**2+(c.Z-t.z)**2>.09){
  t.elapsed=0;t.x=c.X;t.z=c.Z;
 }else if((t.elapsed+=dt)>2){
  c.turn=null;
  return false;
 }
 const k=.5*(1+a/t.span);
 at(t,k,p);
 // Blend driver corrections down at the seam, then ease back towards
 // the new lane as the turn opens up.
 const drift=off-(a<0?t.off:t.next);
 const d=drift*(2*k-1)**2;
 p.x-=p.dz*d;p.z+=p.dx*d;
 p.dx*=c.dir;p.dz*=c.dir;
 return true;
}

// A straight extrapolation overestimates travel through a tight inside turn.
// Reuse the driver's actual movement limits for a short forecast, once per
// steering decision. No collision, route choice or changes to the real car.
const slots=[],steps=10,dt=.15,stride=5,ghost={},arc={};
// The real driver sometimes changes lanes at the map seam without a
// validated arc. Simulate the same ordinary bounded step on the two
// actual edges, including orientation lag and road width differences.
// Never construct a curve through walls to extrapolate this movement.
const seam={};
function predict(c,b,life,data){
  const t=c.turn || seam;
  if (!c.turn) {
    t.incoming=c.edge;
    t.out=c.plan.edge;
    // Delivery scooters use their own filtering lane, held over a
    // change of edge. Follow that lane instead of a regular turn arc.
    t.off=c.delivery ? c.lane : nominal(c,t.incoming)+(c.dg||0);
    t.next=c.delivery ? c.lane : nominal(c,t.out)+(c.dg||0);
  }
  ghost.edge=c.edge;ghost.s=c.s;ghost.dir=c.dir;ghost.X=c.X;ghost.Z=c.Z;
  ghost.dx=c.dx;ghost.dz=c.dz;ghost.yaw=c.yaw;ghost.v=c.v;ghost.car=true;
  ghost.delivery=c.delivery;ghost.half=c.half;ghost.plan=null;ghost.turn=c.turn?Object.assign(arc,t):null;
  const outgoing=c.plan?.dir || c.dir;
  let index=0;
  for(let i=0;i<steps;i++){
    const off=ghost.edge===t.incoming?t.off:t.next;
    const x=ghost.X,z=ghost.Z,yaw=ghost.yaw;
    life.step(ghost,dt,c.v,off);
    if(c.delivery) {
      const a=Math.atan2(ghost.X-x,z-ghost.Z)-yaw;
      const correction=Math.atan2(Math.sin(a),Math.cos(a))*(1-Math.exp(-7*dt));
      ghost.yaw=yaw+Math.max(-1.7*dt,Math.min(1.7*dt,correction));
    }
    if(ghost.edge===t.incoming && ghost.s>=ghost.edge.len){
      ghost.edge=t.out;ghost.dir=outgoing;ghost.s=0;
    }
    data[index++]=ghost.X-b.x;data[index++]=ghost.Z-b.z;
    data[index++]=Math.sin(ghost.yaw);data[index++]=-Math.cos(ghost.yaw);
    data[index++]=c.half;
  }
  ghost.edge=ghost.turn=arc.incoming=arc.out=seam.incoming=seam.out=null;
}

// Only the assisted rider asks about nearby turning vehicles. Slots retain
// relative coordinates only and are overwritten at the next decision.
export function scanTurns(life,b){
  let count=0;
  for(let l=0;l<2;l++)for(const c of l?life.mopeds:life.cars){
    if(c.off||c.v<.25)continue;
    // Reject distant vehicles before consulting their junction plans.
    if((c.X-b.x)**2+(c.Z-b.z)**2>21**2)continue;
    if(!c.turn && (!c.plan || c.plan.exit || (c.plan.cosine>.94 && c.edge.one===c.plan.edge.one && Math.abs(c.edge.w-c.plan.edge.w)<1.5) ||
      c.delivery && (!Number.isFinite(c.lane) || c.drop) || c.edge.len-c.s > (c.delivery ? .9 : 1.5)*c.v))continue;
    const data=slots[count++]??=new Float32Array(steps*stride);
    predict(c,b,life,data);
  }
  return count;
}

export function turnAhead(count,yaw,v,limit=9){
  const fx=Math.sin(yaw),fz=-Math.cos(yaw);
  for(let i=0;i<count;i++){
    const data=slots[i];
    for(let j=0;j<steps;j++){
      const t=(j+1)*dt;
      if(t>=limit)break;
      const k=j*stride,x=data[k]-fx*v*t,z=data[k+1]-fz*v*t;
      const dx=data[k+2],dz=data[k+3],half=data[k+4];
      const along=x*dx+z*dz,side=z*dx-x*dz;
      const dot=Math.abs(fx*dx+fz*dz),cross=Math.abs(fx*dz-fz*dx);
      if(Math.abs(along)<half+.98*dot+.4*cross+.2 &&
         Math.abs(side)<(half<1?.4:half>3?1.25:.9)+.98*cross+.4*dot+.15){
        limit=t;break;
      }
    }
  }
  return limit;
}
