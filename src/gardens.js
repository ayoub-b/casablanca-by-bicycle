// What stands along a street of villas: hedges grown over the walls, bougainvillea, gates between their posts, railings, a guard on his chair, and the gardens behind.
import * as THREE from '../vendor/three.module.js';
import {Grid} from './city.js';
import { Shape, Scatter, paint } from './kit.js';
import { tone } from './villas.js';
import { ficus, norfolk, over, falls, flowering, CITRUS, SHRUB, CYPRESS } from './plants.js';

const col = l => l.map(c => new THREE.Color(c)), hash = (x, z) => { const h = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return h - Math.floor(h); };
const DOOR = col(['#22262a', '#22262a', '#2f3438', '#e9e7e1', '#f2f0ea', '#6b432a', '#7d5232', '#24483a', '#1d3350', '#8a8d8e']), PINK = col(['#ee3a9c', '#e2338c', '#ee5aae', '#cf4fb6', '#f07a4a', '#fbf4ec']), CHAIR = col(['#e9e7e0', '#dfe5ea', '#2f6b4f']);
const leafOf = [ // three gates for cars, one metre long along z, the street towards +x
  s => { s.box(.05, 1.95, .98, { at: [0, 1.04, 0], tint: 1 }); for (let i = 0; i < 12; i++) s.box(.075, 1.86, .012, { at: [0, 1.04, -.46 + i * .0836], tint: 1, color: '#c9c9c9' }); for (const y of [.12, 1.96]) s.box(.09, .07, .99, { at: [0, y, 0], tint: 1 }); },
  s => { s.box(.05, 1.05, .98, { at: [0, .62, 0], tint: 1 }); for (let i = 0; i < 10; i++) s.box(.028, .95, .012, { at: [0, 1.60, -.45 + i * .1], tint: 1 }).cone(.022, .10, 4, { at: [0, 2.12, -.45 + i * .1], tint: 1 }); for (const y of [.12, 1.14, 2.02]) s.box(.08, .055, .99, { at: [0, y, 0], tint: 1 }); },
  s => { for (let i = 0; i < 11; i++) s.box(.045, .145, .98, { at: [0, .18 + i * .18, 0], tint: 1 }); for (const z of [-.48, .48]) s.box(.08, 2, .035, { at: [0, 1.05, z], tint: 1, color: '#9a9a9a' }); }];
