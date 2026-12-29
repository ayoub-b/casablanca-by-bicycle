// Trees with leaves: cards cut out of drawn sprays and fronds, trunks with bark, light that comes through from behind.
import * as THREE from '../vendor/three.module.js';
import { picture } from './surface.js';
import { seeded } from './city.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
class Cards {
  constructor() { this.p = []; this.n = []; this.u = []; this.m = []; this.c = []; this.index=[]; }
  // One vertex per corner, plus the centre for a bent spray. Reusing the
  // same attributes also saves wind calculations on the near canopy.
  vertex(q) {
    this.p.push(q[0].x,q[0].y,q[0].z); this.n.push(q[1].x,q[1].y,q[1].z);
    this.u.push(q[2],q[3]); this.m.push(q[4]); this.c.push(q[5],q[5],q[5]);
  }
  quad(a,b,c,d,centre) {
    const n=this.m.length;
    this.vertex(a);this.vertex(b);this.vertex(c);this.vertex(d);
    if(centre){
      this.vertex(centre);
      this.index.push(n+4,n,n+1,n+4,n+1,n+2,n+4,n+2,n+3,n+4,n+3,n);
    }else this.index.push(n,n+1,n+2,n,n+2,n+3);
  }
  // The atlas is opaque at the centre of this spray, even on the
  // smallest texture. Fixed UVs and zero sway keep the bark solid.
  stem(h,r) {
    const p=(a,y,k)=>{
      const x=Math.cos(a),z=Math.sin(a),w=r*(y>0?.86:1.24);
      return [V(x*w,y,z*w),V(x,0,z),.125,.27,0,k];
    };
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2,b=a+Math.PI/2,j=this.c.length;
      this.quad(p(a,-.05,.48),p(a,h,.79),p(b,h,.79),p(b,-.05,.48));
      for(let k=j;k<this.c.length;k+=3){this.c[k]*=2.1;this.c[k+1]*=.87;this.c[k+2]*=4.5}
    }
  }
  build() { const g = new THREE.BufferGeometry(), a = (k, v, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(v, n)); a('position', this.p, 3); a('normal', this.n, 3); a('uv', this.u, 2); a('aMove', this.m, 1); a('color', this.c, 3); g.setIndex(this.index); return g; }
}
const SWAY = 'float mv=mod(aMove,5.);if(mv>0.){float q=uT*1.15+instanceMatrix[3].x*.2+instanceMatrix[3].z*.13;transformed.x+=(sin(q)*.05+sin(q*3.1+position.y*2.+position.z)*.018)*mv;transformed.z+=(cos(q*.8)*.04+cos(q*2.7+position.x*2.)*.018)*mv;transformed.y+=sin(q*2.3+position.x*3.)*.014*mv;}';
export function leafMat(time, bloom = false) {
  const m = new THREE.MeshStandardMaterial({ map: picture('leaves.webp', true), vertexColors: true, alphaTest: .42, alphaToCoverage: true, side: THREE.DoubleSide, roughness: .62, envMapIntensity: .5, color: '#eef2da' });
  m.onBeforeCompile = s => { s.uniforms.uT = time; s.vertexShader = 'attribute float aMove;uniform float uT;varying float vG;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=step(5.,aMove);' + SWAY); s.fragmentShader = 'varying float vG;\n' + s.fragmentShader;
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'vec4 tq=texture2D(map,vMapUv);{vec2 d=fwidth(vMapUv*vec2(2048.,1024.));tq.a*=1.+.28*max(0.,log2(max(max(d.x,d.y),1.)));}diffuseColor*=tq;' + (bloom ? 'if(vG<.5)diffuseColor.rgb=vColor.rgb*(.49+1.52*tq.g);else diffuseColor.rgb=tq.rgb*.80;' : ''))
      .replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal); diffuseColor.rgb*=mix(vec3(.69,.75,.73),vec3(1.),smoothstep(-.4,.15,dot(normal,normalize(vViewPosition))));vec3 nonPerturbedNormal=normal;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS>0
          {vec3 l=directionalLights[0].direction;float b=pow(max(0.,dot(normalize(vViewPosition),-l)),3.)*.20+max(0.,-dot(normal,l))*.07;reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.99,1.07,.42)*directionalLights[0].color*b;}
        #endif
        {float k=.24*smoothstep(.15,.6,dot(normal,normalize(vViewPosition)));reflectedLight.directSpecular*=k;reflectedLight.indirectSpecular*=k;} // the crown is lit as a ball; its rim must not shine like one`); };
  m.customProgramCacheKey = () => bloom ? 'bloom' : 'leaf'; return m;
}
export function barkMat(name, sx, sy) { const o = { map: picture(name + '_c.webp', true), normalMap: picture(name + '_n.webp') }; return new THREE.MeshStandardMaterial({ ...o, roughness: .9, vertexColors:name==='palmbark' }); }

