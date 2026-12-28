// Place des Nations Unies. Local x runs left to right as seen from the
// street. Positive depth projects towards the pavement. All units in metres.
import * as THREE from '../vendor/three.module.js';
import {flutter} from './hotel-wind.js';
import { builder } from './facade.js';
import { arch, slab, rect, move } from './mosque.js';

const ivory='#f3eee1', lime='#e9e4da', shadow='#b3a896', trim='#d8ccba', bronze='#6b5034';
const sides=[-1,1];

// The small cut-outs, blinds, shopfronts and lettering share a single sheet.
// Keep a gutter at every edge so mipmaps don't pick up the neighbouring sign.
function details(tex) {
  const regions={};
  const map=tex(2048,1024,g=>{
    function panel(name,x,y,w,h,draw){
      regions[name]=[(x+4)/2048,1-(y+h-4)/1024,(x+w-4)/2048,1-(y+4)/1024];
      g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();draw(w,h);g.restore();
    }
    function fill(color,...args){g.fillStyle=color;g.fillRect(...args);}
    function line(color,width,...pts){
      g.strokeStyle=color;g.lineWidth=width;g.beginPath();
      for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
      g.stroke();
    }
    function star(x,y,r,ink,outline){
      g.beginPath();
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8,t=i%2?r*.747:r;
        g.lineTo(x+t*Math.cos(a),y+t*Math.sin(a));
      }
      g.closePath();g.fillStyle=ink;g.fill();g.strokeStyle=outline;g.lineWidth=r*.045;g.stroke();
    }
    function text(label,font,color,x,y,w){
      g.textAlign='center';g.textBaseline='middle';g.font=font;g.fillStyle=color;
      g.fillText(label,x,y,w);
    }
    panel('cartouche',0,0,1024,128,()=>{
      g.beginPath();g.roundRect(15,13,994,102,51);g.fillStyle='#eee6d4';g.fill();
      g.strokeStyle='#a3997c';g.lineWidth=6;g.stroke();
      for(const x of [65,959])star(x,64,28,'#837962','#554d41');
      text('HÔTEL  EXCELSIOR','bold 83px Georgia, serif','#5b534b',512,70,806);
    });
    panel('regency',1024,0,1024,128,()=>{
      text('H Y A T T   R E G E N C Y','bold 94px Georgia, serif','#fff8e4',512,68,970);
    });
    panel('door',0,128,512,128,()=>{
      fill('#e7dec9',0,0,512,128);
      text('فندق إكسلسيور','bold 55px Arial','#244e89',256,34,470);
      text('HÔTEL  EXCELSIOR','bold 49px Georgia, serif','#244e89',256,95,465);
    });
    panel('iron',512,128,512,128,()=>{
      for(let i=0;i<5;i++){
        const x=56+i*100;
        for(const [color,w] of [['#584d40',11],['#f1eada',6]]){
          line(color,w,x-50,9,x+50,9,x+50,119,x-50,119,x-50,9);
          line(color,w,x,9,x+50,64,x,119,x-50,64,x,9);
          line(color,w,x-27,37,x+27,37,x+27,91,x-27,91,x-27,37);
        }
        star(x,64,20,trim,'#5d5748');
      }
    });
    panel('pierced',1024,128,512,128,()=>{
      for(let i=0;i<10;i++)for(let j=0;j<3;j++){
        const x=31+i*50,y=22+j*42;
        line('#beaf98',17,x-25,y,x,y-21,x+25,y,x,y+21,x-25,y);
        line(ivory,11,x-25,y,x,y-21,x+25,y,x,y+21,x-25,y);
      }
    });
    panel('star',1536,128,128,128,()=>{
      star(64,64,56,trim,'#8e775d');star(64,64,45,'#3b5271','#e1bf80');
      star(64,64,30,'#d7c3a2',ivory);star(64,64,17,'#48566a',bronze);
    });
    panel('flag',1664,128,192,128,()=>{
      fill('#b91929',0,0,192,128);
      const points=[];
      for(let i=0;i<=5;i++)points.push(96+33*Math.sin(i*4*Math.PI/5),64-33*Math.cos(i*4*Math.PI/5));
      line('#005b3c',6,...points);
    });
    panel('tiles',0,256,512,512,()=>{
      fill('#e9e3da',0,0,512,512);
      for(let x=64;x<512;x+=128)for(let y=64;y<512;y+=128){
        fill('#344467',x-59,y-59,118,118);
        fill('#cdc5b3',x-54,y-54,108,108);
        for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
          star(x+i*34,y+j*34,19,'#384a70','#e9dfcf');
          star(x+i*34,y+j*34,10,'#ded4bc','#182844');
        }
      }
    });
    for(let i=0;i<4;i++)panel('blind'+i,512+i*256,256,256,512,()=>{
      fill('#293941',0,0,256,512);
      for(const x of [7,125,244])fill('#e1d9cb',x,0,9,512);
      for(const y of [145,310,465])fill('#d1cabd',0,y,256,8);
      for(let y=0;y<[494,348,192,86][i];y+=9){
        fill('#afa798',0,y,256,9);fill('#dfd9cc',0,y,256,7);
      }
      const shade=g.createLinearGradient(0,0,95,95);
      shade.addColorStop(0,'#1f1621a3');shade.addColorStop(1,'#291c1508');
      fill(shade,0,0,256,512);
    });
    // Four sections of a warm lobby. The reflections are sampled
    // independently in world space so they continue across the mullions.
    for(let i=0;i<4;i++)panel('lobby'+i,1536+i*128,256,128,256,()=>{
      const wall=g.createLinearGradient(0,0,0,256);
      for(const [k,c] of [[0,'#1c1410'],[.25,'#4e3727'],[.7,'#342519'],[1,'#181310']])wall.addColorStop(k,c);
      fill(wall,0,0,128,256);
      for(let x=0;x<128;x+=8)fill('#17100e59',x,50,1,132);
      fill('#96653e',0,48,128,2);fill('#c69966',0,55,128,1);
      if(i===2||i===0){
        fill('#1d1714',17,79,94,94);
        for(let x=19;x<110;x+=7)fill(x%2?'#845538':'#4c3522',x,80,5,92);
        for(let x=25;x<115;x+=37)fill('#aa875c',x,160,29,17);
      }else{
        const lamp=g.createRadialGradient(64,103,4,64,103,55);
        lamp.addColorStop(0,'#f8bc6fbc');lamp.addColorStop(1,'#e7882b00');
        fill(lamp,0,44,128,124);
        fill('#bd9554',62,0,3,121);
        for(let k=0;k<8;k++)fill('#ffce8c',48+k*4,88+Math.abs(k-4)*2,2,27);
        fill('#241a16',28,159,74,25);fill('#a27e5e',25,158,80,4);
      }
      fill('#251f1b',0,178,128,8);
      for(const x of [0,119])fill('#1a1814',x,0,9,253);
    });
    panel('street',1536,512,512,256,()=>{
      const sky=g.createLinearGradient(0,0,0,256);
      for(const [k,c] of [[0,'#31536d'],[.58,'#b4d2e0'],[.61,'#757571'],[1,'#2d3539']])sky.addColorStop(k,c);
      fill(sky,0,0,512,256);
      for(let i=0;i<8;i++){
        const x=i*64,y=[116,85,89,101,77,120,110,116][i];
        fill(i%2?'#a69989':'#837e76',x,y,64,154-y);
        fill('#e5d6bd',x,y,64,3);
        for(let j=y+6;j<149;j+=10){
          fill('#504f50',x,j,64,6);
          for(let k=1;k<64;k+=8)fill('#aa9f90',x+k,j,3,7);
        }
        fill('#413d3a',x,144,64,10);
      }
      for(const x of [35,96,226,372,414,462]){
        const y=70+x%27;
        line('#332f28',3,x,y,x+1,158);
        for(let j=-7;j<=7;j++){
          g.strokeStyle='#233429';g.lineWidth=2;g.beginPath();g.moveTo(x,y);
          g.quadraticCurveTo(x+j*2,y-14+(j%3)*3,x+j*3,y+4*Math.sin(j*17)+j%4*3);g.stroke();
        }
      }
    });
    for(let i=0;i<4;i++)panel('room'+i,512*i,768,512,256,()=>{
      const sky=g.createLinearGradient(0,0,0,256);
      sky.addColorStop(0,'#152637');sky.addColorStop(.52,['#56778d','#7594aa','#43647d','#99b1bc'][i]);sky.addColorStop(1,'#243d50');
      fill(sky,0,0,512,256);
      // Recessed room, bedside furniture and the edge of a partition.
      const lamp=[159,332,205,296][i];
      fill('#131b2f99',0,42,512,202);
      fill('#886e56',66,41,390,5);
      for(const x of [126,379])fill('#5b483c',x,55,7,152);
      const pool=g.createRadialGradient(lamp,146,2,lamp,146,92);
      pool.addColorStop(0,'#ffdea6de');pool.addColorStop(1,'#ff903300');
      fill(pool,lamp-93,50,186,186);
      fill('#211c1a',lamp-45,185,90,54);
      fill('#ccb48b',lamp-3,131,6,54);
      fill('#f4d6a5',lamp-23,121,46,26);
      fill('#332d31',0,206,512,40);
      for(const s of sides)for(let x=0;x<[34,93,164,218][i];x+=5){
        fill(x%4?'#e7d8bd4a':'#77736545',s<0?x:507-x,0,5,256);
      }
      for(const x of [82,426]){fill('#263745',x-2,0,9,256);fill('#d5d4ce',x,0,5,256);}
      fill('#22323c8c',0,0,512,36);fill('#eee9d9',0,247,512,9);
    });
  });
  return {map,regions};
}

