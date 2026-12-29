// Small tools for making things out of code: merged shapes with painted corners, ribbons, instances near the rider.
import * as THREE from '../vendor/three.module.js';

/** Collects primitive shapes into one geometry. `tint` = 1 lets the instance colour replace the paint. */
export class Shape {
  constructor() { this.p = []; this.n = []; this.c = []; this.t = []; this.m = []; this.stack = [new THREE.Matrix4()]; }
  add(geo, { at = [0, 0, 0], rot = [0, 0, 0], scale = 1, color = '#ffffff', tint = 0, move = 0 } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(), s = Array.isArray(scale) ? scale : [scale, scale, scale];
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...s));
    g.applyMatrix4(m); const P = g.attributes.position.array, N = g.attributes.normal.array, c = new THREE.Color(color);
    for (let i = 0; i < P.length; i += 3) { this.p.push(P[i], P[i + 1], P[i + 2]); this.n.push(N[i], N[i + 1], N[i + 2]); this.c.push(c.r, c.g, c.b); this.t.push(tint); this.m.push(move); }
    return this;
  }
  box(w, h, d, o) { return this.add(new THREE.BoxGeometry(w, h, d), o); }
  cyl(r1, r2, h, n, o) { return this.add(new THREE.CylinderGeometry(r1, r2, h, n), o); }
  ball(r, o, n = 10) { return this.add(new THREE.SphereGeometry(r, n, Math.max(4, n * .7 | 0)), o); }
  cone(r, h, n, o) { return this.add(new THREE.ConeGeometry(r, h, n), o); }
  torus(r, t, o, a = 6, b = 24, arc = Math.PI * 2) { return this.add(new THREE.TorusGeometry(r, t, a, b, arc), o); }
  /** A round bar through the given points. */
  tube(pts, r, o, seg = 0, n = 7) {
    const v = pts.map(p => new THREE.Vector3(...p)), curve = v.length === 2 ? new THREE.LineCurve3(v[0], v[1]) : new THREE.CatmullRomCurve3(v);
    return this.add(new THREE.TubeGeometry(curve, seg || (v.length === 2 ? 1 : v.length * 5), r, n), o);
  }
  build() {
    const g = new THREE.BufferGeometry(), a = (n, arr, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(arr, k));
    a('position', this.p, 3); a('normal', this.n, 3); a('color', this.c, 3); a('aTint', this.t, 1); a('aMove', this.m, 1); return g;
  }
}

/** Shapes that never move and share a material, sent to the card in one go. What is out of view, or further off than userData.reach, is skipped.
 * tiles: [shape, matrix?]. */
export function batch(tiles, mat) {
  let v = 0, n = 0; const ids = new Map(); for (const [g] of tiles) { if (ids.has(g)) continue; ids.set(g, -1); v += g.attributes.position.count; n += g.index ? g.index.count : 0; }
  const b = new THREE.BatchedMesh(tiles.length, v, n, mat), I = new THREE.Matrix4(); b.sortObjects = false; b.at = []; const c = new THREE.Vector3();
  const box = new THREE.Box3(), ball = new THREE.Sphere(); for (const [g, m] of tiles) { let G = ids.get(g); if (G < 0) { g.computeBoundingBox(); g.computeBoundingSphere(); ids.set(g, G = b.addGeometry(g)); b.getBoundingBoxAt(G, box); } const id = b.addInstance(G); b.setMatrixAt(id, m || I); b.getBoundingSphereAt(G, ball); b.boundingSphere ? b.boundingSphere.union(ball.clone().applyMatrix4(m || I)) : b.boundingSphere = ball.clone().applyMatrix4(m || I); const s = g.boundingSphere, k = m ? m.getMaxScaleOnAxis() : 1; c.copy(s.center); if (m) c.applyMatrix4(m); b.at.push([c.x, c.z, s.radius * k, g.boundingBox.max.y*k+(m?.elements[13]||0)]); g.dispose(); }
  b.frustumCulled = false; Batches.push(b); batch.done?.(b); return b;
}
/** Hands a shape to the graphics card right away, so that the city is never in memory twice while it is being built. */
export function early(renderer) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(), to = new THREE.WebGLRenderTarget(1, 1), flat = new THREE.MeshBasicMaterial(); cam.position.y = 9000; cam.lookAt(0, 1e5, 0); cam.updateMatrixWorld();
  return m => { const mat = m.material, was = renderer.getRenderTarget(); release(m.geometry); m.material = flat; scene.add(m); renderer.setRenderTarget(to); renderer.render(scene, cam); renderer.setRenderTarget(was); scene.remove(m); m.material = mat; };
}
const Batches = [];
/** Joins the parts of the monuments that share a material. Small ones (userData.fine) are left out from afar. */
export function gather(root, reach) {
  root.updateMatrixWorld(true); const sets = new Map(), gone = [], back = new THREE.Matrix4().copy(root.matrixWorld).invert(), M = new THREE.Matrix4(), W = new THREE.Matrix4();
  root.traverse(o => { if (!o.isMesh || o.isBatchedMesh || o.instanceColor || Array.isArray(o.material) || !o.visible || !o.material.customProgramCacheKey().startsWith('surface')) return; const g = o.geometry, k = [o.material.uuid, !!g.index, !!o.userData.fine, o.castShadow, o.renderOrder, Object.keys(g.attributes).sort().join()].join('|'); let s = sets.get(k); if (!s) sets.set(k, s = { mat: o.material, o, list: [] }); W.multiplyMatrices(back, o.matrixWorld); if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); s.list.push([g, M.clone().premultiply(W)]); } else s.list.push([g, W.clone()]); gone.push(o); });
  for (const o of gone) o.removeFromParent(); for (const { mat, o, list } of sets.values()) { const b = batch(list, mat); b.castShadow = o.castShadow; b.receiveShadow = o.receiveShadow; b.renderOrder = o.renderOrder; if (o.userData.fine) b.userData.reach = reach; root.add(b); }
}
/** Leaves out the tiles of small things that are too far off to be seen. */
export function near(x, z, deadline = Infinity, cursor = { batch:0, item:0 }) {
  const tiny = .004/Scatter.reach;
  for (;cursor.batch<Batches.length;cursor.batch++) {
    const b = Batches[cursor.batch];
    // At street height a horizontal surface foreshortens with the square
    // of distance. At 400 m even a ten metre road spans <0.1 px in depth.
    // Keep the skyline, elevated views and the sea at their original range.
    const street=useWalls && b.material.userData.pools;
    const R=Math.min(b.userData.reach || Infinity,street?980:Infinity)*Scatter.reach;
    while (cursor.item < b.at.length) {
      const i = cursor.item++, [X,Z,q,top] = b.at[i], d2 = (X-x)**2+(Z-z)**2;
      const on = d2 < (R+q)**2 && d2*tiny*tiny < q*q &&
        !(useWalls && (street || b.userData.blocks) && d2>300**2 && occludedBlock(X-x,Z-z,q,top,d2));
      if (b.getVisibleAt(i) !== on) b.setVisibleAt(i,on);
      if (!(cursor.item%64) && performance.now()>=deadline) return cursor;
    }
    cursor.item = 0;
  }
  return null;
}

