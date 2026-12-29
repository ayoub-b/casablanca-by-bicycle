// The paper map: the small one that turns with you, and the big one you can drag.
import { PHONE } from './device.js';
import { PLACES } from './words.js';
const COL = { sea: '#a9cfe0', green: '#c3d9a4', plaza: '#e6d8bd', pitch: '#b0d192', dirt: '#e2d8c4', parking: '#dcd8ce', pool: '#8fc8dc' };
export class Maps {
  constructor(city, bike) { this.city = city; this.work = this.build(bike); }
  /** Draws the map in slices of a few milliseconds, so that nothing stutters; finish(1e9) does it all at once. */
  finish(ms) { const t = performance.now(); while (this.work) { if (this.work.next().done) this.work = null; if (performance.now() - t > ms) break; } return !this.work; }
  *build(bike) {
    const city = this.city, add = (p, r) => { for (let i = 0; i < r.length; i += 2) i ? p.lineTo(r[i], r[i + 1]) : p.moveTo(r[0], r[1]); p.closePath(); };
    this.areas = []; for (const k of Object.keys(COL)) if (city.ground[k]) { const p = new Path2D(); for (const q of city.ground[k]) for (const r of q) add(p, r); this.areas.push([COL[k], p]); yield; }
    this.houses = []; for (let i = 0; i < city.buildings.length; i += 250) { const p = new Path2D(); for (const b of city.buildings.slice(i, i + 250)) for (const r of b.rings) add(p, r); this.houses.push(p); yield; }
    this.roads = []; for (const k of [6, 5, 4, 3, 2, 1, 0]) { const p = new Path2D(); let w = 0, n = 0; for (const e of city.edges) if (e.kind === k) { for (let i = 0; i < e.pts.length; i += 2) i ? p.lineTo(e.pts[i], e.pts[i + 1]) : p.moveTo(e.pts[0], e.pts[1]); w += e.w; n++; } this.roads.push([p, w / n]); yield; }
    this.tram = new Path2D(); for (const t of city.trams) for (let i = 0; i < t.pts.length; i += 2) i ? this.tram.lineTo(t.pts[i], t.pts[i + 1]) : this.tram.moveTo(t.pts[0], t.pts[1]);
    const [x0,z0,x1,z1]=city.bounds;
    this.s=Math.min(PHONE ? .45 : .8, Math.sqrt((PHONE ? 6.5e6 : 24e6) / ((x1-x0)*(z1-z0))));
    yield* this.region(bike?.x ?? 0,bike?.z ?? 0);
  }
  // Rasterise the same map on the same pixel grid. Only the portion
  // near the rider needs a backing store on phones. The full-screen
  // map still draws directly from the original vector paths.
  *region(x,z) {
    const [left,top,right,bottom]=this.city.bounds,s=this.s;
    const c=document.createElement('canvas'),side=PHONE ? 512 : Infinity;
    const width=Math.floor((right-left)*s),height=Math.floor((bottom-top)*s);
    c.width=Math.min(side,width);
    c.height=Math.min(side,height);
    const i=Math.max(0,Math.min(width-c.width,Math.round((x-left)*s-c.width/2)));
    const j=Math.max(0,Math.min(height-c.height,Math.round((z-top)*s-c.height/2)));
    const g=c.getContext('2d');
    g.setTransform(s,0,0,s,-left*s-i,-top*s-j);
    yield* this.steps(g,s);
    if(this.sheet)this.sheet.width=this.sheet.height=0;
    this.sheet=c;
    this.x0=left+i/s;
    this.z0=top+j/s;
    this.cx=x;
    this.cz=z;
  }
  follow(b) {
    const distance=()=>Math.max(Math.abs(this.cx-b.x),Math.abs(this.cz-b.z))*this.s;
    // Leave room for the corners of a rotated map. Prepare a replacement
    // in slices while riding. A jump across town needs the new area now.
    if(!this.next && distance()>108)this.next=this.region(b.x,b.z);
    const deadline=performance.now()+1;
    while(this.next){
      if(this.next.next().done){
        this.next=distance()>140 ? this.region(b.x,b.z) : null;
      }else if(distance()<140 && performance.now()>deadline)break;
    }
  }
  paint(g, s) { for (const _ of this.steps(g, s)); }
  *steps(g, s) { const [x0, z0, x1, z1] = this.city.bounds; g.fillStyle = '#f0ebdf'; g.fillRect(x0, z0, x1 - x0, z1 - z0); for (const [c, p] of this.areas) { g.fillStyle = c; g.fill(p, 'evenodd'); yield; } if (s > .2) for (const p of this.houses) { g.fillStyle = '#d9cfbb'; g.fill(p, 'evenodd'); yield; } g.lineCap = g.lineJoin = 'round'; for (let i = 0; i < 7; i++) { const [p, w] = this.roads[i]; if (s < .3 && i < 3) continue; g.strokeStyle = i < 2 ? '#e8dfcb' : '#fff'; g.lineWidth = Math.max(w, (i > 4 ? 2.4 : i > 3 ? 1.6 : .9) / s); g.stroke(p); yield; } g.strokeStyle = '#c4211d'; g.lineWidth = Math.max(2.4, 1.6 / s); g.stroke(this.tram); }
  route(g,r,s,b,radius) {
    if(!r)return;
    const pts=r.pts;
    g.beginPath();
    if(!b||pts.length<128){
      g.moveTo(pts[0],pts[1]);
      for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
    }else{
      // Keep every segment touching the rotated mini-map, even when both
      // ends lie outside it. A disjoint run must start a new subpath.
      const west=b.x-radius,east=b.x+radius,north=b.z-radius,south=b.z+radius;
      let drawing=false;
      for(let i=2;i<pts.length;i+=2){
        const x=pts[i-2],z=pts[i-1],u=pts[i],v=pts[i+1];
        if((x<west&&u<west)||(x>east&&u>east)||(z<north&&v<north)||(z>south&&v>south)){
          drawing=false;continue;
        }
        if(!drawing)g.moveTo(x,z);
        g.lineTo(u,v);drawing=true;
      }
    }
    g.strokeStyle='#1b62b8';g.lineWidth=5/s;g.stroke();
  }
  localSheet(g,b,radius){
    // Use integral source pixels and the same world transform as the
    // full paper map. Leave a guard band for bilinear filtering.
    const {sheet,s,x0,z0}=this;
    const u=(b.x-x0)*s,v=(b.z-z0)*s,r=radius*s+3;
    const x=Math.max(0,Math.floor(u-r)),z=Math.max(0,Math.floor(v-r));
    const w=Math.min(sheet.width,Math.ceil(u+r))-x,h=Math.min(sheet.height,Math.ceil(v+r))-z;
    if(w>0&&h>0)g.drawImage(sheet,x,z,w,h,x0+x/s,z0+z/s,w/s,h/s);
  }
  arrow(g, x, z, yaw, s) { g.save(); g.translate(x, z); g.rotate(yaw); g.scale(1 / s, 1 / s); g.beginPath(); g.moveTo(0, -12); g.lineTo(9, 10); g.lineTo(0, 5); g.lineTo(-9, 10); g.closePath(); g.fillStyle = '#c4211d'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke(); g.fill(); g.restore(); }
  size(c) { const d = Math.min(2, devicePixelRatio || 1), w = c.clientWidth * d | 0, h = c.clientHeight * d | 0; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return d; }
  mini(c, b, route, target, reached, cat, ghost, gaze, half, sight) {
    if (!this.sheet) return;
    if(PHONE)this.follow(b);
    const d = this.size(c), g = c.getContext('2d'), s = .52 * d * c.clientWidth / 148; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#e9e4d8'; g.fillRect(0, 0, c.width, c.height); g.translate(c.width / 2, c.height * .62); g.rotate(-b.yaw); g.scale(s, s); g.translate(-b.x, -b.z);
    if(!(s>0))return;
    const R=c.width/s, radius=Math.hypot(c.width*.5,c.height*.62)/s+8*d/s;
    this.localSheet(g,b,radius);
    this.route(g,route,s/d,b,radius);
    for (const p of PLACES) if (Math.hypot(p.x - b.x, p.z - b.z) < R) { g.beginPath(); g.arc(p.x, p.z, 6 * d / s, 0, 7); g.fillStyle = reached.has(p.id) ? '#0f4c97' : '#fff'; g.fill(); g.strokeStyle = '#0f4c97'; g.lineWidth = 2.5 * d / s; g.stroke(); } if (target) { g.beginPath(); g.arc(target.x, target.z, 7 * d / s, 0, 7); g.fillStyle = '#c4211d'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2 * d / s; g.stroke(); } if (cat) { const u = d / s; g.save(); g.translate(cat.x, cat.z); g.rotate(b.yaw); g.scale(u, u); g.fillStyle = '#d97a1e'; g.beginPath(); g.arc(0, 1, 5.5, 0, 7); g.moveTo(-5.4, 0); g.lineTo(-4.6, -8); g.lineTo(-.6, -4); g.moveTo(5.4, 0); g.lineTo(4.6, -8); g.lineTo(.6, -4); g.fill(); g.restore(); }
    if (ghost) {
      g.beginPath();
      g.arc(ghost.x, ghost.z, 6 * d / s, 0, 7);
      g.fillStyle = '#22bc99';
      g.fill();
      g.strokeStyle = '#063b44';
      g.lineWidth = 2 * d / s;
      g.stroke();
    }
    const journal=target?.path?.journal;
    if(this.lastShutter!==journal?.shutter){
      this.lastShutter?.hide();this.lastShutter=journal?.shutter;
    }
    journal?.mark(g,b,d/s);
    if(Number.isFinite(gaze)&&Number.isFinite(half)&&(sight||Math.cos(gaze-b.yaw)<.98)){
      g.save();g.translate(b.x,b.z);g.rotate(gaze);g.scale(d/s,d/s);
      g.beginPath();g.moveTo(0,0);g.arc(0,0,31,-Math.PI/2-half,-Math.PI/2+half);
      g.closePath();g.fillStyle='rgba(8,99,100,.32)';g.fill();
      g.lineWidth=1.6;g.strokeStyle='#005e60';g.stroke();g.restore();
    }
    if(sight){
      g.beginPath();g.arc(sight.x,sight.z,5*d/s,0,Math.PI*2);
      g.fillStyle='#ab4018';g.fill();g.strokeStyle='#fff';g.lineWidth=2*d/s;g.stroke();
    }
    this.arrow(g, b.x, b.z, b.yaw, s / d);
  }
  open(c, b, st, pick) { // st: {route, target, reached, lang}
    this.c = c; this.b = b; this.st = st; this.pick = pick; this.pin = null; this.v = { x: b.x, z: b.z, s: Math.min(c.clientWidth, c.clientHeight) / 2300 }; this.hold(); const P = new Map(), V = this.v; let moved = 0, gap = 0;
    c.onpointerdown = e => { c.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.offsetX, e.offsetY]); moved = 0; gap = 0; };
    c.onpointermove = e => { const o = P.get(e.pointerId); if (!o) return; const n = [e.offsetX, e.offsetY], k = P.size; V.x -= (n[0] - o[0]) / V.s / k; V.z -= (n[1] - o[1]) / V.s / k; moved += Math.hypot(n[0] - o[0], n[1] - o[1]); P.set(e.pointerId, n); if (k === 2) { const [p, q] = [...P.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (gap) this.zoom(d / gap); gap = d; } this.hold(); this.draw(); };
    c.onpointerup = c.onpointercancel = e => { P.delete(e.pointerId); if (moved < 6 && e.type === 'pointerup') { let best = null, D = 30; for (const p of PLACES) { const [x, y] = this.at(p.x, p.z), d = Math.hypot(x - e.offsetX, y - e.offsetY); if (d < D) { D = d; best = p; } } const V = this.v, X = V.x + (e.offsetX - c.clientWidth / 2) / V.s, Z = V.z + (e.offsetY - c.clientHeight / 2) / V.s; if (!best) this.mark({ x: X, z: Z }, false); this.pick(best && { kind: 'place', id: best.id, x: best.x, z: best.z, fr: best.fr, en: best.en, ar: best.ar }, X, Z); } };
    c.onwheel = e => { e.preventDefault(); this.zoom(Math.exp(-e.deltaY * .0015), e.offsetX, e.offsetY); }; this.observer=new ResizeObserver(() => this.draw()); this.observer.observe(c); this.draw();
  }
  close() {
    this.observer?.disconnect();
    this.observer=null;
    if(this.q)cancelAnimationFrame(this.q);
    this.q=0;
    if(this.c)this.c.width=this.c.height=0;
    this.c=this.b=this.st=this.pin=this.pick=null;
  }
  /** The map cannot be lost: its middle stays over the city. */
  hold() { const [a, b, c, d] = this.city.bounds, V = this.v; V.x = Math.max(a, Math.min(c, V.x)); V.z = Math.max(b, Math.min(d, V.z)); }
  /** Puts the pin on a place and, if asked, slides the map under it. */
  mark(o, fly) { this.pin = o; if (o && fly) { const V = this.v; V.x = o.x; V.z = o.z; V.s = Math.max(V.s, .42); this.hold(); } this.draw(); }
  at(x, z) { const V = this.v; return [(x - V.x) * V.s + this.c.clientWidth / 2, (z - V.z) * V.s + this.c.clientHeight / 2]; }
  zoom(k, x = this.c.clientWidth / 2, y = this.c.clientHeight / 2) { const V = this.v, n = Math.max(.12, Math.min(4, V.s * k)), X = x - this.c.clientWidth / 2, Y = y - this.c.clientHeight / 2; V.x += X / V.s - X / n; V.z += Y / V.s - Y / n; V.s = n; this.hold(); this.draw(); }
  /** Street names along the streets, once the map is close enough to read them. */
  names(g, V, lang, W, H) {
    if (V.s < .55) return; const C = this.city, done = new Set(), put = []; g.save(); g.font = '500 11px Alexandria,sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 3.5;
    for (const e of [...C.edges].sort((a, b) => a.kind - b.kind)) { const n = C.names[e.name], s = lang === 'ar' && n[1] || n[0] || n[1]; if (!s || e.kind > 5 || done.has(e.name) || put.length > 70) continue; const p = e.path.at(e.len / 2), [x, y] = this.at(p.x, p.z); if (x < 0 || y < 0 || x > W || y > H) continue; const w = g.measureText(s).width; if (w > e.len * V.s * 1.5 || put.some(q => Math.hypot(q[0] - x, q[1] - y) < (q[2] + w) * .36)) continue; done.add(e.name); put.push([x, y, w]); let a = Math.atan2(p.dz, p.dx); if (Math.abs(a) > Math.PI / 2) a += Math.PI; g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(s, 0, 0); g.fillStyle = '#52627a'; g.fillText(s, 0, 0); g.restore(); } g.restore();
  }
  draw() {
    if (this.q) return; this.q = requestAnimationFrame(() => { this.q = 0; const c = this.c; if (!c?.isConnected) return; const d = this.size(c), g = c.getContext('2d'), V = this.v, { route, target, reached, lang } = this.st, s = V.s * d; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#e4dfd3'; g.fillRect(0, 0, c.width, c.height); g.setTransform(s, 0, 0, s, c.width / 2 - V.x * s, c.height / 2 - V.z * s); this.paint(g, V.s); this.route(g, route, V.s); this.arrow(g, this.b.x, this.b.z, this.b.yaw, V.s);
      g.setTransform(d, 0, 0, d, 0, 0); g.font = '600 14px Alexandria,sans-serif'; g.textBaseline = 'middle'; const used = [], W = c.clientWidth, H = c.clientHeight; this.names(g, V, lang, W, H); if (target) { const [x, y] = this.at(target.x, target.z); g.beginPath(); g.arc(x, y, 9, 0, 7); g.fillStyle = '#c4211d'; g.fill(); }
      for (const p of PLACES) { const [x, y] = this.at(p.x, p.z), w = g.measureText(p[lang]).width; g.beginPath(); g.roundRect(x - 8, y - 8, 16, 16, 4); g.fillStyle = reached.has(p.id) ? '#0f4c97' : '#fff'; g.strokeStyle = '#0f4c97'; g.lineWidth = 3; g.fill(); g.stroke(); const opt = [[x + 14, y], [x - 14 - w, y], [x - w / 2, y + 20], [x - w / 2, y - 20]].find(([a, b]) => a > 4 && a + w < c.clientWidth - 4 && !used.some(u => a < u[0] + u[2] + 6 && a + w > u[0] - 6 && Math.abs(b - u[1]) < 18)); if (!opt) continue; used.push([opt[0], opt[1], w]); g.lineWidth = 4; g.strokeStyle = 'rgba(251,250,246,.95)'; g.lineJoin = 'round'; g.textAlign = 'left'; g.strokeText(p[lang], ...opt); g.fillStyle = '#14253b'; g.fillText(p[lang], ...opt); } if (V.s < 1) { g.font = '600 12px Alexandria,sans-serif'; g.textAlign = 'center'; for (const a of this.st.areas?.() || []) { const n = lang === 'ar' && a[1] || a[0], [x, y] = this.at(a[2], a[3]); if (x < 0 || y < 0 || x > W || y > H || /^Place /.test(a[0])) continue; const w = g.measureText(n).width, X = x - w / 2; if (used.some(u => X < u[0] + u[2] + 8 && X + w > u[0] - 8 && Math.abs(y - u[1]) < 17)) continue; used.push([X, y, w]); g.lineWidth = 4; g.strokeStyle = 'rgba(251,250,246,.8)'; g.strokeText(n, x, y); g.fillStyle = '#7a5a2c'; g.fillText(n, x, y); } } const o = this.pin; if (o) { const [x, y] = this.at(o.x, o.z); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - 4, y - 12, x - 14, y - 16, x - 14, y - 27); g.arc(x, y - 27, 14, Math.PI, 0); g.bezierCurveTo(x + 14, y - 16, x + 4, y - 12, x, y); g.fillStyle = '#c4211d'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.stroke(); g.beginPath(); g.arc(x, y - 27, 5, 0, 7); g.fillStyle = '#fff'; g.fill(); } });
  }
}
