import {uploadOnce} from './upload.js';
// The glass vestibules use the city's existing shop atlas. Offsetting
// the shelves, clerestory, door pulls and overhead signs gives motion
// parallax when passing under the canopy.
import * as THREE from '../vendor/three.module.js';
import {Shape,paint} from './kit.js';
import {picture} from './surface.js';

const blue='#19529a',yellow='#f3b522',white='#e5e3d8',steel='#8e989c',ink='#213344';
export function entrance(group,frame){
  const pos=[],uv=[],box=(w,h,d,x,y,z,color)=>frame.box(w,h,d,{at:[x,y,z],color});
  for(let i=-10;i<=10;i++){
    const x=i*2,door=Math.abs(i)===3||Math.abs(i)===4;
    if(!door){
      // Inset product displays. Each pair spans the width of one aisle.
      const k=(i+10)%4;
      const u=.003+(k%2)/8,v=.544;
      const a=x-.92,b=x+.92,y=.34,t=2.65,z=1.348;
      pos.push(a,y,z,b,y,z,b,t,z,a,y,z,b,t,z,a,t,z);
      uv.push(u,v,u+.119,v,u+.119,.985,u,v,u+.119,.985,u,.985);
      for(const h of [.28,2.69])box(1.95,.11,.14,x,h,1.385,ink);
    }else{
      box(1.91,.12,.17,x,2.88,1.46,white);
      box(.055,2.9,.13,x,1.46,1.43,steel);
      for(const d of [-1,1])box(.065,.61,.12,x+d*.19,1.25,1.59,white);
    }
    box(1.91,.06,.24,x,3.54,1.39,steel);
    if(i%2===0)box(2.58,.075,.22,x,4.37,3.34,'#fff2bf');
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  const map=picture('boutiques.webp',true);
  const stores=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map,color:'#aaa8a2',
    emissiveMap:map,emissive:'#ffebc5',emissiveIntensity:.39,roughness:.21,metalness:.18}));
  stores.receiveShadow=true;stores.layers.enable(1);stores.renderOrder=10;group.add(stores);
  for(const d of [-1,1]){
    const x=d*7;
    box(5.96,.81,.45,x,3.54,1.67,blue);
    box(5.92,.1,.51,x,3.12,1.71,yellow);
    for(const k of [-1,1])box(.29,3.1,.4,x+2.94*k,1.56,1.67,steel);
    const label=placard(d===1?'دخول    ENTRÉE':'خروج    SORTIE',5.49,.72);
    label.position.set(x,3.54,1.91);
    group.add(label);
  }
}

function placard(text,w,h){
  const c=document.createElement('canvas');
  c.width=768;c.height=112;
  const g=c.getContext('2d');
  g.fillStyle=blue;g.fillRect(0,0,768,112);
  g.fillStyle='white';g.textAlign='center';g.textBaseline='middle';
  g.font='bold 76px Alexandria, sans-serif';g.fillText(text,384,57,694);
  const map=uploadOnce(new THREE.CanvasTexture(c));map.colorSpace=THREE.SRGBColorSpace;
  const board=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
    new THREE.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.4}));
  board.renderOrder=10;
  return board;
}

export const returns=[[-1896,5687.4],[-1875,5684.2]];

