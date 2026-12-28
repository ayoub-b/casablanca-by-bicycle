// Boulevard Mohammed V, opposite the central market. A reconstruction of
// the intact façade, including the timber pavilion in the old street views.
import * as THREE from '../vendor/three.module.js';
import { arch, slab, move, rect } from './mosque.js';
import { shopSigns, displays } from './lincoln-shops.js';
import { builder } from './facade.js';

const cream='#f1e7d4',sand='#d6be9e',gold='#ab8055',cedar='#583a2b',green='#136450';
const pair=[-1,1];

function finishes(tex){
  const regions={};
  const map=tex(1024,1024,g=>{
    function tile(name,x,y,w,h,paint){
      regions[name]=[(x+3)/1024,1-(y+h-3)/1024,(x+w-3)/1024,1-(y+3)/1024];
      g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();paint();g.restore();
    }
    function fill(c,...r){g.fillStyle=c;g.fillRect(...r)}
    for(let i=0;i<4;i++)tile('pane'+i,i*128,0,128,320,()=>{
      const reflection=g.createLinearGradient(0,0,0,320);
      reflection.addColorStop(0,'#1b242c');reflection.addColorStop(.51,'#496376');reflection.addColorStop(1,'#19252c');
      fill(reflection,0,0,128,320);
      for(const s of pair)for(let k=0;k<[6,20,37,48][i];k+=3){
        fill(k%2?'#ccab8078':'#e0c59648',s===1?k:125-k,20,3,300);
      }
      for(const x of [3,61,119])fill('#462e20',x,0,6,320);
      for(const y of [81,220,304])fill('#4f392a',0,y,128,6);
      if(i===2)for(let y=0;y<148;y+=7){
        fill('#c9b297',0,y,128,7);fill('#584536',0,y+6,128,1);
      }
      for(const s of pair)for(let j=0;j<3;j++){
        g.strokeStyle='#282224';g.lineWidth=3;
        g.beginPath();g.moveTo(64,4+j*9);g.lineTo(64+s*62,57+j*9);g.stroke();
      }
    });
    tile('rail',512,0,512,128,()=>{
      fill(sand,0,0,512,14);fill(sand,0,114,512,14);
      for(let x=28;x<512;x+=51){
        fill(cream,x-20,12,40,104);
        g.globalCompositeOperation='destination-out';g.beginPath();
        g.arc(x,42,14,0,Math.PI*2);g.fill();fill('#000',x-11,42,22,57);
        g.globalCompositeOperation='source-over';fill(sand,x-24,98,48,20);
        for(const s of pair)fill('#af9071',x+14*s,43,3,52);
      }
    });
    tile('iron',512,128,512,96,()=>{
      for(let x=0;x<512;x+=64){
        g.strokeStyle='#2c2725';g.lineWidth=6;
        g.strokeRect(x,10,64,76);g.beginPath();g.moveTo(x,49);
        g.lineTo(x+32,11);g.lineTo(x+64,49);g.lineTo(x+32,87);g.closePath();g.stroke();
      }
    });
    tile('carved',512,224,512,96,()=>{
      fill('#dfcaaa',0,0,512,96);
      for(let i=0;i<11;i++)for(let j=0;j<2;j++){
        g.save();g.translate(24+48*i,24+j*48);
        for(let a=0;a<2;a++){
          g.rotate(Math.PI/4);g.strokeStyle='#a88968';g.lineWidth=3;g.strokeRect(-15,-15,30,30);
        }
        fill('#805e42',-6,-6,12,12);g.restore();
      }
    });
    for(const [text,y] of [['L I N C O L N',320],['لنكولن',448]]){
      tile(text,0,y,1024,128,()=>{
        g.fillStyle='#192e4e';g.textAlign='center';g.textBaseline='middle';
        g.font=y===320?'900 117px Arial':'bold 104px Alexandria, Arial';
        g.fillText(text,512,66,1000);
      });
    }
    tile('HÔTEL LINCOLN',0,576,1024,50,()=>{
      fill('#342721',0,0,1024,50);
      g.fillStyle='#ffe2ad';g.font='bold 40px serif';
      g.textAlign='center';g.textBaseline='middle';g.fillText('H Ô T E L    L I N C O L N',512,26,976);
    });
    for(let i=0;i<4;i++)tile('hall'+i,256*i,626,256,398,()=>{
      fill('#181e21',0,0,256,448);
      for(let j=0;j<8;j++){
        fill(j%3?'#46271e':'#271d18',j*32,55,29,281);
        fill('#765238',j*32,200,29,3);
      }
      if(i===3){
        for(const y of [154,216,278]){
          for(let k=0;k<26;k++){
            const h=21+(y+k*13)%18;
            fill(['#835246','#c5a16b','#254541','#473634','#935542'][(k*7+y)%5],12+k*9,y-h,8,h);
            fill('#c4b391',13+k*9,y-h+5,6,2);
          }
          fill('#291917',15,y,225,12);
        }
      }
      if(i===1){
        for(let x=0;x<256;x+=6)fill(x%4?'#a6987a':'#91785d',x,0,6,355);
        for(let j=0;j<52;j++)fill('#463e31',0,7*j,256,2);
      }
      if(i===0){
        fill('#8b6241',0,258,256,7);fill('#473324',0,265,256,109);
        for(let x=14;x<256;x+=58)fill('#17161b',x,297,44,55);
      }
      for(const [x,y] of [[[45,113],[202,98]],[],[[128,73]],[[106,88]]][i]){
        g.save();g.translate(0,y-108);
        const lamp=g.createRadialGradient(x,108,5,x,108,82);
        lamp.addColorStop(0,'#ffc473cd');lamp.addColorStop(1,'#c6692800');
        fill(lamp,x-82,26,164,164);fill('#b4884c',x,0,3,98);fill('#ffe2a3',x-15,96,30,19);g.restore();
      }
      if(i===0){
        for(let l=0;l<2;l++){
          const base=159+52*l;
          for(let k=0;k<15;k++){
            const x=18+15*k,h=17+(k*13+l)%12;
            fill(['#3a563f','#864927','#b1956c'][(k+l)%3],x,base-h,9,h);
            fill('#ccb685',x+1,base-h+5,7,9);fill('#cabc8e',x+2,base-h-6,5,6);
          }
          fill('#955a3a',8,base,240,5);
        }
      }
      if(i===2){
        for(const x of [19,176]){
          for(let k=0;k<10;k++)fill(k%2?'#8f6340':'#b77d48',x+6*k,84,5,231);
          fill('#654530',x,250,59,62);
        }
      }
      fill('#160e0a',0,333,256,30);
      for(const x of [3,125,247])fill('#11171a',x,0,6,448);
      for(const y of [60,420])fill('#65422d',0,y,256,7);
    });
  });
  const mat=(p={})=>new THREE.MeshStandardMaterial({map,alphaTest:.38,side:THREE.DoubleSide,...p});
  const lit=mat({roughness:.36,emissiveMap:map,emissive:'#ffce92'});
  return {regions,lit,decor:mat(),glass:mat({metalness:.27,roughness:.25})};
}

