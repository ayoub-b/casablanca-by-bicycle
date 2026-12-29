// Approaches on opposite sides share a phase. Leave an all-red interval for clearance.
export const HALF = 16, GREEN = 12, AMBER = 3;
export function light(time, cross) {
  const phase = (time + (cross ? HALF : 0)) % (2 * HALF);
  return phase < GREEN ? 1 : phase < GREEN + AMBER ? 2 : 3;
}

// Test the front bumper against the lane stop line. A vehicle committed on amber
// keeps going if braking would require more than 4 m/s² dry or 3 m/s² wet.
export function signalSpeed(car, time, free, wet = false) {
  const lines = car.edge.signals;
  if (!lines) return free;
  for (const line of lines) {
    if (car.dir !== line.dir) continue;
    const d = line.s - car.s - car.half;
    if (d < -.1 || d > 45) continue;
    const state = light(time, line.cross);
    if (state === 1 || (state === 2 && d < car.v * car.v / (wet ? 6 : 8) + .5)) continue;
    const gap = Math.max(0, d - (wet ? 1.4 : .8));
    free = Math.min(free, Math.sqrt((wet ? 5 : 7) * gap), gap * 1.6);
  }
  return free;
}

// A straight road may contain dozens of short map edges. Only brake for a
// change in heading, allowing room to shed speed before the front axle turns.
export function bendSpeed(distance, cosine, free, wet, bus) {
  if (cosine > .94) return free;
  const corner = (bus ? 3.2 : 4.1) + 4.9 * Math.max(0, cosine);
  const approach = Math.max(0, distance - (bus ? 5 : 2));
  return Math.min(free, Math.sqrt((wet ? .77 : 1) * (corner ** 2 + 5.2 * approach)));
}

// Compare trajectories in metres and seconds. Drivers on a smaller street
// give way at an uncontrolled crossing. A car already entering clears first.
export function crossingSpeed(c, other, free, wet) {
  const det = c.dx*other.dz-c.dz*other.dx;
  if (Math.abs(det)<.55 || other.v<1) return free;
  const x = other.X-c.X, z = other.Z-c.Z;
  const a = (x*other.dz-z*other.dx)/det;
  const b = (x*c.dz-z*c.dx)/det;
  const gap = a-c.half-2.2;
  if (gap<-.75 || gap>32 || b < -other.half-1 || b>35) return free;
  if (controlled(c,a) || controlled(other,b)) return free;
  const t = b/other.v;
  if (t>3.1 || t-(other.half+1)/other.v > (a+c.half+2)/Math.max(2,c.v)) return free;
  if (t+(other.half+2)/other.v+.7 < gap/Math.max(4,c.v)) return free;
  if (b>other.half+2 && (c.edge.kind < other.edge.kind ||
      c.edge.kind===other.edge.kind && (a<b-1 || Math.abs(a-b)<=1 && c.id<other.id))) return free;
  return Math.min(free,Math.sqrt(Math.max(0,gap)*(wet?5:7)),Math.max(0,gap*1.25));
}

// Queue releases propagate backwards as drivers notice the car ahead moving.
export function pullAway(c, want, dt) {
  if (c.v < .2 && want < .2) c.reaction = .17+.028*c.id+(c.model==='bus'?.26:0);
  else if (c.reaction>0) { c.reaction = Math.max(0,c.reaction-dt); return 0; }
  return want;
}

// The stop line is a few metres upstream of the crossing, on this approach.
function controlled(c, distance) {
  return c.edge.signals?.some(line => line.dir===c.dir &&
    line.s >= c.s+distance-14 && line.s <= c.s+distance+2);
}

// A rider with a foot down can pivot a whole wheelbase into the lane.
// Allow the turn even as the rider changes heading. If there is no room
// to move away, slow before the bumper reaches the rider.
export function passSpeed(c,p,want) {
  if(c.X===undefined || p.vehicle!=='bicycle')return want;
  if(Math.abs(p.v)>=1.65)return enteringSplit(c,p,want);
  const x=p.x-c.X,z=p.z-c.Z,f=x*c.dx+z*c.dz,s=z*c.dx-x*c.dz;
  const width=c.model==='bus'?1.25:.9;
  const clearance=width+1.23;
  if(f<=-c.half-1 || f>=26 || Math.abs(s)>=clearance)return want;
  const lane=c.edge.one?0:Math.min(c.edge.w*.22,3.2);
  const most=Math.max(0,c.edge.w*.5-width);
  c.dodge=Math.max(-most-lane,Math.min(most-lane,(c.dg||0)+s-(s>=0?clearance:-clearance)));
  // Once the bumper has passed, holding the driver here can pin both
  // vehicles in a queue. The normal side and collision checks still run.
  return f>c.half && Math.abs(s)<width+1.08?Math.min(want,Math.max(0,(f-c.half-1.6)*1.1)):want;
}

