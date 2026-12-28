import {uploadOnce} from './upload.js';
// Street-facing details drawn from the three photo references in README.
// The fronts face local -Z. Positive X runs to the viewer's left.
import * as THREE from '../vendor/three.module.js';
import { Shape } from './kit.js';
import { arch, rect, slab, strip, move } from './mosque.js';

const ivory = '#eee8d7', white = '#fff9e9', shadow = '#baa98e', bronze = '#735037';
const iron = '#27282a', glass = '#30414a', wood = '#663c21', red = '#a13b29';
const pi = Math.PI;
function builder() {
  const shape = new Shape();
  const box = (color,w,h,d,x,y,z,ry=0) => shape.box(w,h,d,{color,at:[x,y,z],rot:[0,ry,0]});
  return {shape,box};
}

export function frontages({site,mesh,tex,painted,clock,market}) {
  // A single transparent atlas for the lettering, cast shadow and shaded edge.
  const letters = tex(1024,512,(q,w) => {
    q.textBaseline = 'middle';
    q.textAlign = 'center';
    for (const [i,text,ink] of [[0,'R I A L T O',red],[1,'CINÉMA   THÉÂTRE',red],
      [2,'RICK’S  CAFÉ',iron],[3,'السوق المركزي   •   MARCHÉ CENTRAL','#345954']]) {
      q.font = '700 '+[114,88,103,58][i]+'px Alexandria, sans-serif';
      q.shadowColor = '#31180099';
      q.shadowBlur = 4;
      q.shadowOffsetY = 5;
      q.fillStyle = ink;
      q.fillText(text,w/2,i*128+65,w-22);
    }
  });
  const sign = new THREE.MeshStandardMaterial({map:letters,alphaTest:.32,roughness:.7,
    emissiveMap:letters,emissive:'#ffdbac',emissiveIntensity:0});
  function name(g,index,x,y,z,w,h,r=0) {
    const geo = new THREE.PlaneGeometry(w,h,r ? 64 : 1);
    const {position:p,uv} = geo.attributes;
    for (let i=0;i<p.count;i++) {
      uv.setY(i,(3-index+uv.getY(i))*.25);
      if (!r) continue;
      // Wrap over the drum and continue along both tangent walls.
      const a = pi/4+p.getX(i)/r, t = Math.max(0, Math.min(pi/2,a));
      p.setXYZ(i,-r*(Math.sin(t)+(a-t)*Math.cos(t)),p.getY(i),
        -r*(Math.cos(t)-(a-t)*Math.sin(t)));
    }
    if (r) geo.computeVertexNormals();
    mesh(g,geo,sign,x,y,z,r ? 0 : pi);
  }
  const lamp = new THREE.MeshStandardMaterial({color:'#fff1c8',emissive:'#ffb664'});
  const lit = (g,x,y,z,w,h,d) => mesh(g,new THREE.BoxGeometry(w,h,d),lamp,x,y,z);
  {
    // Cinéma Rialto, outside corner of the block on Rue Salah Ben Bouchaib.
    const g = site(508.2,64.6,22.4), {shape,box} = builder();
    const band = (color,y,h,r) => {
      box(color,10,h,r,9,y,4-r/2);
      box(color,r,h,7,4-r/2,y,7.5);
      shape.cyl(r,r,h,48,{color,at:[4,y,4]});
    };
    box(ivory,10,12,7,9,6,7.5);
    band(ivory,6,12,4);
    // Fluted drum, projecting cornices and stepped Art Deco crown.
    for(const [y,h,r,c] of [[.36,.72,4.1,shadow],[3.58,.22,4.3,shadow],[3.94,.55,4.7,white],
      [4.25,.12,4.8,red],[8,.12,4.14,shadow],[9,1.9,4.17,ivory],[10.08,.23,5,shadow],
      [11.02,1.7,5,white],[11.94,.18,5.08,ivory],[12.32,.55,4,ivory]]) band(c,y,h,r);
    for (const [y,r,h] of [[12.8,3.98,1.7],[13.74,4.04,.17],[14.25,3.4,1]]) {
      shape.cyl(r,r,h,48,{at:[4,y,4],color:white});
    }
    shape.add(new THREE.SphereGeometry(3.21,32,12,0,2*pi,0,pi/2),
      {at:[4,14.7,4],scale:[1,.7,1],color:ivory});
    for (let i=0;i<=6;i++) {
      const a=i*pi/12, s=Math.sin(a), c=Math.cos(a);
      const panel = (color,w,h,r,y) => box(color,w,h,.12,4-r*s,y,4-r*c,a);
      panel(i%2 ? red : white,.49,3.55,4.02,6.12);
      panel(bronze,1.04,3.33,4,1.7);
      panel(glass,.91,2.38,4.06,1.83);
      panel('#d89e4a',.046,.6,4.16,1.32);
      panel('#e6bb74',.95,.05,4.15,2.58);
    }
    for (const side of [0,1]) for (let i=0;i<(side?2:3);i++) {
      const t=6.1+i*3;
      const panel = (c,w,h,y,d) => box(c,w,h,.13,side?-d:t,y,side?t:-d,side*pi/2);
      panel(shadow,2.46,3.1,6.16,.025);
      panel('#8b4937',2.21,2.91,6.16,.12);
      for (let j=-3;j<=3;j++) box('#693123',.055,2.91,.05,side?-.21:t+j*.31,6.16,side?t+j*.31:-.21,side*pi/2);
      panel(iron,2.38,3.51,1.8,.01);
      panel(bronze,1.76,2.53,1.82,.1);
      panel('#284950',1.57,2.35,1.82,.18);
      panel('#e2ac6b',1.46,.3,2.43,.27);
      panel(red,1.1,.64,1.62,.27);
    }
    name(g,0,4,9,4,8.4,1.49,4.24);
    name(g,1,4,11.02,4,18,1.45,5.075);
    name(g,0,4,3.94,4,6.6,.59,4.745);
    for(let i=0;i<15;i++) {
      const a = (i+.5)*pi/30;
      lit(g,4-4.46*Math.sin(a),3.62,4-4.46*Math.cos(a),.12,.1,.12);
    }
    mesh(g,shape.build(),painted);
  }
  {
    // Rick's Café. Upper salon overlooking the carved wooden entrance.
    const g=site(-30,-1116,-22), {shape,box}=builder();
    box(white,14,9.28,11,0,4.64,0);
    for(const y of [.42,4.34,8.76,9.29]) box(ivory,14.22,.19,11.25,0,y,0);
    box(white,5.1,6.1,1.2,0,7.42,-5.83);
    box(ivory,5.67,.24,1.62,0,10.43,-5.85);
    for (let i=-31;i<=31;i++) {
      shape.cyl(.116,.116,.42,7,{rot:[pi/2,0,0],at:[i*.225,9.42,-5.55],color:i%3?'#4b5541':'#696f55'});
    }
    // Backlit brass nameplate beside the entrance.
    box(ivory,2.38,.55,.09,0,4.02,-5.75);
    name(g,2,0,4.02,-5.81,2.32,.42);
    box(shadow,3.8,4.12,.14,0,2.07,-5.56);
    box(wood,3.2,3.77,.16,0,1.9,-5.68);
    for (const s of [-1,1]) {
      for (const x of [3.87,5.32]) {
        const path=move(arch(1.02,2.69),x*s,5.16);
        shape.add(slab(path,[],.08),{color:wood,at:[0,0,-5.62]});
        shape.add(strip(path,.15,.13),{color:ivory,at:[0,0,-5.65]});
        box('#291f21',.74,1.99,.1,x*s,6.22,-5.67);
        box(bronze,.065,2.32,.1,x*s,6.39,-5.74);
      }
      box(ivory,2.96,.14,.42,4.59*s,5.09,-5.69);
      box(iron,2.42,2.48,.13,4.78*s,2.08,-5.58);
      box('#795536',2.13,2.22,.13,4.78*s,2.08,-5.68);
      for (let i=-4;i<=4;i++) box(iron,.053,2.28,.07,4.78*s+i*.234,2.08,-5.79);
      for (const y of [1.32,2.08,2.84]) box(iron,2.25,.065,.09,4.78*s,y,-5.79);
      for (const y of [.84,2.49]) {
        box('#9c592b',1.29,1.36,.12,s*.77,y,-5.81);
        box('#754022',1.11,1.18,.08,s*.77,y,-5.91);
      }
      shape.ball(.08,{at:[s*.17,1.42,-6],color:'#d6ae5b'});
      for (const [y,r,h,z] of [[2.03,.22,4,-5.86],[3.93,.36,.33,-5.86],[7.83,.16,3.42,-6.49],[9.21,.31,.3,-6.49]]) {
        shape.cyl(r,r*.96,h,14,{at:[s*(y<5?1.89:2.33),y,z],color:y<5?wood:ivory});
      }
      lit(g,s*2.83,3.05,-5.85,.29,.6,.35);
      for(const y of [2.72,3.4]) box(iron,.47,.12,.48,s*2.83,y,-5.85);
    }
    box(glass,4.34,3.06,.12,0,7.47,-6.5);
    for(let i=-3;i<=3;i++) box(iron,.066,3.09,.12,i*.632,7.47,-6.61);
    for(let j=0;j<=5;j++) box(iron,4.31,.064,.08,0,6+j*.61,-6.62);
    box(shadow,5.76,.46,2.35,0,4.68,-6.44);
    box(white,5.98,.24,2.56,0,4.99,-6.44);
    box(ivory,5.76,.17,.27,0,6.08,-7.48);
    for(let k=-10;k<=10;k++) {
      shape.cyl(.064,.101,.96,8,{at:[k*.268,5.56,-7.48],color:white});
      shape.ball(.112,{at:[k*.268,5.52,-7.48],color:ivory},6);
    }
    lit(g,0,4.44,-6.48,3.6,.04,.32);
    name(g,2,0,9.73,-6.48,4.33,.75);
    mesh(g,shape.build(),painted);
  }
  // Both the rear shopping lane and the boulevard have street fronts.
  // Reuse the gate geometry on the tram side of the market.
  const entrance = new THREE.Group();
  marketGate(entrance,mesh,painted,clock,name,lit);
  const boulevard = entrance.clone();
  boulevard.rotation.y = pi;
  market.add(entrance,boulevard);
  return n => { sign.emissiveIntensity=.08+n*.91; lamp.emissiveIntensity=.19+n*2.1; };
}

