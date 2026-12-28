import * as THREE from '../vendor/three.module.js';
import {Shape} from './kit.js';

// Geometry shared by all instances of these nine street and rooftop props.
export function facadeDetails(){
  // near detail. x runs along the wall (scaled to the bay), -z sticks out
  const slab = b => { b.box(1, .10, .98, { at: [0, .01, -.48], color: '#d8d0c0' }).box(1.01, .05, 1.02, { at: [0, .07, -.49], color: '#cfc6b4' }); for (const s of [-.36, .36]) b.box(.06, .22, .6, { at: [s, -.14, -.3], color: '#cbc2b0' }); return b; }, belly = y => -.92 - .09 * Math.sin(Math.min(1, y / .62) * Math.PI);
  const near = slab(new Shape()); near.box(1, .035, .055, { at: [0, .98, -.92], tint: 1 }).box(1, .025, .03, { at: [0, .14, -.92], tint: 1 }).box(1, .02, .025, { at: [0, .80, -.92], tint: 1 });
  for (let i = 0; i <= 14; i++) { const x = -.495 + i / 14 * .99; for (let k = 0; k < 5; k++) { const y0 = .1 + k * .176, y1 = y0 + .176, z0 = belly(y0 - .1), z1 = belly(y1 - .1); near.box(.0055, .19, .014, { at: [x, (y0 + y1) / 2, (z0 + z1) / 2], rot: [Math.atan2(z1 - z0, .176), 0, 0], tint: 1 }); } if (i < 14) near.torus(.030, .0045, { at: [x + .035, .89, -.92], tint: 1, scale: [.85, 2.1, 1.6] }, 3, 8); }
  for (const s of [-1, 1]) { near.box(.014, .035, .9, { at: [s * .492, .98, -.47], tint: 1 }).box(.01, .025, .9, { at: [s * .492, .14, -.47], tint: 1 }); for (let i = 1; i < 8; i++) near.box(.004, .86, .014, { at: [s * .492, .55, -i * .115], tint: 1 }); }
  const iron = new Shape().box(1, .12, .95, { at: [0, .02, -.47], color: '#d8d0c0' }).box(1, .04, .05, { at: [0, .98, -.92], tint: 1 }); for (let i = 0; i <= 12; i++) iron.box(.007, .9, .015, { at: [-.495 + i / 12 * .99, .5, -.95], tint: 1 }); for (const s of [-1, 1]) iron.box(.012, .04, .9, { at: [s * .49, .98, -.47], tint: 1 });
  const full = new Shape().box(1, .14, .95, { at: [0, -.02, -.47], tint: 1 }).box(1, .9, .1, { at: [0, .45, -.9], tint: 1 }).box(.03, .9, .9, { at: [-.485, .45, -.45], tint: 1 }).box(.03, .9, .9, { at: [.485, .45, -.45], tint: 1 }).box(1.02, .06, .16, { at: [0, .92, -.9], color: '#ded6c6' }).box(1.02, .05, .05, { at: [0, .12, -.96], color: '#cfc6b4' });
  /** Cloth on a frame: it sags between the ribs and ends in a scalloped edge. */
  const awning = stripes => { const s = new Shape(), N = 16, K = 5, p = [[], []], at = (i, k) => { const x = i / N, t = k / K, rib = Math.abs(((x * 4) % 1) - .5) * 2; return [x - .5, -.02 - .62 * t - .05 * Math.sin(t * Math.PI) * (1 - rib * rib) - .03 * t * t, -.04 - 1.32 * t]; }, q = (a, b, c, d, w) => p[w].push(...a, ...b, ...c, ...a, ...c, ...d); for (let i = 0; i < N; i++) { const w = stripes ? i % 2 : 0; for (let k = 0; k < K; k++) q(at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1), w); const a = at(i, K), b = at(i + 1, K), m = [(a[0] + b[0]) / 2, a[1] - .27, a[2] - .02]; q(a, b, [b[0], b[1] - .19, b[2] - .01], [a[0], a[1] - .19, a[2] - .01], w); p[w].push(a[0], a[1] - .19, a[2] - .01, b[0], b[1] - .19, b[2] - .01, ...m); } p.forEach((v, w) => { if (!v.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); s.add(g, w ? { color: '#d9d2c0' } : { tint: 1 }); }); for (const x of [-.49, .49]) s.box(.008, .02, 1.35, { at: [x, -.68, -.68], rot: [0, 0, 0], color: '#8a8d8c' }).box(.008, .02, 1.5, { at: [x, -.37, -.68], rot: [-.44, 0, 0], color: '#8a8d8c' }); return s.build(); };
  // what people add to their walls
  const dish = new Shape(), bowl = new THREE.SphereGeometry(.62, 18, 5, 0, Math.PI * 2, 0, .62); dish.add(bowl, { at: [0, .95, .38], rot: [-2.2, 0, 0], color: '#b9b8b2' }).cyl(.02, .02, .8, 6, { at: [0, .35, 0], color: '#77797a' }).tube([[0, .62, -.1], [0, .72, -.66]], .012, { color: '#77797a' }).box(.07, .07, .12, { at: [0, .75, -.68], color: '#4a4c4e' });
  const ac = new Shape().box(.82, .56, .30, { at: [0, 0, -.2], color: '#cfcdc4' }).box(.02, .5, .30, { at: [.18, 0, -.205], color: '#b3b1a8' }).cyl(.215, .215, .02, 20, { at: [-.12, 0, -.352], rot: [Math.PI / 2, 0, 0], color: '#35383a' }).torus(.215, .012, { at: [-.12, 0, -.362], color: '#a9a79e' }, 4, 20).cyl(.05, .05, .03, 10, { at: [-.12, 0, -.36], rot: [Math.PI / 2, 0, 0], color: '#a9a79e' }).tube([[.38, -.1, -.1], [.5, -.4, -.03], [.46, -1.3, -.02]], .014, { color: '#d8d6cc' }); for (let i = 0; i < 6; i++) ac.box(.42, .006, .008, { at: [-.12, -.17 + i * .07, -.366], color: '#a9a79e' });

  const pots = new Shape(); for (let i = 0; i < 4; i++) { const x = -.36 + i * .22; pots.cyl(.055, .04, .24, 9, { at: [x, .2, -.72], color: '#9c5636', scale: [.6, 1, 2] }); for (let k = 0; k < 12; k++) pots.add(new THREE.PlaneGeometry(.05, .30).translate(0, .15, 0), { at: [x, .3, -.72], rot: [.5 + .5 * Math.sin(k * 2), k * 2.4, 0], color: ['#3f6130', '#56793a', '#2f4d28'][k % 3] }); }
  const tank = new Shape().cyl(.55, .55, 1.1, 14, { at: [0, .95, 0], color: '#b9bcbb' }).cyl(.2, .55, .18, 14, { at: [0, 1.58, 0], color: '#b9bcbb' }).box(1.1, .4, 1.1, { at: [0, .2, 0], color: '#a79f90' });

  return {
    near:near.build(), iron:iron.build(), full:full.build(),
    striped:awning(true), plain:awning(false), pots:pots.build(),
    ac:ac.build(), dish:dish.build(), tank:tank.build()
  };
}

