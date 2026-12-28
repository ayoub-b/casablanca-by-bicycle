// Mahkama du Pacha, Quartier des Habous. The square is on the south side,
// the long row of arches follows Boulevard Impérial. The two towers stand
// either side of a small door near the southeast corner.
import * as THREE from '../vendor/three.module.js';
import { arch, move, rect, slab } from './mosque.js';
import { Parts, surface } from './surface.js';

import { bazaar, gateway, signsAndWeaves } from './habous-shops.js';

const PI=Math.PI, signs=[-1,1];

// Deep-set casements with a dark iron lattice. Paint the stays into the
// glass, so distant windows still resolve into a single dark aperture.
function sash(map) {
  return new THREE.MeshStandardMaterial({map,color:'#718a95',roughness:.119,metalness:.31,envMapIntensity:1.55,emissiveMap:map,emissive:'#ffbc71',emissiveIntensity:0});
}
function lattice(tex) {
  const map=tex(128,192,(g,w,h)=>{
    const sky=g.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#3b4548');sky.addColorStop(.52,'#abc7ce');sky.addColorStop(1,'#393936');
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    g.fillStyle='#322e27ad';
    for(let i=0;i<8;i++)g.fillRect(i*16,85+(i*83)%55,16,h);
    g.fillStyle='#fff5cd38';g.fillRect(0,0,45,h);g.fillRect(88,0,12,h);
    for(const [color,d] of [['#99846a',3],['#16191b',0]]){
      g.fillStyle=color;
      for(let x=0;x<=w;x+=16)g.fillRect(x-2+d,0,x%64?4:8,h);
      for(let y=0;y<=h;y+=16)g.fillRect(0,y-2+d,w,y%64?4:8);
    }
  });
  return map;
}

// Build a whole elevation on the local XY plane with positive Z outside.
// Corner blocks and all other faces use the same metre-based coordinates.
function face(p,x0,z0,x1,z1) {
  const len=Math.hypot(x1-x0,z1-z0),c=(x1-x0)/len,s=(z1-z0)/len,yaw=-Math.atan2(s,c);
  const pos=(x,y,z)=>[x0+c*x-s*z,y,z0+s*x+c*z];
  const add=(m,geo,x,y,z,keep=false)=>p.add(m,geo,...pos(x,y,z),yaw,0,keep);
  const box=(m,x,y,z,w,h,d)=>p.box(m,w,h,d,...pos(x,y,z),yaw);
  const band=(m,y,h,d)=>box(m,len/2,y,d/2-.025,len,h,d);
  function window(x,y,w,h,z=.03,light=false){
    box('stone',x,y,z,w+.32,h+.32,.16);
    add(light?'lit':'glass',new THREE.PlaneGeometry(w,h),x,y,z+.092,true);
    if(w>.8 && h>1.16){
      for(const d of signs)box('cedar',x+d*w*.488,y,z+.118,.056,h,.056);
      box('teal',x,y,z+.122,.052,h,.068);
      box('teal',x,y+h*.15,z+.121,w,.056,.063);
    }
    box('cap',x,y-h*.5-.08,z+.115,w+.43,.16,.29);
  }
  function lantern(x,y,z){
    box('cedar',x,y+.32,z,.07,.08,.72);
    add('cedar',new THREE.CylinderGeometry(.076,.29,.26,6),x,y+.26,z+.32);
    add('lamp',new THREE.CylinderGeometry(.211,.143,.47,6),x,y-.11,z+.32);
    add('cedar',new THREE.CylinderGeometry(.18,.062,.18,6),x,y-.39,z+.32);
    for(const d of signs)box('cedar',x+d*.112,y-.11,z+.461,.022,.49,.038);
    for(const dy of [-.26,.057])add('bronze',new THREE.CylinderGeometry(.213,.213,.027,6),x,y+dy,z+.32);
    add('bronze',new THREE.SphereGeometry(.062,6,5),x,y-.52,z+.32);
  }
  function opening(x,y,w,h,W,H,z,depth,material='stone'){
    add(material,slab(rect(W,H),[move(arch(w,h),0,.012)],depth),x,y,z);
  }
  return {len,pos,add,box,band,window,opening,lantern};
}