function marketGate(g,mesh,painted,clock,name,lit) {
  const {shape,box} = builder();
  const gate = arch(5.36,7.56);
  gate[0].y = gate.at(-1).y = .001;
  shape.add(slab(rect(14,11),[gate],1.68),{at:[0,0,-31.85],color:ivory});
  // Deep, shaded passage behind the gate. The decorative arch is not a shortcut.
  box('#262323',6.9,8,.12,0,4,-30.1);
  for(const s of [-1,1]) {
    box(ivory,3.8,9.3,.19,s*4.86,4.7,-30.16);
    box(shadow,.54,10.96,.6,s*6.79,5.48,-31.85);
    for(const y of [.5,9.8,10.4]) box(ivory,.94,.33,.79,s*6.79,y,-31.98);
    box('#406455',2.24,2.4,.15,s*5.25,1.28,-31.97);
    // Geometric zellige in the spandrels above eye level.
    box('#42705f',2.13,6.98,.16,s*5.25,5.97,-31.99);
    for(let i=0;i<5;i++) for(let j=0;j<16;j++) {
      const col=(i+j)%2 ? '#82906b' : '#c99859';
      shape.box(.245,.245,.045,{at:[s*(4.42+i*.414),2.79+j*.42,-32.09],rot:[0,0,pi/4],color:col});
    }
    box('#836143',.17,7.18,.25,s*4.04,5.97,-32.05);
    box('#795736',.19,7.59,.18,s*2.35,3.78,-30.31);
    lit(g,s*2.2,3.56,-30.39,.14,1.15,.12);
  }
  for(const [w,h,color] of [[7.36,8.85,'#b88352'],[6.84,8.53,'#796048'],[6.4,8.24,'#c8a373'],
    [5.94,7.94,'#946642'],[5.46,7.64,'#d7b884']])
    shape.add(strip(arch(w,h),.24,.23),{at:[0,0,-31.89],color});
  for(const [y,w,h,c] of [[9.33,12.76,.42,'#386250'],[9.58,13,.13,bronze],[10.78,14.4,.24,ivory],[11.03,14.6,.18,white]])
    box(c,w,h,.48,0,y,-31.96);
  name(g,3,0,10.16,-31.96,9.9,.92);
  shape.cyl(.72,.72,.24,32,{at:[0,11.02,-32.41],rot:[pi/2,0,0],color:'#32484b'});
  mesh(g,new THREE.CircleGeometry(.6,32),clock,0,11.02,-32.55,pi);
  mesh(g,shape.build(),painted);
  marketTrays(g,mesh,painted);
}