function banana() { // broad leaves on long stalks
  const s = new Shape(); for (let i = 0; i < 9; i++) { const a = i * 2.4, up = 1.25 - i * .07, L = 1.7 + (i % 3) * .25, P = [], ox = Math.cos(a), oz = Math.sin(a), N = 5; for (let k = 0; k <= N; k++) { const q = k / N, h = Math.cos(up) * L * q * (1 + q * .5) * .9, y = .7 + (i % 4) * .25 + Math.sin(up) * L * q - q * q * q * .75, w = .30 * Math.sin(Math.min(1, q * 1.15 + .02) * Math.PI) ** .6 + .012; P.push([[ox * h - oz * w, y - w * .25, oz * h + ox * w], [ox * h, y, oz * h], [ox * h + oz * w, y - w * .25, oz * h - ox * w]]); } const v = []; for (let k = 0; k < N; k++) for (const e of [0, 1]) v.push(...P[k][e], ...P[k + 1][e], ...P[k + 1][e + 1], ...P[k][e], ...P[k + 1][e + 1], ...P[k][e + 1]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); { const n = g.attributes.normal; for (let j = 0; j < n.count; j++) if (n.getY(j) < 0) n.setXYZ(j, -n.getX(j), -n.getY(j), -n.getZ(j)); } s.add(g, { color: ['#4f8a34', '#5f9a3c', '#437a30'][i % 3], tint: 1 }); s.tube([[0, 0, 0], [ox * .10, .7 + (i % 4) * .25, oz * .10]], .035, { color: '#7f9a55' }, 1, 4); } return s.build();
}
/** guards: where somebody watches a gate. */
export function buildGardens(scene, city, { leaf, bloom, lit, clutter }) {
  const plain = paint(), leafy = paint({ side: THREE.DoubleSide, roughness: .55 }), metal = paint({ roughness: .5, metalness: .25 }), hedge = [], boug = [], rail = [], posts = [], slabs = [], globes = [], gates = [[], [], []], guards = [], sets = [[], [], [], [], []];
  if(city.atlas?.studs?.length){
    const lime=new THREE.Color('#d6d2c8');
    for(const seat of city.atlas.studs)posts.push({...seat,color:lime});
  }
  const [, , , pine, cyp, cit, shrub, flower, bana] = city.garden;
  const GREEN = col(['#ffffff', '#dfeacb', '#f3e9c6', '#cfe0d2', '#c4d8b4']), fill = (l, o, lo, hi, tint) => { for (let i = 0; i < (l?.length || 0); i += 2) { const x = l[i], z = l[i + 1], h = hash(x, z), s = lo + (hi - lo) * h; o.push({ x, z, yaw: h * 40, s, sy: s * (.88 + hash(z, x) * .3), sz: s, color: tint[Math.floor(hash(x + 3, z) * tint.length)] }); } };
  const PINE = col(['#cedac8', '#e4e6d2', '#c4d2bf']), CYP = col(['#93ab76', '#a5bd86']); fill(pine, sets[0], .72, 1.12, PINE); fill(cyp, sets[1], .8, 1.25, CYP); fill(cit, sets[2], .9, 1.35, GREEN); fill(shrub, sets[3], .9, 1.9, GREEN); fill(flower, sets[4], .9, 1.7, PINK); const ban = []; fill(bana, ban, .9, 1.5, col(['#ffffff', '#e8f0cc', '#d2e4c0']));
  // Oued Daoura, 2001759. The low plants of the median leave gaps
  // between crowns and a clear view of the opposite carriageway.
  for(const t of sets[3]){
    if(t.x< -6083||t.x> -6031||Math.abs(-.43837*(t.x+6062.9)+.89879*(t.z-5122.8)-4.3)>1)continue;
    t.s=t.sz=.61+.22*hash(t.x,t.z);
    t.sy=.46+.23*hash(t.z,t.x);
  }
  for (const w of city.walls) { if (w.seed === undefined) continue; const f = k => (w.seed * k) % 1, lime = new THREE.Color(tone(w.seed)), low = w.tall < 1.2, green = low || f(29.3) < .64, pink = f(31.7) < (green ? .30 : .52), hue = PINK[Math.floor(f(43.1) * 6)];
    for (let i = 2; i < w.pts.length; i += 2) { const x = w.pts[i - 2], z = w.pts[i - 1], X = w.pts[i], Z = w.pts[i + 1], l = Math.hypot(X - x, Z - z), yaw = Math.atan2(X - x, -(Z - z)), nx = Math.cos(yaw), nz = Math.sin(yaw), at = u => [x + (X - x) * u / l, z + (Z - z) * u / l], h = hash(x, z);
      if (w.gate) { const wide = l > 2.4, m = at(l / 2), c = DOOR[Math.floor(f(17.9) * 10)]; gates[Math.floor(f(61.3) * 3)].push({ x: m[0], z: m[1], yaw, s: 1, sy: wide ? 1 : 1.04, sz: l - .1, color: c }); const roofed = f(23.3) < (wide ? .38 : .6); for (const u of [-.13, l + .13]) { const p = at(u); posts.push({ x: p[0], z: p[1], yaw, s: 1, sy: roofed ? 1.1 : 1, sz: 1, color: lime }); if (!roofed && wide && f(47.7) < .6) globes.push({ x: p[0], y: 2.5, z: p[1], yaw: 0, s: 1 }); } if (roofed) slabs.push({ x: m[0], y: 2.52, z: m[1], yaw, s: 1, sy: 1, sz: l + 1, color: lime });
        if (wide && h < .10) { const p = at(l + .75), o = .62; const g = { x: p[0] + nx * o, z: p[1] + nz * o, yaw: Math.atan2(nx, -nz) - .35 }; if (city.clearance(g.x, g.z, .6) > .35) { guards.push(g); clutter.put('chair', g.x, g.z, g.yaw, { color: CHAIR[Math.floor(h * 300) % 3] }); } } continue; }
      if (l < .8) continue; const n = Math.max(1, Math.round(l / 1.9)); if (green) for (let k = 0; k < n; k++) { const p = at((k + .5) * l / n), q = hash(p[0], p[1]), d = low ? -.34 : 0; hedge.push({ x: p[0] + nx * d, z: p[1] + nz * d, y: w.tall - (low ? .1 : .12), yaw: yaw + 0, s: low ? .85 : .9 + q * .25, sy: (low ? .95 : .85) + q * .45, sz: l / n / 1.96 * 1.04, color: GREEN[Math.floor(f(7.7) * 5)] }); }
      if (low) for (let k = 0; k < n; k++) { const p = at((k + .5) * l / n); rail.push({ x: p[0], z: p[1], y: w.tall + .08, yaw, s: 1, sy: 1, sz: l / n / 2, color: DOOR[f(5.3) < .5 ? 0 : 3] }); }
      if (pink && l > 3) for (let u = 1.5 + h * 2; u < l - 1; u += 3.4 + hash(u, x) * 6) { const p = at(u); boug.push({ x: p[0], z: p[1], y: w.tall + (green ? .35 : .05), yaw, s: 1 + hash(z, u) * .35, sy: .85 + hash(u, z) * .5, sz: .9 + hash(u, x) * .4, color: hue }); } } }
  // Lateral views 1004136r and 2001199r. Short runs of greenery
  // spilling over the masonry above the gate lintels. These follow
  // three existing walls only, without planters on the pavement.
  for(const [x,z,X,Z,starts] of [
    [-4197.7,2388,-4156.5,2364.7,[5.2,12.3,14.7,17.1,23.1]],
    [-768.6,3575,-769.4,3581.1,[1.45,3.98]],
    [-773,3581.3,-775.5,3589.9,[1.56,4.14,6.71]]
  ]){
    const L=Math.hypot(X-x,Z-z),dx=(X-x)/L,dz=(Z-z)/L;
    for(const d of starts){
      const a=x+d*dx,b=z+d*dz;
      if(city.roof(a-dz,b+dx)<6||city.roof(a+dz,b-dx))continue;
      hedge.push({x:a+.34*dz,z:b-.34*dx,y:2.59,yaw:Math.atan2(-dx,dz),
        s:.89,sy:.85+hash(a,b)*.09,sz:1.32,color:GREEN[3]});
    }
  }
  const S = (i, g, m, o) => new Scatter(scene, i, g, m, o), G = k => { const s = new Shape(); leafOf[k](s); return s.build(); }, fence = new Shape(); for (let i = 0; i < 16; i++) fence.box(.018, .86, .018, { at: [0, .43, -.94 + i * .125], tint: 1 }); for (const y of [.06, .80]) fence.box(.03, .035, 2, { at: [0, y, 0], tint: 1 });
  const arrivalHedges=[S(hedge, over(120), leaf, { max: 34, cap: 160, shadow: true, step: 6 }), S(hedge, over(34, .46), leaf, { min: 34, max: 120, cap: 700, shadow: true })];
  return { guards, arrivalHedges, scatters: [
    ...porticos(scene,city),
    ...arrivalHedges, S(hedge, over(12, .75), leaf, { min: 120, max: 460, cap: 2600 }),
    S(boug, falls(120), bloom, { max: 36, cap: 90, shadow: true, step: 6 }), S(boug, falls(30, .42), bloom, { min: 36, max: 420, cap: 900, shadow: true }),
    S(sets[0], norfolk(17, 7), leaf, { max: 90, cap: 60, shadow: true }), S(sets[0], norfolk(9, 5), leaf, { min: 90, max: 1300, cap: 700 }), S(sets[1], ficus(230, .34, CYPRESS), leaf, { max: 50, cap: 60, shadow: true, step: 8 }), S(sets[1], ficus(50, .62, CYPRESS), leaf, { min: 50, max: 700, cap: 700 }),
    S(sets[2], ficus(170, .34, CITRUS), leaf, { max: 40, cap: 70, shadow: true, step: 8 }), S(sets[2], ficus(34, .7, CITRUS), leaf, { min: 40, max: 420, cap: 900 }), S(sets[3], ficus(110, .28, SHRUB), leaf, { max: 32, cap: 120, step: 8 }), S(sets[3], ficus(22, .58, SHRUB), leaf, { min: 32, max: 230, cap: 1200 }),
    S(sets[4], flowering(110, .26), bloom, { max: 32, cap: 70, step: 8 }), S(sets[4], flowering(22, .55), bloom, { min: 32, max: 230, cap: 700 }), S(ban, banana(), leafy, { max: 150, cap: 260, shadow: true }),
    ...gates.map((l, k) => S(l, G(k), metal, { max: 260, cap: 260, shadow: true })), S(rail, fence.build(), metal, { max: 170, cap: 420, shadow: true }),
    S(posts, new Shape().box(.36, 2.3, .36, { at: [0, 1.15, 0], tint: 1 }).box(.46, .10, .46, { at: [0, 2.33, 0], tint: 1 }).build(), plain, { max: 300, cap: 700, shadow: true }), S(slabs, new Shape().box(1.15, .16, 1, { at: [.12, .08, 0], tint: 1 }).build(), plain, { max: 300, cap: 300, shadow: true }), S(globes, new THREE.SphereGeometry(.14, 12, 9), lit, { max: 260, cap: 260 })] };
}