export function buildLincoln({root,city,mesh,tex,painted}){
  if(!city.lincoln)return;
  const {regions,lit,decor,glass}=finishes(tex);
  const print=shopSigns(tex,regions);
  const structure=builder(root,mesh,{stone:painted,decor,glass,lit,print},regions);
  const walls=structure.shell(city.lincoln,cream),front=walls[0];
  const {box,column,len,panel,add,at}=front;
  const bays=19,pitch=len/bays,c=len/2;
  const band=(y,h,d,color)=>box(c,y,d/2,len,h,d,color);
  band(12.12,14.18,2.7,cream);
  band(5.15,.39,2.98,sand);
  band(9.54,.39,4.03,sand);
  band(9.78,.11,4.14,cream);
  band(18.61,.12,3.05,sand);
  band(19.15,.33,3.23,cream);
  band(19.39,.16,3.32,green);
  const reveal=(w,h,p,outer)=>slab(rect(w+.44,h+.28),[move(arch(w,h,p),0,.04)],outer);
  const pairArch=reveal(.99,2.99,0,.24),scalloped=reveal(1.43,2.84,11,.27);
  const portal=slab(rect(pitch,5.08),[move(arch(pitch-.77,4.89,13),0,.01)],.55);
  for(let i=0;i<bays;i++){
    const x=(i+.5)*pitch,core=Math.abs(i-9)<=1;
    // Open arcade with a second layer of glazed doors behind it.
    const shop=[1,3,3,2,1,0,0,0,2,2,2,3,1,0,0,2,0,1,2][i];
    panel('hall'+shop,x,2.22,.075,pitch-.15,4.42,shop===1?'decor':'lit');
    const sign=i===9?'HÔTEL LINCOLN':null;
    if(sign)panel(sign,x,4.54,.46,pitch-.16,.52,'decor');
    if(core){
      for(const s of pair)box(x+.19*s,1.52,.23,.053,.78,.13,gold);
      box(x,.087,1.37,pitch-.11,.048,2.74,'#832f26');
    }
    box(x,2.27,.15,.083,4.58,.18,cedar);
    box(x,4.65,.21,pitch-.01,.79,.43,cedar);
    if(core)add(portal,x,0,2.11,sand);
    else if(i%2===0){
      column(x,4.71,1.02,.022,.62,cedar);
      column(x,4.34,1.02,.196,.134,gold);
      column(x,4.17,1.02,.129,.236,'#ffe9b6');
      column(x,4.04,1.02,.15,.058,cedar);
    }
    if(shop===1){
      box(x,.74,.15,pitch-.16,.13,.14,'#5e554a');
      box(x,.48,.21,.46,.091,.11,cedar);
    }else{
      box(x,.29,.135,pitch-.04,.46,.14,cedar);
      box(x,.57,.17,pitch-.04,.052,.21,gold);
      box(x,3.42,.16,pitch-.04,.083,.15,cedar);
    }
    for(const s of pair){
      if(s===1&&i<bays-1)continue;
      const inset=(i===0||s===1) ? .37 : 0;
      const u=x+s*(pitch/2-inset);
      box(u,2.48,2.36,.63,5.02,.67,cream);
      box(u,.54,2.36,.81,1.1,.85,sand);
      box(u,.14,2.36,.89,.16,.93,'#85715e');
      box(u,1.1,2.36,.87,.09,.91,gold);
      box(u,4.39,2.36,.82,.16,.85,sand);
      for(const d of pair)box(u+d*.253,2.81,2.68,.041,3.19,.04,'#c6af92');
      box(u,4.68,2.36,1.02,.38,.9,sand);
      const [X,,Z]=at(u,0,2.36);
      city.addSolid(X,Z,X,Z,.49);
    }
    // Paired arches on the mezzanine. Scalloped doors above the
    // continuous loggia, with a square carved lintel on the top storey.
    for(const s of pair){
      const u=x+.704*s;
      panel('pane'+((i+2)%4),u,7.36,2.735,1.19,3.09,'glass');
      add(pairArch,u,5.81,2.78,cream);
      column(x+1.32*s,7.02,3.04,.089,2.41,sand);
    }
    column(x,7.02,3.04,.097,2.41,sand);
    box(x,5.77,2.9,3.06,.16,.54,sand);
    const litRoom=(i*17)%9<3;
    panel('pane'+i%4,x,11.44,2.74,1.61,2.93,litRoom?'lit':'glass');
    add(scalloped,x,9.96,2.79,sand);
    for(const s of pair)box(x+.91*s,15.95,2.81,.22,3.24,.39,sand);
    box(x,17.57,2.84,2.07,.23,.37,sand);
    panel('carved',x,17.57,3.04,2.06,.23);
    panel('pane'+((i*3+1)%4),x,15.9,2.75,1.65,3.16,litRoom?'glass':'lit');
    panel('iron',x,14.74,3.04,1.69,.75);
    panel('rail',x,10.26,3.94,pitch-.39,.9);
    const post=x-pitch/2+.18;
    box(post,10.28,3.94,.39,.99,.42,cream);
    box(x,10.77,3.95,pitch,.12,.43,cream);
    for(let k=0;k<5;k++)box(post,9.19-k*.31,3.25-k*.121,.64-k*.074,.32,1.58-k*.24,k%2?gold:'#bca07c');
    if(i%2===0)box(x,19.65,2.59,1.43,.57,.53,cream);
    panel('carved',x,12.97,3.071,1.91,.24);
    for(const s of pair)box(x+1.04*s,15.95,2.85,.064,3.4,.42,gold);
    for(let k=0;k<7;k++){
      const u=x+pitch*((k+.5)/7-.5);
      box(u,18.64,2.99,.16,.73,.49,k%3?sand:gold);
    }
  }
  for(const s of pair){
    const x=c+s*19;
    panel(s<0?'لنكولن':'L I N C O L N',x,13.63,2.81,s<0?6.35:9.33,1.16);
  }
  // Square green tiled belvedere over the three central bays.
  box(c,20.56,-3.3,12.74,5.5,12.71,cream);
  box(c,23.26,-3.3,14.03,.59,14.14,cedar);
  box(c,23.72,-3.3,15.16,.41,15.16,green);
  const roof=new THREE.ConeGeometry(10.73,7.4,4).rotateY(Math.PI/4);
  add(roof,c,27.57,-3.3,green);
  column(c,31.59,-3.3,.085,1.14,gold);
  for(const s of pair)for(const d of pair){
    const a=[c+s*7.58,23.89,-3.3+d*7.58],b=[c,31.31,-3.3];
    const rib=new THREE.LineCurve3(new THREE.Vector3(...a),new THREE.Vector3(...b));
    add(new THREE.TubeGeometry(rib,1,.115,7),0,0,0,'#38806b');
  }
  for(let j=0;j<28;j++)box(c-6.75+j*.5,23.14,3.84,.17,.48,.92,cedar);
  box(c,23.49,-3.3,14.98,.17,14.98,gold);
  for(const s of [-1,0,1]){
    const x=c+s*pitch;
    panel('pane1',x,20.6,3.09,2.72,4.53,'glass');
    for(const sign of pair){
      column(x+sign*1.6,20.63,3.45,.21,4.78,sand);
      box(x+sign*1.6,22.75,3.45,.68,.5,.68,gold);
    }
    panel('rail',x,19.65,3.67,3.09,.92);
    box(x,19.13,3.29,3.68,.22,1.13,sand);
  }
  // Carry the gallery and the balustrade around both corners. The
  // western return adjoins a smaller existing building at the back.
  for(const wall of [walls[1],walls.at(-1)]){
    const fromEast=wall===walls[1],w=fromEast?wall.len:Math.min(11.9,wall.len);
    const nb=Math.max(2,Math.round(w/3.6)),dx=w/nb;
    wall.box(w/2,9.54,.56,w+.1,.39,1.35,sand);
    wall.box(w/2,10.77,1.14,w,.12,.43,cream);
    wall.box(w/2,19.22,.13,w,.29,.72,green);
    wall.box(w/2,5.09,.12,w,.25,.6,sand);
    wall.box(w/2,13.43,.11,w,.093,.38,sand);
    for(let k=0;k<nb*5;k++)wall.box((k+.5)*w/(nb*5),18.74,.19,.15,.54,.33,k%2?sand:gold);
    for(let i=0;i<nb;i++){
      const x=(i+.5)*dx;
      wall.panel('hall'+(i+1)%4,x,2.22,.06,dx-.35,4.42,i%4?'lit':'decor');
      wall.box(x,4.69,.13,dx-.01,.55,.49,cedar);
      wall.box(x-dx/2+.1,2.41,.21,.42,4.95,.49,sand);
      wall.panel('rail',x,10.28,1.14,dx-.18,.93);
      wall.box(x-dx/2+.1,10.24,1.14,.3,.92,.35,cream);
      wall.panel('pane'+i%4,x,11.44,.05,1.62,2.94,'glass');
      wall.add(scalloped,x,9.96,.09,sand);
      for(const s of pair){
        const u=x+s*.67;
        wall.panel('pane'+(i+1)%4,u,7.36,.055,1.16,3.09,'glass');
        wall.add(pairArch,u,5.81,.08,cream);
      }
      wall.panel('pane'+(i+2)%4,x,15.95,.04,1.58,2.86,'glass');
      wall.panel('iron',x,14.88,.18,1.59,.78);
      wall.box(x,14.53,.16,1.92,.17,.46,sand);
    }
  }
  displays(structure,front,city);
  structure.finish();
  return n=>{lit.emissiveIntensity=.19+1.7*n;print.emissiveIntensity=.41+.79*n};
}