// One shared peel mesh for the entire market. The near layer sits over
// a smaller, co-located shadow caster that also reads at street distance.
function produce() {
  const geo=new THREE.IcosahedronGeometry(1,1);
  const pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++) {
    const y=pos.getY(i);
    pos.setY(i,y-.11*Math.max(0,1-(1-y)*9));
  }
  const peel=new THREE.MeshStandardMaterial({roughness:.48});
  peel.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 peelPoint;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      peelPoint=position;`);
    s.fragmentShader='varying vec3 peelPoint;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 fruit=normalize(peelPoint);
      float pit=length(fruit.xz);
      float speck=sin(fruit.x*63.+fruit.y*47.)*cos(fruit.z*71.-fruit.x*49.);
      float pore=speck*(1.-smoothstep(.035,.18,fwidth(fruit.y)+fwidth(fruit.x)));
      float fleck=.5+.5*sin(fruit.x*13.+fruit.z*7.)*sin(fruit.y*19.-fruit.x*8.);
      float occlusion=.42+.58*smoothstep(-.72,.59,fruit.y);
      float stem=(1.-smoothstep(.075,.21,pit))*step(.6,fruit.y);
      diffuseColor.rgb*=occlusion*(.89+.15*fleck+.16*pore);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.074,.10,.018),stem);
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor+=.09*pore+.14*stem;`);
  };
  return [geo,peel];
}

