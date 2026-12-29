import {paintBoulevards} from './boulevards/street.js';
import {observedKerb} from './kerb-paint.js';
import {surveyedPaving,apronLine,apronStone} from './street-plaza.js';
import {cobbled,paintLanes} from './lane-paint.js';
import {paintParking} from './parking.js';
import {trackPaint} from './static-tram.js';
import {WetMirror} from './reflection.js';
// Everything that lies flat. The city is level, so the layers are painted over each other after everything that stands on them, and leave no depth: they can never flicker, and what a house hides is never shaded.
import { pools, poolGLSL } from './spray.js';
import * as THREE from '../vendor/three.module.js';
import { Flat,Scatter } from './kit.js';
import { IPHONE } from './device.js';
import { perimeters } from './perimeters.js';
import { picture } from './surface.js';

const NOISE = `float gh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+1.),f.x),f.y);}
float joint(vec2 p,float w){vec2 f=abs(fract(p)-.5),a=fwidth(p);float fade=1.-smoothstep(.15,.6,max(a.x,a.y));return fade*max(smoothstep(.5-w-a.x,.5,f.x),smoothstep(.5-w-a.y,.5,f.y));}`;
// picture, metres it covers, and what happens on top. w = place in metres, c = colour, h = height-ish value of the picture
const LOOK = {
  land: ['cement', 6, 'c*=.80+.34*gn(w*.07);c=mix(c,c*vec3(1.08,.96,.80),smoothstep(.55,.85,gn(w*.045+9.))*.6);c*=1.-.3*smoothstep(.62,.7,gn(w*.21+40.));'], bed: ['sand', 2.2, 'c=(mix(vec3(dot(c,vec3(.33))),c,.35)*.45+.30)*(.9+.14*gn(w*.3)+.12*gn(w*23.));'], dirt: ['sand', 5.3, 'vec3 c2=texture2D(tC,q.yx*.37+.31).rgb;c=mix(c,c2,.5);c=mix(vec3(dot(c,vec3(.33))),c,.42)*(.50+.50*gn(w*.045)+.28*gn(w*.5));c=mix(c,c*vec3(1.25,1.2,1.12),smoothstep(.60,.72,gn(w*.11+60.))*.8);float dry=gn(w*.055+11.)*.62+gn(w*.8)*.26+gn(w*5.)*.16,v=smoothstep(.50,.66,dry);c=mix(c,mix(vec3(.30,.26,.13),vec3(.13,.16,.06),gn(w*.21+3.))*(.55+.9*gn(w*9.)),v*.85);float st=smoothstep(.80,.86,gn(w*3.1+9.))*(1.-smoothstep(.1,.5,fwidth(w.x)*3.));c=mix(c,vec3(.46,.44,.40)*(.7+.5*gn(w*17.)),st);'],
  asphalt: ['asphalt', 4, 'c=mix(vec3(.05),c,.72)*2.1*(.84+.32*gn(w*.07));c*=1.-.22*smoothstep(.62,.66,gn(w*.19+40.));c*=1.-.35*smoothstep(.70,.9,gn(w*vec2(.9,.9)+7.))*smoothstep(.5,.7,gn(w*.05));'],
  street: ['asphalt', 4, `
    // Polished wheel tracks follow each road edge. Dust builds up along its shoulders.
    float across=abs(vS.y-.5)*2.;
    float track=1.-smoothstep(.038,.145,abs(abs(across-.49)-.225));
    float edge=smoothstep(.76,1.,across);
    float wear=gn(w*.21);
    float nearRoad=1.-smoothstep(25.,105.,length(cameraPosition-vW));
    float roughPatch=gn(w*1.14)*.45+wear*.55;
    c=mix(vec3(.042),c,.82)*1.76*(.72+.50*gn(w*.07));
    c*=mix(vec3(.70,.76,.83),vec3(1.11,1.08,1.02),roughPatch);
    gBump*=1.24;
    gRough+=.16*(roughPatch-.55);
    c*=1.-.24*smoothstep(.62,.68,wear);
    c*=1.-.16*track*(.6+wear)*nearRoad;
    c=mix(c,c*vec3(1.34,1.16,.94),edge*nearRoad);
    gRough-=track*.22*nearRoad;
    // Ground-in rubber, dusty gutter and fine aggregate.
    c*=1.-edge*.14*nearRoad;
    c+=vec3(.039,.032,.019)*smoothstep(.72,.90,roughPatch)*nearRoad;
    `],
  // Continuous aggregate has no painted highlights. Form the pavers,
  // rounded edges, occasional spalls and dirty joints in physical units.
  paving: ['slabs', 2.4, `
    vec2 grid=w/.30;
    vec2 sampleSize=fwidth(grid);
    float detail=1.-smoothstep(.23,1.,max(sampleSize.x,sampleSize.y));
    vec2 id=floor(grid);
    vec2 local=fract(grid)-.5;
    float slab=gh(id+17.51), age=gh(id+62.07);
    // The stone laid in each neighbourhood ages as a run. Replacements
    // are whole tiles or a short utility trench, never a tint across a joint.
    float suburb=step(4410.,w.y), villa=suburb*(1.-step(1200.,w.x));
    float red=step(2.5,mod(id.x+id.y,4.));
    float band=step(2.5,mod(id.y,4.))*step(.5,mod(id.x,2.));
    red=mix(red,band,villa);
    float job=gh(floor((id+17.)/vec2(2.,11.)));
    float scar=step(.931,job);
    float replacement=max(scar,step(.91,age));
    vec3 ivory=mix(vec3(.61,.67,.70),vec3(.67,.645,.60),suburb);
    vec3 brick=mix(vec3(.47,.185,.126),vec3(.32,.23,.18),suburb);
    brick=mix(brick,vec3(.23,.265,.255),villa);
    // Concrete repairs gradually break up the original red chevrons.
    float pigment=.17+.66*smoothstep(.32,.68,gn(w*.054));
    vec3 cement=mix(ivory,brick,pigment*mix(.22-.11*villa,red*(1.-replacement),detail));
    cement=mix(cement,vec3(.43,.48,.48),replacement*.67*detail);
    cement*=1.-.27*smoothstep(.52,.92,gn(w*.48+10.)+.27*scar);
    float grain=dot(c,vec3(.27,.64,.09));
    float worn=gn(w*.78+24.);
    vec2 side=.5-abs(local);
    float rim=min(side.x,side.y);
    float chips=(1.-smoothstep(.18,.47,grain))*smoothstep(.57,.82,worn+age*.24);
    float grout=.009+.005*slab+.064*chips;
    float aa=.62*min(.22,max(.001,side.x<side.y?sampleSize.x:sampleSize.y));
    float seam=(1.-smoothstep(grout-aa,grout+aa,rim))*detail;
    vec2 bevel=(1.-smoothstep(vec2(grout),vec2(grout+.044),side))*sign(local);
    vec2 slope=vec2(gh(id+61.),slab)-.5;
    gBump=gBump*.55+detail*(vec2(1.,-1.)*(slope*.061+bevel*.39*(1.-seam)));
    c*=cement*(1.+detail*(slab-.5)*.37)*(.79+.32*gn(w*.16));
    c*=1.-.28*smoothstep(.55,.87,worn)*(.4+.6*age);
    c=mix(c,vec3(.061,.047,.034)*(.8+grain),seam*.85);
    gRough=mix(.56+.2*age+.17*chips,.98,seam);
    `],
  setts: ['setts', 2.4, 'c*=.85+.28*gn(w*.12);'],
  plaza: ['esplanade', 12, 'c*=.88+.2*gn(w*.09);c*=.93+.12*gn(w*.9);'], green: ['grass', 2, 'c*=.75+.5*gn(w*.16);c=mix(c,c*vec3(1.5,1.15,.8),smoothstep(.55,.85,gn(w*.05+3.))*.6);'], pitch: ['grass', 2, 'c*=.95+.2*step(.5,fract(w.x/11.));'],
  kerb: ['plaster', 3, `
    float patina=gn(w*.8);
    vec3 stone=vec3(.62,.59,.54);
    if(vS.y< -.5){
      float color=step(.5,fract(.5*vS.x));
      vec3 stripe=vS.y< -4.5?vec3(.68,.46,.115):vS.y< -3.5?vec3(.057,.305,.15):vS.y< -2.5?vec3(.09,.32,.49):vec3(.68,.115,.071);
      float strength=vS.y> -1.5?.42:.76;
      stone=mix(stone,mix(vec3(.86,.84,.75),stripe,color),strength*smoothstep(.21,.56,patina));
    }
    c*=stone*(.85+.30*patina)*(1.-.35*smoothstep(.95,.98,fract(vS.x)));
  `], line: ['asphalt', 4, 'float wear=smoothstep(.30,.62,gn(w*2.3)*.55+gn(w*9.)*.35+gn(w*.3)*.2);c=mix(c*2.,vec3(.62,.60,.55)*(.8+c*2.4),wear);'], plain: ['asphalt', 4, ''] };
