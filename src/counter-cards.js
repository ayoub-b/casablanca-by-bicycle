import {uploadOnce} from './upload.js';
// Hand-lettered specials at the street counters. One small atlas, one
// instanced draw. No per-shop canvases, raycasts or extra light sources.
import * as THREE from '../vendor/three.module.js';
import {Scatter} from './kit.js';

const specials=[
  ['عصير','Jus frais','10 DH'],['مسمن','Msemen','4 DH'],
  ['خياطة','Retouches','على الطلب'],['تعبئة','Recharge','5 • 10 • 20'],
  ['دفاتر','Cahiers','6 DH'],['أتاي','Thé à la menthe','8 DH']
];
function menuMap(){
  const c=document.createElement('canvas'),g=c.getContext('2d');
  c.width=768;c.height=640;
  for(let i=0;i<6;i++){
    const [ar,fr,price]=specials[i];
    g.save();g.translate((i%3)*256,Math.floor(i/3)*320);
    g.fillStyle=['#1b4134','#51221c','#423543','#183452','#194441','#273331'][i];
    g.fillRect(0,0,256,320);
    g.strokeStyle='#c9a771';g.lineWidth=4;g.strokeRect(12,12,232,296);
    g.strokeStyle='#e7d89a';g.lineWidth=1;g.strokeRect(17,17,222,286);
    g.textBaseline='middle';g.textAlign='center';
    g.fillStyle='#ffdc8c';g.font='72px Lalezar';g.fillText(ar,128,79,196);
    g.fillStyle='#fef2d4';g.font='italic bold 40px Georgia';g.fillText(fr,128,145,194);
    for(const dir of [-1,1])g.fillRect(128+dir*11,190,dir*74,2);
    g.save();g.translate(128,191);g.rotate(Math.PI/4);g.fillRect(-6,-6,12,12);g.restore();
    g.font='bold 47px Alexandria';g.fillText(price,128,244,187);
    g.restore();
  }
  const map=uploadOnce(new THREE.CanvasTexture(c));map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  return map;
}

export function counterCards(scene,items,night,raised){
  const map=menuMap();
  const mat=new THREE.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffe6bf,
    emissiveIntensity:.39,roughness:.86});
  mat.onBeforeCompile=s=>{
    s.uniforms.openCounter={value:raised};
    s.uniforms.afterDark=night;
    s.vertexShader='uniform float openCounter[6];\n'+s.vertexShader
      .replace('#include <uv_vertex>',`
        #include <uv_vertex>
        float number=floor(instanceMatrix[1].y+.5)-1.;
        vec2 cell=vec2(mod(number,3.),1.-floor(number/3.));
        vMapUv=(cell+.012+uv*.976)/vec2(3.,2.);
        vEmissiveMapUv=vMapUv;`)
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        transformed.y/=instanceMatrix[1].y;
        transformed*=smoothstep(.72,.99,openCounter[int(number)]);`);
    s.fragmentShader='uniform float afterDark;\n'+s.fragmentShader
      .replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        totalEmissiveRadiance*=.32+afterDark;`);
  };
  mat.customProgramCacheKey=()=> 'counter menu';
  // The frame, post and bracket all stay over the existing counter.
  const cards=items.map(q=>{
    const side=q.type===5?.73:-.72;
    return {x:q.x+side*q.dx+.918*q.dz,z:q.z+side*q.dz-.918*q.dx,
      y:1.55,yaw:q.yaw,sy:q.type+1};
  });
  const row=new Scatter(scene,cards,new THREE.PlaneGeometry(.42,.525).rotateY(Math.PI),mat,
    {max:46,step:5,cap:108});
  row.mesh.name='counter specials';row.mesh.receiveShadow=true;
  return row;
}

// Two faces of a projecting enamel sign. The Arabic and French names
// remain readable when approaching the same business in either direction.
export function hangingSigns(scene,stores,night,raised){
  const c=document.createElement('canvas'),g=c.getContext('2d');
  c.width=768;c.height=512;
  const labels=[['بقالة','ÉPICERIE'],['مخبزة','BOULANGERIE'],['خياطة','COUTURE'],
    ['هواتف','GSM'],['مكتبة','LIBRAIRIE'],['مقهى','CAFÉ']];
  labels.forEach(([ar,fr],i)=>{
    g.save();g.translate((i%3)*256,Math.floor(i/3)*256);
    g.fillStyle=['#116043','#a1391e','#7c2538','#1064b0','#215457','#276051'][i];
    g.fillRect(0,0,256,256);
    g.strokeStyle='#ffecb7';g.lineWidth=6;
    g.strokeRect(12,12,232,232);
    g.fillStyle='#ffecb7';g.textAlign='center';g.textBaseline='middle';
    g.font='88px Lalezar';g.fillText(ar,128,79,197);
    g.fillRect(47,136,162,3);g.font='bold 52px Alexandria';
    g.fillText(fr,128,191,202);
    g.restore();
  });
  const map=uploadOnce(new THREE.CanvasTexture(c));map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  const m=new THREE.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffe6c6,
    metalness:.16,roughness:.36,vertexColors:true});
  m.onBeforeCompile=s=>{
    s.uniforms.openCounter={value:raised};s.uniforms.afterDark=night;
    s.vertexShader='uniform float openCounter[6], afterDark; varying float signLamp;\n'+s.vertexShader
      .replace('#include <uv_vertex>',`
        #include <uv_vertex>
        float number=floor(instanceMatrix[1].y+.5)-1.;
        vec2 cell=vec2(mod(number,3.),1.-floor(number/3.));
        bool enamel=abs(normal.x)>.8 && color.r>.6;
        vMapUv=(cell+(enamel?.008+.984*uv:vec2(.02)))/vec2(3.,2.);
        vEmissiveMapUv=vMapUv;
        signLamp=enamel?.16+afterDark*smoothstep(.22,.91,openCounter[int(number)])*.82:0.;`)
      .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y/=instanceMatrix[1].y;');
    s.fragmentShader='varying float signLamp;\n'+s.fragmentShader
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=signLamp;');
  };
  m.customProgramCacheKey=()=> 'projecting shop signs';
  const geometry=new THREE.BufferGeometry(),pos=[],normal=[],uv=[],color=[];
  function box(w,h,d,x,y,z,tint){
    const b=new THREE.BoxGeometry(w,h,d).translate(x,y,z).toNonIndexed();
    const a=b.attributes;
    pos.push(...a.position.array);uv.push(...a.uv.array);normal.push(...a.normal.array);
    for(let i=0;i<a.position.count;i++)color.push(tint,tint,tint);
  }
  box(.155,1.04,1.04,0,0,-.934,1);
  box(.22,1.03,.095,0,0,-.042,.33);
  for(const s of [-1,1])box(.075,.067,.426,0,s*.33,-.25,.27);
  for(const [key,values] of Object.entries({position:pos,normal,uv,color}))
    geometry.setAttribute(key,new THREE.Float32BufferAttribute(values,key==='uv'?2:3));
  const rows=[];
  for(const q of stores){
    if(!q.outer || q.seed%7===1)continue;
    const edge=(q.width*.5-.105)*(q.seed%2===0?1:-1);
    rows.push({x:q.x+edge*q.dx,z:q.z+edge*q.dz,yaw:q.yaw,y:3.26,sy:q.type+1});
  }
  const signs=new Scatter(scene,rows,geometry,m,{max:138,step:6,cap:94});
  signs.mesh.name='projecting enamel signs';signs.mesh.receiveShadow=true;
  return signs;
}