function marketTrays(g,mesh,painted) {
  const {shape,box}=builder(), coarse=builder();
  // A single atlas for woven valances and hand-lettered prices.
  const ticket=marketSigns(g);
  frameBays(shape,box,ticket);
  // Produce in sloping wooden trays between the tiled piers.
  const fruit=new THREE.OctahedronGeometry(1,0);
  const dirs=fruit.attributes.position.clone();
  fruit.setAttribute('normal',dirs); // smooth even on the eight distant faces
  const [geo,peel]=produce(), transform=new THREE.Object3D(), tint=new THREE.Color(), heights=[.85,1.14,.96];
  for(const s of [-1,1]) for(let i=0;i<3;i++) {
    const x=s*(14.05+i*5.62);
    const display=new THREE.InstancedMesh(geo,peel,144);
    display.name='fresh produce';
    display.receiveShadow=true;
    display.count=0;
    // Individually striped fabric and a weighted hem over each opening.
    const canvas=['#2f695e','#983e22','#275477'][i];
    coarse.shape.box(3.82,.095,1.66,{at:[x,3.3,-30.12],rot:[-.21,0,0],color:canvas});
    for(let n=0;n<18;n++) {
      const strip=n%2?'#e1cba5':canvas, u=x+(n-8.5)*.212;
      shape.box(.212,.029,1.66,{at:[u,3.33,-30.12],rot:[-.21,0,0],color:strip});
      const hem=.274+.044*Math.cos(n*.65+s)+.01*Math.sin(n*2);
      box(strip,.214,hem,.037,u,3.15-hem/2,-30.934);
      shape.cyl(.104,.104,.038,8,{at:[u,3.15-hem,-30.934],rot:[Math.PI/2,0,0],color:strip});
      if(n===4||n===12){
        box(iron,.024,.52,.025,u,2.88,-30.48);
        shape.cone(.17,.14,9,{at:[u,2.61,-30.48],color:bronze});
        shape.ball(.073,{at:[u,2.54,-30.48],color:'#ffe7a7'},6);
      }
    }
    for(const side of [-1,1]) {
      const u=x+side*1.77;
      shape.tube([[u,2.28,-29.47],[u,3.11,-30.78],[u,3.48,-29.44]],.038,{color:iron},5,5);
    }
    for(let j=0;j<3;j++) {
      const X=x+(j-1)*.92,kind=(i+j+(s<0?1:0))%3;
      if(j!==1 && !(i===0&&s<0&&j===0)){
        const u=X+.12*s;
        box('#ad8049',.026,.55,.033,u,1.14,-30.26);
        ticket(u,1.35,-30.286,.48,.276,kind);
      }
      const tones=[['#b22517','#dc4824','#9d1c11'],['#638132','#a5b84b','#496221'],['#fb8819','#ea6512','#ffc038']][kind];
      coarse.box('#925e32',.88,.75,.86,X,.4,-30.04);
      coarse.shape.box(.87,.16,.79,{at:[X,.86,-30.07],rot:[-.41,0,0],color:tones[0]});
      box('#392516',.838,.66,.80,X,.39,-30.04);
      for(const y of [.19,.4,.61])box('#97613b',.855,.17,.052,X,y,-30.469);
      for(const xSide of [-.38,.38])box('#b48554',.066,.79,.05,X+xSide,.43,-30.503);
      if(i===0 && s<0 && j===0) {
        // Enamel fruit scale, painted index, brass pointer and metal pan.
        const u=X-.21, v=-30.21;
        box('#a97b46',.87,.05,.82,X,.733,-30.04);
        box('#1b5649',.34,.265,.255,u,.89,v);
        for(const [r,y,z,color] of [[.117,.90,-.14,'#32383a'],[.104,.90,-.15,'#f1e0bb']])
          shape.cyl(r,r,.017,16,{at:[u,y,v+z],rot:[Math.PI/2,0,0],color});
        shape.box(.012,.091,.012,{at:[u-.018,.934,v-.164],rot:[0,0,.51],color:'#962d1a'});
        shape.cyl(.17,.11,.08,14,{at:[u,1.067,v],color:'#b2b6af'});
        box('#b48a52',.86,.13,.06,X,.71,-30.475);
        continue;
      }
      shape.box(.85,.09,.76,{at:[X,.81,-30.07],rot:[-.41,0,0],color:tones[0]});
      box('#b48a52',.86,.13,.06,X,.71,-30.475);
      // Stagger the rows. The citrus is the same size as the oranges
      // in the bicycle. Tomatoes are flatter and pears slightly taller.
      for(let row=0;row<6;row++)for(let col=0;col<8;col++){
        const a=row*8+col+13*i+47*j+83*s;
        const u=X+(col-3.5)*.099+.018*(row%2-.5)+.008*Math.sin(a*21);
        const z=-30.36+.112*row+.012*Math.cos(a*11);
        const r=.043+.004*Math.sin(5.16*a)+.002*Math.cos(a*.74);
        const y=.899+.434*(z+30.07)+.009*Math.sin(a*7);
        const h=r*heights[kind];
        const color=tones[(col+2*row+i)%3];
        shape.add(fruit,{at:[u,y,z],scale:[r*.88,h*.87,r*.88],color,rot:[0,a,0]});
        transform.position.set(u-x,y-.9,z+30);
        transform.rotation.set(.47*Math.sin(a*7),a,.53*Math.sin(a*3));
        transform.scale.set(r,h,r*1.025);
        transform.updateMatrix();
        display.setMatrixAt(display.count,transform.matrix);
        display.setColorAt(display.count++,tint.set(color).multiplyScalar(1.05+.14*Math.sin(a*9.71)));
      }
    }
    const fruitLevel=new THREE.LOD();
    fruitLevel.position.set(x,.9,-30);
    display.computeBoundingSphere();
    fruitLevel.addLevel(display,0);
    fruitLevel.addLevel(new THREE.Group(),6.8,.12);
    g.add(fruitLevel);
  }
  ticket.finish();
  // The two street fronts switch independently. Retain the canopy
  // silhouette and bands of colour when a piece of fruit is subpixel.
  const row=new THREE.LOD();
  row.position.set(0,1.5,-30);
  for(const [detail,d] of [[shape,0],[coarse.shape,57]]) {
    const m=mesh(row,detail.build().translate(0,-1.5,30),painted);
    row.addLevel(m,d,.1);
  }
  g.add(row);
}