// A moulded reveal with a recessed blind. The first storey has clipped
// shoulders, the storeys above have a round arch.
function opening(width,height,clipped=false){
  const r=width/2;
  const outline=clipped ? [[-r,0],[-r,height-.26],[-r+.22,height],[r-.22,height],[r,height-.26],[r,0]]
    .map(([x,y])=>new THREE.Vector2(x,y)) : arch(width,height);
  return slab(rect(width+.32,height+.24),[move(outline,0,.03)],.22);
}
function excelsior(builder,building){
  const walls=builder.shell(building,lime);
  const lower=opening(1.43,2.77,true),upper=opening(1.43,2.72),twin=opening(.78,2.37);
  for(const [side,count] of [[0,7],[1,1],[2,6]]){
    const {len,add,box,column,panel}=walls[side],pitch=len/count,mid=len/2,corner=side===1;
    const course=(y,h,d,color,over=0)=>box(mid,y,d*.5-.05,len+over,h,d,color);
    course(4.09,.47,1.98,'#77746e',1.72);
    course(3.82,.12,1.83,'#42362e',1.56);
    course(16.99,.23,.47,trim,.32);course(17.16,.11,.53,ivory,.42);
    course(20.31,.24,.87,trim,.66);course(20.51,.22,1.03,'#1d5749',.85);
    course(21.86,.13,.34,ivory,.22);
    for(let i=0;i<count;i++){
      const x=(i+.5)*pitch,project=corner||i===1||i===count-2;
      if(corner){
        box(x,1.93,.11,2.68,3.83,.24,trim);
        box(x,1.75,.26,2.22,3.54,.12,'#442d22');
        panel('lobby2',x,1.58,.33,1.73,3,'lobby');
        for(const s of sides){
          box(x+s*.18,1.3,.39,.045,.58,.09,'#c39348');
          box(x+s*1.72,2.58,.19,.28,.66,.29,bronze);
          box(x+s*1.72,2.58,.35,.2,.44,.06,'#ffe7a4');
        }
        box(x,4.77,1.22,3.41,.84,.18,ivory);
        panel('door',x,4.77,1.33,3.36,.81);
      }else{
        const shop=side===0;
        box(x,1.9,.05,pitch-.04,3.9,.14,shop?'#583a28':trim);
        panel('lobby'+(i%4),x,1.95,.14,pitch-.51,3.41,'lobby');
        box(x,1.78,.175,.064,3.25,.1,bronze);
        box(x,3.47,.17,pitch-.4,.18,.12,bronze);
        box(x,3.72,1.31,.34,.12,.34,'#fee6ba');
        if(i>0)panel('star',x-pitch/2,14.68,.04,.99,.99);
      }
      const z=project?.42:0;
      if(project){
        box(x,10.7,.19,2.92,12.7,.46,ivory);
        for(const s of sides)box(x+1.49*s,10.7,.3,.16,12.72,.69,trim);
      }
      for(let j=0;j<3;j++){
        const y=4.62+j*4.15, deep=project&&j>0, reach=deep?1.12:.45;
        const roll=(i*5+side*7+j*3)%11;
        panel('blind'+(roll<5?0:roll%3+1),x,y+1.43,z+.055,1.56,2.81,roll===8?'lit':'decor');
        add(j?upper:lower,x,y,z+.08,j?ivory:trim);
        const w=deep?2.16:1.88;
        box(x,y,z+reach*.5,w+.18,.17,reach+.16,ivory);
        for(const s of sides){
          box(x+s*(w/2-.05),y+.39,z+reach,.09,.75,.1,trim);
          panel(deep?'pierced':'iron',x+s*(w/2-.05),y+.42,z+reach*.5,0,.63,'decor',reach);
          for(let k=0;k<(deep?3:1);k++)box(x+s*w*.33,y-.16-k*.19,z+reach*.38,w*.13,.2,reach*(.96-k*.26),trim);
        }
        panel(deep?'pierced':'iron',x,y+.42,z+reach,w,.66);
        box(x,y+.78,z+reach,w+.08,.087,.13,deep?ivory:bronze);
      }
      // Paired windows and projecting loggias in the band of blue faience.
      for(const s of sides){
        panel('tiles',x+s*(pitch+2.18)/4,18.99,.032,(pitch-2.23)/2,2.13);
        const cx=x+s*.54;
        panel('blind'+(i%2+2),cx,18.59,.055,.89,2.45,'glass');
        add(twin,cx,17.33,.08,ivory);
      }
      if(project){
        for(const s of sides)for(const d of [1.01,1.5]){
          column(x+s*d,18.72,1.29,.108,3.14,ivory);
          box(x+s*d,20.07,1.29,.38,.28,.42,trim);
          box(x+s*d,17.44,1.29,.34,.43,.38,ivory);
        }
        box(x,17.13,.77,3.62,.29,1.69,ivory);
        box(x,20.33,.86,3.78,.25,1.84,trim);
        box(x,20.54,.89,3.88,.18,1.94,'#235743');
      }
      const front=project?1.42:.37;
      panel('iron',x,17.67,front,2.09,.79);
      box(x,18.11,front,2.2,.11,.22,ivory);
      box(x,21.21,.04,pitch*.61,.81,.1,'#655f57');
      panel('pierced',x,21.21,.112,pitch*.61,.83);
      for(let k=0;k<8;k++)box(x+pitch*((k+.5)/8-.5),20.19,.45,.12,.23,.6,trim);
    }
    if(side===0)panel('cartouche',mid,8.22,.38,7.61,.85);
  }
  // Narrow return along the alley and the small rooftop stair lantern.
  for(const side of [3,4,5]){
    const {len,box,panel}=walls[side];
    box(len/2,20.52,.17,len,.22,.5,'#235743');
    for(let x=2;x<len-1;x+=3.8)for(let y=5.96;y<20;y+=4.13){
      panel('blind2',x,y,.04,1.34,2.34);
      box(x,y-1.17,.14,1.68,.15,.4,trim);
    }
  }
  walls[1].box(2.65,22.94,-4.3,4.1,2.45,4.53,lime);
  walls[1].box(2.65,24.21,-4.3,4.4,.15,4.8,trim);
  builder.finish();
}