/** Bound stalled requests as well as downloads stalled after the headers.
 * Native timeout signals release themselves once the response is gone. */
export async function grab(url, tries = 3) {
  for(let i=1;;i++){
    try{
      const signal=globalThis.AbortSignal?.timeout?.(45000);
      const r=await fetch(url,{signal});
      if(r.ok)return r;
      throw new Error(url+': '+r.status);
    }catch(e){
      if(i>=tries || e.name==='TimeoutError')throw e;
      await new Promise(f=>setTimeout(f,350*i*i));
    }
  }
}

/** Reads the shapes made in Blender (scripts/blender) from one packed file. */
export async function models(url) {
  const r = await grab(url), b = await r.arrayBuffer(), n = new Uint32Array(b, 0, 1)[0], head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), out = {};
  for (const [name, [at, N, I, s]] of Object.entries(head)) {
    const o = 4 + n + at, p = new Int16Array(b, o, N * 4), q = new Int8Array(b, o + N * 8, N * 4), c = new Uint16Array(b, o + N * 12, N * 4), P = new Float32Array(N * 3), C = new Uint16Array(N * 3), T = new Uint8Array(N), M = new Int8Array(N * 4); for (let i = 0; i < N; i++) { for (let k = 0; k < 3; k++) { P[i * 3 + k] = p[i * 4 + k] * s; C[i * 3 + k] = c[i * 4 + k]; M[i * 4 + k] = q[i * 4 + k]; } T[i] = q[i * 4 + 3] * 2; }
    const g = out[name] = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(M, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(C, 3, true)); g.setAttribute('aTint', new THREE.BufferAttribute(T, 1, true)); g.setIndex(new THREE.BufferAttribute(N < 65536 ? new Uint16Array(b, o + N * 20, I).slice() : new Uint32Array(b, o + N * 20, I).slice(), 1));
  }
  return out;
}

/** Painted material that understands aTint, and runs `move` (GLSL) on the vertex before it is placed. */
export function paint({ move = '', uniforms = {}, types = {}, vary = '', lit = '', ...o } = {}) {
  const m = new THREE.MeshStandardMaterial({ roughness: .75, vertexColors: true, ...o });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = 'attribute float aTint;attribute float aMove;' + Object.entries(uniforms).map(([k]) => `uniform ${types[k] || 'float'} ${k};`).join('') + vary + '\n' + s.vertexShader
      .replace('#include <color_vertex>', `#include <color_vertex>
        #ifdef USE_INSTANCING_COLOR
          vColor.rgb = mix(color.rgb, instanceColor.rgb * color.rgb, aTint);
        #endif`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + move);
    if (lit) s.fragmentShader = vary + '\n' + s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + lit);
  };
  m.customProgramCacheKey = () => 'paint' + move + lit; return m;
}