// A hipped green roof, with individually unwrapped slopes. The central
// octagon and its slender neighbour use the same pitch as the square wings.
function roof(p,x,y,z,r,h,n=4) {
  const a=PI/n,w=r*Math.tan(a),run=Math.hypot(r,h);
  for(let i=0;i<n;i++){
    const t=i*2*a,c=Math.cos(t),s=Math.sin(t);
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute([-w,0,r,w,0,r,0,h,0],3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute([-w,0,w,0,0,run],2));
    geo.computeVertexNormals();
    p.add('tile',geo,x,y,z,t,0,true);
    p.box('cap',w*2+.12,.19,.3,x+s*(r-.13),y-.09,z+c*(r-.13),t);
    const rib=new THREE.CylinderGeometry(.065,.092,Math.hypot(w,run),6);
    rib.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0,1,0),new THREE.Vector3(-w,h,-r).normalize()));
    p.add('tile',rib,x+(c*w+s*r)/2,y+h/2,z+(c*r-s*w)/2,t);
  }
  p.add('bronze',new THREE.CylinderGeometry(.026,.06,.65,6),x,y+h+.17,z);
  p.add('bronze',new THREE.SphereGeometry(.14,8,6),x,y+h+.24,z);
}

function belvedere(p,x,z){
  const r=4.51,w=2*r*Math.tan(PI/8);
  const drum=(m,y,h,radius)=>p.add(m,new THREE.CylinderGeometry(radius/Math.cos(PI/8),
    radius/Math.cos(PI/8),h,8).rotateY(PI/8),x,y,z);
  drum('stone',11.35,23.1,r);
  drum('stone',23.28,1.63,r+.32);
  drum('cap',22.51,.2,r+.39);
  drum('cap',24.02,.16,r+.39);
  roof(p,x,24.1,z,r+.57,6.12,8);
  for(let i=0;i<8;i++){
    const a=PI*i/4,c=Math.cos(a),s=Math.sin(a);
    const xx=x+s*r,zz=z+c*r;
    const f=face(p,xx-c*w/2,zz+s*w/2,xx+c*w/2,zz-s*w/2);
    f.box('carved',w/2,21.14,.026,w,2.38,.074);
    f.box('cedar',w/2,21.63,.081,w,1.49,.051);
    f.box('white',w/2,17.1,.009,w-.42,4.76,.05);
    f.window(w/2,17.24,.49,.59,.049);
    f.window(w/2,23.27,.39,.45,.37);
    // Interlocking timber corbels support the projecting stone crown.
    for(let k=0;k<4;k++){
      const dx=(k+.5)*w/4;
      f.box('stone',dx,21.02,.19,.2,1.34,.51);
      f.box('stone',dx,20.33,.12,.28,.22,.35);
      for(const d of signs){
        const strut=new THREE.BoxGeometry(.145,1.1,.39).rotateZ(-d*.49);
        f.add('cap',strut,dx+.23*d,21.9,.26);
      }
    }
    if(i!==0) {
      f.window(w/2,8.35,.76,1.1);
      continue;
    }
    // A projecting gallery with a teal double door and carved soffit.
    f.opening(w/2,7.86,3.04,4.55,w,5.48,.01,.35);
    f.box('teal',w/2,9.23,.1,1.62,2.77,.16);
    for(const d of signs)f.window(w/2+d*.36,9.4,.51,1.57,.14,true);
    f.box('carved',w/2,13.07,.42,w,.76,.53);
    f.box('cap',w/2,13.56,.36,w+.46,.2,1.02);
    f.box('cap',w/2,7.86,.7,w+.09,.29,1.58);
    f.box('carved',w/2,8.43,1.28,w,.91,.26);
    f.box('cap',w/2,8.99,1.28,w+.22,.19,.4);
    for(const d of signs){
      f.box('stone',w/2+d*(w/2-.09),8.43,.67,.24,.98,1.47);
      f.box('cap',w/2+d*1.59,10.96,.32,.18,4.18,.36);
    }
    for(let k=0;k<4;k++)for(let j=0;j<3;j++)
      f.box('stone',(k+.5)*w/4,7.51-j*.31,.47-j*.1,.32,.32,1.54-j*.44);
    f.window(w/2,4.46,.65,1.26);
    f.box('cedar',w/2,1.96,.044,1.02,.52,.11);
    f.box('inlay',w/2,1.96,.113,.91,.42,.041);
  }
}

