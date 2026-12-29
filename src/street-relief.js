import {bed} from './arts-garden.js';
import {streetView} from './street-view.js';
// One drawn elevation + solid returns, awnings and rails in the same mesh.
// Coordinates in metres, origin at the left jamb facing the shop. No panorama
// is sampled at runtime. Glass, recesses and shadows use the local bay spacing.
import * as THREE from '../vendor/three.module.js';
import { PHONE } from './device.js';

export function streetRelief(scene,sky,profile) {
  const fronts = [];
  // Keep the program warm after the last front leaves. No spare canvas or geometry.
  let lastX=Infinity,lastZ=Infinity,spare=null;
  return {
    register(row,x,z,X,Z,h) {
      const cx=(x+X)*.5,cz=(z+Z)*.5,L=Math.hypot(X-x,Z-z);
      const nx=(Z-z)/L,nz=(x-X)/L;
      const [a,b]=profile?profile(cx,cz,nx,nz):[0,768];
      fronts.push({row,x,z,X,Z,h,cx,cz,a,b,anchor:Math.floor((cz*nx-cx*nz)/16+.5)});
    },
    focus(x,z) {
      if (Math.abs(x-lastX)+Math.abs(z-lastZ)<8) return;
      lastX=x;lastZ=z;
      for(const front of fronts){
        const d2=(x-front.cx)**2+(z-front.cz)**2;
        if(!front.mesh && d2<155**2){
          front.mesh=build(front,sky,spare);
          spare=null;
          scene.add(front.mesh);
        } else if(front.mesh && d2>195**2){
          const m=front.mesh;
          scene.remove(m);
          const {material,geometry}=m, map=material.map;
          geometry.dispose();
          map.dispose();
          // Three's uniforms can still reference the last texture until the next render.
          map.image=null;
          material.map=null;
          if(spare) material.dispose();
          else spare=material;
          front.mesh=null;
        }
      }
    },
    fronts
  };
}

// Fixed pigment colours let the browser batch the individual flecks.
// Apply them at the actual pixel scale of this wall, with a denser grain at street level.
function grain(ctx,L,H,k,rand){
  const count=Math.floor(110+Math.min(450,L*H*k*k/2050));
  for(const pigment of ['#36271a15','#472e1c0c','#fff9de24']){
    ctx.fillStyle=pigment;
    for(let i=0;i<count/3;i++){
      const y=rand();
      ctx.fillRect(L*rand(),H*(1-y*y),.034+.093*rand(),.023+.039*rand());
    }
  }
}

