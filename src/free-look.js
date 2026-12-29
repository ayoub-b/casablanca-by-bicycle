// The offset lives in the rider's frame. Only presets are animated. Direct
// manipulation cancels the transition, even across the -π / +π seam.
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const pitch = y => Math.max(-1.06, Math.min(1.38, y));
export function rotate(g, right, up) {
  g.glance=null;
  g.yaw = wrap(g.yaw + right);
  g.up = pitch(g.up + up);
  g.free = true;
  g.hold = 0;
  g.arrival = false;
  g.target = null;
}
export function preset(g, name, instant) {
  g.glance=null;
  let yaw = g.yaw, up = g.up;
  if (name === 'rear' && (g.target?.rear || (!g.target && Math.abs(yaw) > 3))) name = 'center';
  switch (name) {
    case 'center': yaw = up = 0; break;
    case 'left': yaw = -Math.PI / 2; break;
    case 'right': yaw = Math.PI / 2; break;
    case 'rear': yaw = Math.PI; up = 0; break;
    case 'up': up = pitch(up + .34); break;
    case 'down': up = pitch(up - .34); break;
  }
  g.free = name !== 'center';
  g.hold = 0;
  g.arrival = false;
  g.tap = null;
  if (instant) Object.assign(g, { yaw, up, target:null });
  else g.target = { yaw, up, rear:name === 'rear' };
}
export function updateLook(g, dt, speed) {
  const end = g.target;
  if (end) {
    const delta = wrap(end.yaw - g.yaw), dy = end.up - g.up;
    const k = 1 - Math.exp(-dt * 13);
    if (Math.abs(delta) + Math.abs(dy) < .003) Object.assign(g, { yaw:end.yaw, up:end.up, target:null });
    else { g.yaw = wrap(g.yaw + delta * k); g.up += dy * k; }
  } else if (g.id === null && !g.free) {
    if (g.hold > 0) g.hold -= dt * (Math.abs(speed) > 1 ? 1 : .25);
    else { const k = Math.exp(-dt * 3); g.yaw *= k; g.up *= k; }
  }
}

export function dragView(canvas, g, enabled, center) {
  canvas.addEventListener('pointerdown', e => {
    if (g.id !== null || e.button !== 0 || !enabled(e.pointerType)) return;
    Object.assign(g, { id:e.pointerId, x:e.clientX, y:e.clientY, far:false, since:e.timeStamp });
    g.glance=null;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (e.pointerId !== g.id) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.far && Math.hypot(dx, dy) < (e.pointerType === 'touch' ? 7 : 2)) return;
    g.far = true;
    g.x = e.clientX; g.y = e.clientY;
    rotate(g, -dx * 4 / Math.min(innerWidth, 1100), dy * 2.45 / Math.min(innerHeight, 850));
  });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(type, e => {
    if (e.pointerId !== g.id) return;
    g.id = null;
    const tap = g.tap;
    g.tap = null;
    if (type !== 'pointerup' || g.far || e.timeStamp - g.since > 300) return;
    if (tap && e.timeStamp - tap.t < 350 && Math.hypot(g.x - tap.x, g.y - tap.y) < 26) center();
    else g.tap = { t:e.timeStamp, x:g.x, y:g.y };
  });
}

// Only share the virtual position and angles. No progress, device location
// or personal settings are sent. Plain coordinates remain valid map links.
export function viewFragment(lat,lon,bearing,g,cam='third') {
  return '#@'+lat.toFixed(7)+','+lon.toFixed(7)+'/'+[wrap(bearing),wrap(g.yaw),pitch(g.up)].map(n=>n.toFixed(4)).join(',')+'/'+(cam==='first'?1:3);
}
export function attachView(point,hash,city) {
  if (!point || point.off) return;
  const m=hash.match(/^#@-?\d+\.\d+,-?\d+\.\d+\/(-?\d\.\d{4}),(-?\d\.\d{4}),(-?\d\.\d{4})(?:\/([13]))?$/);
  if (!m) return;
  const {x,z}=point;
  if (city.roof(x,z) || city.inSea(x,z) || city.clearance(x,z,2)<.55) return;
  point.arrival={x,z,yaw:wrap(+m[1])};
  point.lookYaw=wrap(+m[2]);
  point.lookUp=pitch(+m[3]);
  if(m[4])point.camera=m[4]==='1'?'first':'third';
}

// A deliberate glance, never a steering command. While moving the view
// tracks the same facade briefly. Pausing freezes it for a precise photo.
export function glance(g,sight){
  g.glance={sight,elapsed:0};
  g.free=true;g.arrival=false;g.target=null;g.tap=null;g.hold=0;
}
export function followGlance(g,b,yaw,first,dt,calm){
  const shot=g.glance;
  if(!shot)return;
  const p=shot.sight,x=p.x-b.x,z=p.z-b.z,d=Math.hypot(x,z);
  const a=wrap(Math.atan2(x,-z)-yaw-(first?b.steer*.5:0));
  const moving=Math.abs(b.v)>.7;
  if(moving)shot.elapsed+=dt;
  if(d<3||shot.elapsed>2.25||(moving&&Math.abs(a)>2.25)){
    preset(g,'center',calm);return;
  }
  const up=Math.min(.91,(first?.178:.14)+Math.atan2(p.height-1.6,d));
  const f=calm?1:1-Math.exp(-dt*13);
  g.yaw=wrap(g.yaw+wrap(a-g.yaw)*f);
  g.up+=(up-g.up)*f;
}
