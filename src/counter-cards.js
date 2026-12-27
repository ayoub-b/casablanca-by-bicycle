// Hand-lettered specials at the street counters. One small atlas, one
// instanced draw. No per-shop canvases, raycasts or extra light sources.
import * as THREE from 'three';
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
  const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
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
