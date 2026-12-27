import {uploadOnce} from './upload.js';
// Close street details for the apartment elevations. The vertical rhythms
// and rails follow the actual window and balcony layout in buildings.js.
import * as THREE from '../vendor/three.module.js';
import {Shape, Scatter, paint} from './kit.js';

function clothesline(style){
  const line=new Shape(),cord='#534539',peg='#d0ae7c';
  const at=x=>1.51-.12*(1-4*x*x);
  for(const x of [-.47,.47])line.box(.009,.63,.03,{at:[x,1.22,-.91],color:cord});
  for(let i=0;i<6;i++) {
    const x=-.47+.94*i/6;
    line.box(.163,.011,.012,{at:[x+.078,at(x+.078),-.92],rot:[0,0,(x+.078)*.95],color:cord});
  }
  function fabric(x,w,h,col,garment,trim){
    const g=new THREE.PlaneGeometry(1,1,10,9),p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const u=p.getX(i),v=.5-p.getY(i);
      const sleeves=garment===1?(v<.35?1.18:.78):1;
      const split=garment===2 && v>.33 ? .13*(v-.33)*Math.sign(u):0;
      const left=x+w*(u*sleeves+split);
      const drape=.024*Math.sin(24*u+v*1.6)+.012*Math.sin(42*u)+.038*v;
      p.setXYZ(i,left,at(left)-v*h-.032*Math.cos(u*6.28)*(1-v),-1.024-drape);
    }
    if(garment===2){
      const ids=[];
      for(let j=0;j<90;j++)if(j<30||j%10!==4)ids.push(...g.index.array.slice(6*j,6*j+6));
      g.setIndex(ids);
    }
    g.computeVertexNormals();
    line.add(g,{color:col,tint:1,move:1});
    if(trim)for(const y of [.05,.085])line.box(w,.017,.007,{at:[x,at(x)-h+y,-1.107],color:trim});
    for(const a of [-1,1]){
      const u=x+w*.34*a;
      line.box(.008,.066,.015,{at:[u,at(u),-1.055],color:peg});
    }
  }
  if(style===0){
    fabric(-.31,.24,.89,'#e1cdc2',0,'#a04f41');
    fabric(-.025,.16,.68,'#486579',1);
    fabric(.26,.205,.98,'#343b52',2);
  }else if(style===1){
    fabric(-.18,.43,.98,'#ad5345',0,'#dfba76');
    fabric(.26,.21,.65,'#efddba',1);
  }else{
    fabric(-.31,.18,.81,'#3b5f63',1);
    fabric(-.06,.12,.43,'#eab16e',1);
    fabric(.21,.30,.9,'#ededde',0,'#779cab');
  }
  return line.build();
}

export function washing(scene,rows,time){
  const fabric=paint({side:THREE.DoubleSide,roughness:.92,uniforms:{seconds:time},move:`
    if(aMove>.5){
      float drop=smoothstep(.04,.90,1.42-position.y);
      transformed.z+=drop*(.032*sin(seconds*2.7+position.x*16.+instanceMatrix[3].x)+.015*cos(seconds*4.+position.y*7.));
    }`});
  const colours=['#ffeed9','#fffdf8','#dee6f3','#e6e2d5'].map(c=>new THREE.Color(c));
  const sets=[[],[],[]];
  for(let i=0;i<rows.length;i++){
    const row=rows[i];
    row.color=colours[i%4];
    sets[Math.floor(Math.abs(row.x*3+row.z+row.y*1.4))%3].push(row);
  }
  return sets.map((set,i)=>new Scatter(scene,set,clothesline(i),fabric,{max:94,cap:340,step:5,shadow:true,cast:26}));
}