// Prices are part of the stall geometry. One small texture and one draw
// for the entire row, including the lettering inside the deeper arches.
function marketSigns(parent) {
  const c=document.createElement('canvas');
  c.width=1024;c.height=512;
  const g=c.getContext('2d');
  g.fillStyle='#192e2a';g.fillRect(0,0,1024,512);
  g.textAlign='center';g.textBaseline='middle';
  for(let i=0;i<3;i++){
    const u=i*340;
    g.strokeStyle='#cbac71';g.lineWidth=7;g.strokeRect(u+7,10,326,222);
    g.font='64px Lalezar';g.fillStyle='#fff9dc';
    g.fillText(['مطيشة','تفاح','ليمون'][i],u+170,66,280);
    g.font='bold 54px Alexandria';g.fillStyle='#ffda76';
    g.fillText(['6 DH/kg','14 DH/kg','8 DH/kg'][i],u+170,163,290);
  }
  g.fillStyle='#29534a';g.fillRect(0,254,1024,258);
  g.font='96px Lalezar';g.fillStyle='#fff0c1';
  g.fillText('خضر وفواكه',513,329,900);
  g.font='bold 57px Alexandria';g.fillText('FRUITS   &   LÉGUMES',513,436,935);
  const map=uploadOnce(new THREE.CanvasTexture(c));map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  const pos=[],uv=[],geo=new THREE.BufferGeometry();
  const prices=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map,roughness:.79,
    emissiveMap:map,emissive:'#ffedc5',emissiveIntensity:.23}));
  prices.receiveShadow=true;prices.renderOrder=10;parent.add(prices);
  function put(x,y,z,w,h,k){
    const l=x+w/2,r=x-w/2,b=y-h/2,t=y+h/2;
    const u=k===3?.002:k*340/1024+.002,U=k===3?.998:u+.328;
    const v=k===3?.007:.532,V=k===3?.49:.996;
    pos.push(l,b,z,r,b,z,r,t,z,l,b,z,r,t,z,l,t,z);
    uv.push(u,v,U,v,U,V,u,v,U,V,u,V);
  }
  put.finish=()=>{
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();
  };
  return put;
}