// Washingtonia leaves open into a fan at the end of a narrow petiole.
// The older, folded fans hang against the trunk. Reuse the rib and a
// patch of parallel leaflets in the same atlas as the date palms.
function fanCrown(count,seg,H,wide,long,distant,stem) {
  const g=new Cards(),r=seeded(71);
  if(stem)g.stem(H+.13,.215);
  const panels=distant?1:2*seg-1;
  for(let i=0;i<count;i++){
    const t=(i+.5)/count,a=i*2.39996+r()*.32,old=Math.max(0,(t-.67)/.33);
    const slope=1.47-2.16*t-.83*old+(r()-.5)*.24;
    const out=V(Math.cos(a),0,Math.sin(a)),side=V(-out.z,0,out.x);
    const ray=v=>out.clone().multiplyScalar(Math.cos(v)).setY(Math.sin(v));
    const stem=ray(slope),blade=ray(slope-.20-.32*t+.28*old);
    const normal=side.clone().cross(blade).normalize();
    const base=out.clone().multiplyScalar(.13+.21*old).setY(H+.27-.56*t);
    const joint=base.clone().addScaledVector(stem,(1.64+r()*.58-.49*old)*long);
    const span=(1.05+.23*r()-.22*old)*Math.min(1.48,wide);
    const size=(1.91+.48*r())*long;
    const tone=(.89+.38*r())*(1-.38*t),dry=Math.min(1,old*1.35);
    const root=g.c.length,swivel=r()*.44-.22;
    const petiole=(p,s,m)=>[p.clone().addScaledVector(side,s*.052),normal,
      m?.78:.54,.5+s*.003,m,tone*(m?.71:.36)];
    g.quad(petiole(base,-1,0),petiole(joint,-1,.52),petiole(joint,1,.52),petiole(base,1,0));
    // Pleat the fan across its width, letting the split tips fall by
    // different amounts. Adjacent panels share positions and wind weights.
    let prev;
    for(let j=0;j<=panels;j++){
      const u=j/panels,w=2*u-1,b=w*(panels===1?.79:1.26),fold=j%2?1:-1;
      const n=normal.clone().addScaledVector(side,.25*fold+.36*w)
        .addScaledVector(out,.66).addScaledVector(UP,.25).normalize();
      const p=joint.clone().addScaledVector(blade,size*Math.cos(b)*(.92+.17*r()))
        .addScaledVector(side,span*Math.sin(b)).addScaledVector(normal,fold*.081+swivel*w);
      p.y-=(.09+.30*r())*(.28+Math.abs(w)+old);
      const toe=joint.clone().addScaledVector(side,w*.055);
      const row=[[toe,n,.565+.099*u,.506,.52,tone*.62],
        [p,n,.636+.11*u,.885,1.2+.49*r(),tone*(.91+.14*fold)]];
      if(prev)g.quad(prev[0],prev[1],row[1],row[0]);
      prev=row;
    }
    for(let k=root;k<g.c.length;k+=3){
      g.c[k]*=.94+1.23*dry;g.c[k+1]*=1-.33*dry;g.c[k+2]*=1.26-.56*dry;
    }
  }
  return g.build();
}