// On a new edge the nominal lane can move sideways by several metres.
// Hold the passing side until the rear clears the bicycle. Constrain the
// target on the road, before Life.step applies its normal movement limits.
const lanePoint={};
export function mergeOffset(c,p,offset) {
  if(c.X===undefined || p.vehicle!=='bicycle')return offset;
  const x=c.X-p.x,z=c.Z-p.z;
  if(Math.abs(x)>14 || Math.abs(z)>14)return offset;
  const e=c.edge,r=e.path.at(c.dir>0?c.s:e.len-c.s,lanePoint);
  const dx=r.dx*c.dir,dz=r.dz*c.dir;
  const alignment=dx*Math.sin(p.yaw)-dz*Math.cos(p.yaw);
  if(alignment<=.75)return offset;
  const front=x*dx+z*dz,side=z*dx-x*dz;
  if(Math.abs(front)>c.half+2.75 || Math.abs(side)<.95)return offset;
  const line=(r.z-p.z)*dx-(r.x-p.x)*dz;
  const margin=c.model==='bus'?2.25:2.05;
  const target=side>0?Math.max(offset,margin-line):Math.min(offset,-margin-line);
  if(target===offset)return offset;
  const allowed=Math.max(0,e.w*.5-(c.model==='bus'?1.25:.9));
  // Fade the correction as the road bends. A binary heading threshold
  // used to send the bumper back into a rider still alongside the bus.
  const k=Math.min(1,(alignment-.75)/.19);
  return offset+(Math.max(-allowed,Math.min(allowed,target))-offset)*k*k*(3-2*k);
}

// Perpendicular crossings can fall between the ordinary 150 ms samples.
// Use the continuous closest approach and leave room for both wheelbases.
export function scooterConflict(p,c) {
  if(c.X===undefined || p.vehicle!=='bicycle')return false;
  const x=p.x-c.X,z=p.z-c.Z,f=x*c.dx+z*c.dz;
  if(f<1.6 || f>24 || Math.abs(x)>26 || Math.abs(z)>26)return false;
  const fx=Math.sin(p.yaw),fz=-Math.cos(p.yaw);
  if(Math.abs(fx*c.dx+fz*c.dz)>.7)return false;
  const a=fx*p.v-c.dx*c.v,b=fz*p.v-c.dz*c.v;
  const t=Math.max(0,Math.min(1.9,-(x*a+z*b)/(a*a+b*b||1)));
  return (x+t*a)**2+(z+t*b)**2<2.65**2;
}

// Entering a divided carriageway can move the mapped lane sideways.
// Cancel a closing overtake if our intended side crosses the bicycle.
const splitPoint={};
function enteringSplit(c,p,want) {
  const turn=c.plan;
  if(!turn || turn.exit || turn.cosine<.94 || c.edge.one || !turn.edge.one ||
      c.edge.len-c.s>1.3*c.v || p.v<=0 || c.v<=p.v || want<=p.v)return want;
  const x=p.x-c.X,z=p.z-c.Z,f=x*c.dx+z*c.dz,side=z*c.dx-x*c.dz;
  if(f<c.half || f>c.half+2+(c.v-p.v)*1.8 || Math.abs(side)>3.6)return want;
  const fx=Math.sin(p.yaw),fz=-Math.cos(p.yaw);
  if(fx*c.dx+fz*c.dz<.93)return want;
  const q=turn.edge.path.at(turn.dir>0?0:turn.edge.len,splitPoint);
  const target=(q.z-p.z)*fx-(q.x-p.x)*fz+(c.dg||0);
  return side*target>0 || Math.abs(target)<1.9 ? p.v : want;
}