function frameBays(shape,box,ticket){
  for(const s of [-1,1])for(let n=2;n<=8;n++){
    const x=s*n*118/21;
    for(const k of [-1,1])box('#59412d',.079,2.77,.14,x+k*1.45,1.4,-29.17);
    box('#432c1d',3,.11,.44,x,2.76,-29.12);
    if(n===5||n===8){
      box('#bb9756',2.92,.67,.085,x,2.51,-29.34);
      ticket(x,2.51,-29.388,2.84,.6,3);
      // The stall is set back from the kerb, behind the arch. Stacked
      // crates in front of the recessed shelves retain depth from the side.
      for(let j=-1;j<=1;j++){
        const X=x+j*.928,c=['#d6852a','#7f9832','#b63a24'][j+1];
        box('#673d24',.91,.73,.68,X,.38,-28.98);
        for(let l=0;l<4;l++)box('#a27141',.89,.113,.039,X,.15+.17*l,-29.34);
        shape.box(.85,.138,.72,{at:[X,.81,-28.99],rot:[-.3,0,0],color:c});
        const fruit=new THREE.IcosahedronGeometry(1,0);
        for(let a=0;a<7;a++)for(let b=0;b<4;b++){
          const t=Math.sin(23*a+7*b+n),r=.056+.005*t;
          shape.add(fruit,{at:[X+.12*(a-3)+.009*t,.833+.059*b+.018*t,-29.26+.151*b],
            color:new THREE.Color(c).multiplyScalar(1+t*.28),scale:r});
        }
        if(j)ticket(X,.827,-29.367,.43,.239,(j+2)%3);
      }
    }
    // A mix of woven baskets and bunches of dried peppers hung from hooks.
    for(const d of [-1,1]){
      const u=x+d*1.16;
      box('#735632',.014,.79,.016,u,2.37,-29.19);
      if((n+d+s)%3===0){
        shape.torus(.232,.048,{at:[u,2,-29.25],color:'#c48f4b'},4,14);
        shape.cyl(.20,.139,.11,11,{at:[u,2,-29.232],color:'#916234',rot:[Math.PI/2,0,0]});
      }else{
        for(let i=0;i<8;i++){
          const a=i*2.39;
          shape.cone(.054,.232,5,{at:[u+.062*Math.cos(a),2.41-i*.077,-29.23+.065*Math.sin(a)],
            rot:[.18,0,Math.PI+.39*Math.cos(a)],color:i%2?'#9b2518':'#c44c24'});
        }
      }
    }
  }
}