// Pack transforms are immutable. Allocate row numbers rather than keeping
// references to unloaded neighbourhoods. On exhaustion, fall back to writes.
let nextRow=1;
/** Copies packed tight: seven numbers each, sorted by square of the city, with the [first, last] of every square. */
export class Pack {
  constructor(items, cell = 60) {
    const key = t => Math.floor(t.x / cell) * 4096 + Math.floor(t.z / cell), n = items.length, K = new Float64Array(n), O = new Uint32Array(n); for (let i = 0; i < n; i++) { K[i] = key(items[i]); O[i] = i; } O.sort((a, b) => K[a] - K[b]); this.n = n; this.cell = cell;
    this.firstRow=nextRow+n<=0xffffffff?nextRow:0;
    if(this.firstRow)nextRow+=n;
    const d = this.data = new Float32Array(n * 7), col = this.tint = items[0]?.color ? new Uint8Array(n * 3) : null, B = this.box = [1e9, 1e9, -1e9, -1e9]; this.cells = new Map();
    for (let i = 0; i < n; i++) { const o = O[i], t = items[o], s = t.s || 1, q = i * 7; d[q] = t.x; d[q + 1] = t.y || 0; d[q + 2] = t.z; d[q + 3] = t.yaw || 0; d[q + 4] = s; d[q + 5] = t.sy || s; d[q + 6] = t.sz || s; if (col) { col[i * 3] = Math.min(255, Math.sqrt(t.color.r) * 255 + .5); col[i * 3 + 1] = Math.min(255, Math.sqrt(t.color.g) * 255 + .5); col[i * 3 + 2] = Math.min(255, Math.sqrt(t.color.b) * 255 + .5); } if (t.x < B[0]) B[0] = t.x; if (t.z < B[1]) B[1] = t.z; if (t.x > B[2]) B[2] = t.x; if (t.z > B[3]) B[3] = t.z; const c = this.cells.get(K[o]); if (c) c[1] = i + 1; else this.cells.set(K[o], [i, i + 1]); }
  }
  static of(items, cell) { let m = packs.get(items); if (!m) packs.set(items, m = {}); return m[cell] ||= new Pack(items, cell); }
}
const packs = new WeakMap(), SQ = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2);
// A conservative horizon for small street details. Test a fan of rays
// against the existing city height map once per 3 m, not once per object.
// Leave gaps open around corners and never use this for the skyline.
const rays=128, tau=2*Math.PI;
const wall=new Uint8Array(rays), behind=new Uint8Array(rays);
const rayX=Float32Array.from(wall,(_,i)=>Math.cos(i*tau/rays));
const rayZ=Float32Array.from(wall,(_,i)=>Math.sin(i*tau/rays));
let prevX=Infinity, prevZ=Infinity, useWalls=false, rayCursor=rays;
export function streetHorizon(city,x,z,enabled) {
  useWalls=enabled;
  if(!enabled)return;
  // Keep the last complete horizon until all four sectors are ready.
  // Never reuse it across a teleport or scenery runs at another site.
  const travel=(x-prevX)**2+(z-prevZ)**2;
  const jumped=travel>16**2;
  if(jumped || rayCursor===rays) {
    if(travel<9)return;
    prevX=x; prevZ=z;
    rayCursor=0;
  }
  const end=jumped ? rays : Math.min(rays,rayCursor+16);
  for(;rayCursor<end;rayCursor++){
    const dx=rayX[rayCursor], dz=rayZ[rayCursor];
    wall[rayCursor]=255;
    for(let d=9;d<85;d+=4) if(city.roof(prevX+dx*d,prevZ+dz*d)>=12) {
      wall[rayCursor]=d;
      break;
    }
  }
  if(rayCursor!==rays)return;
  for(let i=0;i<rays;i++) {
    let edge=0;
    for(let j=-4;j<=4;j++) edge=Math.max(edge,wall[(i+j)&127]);
    behind[i]=edge;
  }
}
// A whole block may disappear only if its highest corner is below
// the line from a 5 m eye to a continuous 12 m wall. Expand the angle
// on each side for travel between checks. Preserve open views and towers.
export function occludedBlock(x,z,r,top,d2){
  if(!useWalls)return false;
  const d=Math.sqrt(d2), front=d-r-24;
  if(front<215 || top>68)return false;
  const h=Math.round(Math.atan2(z,x)*rays/tau);
  const spread=Math.ceil(Math.asin((r+24)/d)*rays/tau);
  const limit=Math.min(100,front*7/Math.max(7,top)-12);
  for(let j=h-spread;j<=h+spread;j++)if(behind[j&127]>=limit)return false;
  return true;
}
export function hiddenByWall(x,z,d) {
  if(!useWalls || d<34 || d>170)return false;
  const edge=behind[Math.round(Math.atan2(z,x)*rays/tau)&127];
  return edge<255 && d>edge+18;
}

