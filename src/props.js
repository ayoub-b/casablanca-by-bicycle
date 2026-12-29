import {gardens as boulevardGardens,clearStructures} from './boulevards/gardens.js';
import {panoramicBeds} from './panoramique.js';
import {gardenEdges} from './arts-garden.js';
import { StreetShade } from './street-contact.js';
import { treeBands, matchGroves } from './tree-bands.js';
import {surveyedSeats} from './street-plaza.js';
import {parkedCars} from './parking.js';
import { forecourt } from './marjane.js';
import * as offsets from './street-seeds.js';
import { PHONE } from './device.js';
import { carShadow } from './silhouette.js';
import { HALF, GREEN, AMBER } from './traffic.js';
// Palms, trees, lamps, signals, bus stops and parked cars.
import * as THREE from '../vendor/three.module.js';
import { grab, Shape, Pack, Scatter, paint, due, rest } from './kit.js';
import { seeded, Grid, closest, insideRings } from './city.js';
import { Kerbs } from './kerbs.js';
import { leafMat, barkMat, hedge } from './plants.js';
import { buildTramway } from './tramway.js';
import { Clutter } from './clutter.js';
import {boulevardRows,parkBoulevards} from './boulevards/street.js';
import { avenueRows, clearCorner, palmRows } from './avenue-trees.js';
import { buildStreet, streetReservations } from './street.js';
import { VILLA, HOMES, SHOPS } from './mood.js';
import { buildGardens } from './gardens.js';
import { carsReady, carShape, carMat, parkedSilhouette } from './cars.js';

/** Half car, half memory of every car parked in Casablanca. */
export const CARS = ['#dcdcd8', '#e6e5e1', '#a4a8aa', '#565c60', '#141618', '#1b1d20', '#6d1713', '#16294a', '#8d8068', '#2c4438', '#7f8c94', '#0f2230'].map(c => new THREE.Color(c));
export const TAXI = new THREE.Color('#c8120f');