function hyatt(builder,{tower,podium},city){
  const high=builder.shell(tower,'#ecebe5'),low=builder.shell(podium,'#e1dbd0');
  // Deep, continuous horizontal reveals on the two long faces. The stair
  // cores and the two blind end walls stand proud of the rooms.
  for(const side of [3,5]){
    const {box,len,panel}=high[side],n=side===3?15:13,step=(len-4)/n;
    for(const s of sides)box(len/2+s*(len/2-1),24.38,.69,2,36,1.44,ivory);
    for(let j=0;j<10;j++){
      const y=8.71+j*3.23;
      box(len/2,y-1.11,.48,len-3.98,1.18,1.01,lime);
      box(len/2,y-.51,.57,len-3.98,.11,1.19,ivory);
      for(let i=0;i<n;i++){
        const x=2+step*(i+.5),k=(i*41+j*71+side*7+i*j*17)%97;
        box(x-step/2,y+.46,.43,.28,2.1,.93,ivory);
        panel('room'+(k%4),x,y+.475,.06,step-.23,2.06,k<31?'lit':'glass');
      }
    }
    box(len/2,40.77,.57,len-3.98,3.55,1.21,ivory);
    box(len/2,42.59,.48,len+.11,.2,1.29,trim);
    box(len/2,39.16,.71,len-3.98,.18,1.47,shadow);
    if(side===3){
      box(len-12.31,40.96,1.21,18.48,2.39,.16,'#2e3b42');
      panel('regency',len-12.31,40.96,1.32,18.38,2.21,'sign');
      box(len*.46,43.53,-9.6,29,2.5,9,trim);
      box(len*.46,44.86,-9.6,29.3,.24,9.3,lime);
    }
  }
  for(const side of [2,4]){
    const {len,box,panel}=high[side];
    box(len*.42,24,.1,2.52,36,.28,trim);
    for(let j=0;j<10;j++)panel('room1',len*.42,9+j*3.23,.27,2.12,1.55,j%4?'glass':'lit');
  }
  for(const [i,{len,box,panel}] of low.entries()){
    if(i>=8&&i<=9)continue; // shared edge of the tower
    box(len/2,5.74,.4,len+.48,1.55,1.22,ivory);
    box(len/2,4.92,.39,len+.41,.16,1.11,bronze);
    const n=Math.max(1,Math.round(len/3.62)),w=len/n;
    for(let k=0;k<n;k++){
      const x=w*(k+.5);
      box(x-w/2+.12,2.49,.18,.31,5,.46,trim);
      panel('lobby'+((k+i)%4),x+.09,2.53,.042,w-.29,4.75,'lobby');
      box(x+.09,1,.08,w-.28,.12,.17,bronze);
    }
  }

  // The drive-through canopy is open underneath. Only the paired columns
  // obstruct the bike. Each column has a plinth, shaft and stepped capital.
  const {box,column,panel,at,len}=low[23],m=len/2;
  for(const [y,w,h,c] of [[5.57,14.4,1.03,'#433a37'],[6.15,14.65,.18,trim],
    [5.04,13.89,.2,bronze],[4.89,12.76,.14,'#ba955d'],[4.79,11.02,.1,ivory]]){
    box(m,y,4.88,w,h,10.36,c);
  }
  for(const s of sides)for(const z of [1.32,9.24]){
    const base=m+s*5.64;
    box(base,.2,z,1.47,.4,.91,shadow);
    box(base,4.43,z,1.73,.69,1.07,bronze);
    box(base,4.69,z,2.32,.37,1.29,trim);
    for(const d of sides){
      const x=base+d*.39;
      column(x,2.24,z,.19,3.95,'#d7c09b');
      for(const y of [.5,.69,3.95,4.09])column(x,y,z,.27,.15,bronze);
    }
    const [x0,,z0]=at(base-.46,0,z),[x1,,z1]=at(base+.46,0,z);
    city.addSolid(x0,z0,x1,z1,.47);
  }
  box(m,2.37,.19,6,4.79,.4,'#42362b');
  for(const s of sides){
    panel('lobby'+(s+1),m+s*1.35,2.26,.41,2.58,4.3,'lobby');
    box(m+s*.27,1.52,.49,.065,1.24,.15,'#dab273');
  }
  box(m,.062,3.33,4.23,.04,6.51,'#8e292c');
  panel('regency',m,5.57,10.09,7.77,.96,'sign');
  for(const z of [3,7.1]){
    column(m,4.7,z,.72,.21,bronze);
    column(m,4.55,z,.5,.16,'#ffd899');
  }
  // Flags tilted out above the canopy.
  for(const s of sides)for(let k=0;k<3;k++){
    const x=m+s*(2.15+k*1.96);
    const pole=new THREE.CylinderGeometry(.036,.054,4.8,6).rotateX(.61);
    low[23].add(pole,x,7.93,8.95,bronze);
    panel('flag',x+.79,9.29,9.90,1.58,1.08);
  }
  builder.finish();
}