// Shape emits triangle soup. Weld exact copies once, before Scatter makes
// thousands of instances. Separate normals, hard edges and tints must survive.
// Indices preserve draw order in both the beauty and shadow passes.
export function indexDetail(geo){
  const count=geo.attributes.position.count;
  if(geo.index||!count||count>=65535)return;
  const attrs=Object.entries(geo.attributes);
  const fields=attrs.map(([,a])=>({
    size:a.itemSize,
    bits:new Uint32Array(a.array.buffer,a.array.byteOffset,a.array.length)
  }));
  function identical(i,j){
    for(let k=0;k<fields.length;k++){
      const {size,bits}=fields[k];
      for(let d=0;d<size;d++)if(bits[i*size+d]!==bits[j*size+d])return false;
    }
    return true;
  }
  // Hash positions only. The chain handles both collisions and split normals.
  const xyz=fields[0].bits;
  const first=new Uint16Array(count),next=new Uint16Array(count);
  const indices=new Uint16Array(count),source=new Uint16Array(count);
  let used=0;
  for(let i=0;i<count;i++){
    const hash=Math.imul(xyz[i*3],73856093)^Math.imul(xyz[i*3+1],19349663)^xyz[i*3+2];
    const bucket=(hash>>>0)%count;
    let j=first[bucket];
    while(j&&!identical(i,source[j-1]))j=next[j-1];
    if(!j){
      source[used]=i;
      next[used]=first[bucket];
      first[bucket]=j=++used;
    }
    indices[i]=j-1;
  }
  if(used===count)return;
  for(const [name,attr] of attrs){
    const size=attr.itemSize,packed=new Float32Array(size*used);
    for(let i=0;i<used;i++)for(let d=0;d<size;d++)
      packed[i*size+d]=attr.array[source[i]*size+d];
    geo.setAttribute(name,new THREE.BufferAttribute(packed,size));
  }
  geo.setIndex(new THREE.BufferAttribute(indices,1));
}
