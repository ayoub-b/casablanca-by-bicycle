// Covered passage on the west face of the block between the boulevard and
// the market. Local X runs along the row. Positive Z goes into the building.
import * as THREE from '../vendor/three.module.js';
import { Shape } from './kit.js';
import { seeded } from './city.js';

export function arcadeFront(x1,z1,x2,z2,n) {
  return n===14 && Math.hypot(x1-426.8,z1+25.8)<.06 && Math.hypot(x2-429,z2+73.7)<.06;
}
export function passage(scene,city,sky,x,z,X,Z,n) {
  const length=Math.hypot(X-x,Z-z), dx=(X-x)/length,dz=(Z-z)/length;
  const width=length/n, angle=Math.atan2(dz,dx), depth=3.12, top=3.58;
  const center=bay=>(bay+.5)*width;
  const place=(u,v)=>({x:x+dx*u-dz*v,z:z+dz*u+dx*v});
  // The collision envelope still keeps traffic out. Sound can pass under
  // the roof, up to the shop wall, but not through the ends of the passage.
  city.arcade={x,z,dx,dz,length,depth,width,
    contains(a,b){
      const u=(a-x)*dx+(b-z)*dz, v=(b-z)*dx-(a-x)*dz;
      return u>.13 && u<length-.13 && v>=-.02 && v<depth;
    },
    arrival:{x:420,z:-40,yaw:1.8},
    seats:[-1,1].map(side=>({...place(center(3)+side*.70,1.63),yaw:angle-side*Math.PI/2})),
    seller:{...place(center(4)-.2,2.29),yaw:angle-.13}
  };
  const root=new THREE.Group();
  root.name='Covered shopping passage';
  root.position.set(x,0,z);root.rotation.y=-angle;
  scene.add(root);
  const structure=new Shape(), books=new Shape(), cafe=new Shape();
  const box=(s,u,y,v,w,h,d,color,rot=0)=>s.box(w,h,d,{at:[u,y,v],color,rot:[0,rot,0]});
  const cylinder=(s,u,y,v,r,h,color,N=10)=>s.cyl(r,r,h,N,{at:[u,y,v],color});
  const ivory='#d5c4a4',walnut='#663921',iron='#352e26',brass='#bf8840';
  // Only the two ends are solid. Looking obliquely under a pier reveals
  // the next bay instead of a wall pasted across the front of the arcade.
  for(const u of [.055,length-.055])box(structure,u,top/2,depth/2,.12,top,depth,ivory);
  box(structure,length/2,top+.035,depth/2,length+.02,.13,depth+.05,ivory);
  box(structure,length/2,.004,depth/2,length,.048,depth,'#d7c19a');
  box(structure,length/2,top-.08,.09,length,.21,.23,ivory);
  box(structure,length/2,top-.22,.08,length,.07,.29,'#ba9c74');
  for(let i=0;i<=n;i++) {
    // The existing carved outer pilasters remain at the pavement line.
    const u=i*width;
    box(structure,u,1.77,.23,.69,3.54,.48,ivory);
    box(structure,u,.14,.23,.75,.29,.54,'#93745a');
    box(structure,u,3.26,.24,.87,.15,.55,ivory);
    box(structure,u,3.42,depth/2,.44,.28,depth,ivory);
    box(structure,u,1.68,depth-.08,.34,3.35,.17,ivory);
    if(i===n)continue;
    const c=center(i);
    box(structure,c,.063,depth-.115,width-.35,.084,.24,'#ae9983');
    box(structure,c,2.73,depth-.065,width-.43,.056,.16,walnut);
    box(structure,c,3.48,depth-.055,width-.43,.046,.13,walnut);
    const v=i%3===0?1.47:1.85, hook=c+(i%2?-.96:.96);
    cylinder(structure,hook,3.25,v,.018,.56,iron,5);
    structure.cyl(.06,.206,.145,10,{at:[hook,2.96,v],color:i%2?brass:'#35524a'});
    structure.cyl(.132,.082,.084,10,{at:[hook,2.85,v],color:'#ffe5ae',tint:1});
  }
  // Facing bentwood chairs, a pedestal table, a steel tray and a mint pot.
  const table=center(3), v=1.63;
  cylinder(cafe,table,.055,v,.265,.045,iron);
  cylinder(cafe,table,.378,v,.047,.62,iron);
  cylinder(cafe,table,.713,v,.407,.057,walnut,20);
  cylinder(cafe,table,.748,v,.396,.019,'#ebd6b3',20);
  cylinder(cafe,table,.768,v+.16,.172,.021,'#a69b83');
  cafe.cyl(.049,.082,.148,12,{at:[table,.85,v+.16],color:'#c6b59b'});
  cylinder(cafe,table,.937,v+.16,.035,.032,brass);
  cafe.tube([[table+.035,.812,v+.16],[table+.096,.858,v+.16],[table+.137,.921,v+.16]],.013,{color:brass},6,5);
  for(const s of [-1,1]) {
    const u=table+s*.70;
    cylinder(cafe,u,.455,v,.229,.055,walnut);
    for(const a of [-1,1])for(const b of [-1,1])
      box(cafe,u+a*.145,.235,v+b*.133,.033,.422,.033,iron);
    for(const a of [-1,1])box(cafe,u+s*.21,.65,v+a*.16,.033,.52,.033,iron);
    box(cafe,u+s*.21,.86,v,.035,.137,.35,walnut);
    cylinder(cafe,table+s*.211,.764,v-s*.174,.085,.011,'#f1e7d8');
  }
  // Both glasses share the furniture draw. Blend from the saucer to the
  // actual wrist on the selected rig, including alternate arm lengths.
  const rest=[-1,1].map(s=>new THREE.Vector4(table+s*.211,.827,v-s*.174,0));
  const glasses=city.arcade.glasses=rest.map(p=>p.clone());
  for(const move of [1,2]) {
    cafe.cyl(.043,.032,.105,10,{move,color:'#9e4b19'});
    for(const y of [-.049,.021,.049])
      cafe.cyl(y<0?.035:.044,y<0?.035:.044,.009,10,{at:[0,y,0],move,color:y<0?'#ead6ae':'#dcab55'});
    for(const side of [-1,1]) cafe.box(.033,.006,.02,{at:[side*.012,.054,0],move,rot:[0,side*.4,side*.36],color:'#588036'});
  }
  city.arcade.sip=(q,rig,pose)=>{
    const i=q.seat, side=i?1:-1, start=rest[i], glass=glasses[i];
    const t=Math.max(0,Math.min(1,pose-6));
    if(t<.012){glass.copy(start);return;}
    const wrist=rig.alternate(q)?rig.otherWrist:rig.wrist;
    const k=3*(rig.p.frames+6);
    const hand=j=>(wrist[k+j]*(1-t)+wrist[k+3+j]*t)*q.size;
    glass.set(table+side*(.7+hand(2)-.07+.117*t),hand(1)+.028+.058*t,
      v-side*(hand(0)*(q.build||1)-.027-.082*t),-side*.33*t*t);
    glass.lerp(start,Math.max(0,1-t*4));
    glass.y=Math.max(glass.y,start.y);
  };
  const shop=center(4), seed=seeded(71);
  const desk=new THREE.Vector4(shop+.046,.91,1.995,0);
  const volume=city.arcade.book=desk.clone();
  books.box(.233,.036,.152,{move:3,color:'#fae4ab'});
  for(const s of [-1,1])books.box(.245,.007,.16,{at:[0,s*.021,0],move:3,color:'#dfa555'});
  books.box(.011,.05,.16,{at:[-.12,0,0],move:3,color:'#701b14'});
  books.box(.105,.002,.058,{at:[.022,.025,0],move:3,color:'#ad311c'});
  city.arcade.browse=(q,rig,pose)=>{
    // The animation bank interpolates adjacent poses. Use the same time
    // and wrist on the CPU so the book never snaps between two owners.
    const f=Math.max(3,Math.min(5,pose));
    const t=Math.max(0,Math.min(1,(f-3.36)*3));
    if(!t || q.wave){volume.copy(desk);return;}
    const wrist=rig.alternate(q)?rig.otherWrist:rig.wrist;
    const k=3*(rig.p.frames+Math.floor(f)), blend=f%1;
    const hand=j=>(wrist[k+j]*(1-blend)+wrist[k+3+j]*blend)*q.size;
    const yaw=q.yaw-angle+(q.chest||0)*.62;
    const a=hand(0)*(q.build||1), b=hand(2);
    const height=Math.max(.91,.028+hand(1)-.012);
    volume.set(shop-.2+a*Math.cos(yaw)-b*Math.sin(yaw),height,
      Math.max(1.995-(height-.91)*.55,2.26+b*Math.cos(yaw)+a*Math.sin(yaw)),
      .57*Math.min(1,(height-.91)*4));
    volume.lerp(desk,1-t*t*(3-2*t));
  };
  const covers=['#ebcf9c','#b65333','#68867e','#243741','#80412d','#b39859','#e5dec7','#4c5c37'];
  const cover=()=>covers[Math.floor(seed()*covers.length)];
  // Passers can see the pages, cloth covers and spines separately.
  box(books,shop-.08,.45,1.825,1.95,.79,.53,walnut);
  box(books,shop-.08,.858,1.825,2.02,.054,.61,'#ae7847');
  for(let i=0;i<4;i++) {
    const u=shop-.81+i*.48;
    box(books,u,.47,1.552,.425,.61,.033,'#8b5032');
    box(books,u,.47,1.53,.357,.528,.016,'#5a3423');
    const count=2+Math.floor(seed()*4);
    let y=.889;
    for(let j=0;j<count;j++) {
      const h=.025+seed()*.035,rot=(seed()-.5)*.24,v=1.69+seed()*.10,c=cover();
      box(books,u,y+h*.5,v,.31,h,.209,'#e1cfa0',rot);
      box(books,u,y+h,v,.323,.008,.222,c,rot);
      box(books,u-.154*Math.cos(rot),y+h*.5,v+.154*Math.sin(rot),.015,h,.221,c,rot);
      y+=h+.008;
    }
  }
  // On the right a separate rack leaves the seller a clear sightline.
  const rack=shop+1.23;
  for(const d of [-.35,.35])box(books,rack+d,.91,2.57,.055,1.77,.4,walnut);
  for(let j=0;j<4;j++) {
    const y=.18+.4*j;
    box(books,rack,y,2.57,.71,.044,.4,'#976443');
    for(let i=0;i<9;i++){
      const u=rack-.274+.068*i,h=.22+.12*seed();
      box(books,u,y+.022+h*.5,2.53,.063,h,.208,cover());
      if(i%3!==1)box(books,u,y+h-.035,2.424,.059,.012,.008,brass);
    }
  }
  // Two neighbouring businesses have different shallow window cases.
  // Their shelves sit forward of the wall so the stock occludes the room
  // at a grazing angle. The optician closes with the bookseller.
  const phones=new Shape();
  for(const [bay,s,paint] of [[5,books,'#9b7952'],[6,phones,'#244764']]) {
    const u=center(bay)+(bay===5?.43:-.43);
    box(s,u,.33,2.88,1.58,.57,.45,paint);
    box(s,u,.355,2.65,1.48,.44,.017,bay===5?'#ded4ba':'#182a3e');
    for(const side of [-1,1])box(s,u+.76*side,.999,2.85,.052,.804,.362,paint);
    for(let row=0;row<3;row++) {
      const y=.637+row*.365;
      box(s,u,y,2.85,1.58,.036,.412,paint);
      box(s,u,y+.022,2.85,1.54,.008,.42,'#c6dedb');
      if(row===2)break;
      for(let j=0;j<6;j++){
        const x=u+(j-2.5)*.24;
        if(bay===6) {
          box(s,x,y+.05,2.82,.149,.046,.128,iron);
          const tint=['#62838b','#25394a','#646879','#b6a58b'][Math.floor(seed()*4)];
          box(s,x,y+.16,2.82,.108,.205,.026,'#b3babc');
          box(s,x,y+.16,2.804,.098,.184,.01,tint);
        }else{
          const shade=j%3===0, trim=j%2?walnut:iron;
          box(s,x,y+.07,2.83,.166,.079,.161,'#ebdfce');
          box(s,x,y+.145,2.764,.035,.007,.008,trim);
          for(const d of [-1,1]) {
            const frame=x+d*.04;
            const scale=[1,shade?.92:.76,1],rot=[0,Math.PI,0];
            s.add(new THREE.RingGeometry(.029,.036,10),{at:[frame,y+.139,2.764],scale,rot,color:trim});
            s.add(new THREE.CircleGeometry(.03,10),{at:[frame,y+.139,2.766],scale,rot,
              color:shade?'#434945':'#a6bdc2',tint:.058});
            box(s,frame+d*.032,y+.144,2.825,.006,.007,.128,trim);
          }
        }
      }
    }
  }
  // One fixed shell and three independently closable furniture batches.
  // Local coordinates keep the floor pattern fixed while the camera turns.
  const open=new THREE.Vector2();
  const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72});
  material.onBeforeCompile=s=>{
    s.uniforms.night=sky.night;
    s.uniforms.glasses={value:glasses};
    s.uniforms.volume={value:volume};
    s.uniforms.trading={value:open};
    s.vertexShader=`attribute float aTint,aMove;
      uniform vec4 glasses[2];
      uniform vec4 volume;
      varying float lamp;
      varying vec3 local;
      `+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      if(aMove>2.5){
        float c=cos(volume.w),s=sin(volume.w);
        transformed.yz=mat2(c,s,-s,c)*transformed.yz;
        transformed+=volume.xyz;
      }else if(aMove>.5){
        vec4 grip=glasses[int(aMove)-1];
        float c=cos(grip.w),s=sin(grip.w);
        transformed.xy=mat2(c,s,-s,c)*transformed.xy;
        transformed+=grip.xyz;
      }
      local=transformed;lamp=aTint;`);
    s.fragmentShader='uniform float night;uniform vec2 trading;varying float lamp;varying vec3 local;\n'+s.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
      float u=mod(local.x+${width/2},${width})-${width/2};
      float inner=smoothstep(.22,2.95,local.z);
      if(local.y<.03){
        vec2 tile=local.xz/.295;
        vec2 edge=abs(fract(tile)-.5);
        float grout=smoothstep(.427,.495,max(edge.x,edge.y));
        float terra=step(2.5,mod(floor(tile.x)+floor(tile.y),4.));
        diffuseColor.rgb*=mix(vec3(.86,.91,.97),vec3(.69,.31,.19),terra)*(1.-.4*grout);
        diffuseColor.rgb*=.42+.58*smoothstep(.29,.92,length(vec2(u,local.z*.82)));
        diffuseColor.rgb*=.55+.45*smoothstep(.0,.48,3.12-local.z);
        vec2 b=abs(local.xz-vec2(${shop-.08},1.825))-vec2(.975,.265);
        float desk=1.-smoothstep(-.02,.27,max(b.x,b.y));
        vec2 a=abs(local.xz-vec2(${table},1.63));
        float chair=1.-smoothstep(.05,.46,length(a-vec2(.7,0.)));
        float base=1.-smoothstep(.21,.57,length(a));
        diffuseColor.rgb*=1.-.77*max(desk*trading.x,max(chair,base)*trading.y);
        diffuseColor.rgb*=.965+.035*sin(11.*floor(tile.y)+21.*floor(tile.x));
      }
      diffuseColor.rgb*=1.-.29*inner;
      diffuseColor.rgb*=1.-.24*smoothstep(3.2,3.53,local.y);`).replace(
      '#include <emissivemap_fragment>',`
      totalEmissiveRadiance+=vec3(1.,.68,.37)*(lamp*(.36+2.4*night)+
        diffuseColor.rgb*(.035+night*.49)*(.42+inner*.58));`);
  };
  function add(shape,name,shade){
    const o=new THREE.Mesh(shape.build(),material);
    o.name=name;o.castShadow=shade;o.receiveShadow=true;root.add(o);return o;
  }
  add(structure,'Arcade limestone and brass',true);
  const counter=add(books,'Books and sales counter',false);
  const seating=add(cafe,'Coffee table and chairs',false);
  const mobile=add(phones,'Phone display',false);
  let mobileOpen=false;
  city.arcade.hours=trading=>{
    open.set(trading[4],trading[5]);
    mobileOpen=trading[3]>.5;
  };
  city.arcade.update=eye=>{
    const facing=(eye.z-z)*dx-(eye.x-x)*dz<.35;
    root.visible=(eye.x-x)**2+(eye.z-z)**2<240**2;
    const near=facing && Math.hypot(eye.x-x-dx*table,eye.z-z-dz*table)<49;
    counter.visible=near && open.x>.5;
    seating.visible=near && open.y>.5;
    mobile.visible=near && mobileOpen;
    return near;
  };
  return {top,depth};
}