// A hidden scatter can go through several updates before the renderer
// consumes its dirty rows. Retain the union until Three clears the ranges.
function queueRows(attribute,first,end){
  if(first>=end)return;
  const start=first*attribute.itemSize,stop=end*attribute.itemSize;
  const pending=attribute.updateRanges[0];
  if(pending){
    const high=Math.max(stop,pending.start+pending.count);
    pending.start=Math.min(start,pending.start);
    pending.count=high-pending.start;
  }else attribute.addUpdateRange(start,stop-start);
  attribute.needsUpdate=true;
}

// Some nearby cornices, balcony rails and mouldings must stay available
// for shadows even behind the rider. At draw time shorten just the visible
// pass to the last instance touching the exact camera frustum. No repacking
// of rows, no new uploads. Animated meshes need a local displacement bound.
const rigidView=new THREE.Matrix4(), rigidFrustum=new THREE.Frustum();
const rigidMatrix=new THREE.Matrix4(), rigidSphere=new THREE.Sphere();
export function trimRigid(mesh,padding=0){
  if(!mesh.geometry.boundingSphere)mesh.geometry.computeBoundingSphere();
  const visible=i=>{
    mesh.getMatrixAt(i,rigidMatrix);
    rigidSphere.copy(mesh.geometry.boundingSphere);
    rigidSphere.radius+=padding;
    rigidSphere.applyMatrix4(rigidMatrix);
    rigidSphere.radius+=.05;
    return rigidFrustum.intersectsSphere(rigidSphere);
  };
  let count;
  mesh.onBeforeRender=(renderer,scene,camera)=>{
    count=mesh.count;
    if(!count || !camera.isPerspectiveCamera || camera.isArrayCamera)return;
    rigidView.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
      .multiply(mesh.matrixWorld);
    rigidFrustum.setFromProjectionMatrix(rigidView,camera.coordinateSystem,camera.reversedDepth);
    while(mesh.count){
      const p=mesh.infill;
      if(p && mesh.count<=p.end && mesh.count>p.start && (!p.start||!visible(p.start-1))){
        mesh.count=Math.max(0,p.start-1);
        continue;
      }
      if(visible(mesh.count-1))break;
      mesh.count--;
    }
  };
  mesh.onAfterRender=()=>{ mesh.count=count; };
}