function build({row,x,z,X,Z,h:H,a:word0,b:word1,anchor},sky,spare){
  const [id,,,,,,,,,floors,bays,type,paint,accent,sign]=row;
  const L=Math.hypot(X-x,Z-z), ground=H-.9-floors*3.2, bay=L/bays;
  const shopBays=row[16],balconies=row[17];
  const glass=type==='glass', piers=type==='piers', deco=type==='deco';
  const mirror=glass||type==='ribbon', school=id===17, raw=id===13;
  let seed=id;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const surface=document.createElement('canvas'), limit=PHONE?640:1024;
  const k=Math.min(44,limit/Math.max(L,H));
  surface.width=Math.ceil(k*L);surface.height=Math.ceil(k*H)+16;
  const ctx=surface.getContext('2d'), sw=surface.width,sh=surface.height;
  // A reserved patch above the roof supplies untextured solid faces.
  ctx.fillStyle='#fff';ctx.fillRect(0,0,sw,sh);
  ctx.setTransform(k,0,0,k,0,sh-H*k);
  function rect(x,y,w,h,t){
    ctx.fillStyle=t;ctx.fillRect(x,H-y-h,w,h);
  }
  // Encode the transparency in the first stroke. Subsequent shutters,
  // frames, signs and displays naturally reduce it wherever they overlap.
  function vitrage(x,y,w,h,t){
    ctx.clearRect(x,H-y-h,w,h);
    ctx.globalAlpha=.48;
    rect(x,y,w,h,t);
    ctx.globalAlpha=1;
  }
  function grad(y,h,top,base){
    const g=ctx.createLinearGradient(0,H-y-h,0,H-y);
    g.addColorStop(0,top);g.addColorStop(1,base);return g;
  }
  const shade=(x,y,w,h,a=.35)=>rect(x,y-h,w,h,grad(y-h,h,'rgba(24,18,16,'+a+')','rgba(39,30,27,0)'));
  const white='#ede7d8',metal='#393d40',ink='#19242b';
  const vertices=[],uv=[],colors=[],indices=[],color=new THREE.Color();
  // Front faces carry their elevation UV. Box returns are lit independently.
  function quad(a,b,c,d,t){
    const start=vertices.length/3;
    color.set(t||0xffffff);
    for(const v of [a,b,c,d]){
      vertices.push(...v);colors.push(color.r,color.g,color.b);
      if(t)uv.push(.5,1-7/sh);
      else uv.push(v[0]*k/sw,v[1]*k/sh);
    }
    indices.push(start,start+1,start+2,start,start+2,start+3);
  }
  function panel(x,y,w,h,d,t){
    quad([x,y,d],[x+w,y,d],[x+w,y+h,d],[x,y+h,d],t);
  }
  function box(x,y,w,h,d,t,a=.035){
    const r=x+w,u=y+h;
    panel(x,y,w,h,d,t);
    quad([x,y,a],[x,y,d],[x,u,d],[x,u,a],t);
    quad([r,y,d],[r,y,a],[r,u,a],[r,u,d],t);
    quad([x,u,d],[r,u,d],[r,u,a],[x,u,a],t);
    quad([x,y,a],[r,y,a],[r,y,d],[x,y,d],t);
  }
  function ledge(x,y,w,h,d,t){
    shade(x,y,w,d*.84+.16);
    box(x,y,w,h,d,t);
  }
  function letters(label,x,y,w,h,bg,fg){
    rect(x,y,w,h,bg);
    ctx.font='bold '+(h*.61)+'px sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';
    ctx.fillStyle=fg;ctx.fillText(label,x+w/2,H-y-h*.48,w*.91);
    shade(x,y,w,.18,.45);
  }
  function arch(x,y,w,h){
    const r=Math.min(w/2,h*.45);
    ctx.beginPath();ctx.moveTo(x,H-y);ctx.lineTo(x,H-y-h+r);
    ctx.bezierCurveTo(x,H-y-h-r*.36,x+w,H-y-h-r*.36,x+w,H-y-h+r);
    ctx.lineTo(x+w,H-y);ctx.closePath();
  }
  function windowAt(x,y,w,h,arched,shop,shut){
    rect(x-.075,y-.09,w+.15,h+.18,arched?paint:'#b8b2a7');
    ctx.save();
    if(arched){
      arch(x,y,w,h);ctx.lineWidth=.19;ctx.strokeStyle=id===5?'#f5d490':white;ctx.stroke();ctx.clip();
    }
    const tint=glass?(id===7?'#c3d4e4':'#b1c2db'):shop?'#878181':'#758392';
    const pane=glass&&!shop?grad(ground,H-ground,tint,'#8294a8'):grad(y,h,tint,shop?'#29272a':'#454854');
    if(raw||id===5)rect(x,y,w,h,raw?'#342f31':pane);
    else vitrage(x,y,w,h,pane);
    const panes=Math.max(2,Math.round(w/(glass?1.27:.88)));
    for(let i=0;i<panes;i++){
      const W=w/panes,u=x+i*W;
      // Reflections of the opposite row and the sky above the roof line.
      const rise=glass?.35+.25*Math.cos(u*.65):.16+.39*rand();
      if(!glass||shop)rect(u,y,W,rise*h,'rgba(24,34,48,.32)');
      ctx.globalAlpha=rand()*.16;rect(u,y,W,h,'#d2dff2');ctx.globalAlpha=1;
      if(shop && !raw && id!==5) {
        const shelves=shopBays?.[Math.floor(x/bay)]==="k"||[16,19,316,319,317].includes(id)||(id===3 && x>L*.72);
        if(shelves){
        for(let l=0;l<3;l++){
          rect(u+.07,y+.3+l*.57,W-.14,.035,'#191b20');
          for(let j=0;j<5;j++)rect(u+.08+j*W*.17,y+.34+l*.57,W*.12,.07+.25*rand(),
            ['#695347','#b7a593','#63443f','#4e5965','#927263'][Math.floor(rand()*5)]);
        }
        }else if(!school){
          rect(u+.03,y+.19,W-.06,.16,'#282425');
          // Door reveals, different fit-outs and reflections across the street.
          if(Math.abs(x+w*.5-L*.5)<bay*.78){
            rect(u+.08,y+.15,.048,1.66,'#c7c1af');
            rect(u+W-.15,y+.15,.055,1.66,'#b3a78a');
          }else if(rand()<.4){
            rect(u+.15,y+.83,W*.64,1.08,['#97734e','#9f9b89','#64403c'][id%3]);
            rect(u+.23,y+.95,W*.4,.47,'#4e4849');
          }
          rect(u,y+.64,W,.09,'#abb8c388');
        }
        rect(u+.08,y+h*.81,W*.57,.034,'#f1cb94');
      }
      if(i)rect(u-.025,y,.05,h,glass?'#485163':shop?metal:'#b3aba1');
    }
    if(id===5){
      rect(x,y,w,h,shop?'#20312a':'#895e32');
      for(let u=.04;u<w;u+=.12){
        rect(x+u,y,.032,h,shop?'#67766a':'#e6be79');
        for(let v=.05;v<h;v+=.19)rect(x+u-.026,y+v,.082,.07,'#c995555e');
      }
    }
    if(shut){
      const f=rand()>.42?1:.32+rand()*.45;
      rect(x,y+h*(1-f),w,h*f,grad(y,h,accent,'#85766a'));
      for(let v=.04;v<h*f;v+=.09)rect(x,y+h-v,w,.023,'#322b294d');
    }
    rect(x,y+h*.75,w,.052,glass?metal:shop?'#292931':'#b8b4ad');
    if(!glass || shop)shade(x,y+h,w,h*(shop?.49:.27),.56);
    rect(x,y,glass?.03:.10,h,'#1017225c');ctx.restore();
    if(!glass&&!shop&&!raw)ledge(x-.08,y-.085,w+.16,.095,.16,id===5?'#f1ca8c':white);
  }
  function balcony(x,y,w,solid){
    ledge(x,y-.14,w,.17,.89,paint);
    if(solid){
      box(x,y,w,.75,.9,id===300?accent:paint,.76);
      box(x,y+.77,w,.06,.93,white,.76);
    }else{
      const iron=id===5?'#154e42':metal;
      box(x,y+.88,w,.05,.88,iron,.81);
      for(let i=.07;i<w;i+=.185)panel(x+i,y,.032,.88,.84,iron);
      panel(x,y+.24,w,.045,.85,iron);
    }
    for(const u of [x,x+w])quad([u,y,.06],[u,y,.84],[u,y+.86,.84],[u,y+.86,.06],solid?paint:metal);
  }
  function awning(x,y,w,t,striped){
    const n=striped?Math.ceil(w/.28):1;
    const edge=i=>[x+w*i/n,y-.53,1.27];
    for(let i=0;i<n;i++){
      const a=edge(i),b=edge(i+1),c=striped&&i%2?white:t;
      quad(a,b,[b[0],y+.15,.05],[a[0],y+.15,.05],c);
      quad([a[0],a[1]-.28,a[2]],[b[0],b[1]-.28,b[2]],b,a,c);
    }
    shade(x,y,w,2,.56);
  }

  rect(0,0,L,H,paint);
  rect(0,0,L,.55,id===5?'#165445':'#827869');
  const gallery=id===317||id===320, oldTown=id===8;
  // Asymmetrical elevations from the side views, in the same draw as the wall.
  const portrait=(id>=1001&&id<=1014)||id===791||id===502||id===837||id===796||
    [514,541,593,635,646,667,691,717,739,841,
     771,784,785,693,708,567,563,615,521,572,546].includes(id);
  if(portrait){
    const lime='#f9f6ec',aluminium='#d9dad5';
    function panes(a,y,w,h,n,frame=aluminium,top='#bcd0de',base='#677788'){
      rect(a-.075,y-.065,w+.15,h+.13,frame);
      vitrage(a,y,w,h,grad(y,h,top,base));
      const d=w/n;
      for(let j=0;j<n;j++){
        const u=a+d*j;
        rect(u,y,d,h*(.12+.1*rand()+.17*Math.abs(Math.sin(.42*u))),'#38434e50');
        ctx.globalAlpha=rand()*.17;rect(u,y,d,h,'#faeeda');ctx.globalAlpha=1;
        if(j)rect(u-.032,y,.064,h,frame);
      }
      rect(a,y+.76*h,w,.056,frame);
      shade(a,y+h,w,Math.min(.5,h*.31),.42);
    }
    function rail(a,y,w,d){
      for(const h of [.22,.72,.86])panel(a,y+h,w,.048,d,metal);
      const n=Math.ceil(w/1.26);
      for(let i=0;i<=n;i++)panel(a+(w-.048)*i/n,y,.048,.88,d-.01,metal);
    }
    // Project the existing canvas onto a continuous return, optionally with a
    // shallow bow. Internal joints are shared, so the reveal has no dark slits.
    function bayFace(a,y,w,h,d,bulge=0){
      const steps=bulge?(id===646?4:8):1;
      const at=(i,v,z)=>[a+w*i/steps,v,z??d+bulge*Math.sin(Math.PI*i/steps)];
      for(let j=0;j<steps;j++){
        quad(at(j,y),at(j+1,y),at(j+1,y+h),at(j,y+h));
        quad(at(j,y,.04),at(j+1,y,.04),at(j+1,y),at(j,y),'#928879');
        quad(at(j,y+h),at(j+1,y+h),at(j+1,y+h,.04),at(j,y+h,.04),white);
      }
      for(const i of [0,steps])quad(at(i,y,.04),at(i,y),at(i,y+h),at(i,y+h,.04),white);
      shade(a,y,w,d+.63,.46);
    }
    function archivolt(cx,y,r,h,d,t){
      const steps=id===646?8:12;
      const pt=(i,r,z)=>[cx+r*Math.cos(i*Math.PI/steps),y+r*Math.sin(i*Math.PI/steps),z];
      for(let i=0;i<steps;i++){
        quad(pt(i,r,d),pt(i,r+h,d),pt(i+1,r+h,d),pt(i+1,r,d),t);
        quad(pt(i,r,.045),pt(i,r,d),pt(i+1,r,d),pt(i+1,r,.045),'#88725b');
      }
    }
    // Photographed rows. Keep signs and reflections in this wall's canvas.
    if(id===1001){
      // 000656r. Anoual, green tile hoods, two studded timber gates and stalls.
      const green='#47705b',wood='#793826';
      rect(0,0,L,.91,'#484749');
      ledge(0,H-.38,L,.14,.46,green);
      for(const u of [.17,.26,.60,.69]){
        const x=L*u;
        windowAt(x-.69,2.52,1.38,2.76,true,true,false);
        for(let i=-3;i<=3;i++)rect(x+i*.17,2.56,.036,1.88,'#332c29');
        box(x-.92,5.47,1.84,.12,.43,green);
      }
      for(const u of [.42,.87]){
        const x=L*u,r=1.86;
        ctx.save();arch(x-r,.06,2*r,4.14);ctx.clip();
        rect(x-r,.06,2*r,4.14,grad(0,4.14,wood,'#a0583b'));
        for(let j=0;j<20;j++){
          const a=x-r+j*r/10;
          rect(a,.11,j===10?.053:.018,4.08,'#512514');
          for(const y of [.46,1.93,2.34,3.54])rect(a+.07,y,.048,.048,'#282421');
        }
        ctx.restore();
        archivolt(x,4.2-r,r,.16,.28,white);
        for(const v of [x-r-.18,x+r])box(v,.07,.18,4.56,.26,white);
        ledge(x-r-.37,4.56,2*r+.74,.19,.61,white);
        for(let j=0;j<22;j++){
          const v=x-r-.34+j*.198;
          panel(v,4.75,.2,.13+(j>0&&j<21?.11:0),.57,j%2?'#395445':green);
        }
      }
      // Shallow interpretations at the wall. Keep loose carts off the cycle path.
      for(const [u,t] of [[.095,'#3f7ea4'],[.307,'#4d90b5'],[.543,'#855849'],[.762,'#b49554']]){
        const x=L*u;
        rect(x-1,.17,2,.61,'#785133');
        for(let j=0;j<18;j++)for(let q=0;q<3;q++){
          const cx=x-.96+j*.11,cy=.78+q*.087+rand()*.05;
          ctx.beginPath();ctx.arc(cx,H-cy,.066,0,Math.PI*2);
          ctx.fillStyle=['#a04426','#c3812e','#b79949','#87924a'][Math.floor(u*10+j/6)%4];ctx.fill();
        }
        bayFace(x-1,.16,2,1.07,.33);
        box(x-.032,.14,.064,2.56,.37,'#584235');
        const edge=i=>[x-1.24*Math.cos(i*Math.PI/10),2.31,.1+1.12*Math.sin(i*Math.PI/10)];
        for(let i=0;i<10;i++){
          const inner=j=>[x-.13*Math.cos(j*Math.PI/10),2.73,.1+.13*Math.sin(j*Math.PI/10)];
          quad(edge(i),edge(i+1),inner(i+1),inner(i),i%2?t:white);
        }
        shade(x-1.21,2.31,2.42,1.52,.38);
      }
    }
    if(id===1002){
      // 000655r. Pharmacy, twin green shutters, paired crescents and perforated pier.
      const a=L*.23,b=L*.87,w=(b-a)/2;
      rect(0,0,L,.72,'#393636');
      for(const x of [0,a-.29])box(x,.62,.27,H-.85,.26,accent);
      rect(a*.37,.82,a*.26,H-1.33,'#554741');
      for(let y=.89;y<H-.98;y+=.41)for(let j=0;j<3;j++){
        const x=a*.37+j*a*.088;
        ctx.beginPath();ctx.moveTo(x,H-y);ctx.lineTo(x+a*.085,H-y-.41);
        ctx.moveTo(x,H-y-.41);ctx.lineTo(x+a*.085,H-y);ctx.strokeStyle=white;ctx.lineWidth=.043;ctx.stroke();
      }
      for(let i=0;i<2;i++){
        const u=a+i*w,x=u+w/2;
        rect(u+.27,.14,w-.53,ground-.77,'#21493d');
        for(let v=.21;v<ground-.66;v+=.092)rect(u+.27,v,w-.53,.029,'#102d2588');
        ctx.beginPath();ctx.arc(x, H-1.72,.69,0,Math.PI*2);
        ctx.moveTo(x+.61+(i?-.25:.25),H-1.72);ctx.arc(x+(i?-.25:.25),H-1.72,.61,0,Math.PI*2);
        ctx.save();ctx.clip('evenodd');
        ctx.beginPath();ctx.arc(x,H-1.72,.69,0,Math.PI*2);ctx.fillStyle=lime;ctx.fill();ctx.restore();
        panes(u+.84,ground+.61,w-1.68,1.89,3);
        for(let q=.85;q<w-.77;q+=.17)rect(u+q,ground+.6,.058,1.93,'#dedace');
        box(u,.1,.19,ground-.12,.23,white);
      }
      panes(b+.15,.12,L-b-.3,ground-.36,2,metal);
      for(const y of [ground-.6,H-.98]){
        letters('Pharmacie Al’oum',a,y,w,.73,white,accent);
        letters('صيدلية أم',a+w,y,w,.73,white,accent);
        bayFace(a,y,2*w,.74,.36);
      }
    }
    if(id===1003){
      // 1002279r. Stone House, staggered mirror panels in a stone screen.
      const brown='#874e37';
      rect(0,0,L,H,brown);
      panes(.22,.2,L-.42,ground-.38,10,'#4a2d21','#796657','#3f3130');
      for(let f=0;f<2;f++)for(let j=0;j<8;j++){
        const w=L/8,x=j*w,y=ground+.29+f*3.08;
        if((j+f)%2===0){
          panes(x+.09,y,w-.18,3.06,1,'#563947','#bfd3e9','#839cad');
          rect(x+.11,y+.31,w-.22,.42,'#768b9b77');
        }else{
          rect(x+.04,y,w-.08,3.07,j%3?'#c19860':'#985d47');
          for(let k=0;k<75;k++)rect(x+.08+rand()*(w-.24),y+rand()*2.94,.09,.08,'#41290e28');
        }
      }
      for(const j of [1,3,6]){
        const x=j*L/8;
        quad([x-.31,ground,.64],[x+.11,ground,.64],[x+.93,H-.23,.64],[x+.49,H-.23,.64],brown);
        quad([x+.11,ground,.64],[x+.11,ground,.05],[x+.93,H-.23,.05],[x+.93,H-.23,.64],'#633626');
      }
      ledge(0,ground-.47,L,.72,.91,brown);
      panel(0,ground-.18,L,.11,.93,'#4f2e25');
      box(.09,H-.89,L-.18,.12,.46,'#593e37');
      letters('S T O N E   H O U S E',L*.23,H-1.19,L*.54,.91,'#704233',lime);
      panel(L*.23,H-1.19,L*.54,.91,.7);
    }
    if(id===1004||id===1005){
      // 2001091r and 2001090r. Adjacent Résidence du Palais fronts.
      const cafe=id===1004,split=L*(cafe?.51:.43),dark='#4f3d37';
      for(const [x,w] of [[.15,split-.27],[split+.12,L-split-.26]])
        panes(x,.13,w,ground-.94,Math.round(w/1.26),metal,'#878181','#392d29');
      ledge(0,ground-.12,L,.23,.69,paint);
      // The ground floor is deeper and darker than the offices. Project
      // the back wall, counter, display screens and lights onto the canvas
      // beneath the real reflection. Leave a narrow gap around each frame.
      function fitOut(a,w,n,shop){
        const d=w/n,high=ground-1.04;
        for(let j=0;j<n;j++){
          const x=a+d*j+.045,W=d-.09;
          vitrage(x,.16,W,high,grad(.16,high,'#191919',shop?'#382924':'#73675a'));
          rect(x+.045,high-.17,W-.09,.05,shop?'#eeddb7':'#dfe5e6');
          rect(x+.035,.18,.064,high-.47,'#140f0b');
          if(shop){
            const low=.62+.2*(j%3);
            rect(x+.04,low,W-.08,1.52,'#170f11');
            rect(x+.1,low+.09,W-.2,.59,j%2?'#845a41':'#6d6d79');
            rect(x+.13,low+.72,W-.26,.05,'#e7d5b9');
            for(let k=0;k<4;k++){
              const u=x+.09+(W-.16)*k/4;
              rect(u,low+.85,W*.15,.22+(k+j)%3*.096,
                ['#ddd9cd','#8c4537','#355267','#b27846'][(k+j)%4]);
              rect(u,low+.8,W*.13,.044,'#f8f2d9');
            }
            rect(x+.05,.18,W-.1,.28,'#87432e');
          }else{
            rect(x+.12,.2,W-.24,high*.72,grad(.2,high*.72,'#716255','#403e39'));
            rect(x+.14,1.1,W-.28,.13,'#c1afa3');
            rect(x+.28,.24,W*.32,.7,'#52514d');
            if(j%3===0)rect(x+.2,1.47,W*.54,.47,'#d7cdb5');
          }
          rect(x+.035,.095,W-.07,.072,'#92877a');
        }
      }
      fitOut(.15,split-.27,Math.round((split-.27)/1.26),true);
      fitOut(split+.12,L-split-.26,Math.round((L-split-.26)/1.26),false);
      if(cafe){
        rect(0,.14,L*.34,ground-.22,'#893832');
        panes(L*.073,.16,L*.24,ground-1.14,4,metal);
        fitOut(L*.073,L*.24,4,true);
        const mid=L*.193;
        rect(mid-.75,.16,1.5,ground-.94,'#e9dfd4');
        for(const x of [mid-.67,mid+.06]){
          vitrage(x,.23,.61,ground-1.25,'#4e3734');
          rect(x+.27,.94,.045,.58,'#dedacc');
        }
        letters('KFC',L*.064,ground-.94,L*.26,.74,dark,lime);
        for(let k=0;k<4;k++)rect(L*.036+k*.13,.16,.065,ground-.26,k%2?'#f4e4d7':'#992f2b');
        bayFace(L*.064,ground-.94,L*.26,.74,.36);
        windowAt(L*.54,.09,L*.22,ground-.37,true,true,false);
        archivolt(L*.65,ground-.28-(ground-.37)*.45,(ground-.37)*.45,.15,.38,accent);
        for(let f=0;f<floors;f++){
          const y=ground+3.2*f;
          for(let j=0;j<2;j++){
            const x=j*bay;
            panes(x+.21,y+.27,bay-.41,2.63,3,aluminium,'#828795','#4a3839');
            rect(x+.08,y,bay-.16,.44,accent);
            bayFace(x+.08,y,bay-.16,.44,.17,.67);
            rail(x+.21,y+.29,bay-.42,.84);
          }
          for(const j of [2,3,4]){
            const x=j*bay+.49;
            panes(x,y+.69,bay-.98,1.66,3);
            if(j===3&&f%2===0){
              box(x-.62,y+.72,.77,.54,.39,'#bdb1a4');
              panel(x-.55,y+.78,.38,.38,.4,metal);
            }
          }
        }
        bayFace(bay*2+.02,ground,3*bay-.05,H-ground-.18,.31);
      }else{
        for(let j=0;j<2;j++){
          const x=split+j*L*.184;
          rect(x,.08,.23,ground-.19,'#d7c4aa');
          rect(x,ground-1.36,L*.181,.23,'#d7c4aa');
          rect(x,ground-1.09,L*.181,.078,'#864236');
        }
        letters('RadioShack',.08,ground-.93,split-.15,.72,'#352f31',lime);
        letters('Wafa Immobilier',split,ground-.95,L*.36,.76,white,'#763b36');
        for(let f=0;f<floors;f++){
          const y=ground+3.2*f;
          panes(.3,y+.94,L*.74,1.76,9,'#817170','#507ece','#354f91');
          panes(L*.856,y+.99,L*.092,1.53,2,'#907d77','#638acd','#3d5a89');
          ledge(.08,y+.12,L*.77,.65,.59,'#95796e');
        }
        box(L*.759,ground,L*.054,H-ground-.2,.63,'#c2af9c');
        for(let j=0;j<3;j++){
          const x=L*(.81+.061*j);
          quad([x,.07,.12],[x+L*.061,.07,.12],[x+L*.061,ground+.36+(j%2)*.7,.12],
            [x,ground+.36+((j+1)%2)*.7,.12],'#69423f');
        }
      }
    }
    if(id===1006){
      // 3004319l. Broad curved red return, white parapet, three tall glass fins.
      rect(0,0,L,H,accent);
      panes(L*.24,.19,L*.735,ground-.29,14,'#5d4945','#656269','#332d2f');
      for(const q of [.25,.42,.49,.93])box(q*L,.05,.22,ground-.07,.21,aluminium);
      rect(L*.30,ground+.61,L*.7,H-ground-1.6,lime);
      panes(L*.34,ground+2.32,L*.64,1.19,10,accent,'#748ca8','#485977');
      for(let j=0;j<3;j++){
        const x=L*(.315+j*.063);
        panes(x,ground+.3,L*.052,4.75,1,metal,'#b5d3e2','#66758e');
      }
      rect(.07,H-1.36,L-.14,1.17,lime);
      bayFace(.07,ground,L-.14,H-ground-.18,.23,.82);
      ledge(.05,ground-.14,L-.1,.18,1.09,'#852f36');
    }
    if(id===1007){
      // 1002304r. Deep vehicle doors under a continuous red garage fascia.
      const red='#aa1233';
      rect(0,0,L,ground,red);
      for(let j=0;j<3;j++){
        const w=L/3,u=j*w;
        rect(u+.34,.09,w-.68,ground-1.17,grad(.09,ground-1.17,'#17171c','#535456'));
        for(let q=0;q<4;q++)rect(u+.47+q*.48,ground-1.35,.27,.044,'#b29d7c');
        box(u,.07,.29,ground-.1,.27,red);
      }
      letters('MIAMI AUTO',.07,ground-1.03,L*.48,.86,red,lime);
      letters('ميامي أوطو',L*.485,ground-1.03,L*.49,.86,red,lime);
      bayFace(.07,ground-1.07,L-.14,.99,.38);
      for(let f=0;f<floors;f++){
        const y=ground+3.2*f;
        panes(.13,y+.85,L-.26,1.2,13,'#af846e','#807171','#574343');
        rect(.2,y+2.14,L-.44,.78,'#efd5c6');
        ledge(.1,y+.69,L-.2,.17,.36,'#e1c4b1');
      }
      for(const u of [.035,.34,.69,.955]){
        box(u*L,ground,.41,H-ground-.2,.49,'#996356');
        panel(u*L,ground,.105,H-ground-.2,.51,'#c18272');
      }
    }
    if(id===1008||id===1009){
      // 1003110l and 1002192l. White overlapping galleries on the Corniche,
      // and the continuous curved stack at the corner of Ben Kaddour.
      const seaside=id===1008,plinth=seaside?'#78797a':'#704e38';
      rect(0,0,L,ground,plinth);
      for(let j=0;j<bays;j++){
        const x=j*bay;
        panes(x+.28,.17,bay-.51,ground-1.19,4,metal,'#716960','#342d2a');
        if(!seaside)for(let q=.39;q<bay-.25;q+=.23)rect(x+q,.22,.031,ground-1.28,'#17181b');
        box(x,.09,.22,ground-.09,.21,seaside?plinth:'#9c7758');
      }
      if(seaside){
        letters('PIAGGIO',L*.515,ground-.94,bay*1.63,.8,white,'#39729a');
        bayFace(L*.515,ground-.94,bay*1.63,.8,.29);
      }else{
        panes(L*.391,.08,L*.22,ground-.1,5,aluminium,'#837f7b','#42322b');
        ledge(L*.375,ground-.44,L*.25,.26,1.07,white);
      }
      ledge(0,ground-.12,L,.23,.51,lime);
      for(let f=0;f<floors;f++){
        const y=ground+f*3.2;
        if(seaside){
          for(let j=0;j<2;j++){
            const x=j*L*.5;
            panes(x+.21,y+.79,L*.37,1.55,7,'#cfc9bd');
            rect(x+L*.375,y,L*.092,3.2,'#b4b1ae');
            panes(x+.392*L,y+.69,L*.056,1.94,2);
            box(x+.378*L,y+.22,L*.087,.86,.54,'#8e898b');
            for(let q=0;q<4;q++)rect(x+L*.324,y+.95+q*.27,L*.047,.095,'#767b7c');
            ledge(x+.05,y+.33,L*.37,.39,.45,lime);
          }
        }else{
          for(let j=0;j<bays;j++){
            const u=j*bay;
            panes(u+.72,y+.81,bay-1.44,1.62,3);
            if(j===0||j===bays-1)for(let n=0;n<3;n++)rect(u,y+.17*n+.09,bay,.05,'#95796e');
          }
          rect(L*.34,y+.09,L*.32,.94,lime);
          bayFace(L*.34,y+.09,L*.32,.94,.18,.94);
          shade(L*.34,y+3.1,L*.32,1.19,.47);
        }
      }
      if(!seaside)for(const x of [.32,.66])box(L*x,ground,.33,H-ground-.17,.41,white);
    }
    if(id===1010||id===1013||id===1014){
      // 000541r, 2001069r and 1003076r. The bookshop, narrow corner
      // storefront and high block behind contrasting painted shutters.
      const library=id===1010,corner=id===1013,brown='#534239';
      const colors=library?['#6e786f','#174883']:corner?['#393231','#925736']:['#33729a','#9f3847'];
      for(let j=0;j<bays;j++){
        const u=j*bay;
        if(library||shopBays[j]==='p'){
          panes(u+.14,.12,bay-.29,ground-.93,4,metal,'#87796c','#393430');
          if(library&&j>=2){
            for(let k=0;k<4;k++){
              const y=.32+k*.56;
              rect(u+.17,y,bay-.32,.052,'#161b25');
              for(let n=0;n<20;n++)rect(u+.19+n*.214,y+.07,.18,.21+rand()*.23,
                ['#73707a','#b46d54','#cbaa82','#b6c8c0','#a13f4b'][Math.floor(rand()*5)]);
            }
          }
        }else{
          const fill=corner?brown:colors[j<2?0:1];
          rect(u+.1,.12,bay-.2,ground-.84,grad(.12,ground-.84,'#413733',fill));
          for(let y=.12;y<ground-.76;y+=.085)rect(u+.1,y,bay-.2,.022,'#e2d4d340');
        }
        box(u,.07,.18,ground-.07,.24,corner?brown:paint);
      }
      if(library){
        letters('JUNIORS',L*.54,ground-.84,L*.22,.78,colors[1],lime);
        letters('LIBRAIRIE  PAPETERIE',L*.76,ground-.84,L*.24,.78,colors[1],lime);
        bayFace(L*.54,ground-.84,L*.46,.79,.34);
        rail(L*.56,ground+.14,L*.4,.47);
      }else if(corner){
        rect(L*.65,ground-.88,L*.25,.71,'#cf802e');
        bayFace(.08,ground-.93,L-.16,.86,.48);
        panel(0,ground-.035,L,.13,1.13,'#413129');
        for(let j=0;j<5;j++)rect(j*bay+.16,.17,.08,ground-1.13,'#1f1b18');
      }else{
        letters('ISFOMA',.13,ground-.86,bay*2-.25,.71,lime,'#31567b');
      }
      ledge(0,ground-.11,L,.23,corner?1.12:.45,white);
      for(let f=0;f<floors;f++){
        const y=ground+3.2*f;
        for(let j=0;j<bays;j++){
          const u=j*bay,open=id===1014&&(j===1||j===4);
          if(open)rect(u+.13,y+.08,bay-.27,2.95,'#67584e');
          const w=bay*(open?.78:corner&&j===2?.86:.54),x=u+(bay-w)/2;
          panes(x,y+.83,w,1.53,2,white);
          if(corner||open){
            if(j===2||open)rail(x,y+.41,w,.29);
          }else{
            const drop=rand()<.36?1.53:.23+.54*rand();
            rect(x,y+2.36-drop,w,drop,library?'#b9ad9e':'#ac9b8a');
            for(let h=.08;h<drop;h+=.1)rect(x,y+2.36-h,w,.021,'#6f6a6255');
            if(library)for(let k=.05;k<w;k+=.14)rect(x+k,y+.79,.03,.43,metal);
          }
          if(open)ledge(u+.08,y+.14,bay-.16,.19,.53,white);
        }
        if(corner)bayFace(L*.12,y,L*.76,3.13,.46);
      }
      // Sign sits in front of the projecting sill, below the upper bay.
      if(corner)letters('SOLDESIGN',L*.18,ground-1.11,L*.43,.89,'#243951','#d5edff');
      if(!library&&!corner)for(let j=1;j<bays;j+=2)box(j*bay,ground,.31,H-ground-.24,.38,'#dcd0bf');
    }
    if(id===1011){
      // 000094l. A narrow salmon bay between two different cornice lines.
      const a=L*.32,b=L*.57;
      for(const [x,w,t]of [[0,a,'#e5af9b'],[a,b-a,'#b46159'],[b,L-b,'#c9b9a2']]){
        rect(x,0,w,H,t);
        panes(x+.22,.15,w-.49,ground-.83,4,metal,'#8b7e72','#392f2a');
        ledge(x,ground-.23,w,.17,.44,'#e0c3ab');
        for(let f=0;f<floors;f++){
          const y=ground+f*3.2;
          if(x===a)panes(x+.87,y+.75,w-1.74,1.51,3,'#894b45','#907671','#624b46');
          else{
            panes(x+.4,y+.67,w*.39,1.75,3);
            panes(x+w*.54,y+.67,w*.39,1.75,3);
          }
          if(x!==0)ledge(x+.09,y+.46,w-.18,.17,.39,x===a?'#873832':'#afa18f');
        }
      }
      bayFace(a+.04,ground,b-a-.08,H-ground-.19,.18,.64);
      box(L-.15,.05,.15,ground-.09,.21,'#8a705e');
    }
    if(id===1012){
      // 1002748l. A small bow and shallow arcade with a fanlight.
      const stone='#e3d8c6';
      panes(.16,.18,L-.32,ground-.73,17,metal,'#6e6862','#342920');
      for(let i=0;i<5;i++)box(.04+i*(L-.32)/4,.1,.25,ground-.1,.19,stone);
      awning(.22,ground-.65,L*.27,'#ac786b',false);
      // Twin dark fanlights, a wood screen and the gold-lettered arch.
      for(let j=0;j<5;j++){
        const u=.28+j*(L-.62)/5,w=(L-.62)/5-.18;
        if(j===4){
          rect(u,.18,w,2.4,'#685049');
          for(let a=.17;a<w;a+=.105)rect(u+a,.23,.042,2.29,'#462d26');
        }else{
          vitrage(u,.19,w,ground-.87,grad(.19,ground-.87,'#191716','#372620'));
          for(let k=0;k<3;k++){
            const x=u+.14+w*k/3;
            rect(x,.19,.057,ground-.94,stone);
            rect(x+.07,ground-1.34,w*.23,.053,'#e5c597');
            if(j===2||j===3){
              const stem=x+.32;
              rect(stem,.26,.067,1.19,'#9b7952');
              rect(stem-.2,.17,.46,.39,'#9a6954');
              for(let a=0;a<8;a++){
                ctx.fillStyle=a%2?'#43613a':'#73864e';
                ctx.beginPath();ctx.ellipse(stem+.18*Math.cos(a),H-1.24-.32*Math.sin(a),.145,.27,.68*a,0,Math.PI*2);ctx.fill();
              }
            }else rect(x+.09,.38,w*.22,.77,'#8e7757');
          }
        }
      }
      const c=L*.65,r=2.62;
      for(let j=0;j<16;j++){
        const strip=(j,h)=>[c-r*Math.cos(j*Math.PI/16),ground-.87+.68*Math.sin(j*Math.PI/16)+h,.37];
        quad(strip(j,0),strip(j+1,0),strip(j+1,.32),strip(j,.32),'#bd8647');
      }
      for(let f=0;f<floors;f++){
        const y=ground+3.2*f;
        for(let j=0;j<4;j++){
          const u=j*bay;
          if(j===3)for(let q=0;q<2;q++)windowAt(u+.42+q*bay*.44,y+.54,bay*.36,2.08,true,true,false);
          else panes(u+1.12,y+.53,bay-2.24,2.04,2);
          rail(u+.83,y+.34,bay-1.66,.25);
        }
        ledge(bay+.42,y+.16,bay-.84,.18,.57,white);
        for(const x of [bay+.42,2*bay-.76])box(x,y+.3,.31,2.96,.29,stone);
      }
      ledge(0,ground+.05,L,.19,.46,white);
    }
    if(id===771){
      // 1003049r. Tiznit, Académie des arts traditionnels. The tall central
      // entrance and its pointed arcades are part of the existing OSM footprint.
      // A low zellige planter around the fan palm. Use a strip in the
      // unused canvas margin and keep the solid-colour texel at its centre.
      ctx.save();
      ctx.resetTransform();
      ctx.fillStyle='#bd8761';ctx.fillRect(0,0,320,16);
      for(let j=0;j<20;j++){
        ctx.save();ctx.translate(j*16+8,8);ctx.rotate(Math.PI/4);
        for(const [w,t] of [[11,'#ebdfbd'],[8,j%2?'#355c74':'#436b62'],[5,'#f8eaca'],[2,'#ac6545']]){
          ctx.fillStyle=t;ctx.fillRect(-w/2,-w/2,w,w);
        }
        ctx.restore();
      }
      ctx.restore();
      const p=(i,h,t=0)=>{const [u,v]=bed[i];return [u+(5-u)*t,h,v+(4-v)*t]};
      quad(p(3,.39,.09),p(2,.39,.09),p(1,.39,.09),p(0,.39,.09),'#7b8942');
      for(let j=0;j<4;j++){
        const n=(j+1)%4,a=p(j,0),b=p(n,0);
        const w=Math.min(19,Math.round(Math.hypot(b[0]-a[0],b[2]-a[2])/.32))*16;
        quad(a,b,p(n,.09),p(j,.09),'#97694f');
        const k=uv.length;
        quad(p(j,.09),p(n,.09),p(n,.43),p(j,.43));
        for(let l=0;l<4;l++){
          uv[k+l*2]=((l===0||l===3)?1:w-1)/sw;
          uv[k+l*2+1]=1-(l<2?15:1)/sh;
        }
        quad(p(j,.43),p(n,.43),p(n,.51),p(j,.51),'#cdab89');
        quad(p(j,.51),p(j,.51,.09),p(n,.51,.09),p(n,.51),'#ead4ad');
        quad(p(j,.51,.09),p(j,.38,.09),p(n,.38,.09),p(n,.51,.09),'#886242');
      }
      const stone='#dbbf91',inkBlue='#253e50',cream='#fff0d6';
      function lancet(x,y,r,h,door){
        const spring=y+h-r*1.22;
        const arc=(a,z)=>[x+r*a,spring+r*1.22*Math.sqrt(Math.max(0,1-Math.pow(Math.abs(a),1.4))),z];
        ctx.save();ctx.beginPath();ctx.moveTo(x-r,H-y);
        for(let i=0;i<=16;i++){const [u,v]=arc(i/8-1);ctx.lineTo(u,H-v)}
        ctx.lineTo(x+r,H-y);ctx.closePath();ctx.clip();
        panes(x-r,y,r*2,h,2,stone,'#837d76','#322d2a');
        rect(x-.037,y,.074,h,cream);
        ctx.beginPath();ctx.arc(x,H-spring+.5,r*.84,Math.PI,2*Math.PI);
        ctx.strokeStyle=cream;ctx.lineWidth=.065;ctx.stroke();
        if(door)rect(x-r,y,r*2,2.1,'#362e28a8');
        ctx.restore();
        for(let j=0;j<12;j++){
          const a=j/6-1,b=a+1/6;
          const trim=t=>{const [u,v]=arc(t);return [u+t*.16,v+.16*(1-Math.abs(t)),.3]};
          quad(arc(a,.3),arc(b,.3),trim(b),trim(a),stone);
          quad(arc(a,.045),arc(b,.045),arc(b,.3),arc(a,.3),'#886d57');
        }
        for(const u of [x-r-.16,x+r])box(u,y,.16,spring-y,.29,stone);
      }
      rect(0,0,L,H,cream);
      for(const y of [.34,3.56]){
        rect(0,y,L,.34,'#c4a878');
        for(let u=.16;u<L;u+=.18){
          ctx.beginPath();ctx.moveTo(u,H-y);ctx.lineTo(u+.09,H-y-.16);
          ctx.lineTo(u,H-y-.32);ctx.lineTo(u-.09,H-y-.16);ctx.closePath();
          ctx.fillStyle=rand()<.42?'#617460':'#475e73';ctx.fill();
        }
      }
      const c=L*.51;
      for(const x of [L*.225,c,L*.796])lancet(x,.12,x===c?1.54:1.75,5.86,x===c);
      for(const s of [-1,1]){
        const x=c+s*2.35;
        box(x-.17,.13,.34,5.28,.34,'#e1ccac');
        for(let y=.45;y<5.43;y+=.31)panel(x-.087,y,.174,.18,.35,cream);
      }
      archivolt(c,5.39,2.19,.31,.36,stone);
      lancet(c,H-3.03,.86,2.68,false);
      box(c-1.11,H-3.29,2.22,.25,.71,stone);
      box(c-.115,6.37,.23,H-9.62,.35,stone);
      const w=c-2.92;
      for(const [text,u,y,h] of [
        ['FONDATION DE LA MOSQUÉE',.22,H-2.16,.47],['HASSAN II DE CASABLANCA',.22,H-2.64,.47],
        ['ACADÉMIE DES',.22,H-3.29,.55],['ARTS TRADITIONNELS',.22,H-3.86,.55],
        ['مؤسسة مسجد الحسن الثاني',c+2.55,H-2.46,.75],['أكاديمية الفنون التقليدية',c+2.55,H-3.56,.84]
      ])letters(text,u,y,w,h,cream,inkBlue);
    }
    if(id===784){
      // 1000583r. A broad shop sign under tall apartment lights with black guards.
      const trim='#51332e';
      rect(0,.1,L,ground,'#463635');
      for(let j=0;j<4;j++){
        const w=L/4,u=j*w;
        panes(u+.14,.12,w-.32,ground-1.27,3,metal,'#867968','#302827');
        for(let y=.51;y<ground-1.48;y+=.53){
          rect(u+.27,y,w-.52,.044,'#c6ad90');
          for(let i=0;i<5;i++)rect(u+.35+i*.56,y+.07,.29,.12+rand()*.21,rand()<.5?'#b9ad99':'#8c7770');
        }
        box(u,.08,.23,ground-.08,.21,trim);
      }
      letters('CARREFOUR DE LA VAISSELLE',.1,ground-1.04,L-.2,.99,trim,'#e2cbba');
      bayFace(.1,ground-1.04,L-.2,.99,.31);
      for(let f=0;f<floors;f++){
        const y=ground+3.2*f;
        for(let j=0;j<bays;j++){
          const u=j*bay;
          panes(u+.4,y+.52,bay-.8,2.16,2,metal,'#9b9088','#3d3635');
          rail(u+.26,y+.39,bay-.52,.4);
        }
        bayFace(bay,y,L-bay*2,3.12,.33);
      }
      ledge(0,ground+.04,L,.17,.62,paint);
    }
    if(id===785){
      // 1000593r. A low row of fabric shops with alternating scalloped awnings.
      rect(0,0,L,H,'#ccbaa6');
      const w=L/4;
      for(let j=0;j<4;j++){
        const u=j*w,t=['#935d48','#6e9782','#147caf','#a35149'][j];
        rect(u,.05,w,H-.42,j===0?'#874433':'#b7a792');
        rect(u+.11,.12,w-.22,ground-1.01,'#302c2c');
        // Bolts of cloth inside the arcade, hanging garments, stacked
        // boxes and a low counter. Keep the entrance open between racks.
        const cloth=['#6c2b2c','#dae2da','#252535','#a68457','#227576','#c45e44','#384d69'];
        rect(u+.11,.12,w-.22,ground-1.01,grad(.12,ground-1.01,'#10100f','#413132'));
        rect(u+.2,2.52,w-.4,.045,'#b3a995');
        for(let k=0;k<13;k++){
          const a=u+.26+k*(w-.55)/13,t=cloth[(k*k+j*3+k)%7];
          const bottom=.83+rand()*.63;
          rect(a,bottom,.19,2.47-bottom,t);
          rect(a+.06,bottom,.04,2.47-bottom,'#21162464');
          rect(a+.02,2.39,.17,.13,'#fff6df35');
          if(k%3===0)rect(a,bottom+.11,.18,.052,'#eadada');
        }
        for(const side of [.19,w-1.17]){
          for(let k=0;k<2;k++){
            const a=u+side+k*.47;
            rect(a,.11,.44,.47,'#977051');
            rect(a+.18,.11,.06,.47,'#d7ad81');
            for(let f=0;f<3+((k+j)%3);f++){
              rect(a-.03,.58+f*.115,.47,.108,cloth[(k+f*2+j)%7]);
              rect(a,.62+f*.115,.38,.032,'#fdf0dc66');
            }
          }
        }
        shade(u+.09,2.54,w-.18,.58,.68);
        box(u,.12,.15,ground-.1,.22,'#946d56');
        awning(u+.04,ground-.82,w-.08,t,j===1||j===3);
        for(let k=0;k<7;k++){
          const x=u+.1+k*(w-.2)/7;
          panel(x,ground-.33,.22,.21,.37,j?white:'#c89479');
          const y=ground-.33;
          quad([x,y,.04],[x+.22,y,.04],[x+.22,y,.37],[x,y,.37],'#7a6252');
          panel(x+.06,ground-.31,.10,.08,.38,'#805f50');
        }
      }
      ledge(0,ground-.04,L,.42,.56,white);
      box(0,ground+.38,L,.12,.62,'#98897c');
    }
    if(id===693){
      // 2000965r. Brick arches on Oued Oum Rabii, pierced parapet and white end bay.
      const a=L*.706,w=a/2;
      rect(0,0,a,ground+1.23,'#cf966c');
      for(let y=.12;y<ground+1.14;y+=.18){
        rect(0,y,a,.022,'#f3d9b866');
        for(let u=(Math.round(y/.18)%2)*.21;u<a;u+=.42)rect(u,y,.018,.18,'#7049364f');
      }
      for(let j=0;j<2;j++){
        const c=w*(j+.5),r=w*.44;
        windowAt(c-r,.13,r*2,ground-.04,true,true,false);
        archivolt(c,ground+.09-r,r,.15,.28,accent);
        for(let u=c-r;u<c+r;u+=.58)rect(u,ground+.51,.29,.4,'#42362e');
        box(w*j,.06,.24,ground-.07,.24,accent);
      }
      panes(a+.17,.11,L-a-.32,ground-.34,4,metal,'#867971','#231e21');
      box(a,.09,.31,ground+.43,.29,white);
      bayFace(a+.04,ground-.65,L-a-.04,1.08,.44,.52);
      ledge(0,ground+1.18,a,.11,.34,paint);
      for(let f=0;f<floors;f++){
        const y=ground+3.2*f;
        for(let j=0;j<6;j++){
          const x=.53+j*L*.108;
          panes(x,y+1.37,L*.077,1.17,2,white,'#8e8782','#5e524c');
          if((j+2*f)%7===0)rect(x,y+1.39,L*.077,1.13,'#c7b2a1');
        }
        panes(a+.7,y+.98,L-a-1.42,1.75,2);
        if(f%2){
          rect(a+.68,y+.41,L-a-1.38,.67,white);
          bayFace(a+.68,y+.41,L-a-1.38,.67,.14,.62);
        }
      }
    }
    if(id===708||id===546||id===563){
      // 2000693l, 2000966l and 2000655l. Long residential fronts with
      // distinct stair cores, frames, shutter colours and shop treatments.
      const administrative=id===563,shops=id===546;
      const frame=administrative?'#784d40':shops?'#9c6054':'#e4d8c6';
      rect(0,0,L,H,paint);
      rect(0,0,L,ground,administrative?'#b66049':shops?'#77524d':'#e7e2d9');
      for(let j=0;j<bays;j++){
        const u=j*bay,edge=j===0||j===bays-1,stairs=administrative&&(j===2||j===5);
        if(shops){
          panes(u+.14,.12,bay-.27,ground-1.01,4,metal,'#767a7d','#37312d');
          if(j<4){
            // Dark clearance around the entrance, display niches and warm
            // ceiling strips beneath the awning visible on the service side.
            const h=ground-1.32;
            for(let k=0;k<4;k++){
              const a=u+.17+k*(bay-.27)*.25,w=(bay-.27)*.25-.07;
              rect(a,.16,w,h,'#171212a3');
              rect(a+.06,h-.13,w-.13,.067,'#ffecbe');
              if(k===1||k===2){
                rect(a+(k===1?w-.11:.07),1,.041,.59,'#cbaf88');
                continue;
              }
              for(const y of [.68,1.18,1.68]){
                rect(a,y,w,.058,'#ccb090');
                for(let l=0;l<4;l++)rect(a+.035+l*w*.24,y+.06,.13,.1+rand()*.21,
                  ['#c5bda2','#825247','#696673','#dec795'][(k+j+l)%4]);
              }
            }
            awning(u+.05,ground-.67,bay-.1,'#433937',false);
          }else{
            rect(u+.1,.13,bay-.22,ground-1.02,'#405382');
            for(let y=.22;y<ground-.91;y+=.105)rect(u+.11,y,bay-.24,.034,'#2c395a');
          }
          box(u,.06,.17,ground-.06,.24,white);
        }else{
          panes(u+.67,.71,bay-1.38,1.69,3,frame,'#9b9391','#716964');
          if(j===3)panes(u+.51,.09,bay-1.02,ground-.43,3,metal);
        }
        if(stairs){
          panes(u+1.26,ground,bay-2.52,H-ground-.36,3,'#49302d','#635459','#3c3332');
          for(let y=ground+.47;y<H-.44;y+=1.46)rect(u+1.26,y,bay-2.52,.053,'#362628');
          continue;
        }
        if(id===708&&edge)rect(u,ground,bay,H-ground,accent);
        if(shops){
          box(u,ground,.33,H-ground-.27,.42,j%2?'#a46757':'#efc5a5');
          if(j===1||j===2)box(u+.4,ground,.12,H-ground-.28,.29,'#844437');
        }
        for(let f=0;f<floors;f++){
          const y=ground+3.2*f;
          const deck=id===708&&(j===1||j===5)||shops&&j===4;
          const x=u+bay*(deck?.11:.22),w=bay*(deck?.78:.56);
          if(deck)rect(u+.11,y,bay-.22,3.01,'#a38873');
          if(id===708&&j===3)rect(u,y+.8,bay,1.46,accent);
          else{
            panes(x,y+.76,w,deck?1.95:1.55,2,shops?frame:white);
            if(rand()<.38)rect(x,y+1.58,w,.73,administrative?'#9a735c':'#d7c6b3');
          }
          if(deck){
            ledge(u+.06,y+.1,bay-.12,.17,.89,'#d7b89d');
            rail(u+.11,y+.21,bay-.22,.84);
          }
          if(shops&&f===1&&j%2){
            box(x+w-.58,y+.36,.71,.46,.39,'#c2bbac');
            for(let k=0;k<6;k++)panel(x+w-.52,y+.43+k*.055,.43,.031,.41,metal);
          }
        }
        if(administrative&&!edge)bayFace(u+.04,ground,bay-.08,H-ground-.26,.63);
        if(id===708&&j===3)bayFace(u,ground,bay,H-ground-.27,.31);
      }
      ledge(0,ground-.09,L,.18,shops?.67:.35,white);
    }
    if(id===567||id===615||id===572||id===521){
      // 2000763l, 001499r, 3004423l and 3004411r. Model the changes of
      // proprietor and the colour breaks across the observed street wall.
      const bakery=id===567,weathered=id===615,low=id===572,twin=id===521;
      const plaster=bakery?['#faf6ee','#ddd2c1','#eadcbf']:
        weathered?['#ca8b7b','#d7c6b6','#c7b7a3']:low?['#cfb37f','#ba745d','#e2c99e']:[paint,paint,paint];
      for(let j=0;j<bays;j++){
        const u=j*bay,segment=j<(bays*.39)?0:j<(bays*.75)?1:2;
        const tint=plaster[segment],roller=twin||shopBays[j]==='s';
        rect(u,0,bay,H,tint);
        if(roller){
          const color=twin?'#908677':bakery?'#89463b':low?'#886146':'#673f38';
          rect(u+.12,.09,bay-.24,ground-.44,color);
          for(let h=.11;h<ground-.36;h+=.095)rect(u+.12,h,bay-.24,.024,'#28191165');
        }else{
          panes(u+.18,.1,bay-.36,ground-.98,4,metal,'#796960','#423633');
          if(shopBays[j]==='a'||weathered){
            awning(u+.06,ground-.96,bay-.12,weathered?'#54454b':'#aa5747',false);
          }
        }
        box(u,.05,.18,ground-.06,.23,weathered?'#826659':tint);
        for(let f=0;f<floors;f++){
          const y=ground+3.2*f,open=twin||bakery&&j===1;
          const x=u+bay*(open?.11:.22),w=bay*(open?.78:.56);
          if(open)rect(u+.08,y+.12,bay-.17,2.92,'#8a7564');
          panes(x,y+.72,w,open?1.84:1.61,2,weathered?'#73524c':white,'#aea8a2','#65514d');
          if(!open){
            const drop=rand()<.52?.97:.32;
            rect(x,y+2.34-drop,w,drop,'#9a8775');
            if(bakery)for(let q=.06;q<w;q+=.18)rect(x+q,y+.71,.038,.74,'#4e4143');
          }
          if(weathered){
            ledge(u+.02,y+.27,bay-.04,.2,.37,tint);
            shade(u,y+2.93,bay,.48);
            for(let k=0;k<16;k++)rect(u+.1+rand()*(bay-.3),y+2.23,.035+rand()*.074,rand()*.75,'#79412b26');
          }
          if(twin){
            const left=j<2;
            if(j===0||j===2)box(u+.04,y+.17,bay*2-.08,1.12,.84,tint);
            if(j===1)box(u+.08,y,bay-.13,3.19,.87,lime);
            if(!left)shade(u,y+3.18,bay,1.08,.52);
          }else if(open){
            ledge(u,y+.02,bay,.21,.76,white);
            rail(u+.11,y+.19,bay-.22,.73);
          }
        }
      }
      ledge(0,ground-.11,L,.23,.47,paint);
      if(bakery){
        const x=bay*2,w=bay*2;
        letters('PÂTISSERIE HASSANI',x,ground-.93,w*.53,.78,'#423238',white);
        letters('حلويات الحسني',x+w*.53,ground-.93,w*.47,.78,'#423238',white);
        panel(x,ground-.93,w,.78,.26);
        for(let j=0;j<6;j++)rect(L-bay+.24+j*.69,.09,.61,ground-.4,j%2?'#9f303c':'#dfaa32');
      }
      if(low){
        ledge(0,H-.67,L,.32,.54,'#dec8a1');
        for(let i=0;i<5;i++)box(L*.18+i*L*.12,ground+.18,.19,H-ground-.8,.36,'#b47658');
      }
    }
    if(id===514){
      // 1001529r. Limestone panel joints, narrow slit windows and tall shop piers.
      const base=ground+1.08,step=(H-base)/floors;
      rect(0,0,L,H,'#dcd5cd');
      for(let x=0;x<L;x+=1.55)rect(x,base,.022,H-base,'#746a635e');
      for(let f=0;f<floors;f++){
        const y=base+f*step;
        for(let j=0;j<4;j++)rect(0,y+j*step/4,L,.028,'#978f87');
        panes(.18*L,y+1.14,.76*L,1.08,11,metal,'#b8c6df','#90a0b6');
        rect(.18*L,y+2.17,.76*L,.11,ink);
        if(f%2===0)rect(.82*L,y+1.45,L*.08,.14,'#413e46');
        bayFace(0,y,L,step-.04,.57);
      }
      for(let j=0;j<5;j++){
        const x=L*j/5,w=L/5;
        panes(x+.14,.12,w-.28,base-.25,3,ink,j===1?'#656963':'#85847f',j===3?'#b9ccbf':'#2e3033');
        box(x,.02,.22,base-.02,.27,lime);
        if(j===1)for(let q=.2;q<w-.1;q+=.135)rect(x+q,.22,.038,base-.45,'#a8b1a3');
      }
      ledge(0,base-.24,L,.22,1.06,white);
    }
    if(id===541){
      // 3001890l. Full-height bronze reflecting glass alternating with incised piers.
      const unit=L/3;
      rect(0,0,L,H,'#d9c8b7');
      for(let v=.24;v<H;v+=.34)rect(0,v,L,.017,'#9b887b77');
      for(let j=0;j<3;j++){
        const a=unit*j,w=unit*.56,u=a+w+.68,W=unit-w-1.36;
        panes(a+.17,.15,w-.19,H-.42,5,'#433938','#69574e','#271f22');
        for(let i=0;i<5;i++){
          const x=a+.22+i*(w-.2)/5;
          for(let f=0;f<6;f++){
            const y=1.28+f*.92+x*.069;
            rect(x,y,w*.18,.55,'#ac8c6c68');
            rect(x+.08,y+.02,w*.08,.30,'#30252786');
          }
        }
        for(let f=0;f<3;f++)rect(a+.13,H*(f+1)/4,w-.1,.073,'#271d1c');
        for(const X of [a+.03,a+w])box(X,.07,.11,H-.29,.19,'#9e7f66');
        // A stepped blind arch cut into the stone, not an opening.
        for(const side of [0,1]){
          const x=side?u+W:u,dx=side?-1:1;
          rect(x,.34,.048,H-2.28,'#9a8375');
          for(let i=0;i<13;i++)rect(x+dx*i*.05,H-1.95+i*.05,.065,.09,'#9a8375');
        }
        rect(u+.61,H-1.31,W-1.17,.058,'#9a8375');
        bayFace(a+w+.17,.13,unit-w-.24,H-.38,.26);
      }
    }
    if(id===593||id===717){
      // 3004166r and 1003777r. Two very different glass walls, sharing mullion work.
      const bank=id===717,a=L*(bank?.34:.53),b=L*(bank?.57:.665);
      const frame=bank?'#777676':'#422f36',base=bank?'#7b969f':'#a0776b';
      rect(0,0,L,H,bank?lime:'#c78d76');
      for(const [x,w] of [[.12,a-.25],[b,L-b-.11]]){
        const n=Math.round(w/1.76);
        for(let f=0;f<floors;f++){
          const y=ground+3.2*f;
          panes(x,y,w,3.17,n,frame,bank?'#c9d3e2':'#846572',base);
          rect(x,y,w,.18,frame);
          for(let j=0;j<n;j++){
            const u=x+w*j/n;
            if(rand()<.3)rect(u+.055,y+.18,w/n-.11,1.17,bank?'#bdd3e667':'#392d4549');
            if(f<=1)rect(u+.15,y+.5,w/n*.55,.36,'#3534324d');
          }
        }
        bayFace(x,ground,w,H-ground-.18,.35,x===b?.64:0);
        panes(x,.16,w,ground-.29,n,metal,'#656769','#4b4c49');
        box(x,.03,.24,ground-.03,.22,paint);
      }
      if(bank){
        panes(a+.32,.1,b-a-.64,H-.36,4,aluminium,'#c7dee7','#608087');
        for(const u of [a,b-.19])box(u,.05,.19,H-.23,.33,lime);
        panes(a+.49,.08,b-a-.98,ground-.77,4,metal);
        for(const x of [a+.26,b-1.48]){
          box(x,.08,1.22,ground-.5,.32,'#eee9df');
          panel(x+.15,1.04,.91,.73,.34,'#676963');
          panel(x+.26,1.29,.43,.32,.35,'#9fa9ad');
        }
        const label='BANQUE POPULAIRE';
        letters(label,a,ground-.65,b-a,.74,lime,'#a74831');
        panel(a,ground-.65,b-a,.74,.46);
        letters(label,b,ground+3.31,L-b-.11,1.23,'#594e50',lime);
        ledge(b,ground-.27,L-b,.38,1.08,lime);
        box(b+1.02,.04,.68,ground-.32,.26,'#d2c8bc');
      }else{
        rect(a+.35,ground,(b-a)*.49,H-ground,'#804e45');
        for(let f=0;f<floors;f++){
          const y=ground+f*3.2;
          panes(a+.65,y+.53,1.48,1.7,1,'#77493e','#75545b','#433c4b');
          ledge(a+.48,y+.42,1.92,.1,.23,'#e1a18a');
        }
        box(b-1.81,.1,1.42,H-.28,.54,'#d6bdae');
        for(const u of [.1,a-2.1])box(u,.1,1.92,ground-.18,.24,'#c4b7af');
        rect(2.15,ground-1.04,a-4.39,.59,'#cbab6f');
      }
    }
    if(id===635){
      // 000522r. White school grid with shuttered red-brown frames and green fence.
      rect(0,0,L,H,lime);
      const start=L*.14,w=(L-start-.18)/6;
      for(let i=0;i<6;i++){
        const u=start+i*w;
        box(u,.12,.19,H-.23,.32,white);
        for(let f=0;f<=floors;f++){
          const y=f?ground+(f-1)*3.2:.11;
          panes(u+.28,y+.46,w-.38,1.91,4,'#e6d9cd',f===1?'#dca366':'#967067',f===1?'#dfb183':'#64534d');
          if(f===2)for(let x=u+.29;x<u+w-.14;x+=.094)
            rect(x,y+.51,.035,1.31,'#64362772');
          if(f&&i%3===1){
            box(u+.31,y+.08,.82,.48,.41,'#cdccc1');
            panel(u+.35,y+.14,.42,.33,.42,'#717270');
          }
        }
      }
      for(let i=0;i<3;i++)panes(.13+i*.98,ground+.61,.72,H-ground-1.41,1);
      for(const y of [ground,ground+3.2])ledge(0,y-.18,L,.24,.46,lime);
      rect(0,.1,L,1.53,'#284537');
      for(let u=.11;u<L;u+=.13)rect(u,.13,.054,1.48,'#57816f');
      box(.04,1.62,L-.08,.09,.19,'#34756a');
      box(L*.73,.15,L*.19,1.47,.16,'#358275');
      rect(L*.65,ground+.08,L*.25,1.26,'#438e93');
    }
    if(id===646){
      // 1003039l. Round heads only at street level. Upper floors have open loggias.
      rect(0,0,L,H,'#f5e4c4');
      for(let i=0;i<bays;i++){
        const u=bay*i,r=bay*.41,c=u+bay*.5,y=ground-r-.17;
        windowAt(c-r,.06,r*2,ground-.24,true,true,false);
        rect(c-r,.05,2*r,y-.05,i===1?'#54342a':'#967c6f');
        for(let v=.1;v<y;v+=.098)rect(c-r,v,2*r,.027,'#3a2b2c88');
        archivolt(c,y,r,.13,.23,'#dfc99e');
        box(u,.04,.22,ground-.04,.24,'#d4b68a');
      }
      ledge(0,ground-.13,L,.26,.88,'#e3c28b');
      for(let f=0;f<floors;f++){
        const y=ground+f*3.2;
        for(let j=0;j<4;j++){
          const u=j*bay,open=f>0&&(j===0||j===3);
          if(open)rect(u+.07,y,bay-.14,3.03,'#a89174');
          panes(u+.52,y+.62,bay-1.04,1.72,2,'#efe0c8','#787879','#353335');
          if(open){
            rect(u+.08,y,bay-.16,.48,'#dcb77f');
            bayFace(u+.08,y,bay-.16,.48,.39,.39);
            for(const v of [.55,.78,.94])panel(u+.08,y+v,bay-.16,.046,.8,metal);
            for(const x of [u+.35,u+.5*bay,u+bay-.35])panel(x,y+.34,.04,.62,.79,metal);
            shade(u,y+3.08,bay,.85);
          }else if(!f)rail(u+.42,y+.52,bay-.84,.23);
        }
        if(!f)ledge(0,y+2.93,L,.21,.76,'#e3c28b');
      }
    }
    if(id===667){
      // 1002823r. Low white hall. Diamond mesh over the fanlights and shop windows.
      rect(0,0,L,H,lime);
      const h=ground+.29;
      for(let j=0;j<bays;j++){
        const u=j*bay;
        panes(u+.2,.11,bay-.34,h-.38,3,metal,'#807a76','#695049');
        panes(u+.16,h+1.24,bay-.28,.85,3,metal,'#5f5653','#403838');
        for(const [y,H0] of [[.11,h-.38],[h+1.24,.85]]){
          const left=u+.22,right=u+bay-.16;
          ctx.beginPath();
          for(let x=left-H0;x<right;x+=.24){
            const a=Math.max(0,left-x),b=Math.min(H0,right-x);
            ctx.moveTo(x+a,H-y-a);ctx.lineTo(x+b,H-y-b);
            ctx.moveTo(x+a,H-y-H0+a);ctx.lineTo(x+b,H-y-H0+b);
          }
          ctx.lineWidth=.024;ctx.strokeStyle='#e7e1d7ac';ctx.stroke();
        }
        box(u,.08,.28,h-.08,.16,'#a8a39b');
        panel(u,h-1.43,.28,1.43,.18,'#c22a31');
      }
      box(0,h,L,.89,.24,lime);
      panel(.15,h+.12,L-.3,.07,.25,'#b41f30');
      ledge(0,h+2.25,L,.26,.61,'#e6e1d8');
    }
    if(id===691){
      // 000641r. Closed iron gates, high stone archivolt and dark red clerestory.
      const c=L*.59,r=1.84,y=ground+.71,stone='#c4a06e',sash='#5f4140';
      rect(0,0,L,H,lime);
      for(const x of [L*.045,L*.29,L*.83])for(let f=0;f<=floors;f++){
        const h=f?ground+3.2*(f-1):.26;
        panes(x,h+.56,1.54,1.18,2,sash);
        rect(x-.11,h+.36,1.75,.15,'#c6af95');
      }
      panes(L*.142,.09,L*.13,H-1.15,3,sash);
      for(let h=.94;h<H-1;h+=1.36)rect(L*.14,h,L*.135,.077,sash);
      const a=c-r-.56,w=2*r+1.12;
      panes(a,y+r+.88,w,H-y-r-1.73,5,sash,'#c4c6cf','#868b9c');
      for(let h=y+r+1.32;h<H-1;h+=.88)rect(a,h,w,.09,sash);
      for(const x of [a-.42,a+w])box(x,.15,.41,H-1.27,.41,stone);
      ledge(a-.7,y+r+.69,w+1.4,.22,.85,stone);
      rect(c-r-.27,.07,2*r+.54,y+r+.57,'#876d4e');
      windowAt(c-r,.15,2*r,y+r-.15,true,true,false);
      for(const x of [c-r-.39,c+r]){
        box(x,.04,.39,y,.38,stone);
        box(x-.14,y-.26,.67,.26,.56,'#ac875b');
        box(x-.22,y,.83,.14,.67,'#d7ba88');
      }
      archivolt(c,y,r,.34,.57,'#dbbd8c');
      for(let j=-2;j<=2;j++){
        const dx=.62*j;
        panel(c+dx-.034,.1,.068,y-.15+Math.sqrt(r*r-dx*dx),.16,ink);
      }
      for(const h of [2.77,4.14,5.21])panel(c-r+.13,h,r*2-.26,.065,.17,ink);
      for(let u=.09;u<L-.06;u+=.16)panel(u,.07,.034,1.72,.44,'#4e4137');
      for(const h of [.28,1.45,1.69])panel(0,h,L,.054,.45,metal);
      for(const u of [.09,a-.12,a+w-.14,L-.42]){
        box(u,.03,.32,2.1,.54,lime);box(u-.045,2.13,.41,.13,.61,white);
      }
    }
    if(id===739){
      // 002421r. Separate restaurant valance, central passage and red shutter.
      const a=L*.37,b=L*.57,d=L*.84;
      rect(0,0,L,H,'#f3e5d7');
      panes(.16,.11,a-.31,ground-.4,7,metal,'#686358','#302c27');
      rect(a,.11,b-a,ground-.12,grad(0,ground,'#191821','#423d3d'));
      rect(a+.3,.1,b-a-.6,ground-.74,'#171720');
      awning(.08,ground-.51,a-.12,lime,false);
      rect(b,.07,d-b,ground-.09,'#b23031');
      for(let y=.12;y<ground;y+=.081)rect(b,y,d-b,.026,'#6223286b');
      panes(d+.12,.1,L-d-.31,ground-.55,3,metal,'#ae6494','#724264');
      for(const x of [a,b,d])box(x,.07,.21,ground-.06,.23,'#6a504d');
      for(let f=0;f<floors;f++){
        const y=ground+3.2*f;
        rect(.12,y,L*.17,2.96,'#b6988b');
        panes(.36,y+.42,L*.14,2.17,3);
        for(const x of [.21,.59,.85]){
          const w=(x===.85?.14:.16)*L,u=x*L;
          rect(u,y,w,3.02,'#8e7064');
          panes(u+.22,y+.28,w-.44,2.42,3,metal,'#57565a','#282730');
          if(f)rail(u,y+.08,w,.29);
          ledge(u,y-.09,w,.17,.48,white);
        }
        panes(a+.63,y+1.06,b-a-1.26,1.54,2);
        if(!f)rect(a+.63,y+1.06,b-a-1.26,1.54,'#756254');
      }
      for(const u of [.19,.38,.575,.76])box(L*u,ground,.23,H-ground-.18,.49,'#cba38d');
      const blue='#1f59a4',yellow='#f5d834';
      for(const [x,w,level,label,bg,fg] of [
        [.19,.19,1.04,'ASSURANCES TOUTE BRANCHE',yellow,blue],[.385,.18,1.04,'CGAP',yellow,blue],
        [.573,.19,1.04,'تأمينات جميع فروع',yellow,blue],[.573,.244,.15,"ERI’S",'#b32346',lime],
        [.385,.18,.15,'Orlando Car',lime,'#754256']
      ]){
        const y=ground+level;
        letters(label,x*L,y,w*L,.83,bg,fg);
        panel(x*L,y,w*L,.83,.52);
      }
    }
    if(id===841){
      // 1000950r. Set back the mezzanine behind a double-height sandstone frame.
      const base=ground+2.74,w=L/5;
      rect(0,0,L,H,'#d3bf9e');
      for(let i=0;i<5;i++){
        const x=i*w;
        panes(x+.14,.12,w-.32,ground-.76,3,metal,'#9b928c','#393738');
        panes(x+.14,ground+.23,w-.31,2.26,2,metal,'#c9d1c6','#4c5648');
        box(x,.07,.33,base-.07,.25,'#9b795a');
        for(let v=ground+.33;v<base-.23;v+=.46)rect(x+.21,v,w-.41,.034,metal);
      }
      letters('COURCELLES',1.22*w,ground-.63,2.35*w,.84,lime,'#a34140');
      panel(1.22*w,ground-.63,2.35*w,.84,.34);
      for(const x of [1.22*w,3.57*w-.2])box(x,.05,.22,ground-.7,.31,lime);
      ledge(0,base-.22,L,.27,.87,'#baa180');
      const h=(H-base-.2)/3;
      for(let f=0;f<3;f++){
        const y=base+h*f;
        for(let j=0;j<4;j++){
          const x=j*L/4,w=L/4,deep=j===1;
          if(deep)rect(x,y,w,h,'#8f765c');
          panes(x+.54,y+.62,w-.97,h-1.26,3,metal,'#a4a8ac','#796e69');
          if(deep)rail(x+.15,y+.18,w-.33,.41);
          else bayFace(x+.13,y+.05,w-.24,h-.09,.52);
        }
      }
      for(let j=0;j<=4;j++)box(j*(L-.23)/4,base,.23,H-base-.18,.55,'#c6aa81');
    }
    if(id===791){
      // 1001024r. White screen, shaded entrance and the oculus above the canopy.
      const a=L*.39,b=L*.81,y=ground+2.25,c=a+(b-a)*.32;
      rect(0,0,L,H,lime);
      panes(.22,y+.56,a-.4,1.08,13);
      panes(b+.2,y+.05,L-b-.38,1.28,7);
      panes(L*.19,.16,L*.81-.3,y-.21,29,'#e3e7e4','#a7c8d1','#495256');
      rect(L*.19,ground-.34,L*.81-.3,.2,lime);
      for(let i=0;i<32;i++){
        const u=.18+i*(L-.48)/31;
        if(u>c-.96&&u<c+1.24)continue;
        box(u,.08,.115,y-.08,.37,lime);
        rect(u+.11,.12,.14,y-.16,'#36394333');
      }
      panes(c-.94,.09,2.1,ground-.52,2,aluminium,'#6b9199','#273b42');
      ledge(0,y,L,.25,.5,lime);
      box(a,y+.25,b-a,H-y-.25,.44,lime);
      const textY=y+.4;
      letters('المعهد الفرنسي',a+.19,textY,(b-a)*.44,1.01,lime,'#4e6469');
      letters('INSTITUT FRANÇAIS',a+(b-a)*.45,textY,(b-a)*.54,1.01,lime,'#486470');
      panel(a,y+.27,b-a,1.18,.46);
      const cy=(textY+1.08+H)/2,r=Math.min(1.02,(H-cy)*.8);
      for(let i=0;i<24;i++){
        const edge=(j,radius,d)=>[c+radius*Math.cos(j*Math.PI/12),cy+radius*Math.sin(j*Math.PI/12),d];
        quad(edge(i,r,.47),edge(i+1,r,.47),edge(i+1,r+.1,.47),edge(i,r+.1,.47),'#dddcd8');
        quad(edge(i,r,.47),edge(i+1,r,.47),edge(i+1,r*.82,.451),edge(i,r*.82,.451),'#738592');
      }
      ctx.beginPath();ctx.arc(c,H-cy,r,0,Math.PI*2);ctx.fillStyle=grad(cy-r,2*r,'#e9f4fd','#8db2c5');ctx.fill();
      rect(c-.031,cy-r,.062,r*2,'#787f88');
      rect(c-r*.8,cy-r*.54,r*1.6,.085,'#687384');
      panel(c-r,cy-r,2*r,2*r,.45);
      box(c-1.6,y-.18,6,.12,1.25,'#9ccbd0');
      box(L-1.93,1.34,1.14,H-1.9,.61,'#0084a5');
      for(let j=0;j<3;j++)panel(L-1.78,H-.88-j*.124,.52-j*.095,.05,.62,white);
    }
    if(id===502){
      // 1001152r. Stone bays and dark bronze oriel, blue curtain joint, concrete garage.
      const a=L*.52,b=L*.64,stone='#c3a78f',bronze='#62494a',w=(L-b)/2;
      rect(0,0,a,H,stone);
      for(let y=.4;y<H;y+=.48)rect(0,y,a,.022,'#8a6e5f65');
      for(let j=0;j<4;j++){
        const u=j*a/4;
        panes(u+.2,.16,a/4-.4,ground-1,4,bronze,'#a2acb0','#473e3b');
        box(u,.06,.22,ground-.09,.23,stone);
      }
      box(0,ground-.83,a,.68,.28,'#665c52');
      panes(a,ground,b-a,H-ground-.12,3,'#849aac','#a9c5e1','#729bb4');
      rect(a,.03,L-a,ground-.03,grad(0,ground,'#262222','#524b45'));
      rect(a+.41,.14,b-a+w-.9,ground-1,'#211d1e');
      rect(b+w+.28,.08,w-.6,ground-.36,'#a49580');
      for(let u=a+.22;u<L;u+=.16)rect(u,.06,.038,ground*.78,metal);
      for(const u of [a,b+w,L-.35])box(u,.04,.35,ground-.04,.42,paint);
      box(a,ground*.57,L-a,.16,.29,'#756d65');
      ledge(a,ground-.08,L-a,.28,.84,paint);
      for(let f=0;f<floors;f++){
        const y=ground+3.2*f;
        panes(.66,y+.54,a*.38,1.98,5,bronze);
        if(f===1)balcony(.36,y+.35,a*.42,false);
        panes(a*.51,y+.12,a*.445,2.96,4,bronze,'#b09a99','#574959');
        panel(a*.51,y+.06,a*.445,3.10,.44);
        box(a*.5,y,a*.46,.14,.51,bronze);
        rect(a,y+1.41,b-a,.048,'#768593');
        rect(a,y+3.07,b-a,.07,'#697986');
        panes(b+.18,y+.53,L-b-.39,2.07,8,'#ccc6bb','#adc4df','#727e90');
        ledge(b,y+.04,L-b,.47,.49,lime);
        if(!f){
          box(b,y+.24,w,.56,.95,lime);
          rail(b,y+.53,w,.93);
        }
      }
      for(const u of [.5,.715,.95])box(a*u,ground,.19,H-ground-.18,.55,bronze);
      box(b+w,ground,.29,H-ground-.18,.51,lime);
    }
    if(id===837){
      // 1001043r. Sandstone plinth, small left lights and recessed office terraces.
      const a=L*.17,w=(L-a-.2)/4;
      for(let j=0;j<Math.ceil(ground/.4);j++)for(let u=-.42*(j%2);u<L;u+=.84)
        rect(u,j*.4,.81,.38,rand()<.52?'#94705a':'#ab896c');
      for(let j=0;j<5;j++)panes((j+.18)*L/5,.62,L*.132,ground-1.14,2,'#766251','#796c61','#382b25');
      ledge(0,ground-.18,L,.27,.87,lime);
      for(let j=0;j<=4;j++)box(a+j*w,ground,.2,H-ground-.18,.79,lime);
      for(let f=0;f<floors;f++){
        const y=ground+3.2*f;
        panes(.62,y+.7,a-1.31,1.65,2);
        ledge(.47,y+.55,a-1,.125,.32,lime);
        for(let j=0;j<4;j++){
          const u=a+.2+j*w,deep=(f===1&&j===2)||(f===2&&j>0);
          rect(u,y,w-.2,3.18,deep?'#877f77':'#d6d1c6');
          panes(u+.09,y+.29,w-.38,deep?1.67:2.55,3,aluminium,deep?'#6c777c':'#acbfd2',deep?'#38353b':'#667689');
          if(!f||deep)rail(u,y+.19,w-.2,.68);
          if(deep)shade(u,y+3.18,w-.2,2,.64);
          if(!f&&j<2)box(u+.12,y+.29,.71,.46,.39,'#b7b6ac');
        }
        ledge(a,y-.04,L-a,.25,.78,lime);
      }
    }
    if(id===796){
      // 1001175l. Split the shuttered shops at the ochre stairwell.
      const a=.48*L,b=.60*L,ochre='#e6ac34';
      rect(0,0,L,H,lime);
      rect(a,ground,b-a,H-ground,ochre);
      panes(a,.08,b-a,ground-.13,2,metal,'#848889','#1f2c34');
      for(const [u,w,n] of [[0,a,3],[b,L-b,2]]){
        for(let j=0;j<n;j++){
          const x=u+j*w/n;
          rect(x,.06,w/n,ground-.76,grad(.06,ground-.76,'#454045','#aaa6a1'));
          for(let y=.1;y<ground-.72;y+=.095)rect(x,y,w/n,.031,'#342f376f');
          box(x,.02,.17,ground-.02,.21,'#373037');
        }
        box(u,ground-.86,w,.87,.4,'#312c31');
      }
      letters('BENZ & CO',b,ground-.85,L-b,.82,'#312c31','#c5a674');
      panel(b,ground-.85,L-b,.82,.41);
      ledge(0,ground,L,.17,.57,lime);
      for(let f=0;f<floors;f++){
        const y=ground+3.2*f;
        panes(a+.19,y+.61,b-a-.38,1.83,2,white,'#8e9497','#384350');
        box(a,y+.03,b-a,.62,.44,ochre);
        rail(a+.19,y+.63,b-a-.38,.35);
        for(const [u,w] of [[.055,.126],[.275,.12],[.657,.132],[.846,.125]]){
          const x=u*L;
          panes(x,y+.67,w*L,1.79,3);
          const drop=rand()<.42?.71+rand()*.91:.16;
          rect(x,y+2.46-drop,L*w,drop,'#cecac0');
          for(let q=.06;q<drop;q+=.09)rect(x,y+2.46-q,L*w,.022,'#67636177');
          ledge(x-.1,y+.58,L*w+.2,.10,.26,white);
          if(u>.84||u<.1)rail(x,y+.68,L*w,.38);
        }
        if(f===0||f===2||f===3){
          box(.407*L,y+.35,.77,.53,.42,'#d7d4cb');
          for(let j=0;j<7;j++)panel(.407*L+.08,y+.43+j*.053,.45,.026,.43,metal);
        }
        ledge(0,y+2.92,a,.185,.39,lime);
        ledge(b,y+2.92,L-b,.185,.39,lime);
      }
    }
  }
  if(!portrait)for(let i=0;i<bays;i++){
    const u=i*bay, archway=id===5||raw||id===306;
    if(school)continue;
    if(oldTown){
      // Rusticated base with grilled openings and one arch at the entrance.
      if(i===0)for(let y=.4;y<ground;y+=.38)rect(0,y,L,.032,'#b3a896');
      const door=i===5||i===8, w=door?1.67:1.04, left=u+(bay-w)/2;
      windowAt(left,door?.08:.96,w,door?3.11:1.59,door,true,false);
      for(let j=.08;j<w;j+=.145)rect(left+j,door?.12:1,.045,door?2.45:1.5,metal);
      continue;
    }
    if(id===550){
      // Bordeaux, 000061r. One restaurant behind a timber screen, a
      // narrow grocery and a second entrance under a triangular pediment.
      const cafe=4*bay,top=ground-.98;
      if(i===0){
        rect(0,0,L,ground,'#ae9983');
        for(let v=.05;v<ground;v+=.34)rect(0,v,L,.017,'#4e423866');
        windowAt(.16,.06,cafe-.32,top-.08,false,true,false);
        rect(.16,.08,cafe-.32,top-.1,'#1f151ad4');
        for(let j=0;j<7;j++){
          const a=.27+j*cafe*.124;
          box(a,.08,.063,1.4,.74,'#935636',.66);
        }
        for(let v=.09,j=0;v<.87;v+=.14,j++)
          box(.23,v,cafe*.75,.132,.71,j%2?'#b57c58':'#c28964',.64);
        awning(.04,top+.02,cafe-.08,'#bb8981',false);
        for(let j=0;j<=4;j++)panel(.05+(cafe-.14)*j/4,top-.78,.042,.28,1.28,metal);
        for(const x of [.6,cafe-.6]){
          rect(x-.35,top+.19,.76,.49,white);
          rect(x-.27,top+.25,.53,.35,'#655959');
          for(let j=0;j<5;j++)rect(x-.28,top+.26+j*.072,.57,.023,'#b7b3ae');
        }
        const start=cafe*.3,w=cafe*.42;
        rect(start,top+.17,w,.68,'#454049');
        letters('ASHOKAI',start,top+.18,w*.56,.65,'#454049','#f24c67');
        letters('Sushi',start+w*.56,top+.18,w*.44,.65,'#454049',white);
        box(start,top+.17,w,.68,.26);
      }else if(i===4){
        windowAt(u+.08,.08,bay-.16,top-.19,false,true,false);
        rect(u,top-.19,bay,.55,'#1d7551');
        for(let j=0;j<4;j++)rect(u+.16+j*bay*.21,top-.05,.16,.22,white);
      }else if(i===5){
        const left=u+.09,w=bay-.18,h=ground-.79;
        windowAt(left+.29,.05,w-.58,h-.05,true,true,false);
        for(const a of [left,left+w-.27])box(a,.02,.27,h,.47,white);
        ledge(left,h,w,.14,.56,paint);
        const mid=left+w/2;
        quad([left,h+.14,.42],[left+w,h+.14,.42],[mid+.04,ground+.04,.42],[mid-.04,ground+.04,.42],white);
        for(const edge of [left,left+w]){
          const a=Math.min(mid,edge),b=Math.max(mid,edge),p=a===mid?ground:h+.14,q=b===mid?ground:h+.14;
          quad([a,p,.57],[b,q,.57],[b,q+.1,.57],[a,p+.1,.57],'#d2c4ae');
        }
      }
      continue;
    }
    if(id===687&&i===4){
      const x=u+.18,w=bay-.36,h=ground-.54;
      rect(x,0,w,h,'#201f23');
      rect(x+.33,.12,w-.66,h-.55,'#332e31');
      for(const a of [x,x+w-.27])box(a,.02,.27,h,.51,'#8e7c68');
      ledge(x-.03,h,w+.06,.23,.54,'#9b8876');
      shade(x,h,w,1.2,.82);
      for(let j=0;j<6;j++)rect(x+.22,h-.34+j*.04,w-.44,.018,'#ad9b7f');
      continue;
    }
    if(shopBays){
      // v glazing, k deep shop, s shutter, a awning, g arch, q raised
      // window, p solid entrance. The codes follow each wall individually.
      const mode=shopBays[i],a=u+.17,w=bay-.34;
      const stone=i%2?'#b9ab99':'#cabba9';
      const h=ground-.81;
      if(mode==='s'){
        const door=rand()<.4?accent:'#8b8b88';
        rect(a,.06,w,h,door);
        rect(a,.06,w,h,grad(.06,h,'#33291d88','#b1aea32e'));
        for(let v=.13;v<h;v+=.092)rect(a,v,w,.024,'#25252655');
        rect(a,.06,w,.095,metal);
        shade(a,h+.05,w,.44,.55);
      }else if(mode==='q'){
        rect(a,.03,w,.73,stone);
        windowAt(a+.12,1.02,w-.24,h-.96,false,false,false);
        for(let v=a+.26;v<a+w-.2;v+=.21)rect(v,1.02,.024,h-.96,'#312e2866');
      }else if(mode==='p'){
        const span=Math.min(w-.3,2.1),left=u+(bay-span)/2;
        rect(left-.16,0,span+.32,h+.22,stone);
        rect(left,.09,span,h,metal);
        for(let j=0;j<2;j++){
          const start=left+j*span/2;
          rect(start+.072,.19,span*.5-.144,h-.25,'#494038');
          for(let k=0;k<4;k++)rect(start+.13+k*span*.1,.37,.025,h-.58,'#b4a47b');
        }
        box(left-.21,h+.03,span+.42,.15,.4,paint);
      }else{
        const archway=mode==='g'||id===646;
        windowAt(a,.11,w,archway?ground-.27:h,archway,true,false);
        if(mode==='a')awning(a-.04,ground-.66,w+.08,i%2?accent:'#805546',id===828||i%3===0);
        else if(!archway){
          rect(a,h+.15,w,.52,mode==='k'?accent:stone);
          rect(a,h+.18,w,.05,metal);
        }
      }
      box(u,.06,.17,ground-.12,.2,paint);
      continue;
    }
    const empty=id===22||id===300;
    if(id===22&&(i===1||i===4))rect(u,0,bay,H,accent);
    if(empty&&i!==2)continue;
    windowAt(u+.18,.12,bay-.36,ground-(archway?.42:1.04),archway,true,false);
    box(u,.04,.16,ground-(sign?1:.04),.24,id===319?accent:paint);
    if(id===3||id===316||id===290){
      awning(u+.1,ground-.89,bay-.2,id===3?['#759fb3','#722739','#809687','#56655c'][i]:accent,id===290);
    }
  }
  if(id===5){
    const center=bay*2, radius=bay*.72;
    for(let i=0;i<18;i++){
      const point=(j,z)=>[center-radius*Math.cos(j*Math.PI/18),ground-.51+radius*.67*Math.sin(j*Math.PI/18),z];
      quad(point(i,1.91),point(i+1,1.91),point(i+1,.05),point(i,.05),accent);
      const a=point(i,1.91),b=point(i+1,1.91);
      quad([a[0],ground-.56,1.91],[b[0],ground-.56,1.91],b,a,accent);
      panel(a[0],ground-.66-(i%2)*.05,b[0]-a[0],.17,1.92,white);
    }
    for(let u=0;u<L;u+=.19)rect(u,.12,.17,.41,rand()<.5?'#496956':'#d6b972');
    for(let u=0;u<L;u+=.32)rect(u,ground+.12,.21,.19,'#865831');
    panel(bay*1.36,.1,bay*1.29,ground-.7,.31,'#15191b');
    for(let i=0;i<3;i++)box(bay*1.35+.06*i,.1,bay*1.31-.12*i,.07,1.61-.23*i,paint);
    for(let i=0;i<6;i++)box(bay*4.06+i*.05,.09+i*.095,bay*.96-i*.1,.11,1.58-i*.22,'#bea47a');
  }
  const roofSign=id===313||school||id===322||oldTown;
  if(sign&&!roofSign){
    const pale=[319,26,290,304].includes(id), w=id===5?bay*2:Math.min(L-.5,Math.max(bay*2,sign.length*.54));
    const start=id===5?bay*2.7:(L-w)*.5;
    letters(sign,start,ground-.94,w,.77,pale?'#eee8df':accent,pale?accent:'#fff2d6');
    // Bring fascia forward over the heads of the colonnade.
    panel(start,ground-.94,w,.77,.32);
    box(start,ground-.18,w,.055,.34,pale?white:accent);
  }
  if(!portrait&&!glass&&!raw&&!gallery&&!school)ledge(0,ground-.1,L,.16,piers?.87:.42,paint);

  if(!portrait)for(let f=0;f<floors;f++){
    const y=ground+3.2*f;
    // Paired deep paint returns and low bands seen in the side views.
    if(shopBays&&[579,688,645,710,842].includes(id)){
      const left=id===842?0:(id===688?L-bay:bay);
      rect(left,y,id===579?bay*1.35:bay,3.2,accent);
    }
    if(shopBays&&id===593)for(let k=0;k<=bays;k+=4)
      box(Math.max(0,Math.min(L-.48,k*bay-.24)),y,.48,3.2,.37,paint);
    if(id===7||id===303||raw)rect(0,y,L,3.2,raw?'#393234':accent);
    for(let i=0;i<bays;i++){
      const u=i*bay, mid=u+bay*.5;
      if(id===550&&i<2&&f<2){
        if(!i){
          const w=2*bay-.39,a=.22;
          if(!f){
            windowAt(a,y+.23,w,2.52,false,false,false);
            rect(a,y+.35,w,2.34,'#ab88794d');
            for(let j=.1;j<w;j+=.18)rect(a+j,y+.3,.044,2.32,'#eee0ca4d');
            for(let j=.08;j<w-.08;j+=.235)box(a+j,y+.09,.071,.7,.45,white,.37);
            box(a,y+.77,w,.09,.48,white,.31);
          }else{
            rect(a-.15,y-.13,w+.3,3.35,'#d7b99b');
            for(const x of [a,a+w*.5+.09]){
              const span=w*.5-.09;
              windowAt(x,y+.27,span,2.65,true,false,false);
              rect(x+.04,y+.28,span-.08,.49,'#786559');
              for(let j=0;j<3;j++)rect(x+.09+j*span/3,y+.34,span/3-.17,.35,'#b39a85');
              box(x,y+.79,span,.06,.42,metal,.34);
            }
            ledge(.05,y-.1,w+.36,.18,.57,'#dec4a5');
          }
        }
        continue;
      }
      if(id===653&&f<2){
        // Al Massira, 1000917r. Deep pale frames wrap two levels.
        const outer=i===0||i===5;
        rect(u,y,bay,3.2,outer?'#86868e':'#504c50');
        windowAt(u+.39,y+(outer?.78:.34),bay-.78,outer?1.32:2.28,false,false,rand()<.31);
        if(outer&&!f){
          for(const x of [u+.02,u+bay-.28])box(x,y,.26,6.4,1.11,'#c7c5c6');
          for(const a of [y,y+6.11])ledge(u+.02,a,bay-.04,.29,1.12,'#c7c5c6');
        }
        if(!outer)balcony(u+.01,y,bay-.02,true);
        continue;
      }
      if(id===687&&i<2){
        windowAt(u+.36,y+.15,bay*.56,2.43,false,false,false);
        if(!i){
          const w=2*bay-.08,d=.88;
          const curve=t=>[.07+(w-.14)*t,d*(.24+.76*Math.sqrt(Math.max(0,1-(2*t-1)**6)))];
          for(let j=0;j<12;j++){
            const [a,p]=curve(j/12),[b,q]=curve((j+1)/12);
            quad([a,y-.12,p],[b,y-.12,q],[b,y+.68,q],[a,y+.68,p],paint);
            quad([a,y-.12,.04],[b,y-.12,.04],[b,y-.12,q],[a,y-.12,p],'#b8373d');
            quad([a,y+.71,p],[b,y+.71,q],[b,y+.76,q],[a,y+.76,p],'#94857c');
          }
          shade(.08,y-.11,w,.83,.43);
        }
        continue;
      }
      if(id===320||id===322)continue;
      if(id===292||oldTown){
        const broad=id===292&&(i===2||i===3);
        const w=broad?bay*.60:oldTown?1.28:1.51;
        const a=mid-w*.5;
        windowAt(a,y+.50,w,2.13,oldTown&&f===floors-1,false,rand()<.26);
        if(oldTown||!broad){
          const iron=oldTown?'#443e3d':'#5d4b3b';
          for(let t=0;t<w;t+=.135)rect(a+t,y+.53,.032,.59,iron);
          for(const h of [.55,.99,1.12])rect(a-.05,y+h,w+.10,.044,iron);
        }
        continue;
      }
      const recessed=balconies?balconies[i]!=='0':type==='loggia'?(id===318||i%3===1):deco?(i%3===0):id===3?i===0:type==='flats'&&i%4===2;
      if(recessed)rect(u+.09,y,bay-.18,3.11,grad(y,3.1,'#615348','#aba295'));
      if(school||piers||mirror||raw){
        const gap=id===313?bay*.29:glass?.025:raw?.08:piers?.24:.12;
        const h=glass||raw?3.14:piers?2.45:1.88;
        windowAt(u+gap,y+(3.2-h)*.51,bay-2*gap,h,false,false,false);
        if(id===313)for(let j=0;j<15;j++)rect(u+.41+j*(bay-.8)/15,y+.03,.075,.32,'#786954');
        if(raw||piers)box(u,y,.19,3.2,.37,paint);
      }else{
        const archway=type==='arches'||(deco&&f===floors-1);
        const w=id===523?bay*.86:Math.min(bay*.7,recessed?2.45:1.93);
        const count=id===19||id===304?2:1;
        for(let j=0;j<count;j++){
          windowAt(mid-w*.5+j*w/count,y+(recessed?.22:.78),w/count-.07,recessed?2.46:1.72,archway,false,!archway&&rand()<.4);
        }
        if(recessed)balcony(u+.04,y,bay-.08,balconies?balconies[i]==='1':id===318||id===306||id===300);
        if(balconies&&balconies[i]==='0'&&f===floors-1&&deco)
          ledge(mid-w*.61,y+2.55,w*1.22,.14,.29,white);
        if(id===5){
          for(let q=0;q<7;q++){
            const cx=mid-w*.5+(q+.5)*w/7;
            rect(cx,y+.41,.095,.34,'#805d35');
            rect(cx-.045,y+.66,.18,.05,'#f4cb85');
          }
        }
        if(id===26||id===304)ledge(mid-w*.58,y+2.55,w*1.16,.11,.44,paint);
      }
    }
    if(raw||mirror||deco&&!oldTown&&id!==322)ledge(0,y-.06,L,glass?.065:.15,glass?.1:.22,glass?'#434355':paint);
  }
  if(id===653){
    const dark='#332932',red='#812435';
    letters('Groupe ACE',.11,ground-.72,L*.48,.6,dark,white);
    letters('royal air maroc',L*.62,ground-.72,L*.32,.6,red,white);
    for(const x of [.08,L*.47,L*.57,L*.89,L-.32]){
      box(x,.04,.22,ground-.79,.48,'#aaa9a8');
      for(const y of [.12,ground-.97])box(x-.02,y,.26,.055,.52,'#77777a');
    }
    ledge(0,ground-.13,L,.16,1.05,'#bbb9b6');
  }
  if(id===520){
    // Brown lintel and glazed transom sit above the recessed shopfront.
    const w=3*bay;
    rect(.06,ground-1.04,w-.12,.94,'#50342c');
    for(let i=0;i<6;i++)rect(.13+w*i/6,ground-.94,w/6-.22,.68,grad(ground-.94,.68,'#8e9499','#3a3835'));
    for(const a of [.04,w-.22])box(a,.02,.18,ground,.4,'#714c3b');
    ledge(.01,ground-1.07,w,.075,.32,'#563e30');
    ledge(.01,ground-.16,L-.02,.34,.79,'#846659');
    for(let x=.35;x<L-.35;x+=.31)rect(x,ground+.04,.063,.17,'#654633');
  }
  if(gallery){
    // The existing building line is the back of the arcade. Columns stand
    // clear of the glass, under a continuous soffit with transverse ribs.
    const shop=id===317,depth=shop?2.12:1.65,span=shop?5:3;
    const tile=shop?'#97826f':'#9e988e',stone=shop?'#e7d8bd':'#bfae97';
    const slab=(a,w,h,z,d,t)=>quad([a,h,z],[a,h,d],[a+w,h,d],[a+w,h,z],t);
    slab(0,L,.062,.04,depth,tile);
    for(let a=.72;a<L;a+=.75)slab(a,.027,.067,.04,depth,'#685d53');
    for(let d=.55;d<depth;d+=.62)slab(0,L,.068,d,d+.018,'#685d53');
    ledge(0,ground-.18,L,.48,depth+.12,paint);
    box(0,ground+.22,L,.13,depth+.21,white);
    shade(0,ground-.2,L,2.6,.64);
    for(let i=0;i<=span;i++){
      const u=.47+(L-.94)*i/span;
      box(u-.23,.06,.46,ground-.4,depth,stone,depth-.45);
      box(u-.275,.06,.55,.42,depth+.04,'#83756a',depth-.49);
      box(u-.33,ground-.62,.66,.28,depth+.09,white,depth-.53);
      box(u-.44,ground-.37,.88,.22,depth+.14,stone);
      for(let q=0;q<4;q++)panel(u-.17+q*.105,.51,.025,ground-1.16,depth+.015,'#8e7c68');
      if(i<span&&!(shop&&i===2)){
        const c=u+(L-.94)/span*.5;
        slab(c-.41,.82,ground-.195,.66,1.02,'#f1dfb8');
        box(c-.03,ground-.49,.06,.33,.92,metal,.86);
        box(c-.15,ground-.59,.30,.15,1.04,'#efd29a',.74);
      }
    }
    if(shop){
      letters(sign,L*.5-bay,ground-.94,bay*2,.77,'#d7c8ac','#272538');
      // Balusters on the projecting terrace above the optician.
      rect(0,ground+.30,L,.81,'#584e44');
      for(let u=.16;u<L-.18;u+=.39){
        panel(u,ground+.29,.11,.73,depth-.07,white);
        panel(u-.032,ground+.42,.174,.26,depth-.06,stone);
      }
      box(0,ground+1,L,.13,depth+.02,white,depth-.18);
    }
  }
  if(oldTown||id===320){
    // Both buildings turn the window line out from the wall. Smiha has
    // faceted glass, ANAPEC has rounded plaster bows with iron guards.
    const bows=oldTown?[.5,4.5,8.5]:[.53,2.50];
    if(oldTown){
      letters(sign.toUpperCase(),L-5.31,2.99,1.8,.85,accent,'#fff');
      rect(L-3.51,2.99,3.44,.85,white);
      letters('الوكالة الوطنية لإنعاش التشغيل',L-3.50,3.18,3.42,.51,white,ink);
      for(const i of [5,6,7]){
        const a=i*bay;
        box(a+.22,ground+3.09,bay-.44,.17,.43,paint);
        for(const x of [a+.54,a+bay-.54]){
          box(x-.11,ground+9.4,.22,5.3,.28,'#b3a28b');
          box(x-.2,ground+14.2,.40,.45,.53,paint);
        }
      }
    }else{
      for(let f=0;f<floors;f++)for(const c of [1.32,1.78,3.6]){
        windowAt(c*bay-.48,ground+f*3.2+.65,.96,1.81,false,false,false);
      }
      for(const c of [1.06,1.55,2,3.19]){
        box(c*bay-.12,ground,.24,H-ground-.12,.53,paint);
        panel(c*bay-.06,ground,.046,H-ground-.12,.54,'#907d69');
      }
    }
    for(const c of bows){
      const w=bay*(oldTown?.91:c<1?.89:1.28),a=c*bay-w/2;
      const start=ground+.29,top=H-.54,count=oldTown?8:5;
      rect(a,start,w,top-start,paint);
      if(oldTown){
        for(let f=0;f<floors;f++){
          const y=start+3.2*f;
          rect(a,y+.08,w,.1,'#c7bdad');
          for(let j=0;j<3;j++){
            const u=a+w*(j+.16)/3,b=w*.68/3;
            rect(u,y+.45,b,2.08,grad(y+.45,2.08,'#353744','#8e8d86'));
            rect(u,y+2.01,b,.071,white);
            if(rand()<.4)rect(u,y+1.57,b,.96,'#843f34');
          }
          for(let t=.08;t<w;t+=.12)rect(a+t,y+.27,.031,.78,metal);
          for(const h of [.30,.88,1.03])rect(a,y+h,w,.047,metal);
        }
      }else{
        rect(a,start,w,top-start,grad(start,top-start,'#a4a8ae','#544a47'));
        for(let f=0;f<floors;f++){
          const y=start+3.2*f;
          for(const v of [.04,1.51,3.07])rect(a,y+v,w,.083,'#302d31');
          for(let j=0;j<count;j++){
            const x=a+w*j/count;
            rect(x,y+.13,w/count,1.34,'rgba(176,189,207,'+(.09+rand()*.32)+')');
            rect(x,y,.10,3.2,'#363132');
          }
        }
      }
      const bow=(j,y,d=0)=>[a+j*w/count,y,.054+d+(oldTown?.85:1.03)*Math.sin(j*Math.PI/count)];
      for(let j=0;j<count;j++){
        quad(bow(j,start),bow(j+1,start),bow(j+1,top),bow(j,top));
        for(const y of [start,top]){
          const p=bow(j,y),q=bow(j+1,y);
          quad(p,q,[q[0],y,.04],[p[0],y,.04],paint);
        }
        if(oldTown)for(let f=0;f<floors;f++){
          const y=start+3.2*f;
          quad(bow(j,y),bow(j+1,y),bow(j+1,y+.14,.12),bow(j,y+.14,.12),white);
          quad(bow(j,y+.14,.12),bow(j+1,y+.14,.12),bow(j+1,y+.21),bow(j,y+.21),paint);
        }
      }
    }
  }
  if(id===292){
    for(let i=0;i<=bays;i++){
      const u=Math.min(L-.48,Math.max(0,i*bay-.24));
      box(u,ground,.48,H-ground-.16,.48,paint);
      box(u+.13,ground+.12,.22,H-ground-.36,.61,'#dcc49d');
      panel(u+.02,ground,.035,H-ground-.16,.49,'#988268');
    }
    for(let f=0;f<floors;f++)for(let i=0;i<bays;i++){
      if(i===2||i===3)continue;
      const x=(i+.5)*bay,y=ground+3.2*f;
      box(x-.89,y-.13,1.78,.53,.27,'#c3a679');
      for(let j=-2;j<=2;j++)panel(x+j*.30-.04,y-.1,.08,.42,.28,'#e1cba5');
    }
    awning(.08,ground-.85,bay*1.45,'#773c37',true);
    awning(bay*1.54,ground-.85,bay*1.44,'#e1d8c8',false);
  }
  if(id===313){
    rect(0,H-1.6,L,1.6,white);
    for(let i=0;i<bays;i++)for(let f=0;f<floors-1;f++){
      const y=ground+3.2*(f+1);
      rect(i*bay+.28*bay,y-.35,bay*.44,.75,'#ad8866');
      for(let j=0;j<7;j++)rect(i*bay+.3*bay+j*.055*bay,y-.27,.06,.55,'#664c3d');
    }
    letters(sign,L*.16,H-1.45,L*.78,1.38,white,'#292929');
    rect(L*.11,H-1.13,.85,.85,'#d72f42');rect(L*.11,H-1.13,.85,.35,'#17171b');
    for(let i=0;i<=bays;i++)ledge(Math.max(0,Math.min(L-1.33,i*bay-.67)),.1,1.33,H-1.67,.82,paint);
  }
  if(id===7){
    // A convex mirror wall above the entrance. The two fasciae follow the bow.
    const curve=t=>.06+1.15*Math.sin(Math.PI*t);
    for(let i=0;i<12;i++){
      const u=L*.48*i/12,v=L*.48*(i+1)/12,a=curve(i/12),b=curve((i+1)/12);
      quad([u,ground,a],[v,ground,b],[v,H,b],[u,H,a]);
      for(const y of [ground,H-.69])
        quad([u,y,a+.015],[v,y,b+.015],[v,y+.65,b+.015],[u,y+.65,a+.015],accent);
    }
    for(const u of [0,L*.48,L-.85])box(u,ground,.85,H-ground,.54,accent);
    box(L*.48,ground,L*.52,.65,.60,accent);
    box(L*.48,H-.69,L*.52,.66,.60,accent);
  }
  if(id===322){
    // The café terrace and the laboratory sign share one low frontage.
    // Keep the furniture within the shaded strip, clear of the kerb.
    const canvas='#dbccad',frame='#543422',cream='#f3eee1';
    for(let i=0;i<3;i++)awning(i*L/3+.035,3.06,L/3-.07,canvas,false);
    box(0,3.33,L,.36,1.31,paint);
    box(0,3.26,L,.07,1.37,cream);
    letters(sign,1.92,4.20,L-3.84,.85,cream,'#376377');
    panel(1.92,4.20,L-3.84,.85,.39);
    rect(0,5.56,L,.11,'#b3a68f');
    rect(0,5.83,L,.05,'#b3a68f');
    const plane=(x,w,z,d,y,t)=>quad([x,y,z],[x,y,d],[x+w,y,d],[x+w,y,z],t);
    for(const a of [1,3.3,6.43,11.38,13.63]){
      const z=.76;
      box(a-.042,.04,.084,.73,z+.042,metal,z-.042);
      box(a-.24,.06,.48,.038,z+.17,metal,z-.17);
      const rim=(j,y)=>[a+.36*Math.cos(j*Math.PI/4),y,z+.36*Math.sin(j*Math.PI/4)];
      for(let j=0;j<8;j++){
        quad(rim(j,.78),rim(j+1,.78),rim(j+1,.84),rim(j,.84),metal);
        if(j<3)quad(rim(j,.84),rim(7-j,.84),rim(6-j,.84),rim(j+1,.84),cream);
      }
      for(const s of [-1,1]){
        const x=a+s*.61,b=x+s*.19;
        plane(x-.20,.4,z-.20,z+.20,.5,'#9b4c32');
        for(const px of [b,x-s*.17]){
          const top=px===b?.98:.52;
          box(px-.017,.04,.034,top-.04,z+.20,frame,z+.168);
          box(px-.017,.04,.034,top-.04,z-.17,frame,z-.202);
        }
        for(const y of [.71,.81,.91])
          quad([b,y,z-.19],[b,y,z+.19],[b,y+.058,z+.19],[b,y+.058,z-.19],frame);
      }
    }
  }
  if(school){
    for(let i=0;i<bays;i++){
      const a=i*bay+.13,w=bay-.26;
      rect(a,1.19,w,1.59,white);
      for(let p=0;p<3;p++){
        const x=a+.055+p*(w-.055)/3;
        rect(x,1.24,(w-.055)/3-.06,1.48,grad(1.24,1.48,'#2b4240',rand()<.48?'#709382':'#4d6265'));
      }
      rect(a,2.36,w,.055,white);
      box(a-.13,ground+.36,.18,2.84,.87,paint);
      shade(a,ground+3.03,w,1.16,.52);
    }
    const band=2.86;
    panel(0,band,L,1.49,.41);
    letters(sign,.04,band+.65,L-.08,.84,paint,'#fc7835');
    letters('مدارس الإتحاد الحرة',.04,band,L-.08,.65,paint,'#ffe062');
    box(0,ground+2.98,L,.17,.93,paint);
    for(const y of [.11,.61,H-.79])for(let u=.35;u<L-.33;u+=.69){
      const q=.33;
      quad([u-q,y+q,.36],[u,y,.36],[u+q,y+q,.36],[u,y+2*q,.36],['#eeaf56',accent,'#cf344c','#858183'][Math.floor(rand()*4)]);
    }
  }
  ledge(0,H-.17,L,.17,.33,glass?accent:paint);
  // Water runs from the low joints of the parapet. Rust at the fixings
  // is local to the outer ends of the lintels. The base picks up splash.
  const age=.24+.72*rand();
  const damp=grad(0,.78,'#3f2a1700','#41271159');
  rect(0,0,L,.78,damp);
  for(let i=0;i<bays;i++){
    const u=i*bay;
    const runoff=.6+1.6*rand();
    const weather=grad(H-runoff-.13,runoff,'#553e2528','#422e1700');
    for(let n=0;n<6;n++){
      const x=u+Math.min(bay-.05,.06+rand()**3*.62);
      rect(x,H-.13-runoff,.02+rand()*.12,runoff,weather);
    }
    for(let f=0;f<floors;f++){
      const sill=ground+3.2*f+(balconies?.[i] > '0' ? .02 : .69);
      const n=(rand()>.58?1:-1),x=u+bay*.5+n*Math.min(bay*.32,.94);
      const len=(.16+.89*rand())*age;
      rect(x,sill-len,.043,len,grad(sill-len,len,'#713e202c','#4f2e1400'));
    }
    // Rub marks, repairs to plaster and a thin bead of reflected light
    // catch the foot of the piers without darkening entire shop windows.
    for(let n=0;n<8;n++)
      rect(u+rand()*.20,rand()**2*.48,.014+rand()*.07,.025+rand()*.08,n%3?'#3f29152b':'#fae3c03b');
  }
  rect(0,.04,L,.028,'#c7af9170');
  grain(ctx,L,H,k,rand);
  panel(0,0,L,H,.045);
  const geo=new THREE.BufferGeometry();
  for(const [name,data,size] of [['position',vertices,3],['uv',uv,2],['color',colors,3]])
    geo.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
  geo.setIndex(indices);geo.computeVertexNormals();
  const map=new THREE.CanvasTexture(surface);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=PHONE?1:2;
  const material=spare??makeMaterial(sky);
  material.map=map;
  material.userData.footprint.set(word0,word1,anchor);
  const mesh=new THREE.Mesh(geo,material);
  mesh.name='Casablanca · '+row[2]+' · '+id;
  mesh.rotation.y=Math.atan2(Z-z,x-X);
  mesh.position.set(X,0,Z);
  mesh.receiveShadow=true;mesh.renderOrder=4;
  return mesh;
}