export function casements(scene,rows){
  const trim=new Shape(),iron=new Shape();
  trim.box(1.76,.11,.31,{at:[0,.895,-.11],color:'#cec3b1'});
  trim.box(1.79,.075,.29,{at:[0,2.55,-.11],color:'#deceba'});
  for(const s of [-1,1])trim.box(.084,1.59,.135,{at:[s*.755,1.72,-.06],color:'#dacfbf'});
  // Shallow security grilles. A roundel sits between each pair of uprights.
  for(const y of [.99,1.54,1.83,2.43])iron.box(1.46,.026,.03,{at:[0,y,-.185],tint:1});
  for(let i=-4;i<=4;i++)iron.box(.022,1.48,.022,{at:[i*.17,1.71,-.182],tint:1});
  const band=new THREE.RingGeometry(.094,.114,10);
  for(let i=-3;i<=3;i+=2)iron.add(band,{at:[i*.17,1.685,-.191],scale:[1.38,1.2,1],tint:1});
  const build=(items,shape,reach)=>{
    const row=new Scatter(scene,items,shape.build(),paint({side:THREE.DoubleSide}),{max:reach,cap:430,step:4});
    row.facade=true;row.mesh.receiveShadow=true;
    return row;
  };
  return [build(rows,trim,117),build(rows.filter((_,i)=>i%3===0),iron,76)];
}

// Woven throws folded over the top of solid balcony rails. Use real
// folds for the lip and hem, and a single repeated warp and weft map.
export function blankets(scene,rows,seconds){
  const c=document.createElement('canvas'),g=c.getContext('2d');
  c.width=384;c.height=288;
  g.fillStyle='#fffbf5';g.fillRect(0,0,384,288);
  for(let i=0;i<384;i+=3){
    g.fillStyle='#382b192a';g.fillRect(i,0,1,288);g.fillRect(0,i,384,1);
  }
  g.strokeStyle='#392635';g.lineWidth=7;
  for(const x of [70,192,314])for(const y of [83,215]){
    g.save();g.translate(x,y);
    for(const a of [1,.72,.24]){
      g.beginPath();g.moveTo(-54*a,0);g.lineTo(0,-62*a);g.lineTo(54*a,0);
      g.lineTo(0,62*a);g.closePath();g.stroke();
    }
    g.restore();
  }
  for(const v of [3,12,276,285]){
    g.fillStyle='#403039';g.fillRect(0,v,384,4);
    g.fillRect(v*4/3,0,4,288);
  }
  const map=uploadOnce(new THREE.CanvasTexture(c));map.colorSpace=THREE.SRGBColorSpace;
  const mesh=new THREE.PlaneGeometry(1,1,15,12);
  const p=mesh.attributes.position;
  for(let j=0;j<=12;j++)for(let i=0;i<=15;i++){
    const u=i/15,v=Math.max(0,j-3)/9;
    const z=[-.73,-.84,-.99][j]??-1.026-.045*v;
    const y=[.79,.98,.982][j]??.945-.84*v;
    p.setXYZ(i+j*16,(u-.5)*1.48,y-.041*v*Math.cos(u*11),
      z-v*(.057*Math.sin(29*u+v)+.03*Math.sin(9*u)));
  }
  mesh.computeVertexNormals();
  const cloth=new THREE.MeshStandardMaterial({map,side:THREE.DoubleSide,roughness:.96});
  cloth.onBeforeCompile=s=>{
    s.uniforms.air=seconds;
    s.vertexShader='uniform float air;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ntransformed.z-=.028*pow(1.-uv.y,2.)*(1.+sin(air*2.7+position.x*5.+instanceMatrix[3].x));');
  };
  cloth.customProgramCacheKey=()=> 'balcony textiles';
  const colors=['#b44334','#ce9c57','#eae1c9','#387b7b','#df733d'].map(c=>new THREE.Color(c));
  const drops=[];
  for(const b of rows){
    if(b.y>15 || b.s<2)continue;
    const h=Math.abs(Math.sin(b.x*29.31+b.z*3.1+b.y*6.45)*11671.21);
    if(h%1>.28)continue;
    const x=(h%3-1.5)*.24;
    drops.push({x:b.x+x*Math.cos(b.yaw),z:b.z+x*Math.sin(b.yaw),
      yaw:b.yaw,y:b.y,color:colors[Math.floor(h)%colors.length]});
  }
  const group=new Scatter(scene,drops,mesh,cloth,{cap:74,max:116,step:6});
  group.mesh.receiveShadow=true;group.mesh.name='woven throws';
  return group;
}