export async function buildProps(scene, city, time, night, marks, cafes = []) {
  const clutter = new Clutter(city);
  // Keep the original districts' pavement clearances deterministic.
  const centre=seeded(11), south=seeded(227), start=city.southStart;
  const stream=(deltas,n=11)=>{
    return e=>e.westLink?seeded(71+e.id):e.id<deltas.length?seeded(n=(n+Math.imul(deltas[e.id],0x6D2B79F5))|0):south;
  };
  const rows=stream(offsets.trees), bikes=stream(offsets.parked), parks=stream(offsets.parks);
  let r=centre;
  const tramway = buildTramway(scene, city), trees = [], flat = [], palms = [], talls = [], benches = [], GREENS = ['#ffffff', '#e6f0d2', '#f4e9c8', '#d5e4d8', '#fff4da'].map(c => new THREE.Color(c)), lamps = [], cars = [];
  const leaf = leafMat(time), bloom = leafMat(time, true), bark = barkMat('bark'), scars = barkMat('palmbark'), plain = paint();
  const clear = (x, z, d) => city.clearance(x, z, d) >= d, park = city.ground.green.map(p => p[0]);
  const treeAt = (x, z, p, big = 0) => { const s = p === 2 ? .8 + r() * .45 : p ? .85 + r() * .55 : .75 + r() * .55 + big * (.3 + r() * .5); (p === 2 ? talls : p ? palms : trees).push({ x, z, yaw: r() * 6.28, s, sy: s * (.9 + r() * .3), sz: s, color: GREENS[Math.floor(r() * 5)] }); };
  for (const [i,[x, z]] of city.trees.entries()) {r=i>=start.trees?south:centre; if (marks.every(m => Math.hypot(m[0] - x, m[1] - z) > m[2])) treeAt(x, z, r() < .62 ? r() < .45 ? 2 : 1 : 0);}
  const mapped=[trees.length,palms.length,talls.length,flat.length];
  const bays=parkedCars(city,CARS);
  if(city.boulevards)parkBoulevards(city,CARS,bays,TAXI);
  const gates=new Grid(12);
  for(const w of city.walls) if(w.gate && w.pts[1]>4450) {
    const p=w.pts;
    gates.addSegment(p[0],p[1],p.at(-2),p.at(-1),[p[0],p[1],p.at(-2),p.at(-1)]);
  }
  const lines = new Grid(20); for (const t of city.trams) if (t.length > 200) for (let i = 2; i < t.pts.length; i += 2) lines.addSegment(t.pts[i - 2], t.pts[i - 1], t.pts[i], t.pts[i + 1], [t.pts[i - 2], t.pts[i - 1], t.pts[i], t.pts[i + 1]], 0); const track = (x, z) => { let hit = false; lines.near(x, z, 2.4, q => { hit ||= closest(x, z, q[0], q[1], q[2], q[3]).d < 2.4; }); return hit; };
  const near = (x, z, e) => { if (e.path.project(x, z).d < e.w / 2 - 1.1) return true; const s = city.nearestStreet(x, z, q => q !== e && q.kind <= 4, 30); return s && s.d < s.edge.w / 2 + .6; };
  for (const e of city.edges) {
    r=rows(e);
    if (due()) await rest(); if (!city.main[e.a]) continue; const wide = e.kind <= 1 && e.side >= 2, mid = e.kind === 2 && e.side >= 1.8;
    // Keep the existing random stream including its parked-car draws.
    // Replace only the procedural rows, never mapped trees or park walks.
    const before=e.axis && [trees.length,flat.length,palms.length,talls.length];
    if ((wide || mid) && e.len > 26) { const isPalm = ((e.name * 2654435761) >>> 0) % 5 < (wide ? 3 : 1); for (let s = 13; s < e.len - 10; s += 13) for (const k of [-1, 1]) { const p = e.path.at(s), o = (e.w / 2 + .9) * k, x = p.x - p.dz * o, z = p.z + p.dx * o; if (r() < .82 && clear(x, z, 1.1) && !near(x, z, e) && (isPalm || clear(x, z, 2)) && !track(x, z)) treeAt(x, z, isPalm ? e.name % 2 ? 2 : 1 : 0); } }
    if(e.mood===VILLA && r===south && e.kind>1 && e.kind<5 && !mid && e.side>=1.45) {
      // Independently planted pavements. A car must fit through a gate.
      for(const side of [-1,1]) for(let s=5+r()*7;s<e.len-4;s+=6+r()*8) {
        const p=e.path.at(s),offset=(e.w*.5+.63+r()*.4)*side;
        const x=p.x-p.dz*offset,z=p.z+p.dx*offset;
        let gate=false;
        gates.near(x,z,3.8,v=>{gate ||= closest(x,z,...v).d<3.8});
        if(gate || !clear(x,z,.85) || near(x,z,e))continue;
        if(r()<.48){
          const size=.62+r()*.48;
          flat.push({x,z,yaw:r()*6.28,s:size,sy:.65+r()*.43,sz:size,color:GREENS[Math.floor(r()*5)]});
        }else treeAt(x,z,r()<.48?0:r()<.5?1:2);
      }
    } else if (r!==south && e.mood === VILLA && e.kind > 1 && e.kind < 5 && e.len > 14 && e.side >= 1.5) { const kind = ((e.name * 2654435761) >>> 0) % 10, gap = kind < 5 ? 8 : 12; if (kind < 9) for (let s = 6 + r() * 3; s < e.len - 6; s += gap) for (const k of [-1, 1]) { const p = e.path.at(s), o = (e.w / 2 + .75) * k, x = p.x - p.dz * o, z = p.z + p.dx * o; if (r() < .84 && clear(x, z, .7) && !near(x, z, e) && marks.every(m => Math.hypot(m[0] - x, m[1] - z) > 4)) { if (kind < 5) { const s = .82 + r() * .3; flat.push({ x, z, yaw: r() * 6.28, s, sy: .82 + r() * .16, sz: s, color: GREENS[Math.floor(r() * 5)] }); } else treeAt(x, z, kind < 7 ? 2 : kind < 8 ? 1 : 0); } } } // the villa quarters have their trees clipped flat, or tall thin palms
    if(before)[trees.length,flat.length,palms.length,talls.length]=before;
    if (e.kind <= 3 && e.w > 4.6) for (let s = 7+r()*8,i=0; s<e.len-5; s+=30,i++) {
      const p=e.path.at(s), k=i%2?1:-1, o=(e.w*.5+.45)*k, x=p.x-p.dz*o, z=p.z+p.dx*o;
      if(!clear(x,z,.4)||near(x,z,e)||track(x,z))continue;
      if(e.axis && (!clearCorner(city,e,x,z,2)||!city.open(x,z,x,z,.17)||city.railed(x,z,2.85)))continue;
      const sy=e.axis ? e.kind===0 ? 1.36 : e.kind===1 ? 1.22 : 1.02 : 1;
      const flags=e.axis ? ['hassan-ii','far','moulay-youssef'].includes(e.axis.id)&&i%3===0 : e.name%3<2;
      lamps.push({x,z,yaw:Math.atan2(k*p.dz,k*p.dx),sy,wide:wide&&flags});
    }
    if ((e.kind === 2 || e.kind === 3) && e.w >= 6.6 && !e.rail) for (let s = 12; s < e.len - 12; s += 6) { if (r() > (e.mood === VILLA ? .15 : e.mood === HOMES || e.mood === SHOPS ? .5 : .36)) continue; const p = e.path.at(s), k = r() < .6 ? 1 : -1, o = (e.w / 2 - .95) * k, x = p.x - p.dz * o, z = p.z + p.dx * o; if (near(x, z, e) || city.railed(x, z, 3)) continue; const o2 = city.nearestStreet(x, z, q => q !== e && q.kind <= 5, 30); if (o2 && o2.d < Math.max(2.6, o2.edge.w / 2 + 1.4) || e.path.project(x, z).d < e.w / 2 - 1.1) continue; const taxi = r() < (e.mood === VILLA ? 0 : .1), fy = k > 0 ? 1 : -1; const candidate={ x, z, yaw: Math.atan2(p.dx * fy, -p.dz * fy), s: .94 + r() * .1, ...pick(r, taxi) };
      // Consume the same random draws before replacing roadside parking.
      if(e.bays)continue;
      cars.push(candidate); city.addSolid(x - p.dx * 1.3, z - p.dz * 1.3, x + p.dx * 1.3, z + p.dz * 1.3, .8); }
  }
  const mopeds = []; for (const e of city.edges) { // in rows between the trees and the shop fronts
    // On the narrow market frontage by Chouhada the moped handlebar
    // would sit in the pedestrian lane, right at the café entrances.
    if(e.axis?.id==='survey-H'&&e.side<3.2)continue;
    r=bikes(e);
    if (due()) await rest();     if (e.kind < 1 || e.kind > 4 || !city.main[e.a] || e.len < 24 || r() > (e.mood === VILLA ? .03 : .42)) continue; const k = r() < .5 ? 1 : -1, n = 1 + Math.floor(r() * 5), s0 = 9 + r() * (e.len - 18 - n * .7); for (let i = 0; i < n; i++) { const p = e.path.at(Math.max(2, s0 + i * .72)), o = (e.w / 2 + 1.15) * k, x = p.x - p.dz * o, z = p.z + p.dx * o; if ((e.axis&&(k<0&&e.one||!clearCorner(city,e,x,z))) || !clear(x, z, .95) || near(x, z, e) || track(x, z) || !city.open(x, z, x, z, .75)) continue; mopeds.push({ x, z, yaw: Math.atan2(-p.dz * -k, p.dx * -k) + (r() - .5) * .16, s: .96 + r() * .08, color: MOPEDS[Math.floor(r() * MOPEDS.length)] });
      // Reject a moped over a passive surface rail after its random
      // appearance has been drawn, not before.
      if(city.outerTracks&&e.westLink&&city.railed(x,z,1.85)){mopeds.pop();continue}
      city.addSolid(x + p.dz * .4, z - p.dx * .4, x - p.dz * .4, z + p.dx * .4, .3); } }
  const hedges=[], reserved=streetReservations(city);
  surveyedSeats(city,benches,clutter);
  boulevardRows(city,lamps,trees,flat,palms,talls,GREENS);
  const plant=avenueRows(city,marks,lamps,trees,flat,palms,talls,benches,GREENS,hedges,reserved);
  for(const e of city.edges)if(e.axis){if(due())await rest();plant(e)}
  const gaps=matchGroves(city,reserved,[trees,palms,talls,flat],mapped,lamps,GREENS);
  const parkRandom=seeded(11+Math.imul(265223,0x6D2B79F5));
  for (const [i,p] of [...city.ground.green, ...city.ground.dirt].entries()) {
    // A mapped construction plot or bare shoulder is not a park.
    // Keep only the plantings recorded for these strips in the survey.
    if(i-city.ground.green.length>=city.atlas?.bareStart&&i-city.ground.green.length<city.atlas.bareEnd)continue;
    r=i>=start.green && i<city.ground.green.length?south:parkRandom; // the parks and gardens the map leaves bare, and a few trees gone wild on waste ground
    let a = 0; const q = p[0]; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) { a += q[j] * q[i + 1] - q[i] * q[j + 1]; x0 = Math.min(x0, q[i]); x1 = Math.max(x1, q[i]); z0 = Math.min(z0, q[i + 1]); z1 = Math.max(z1, q[i + 1]); }
    const inside = (x, z) => { let c = false; for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) if ((q[i + 1] > z) !== (q[j + 1] > z) && x < (q[j] - q[i]) * (z - q[i + 1]) / (q[j + 1] - q[i + 1]) + q[i]) c = !c; return c; };
    for (let i = Math.min(130, Math.abs(a / 2) / (city.ground.dirt.includes(p) ? 1100 : 260)); i > 0; i--) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (!inside(x, z) || !clear(x, z, 2)) continue; const s = city.nearestStreet(x, z, () => true, 30); if (s && s.d < s.edge.w / 2 + 1.5) continue; if (marks.every(m => Math.hypot(m[0] - x, m[1] - z) > m[2])) treeAt(x, z, r() < .4 ? 1 : 0, r()); }
  }
  // the long palm walks of the big park, with benches between the trunks
  const big = city.ground.green.map(p => p[0]).filter(q => { let a = 0; for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) a += q[j] * q[i + 1] - q[i] * q[j + 1]; return Math.abs(a) > 60000; });
  for (const e of city.edges) { r=parks(e); if (due()) await rest(); if (e.kind < 4 || e.len < 24) continue; const m = e.path.at(e.len / 2); if (!big.some(q => insideRings(m.x, m.z, [q]))) continue; const walk = ((e.name + e.kind) * 7 + Math.round(e.len)) % 3 > 0; for (let s = 5; s < e.len - 4; s += 8) for (const k of [-1, 1]) { const p = e.path.at(s), o = (e.w / 2 + 1.5) * k, x = p.x - p.dz * o, z = p.z + p.dx * o; if (!clear(x, z, 1.2) || near(x, z, e) || track(x, z) || !city.open(x, z, x, z, .5)) continue; treeAt(x, z, walk ? 2 : 0, .6); if (s % 16 < 8) { const q = e.path.at(s + 4), o2 = (e.w / 2 + .9) * k, X = q.x - q.dz * o2, Z = q.z + q.dx * o2; if (clear(X, Z, .8) && !near(X, Z, e) && city.open(X, Z, X, Z, .4)) { benches.push({ x: X, z: Z, yaw: Math.atan2(q.dz * k, -q.dx * k), s: 1 }); city.addSolid(X - q.dx * .7, Z - q.dz * .7, X + q.dx * .7, Z + q.dz * .7, .25); } } } }
  // The two palms framing the café's balcony on the Sour Jdid side.
  for (const s of [-1,1]) talls.push({ x:-33.18+3.86*s, z:-1123.88-1.56*s,
    yaw:1.6+s, s:.83, sy:.92+.04*s, sz:.83, color:GREENS[1] });
  const saplings=[];
  panoramicBeds(city,palms,mapped[1],saplings,hedges);
  // Keep the market frontage, Stone House, Miami Auto, Soldesign
  // and ISFOMA open as in 000656r, 1002279r, 1002304r, 2001069r,
  // 1003076r. Restrict each correction to one inferred pavement tree.
  const inferred=(row,start,x,z)=>row.find((t,i)=>i>=start &&
    Math.abs(t.x-x)<.01 && Math.abs(t.z-z)<.01);
  // 2000965r / 2000966l. No trees or flags on this stretch of the
  // narrow Oued Oum Rabia median. Preserve the turquoise luminaire.
  const plainLamp=lamps.find(t=>Math.abs(t.x+4947.771)<.01&&Math.abs(t.z-3845.251)<.01);
  if(plainLamp)plainLamp.wide=false;
  const omit=new Set([
    inferred(trees,mapped[0],-4954.567,3848.121),
    inferred(palms,mapped[1],-4950.720,3848.858),
    inferred(palms,mapped[1],-4981.509,3872.437),
    inferred(flat,mapped[3],-768.691,2829.512),
    inferred(flat,mapped[3],-2314.026,1075.375),
    inferred(trees,mapped[0],-1984.382,1325.558),
    inferred(flat,mapped[3],-2634.743,2604.818),
    inferred(trees,mapped[0],-2634.743,2604.818),
    inferred(palms,mapped[1],-1251.956,-1116.783)
  ].filter(Boolean));
  // 3004319l. Rounded and pruned foliage below the high sign band.
  const clipped=inferred(trees,mapped[0],640.615,5622.663);
  if(clipped)Object.assign(clipped,{s:.62,sz:.62,sy:.67});
  // 1003049r, Rue de Tiznit. The low fan palm is well inside the
  // forecourt, behind the public walk. Replace the inferred kerb tree
  // only. Keep the two alternating broadleaf shapes in phase elsewhere.
  const academy=inferred(trees,mapped[0],-937.382,-1140.24);
  if(academy)Object.assign(academy,{x:-941.23,z:-1146.66,s:.69,sz:.69,sy:.21,crownScale:.64});
  // 2000654–56, including the side view 2000655l. Re-use four
  // inferred trees on the measured centre of the planted strip. The
  // middle pair brackets the shop frontage, clear of the streetlight.
  const youngFans=new Set();
  for(const [x,z,height,X,Z] of [
    [-4576.853,3837.856,.144,-4575.938,3837.856],
    [-4575.651,3850.603,.139,-4573.911,3859.12],
    [-4573.831,3863.217,.129,-4573.218,3863.697],
    [-4571.452,3875.795,.142,-4570.941,3875.795]]){
    const t=inferred(trees,mapped[0],x,z);
    if(!t||omit.has(t))continue;
    if(city.open(X,Z,X,Z,.68,2)&&city.clearance(X,Z,1.4)>=1.35)
      Object.assign(t,{x:X,z:Z});
    Object.assign(t,{s:.57,sz:.57,sy:height,crownScale:.45});
    youngFans.add(t);
  }
  // 3000981r–83r. Slender fan palms on the service-road side.
  // Only inferred ficus are reassigned. Keep the 10.45 m entrance
  // free between both jambs, with the lamp aligned to its east pier.
  if(city.atlas?.network&&city.roof(8011,-962)){
    // The local lighting seed depends on the loaded road tiles.
    const lamp=lamps.find(t=>t.x>8003&&t.x<8015&&
      Math.abs(t.z+975.135-(t.x-7985.9)*.09933)<.18);
    if(lamp&&city.open(8013.74,-972.4,8013.74,-972.4,.22)&&
       city.clearance(8013.74,-972.4,1.3)>=1.25)
      Object.assign(lamp,{x:8013.74,z:-972.4});
    for(const [x,z,X,Z,sy] of [
      [7981.403,-975.95,7981.403,-974.2,1.16],
      [8001.461,-973.391,8000.31,-971.67,1.22],
      [8021.51,-971.4,8016.3,-970.09,1.29],
      [8043.314,-969.234,8023.4,-969.38,1.24]]){
      const t=inferred(trees,mapped[0],x,z);
      if(!t||omit.has(t)||!city.open(X,Z,X,Z,.49,2)||
         city.clearance(X,Z,1.9)<1.86||reserved(X,Z))continue;
      Object.assign(t,{x:X,z:Z,s:.93,sz:.93,sy});
      youngFans.add(t);
    }
  }
  // Positions estimated from the lateral views and the existing street
  // edges. Keep the two industrial rows on the outer pavement, out of the
  // showroom entrance and off the pedestrian links. No mapped tree moves.
  const pavementFans=[],pavementDates=[];
  const roomForPalm=(x,z)=>city.open(x,z,x,z,.59,2)&&!reserved(x,z)&&
    !city.roof(x,z)&&!city.railed(x,z,3.7)&&city.clearance(x,z,2)>=1.95&&
    !lamps.some(p=>(p.x-x)**2+(p.z-z)**2<2.56);
  if(city.atlas?.network){
    const row=(to,sites)=>{
      for(const [x,z,sy,s]of sites){
        if(!roomForPalm(x,z)||[trees,palms,talls,flat].some(r=>
          r.some(t=>(t.x-x)**2+(t.z-z)**2<7.84)))continue;
        to.push({x,z,sy,s,sz:s,yaw:Math.sin(x)*4,color:GREENS[to.length]});
        city.addSolid(x,z,x+.01,z,.28);
      }
    };
    // Zenata, 3000659l–661l. Fan-shaped crowns on slender stems.
    if(city.roof(6223,-2230.7))row(pavementFans,[
      [6225.25,-2243.43,.682,.84],[6216.42,-2239.41,.739,.94],
      [6206.01,-2234.66,.748,.88]]);
    // Moulay Ismaïl, 3000885l–887l. Prioritise the three evenly
    // spaced date palms flanking the workshop frontage.
    if(city.roof(4765.8,-516.1))row(pavementDates,[
      [4752.15,-507.09,.714,.82],[4759.45,-507.91,.88,.90],
      [4766.79,-508.75,.744,.84]]);
    // 3000886r, opposite side: pruned broadleaf trees inside the fence,
    // a date palm on the kerb. Reuse the procedural garden palm, not a
    // surveyed stem, in the row above. Keep the existing ficus in place.
    if(pavementDates.length===3){
      const garden=inferred(palms,mapped[1],4748.397,-462.608);
      if(garden){
        pavementDates[0].color=garden.color;
        pavementDates[0].yaw=garden.yaw;
        omit.add(garden);
      }
    }
  }
  // 2001050l–52l. The low palm on Yacoub El Mansour is on the median.
  // Replant the two trees on the opposite side as narrow street trees.
  // Preserve the procedural index order of the pre-existing ficus.
  for(const [u,v,x,z,s,sy]of [
    [-3154.85,2902.902,-3151.34,2897.13,.53,.98],
    [-3133.745,2886.683,-3139.58,2888.10,.48,.85],
    [-3144.294,2894.79,-3139.16,2906.87,.298,.435]]){
    const t=inferred(palms,mapped[1],u,v);
    if(!t||omit.has(t)||!roomForPalm(x,z))continue;
    if(s<.3){
      // 2001051l. A young date palm grows from a square pit, with
      // lower fronds close to the earth and a narrower upright crown.
      // One root only. The skirt uses the existing middle foliage band.
      pavementDates.push({...t,x,z,y:.98-8*.246,sy:.246,s:.318,sz:.318,
        yaw:t.yaw+1.22,color:GREENS[3]});
      Object.assign(t,{x,z,s:.226,sz:.226,sy:.418,y:1.645-8*.418});
    }
    else{
      omit.add(t);
      saplings.push({...t,x,z,s,sz:s,sy});
    }
  }
  // The Al Joulane median in 001758l–760l carries small broadleaf trees.
  // Match the divider, not a particular procedural spacing. Keep all roots,
  // collision radii, mapped trees, wheel tracks and light posts in place.
  for(let i=mapped[1];i<palms.length;i++){
    const t=palms[i],u=t.x-3804.757,v=t.z-2694.612;
    if(Math.abs(u)>21||Math.abs(v)>20||omit.has(t))continue;
    const along=.7334*u+.6798*v,cross=.7334*v-.6798*u;
    if(along< -26.8||along>17||Math.abs(cross)>.55)continue;
    const s=.45+.075*Math.abs(Math.sin(.37*along));
    omit.add(t);
    saplings.push({...t,s,sz:s,sy:.75+.12*Math.sin(.35*along)});
  }
  // Filter props after all street seeds have advanced, otherwise a tram line
  // on one side of the street moves trees onto the opposite pavement.
  if(city.outerTracks){
    const hits=t=>((t.x>2220&&t.x<3650&&t.z>200&&t.z<2450)||
      (t.x<-4970&&t.z>650&&t.z<1800))&&city.railed(t.x,t.z,2.1);
    for(const row of [trees,flat,palms])for(const t of row)if(hits(t))omit.add(t);
    for(const row of [talls,lamps]){
      let n=0;
      for(const t of row)if(!hits(t))row[n++]=t;
      row.length=n;
    }
  }
  if(city.boulevards)boulevardGardens(city,trees,palms,talls,lamps,GREENS,hedges,flat,reserved);
  city.bakkalTrees?.(city,saplings,lamps,GREENS);
  city.selkTrees?.(city,trees,mapped[0],omit,talls,lamps);
  city.clubTrees?.(city,palms,talls,mapped,omit,saplings,GREENS);
  if(city.boulevards)clearStructures(omit,trees,flat,palms,talls);
  for (const t of [...trees, ...flat, ...palms, ...talls, ...saplings]) if(!omit.has(t)) city.addSolid(t.x, t.z, t.x + .01, t.z, .28);
  for(const t of youngFans)talls.push(t);
  if(academy){
    talls.push(academy);
    gardenEdges(city);
  }
  city.garden.slice(0, 3).forEach((l, k) => { for (let i = 0; i < l.length; i += 2) { const x = l[i], z = l[i + 1], q = Math.abs(Math.sin(x * 12.9 + z * 78.2)) % 1; [trees, palms, talls][k].push({ x, z, yaw: q * 40, s: .72 + q * .4, sy: .72 + q * .45, sz: .72 + q * .4, color: GREENS[Math.floor(q * 97) % 5] }); } }); // the tall trees of the gardens, behind their walls
  if(city.atlas?.network)palmRows(trees,palms,talls);
  const lamp = new Shape().cyl(.045, .08, 6.2, 12, { at: [0, 3.9, 0], color: '#6fa9c9' }).cyl(.11, .15, .75, 12, { at: [0, .5, 0], color: '#6fa9c9' }).cyl(.17, .20, .14, 12, { at: [0, .07, 0], color: '#6fa9c9' }).cyl(.14, .14, .05, 12, { at: [0, .9, 0], color: '#6fa9c9' }).cyl(.08, .08, .05, 12, { at: [0, 6.8, 0], color: '#6fa9c9' }).box(.12, .3, .01, { at: [0, .5, -.145], color: '#1c2624' }).tube([[0, 6.8, 0], [0, 7.3, -.35], [0, 7.4, -1.5]], .035, { color: '#6fa9c9' }).box(.26, .07, .72, { at: [0, 7.42, -1.72], color: '#86929a' }).build(), head = new Shape().box(.2, .04, .5, { at: [0, 7.37, -1.75] }).build();
  const headM = new THREE.MeshStandardMaterial({ color: '#dcd8cc', emissive: '#ffbf73', emissiveIntensity: 0 });
  const pool = new THREE.CircleGeometry(9, 28).rotateX(-Math.PI / 2).translate(0, .05, -1.7), poolM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uNight: night }, vertexShader: 'varying vec2 v;void main(){v=vec2(position.x,position.z+1.7)/9.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float uNight;void main(){float d=max(0.,1.-length(v));gl_FragColor=vec4(vec3(1.,.62,.27)*d*d*.42*uNight,1.);}' });
  const sig = new Shape().cyl(.05, .06, 3, 6, { at: [0, 1.5, 0], color: '#23282a' }).box(.26, .78, .2, { at: [0, 3, -.05], color: '#1a1d1f' }).ball(.09, { at: [0, 3.26, -.15], color: '#ff2719', move: 3 }, 8).ball(.09, { at: [0, 3, -.15], color: '#ffad16', move: 2 }, 8).ball(.1, { at: [0, 2.74, -.16], color: '#25e279', move: 1 }, 8).build();
  const stop = new Shape().box(3.6, .1, 1.5, { at: [0, 2.5, 0], color: '#23486f' }).box(3.4, 1.9, .05, { at: [0, 1.4, .65], color: '#a9c0c6' }).box(2.6, .08, .45, { at: [0, .5, .35], color: '#8a6a45' }).cyl(.05, .05, 2.5, 6, { at: [-1.7, 1.25, .6], color: '#333' }).cyl(.05, .05, 2.5, 6, { at: [1.7, 1.25, .6], color: '#333' }).build();
  /** On the pavement next to a point of the map: along the street and on either side, wherever no other road or track runs. */
  const lampsMaterial = paint({
    uniforms: { uClock: time }, vary: 'varying vec3 vLamp;',
    move: `float t=mod(uClock+(abs(instanceMatrix[2].x)>abs(instanceMatrix[2].z)?${HALF}.:0.),${2*HALF}.);
      float state=t<${GREEN}.?1.:t<${GREEN+AMBER}.?2.:3.;
      vLamp=vec3(0.);
      if(aMove>.5){if(abs(aMove-state)<.25)vLamp=color.rgb*3.5;else vColor.rgb*=.045;}`,
    lit: 'totalEmissiveRadiance+=vLamp;'
  });
  const beside = (l, out) => l.map(([x, z]) => { const s = city.nearestStreet(x, z, e => e.kind <= 3, 40); if (!s) return null; const e = s.edge, c = e.path.at(s.s), k0 = (x - c.x) * -c.dz + (z - c.z) * c.dx >= 0 ? 1 : -1; for (const d of [0, 3, -3, 6, -6, 10, -10, 14, -14]) for (const k of [k0, -k0]) { const u = s.s + d; if (u < 0 || u > e.len) continue; const p = e.path.at(u), o = (e.w / 2 + out) * k, X = p.x - p.dz * o, Z = p.z + p.dx * o; if (clear(X, Z, .3) && city.open(X, Z, X, Z, .1) && !city.railed(X, Z, 2)) {
        if (l === city.signals) {
          const dir = e.one ? 1 : k;
          (e.signals ||= []).push({ dir, s: dir > 0 ? u : e.len - u, cross: Math.abs(p.dx) > Math.abs(p.dz) });
          return { x: X, z: Z, yaw: Math.atan2(-p.dx * dir, p.dz * dir) };
        }
        return { x: X, z: Z, yaw: Math.atan2(p.dz * k, p.dx * k) };
      } } return null; }).filter(Boolean);
  const covered = cars.filter((_, i) => i % 19 === 7); for (const c of covered) cars.splice(cars.indexOf(c), 1);
  forecourt(scene,city,cars,pick,seeded(535));
  await rest(); await Promise.all([carsReady, mopedsReady]); const models = []; for (const [k, shape, tx] of FLEET) { const g = []; for (const i of [0, 1, 2]) { g.push(carShape(shape, i, tx, true)); if (due()) await rest(); } models.push([k, g]); }
  const bands=(row,k)=>{
    const lod=treeBands(scene,row,k,leaf,k===8?scars:bark,PHONE,city.atlas?.network,gaps?.[k]);
    // Reuse the medium crown and its textured stem even on approach.
    // These are short local rows, capped at 3 × 580 triangles per view.
    const extra=k===13?pavementFans:k===8?pavementDates:null;
    if(extra?.length){
      const p=new Pack(extra);
      p.smallCrown=true;
      lod[1].load(-2,p);
    }
    if(k===0&&saplings.length){
      // These small crowns have about a ninth of a full ficus' leaf area.
      // Keep the textured trunk, ground contact and shadow at close range.
      const small=new Pack(saplings);
      small.smallCrown=true;
      lod[1].load(-1,small);
    }
    return lod;
  };
  const vegetation=[...bands(palms.filter(t=>!omit.has(t)),8),...bands(talls.filter(t=>!omit.has(t)),13),
    ...[0,1].flatMap(k=>bands(trees.filter((t,i)=>i%2===k&&t!==academy&&!youngFans.has(t)&&!omit.has(t)),k)),...bands(flat.filter(t=>!omit.has(t)),2)];
  const shade=new StreetShade(scene,cars.concat(covered,bays),vegetation);
  const arrivalProps=[...vegetation,shade];
  const S = (i, g, m, o) => new Scatter(scene, i, g, m, o), list = [
    ...vegetation,
    S(benches, new Shape().box(1.7, .05, .13, { at: [0, .45, -.16], color: '#7a5230' }).box(1.7, .05, .13, { at: [0, .45, 0], color: '#7a5230' }).box(1.7, .05, .13, { at: [0, .45, .16], color: '#7a5230' }).box(1.7, .13, .04, { at: [0, .66, .26], rot: [.2, 0, 0], color: '#7a5230' }).box(1.7, .13, .04, { at: [0, .84, .30], rot: [.2, 0, 0], color: '#7a5230' }).box(.06, .45, .42, { at: [-.7, .22, .03], color: '#23282a' }).box(.06, .45, .42, { at: [.7, .22, .03], color: '#23282a' }).build(), plain, { max: 140, cap: 200, shadow: true }),
    S(lamps, lamp, plain, { max: 320, cap: 900, rigid:city.atlas?.network }), S(lamps, head, headM, { max: 700, cap: 2500, rigid:city.atlas?.network }), S(lamps, pool, poolM, { max: 420, cap: 1200 }),
    S(beside(city.signals, .5), sig, lampsMaterial, { max: 260 }), S(beside(city.stops, 1.3), stop, plain, { max: 300, shadow: true }),
    ...models.flatMap(([k,g])=>{
      const l=cars.filter(c=>c.model===k);
      const near=S(l,g[0],carMat(g[0],night),{max:34,cap:40,shadow:true,step:6,rigid:true});
      const mid=S(l,g[1],carMat(g[1],night,false),{min:34,max:75,cap:200,shadow:true,step:6,rigid:true});
      if(PHONE)for(const row of [near,mid])carShadow(row.mesh,g[2],row);
      // Keep every LOD boundary on the same frame through turns and braking.
      const shell=parkedSilhouette(g[2]);
      const far=S(l,shell,carMat(shell,night,false),{min:75,max:480,cap:1200,step:6,rigid:true});
      if(k==='hatch'&&city.outerParking&&bays.length){
        // Reuse a single existing batch, up to two hatchbacks.
        const small=new Pack(bays);
        small.smallCrown=true;
        far.load(-1,small);
        // A shared view can jump here before the rolling scatter pass has
        // reached this model. Update its three linked ranges together, but
        // only for arrivals close enough to see the club parking clearly.
        const [u,v,U,V]=small.box;
        arrivalProps.push({update(x,z,force,yaw,half){
          if(x<u-120||x>U+120||z<v-120||z>V+120)return;
          near.update(x,z,force,yaw,half);
          mid.update(x,z,force,yaw,half);
          far.update(x,z,force,yaw,half);
        }});
      }
      near.nextDetail=mid; mid.nextDetail=far; mid.follows=far.follows=true;
      near.lowMax=mid.lowMin=26;
      near.step=mid.step=far.step=3;
      return [near,mid,far];
    }), shade];
  if(city.atlas?.network){
    // Reserve the heavy close-up cars for traffic and the original city.
    // Reuse two existing body meshes and their materials per occupied type.
    for(const [model,g]of models){
      const row=bays.filter(c=>c.model===model);
      if(!row.length)continue;
      const near=S(row,g[1],carMat(g[1],night,false),{max:29,cap:24,shadow:true,step:3,rigid:true});
      const far=S(row,g[2],carMat(g[2],night,false),{min:29,max:180,cap:100,step:3,rigid:true});
      near.nextDetail=far;far.follows=true;
      if(PHONE)carShadow(near.mesh,g[2],near);
      list.push(near,far);
      arrivalProps.push(near,far);
    }
  }
  const wallS = []; for (const w of city.walls) { if (w.seed !== undefined) continue; for (let i = 2; i < w.pts.length; i += 2) { const x = w.pts[i - 2], z = w.pts[i - 1], X = w.pts[i], Z = w.pts[i + 1], l = Math.hypot(X - x, Z - z); if (w.hedge) { const n = Math.max(1, Math.round(l)); for (let k = 0; k < n; k++) hedges.push({ x: x + (X - x) * (k + .5) / n, z: z + (Z - z) * (k + .5) / n, yaw: Math.atan2(X - x, -(Z - z)) + (k % 2) * Math.PI, s: 1, sy: .92 + r() * .16, sz: l / n }); } else wallS.push({ x: (x + X) / 2, z: (z + Z) / 2, yaw: Math.atan2(X - x, -(Z - z)), s: 1, sy: 1, sz: l }); } }
  list.push(S(wallS, new Shape().box(.3, 2.2, 1, { at: [0, 1.1, 0], color: '#e9dfcc' }).box(.44, .14, 1, { at: [0, 2.26, 0], color: '#cdbb9b' }).build(), plain, { max: 900, shadow: true }), S(hedges, hedge(30), leaf, { max: 45, cap: 500, shadow: true, step: 8 }), S(hedges, hedge(9), leaf, { min: 45, max: 420, cap: 3500, shadow: true }));
  await rest(); const G = buildGardens(scene, city, { leaf, bloom, lit: headM, clutter }); list.push(...G.scatters);
  // Do not wait a full scatter rotation for the low garden walls when
  // jumping directly to a district. Ordinary riding is unchanged.
  if(city.clubScreen?.length){
    // Share the medium-distance ivy batch all the way up to the wall.
    const screen=new Pack(city.clubScreen);
    screen.smallCrown=true;
    G.arrivalHedges[1].load(-1,screen);
  }
  arrivalProps.push(...G.arrivalHedges);
  if(city.atlas?.network){
    // Use the leaf shader's displacement bound only for leaf-card batches.
    for(const scatter of list){
      if(scatter.mesh?.material===leaf||scatter.mesh?.material===bloom)scatter.trimLeaves();
    }
  }
  list.push(new Kerbs(scene, city));
  const kerb=stream(offsets.kerb,77);
  for (const e of city.edges) { clutter.r=kerb(e); if (due()) await rest(); if (e.kind < 1 || e.kind > 5 || !city.main[e.a] || e.len < 24) continue; const q = clutter.r;
    for (let s = 10 + q() * 40; s < e.len - 9; s += 45 + q() * 70) { const p = e.path.at(s), k = q() < .5 ? 1 : -1, o = (e.w / 2 + .75) * k, x = p.x - p.dz * o, z = p.z + p.dx * o; if (e.mood !== VILLA && q() < .6 && (!e.axis||(!e.one||k>0)&&clearCorner(city,e,x,z)) && clear(x, z, 1) && !near(x, z, e) && !track(x, z) && city.open(x, z, x, z, .35)) clutter.byKerb(x, z, Math.atan2(p.dz * k, -p.dx * k)); }
    for (let s = q() * 40; s < e.len - 6; s += 50 + q() * 40) { const p = e.path.at(s), o = (q() - .5) * e.w * .5; if (!track(p.x - p.dz * o, p.z + p.dx * o)) clutter.put('lid', p.x - p.dz * o, p.z + p.dx * o, q() * 6, { y: .035 }); } }
  for (const t of cafes) clutter.cafe(t); for (const c of covered) clutter.put('car', c.x, c.z, c.yaw, { color: ['#ffffff', '#cfd3d8', '#b9a88c'][Math.floor(clutter.r() * 3)] });
  clutter.r=seeded(77+Math.imul(146311,0x6D2B79F5));
  const mm = mopedMat(), street = buildStreet(scene, city, time, lamps, clutter,reserved); list.push(await clutter.build(scene)); arrivalProps.push(clutter); if(city.selkStalls)arrivalProps.push({update(x,z,...view){
    if(Math.abs(x+5295)>146||Math.abs(z-2636)>120)return;
    for(const i of [1,6])street.scatters[i].update(x,z,...view);
  }});
  list.push(...street.scatters, ...tramway.scatters, S(mopeds, mopedShape(0), mm, { max: 13, cap: 24, shadow: true, step: 3 }), S(mopeds, mopedShape(1), mm, { min: 13, max: 95, cap: 160, shadow: true, step: 3 })); return { arrivalProps, guards: G.guards, clutter: clutter.list, parked: cars, wires: tramway.wires, carts: street.carts, benches: benches.concat(city.mallBenches||[]), shiny: list.flatMap(l => l.mesh.material).filter(m => m.userData.u), scatters: list, light: () => { headM.emissiveIntensity = night.value * 5; } };
}
/** A step-through moped, as they lean along every pavement. The panels take the instance colour. */
/** The moped, modelled by scripts/blender/moped.py: whole, and simpler for further away. */
const MOPED = {};
export const mopedsReady = (async () => {
  const b = await (await grab(new URL('../assets/moped.bin', import.meta.url).href)).arrayBuffer(), n = new Uint32Array(b, 0, 1)[0], h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
  for (const [k, [o, N, I, s]] of Object.entries(h)) {
    const a = 4 + n + o, q = new Int16Array(b, a, N * 4), nr = new Int8Array(b, a + N * 8, N * 4), c = new Uint8Array(b, a + N * 12, N * 4), P = new Float32Array(N * 3), D = new Int8Array(N * 4), C = new Uint8Array(N * 3), T = new Uint8Array(N); for (let i = 0; i < N; i++) { for (let j = 0; j < 3; j++) { P[i * 3 + j] = q[i * 4 + j] * s; D[i * 4 + j] = nr[i * 4 + j]; C[i * 3 + j] = c[i * 4 + j]; } T[i] = c[i * 4 + 3]; }
    const g = MOPED[k] = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(D, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(C, 3, true)); g.setAttribute('aTint', new THREE.BufferAttribute(T, 1, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(b, a + N * 16, I), 1));
  }
})(); mopedsReady.catch(() => {});
export function mopedShape(lod) { const a = MOPED['moped' + lod], g = new THREE.BufferGeometry(); for (const k in a.attributes) g.setAttribute(k, a.attributes[k]); return g.setIndex(a.index); }
/** Enamel, bright steel and rubber told apart by their own colour; road dust low down. */
export function mopedMat() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: 0, side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    s.vertexShader = 'attribute float aTint;varying vec4 vPart;\n' + s.vertexShader.replace('#include <color_vertex>', `#include <color_vertex>
      #ifdef USE_INSTANCING_COLOR
        vColor.rgb=mix(color.rgb,instanceColor.rgb*color.rgb,aTint);
      #endif
      vPart=vec4(position,aTint);`);
    s.fragmentShader = 'varying vec4 vPart;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float pale=max(vColor.r,max(vColor.g,vColor.b)),grey=1.-smoothstep(.02,.12,(pale-min(vColor.r,min(vColor.g,vColor.b)))/max(pale,.01)),steel=grey*(1.-vPart.w)*smoothstep(.12,.28,pale);
      float dust=smoothstep(.55,.02,vPart.y)*(.35+.65*fract(sin(dot(floor(vPart.xyz*90.),vec3(12.9,78.2,37.7)))*43758.5));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.21,.17,.125),dust*.38);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(.62,.26,vPart.w),.24,steel)+dust*.3;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=steel*.9*(1.-dust*.5);');
  };
  return m;
}
/** An open helmet with its peak; the middle is the middle of the head. */
export function helmet() { return new Shape().add(new THREE.SphereGeometry(.142, 18, 10, 0, 6.2832, 0, 1.5), { at: [0, .03, 0], scale: [.92, 1.04, 1.1], tint: 1 }).add(new THREE.CylinderGeometry(.142, .132, .11, 16, 1, true, -2.04, 4.08), { at: [0, -.015, 0], scale: [.92, 1, 1.1], tint: 1 }).torus(.142, .008, { at: [0, .038, 0], rot: [Math.PI / 2, 0, 0], scale: [.92, 1.1, 1], color: '#17181a' }, 5, 20).box(.17, .012, .07, { at: [0, .055, -.165], rot: [.18, 0, 0], color: '#17181a' }).build(); }
export const MOPEDS = ['#a3221c', '#1f4e86', '#1c1d20', '#c9c7c0', '#2c6a4a', '#d08a1e', '#5a6066'].map(c => new THREE.Color(c));
/** Which cars one meets: name, body, taxi livery. */
export const FLEET = [['taxi', 'sedan', 'petit'], ['uno', 'box', 'petit'], ['box', 'box', ''], ['grand', 'lodgy', 'grand'], ['sedan', 'sedan', ''], ['hatch', 'hatch', ''], ['van', 'van', ''], ['suv', 'suv', '']];
const GRAND = new THREE.Color('#efeee9');
export function pick(r, taxi) { if (taxi) return r() < .82 ? { model: r() < .62 ? 'taxi' : 'uno', color: TAXI, taxi } : { model: 'grand', color: GRAND, taxi }; const q = r(), c = CARS[Math.floor(r() * CARS.length)]; return { model: q < .34 ? 'sedan' : q < .58 ? 'hatch' : q < .68 ? 'box' : q < .84 ? 'suv' : 'van', color: q > .84 && r() < .6 ? CARS[0] : c }; }