function makeMaterial(sky){
  const material=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide});
  // Updated even when the previous elevation's shader is reused.
  const buildings=material.userData.footprint=new THREE.Vector3();
  material.onBeforeCompile=s=>{
    s.uniforms.uReliefNight=sky.night;
    s.uniforms.uStreetProfile={value:buildings};
    const varyings='varying vec3 vStreetRay;varying vec2 vStreetFoot;\n';
    s.vertexShader=varyings+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 wallPoint=(modelMatrix*vec4(position,1.)).xyz;
      vec3 eyeRay=wallPoint-cameraPosition;
      vec3 acrossWall=-modelMatrix[0].xyz;
      vStreetFoot=vec2(dot(wallPoint,acrossWall),wallPoint.y);
      vStreetRay=vec3(dot(eyeRay,acrossWall),eyeRay.y,-dot(eyeRay,modelMatrix[2].xyz));
    `);
    s.fragmentShader=varyings+'uniform float uReliefNight;uniform vec3 uStreetProfile;\n'+s.fragmentShader
    .replace('#include <map_fragment>',`
      #include <map_fragment>
      // Alpha encodes glass coverage inside the pane. Frames, shutters,
      // signs and opaque returns keep their paint, including blue paint.
      float glassMask=smoothstep(.058,.38,1.-diffuseColor.a);
      diffuseColor.a=1.;
      float sharp=(1.-smoothstep(38.,102.,length(vStreetRay)))*glassMask;
      float blur=min(.28,1.3*length(fwidth(vStreetFoot))*length(vStreetRay)/max(1.,vStreetRay.z));
      if(sharp>.001 && vStreetRay.z>0.){
        vec3 rd=normalize(vStreetRay);
        vec3 reflected=streetView(vStreetFoot,rd,blur,uStreetProfile);
        float grazing=1.-rd.z;
        float strength=(.25+.49*grazing*grazing)*(1.-.83*uReliefNight);
        diffuseColor.rgb=mix(diffuseColor.rgb,reflected,sharp*strength);
      }
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=mix(.88,.22,glassMask);
      totalEmissiveRadiance+=uReliefNight*glassMask*vec3(.11,.065,.028);
    `).replace('#include <common>','#include <common>\n'+streetView);
  };
  return material;
}
