// The narrow east lane. These are imagined stalls in the Habous tradition.
// Keep the counters under the arches, inside the setback from the carriageway.
import * as THREE from '../vendor/three.module.js';

const names=[
  ['الخزف المغربي','POTERIE','#125559'],
  ['نسج الأطلس','TAPIS','#922f24'],
  ['مكتبة الأحباس','LIBRAIRIE','#1f4933'],
  ['فن النحاس','DINANDERIE','#513427']
];
export function signsAndWeaves(tex){
  const map=tex(1024,1024,(g,w,h)=>{
    g.textAlign='center';
    for(let i=0;i<4;i++){
      const [arabic,french,color]=names[i];
      g.save();g.translate(0,i*128);
      g.fillStyle=color;g.fillRect(0,0,w,128);g.strokeStyle='#c39855';g.lineWidth=3;
      for(const inset of [8,14])g.strokeRect(inset,inset,w-2*inset,128-2*inset);
      g.fillStyle='#ffeaad';
      g.font='bold 47px serif';g.fillText(french,247,80);
      g.font='bold 64px serif';g.fillText(arabic,742,81,455);
      g.translate(480,64);g.rotate(Math.PI/4);g.strokeRect(-19,-19,38,38);
      g.rotate(Math.PI/4);g.strokeRect(-19,-19,38,38);
      g.restore();
    }
    const colors=['#99251d','#e4c397','#1d3844','#d08329'];
    const diamond=(x,y,r,k)=>{
      g.fillStyle=colors[k%4];g.beginPath();g.moveTo(x-r,y);g.lineTo(x,y-r);
      g.lineTo(x+r,y);g.lineTo(x,y+r);g.closePath();g.fill();
    };
    for(let i=0;i<3;i++){
      g.save();g.translate(i*256,512);
      for(let j=0;j<7;j++){
        g.fillStyle=colors[(j+i)%4];g.fillRect(j*6,j*6,256-j*12,512-j*12);
      }
      for(let j=0;j<3;j++){
        for(let l=0;l<5;l++)diamond(128,108+j*148,68-l*14,i+l);
        for(const x of [60,196])for(const y of [65,150])diamond(x,y+j*148,15,i+1);
      }
      for(let j=0;j<512;j+=3){g.fillStyle='#16101442';g.fillRect(0,j,256,1)}
      g.restore();
    }
    for(let j=0;j<1024;j+=17){
      const shade=g.createLinearGradient(j,512,j+17,512);
      shade.addColorStop(0,'#0000002a');shade.addColorStop(1,'#ffffff14');
      g.fillStyle=shade;g.fillRect(j,512,17,512);
    }
    // The unused last strip holds the brass inscription, rotated upright
    // when the atlas is sampled on the stone lintel.
    g.translate(1024,512);g.rotate(Math.PI/2);
    g.fillStyle='#192e2a';g.fillRect(0,0,512,256);
    g.fillStyle='#f9d99f';g.font='bold 80px serif';
    g.fillText('محكمة الباشا',256,153,455);
    g.font='bold 30px serif';g.fillText('MAHKAMA DU PACHA',256,209);
  });
  return new THREE.MeshStandardMaterial({map,roughness:.79,emissiveMap:map,emissive:'#ffe4b2',emissiveIntensity:.13});
}

function panel(f,x,y,z,w,h,i,cloth=false){
  const geo=new THREE.PlaneGeometry(w,h,cloth?12:1,1);
  const {uv,position}=geo.attributes;
  for(let j=0;j<uv.count;j++){
    const u=.005+.99*uv.getX(j),v=.025+.95*uv.getY(j);
    if(cloth){
      uv.setXY(j,(i+u)*.25,v*.5);
      position.setZ(j,.028*Math.sin(20*u));
    }else uv.setXY(j,u,1-(i+1-v)/8);
  }
  if(cloth)geo.computeVertexNormals();
  f.add('atlas',geo,x,y,z,true);
}

function jar(f,x,y,z,r,h,m){
  const points=[[.49,0],[1,.36],[.93,.64],[.47,.84],[.48,.93],[.64,1],[.34,1],[.36,.71]];
  const vessel=new THREE.LatheGeometry(points.map(([u,v])=>new THREE.Vector2(u*r,v*h)),10);
  f.add(m,vessel,x,y,z);
  f.add('cedar',new THREE.CylinderGeometry(.63*r,.78*r,.011,10),x,y,z);
  f.add('bronze',new THREE.CylinderGeometry(.705*r,.69*r,.018,10),x,y+h*.96,z);
  if(h>.386){
    const handle=new THREE.TorusGeometry(.45*r,.014,5,10).scale(.98,1.22,1);
    f.add(m,handle,x+.86*r,y+.592*h,z);
    f.add('teal',new THREE.CylinderGeometry(.88*r,.97*r,.035,10),x,y+h*.645,z);
  }
  for(const t of [.405,.50])f.add('bronze',new THREE.CylinderGeometry(r*.995,r*1.012,.013,10),x,y+h*t,z);
  f.add('cedar',new THREE.CylinderGeometry(.32*r,.32*r,.03,10),x,y+h*.91,z);
}