/** Many copies of one thing, of which only those near the camera are drawn. items: {x,z,y?,yaw?,s?,color?}, or 'live' when they come and go by the square (load, drop). */
export class Scatter {
  constructor(scene, items, geo, mat, { min = 0, max = 300, cap = 4000, shadow = false, cast = 64, cell = 60, step = 18, rigid = false } = {}) {
    if(!geo.boundingSphere) geo.computeBoundingSphere();
    this.extent=geo.boundingSphere.radius+geo.boundingSphere.center.length();
    Object.assign(this, { min, max, step, cell, cast }); const live = items === 'live', P = live ? null : Pack.of(items, cell), col = live || !!P.tint; this.packs = new Map(live ? [] : [[0, P]]); this.live = live;
    this.cap = live ? cap : Math.min(cap, P.n); this.mesh = new THREE.InstancedMesh(geo, mat, Math.max(1, this.cap)); this.mesh.frustumCulled = false; this.caster=this.mesh; this.mesh.castShadow = shadow; this.mesh.receiveShadow = shadow; this.mesh.count = 0; this.mesh.renderOrder = 10;
    this.rows=new Uint32Array(this.cap);
    if (col) this.mesh.setColorAt(0, new THREE.Color(1, 1, 1));
    // only the copies close enough to matter are drawn into the shadow map; update() puts those first
    const m = this.mesh; let all = 0; this.all = 0; m.onBeforeShadow = () => { all = m.count; m.count = this.short ? this.all : Math.min(all, this.close); }; m.onAfterShadow = () => { m.count = all; }; this.close = 0;
    if(rigid){trimRigid(m);this.fringe=[];}
    scene.add(this.mesh); this.last = null;
  }
  // SWAY in plants.js moves a vertex by at most
  // 5 * hypot(.068,.058,.014) in model space, before instance scaling.
  trimLeaves(){
    if(this.fringe)return;
    this.plant=true;
    this.fringe=[];
    trimRigid(this.mesh,.46);
  }
  load(k, pack) { this.packs.set(k, pack); this.last = null; }
  drop(k) { if (this.packs.delete(k)) this.last = null; }
  /** yaw: where the camera looks; half: half its width of view. Copies behind it are left out unless they are near enough to throw a shadow. */
  update(x, z, force, yaw = null, half = 1) {
    const L = this.last; if (!force && this.reach === Scatter.reach && L && Math.hypot(x - L[0], z - L[1]) < this.step && (yaw === null || L[2] !== null && Math.abs(Math.atan2(Math.sin(yaw - L[2]), Math.cos(yaw - L[2]))) < .2)) return false; if (L) { L[0] = x; L[1] = z; L[2] = yaw; } else this.last = [x, z, yaw];
    this.reach = Scatter.reach;
    // Shorten the sun pass for small details without truncating the
    // visible population. Tall trees still cast from outside the view.
    const K=Scatter.reach;
    const local=K<=.6 ? this.lowCast ?? (this.facade?23:this.extent<3?22:this.extent<7?30:48) : Infinity;
    const min=K<=.6 ? this.lowMin ?? this.min : this.min;
    const max=K<=.6 ? this.lowMax ?? this.max : this.max;
    const c = this.cell, r = Math.max(this.floorRange || 0, max * K), lo = min * K, e = this.mesh.instanceMatrix.array, col = this.mesh.instanceColor?.array, S = this.caster.castShadow ? Math.min(this.cast,local) : 30, C = c * .71, short = this.short = r <= S && yaw !== null, fx = Math.sin(yaw), fz = -Math.cos(yaw), cone = Math.cos(half + (K<=.6?.245:.32)), late = this.late ||= []; let n = 0; late.length = 0;
    // A draw can only drop a contiguous suffix. Put likely off-axis
    // objects there, preserving selection under a hard cap. The
    // estimate never rejects anything: trimRigid checks the current camera
    // against every omitted instance, even mid-turn between update calls.
    const fringe=yaw!==null && half<1.46 && this.fringe;
    const edge=fringe?Math.cos(half+.13):0;
    let limit=this.cap;
    const mobileTrim=this.facade && K<1;
    const h=half+.24,cosH=Math.cos(h),sinH=Math.sin(h);
    const r2=r*r,s2=S*S,cell2=C*C,outer=(r+C)**2;
    const inner=Math.max(0,Math.max(S,lo)-C)**2;
    const rows=this.rows;
    let first=this.cap,end=0,firstColor=this.cap,endColor=0;
    const set=(pack,k)=>{
      const id=pack.firstRow?pack.firstRow+k:0;
      if(!id||rows[n]!==id){
        const d=pack.data,q=k*7;
        place(e,n,d[q],d[q+1],d[q+2],d[q+3],d[q+4],d[q+5],d[q+6]);
        rows[n]=id;
        if(!end)first=n;
        end=n+1;
      }
      // Shop stock changes tint without changing the placement.
      if(col&&pack.tint){
        const tint=pack.tint,c=k*3,i=n*3;
        const r=SQ[tint[c]],g=SQ[tint[c+1]],b=SQ[tint[c+2]];
        if(col[i]!==r||col[i+1]!==g||col[i+2]!==b){
          col[i]=r;col[i+1]=g;col[i+2]=b;
          if(!endColor)firstColor=n;
          endColor=n+1;
        }
      }
      n++;
    };
    if(this.infill)this.mesh.infill=null;
    for (let far = 0; far < 2; far++) {
      if (far && r <= S) break;
      // The middle tree band has a solid trunk but its sparse additions
      // must not extend the shadow prefix or reactivate a camera-culled
      // suffix. Put those rows immediately after the prefix.
      if(far && this.infill && n<this.cap){
        const p=this.infill, stop=Math.min(n+p.limit,this.cap), reach=Math.min(r,108);
        p.start=n;
        for(let k=0;k<p.n&&n<stop;k++){
          const X=p.data[k*7]-x,Z=p.data[k*7+2]-z,d=X*X+Z*Z;
          if(d>reach*reach||yaw!==null&&X*fx+Z*fz<Math.sqrt(d)*cone-14)continue;
          set(p,k);
        }
        if(n>p.start){p.end=n;this.mesh.infill=p}
      }
      const R = far ? r : Math.min(r, S); for (const P of this.packs.values()) { const B = P.box; if (x + R < B[0] || x - R > B[2] || z + R < B[1] || z - R > B[3]) continue; const D7 = P.data, i1 = Math.floor(Math.min(x + R, B[2]) / c), j0 = Math.floor(Math.max(z - R, B[1]) / c), j1 = Math.floor(Math.min(z + R, B[3]) / c); for (let i = Math.floor(Math.max(x - R, B[0]) / c); i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const l=P.cells.get(i*4096+j);
      if(!l || n>=limit)continue;
      if(far){
        const X=(i+.5)*c-x,Z=(j+.5)*c-z,d2=X*X+Z*Z;
        if(d2>outer || (d2<inner&&!P.smallCrown))continue;
        // Dot product against the cone widened by the cell's angular
        // radius. For a wide lens keep any cell wrapping past 180°.
        if(yaw!==null && d2>cell2 && (h<=Math.PI*.5 || (h<Math.PI && d2*sinH*sinH>cell2))
           && X*fx+Z*fz < cosH*Math.sqrt(d2-cell2)-sinH*C)continue;
      }
      for(let k=l[0];k<l[1] && n<limit;k++){
        const q=k*7,X=D7[q]-x,Z=D7[q+2]-z,d2=X*X+Z*Z;
        if(d2>r2 || (d2>s2)!==(far===1))continue;
        const d=Math.sqrt(d2);
        if (K<1 && useWalls && d>34 && d<170 && Math.abs(D7[q+1])<8 &&
            this.extent*Math.max(Math.abs(D7[q+4]),D7[q+5],Math.abs(D7[q+6]))<6 && hiddenByWall(X,Z,d)) continue;
        if (mobileTrim) {
          // A cornice 18 m overhead never needs its closest mesh. Allow
          // generous overlap at corners and retain two-sided railings.
          const h=D7[q+1]-1.6;
          const range=(d*d+h*h)*(K<=.6?1.44:1.12);
          if(range>r*r || range<lo*lo) continue;
          if (!this.twoSided && d>8 &&
              X*Math.sin(D7[q+3])-Z*Math.cos(D7[q+3])>6) continue;
        } else if (d<lo&&!P.smallCrown) continue; // A cell can straddle the view edge. Keep a travel margin between updates.
        if (yaw !== null && (far || short || !this.caster.castShadow) && X * fx + Z * fz < d * cone - (short ? 5 : this.step + (K<=.6 && this.extent<3?3:5))) {
          if (short && this.caster.castShadow) late.push(P, k);
          continue;
        }
        if(fringe && X*fx+Z*fz < d*edge-2){
          fringe.push(P,k);
          limit--;
        }else set(P,k);
      }
    } }
    // Preserve the near prefix read by the shadow pass. Keep the queue
    // local to one update so it cannot retain unloaded district packs.
    if(fringe && fringe.length){
      for(let j=0;j<fringe.length;j+=2)set(fringe[j],fringe[j+1]);
      fringe.length=0;
      limit=this.cap;
    }
    if (!far) this.close = n;
    }
    // With no ordinary visible row, keep the draw dormant.
    if(this.infill && this.mesh.infill && !this.infill.start && n===this.infill.end)n=0;
    const seen = n; if (this.caster.castShadow) for (let i = 0; i < late.length && n < this.cap; i += 2) set(late[i],late[i+1]);
    const m = this.mesh; this.all = n; m.count = short ? seen : n; m.visible = n > 0 && !this.hidden;
    queueRows(m.instanceMatrix,first,end);
    if(col)queueRows(m.instanceColor,firstColor,endColor);
    return true;
  }
}
/** Hands a finished shape to the graphics card and lets go of the copy in memory. */
const small = new WeakMap(); // directions fit in a quarter of the space
export function release(g) { if (!g.boundingSphere) g.computeBoundingSphere(); const N = g.attributes.normal; if (N && N.itemSize === 3 && N.array instanceof Float32Array && !N.isInstancedBufferAttribute) { let q = small.get(N); if (!q) { const a = N.array, n = a.length / 3, o = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) o[i * 4 + k] = Math.round(Math.max(-1, Math.min(1, a[i * 3 + k])) * 127); small.set(N, q = new THREE.BufferAttribute(o, 4, true)); } g.setAttribute('normal', q); }
  for (const a of [...Object.values(g.attributes), g.index]) if (a && !a.isInstancedBufferAttribute && a.array) a.onUpload(a === g.index ? function () { this.array = new this.array.constructor(0); } : function () { this.array = null; }); }