function door(f,x,y,z,w,h,style=0){
  const count=[6,4,5][style],panel=style===2?'rust':'teal';
  f.box('cedar',x,y+h/2,z-.055,w+.21,h+.23,.09);
  f.box(panel,x,y+h/2,z,w,h,.14);
  f.box('cedar',x,y+h/2,z+.076,.027,h,.05);
  f.box('bronze',x,y+.133,z+.088,w-.04,.143,.044);
  for(const s of signs){
    const dx=x+s*w*.25;
    for(let j=0;j<count;j++){
      const cy=y+(j+.5)*h/count;
      f.box('cedar',dx,cy,z+.08,w*.43,h*.74/count,.07);
      f.box(j===count-1||style===1&&j===0?'inlay':panel,dx,cy,z+.117,w*.406,h*.6/count,.036);
      if(style===1)for(const d of signs)f.box('bronze',dx+w*.16*d,cy,z+.14,.042,.042,.028);
    }
    f.box('cedar',x+s*(w/2+.065),y+h/2,z+.07,.11,h+.22,.15);
    f.add('bronze',new THREE.CylinderGeometry(.104,.145,.045,style?8:4).rotateX(PI/2),x+s*.2,y+1.37,z+.166);
    f.add('bronze',new THREE.TorusGeometry(.117,.024,6,style===2?5:14),x+s*.2,y+1.23,z+.18);
  }
}