const water = `if(uRain>.5){
  float pool=depthAt(w);
  c*=.66-.30*pool;
  gRough=mix(.41*gRough+.085,.2,pool);
  gBump*=.67-.56*pool;
  if(pool>.02 && distance(cameraPosition,vW)<16.){
    vec2 cell=w*1.6;
    float seed=gh(floor(cell));
    vec2 delta=fract(cell)-.32-.35*vec2(seed,fract(seed*17.));
    float age=fract(seconds*1.75+seed*3.);
    float ring=length(delta)-age*.34;
    float wave=sin(ring*99.)*(1.-smoothstep(.0,.08,abs(ring)));
    gBump+=delta*wave*pool*(1.-age)*1.6;
    c+=.08*pool*abs(wave)*(1.-age);
  }
}`;
let rain, seconds, night = { value: 0 }; const flat = { depthWrite: false };

export function groundMat(color, detail, extra = {}, treatment = '') {
  const [pic, size, code] = LOOK[detail], m = new THREE.MeshStandardMaterial({ color, roughness: 1, envMapIntensity: .35, ...flat, ...extra }), u = { tC: { value: picture(detail==='paving'?'terrazzo.webp':pic + '_c.webp', true) }, tN: { value: picture(pic + '_n.webp') }, uNight: night, uRain: rain, tPool: { value:pools }, seconds };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u); s.vertexShader = 'varying vec3 vW;attribute vec2 aS;varying vec2 vS;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_BATCHING\nvW=(modelMatrix*batchingMatrix*vec4(transformed,1.)).xyz;\n#else\nvW=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif\nvS=aS;');
    s.fragmentShader = 'varying vec3 vW;varying vec2 vS;uniform sampler2D tC,tN,tPool;uniform float uNight,uRain,seconds;float gRough,gGlow;vec2 gBump;' + NOISE + poolGLSL + '\n' + s.fragmentShader
      .replace('#include <color_fragment>', `{vec2 w=vW.xz,q=vec2(w.x,-w.y)/${size.toFixed(1)};vec4 t=texture2D(tC,q);vec3 c=t.rgb;gRough=t.a;gBump=(texture2D(tN,q).xy*2.-1.)*exp(-length(cameraPosition-vW)*.012);${code}${treatment}${['street','asphalt','paving','line','setts','plaza'].includes(detail) ? water : 'c*=1.-.23*uRain;'}diffuseColor.rgb*=c;gGlow=.05+.22*pow(gn(w*.045+5.),2.);}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(gRough,.2,1.);')
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(gBump.x,1.,-gBump.y,0.)).xyz);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.66,.36)*uNight*gGlow*3.;');
  };
  m.userData.pools=['street','asphalt','paving','line','setts','plaza'].includes(detail);
  m.customProgramCacheKey = () => 'ground' + detail + (treatment?'Survey':''); if (treatment||/vS/.test(code)) m.userData.lay = 'along'; return m;
}

function seaMat(time) {
  const m = new THREE.MeshStandardMaterial({ color: '#0d4258', roughness: .16, metalness: 0, envMapIntensity: 1.7, ...flat });
  m.onBeforeCompile = s => {
    s.uniforms.uT = time;
    s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_BATCHING\nvW=(modelMatrix*batchingMatrix*vec4(transformed,1.)).xyz;\n#else\nvW=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif\n');
    s.fragmentShader = 'varying vec3 vW;uniform float uT;' + NOISE + `
      float wave(vec2 p){float a=gn(p*.035+uT*vec2(.05,.09))*2.6;a+=gn(p*.13+uT*vec2(-.12,.2))*.9;a+=gn(p*.5+uT*vec2(.3,.35))*.28;a+=gn(p*1.7-uT*vec2(.5,.2))*.07;return a;}
    \n` + s.fragmentShader
      .replace('#include <color_fragment>', `float far=1.-smoothstep(60.,1100.,length(cameraPosition-vW));float hgt=wave(vW.xz);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.27,.30),smoothstep(1.7,3.2,hgt)*.6);float foam=smoothstep(.72,.82,gn(vW.xz*.5+uT*.2))*smoothstep(2.75,3.2,hgt)*far;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.88,.88),foam*.8);`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
        {float e=.35;float hx=wave(vW.xz+vec2(e,0.))-hgt,hz=wave(vW.xz+vec2(0.,e))-hgt;vec3 nw=normalize(vec3(-hx/e*(.25+.75*far),1.,-hz/e*(.25+.75*far)));normal=normalize((viewMatrix*vec4(nw,0.)).xyz);}`);
  };
  return m;
}