/** How far detail reaches, set by the picture quality. */
Scatter.reach = 1;
/** Writes one instance matrix. yaw 0 faces north (-z) and grows clockwise, as on a compass. */
export function place(e, n, x, y, z, yaw, sx = 1, sy = sx, sz = sx) { const c = Math.cos(yaw), s = Math.sin(yaw), o = n * 16; e[o] = c * sx; e[o + 1] = 0; e[o + 2] = s * sx; e[o + 3] = 0; e[o + 4] = 0; e[o + 5] = sy; e[o + 6] = 0; e[o + 7] = 0; e[o + 8] = -s * sz; e[o + 9] = 0; e[o + 10] = c * sz; e[o + 11] = 0; e[o + 12] = x; e[o + 13] = y; e[o + 14] = z; e[o + 15] = 1; }

/** A compact list of numbers that grows as needed. */
class Grow {
  constructor(K, n = 384) { this.a = new K(n); this.length = 0; }
  need(k) { const n = this.length + k; if (n > this.a.length) { const b = new this.a.constructor(Math.max(n, Math.ceil(this.a.length * 1.6))); b.set(this.a); this.a = b; } }
  two(a, b) { this.need(2); const n = this.length; this.a[n] = a; this.a[n + 1] = b; this.length = n + 2; }
  three(a, b, c) { this.need(3); const n = this.length; this.a[n] = a; this.a[n + 1] = b; this.a[n + 2] = c; this.length = n + 3; }
  done() { const o = this.a.slice(0, this.length); this.a = null; return o; }
}
// Shared perimeter for the constant-coordinate junction fills. The six
// outer ears and four inner triangles have the original twelve edges.
const circle12=Array.from({length:12},(_,i)=>{
  const t=i/12*Math.PI*2;
  return [Math.cos(t),Math.sin(t)];
});
/** Flat strips and patches lying on the ground, gathered per square of the city so the camera can skip most of them. */
export class Flat {
  constructor(tile = 260) { this.tile = tile; this.t = new Map(); }
  bin(x, z) { const k = Math.floor(x / this.tile) + ',' + Math.floor(z / this.tile); let b = this.t.get(k); if (!b) this.t.set(k, b = { p: new Grow(Float32Array), a: new Grow(Float32Array), i: new Grow(Uint32Array) }); return b; }
  /** A strip along a line, from half-width l on the left to r on the right. Mitred at the bends. */
  ribbon(pts, l, r = l, s0 = 0, left = 0, right = 1, pitch = 1) {
    const n = pts.length / 2, b = this.bin(pts[0], pts[1]), base = b.p.length / 3; let s = s0;
    for (let i = 0; i < n; i++) {
      const x = pts[i * 2], z = pts[i * 2 + 1]; let ax, az, bx, bz; if (i) { ax = x - pts[i * 2 - 2]; az = z - pts[i * 2 - 1]; const d = Math.hypot(ax, az) || 1; s += d * pitch; ax /= d; az /= d; } if (i < n - 1) { bx = pts[i * 2 + 2] - x; bz = pts[i * 2 + 3] - z; const d = Math.hypot(bx, bz) || 1; bx /= d; bz /= d; }
      if (!i) { ax = bx; az = bz; } if (i === n - 1) { bx = ax; bz = az; }
      let nx = -(az + bz), nz = ax + bx; const d = Math.hypot(nx, nz) || 1; nx /= d; nz /= d; const k = Math.min(1.8, 1 / Math.max(.4, nx * -az + nz * ax));
      b.p.three(x - nx * l * k, 0, z - nz * l * k); b.p.three(x + nx * r * k, 0, z + nz * r * k); b.a.two(s, left); b.a.two(s, right);
      if (i) { const q = base + i * 2; b.i.three(q - 2, q - 1, q); b.i.three(q - 1, q + 1, q); }
    }
  }
  disc(x, z, r, n = 12, flat = false) {
    if(flat&&n===12&&r>0){
      const b=this.bin(x,z),c=b.p.length/3;
      for(let i=0;i<12;i++){
        const d=circle12[i];
        b.p.three(x+d[0]*r,0,z+d[1]*r);
        b.a.two(0,.5);
      }
      for(let i=0;i<12;i+=2)b.i.three(c+i,c+(i+2)%12,c+i+1);
      b.i.three(c,c+4,c+2);b.i.three(c+4,c+8,c+6);
      b.i.three(c+8,c,c+10);b.i.three(c,c+8,c+4);
      return;
    }
    const b = this.bin(x, z), c = b.p.length / 3; b.p.three(x, 0, z); b.a.two(0, flat ? .5 : 0); for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; b.p.three(x + Math.cos(t) * r, 0, z + Math.sin(t) * r); b.a.two(0, flat ? .5 : 1); b.i.three(c, c + 1 + (i + 1) % n, c + 1 + i); } }
  poly(rings) {
    const b = this.bin(rings[0][0], rings[0][1]), v = rings.map(r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push(new THREE.Vector2(r[i], r[i + 1])); return o; }), c = b.p.length / 3;
    const outer = v[0]; if (THREE.ShapeUtils.isClockWise(outer)) outer.reverse(); for (const h of v.slice(1)) if (!THREE.ShapeUtils.isClockWise(h)) h.reverse();
    for (const r of v) for (const q of r) { b.p.three(q.x, 0, q.y); b.a.two(0, 0); }
    for (const f of THREE.ShapeUtils.triangulateShape(outer, v.slice(1))) b.i.three(c + f[0], c + f[2], c + f[1]);
  }
  /** One shape a tile. Places are kept as whole numbers where that is exact enough. s: true or 'along' keeps how far along and across every point lies, 'edge' only across (as the height), false neither. */
  geos(s = true) {
    const g = [], all = [...this.t.values()].filter(b => b.i.length); this.t.clear(); const mids = all.map(b => { const p = b.p.a; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < b.p.length; i += 3) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); z0 = Math.min(z0, p[i + 2]); z1 = Math.max(z1, p[i + 2]); } return [(x0 + x1) / 2, (z0 + z1) / 2, Math.max(x1 - x0, z1 - z0, 1) / 2]; }), tight = s !== true && mids.every(m => m[2] < 900);
    for (let t = 0; t < all.length; t++) {
      const b = all[t], q = new THREE.BufferGeometry(), n = b.p.length / 3, up = new Int8Array(n * 4); for (let i = 1; i < up.length; i += 4) up[i] = 127; let M = null;
      if (tight) { const [cx, cz, r] = mids[t], k = r / 32700, o = new Int16Array(n * 4), p = b.p.a, a = b.a.a; for (let i = 0; i < n; i++) { o[i * 4] = Math.round((p[i * 3] - cx) / k); if (s === 'edge') o[i * 4 + 1] = a[i * 2 + 1]; o[i * 4 + 2] = Math.round((p[i * 3 + 2] - cz) / k); } q.setAttribute('position', new THREE.BufferAttribute(o, 4)); M = new THREE.Matrix4().makeScale(k, k, k).setPosition(cx, 0, cz); }
      else q.setAttribute('position', new THREE.BufferAttribute(b.p.done(), 3));
      if (s !== 'edge' || !tight) q.setAttribute('normal', new THREE.BufferAttribute(up, 4, true)); if (s === true || s === 'along' || !tight) q.setAttribute('aS', new THREE.BufferAttribute(b.a.done(), 2)); const I = b.i.done(); q.setIndex(new THREE.BufferAttribute(n < 65536 ? Uint16Array.from(I) : I, 1)); g.push([q, M]); all[t] = null;
    }
    return g;
  }
  meshes(mat, order, y = 0, shadow = true, reach = 0) {
    const g = this.geos(mat.userData.lay || false); if (!g.length) return new THREE.Group(); const m = batch(g, mat); m.renderOrder = order; m.receiveShadow = shadow; m.position.y = y; m.userData.reach = reach; return m;
  }
}