function square(p) {
  const front=face(p,0,0,50.13,0),{box,opening}=front;
  // Central high parapet, with two broad recessed arches over stone stairs.
  box('white',14,11.67,.04,16,23.4,1.59);
  box('stone',14,23.28,.22,16.3,.32,1.91);
  box('cap',14,21.92,.17,16.18,.24,1.73);
  for(const x of [6.8,21.2]){
    box('stone',x,11.72,.87,1.6,23.41,.2);
    for(let j=0;j<13;j++)box('stone',x+(x<14?1:-1)*.92,.92+j*1.72,.86,.46,.85,.18);
  }
  for(const x of [10.47,17.53]){
    for(const y of [2.4,13.09]){
      opening(x,y,4.72,7.18,5.58,7.75,.85,y<10?.86:.41,y<10?'stone':'white');
      if(y<10){
        box('cap',x,10.18,1.31,5.82,.19,.94);
        for(const d of signs)box('cap',x+d*2.52,6.6,1.57,.79,.22,.53);
        for(const d of signs)front.lantern(x+d*2.52,5.17,1.84);
      }
      if(y<10)door(front,x,y,.95,2.46,4.31,1);
      else front.window(x,y+3.46,1.04,1.27,.91);
    }
    for(const dx of signs)box('stone',x+dx*2.63,8.28,1.1,.71,11.9,.51);
  }
  for(let i=0;i<12;i++){
    box('stone',14,.1+i*.2,1.29+(11-i)*.152,15.2,.22,1.21+(11-i)*.304);
    box('cap',14,.18+i*.2,1.9+(11-i)*.304,15.26,.072,.16);
  }
  for(const d of signs){
    const slope=new THREE.BoxGeometry(.61,.46,4.29).rotateX(.575);
    front.add('cap',slope,14+d*7.36,1.48,3.54);
  }
  for(const x of [3.1,26.8,45.64]){
    const size=x<5?5.9:8.82;
    box('white',x,10.23,-size/2+.24,size,20.55,size);
    box('cap',x,19.18,.23,size,.23,.26);
    roof(p,x,20.56,-size/2+.24,size/2+.2,size*.37);
    for(const d of signs){
      box('stone',x+d*(size/2-.18),10.18,.25,.43,20.4,.18);
      for(let j=0;j<12;j++)box('stone',x+d*(size/2-.47),.5+j*1.62,.26,.24,.53,.18);
    }
    front.window(x,19.84,.77,.48,.33);
    front.window(x,17.26,1.05,1.21,.33);
    opening(x,11.31,1.88,3.68,2.53,4.47,.26,.18,x===26.8?'stone':'white');
    front.window(x,12.76,1.26,1.91,.28,true);
    if(x===26.8){
      front.window(x,8.91,.9,.98,.28);
      box('stone',x,3.08,.67,size,6.45,.98);
      box('cap',x,6.29,.77,size+.15,.23,1.14);
    }else{
      const width=size*.52;
      // A recessed, shadowed arcade. On the east the low door is
      // set back under the taller stone gate facing the boulevard.
      opening(x,0,width,6.39,size,8.04,.26,1.34);
      box('cap',x,8.1,.95,size+.26,.25,1.64);
      box('cedar',x,3.24,.31,width*1.12,6.5,.075);
      for(let j=-4;j<=4;j++)box('teal',x+j*width*.096,4.12,.402,.035,1.41,.054);
      for(const y of [3.56,4.72])box('bronze',x,y,.442,width*.79,.036,.035);
      box('cap',x,.114,1.025,width,.215,1.59);
      door(front,x,.23,.49,width*.62,3.32,2);
      for(const d of signs){
        const edge=x+d*(width/2+.43);
        box('stone',edge,3.26,1.71,.56,6.5,.41);
        box('cap',edge,6.64,1.74,.94,.33,.51);
        box('cap',edge,.5,1.74,.94,1,.47);
        front.lantern(edge,4.17,2.01);
      }
      box('cap',x,6.85,1.61,width+1.84,.21,.54);
    }
  }
  belvedere(p,34.49,-.54);
  // Slender turret, stone gate and green tiled porter's canopy.
  p.add('stone',new THREE.CylinderGeometry(1.7,1.75,24.09,8),39.48,11.94,-.53);
  roof(p,39.48,23.98,-.53,1.88,2.61,8);
  for(const y of [15.15,21,23.3])front.window(39.48,y,.45,.66,1.2);
  box('stone',39.7,2.3,1.28,3.48,4.8,2.6);
  roof(p,39.7,4.7,1.23,1.82,1.47);
  door(front,39.7,.03,2.73,1.68,2.96,1);
  box('carved',39.7,3.54,2.62,2.11,.82,.22);
  for(const d of signs)box('mosaic',39.7+d*1.117,1.26,2.608,.29,2.43,.14);
  for(let i=0;i<2;i++){
    box('cap',39.7,.104+i*.126,3.06-i*.2,2.27,.138,.8-i*.11);
    box('mosaic',39.7,.094+i*.126,3.47-i*.255,2.28,.099,.034);
  }
  for(const d of signs){
    const dx=39.7+d*1.35;
    box('cap',dx,1.52,2.72,.126,2.99,.236);
    box('cap',dx,.36,2.72,.221,.7,.312);
    box('cap',dx,2.93,2.72,.233,.22,.316);
  }
  gateway(front,39.7);
  front.lantern(38.45,3.04,2.88);
  front.lantern(40.98,3.04,2.88);
}

// A shaded gallery runs up the lane. The smaller windows on the secondary
// elevations retain the rhythm around the entire block.
function side(f,arcade,shops){
  const n=Math.max(1,Math.round(f.len/4.64)),width=f.len/n;
  f.band('stone',16.81,.26,.24);
  f.band('tile',17.27,.28,.31);
  if(arcade)f.band('cap',6.26,.24,.63);
  else f.band('stone',1.22,2.77,.16);
  for(let i=0;i<n;i++){
    const x=(i+.5)*width;
    if(arcade){
      f.opening(x,0,width*.75,5.25,width,6.21,.015,.42);
      f.box('cedar',x,2.63,.028,width*.8,5.24,.04);
      if(shops&&i>=1&&i<=4){
        bazaar(f,x,width,i-1);
      }else if(i%4===0){
        door(f,x,.05,.16,width*.54,3.19,(i/4+1)%3);
        f.lantern(x,4.39,.17);
      }else{
        const pair=i%4===2;
        if(pair)for(const d of signs)f.window(x+d*.66,2.09,.92,2.34,.08,true);
        else f.window(x,2.09,width*.5,2.17,.08,i%4===3);
        f.box('stone',x,.33,.09,width*.75,.67,.23);
      }
      f.box('cap',i*width,3.06,.25,width*.23,.21,.56);
    }else f.window(x,4.42,.97,1.64);
    if(i%3!==1)f.window(x,9.18,1.04,1.36,.03,i%5===1);
    f.window(x,13.49,1.22,1.74,.03,i%3===0);
  }
}