// A small, fixed panorama of the square in the same atlas as the lobby.
// Use the reflected viewing ray, so the palm silhouettes move as you ride.
function lobbyGlass(map){
  const material=new THREE.MeshStandardMaterial({map,roughness:.22,metalness:.18,
    emissiveMap:map,emissive:'#ffddb2',emissiveIntensity:.23});
  material.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      vec3 eye=normalize(vViewPosition);
      vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
      vec2 streetUV=vec2(fract(atan(ray.x,ray.z)*.159155),clamp(.39+ray.y*.93,.04,.96));
      vec3 street=texture2D(map,vec2(.752,.25)+streetUV*vec2(.246,.25)).rgb;
      float grazing=1.-clamp(dot(eye,normal),0.,1.);
      diffuseColor.rgb=mix(diffuseColor.rgb,street,.19+.42*grazing*grazing);
    `);
  };
  return material;
}

export function buildHotels({root,city,mesh,tex,painted,time,night}){
  const {map,regions}=details(tex);
  const surface=options=>new THREE.MeshStandardMaterial({map,alphaTest:.42,side:THREE.DoubleSide,...options});
  const materials={
    stone:painted,lobby:lobbyGlass(map),decor:surface({roughness:.7}),
    glass:surface({roughness:.21,metalness:.27}),
    lit:surface({roughness:.32,emissive:'#ffbc71',emissiveMap:map}),
    sign:surface({emissive:'#ffe4b9',emissiveMap:map})
  };
  // The six Moroccan flags share the atlas with the Excelsior grille.
  // Limit deformation to the flag rectangle, never to the masonry.
  materials.decor.onBeforeCompile=s=>{
    s.uniforms.uBreeze=time;
    s.vertexShader=flutter+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec2 q=(uv*vec2(2048.,1024.)-vec2(1668.,772.))/vec2(184.,120.);
      if(all(greaterThanEqual(q,vec2(-.001)))&&all(lessThanEqual(q,vec2(1.001))))
        transformed=billow(position,q);
    `);
  };
  // Only the bottom strip of the atlas contains tower rooms. The rails
  // and curtains stay fixed as the reflected square moves across them.
  for(const mat of [materials.glass,materials.lit])mat.onBeforeCompile=s=>{
    s.uniforms.uDark=night;
    s.fragmentShader='uniform float uDark;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      if(vMapUv.y<.25){
        vec2 st=fract(vMapUv*4.);
        vec3 eye=normalize(vViewPosition);
        vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
        vec2 street=vec2(fract(atan(ray.x,ray.z)*.159155),clamp(.39+ray.y*.93,.04,.96));
        vec3 image=textureLod(map,vec2(.752,.25)+street*vec2(.246,.25),1.6).rgb;
        float grazing=1.-clamp(dot(eye,normal),0.,1.);
        float shade=smoothstep(.04,.21,1.-st.y);
        float pane=smoothstep(.009,.027,abs(abs(st.x-.5)-.336))*shade;
        float f=(.21+.46*grazing*grazing)*pane;
        diffuseColor.rgb*=.71+.29*shade;
        diffuseColor.rgb=mix(diffuseColor.rgb,image*(1.-.94*uDark),f);
        totalEmissiveRadiance*=shade*mix(.24,1.,smoothstep(.15,.43,st.x));
      }
    `);
  };
  if(city.excelsior)excelsior(builder(root,mesh,materials,regions),city.excelsior);
  if(city.hyatt)hyatt(builder(root,mesh,materials,regions),city.hyatt,city);
  return n=>{
    materials.lobby.emissiveIntensity=.24+n*1.28;
    materials.lit.emissiveIntensity=n*2.9;
    materials.sign.emissiveIntensity=n*1.6;
  };
}
