import {TRAM_SET} from './tram-safety.js';
// Pick a walking-speed line when normal steering has been stopped for a
// few seconds. Only the assisted rider uses this. All motion still goes
// through the usual bicycle model, braking, contacts and impact response.
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// A single assisted rider. Reuse the search queue for each decision.
const N=37,mid=(N*N-1)/2;
const open=new Int16Array(N*N),prev=new Int16Array(N*N);
const directions=[1,1+N,1-N,N,-N,N-1,-N-1,-1];
function room(city,life,bike) {
  const close=[];
  // Leave the same side clearance around the wider motorbike and cart.
  const radius=bike.vehicle==='carrossa'?.91:bike.vehicle==='motorbike'?.62:bike.vehicle==='skateboard'?.44:.53;
  const extra=radius-.53;
  for(const list of [life.cars,life.mopeds])for(const c of list) {
    if(c.off || !(Math.hypot(c.X-bike.x,c.Z-bike.z)<12+c.v*1.6))continue;
    close.push({x:c.X,z:c.Z,dx:c.dx,dz:c.dz,v:c.v,h:c.half+.7,w:list===life.mopeds?.86:c.half>3?1.86:1.47});
  }
  for(const c of life.cars) {
    const door=c.fare?.panel;
    if(door)close.push({x:door.X,z:door.Z,dx:Math.sin(door.yaw),dz:-Math.cos(door.yaw),v:0,h:door.half+.53,w:.51});
  }
  for(const list of [life.people,life.departures])for(const p of list) {
    if(p.off || p.passenger || Math.hypot(p.X-bike.x,p.Z-bike.z)>11)continue;
    const speed=p.wait>0 || p.fare || p.order ? 0 : Math.hypot(p.stepVX||0,p.stepVZ||0);
    const dx=speed?p.stepVX/speed:1,dz=speed?p.stepVZ/speed:0;
    close.push({x:p.X,z:p.Z,dx,dz,v:Math.min(2.4,speed),h:.68,w:.68});
  }
  for(const t of life.trams) {
    const k=t.path.at(t.s);
    if(Math.hypot(k.x-bike.x,k.z-bike.z)>90)continue;
    for(const [offset] of TRAM_SET){
      const p=t.path.at(t.s+offset);
      close.push({...p,v:t.v,h:5.2,w:1.98});
    }
  }
  // Existing close contact may be cleared, never made deeper.
  for(const o of close) {
    o.h+=extra;o.w+=extra;
    o.d=separation(o,bike.x,bike.z,0);
  }
  return (x,z,t)=>{
    if(city.clearance(x,z,radius+.05)<radius)return false;
    for(const o of close) {
      const d=separation(o,x,z,t);
      if(d<0 && d<=o.d+.001)return false;
    }
    return true;
  };
}
function separation(o,x,z,t) {
  const a=x-o.x,b=z-o.z;
  return Math.max(Math.abs(a*o.dx+b*o.dz-o.v*t)-o.h,Math.abs(b*o.dx-a*o.dz)-o.w);
}

// Look beyond a stopped queue. A forward ray can only see the first
// scooter, so search both ways around the obstruction before committing.
export function gapHeading(city,life,bike,goal) {
  const clear=room(city,life,bike), stride=.56;
  const desired=Math.atan2(goal.x-bike.x,bike.z-goal.z);
  const ax=Math.sin(desired)*stride, az=-Math.cos(desired)*stride;
  const X=(x,z)=>bike.x+ax*x-az*z,Z=(x,z)=>bike.z+az*x+ax*z;
  let queued=1;
  open[0]=mid;
  prev.fill(0);
  const gx=Math.hypot(goal.x-bike.x,goal.z-bike.z)/stride;
  let best=mid,score=gx;
  prev[mid]=mid;
  for(let i=0;i<queued && score>.5;i++) {
    const n=open[i],x=n%N-18,z=Math.floor(n/N)-18;
    if(Math.abs(x)>=17 || Math.abs(z)>=17)continue;
    for(const k of directions) {
      const m=n+k;
      if(prev[m])continue;
      const a=m%N-18,b=Math.floor(m/N)-18;
      const d=Math.hypot(a,b),t=Math.min(d*.45,1.45);
      if(!clear(X(a,b),Z(a,b),t)){prev[m]=-1;continue;}
      if(!clear(X((a+x)/2,(b+z)/2),Z((a+x)/2,(b+z)/2),Math.min(1.45,Math.max(0,t-.16))))continue;
      prev[m]=n;
      open[queued++]=m;
      const cost=Math.hypot(a-gx,b);
      if(cost<score){score=cost;best=m;}
    }
  }
  // Take the longest safe chord of the first few metres. This lets
  // steering ease around a corner instead of snapping to grid directions.
  for(let m=best;m!==mid;m=prev[m]) {
    const a=m%N-18,b=Math.floor(m/N)-18;
    const reach=Math.hypot(a,b)*stride;
    if(reach>3.5)continue;
    if(reach<.94 && m===best)return null;
    let ok=true;
    const steps=Math.ceil(reach/.25);
    for(let i=1;i<=steps;i++)if(!clear(X(a*i/steps,b*i/steps),Z(a*i/steps,b*i/steps),Math.min(1.45,reach*i/(steps*1.25)))){ok=false;break;}
    if(ok)return desired+Math.atan2(b,a);
  }
  return null;
}
export function pushBike(state,city,life,bike,goal,dt) {
  if((state.next-=dt)<=0) {
    state.next=.33;
    state.angle=gapHeading(city,life,bike,goal);
    // A queue across a bend can make every safe step point away from
    // the original goal. Try a heading along the exit after five waits.
    // The usual search still checks the entire walking-speed manoeuvre.
    if(state.crossing && state.angle===null){
      state.waits=(state.waits||0)+1;
      if(state.waits>=5){
        const exit=state.route.at(state.s+16);
        state.angle=gapHeading(city,life,bike,exit);
      }
    }else state.waits=0;
  }
  const d=state.angle==null?0:wrap(state.angle-bike.yaw);
  // Foot planted, the rider can pivot at a stop before pushing off.
  if(Math.abs(bike.v)<.6 && !bike.impact)bike.yaw+=Math.min(1.65*dt,Math.max(-1.65*dt,d));
  const stop=state.angle==null || Math.abs(d)>.53;
  const go=stop ? (bike.v>.08?-.85:0) : bike.v<1.17?.55:bike.v>1.56?-.38:0;
  return {go,turn:Math.max(-1,Math.min(1,d*1.8))};
}

// Sample the entire approach, not only its endpoint. Retain the normal
// contact model and let pushBike find a walking-speed detour when blocked.
export function clearApproach(city,b,x,z){
  const n=Math.ceil(Math.hypot(x-b.x,z-b.z)/.55);
  const radius=b.vehicle==='carrossa'?1.02:b.vehicle==='motorbike'?.76:.68;
  for(let i=1;i<=n;i++){
    if(city.clearance(b.x+(x-b.x)*i/n,b.z+(z-b.z)*i/n,radius)<radius)return false;
  }
  return true;
}