/** Long work gives the page a moment every few milliseconds: `if (due()) await rest();` */
let since = 0; const mc = new MessageChannel(), waitingFor = []; mc.port1.onmessage = () => { since = performance.now(); waitingFor.shift()?.(); };
export const due = () => performance.now() - since > 14, rest = () => new Promise(r => { waitingFor.push(r); mc.port2.postMessage(0); });
/** Corners of a big mesh in compact arrays that grow as needed: place, direction, colour, and whatever else is asked for as [name, numbers a corner].
 * Places are whole centimetres from (ox, oz), so that a corner takes 28 bytes: the mesh is put there and drawn at a hundredth. */
export class Store {
  constructor(more, ox = 0, oz = 0, n = 4096) { this.ox = ox; this.oz = oz; this.n = 0; this.m = 0; this.cap = n; this.p = new Int16Array(n * 4); this.d = new Int8Array(n * 4); this.c = new Uint8Array(n * 4); this.more = more.map(([name, k]) => ({ name, k, a: new Int16Array(n * k) })); this.i = new Uint32Array(n * 2); }
  room(v, i) {
    if (this.n + v > this.cap) { while (this.n + v > this.cap) this.cap *= 2; const g = (a, k) => { const b = new a.constructor(this.cap * k); b.set(a); return b; }; this.p = g(this.p, 4); this.d = g(this.d, 4); this.c = g(this.c, 4); for (const q of this.more) q.a = g(q.a, q.k); }
    if (this.m + i > this.i.length) { const b = new Uint32Array(Math.max(this.i.length * 2, this.m + i)); b.set(this.i); this.i = b; }
  }
  vert(x, y, z, nx, ny, nz, c) { const n = this.n++, b = n * 4, p = this.p, X = Math.round((x - this.ox) * 100), Z = Math.round((z - this.oz) * 100); if (X > 32767 || X < -32768 || Z > 32767 || Z < -32768) this.over = true; p[b] = X; p[b + 1] = Math.round(y * 100); p[b + 2] = Z; this.d[b] = nx * 127; this.d[b + 1] = ny * 127; this.d[b + 2] = nz * 127; this.c[b] = c.r * 255 + .5; this.c[b + 1] = c.g * 255 + .5; this.c[b + 2] = c.b * 255 + .5; this.c[b + 3] = 255; return n; }
  tri(a, b, c) { const i = this.i, m = this.m; i[m] = a; i[m + 1] = b; i[m + 2] = c; this.m = m + 3; }
  /** Four corners just placed, seen from their front. */
  quad() { const b = this.n - 4; this.tri(b, b + 2, b + 1); this.tri(b, b + 3, b + 2); }
  build(transient=false) {
    // BatchedMesh copies these arrays immediately. Borrow their populated
    // ranges there and keep compact, owned arrays for live detail meshes.
    const g=new THREE.BufferGeometry();
    const add=(name,v,k,normalized=false)=>{
      const data=transient?v.subarray(0,this.n*k):v.slice(0,this.n*k);
      g.setAttribute(name,new THREE.BufferAttribute(data,k,normalized));
    };
    add('position',this.p,4);
    add('normal',this.d,4,true);
    add('color',this.c,4,true);
    for(const q of this.more)add(q.name,q.a,q.k);
    const idx=this.i.subarray(0,this.m);
    g.setIndex(new THREE.BufferAttribute(transient?idx:this.n<65536?Uint16Array.from(idx):idx.slice(),1));
    return g;
  }
  put(mesh) { mesh.position.set(this.ox, 0, this.oz); mesh.scale.setScalar(.01); mesh.updateMatrix(); return mesh; }
}
