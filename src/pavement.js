// Street-aligned terrazzo. The same stone aggregate as the original pavement
// receives a different cut, border and inlay at each building.
import * as THREE from '../vendor/three.module.js';
import { picture } from './surface.js';

const cuts={
  tower:[.84,.56,'#425052','#d4d0c8'],
  bank:[.65,.65,'#596364','#e8e3d6'],
  cafe:[.41,.41,'#8e4c37','#f4e3bf'],
  lincoln:[.34,.34,'#34685d','#fff3d4']
};

export function pavingMaterial(style){
  const [dx,dz,edge,tint]=cuts[style];
  const m=new THREE.MeshStandardMaterial({map:picture('terrazzo.webp',true),roughness:.72,color:tint});
  m.onBeforeCompile=s=>{
    s.uniforms.stoneSize={value:new THREE.Vector2(dx,dz)};
    s.uniforms.inlay={value:new THREE.Color(edge)};
    s.vertexShader='varying vec2 vFloor;\n'+s.vertexShader.replace('#include <uv_vertex>',
      '#include <uv_vertex>\nvFloor=uv;');
    s.fragmentShader='varying vec2 vFloor; uniform vec2 stoneSize; uniform vec3 inlay;\n'+s.fragmentShader
      .replace('#include <map_fragment>',`
        vec2 p=vFloor/stoneSize;
        vec2 tile=floor(p);
        vec2 d=abs(fract(p)-.5);
        float px=max(.003,length(fwidth(p))*.48);
        float joint=max(d.x,d.y);
        float border=abs(vFloor.y-.30);
        float grain=fract(52.982*fract(dot(tile,vec2(.06711,.00583))));
        vec3 chips=texture2D(map,vFloor*.57).rgb;
        float inset=1.-smoothstep(.043-px*.34,.043+px*.34,border);
        ${style==='lincoln'||style==='cafe'?`
          float diamond=smoothstep(.78-px,.78+px,d.x+d.y);
          inset=max(inset,diamond*(1.-smoothstep(.08,.38,px)));
          float key=abs(d.x+d.y-.72);
          inset=max(inset,.67*(1.-smoothstep(.012,.012+px,key))*(1.-smoothstep(.02,.08,px)));
        `:''}
        vec3 tileColor=mix(diffuseColor.rgb,inlay,inset);
        float seam=smoothstep(.492-px,.492+px,joint)*(1.-smoothstep(.02,.27,px));
        float bevel=1.-smoothstep(.004,.004+px,abs(joint-.477));
        diffuseColor.rgb=tileColor*mix(vec3(.32),chips*1.72,.87)*(.82+.21*grain)
            *(1.-.52*seam+.22*bevel*(1.-smoothstep(.03,.11,px)));
      `)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor=clamp(.42+.24*grain+.27*seam,.35,.95);`);
  };
  m.customProgramCacheKey=()=> 'parvis-'+style;
  return m;
}

// The UVs stay in metres with the second coordinate measured from the kerb.
export function paving(sheet,materials,at,box,x0,x1,z0,z1,style){
  const key='paving-'+style;
  materials[key]??=pavingMaterial(style);
  const a=sheet[key]??={p:[],uv:[],ix:[]},i=a.p.length/3;
  const w=x1-x0,d=z1-z0;
  a.p.push(...at(x0,.078,z1),...at(x1,.078,z1),...at(x1,.078,z0),...at(x0,.078,z0));
  a.uv.push(0,0,w,0,w,d,0,d);
  a.ix.push(i,i+1,i+2,i,i+2,i+3);
  const n=Math.ceil(w/1.26);
  for(let k=0;k<n;k++){
    box(x0+(k+.5)*w/n,.039,z1-.081,w/n-.009,.09,.164,k%5?'#b4aa9c':'#a79c8c');
  }
  for(let x=x0+5;x<x1-1;x+=14.6){
    const z=z1-.68;
    box(x,.08,z,.67,.011,.425,'#665f53');
    box(x,.087,z,.605,.006,.37,'#292d29');
    for(let k=-6;k<=6;k++)box(x+k*.045,.092,z,.022,.009,.37,'#695f50');
  }
}