export function bazaar(f,x,width,i){
  const w=width*.69,frame=['teal','rust','teal','cedar'][i];
  f.box('cedar',x,3.22,.19,w,.56,.27);
  panel(f,x,3.22,.34,w-.06,.5,i);
  f.box('cedar',x,3.57,.39,w+.19,.16,.76);
  f.box('tile',x,3.7,.39,w+.24,.15,.82);
  f.box('stone',x,.14,.29,w,.24,.55);
  if(i===0 || i===2){
    // Sloping fabric with scalloped edge, leaving space for the shop sign.
    const n=15;
    for(let j=0;j<n;j++){
      const dx=x+(j-7)*w/n,m=j%2===0?frame:'linen';
      f.add(m,new THREE.BoxGeometry(w/n,.055,.69).rotateX(.275),dx,2.85,.56);
      f.box(m,dx,2.71,.89,w/n,.14,.037);
      f.add(m,new THREE.CylinderGeometry(w/n*.5,w/n*.5,.037,10).rotateX(Math.PI/2),dx,2.65,.89);
    }
  }
  for(const d of [-1,1]){
    f.box(frame,x+d*(w*.5-.11),1.6,.24,.21,2.9,.26);
    f.box('bronze',x+d*(w*.5-.11),.68,.37,.14,.07,.09);
  }
  if(i!==2)f.lantern(x,4.5,.24);
  if(i===2){
    f.add('bronze',new THREE.TorusGeometry(.44,.043,5,16),x,4.28,.12);
    f.add('mosaic',new THREE.CircleGeometry(.42,16),x,4.28,.124);
  }
  if(i===1){
    for(let j=0;j<3;j++){
      const dx=x+j*.92-.92,dy=1.77,h=2.14+(j%2)*.21;
      f.box('bronze',dx,2.87,.27,.92,.05,.058);
      panel(f,dx,dy,.31,.87,h,j,true);
      for(let t=0;t<17;t++)f.box('cap',dx+(t-8)*.047,dy-.5*h-.046,.31,.021,.111,.023);
      for(let k=0;k<j+2;k++){
        const bolt=new THREE.CylinderGeometry(.085,.085,.84,8).rotateZ(Math.PI/2);
        f.add(['rust','teal','bronze','cap'][k],bolt,x+j*.92-.92,.34+k*.155,.43);
      }
    }
    return;
  }
  const clay=['rust','teal','linen','bronze'];
  for(let k=0;k<4;k++){
    const y=.32+k*.592;
    f.box('bronze',x,y,.49,w-.38,.019,.016);
    f.box('cedar',x,y,.29,w-.31,.086,.4);
    if(i===0){
      for(let j=0;j<7;j++){
        if(k===0&&j>=4||j===3&&k===2)continue;
        jar(f,x-1.11+j*.372,y+.046,.34,.117+.023*((j+k)%3),
          .21+.066*((j+k*2)%5),clay[(j+3*k)%4]);
      }
    }else if(i===2){
      for(let j=0;j<26;j++){
        const h=.238+((j*7+k*5)%11)*.02,dx=x-1.28+j*.102;
        f.box(['teal','rust','bronze','cedar','cap'][(j*j+3*k+j)%5],dx,y+h/2+.043,.278,.099,h,.225);
        if((j+k)%3!==0)f.box('bronze',dx,y+h-.045,.397,.08,.019,.02);
      }
    }else{
      for(let j=0;j<5;j++){
        const r=.18+.035*((j+k)%2),dx=x-1.09+j*.546;
        f.add('bronze',new THREE.CylinderGeometry(r*.79,r,.08,16).rotateX(Math.PI/2),dx,y+.27,.22);
        f.add('inlay',new THREE.CircleGeometry(r*.755,16),dx,y+.27,.266);
      }
    }
  }
  if(i===0)for(let k=0;k<3;k++)jar(f,x+.28+.363*k,.366,.385,.164,.34+.074*k,clay[k]);
}

export function gateway(f,x){
  const tablet=new THREE.PlaneGeometry(1.69,.67);
  const {uv}=tablet.attributes;
  for(let i=0;i<uv.count;i++)uv.setXY(i,.754+.20*uv.getY(i),.495-.49*uv.getX(i));
  f.box('bronze',x,3.54,2.77,1.76,.735,.103);
  f.add('atlas',tablet,x,3.54,2.824,true);
  for(const [dx,z] of [[-2.12,3.14],[2.25,1.51]]){
    const u=x+dx;
    f.add('cedar',new THREE.CylinderGeometry(.28,.317,.015,12),u,.073,z);
    f.add('rust',new THREE.CylinderGeometry(.415,.26,.753,12),u,.44,z);
    f.add('teal',new THREE.CylinderGeometry(.451,.451,.14,12),u,.76,z);
    f.add('cedar',new THREE.CylinderGeometry(.376,.39,.02,12),u,.84,z);
    // Radiating leaves of the agaves, darker at the centre.
    for(let i=0;i<28;i++){
      const a=i*2.399,k=i/28,len=.63+.42*k;
      const blade=new THREE.ConeGeometry(.076,len,5).scale(1,.98,.44)
        .translate(0,len/2,0).rotateX(.14+.96*(1-k)).rotateY(a);
      f.add(i%3?'leaf':'teal',blade,u+Math.sin(a)*.12,.795,z+Math.cos(a)*.12);
    }
  }
}