/** Crown at height H. */
export function fronds(count, seg, H, wide = 1, long = 1, distant = false, stem = false) {
  if(H===13)return fanCrown(count,seg,H,wide,long,distant,stem);
  const g = new Cards(), r = seeded(9);
  if(stem)g.stem(H+.21,.33);
  for (let i = 0; i < count; i++) {
    // Date-palm leaves spring out from the crown before bending down.
    const t=i/count, yaw=i*2.39996+r()*.34;
    const up=1.42-t*1.75+(r()-.5)*.27;
    const L=(3.35+r()*.88-(t<.15?.82:0))*long;
    const sag=(1.42+t*.72+r()*.54)*long, W=(.62+r()*.32)*wide;
    const out=V(Math.cos(yaw),0,Math.sin(yaw)),side=V(-out.z,0,out.x);
    const P=[],tone=.79+.23*r()-.32*t*t,twist=(r()-.5)*.61;
    for(let k=0;k<=seg;k++) {
      const q=k/seg,h=Math.cos(up)*L*q*(1-.09*q);
      const y=H+.15+Math.sin(up)*L*q-sag*q*q*(.41+.38*Math.cos(up)+.24*q*q);
      P.push(out.clone().multiplyScalar(.12+h).addScaledVector(side,twist*q*q).setY(y));
    }
    for (let k=0;k<seg;k++) for (const s of (distant?[1]:[-1,1])) {
      // Progressively narrower pinnae at each end. Independent notches on
      // either side break the silhouette without adding triangles.
      const at=(j,e,wing=s)=>{
        const q=j/seg, d=P[Math.min(seg,j+1)].clone().sub(P[Math.max(0,j-1)]).normalize();
        const nrm=side.clone().cross(d).normalize();
        if(nrm.y<0 && up<1)nrm.negate();
        const seed=Math.sin((i+3)*129.8+j*4.29+s*2.71)*987.2;
        const rand=seed-Math.floor(seed);
        const fan=(.19+.81*Math.sin(q*Math.PI)**.56)*(rand<.09?.49:.9+rand*.13);
        const pos=P[j].clone().addScaledVector(side,wing*e*W*fan)
          .addScaledVector(nrm,-e*fan*(.15+.34*q+rand*.09));
        const nn=nrm.clone().addScaledVector(side,wing*.44).add(pos.clone()
          .sub(V(0,H-.6,0)).normalize().multiplyScalar(.65)).normalize();
        return [pos,nn,.505+q*.487,.5+wing*e*.47,.35+q*1.6,tone*(.62+.38*q)*(e?.94:1)];
      };
      // A distant frond keeps its bent spine and the complete UV footprint.
      if(distant)g.quad(at(k,1,-1),at(k+1,1,-1),at(k+1,1),at(k,1));
      else g.quad(at(k,0),at(k+1,0),at(k+1,1),at(k,1));
    }
  }
  return g.build();
}
export function palmTrunk(H, n, slim = 1, distant = false) {
  const rings=[[.45,-.04],[.34,.44],[.30,1.6],[.26,H*.55],[.265,H-1.1],
    [.33,H-.6],[.44,H-.15],[.34,H+.15],[.05,H+.4]];
  const pts=(distant?[rings[0],rings[2],rings[4],rings[7]]:rings)
    .map(([r,y])=>new THREE.Vector2(r*slim,y));
  const g=new THREE.LatheGeometry(pts,n), {uv,position:p}=g.attributes;
  const colors=[];
  for(let i=0;i<uv.count;i++){
    const y=p.getY(i),u=uv.getX(i);
    // Bow gently into the prevailing wind. Keep the centre of the base
    // and of the crown fixed across detail levels and random rotations.
    const lean=.105*Math.sin(Math.PI*y/H);
    p.setX(i,p.getX(i)+lean);
    uv.setXY(i,u+.07*Math.sin(y*1.12),y/1.94);
    if(H===8){
      const occlusion=.52+.48*Math.min(1,Math.max(0,y*1.9));
      const weather=.88+.16*Math.cos(12.56637*u+.54*y);
      colors.push(weather*occlusion,weather*occlusion,occlusion);
    }
  }
  if(colors.length)g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  return g;
}
/** Where the limbs of a street ficus end and carry leaves: [x, y, z, size]. Two shapes of tree. */
const LOBES = [
  [[.05, 5.25, -.1, .95], [1.15, 4.55, .35, .92], [-.95, 4.75, .65, .98], [.35, 4.35, -1.25, .90], [-.85, 4.2, -.95, .82], [.45, 4.0, 1.3, .85], [-1.65, 3.95, -.1, .66], [1.65, 3.85, -.75, .62]],
  [[-.35, 5.6, .15, .90], [.75, 5.15, -.45, .84], [-1.2, 4.75, -.45, .86], [.95, 4.35, .85, .92], [-.45, 4.35, 1.2, .80], [.05, 4.05, -1.25, .78], [1.75, 4.1, -.15, .60], [-1.55, 3.85, .75, .58]],
  // clipped flat like a parasol, as along the avenues of Anfa
  [[0, 4.75, 0, .95], [1.55, 4.55, .3, .92], [-1.5, 4.6, -.4, .95], [.35, 4.5, -1.6, .90], [-.4, 4.55, 1.6, .92], [2.35, 4.3, -.95, .70], [-2.3, 4.35, .95, .72], [1.1, 4.3, 2.15, .70], [-1.1, 4.3, -2.2, .72], [2.1, 4.35, 1.45, .62], [-2.1, 4.35, -1.5, .60]]];