export function buildHabous({city,site,tex,night}){
  if(!city.mahkama)return;
  const r=city.mahkama.rings[0],x=r[20],z=r[21],a=Math.atan2(r[19]-z,r[18]-x);
  const c=Math.cos(a),s=Math.sin(a),pts=[];
  for(let i=0;i<r.length;i+=2){
    const u=r[i]-x,v=r[i+1]-z;
    pts.push([c*u+s*v,c*v-s*u]);
  }
  const g=site(x,z,a*180/PI),p=new Parts();
  const mass=slab(pts.map(([u,v])=>new THREE.Vector2(u,-v)),[],city.mahkama.h+.25);
  p.add('white',mass.rotateX(-PI/2),0,-.25,0);
  square(p);
  for(let i=0;i<9;i++){
    const f=face(p,...pts[i+1],...pts[i]);
    if(f.len>6)side(f,i>=3,i===8);
    if(i===8){
      // Narrow sandstone margins follow the frontage, clear of the lane.
      f.box('cap',f.len/2,.032,.46,f.len,.064,.92);
      for(let j=0;j<33;j++)f.box('stone',(j+.5)*f.len/33,.033,1.01,f.len/33-.015,.066,.18);
      for(let j=1;j<=4;j++)f.box('mosaic',(j+.5)*f.len/6,.065,.75,3.17,.012,.29);
    }
  }
  // The monuments own their collisions. Leave the narrow lane unobstructed.
  const obstacle=points=>city.addSolidRing(Float32Array.from(points.flatMap(([u,v])=>[x+c*u-s*v,z+s*u+c*v])));
  obstacle([[6.4,0],[6.4,5.24],[21.6,5.24],[21.6,0]]);
  obstacle([[29.9,0],[29.9,1.33],[32.6,3.98],[36.4,3.98],[38,2.59],[41.45,2.59],[41.45,0]]);
  obstacle([[42.6,0],[42.6,1.91],[48.7,1.91],[48.7,0]]);
  obstacle([[.2,0],[.2,1.91],[6,1.91],[6,0]]);
  for(const [u,v] of [[37.58,3.14],[41.95,1.51]]){
    const x0=x+c*u-s*v,z0=z+s*u+c*v;
    city.addSolid(x0,z0,x0+.01,z0,.45);
  }
  // One extra date palm beside the stair, using the existing foliage
  // renderer and a collision radius matching the neighbouring trees.
  const px=x+23.8*c-4.9*s,pz=z+23.8*s+4.9*c;
  city.garden[2]=Float32Array.of(...city.garden[2],px,pz);
  city.addSolid(px,pz,px+.01,pz,.28);
  parvis(p);
  const grid=lattice(tex);
  const ash=color=>surface('ashlar',9,{night,color,flood:.33,macro:.21});
  const plain=color=>new THREE.MeshStandardMaterial({roughness:.72,color});
  const materials={
    white:surface('plaster',4,{night,color:'#fbf4df',flood:.29,macro:.12}),
    stone:ash('#c9ac94'),cap:ash('#eed5b8'),
    carved:surface('carved',2.2,{night,color:'#be9e82',flood:.49}),
    tile:surface('rooftile',2.4,{night,flood:.12,side:THREE.DoubleSide}),
    inlay:surface('bronze',3,{night,flood:.49,metalness:.52}),
    mosaic:surface('zellige',3,{night,flood:.3}),
    atlas:signsAndWeaves(tex),
    leaf:plain('#586d3e'),linen:plain('#d6b98b'),rust:plain('#a44d30'),bronze:new THREE.MeshStandardMaterial({color:'#c69952',metalness:.54,roughness:.37}),
    teal:plain('#185051'),cedar:plain('#331e15'),
    lamp:new THREE.MeshStandardMaterial({color:'#e4c487',emissive:'#ffb657',emissiveIntensity:.05}),
    lit:sash(grid),glass:sash(grid)
  };
  // Smaller stones than on the mosque, keeping its shared map immutable.
  for(const [key,geo] of Object.entries(p.geos())){
    if(!/^(stone|cap)/.test(key))continue;
    const uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*2.18,uv.getY(i)*2.18);
  }
  for(const m of [materials.rust,materials.teal,materials.cedar,materials.linen])grain(m);
  materials.lit.userData.glazing=materials.glass.userData.glazing=true;
  for(const m of [materials.white,materials.stone,materials.cap])patina(m);
  p.put(g,materials);
  return n=>{ materials.atlas.emissiveIntensity=.13+n*.79; materials.lit.emissiveIntensity=n*1.4; materials.lamp.emissiveIntensity=.05+n*2.4; };
}