export function cartReturns(scene,city){
  const roof=new Shape(),mesh=new Shape();
  const box=(w,h,d,x,y,z,color)=>roof.box(w,h,d,{at:[x,y,z],color});
  // Curved polycarbonate on powder-coated ribs.
  for(let i=0;i<9;i++){
    const a=(i-4)*.154;
    roof.box(3.88,.085,.425,{at:[0,.51+2.65*Math.cos(a),2.65*Math.sin(a)],rot:[a,0,0],
      color:i%2?'#3f7ca4':'#4379a1'});
  }
  for(const d of [-1,1]){
    box(3.94,.39,.095,0,2.63,d*1.7,blue);
    box(3.99,.069,.112,0,2.42,d*1.7,yellow);
    for(const k of [-1,1]){
      const x=d*1.78;
      box(.097,2.68,.097,x,1.34,k*1.47,steel);
      box(.19,.43,.19,x,.23,k*1.47,blue);
      box(.083,.055,2.98,x,k*.35+.71,0,steel);
    }
  }
  // Nested carts. Share the wire basket mesh and wheel set across bays.
  const metal=(w,h,d,x,y,z,color=steel)=>mesh.box(w,h,d,{at:[x,y,z],color});
  for(const k of [-1,1]){
    metal(.029,.032,.87,k*.26,.2,0);
    metal(.034,.78,.037,k*.26,.57,.378);
    metal(.027,.32,.034,k*.253,.356,-.22);
    for(const j of [-1,1]){
      metal(.035,.087,.042,k*.253,.166,j*.31);
      mesh.cyl(.074,.074,.042,8,{at:[k*.25,.105,j*.31],rot:[0,0,Math.PI/2],color:ink});
    }
    for(let i=0;i<3;i++)metal(.021,.017,.74,k*.25,.51+i*.17,-.025);
    for(let i=0;i<5;i++)metal(.013,.37,.017,k*.25,.684,-.39+i*.18);
    for(let i=0;i<3;i++)metal(.52,.018,.016,0,.51+i*.17,k*.369-.025);
  }
  for(let i=-2;i<=2;i++){
    metal(.018,.36,.015,i*.092,.69,.345);
    metal(.018,.017,.74,i*.092,.51,-.025);
  }
  metal(.615,.05,.058,0,.965,.39,blue);
  metal(.124,.08,.096,.226,.964,.38,yellow);
  const trolleys=new THREE.InstancedMesh(mesh.build(),paint({metalness:.38,roughness:.41}),24);
  const shelter=roof.build(),finish=paint({metalness:.21,roughness:.47}),m=new THREE.Matrix4();
  trolleys.count=0;trolleys.renderOrder=10;trolleys.receiveShadow=true;
  const sign=placard('العربات    CHARIOTS',2.82,.38);
  for(const [x,z] of returns){
    const shed=new THREE.Mesh(shelter,finish);
    shed.position.set(x,0,z);shed.castShadow=shed.receiveShadow=true;
    shed.renderOrder=10;shed.layers.enable(1);
    const label=sign.clone();label.position.set(0,2.63,1.752);shed.add(label);
    scene.add(shed);
    // Leave the third lane one cart short. The loose cart fills it
    // with the same handle spacing when the attendant reaches the bay.
    for(let i=0;i<4;i++)for(let j=0;j<(i===2?2:3);j++){
      const dx=x+(i-1.5)*.8,dz=z+(i===2?.272:-.288)+.56*j+(i===2?0:.1*Math.sin(i+z));
      trolleys.setMatrixAt(trolleys.count++,m.makeTranslation(dx,0,dz));
    }
    for(const d of [-1,1])city.addSolid(x+d*1.77,z-1.48,x+d*1.77,z+1.48,.105);
    city.addSolid(x-1,z,x+1,z,.95);
  }
  scene.add(trolleys);
  // One loose cart returns to the centre lane of the west shelter.
  const loose=city.mallCart=new THREE.Mesh(trolleys.geometry,trolleys.material);
  loose.name='trolley return';loose.castShadow=loose.receiveShadow=true;
  loose.visible=false;loose.renderOrder=10;scene.add(loose);

  const paving=new Shape();
  for(const [x,z] of [[-1895.6,5664.5],[-1880.8,5664.95]]){
    for(let j=-3;j<=3;j++)paving.box(2.91,.009,.46,{at:[x,.042,z+j*.98],rot:[0,-.038,0],color:'#cdc6b1'});
    for(const dir of [-1,1]){
      for(let j=-2;j<=2;j++)paving.box(.53,.018,.5,{at:[x+j*.55,.046,z+dir*4.05],color:'#c79b42'});
      for(const k of [-1,1]){
        const a=x+k*1.92,b=z+dir*4.1;
        if(!city.open(a,b,a,b,.21,.15)||city.clearance(a,b,.55)<.50)continue;
        paving.cyl(.085,.12,.77,8,{at:[a,.4,b],color:blue});
        paving.cyl(.091,.095,.115,8,{at:[a,.661,b],color:yellow});
        city.addSolid(a,b,a+.01,b,.11);
      }
    }
  }
  // Timber seats on granite plinths by the waiting pair.
  city.mallBenches=[];
  for(const [x,z] of [[-1886.65,5697.36],[-1886.65,5699.04]]){
    const yaw=city.mallBenches.length?Math.PI:0;
    city.mallBenches.push({x,z,yaw,plaza:true});
    const rear=z+.27*Math.cos(yaw);
    for(const k of [-1,1])paving.box(.072,.88,.075,{at:[x+k*.945,.475,rear],color:ink});
    for(const y of [.755,.91])paving.box(2.77,.124,.068,{at:[x,y,rear],color:'#81462d'});
    for(const d of [-1,1])paving.box(.24,.43,.57,{at:[x+d*.94,.22,z],color:'#978e82'});
    for(let j=-2;j<=2;j++)paving.box(2.8,.12,.108,{at:[x,.463,z+j*.125],color:'#935d36'});
    city.addSolid(x-1.12,z,x+1.12,z,.31);
  }
  // Locker ledges at the two pickup doors, just behind the bag handles.
  for(const [x,z] of [[-1884,5657.8],[-1892.2,5657.4]]){
    paving.box(1.41,.84,.42,{at:[x,.44,z-.71],color:blue});
    paving.box(1.46,.08,.54,{at:[x,.90,z-.71],color:white});
    paving.box(1.4,.046,.026,{at:[x,.806,z-.49],color:yellow});
    city.addSolid(x-.54,z-.71,x+.54,z-.71,.21);
  }
  const base=new THREE.Mesh(paving.build(),paint());
  base.castShadow=base.receiveShadow=true;base.renderOrder=10;scene.add(base);
}