/** A street ficus: sprays of leaves around the ends of its limbs, open where the lobes part. */
export function ficus(count, size, shape = 0, stem = false) {
  const g = new Cards(), r = seeded(17 + (shape.L ? shape.L.length : shape)), L = shape.L || LOBES[shape], C = V(0, shape.y || 4.35, 0), sum = L.reduce((a, l) => a + l[3] ** 2, 0);
  for (const [lx, ly, lz, R] of L) { const n = Math.max(2, Math.round(count * R * R / sum)), O = V(lx, ly, lz); for (let i = 0; i < n; i++) {
    const y = 1 - (i + .5) / n * 1.8, a = i * 2.39996 + lx * 5, s = Math.sqrt(Math.max(0, 1 - y * y)), o = V(Math.cos(a) * s, y, Math.sin(a) * s), deep = i % 5 === 4 ? .45 : .78 + r() * .34, pos = o.clone().multiply(V(1.05, .82, 1.05)).multiplyScalar(R * deep).add(O), f = pos.clone().sub(C).normalize();
    const n3 = o.clone().addScaledVector(f, .6).add(V((r() - .5) * 1.1, (r() - .5) * .9 + .35, (r() - .5) * 1.1)).normalize(), x = V(r() - .5, r() - .5, r() - .5).cross(n3).normalize(), z = n3.clone().cross(x), S = size * (.75 + r() * .5), out = pos.clone().sub(C).multiply(V(.55, .75, .55)).length(), shade = (.52 + .54 * Math.min(1, out) ** 1.5) * (.82 + .22 * o.y) * (.88 + r() * .24), N = o.clone().multiplyScalar(.7).add(f).lerp(n3, .35).normalize(), qu = Math.floor(r() * 2) * .25 + .125, qv = Math.floor(r() * 2) * .5 + .25;
    const c = (p, q) => [pos.clone().addScaledVector(x, p * S).addScaledVector(z, q * S).addScaledVector(n3, -(p * p + q * q) * S * .24), N, qu + p * .122, qv + q * .244, 1, shade]; g.quad(c(-1,-1),c(1,-1),c(1,1),c(-1,1),count>100?c(0,0):null);
  } }
  if(stem)g.stem(4.5,.23);
  if (shape.stem) { const [h, a, b] = shape.stem, N = 5; for (let i = 0; i < N; i++) { const p = i / N * 6.283, q = (i + 1) / N * 6.283, P = (t, R, y) => [V(Math.cos(t) * R, y, Math.sin(t) * R), V(Math.cos(t), 0, Math.sin(t)), .125, .27, 0, .62]; g.quad(P(p, a, 0), P(p, b, h), P(q, b, h), P(q, a, 0)); } }
  return g.build();
}
export function ficusTrunk(n, shape = 0, S = 6) {
  const list = [], add = (pts, r0, r1) => { const c = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(c, S, 1, n), p = g.attributes.position, u = g.attributes.uv, q = V(0, 0, 0); for (let i = 0; i <= S; i++) { const o = c.getPointAt(i / S), k = r0 + (r1 - r0) * i / S; for (let j = 0; j <= n; j++) { const m = i * (n + 1) + j; q.fromBufferAttribute(p, m).sub(o).multiplyScalar(k * (1 + (i === 0 ? .25 * Math.sin(j / n * 12.57) ** 2 : 0))).add(o); p.setXYZ(m, q.x, q.y, q.z); u.setXY(m, j / n, i / S * 1.6); } } list.push(g); };
  const lean = shape ? -.12 : .1; add([V(0, -.05, 0), V(lean * .4, 1, .04), V(lean, 2.1, -.03), V(lean * .8, 3, 0)], .22, .14); LOBES[shape].forEach(([x, y, z, R], i) => { const k = 2.1 + i % 3 * .28; add([V(lean, k, 0), V(lean + x * .30, k + (y - k) * .34, z * .30), V(x * .72, k + (y - k) * .68, z * .72), V(x, y, z)], .06 + R * .055, .022); });
  const g = new THREE.BufferGeometry(),indices=[];
  let base=0;
  for(const branch of list){
    for(const i of branch.index.array)indices.push(i+base);
    base+=branch.attributes.position.count;
  }
  g.setIndex(indices);
  for (const [k, n2] of [['position', 3], ['normal', 3], ['uv', 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(list.flatMap(q => [...q.attributes[k].array]), n2)); return g;
}

/** One metre of clipped hedge, .9 high: leaf sprays over a dark core. */
export function hedge(n) {
  const g = new Cards(), r = seeded(5); for (let i = 0; i < n; i++) { const f = i % 5, u = r() - .5, v = r(), o = f < 2 ? V(.36, .1 + v * .8, u) : f < 4 ? V(-.36, .1 + v * .8, u) : V((v - .5) * .7, .92, u), qu = i % 2 * .25 + .125, qv = (i >> 1) % 2 * .5 + .25, N = f < 2 ? V(1, .3, 0) : f < 4 ? V(-1, .3, 0) : V(0, 1, 0), k = N.clone().add(V(r() - .5, r() - .5, r() - .5)).normalize(), x = V(r() - .5, r() - .5, r() - .5).cross(k).normalize(), z = k.clone().cross(x), S = .3 + r() * .12, t = .5 + .5 * o.y; const c = (p, q) => [o.clone().addScaledVector(x, p * S).addScaledVector(z, q * S), N, qu + p * .122, qv + q * .244, .15, t]; g.quad(c(-1, -1), c(1, -1), c(1, 1), c(-1, 1)); }
  const d = [V(-.34, 0, -.5), V(.34, 0, -.5), V(.34, .88, -.5), V(-.34, .88, -.5), V(-.34, 0, .5), V(.34, 0, .5), V(.34, .88, .5), V(-.34, .88, .5)], q = (a, b, c, e, n) => g.quad(...[a, b, c, e].map(k => [d[k], n, .125, .27, 0, .3])); q(1, 5, 6, 2, V(1, 0, 0)); q(4, 0, 3, 7, V(-1, 0, 0)); q(3, 2, 6, 7, V(0, 1, 0)); return g.build();
}

/** Smaller things in the gardens, of the same leaves: lobes, height of the middle, stem. */
export const CITRUS = { L: [[0, 2.05, 0, .82], [.5, 1.65, .3, .62], [-.45, 1.7, -.35, .62], [-.2, 1.6, .5, .5]], y: 1.6, stem: [1.5, .09, .06] }, SHRUB = { L: [[0, .62, 0, .62], [.5, .42, .2, .46], [-.45, .4, -.25, .46], [.1, .36, -.5, .4]], y: .25 }, CYPRESS = { L: Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [Math.sin(i * 2.4) * .10, .7 + t * 6.1, Math.cos(i * 2.4) * .10, .60 * Math.sqrt(Math.max(.06, 1 - t ** 2.2)) * (t < .1 ? .85 : 1)]; }), y: 3.2, stem: [1.2, .11, .09] };
// Tiers of Araucaria. The older lower limbs bow under their own weight.
// Break the outline with lateral sprays rather than stacking identical fans.
export function norfolk(levels, arms) {
  const g=new Cards(),r=seeded(3),near=levels>10,steps=near?3:1;
  for(let l=0;l<levels;l++) {
    const t=l/(levels-1),y=2.7+t*12.35,R=3.12*(1-t)**.81+.33;
    for(let i=0;i<arms;i++) {
      const a=l*1.14+i/arms*6.283+(r()-.5)*.49;
      const out=V(Math.cos(a),0,Math.sin(a)),side=V(-out.z,0,out.x);
      const L=R*(.73+r()*.36),w=(.24+.14*L)*(near?1:1.75);
      const up=-.22+.35*t+r()*.18,lean=(r()-.5)*.56,shade=.76+r()*.26;
      let prev;
      for(let j=0;j<=steps;j++) {
        const f=j/steps;
        const p=out.clone().multiplyScalar(L*f).addScaledVector(side,lean*f*f)
          .setY(y+L*f*(up-.08+.27*f*f));
        const n=out.clone().multiplyScalar(.68).setY(.68+.3*t).normalize();
        const row=[-1,1].map(s=>[p.clone().addScaledVector(side,s*w*(1-.5*f)),
          n,.506+f*.48,.5+s*.47,.45*f,shade*(.78+.22*f)]);
        if(prev)g.quad(prev[0],row[0],row[1],prev[1]);
        prev=row;
        if(near && j>0)for(const d of [-1,1]){
          const tip=p.clone().addScaledVector(side,d*w*(.25+.56*r()));
          tip.y-=w*(.1+.44*r());
          spray(g,r,tip,n.clone().addScaledVector(side,d*.66).normalize(),w*(.61+.28*r()),.52*f,shade);
        }
      }
    }
  }
  for(let i=0;i<6;i++) {
    const p=i*Math.PI/3,q=(i+1)*Math.PI/3;
    const P=(a,r,y)=>[V(Math.cos(a)*r,y,Math.sin(a)*r),V(Math.cos(a),0,Math.sin(a)),.125,.27,0,.8];
    const start=g.c.length;
    g.quad(P(p,.22,0),P(p,.03,15.5),P(q,.03,15.5),P(q,.22,0));
    for(let k=start;k<g.c.length;k+=3){g.c[k]*=1.43;g.c[k+1]*=.56;g.c[k+2]*=.74}
  }
  return g.build();
}
const spray = (g, r, o, N, S, move, t) => { const k = N.clone().add(V(r() - .5, r() - .5, r() - .5).multiplyScalar(1.1)).normalize(), x = V(r() - .5, r() - .5, r() - .5).cross(k).normalize(), z = k.clone().cross(x), qu = Math.floor(r() * 2) * .25 + .125, qv = Math.floor(r() * 2) * .5 + .25, c = (p, q) => [o.clone().addScaledVector(x, p * S).addScaledVector(z, q * S).addScaledVector(k, -(p * p + q * q) * S * .2), N, qu + p * .122, qv + q * .244, move, t]; g.quad(c(-1, -1), c(1, -1), c(1, 1), c(-1, 1)); };
/** Two metres of hedge grown up behind a wall and over it. The top of the wall is at 0, the street towards +x. */
export function over(n, size = .30) {
  const g = new Cards(), r = seeded(8); for (let i = 0; i < n; i++) { const u = (r() - .5) * 2.1, a = -.9 + r() * 4.4, wave = .10 * Math.sin(u * 3.1) + .06 * Math.sin(u * 7), out = Math.cos(a), top = Math.sin(a), o = V(-.28 + out * (.52 + wave), .38 + top * (.66 + wave), u), N = V(out, Math.max(-.2, top) + .15, (r() - .5) * .4).normalize(); spray(g, r, o, N, size * (.8 + r() * .5), .2 + Math.max(0, top) * .3, .78 + .42 * Math.max(0, Math.min(1, .5 + top * .6))); }
  const d = (x, y, z) => V(x, y, z), Q = (a, b, c, e, N, t = .62) => g.quad(...[a, b, c, e].map(p => [p, N, .125, .27, 0, t])); Q(d(.04, -.05, -1), d(.04, .78, -1), d(.04, .78, 1), d(.04, -.05, 1), V(1, 0, 0), .3); Q(d(.04, .78, -1), d(-.62, .78, -1), d(-.62, .78, 1), d(.04, .78, 1), V(0, 1, 0)); Q(d(-.62, -.9, 1), d(-.62, .78, 1), d(-.62, .78, -1), d(-.62, -.9, -1), V(-1, 0, 0)); return g.build();
}
/** Bougainvillea falling over a wall: three metres of it, flowers with green between them. */
export function falls(n, size = .24) {
  const g = new Cards(), r = seeded(12); for (let i = 0; i < n; i++) { const u = (r() + r() - 1) * 1.5, k = Math.max(0, 1 - (u / 1.55) ** 2), a = -1.25 + r() * 3.6, out = Math.cos(a), top = Math.sin(a), hang = top < 0 ? .82 + .25 * Math.sin(u * 4.1) : .75, o = V(-.10 + out * (.30 + .28 * k), .10 + top * hang * (.3 + .7 * k), u), N = V(out, Math.max(0, top) + .2, (r() - .5) * .6).normalize(), green = r() < .54; spray(g, r, o, N, size * (.75 + r() * .6), (green ? 5 : 0) + .3, .8 + .4 * r()); }
  // A spine of overlapping leaves follows each cascade down the
  // exposed face. The low sprays stay connected to the growing tips.
  // The mapped segments can run in either direction. Drape both
  // sides so the negative-X face has cover too.
  for(const side of [-1,1])for(let i=0;i<5;i++){
    const u=-.92+.46*i;
    const length=.32+.48*(.5+.5*Math.sin(4.1*u));
    const steps=n>70?5:3;
    for(let j=0;j<steps;j++){
      const t=j/steps;
      spray(g,r,V(side*(.44+.048*Math.sin(t*5)),.24-t*length,u+.062*Math.cos(t*7)),
        V(side,.17,0),size*(1.16-.17*t),j%3===2?.22:5.24,.79+.23*r());
    }
  }
  // Trailing sprays bend round the coping. Keep leaf tips on the same
  // side as their stems so fragments cannot reappear through the wall.
  for(let i=0;i<g.p.length;i+=12) {
    // Keep the triangle-weighted centre as the diagonal belongs to both
    // faces. The four corners now live in a single indexed quad.
    let cx=g.p[i]+g.p[i+6],cy=g.p[i+1]+g.p[i+7];
    for(let j=i;j<i+12;j+=3){cx+=g.p[j];cy+=g.p[j+1]}
    if(cy>2.7)continue;
    for(let j=i;j<i+12;j+=3) {
      // Bend the deepest tips back up toward the sprays above.
      if(g.p[j+1]<-.23)g.p[j+1]=-.23+(g.p[j+1]+.23)*.46;
      const t=Math.max(0,Math.min(1,(.29-g.p[j+1])*3.6));
      const d=cx<0?Math.min(-.32,g.p[j]):Math.max(.32,g.p[j]);
      g.p[j]+=(d-g.p[j])*t;
    }
  }
  return g.build();
}
/** A bush in flower: the same bush, half of its leaves petals. */
export function flowering(n, size) { const g = ficus(n, size, SHRUB), m = g.attributes.aMove.array, quad = n > 100 ? 5 : 4; for (let i = 0; i < m.length; i++) if (Math.floor(i / quad) % 5 < 3) m[i] = 5.4; return g; }

// Local occlusion where the foot of the trunk touches the pavement.
// The existing sun shadow remains responsible for the crown silhouette.
// One small quad per nearby tree, fading out before the scatter cuts off.
export function trunkContact(){
  const g=new THREE.PlaneGeometry(3.9,3.9).rotateX(-Math.PI/2);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:`varying vec2 v;varying float fade;
      void main(){
        v=position.xz;
        vec4 p=instanceMatrix*vec4(position,1.);
        p.y+=.031;
        fade=1.-smoothstep(14.,27.,distance(p.xyz,cameraPosition));
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`varying vec2 v;varying float fade;
      void main(){
        float r=dot(v,v);
        float contact=.43*(1.-smoothstep(.035,.41,r));
        float shade=.17*(1.-smoothstep(.0,3.7,r));
        gl_FragColor=vec4(.008,.006,.003,(contact+shade)*fade);
      }`
  });
  return [g,m];
}