// A narrow path to the monumental stair, with a broader apron in front of
// the gates. The lawn stays open on both sides. Everything is flush enough
// to cross on a bicycle without invisible kerbs.
function parvis(p){
  const floor=(m,x,z,w,d,h=.064)=>p.box(m,w,h,d,x,h/2,z);
  floor('cap',22.5,6.45,45,13);
  floor('cap',47.55,2.24,5.1,4.56);
  floor('cap',14,27.88,10,29.86);
  for(const x of [9.18,18.82]){
    floor('mosaic',x,24.77,.36,36,.069);
    floor('teal',x,24.77,.049,36,.071);
  }
  for(const x of [7.28,20.72])floor('mosaic',x,8.85,.56,7.53,.069);
  for(const z of [6.9,12.6,22.64,32.68,42.5])floor('mosaic',14,z,9.3,.32,.068);
  for(const [x,w] of [[4.5,9],[32,26]])floor('mosaic',x,12.61,w,.41,.068);
  for(let i=0;i<4;i++){
    const x=14,z=17.62+6.6*i;
    p.box('teal',1.53,.07,1.53,x,.035,z,PI/4);
    p.box('mosaic',1.4,.073,1.4,x,.0365,z,PI/4);
  }
  // Shop-side kerb turns into a stone apron at the two portals.
  for(let j=0;j<7;j++)floor('mosaic',39.7,4.2+j*1.2,3.37,.13,.072);
  for(const x of [37.95,41.45])floor('teal',x,8.05,.071,8.62,.072);
  // Square bronze tree grate around the date palm.
  floor('cedar',23.8,4.9,1.56,1.56,.071);
  for(let i=-5;i<=5;i++)floor('bronze',23.8+.132*i,4.9,.033,1.51,.086);
}

// Dark wash beneath the horizontal ledges and irregular splash damage at
// ground level. Use world coordinates so neighbouring blocks share streaks.
function patina(m){
  const base=m.onBeforeCompile;
  m.customProgramCacheKey=()=> 'habousMasonry';
  m.onBeforeCompile=s=>{
    base(s);
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float streak=sn(vWp*vec3(3.2,.23,3.2));
      float wetfoot=1.-smoothstep(.0,.48+1.25*streak,vWp.y);
      float eave=1.-smoothstep(.0,.92,abs(vWp.y-16.72));
      eave+=1.-smoothstep(.0,.69,abs(vWp.y-6.12));
      diffuseColor.rgb*=1.-vec3(.50,.57,.60)*wetfoot
        -(.19*eave+.08)*smoothstep(.24,.89,streak);
    `);
  };
}

// Sun-bleached grain on the painted shutters. The same small shader gives
// the earthenware its hand-thrown rings by following the curved normals.
function grain(m){
  m.customProgramCacheKey=()=> 'habousPaint';
  m.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 vTimber;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vTimber=position;');
    s.fragmentShader='varying vec3 vTimber;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 p=vTimber;
      float grain=(p.x+.85*p.z)*79.+.61*sin(p.y*8.);
      float fibre=sin(grain+.7*sin(grain*.47));
      float side=abs(dot(normalize(vViewPosition),normalize(vNormal)));
      float volume=.62+.36*smoothstep(.04,.87,side);
      diffuseColor.rgb*=volume*(.96+.054*fibre+.052*sin(61.*p.y));
    `);
  };
}