// Narrow pedestrian openings between adjacent garden walls. Keep both
// jambs inside the existing walls so the opening remains rideable.
function porticos(scene,city){
  const ends=new Grid(5),rows=[];
  for(const w of city.walls){
    const p=w.pts;
    if(w.seed===undefined||p[1]<4450)continue;
    ends.addSegment(p[0],p[1],p[0],p[1],w);
  }
  for(const w of city.walls){
    const p=w.pts;
    if(w.seed===undefined||p[1]<4450||w.gate)continue;
    const x=p.at(-2),z=p.at(-1),a=Math.atan2(x-p.at(-4),p.at(-3)-z);
    let next;
    ends.near(x,z,2.4,v=>{
      const q=v.pts,l=Math.hypot(q[0]-x,q[1]-z);
      if(v===w||v.gate||l<1.28||l>2.36)return;
      const yaw=Math.atan2(q[0]-x,z-q[1]);
      if(Math.cos(a-yaw)<.99 || Math.cos(yaw-Math.atan2(q[2]-q[0],q[1]-q[3]))<.99)return;
      next={x:(x+q[0])*.5,z:(z+q[1])*.5,yaw,sz:l,s:1,sy:1,modern:w.tall<1.3,color:new THREE.Color(tone(w.seed))};
    });
    if(next)rows.push(next);
  }
  const s=new Shape(),dark='#2d302f',brass='#a37841';
  for(const d of [-1,1]){
    s.box(.34,2.38,.158,{at:[0,1.19,d*.58],tint:1});
    s.box(.38,.48,.163,{at:[0,.24,d*.58],color:'#978d7e'});
    for(const y of [.51,2.2])s.box(.37,.072,.168,{at:[0,y,d*.58],color:'#d2b88e'});
    s.box(.09,.27,.078,{at:[d*.197,1.46,d*.58],color:dark});
    for(let i=0;i<4;i++)s.box(.011,.013,.046,{at:[d*.244,1.51+i*.024,d*.58],color:brass});
    s.box(.023,.055,.053,{at:[d*.25,1.395,d*.58],color:'#d4d1c4'});
    s.box(.094,.29,.092,{at:[d*.21,1.942,d*.58],color:'#ecd998'});
    for(const y of [1.78,2.10])s.box(.154,.065,.114,{at:[d*.216,y,d*.58],color:dark});
    for(const k of [-1,1])s.box(.017,.29,.012,{at:[d*.26,1.94,d*.58+k*.042],color:dark});
  }
  const alternate=new Shape();
  alternate.add(s.build(),{tint:1});
  alternate.box(.43,.105,1.34,{at:[0,2.38,0],color:'#3e3936'});
  for(let i=-4;i<=4;i++)alternate.box(1.11,.151,.059,{at:[.03,2.486,i*.156],color:'#70402a'});
  for(const sign of [-1,1])alternate.box(.09,.138,1.36,{at:[sign*.39,2.388,0],color:'#593327'});
  s.box(.58,.235,1.42,{at:[0,2.416,0],tint:1});
  s.box(.685,.09,1.47,{at:[0,2.58,0],color:'#345c53'});
  for(let i=-6;i<=6;i++)s.cyl(.068,.062,.77,7,{at:[0,2.639,.112*i],rot:[0,0,Math.PI/2],color:i%3?'#285740':'#426d53'});
  const mat=paint();
  return [s,alternate].map((shape,index)=>{
    const doors=new Scatter(scene,rows.filter(q=>q.modern===!!index),shape.build(),mat,
      {max:120,cap:75,shadow:true,step:4,cast:26});
    doors.mesh.name='villa porticos';
    return doors;
  });
}