// Retain 200 m tiles close to the camera for depth precision. The far
// perimeter needs only a few rings out to the horizon. Both the coloured
// plane and its depth fill use the same snap point and world-space UVs.
export function horizonGrid() {
  const ticks=[-12500,-6400,-3200,-1600,-1000,-800,-600,-400,-200,0,200,400,600,800,1000,1600,3200,6400,12500];
  const n=ticks.length,g=new THREE.PlaneGeometry(1,1,n-1,n-1).rotateX(-Math.PI/2);
  const a=g.attributes.position;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)a.setXYZ(i*n+j,ticks[j],0,ticks[i]);
  g.setAttribute('aS',new THREE.BufferAttribute(new Float32Array(a.count*2),2));
  return g;
}

export function buildGround(scene, city, time, dark, wet) {
  seconds = time; rain = wet;
  night = dark; const g = new THREE.Group(), L = {}; let order = 50; const next = () => (order += .3); scene.add(g);
  const put = (f, mat, y, reach) => g.add(f.meshes(mat, next(), y, true, reach));
  // the land runs far past the edge of the data and fades into the haze
  const base=horizonGrid();
  const land = new THREE.Mesh(base, groundMat('#ffffff', 'land')); land.renderOrder = next(); land.receiveShadow = true; g.add(land);
  const sea = new Flat(9e9); for (const p of city.ground.sea) sea.poly(p);
  // beyond the northern edge there is only the Atlantic
  // On extended rides the real coastline continues both east and west
  // beyond the original rectangular sea caps.
  if(!city.atlas?.network){
  const [west, bz0, bx1] = city.bounds, bx0=city.coastWest??west; let shore = -1110; for (const p of city.ground.sea) for (let i = 0; i < p[0].length; i += 2) if (p[0][i] < bx0 + 2) shore = Math.max(shore, p[0][i + 1]); sea.poly([[-9500, -9000, 7000, -9000, 7000, bz0 + 1, -9500, bz0 + 1]]); sea.poly([[-9500, bz0, bx0 + 1, bz0, bx0 + 1, shore, -9500, shore + 900]]); sea.poly([[bx1 - 1, bz0, 7000, bz0, 7000, -2000, bx1 - 1, -2000]]);
  }
  put(sea, seaMat(time));
  const area = (k, color, det) => { const f = new Flat(); for (const p of city.ground[k] || []) f.poly(p); put(f, groundMat(color, det)); };
  area('dirt', '#ffffff', 'dirt'); area('plaza', '#ffffff', 'plaza'); area('green', '#ffffff', 'green'); area('pitch', '#e8ffe8', 'pitch'); area('parking', '#ffffff', 'asphalt'); area('pool', '#3aa9c4', 'plain');

  for (const k of ['side', 'kerb', 'foot', 'ped', 'lane', 'road', 'line', 'zebra', 'rail', 'bed', 'edge', 'slot', 'lawn']) L[k] = new Flat(['side','lane','road','line','zebra'].includes(k)?128:260);
  const deg = city.adj.map(l => l.filter(e => e.kind <= 4).length);
  const rad = new Float32Array(city.adj.length), sid = new Float32Array(city.adj.length), kin = new Uint8Array(city.adj.length).fill(9);
  // Only 18 cm on each margin of this strip remain visible outside the
  // asphalt. A finish at either vertex stays in its band at the inner edge.
  const kerbs={market:2,garden:1,mixed:5};
  for (const e of city.edges) {
    const lay = e.kind === 6 ? 'foot' : e.kind === 5 ? 'ped' : cobbled(city,e) ? 'lane' : 'road'; L[lay].ribbon(e.pts, e.w / 2);
    if (e.side > .3) {
      L.side.ribbon(e.pts, e.w / 2 + e.side);
      const mark=observedKerb(e),finish=e.axis?.id==='anfa'?3:kerbs[e.axis?.family]||0;
      const w=e.w/2+.18,left=mark?.[0]??finish,right=mark?.[1]??finish;
      // Match the near-field two-metre stones. The solid yellow median
      // uses a constant phase, with the opposite side left natural.
      const solid=mark?.[0]===5;
      const pitch=solid?0:mark?Math.floor(e.len/2)/e.len:1;
      L.kerb.ribbon(e.pts,w,w,solid?1.5:0,-left,-right,pitch);
    }
    for (const n of [e.a, e.b]) { if (e.w / 2 > rad[n]) rad[n] = e.w / 2; if (e.w / 2 + e.side > sid[n]) sid[n] = e.w / 2 + e.side; kin[n] = Math.min(kin[n], e.kind === 6 ? 6 : e.kind === 5 ? 5 : lay === 'lane' ? 4 : 0); }
    paintLanes(L,e,deg);
  }
  // The young date palm on Yacoub El Mansour, 2001050l–52l.
  // Paved rim, exposed sandy soil and a dark contact at the trunk.
  // Both pedestrian paths run outside the 1.5 m square.
  {
    const x=-3139.16,z=2906.87,dx=.7986,dz=-.6018;
    const square=(lot,h)=>lot.ribbon([x-dx*h,z-dz*h,x+dx*h,z+dz*h],h);
    square(L.edge,.75);
    square(L.bed,.631);
    L.slot.disc(x,z,.197,9);
  }
  // pavement runs up to the walls
  const edges=IPHONE ? perimeters(city.buildings) : null;
  if(!edges)for (const b of city.buildings) { const p = b.rings[0], v = b.style === 5; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if (Math.hypot(p[i] - p[j], p[i + 1] - p[j + 1]) > 3) (v ? L.lawn : L.side).ribbon([p[j], p[j + 1], p[i], p[i + 1]], v ? 11 : 2.4, 0); } // and lawns up to those of the villas
  for (const w of city.walls) if (w.gate && w.seed !== undefined) { const p = w.pts, l = Math.hypot(p[2] - p[0], p[3] - p[1]), nx = (p[3] - p[1]) / l, nz = -(p[2] - p[0]) / l, x = (p[0] + p[2]) / 2, z = (p[1] + p[3]) / 2; let d = 1; while (d < 9 && !city.roof(x + nx * d, z + nz * d)) d += .5; L.side.ribbon([x, z, x + nx * d, z + nz * d], l / 2); } // the way from the gate to the house
  // A junction has no lateral lane coordinate. Use the road centre
  // throughout its fill disc, otherwise tyre tracks form concentric rings.
  // Paving and setts use world coordinates. Plain kerbs keep a non-negative
  // second coordinate, outside the paint selector, and zero along-distance.
  for (let n = 0; n < rad.length; n++) { const x = city.nodes[n * 2], z = city.nodes[n * 2 + 1]; L[kin[n] === 6 ? 'foot' : kin[n] === 5 ? 'ped' : kin[n] === 4 ? 'lane' : 'road'].disc(x, z, rad[n],12,true); if (sid[n] > rad[n] + .3 && kin[n] < 5) { L.side.disc(x, z, sid[n],12,true); L.kerb.disc(x, z, rad[n] + .18,12,true); } }
  for (const [x, z, X, Z] of city.walks.zebra) { // white bars from kerb to kerb, along the way the cars go
    const l = Math.hypot(X - x, Z - z), dx = (X - x) / l, dz = (Z - z) / l; for (let o = .55; o < l - .3; o += 1) { const cx = x + dx * o, cz = z + dz * o; L.zebra.ribbon([cx - dz * 1.5, cz + dx * 1.5, cx + dz * 1.5, cz - dx * 1.5], .25); }
  }
  paintParking(city,L);
  if(city.boulevards)paintBoulevards(city,L);
  surveyedPaving(city,L);
  trackPaint(city.atlas?.trackwork||city.outerTracks,L);
  for (const t of city.trams) { L.edge.ribbon(t.pts, 2.0); L.bed.ribbon(t.pts, 1.72); for (const o of [-.75, .75]) { L.slot.ribbon(t.pts, .06 - o, .06 + o); L.rail.ribbon(t.pts, .028 - o, .028 + o); } }
  const steel = new Flat(); for (const t of city.rails) { L.bed.ribbon(t.pts, 1.9); for (const o of [-.75, .75]) steel.ribbon(t.pts, .06 - o, .06 + o); }
  /* pavements and lawns further off than this lie edge-on to the eye */
  if(edges){
    g.add(edges.lawn.build(groundMat('#e8eed8','green'),next()));
    g.add(edges.side.build(groundMat('#fff8ee','paving'),order+.1));
  } else put(L.lawn, groundMat('#e8eed8', 'green'), 0, 800);
  put(L.side, groundMat('#fff8ee', 'paving'), 0, 800); put(L.foot, groundMat('#fff4e4', 'paving'), 0, 800); put(L.ped, groundMat('#fff0dc', 'setts'), 0, 1100); put(L.kerb, groundMat('#ffffff', 'kerb',{},L.kerb.apron?apronStone:''), 0, 400);
  put(L.lane, groundMat('#f4ece0', 'setts')); put(L.road, groundMat('#ffffff', 'street')); put(L.line, groundMat('#ffffff', 'line',{},L.line.apron?apronLine:''), 0, 330); put(L.zebra, groundMat('#ffffff', 'line'), 0, 260);
  put(L.edge, groundMat('#c9c8c6', 'kerb')); put(L.bed, groundMat('#d2c6b6', 'bed')); put(L.slot, groundMat('#2c2a29', 'plain')); put(L.rail, groundMat('#c9c9cc', 'plain', { metalness: .9 })); put(steel, groundMat('#c9c9cc', 'plain', { metalness: .9 }));

  // a soft dark hem where walls meet the ground
  const hem = new Flat(200);
  if(!edges)for (const b of city.buildings) { const r = b.rings[0]; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) { const dx = r[i] - r[j], dz = r[i + 1] - r[j + 1], l = Math.hypot(dx, dz); if (l > 1.2) hem.ribbon([r[j], r[j + 1], r[i], r[i + 1]], 1.7, 0); } }
  const hm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying float v;\n#include <batching_pars_vertex>\nvoid main(){\n#include <batching_vertex>\nv=position.y;gl_Position=projectionMatrix*modelViewMatrix*batchingMatrix*vec4(position.x,0.,position.z,1.);}', fragmentShader: 'varying float v;void main(){gl_FragColor=vec4(.05,.04,.05,.42*v*v);}' });
  hm.userData.lay = 'edge'; g.add(edges ? edges.hem.build(hm,1,.03,true) : hem.meshes(hm, 1, .03, false, 300)); const surfaces=new Set();
  g.traverse(o=>{
    o.layers.enable(1);
    if(o.material?.userData?.pools)surfaces.add(o.material);
  });
  const depth=new THREE.Mesh(base,new THREE.MeshBasicMaterial({
    colorWrite:false,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:40
  }));
  depth.position.y=-.05;
  depth.renderOrder=90;
  scene.add(depth);
  return {surfaces,mirror:new WetMirror(g,surfaces),focus(x,z){
    edges?.focus(x,z,Scatter.reach);
    land.position.x=depth.position.x=200*Math.round(x/200);
    land.position.z=depth.position.z=200*Math.round(z/200);
  }};
}
