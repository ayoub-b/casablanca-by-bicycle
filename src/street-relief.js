// One drawn elevation + solid returns, awnings and rails in the same mesh.
// Coordinates in metres, origin at the left jamb facing the shop. No panorama
// is sampled at runtime. Glass, recesses and shadows use the local bay spacing.
import * as THREE from '../vendor/three.module.js';
import { PHONE } from './device.js';

export function streetRelief(scene,sky) {
  const fronts = [];
  // Keep the program warm after the last front leaves. No spare canvas or geometry.
  let lastX=Infinity,lastZ=Infinity,spare=null;
  return {
    register(row,x,z,X,Z,h) {
      fronts.push({row,x,z,X,Z,h,cx:(x+X)/2,cz:(z+Z)/2});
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

function build({row,x,z,X,Z,h:H},sky,spare){
  const [id,,,,,,,,,floors,bays,type,paint,accent,sign]=row;
  const L=Math.hypot(X-x,Z-z), ground=H-.9-floors*3.2, bay=L/bays;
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
    rect(x,y,w,h,raw?'#342f31':pane);
    const panes=Math.max(2,Math.round(w/(glass?1.27:.88)));
    for(let i=0;i<panes;i++){
      const W=w/panes,u=x+i*W;
      // Reflections of the opposite row and the sky above the roof line.
      const rise=glass?.35+.25*Math.cos(u*.65):.16+.39*rand();
      if(!glass||shop)rect(u,y,W,rise*h,'rgba(24,34,48,.32)');
      rect(u,y,W,h,'rgba(210,223,242,'+rand()*.16+')');
      if(glass && !shop) {
        const roof=.5+.18*Math.sin(u*.32), top=ground+roof*3.2*floors;
        if(top>y) {
          rect(u,y,W,Math.min(h,top-y),'#55657555');
          for(let l=.3;l<Math.min(h-.2,top-y);l+=.8)
            rect(u+.13,y+l,W*.53,.32,'#3b496444');
        }
      }
      if(shop && !raw && id!==5) {
        const shelves=[16,19,316,319,317].includes(id)||(id===3 && x>L*.72);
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
  for(let i=0;i<bays;i++){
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
  if(!glass&&!raw&&!gallery&&!school)ledge(0,ground-.1,L,.16,piers?.87:.42,paint);

  for(let f=0;f<floors;f++){
    const y=ground+3.2*f;
    if(id===7||id===303||raw)rect(0,y,L,3.2,raw?'#393234':accent);
    for(let i=0;i<bays;i++){
      const u=i*bay, mid=u+bay*.5;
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
      const recessed=type==='loggia'?(id===318||i%3===1):deco?(i%3===0):id===3?i===0:type==='flats'&&i%4===2;
      if(recessed)rect(u+.09,y,bay-.18,3.11,grad(y,3.1,'#615348','#aba295'));
      if(school||piers||mirror||raw){
        const gap=id===313?bay*.29:glass?.025:raw?.08:piers?.24:.12;
        const h=glass||raw?3.14:piers?2.45:1.88;
        windowAt(u+gap,y+(3.2-h)*.51,bay-2*gap,h,false,false,false);
        if(id===313)for(let j=0;j<15;j++)rect(u+.41+j*(bay-.8)/15,y+.03,.075,.32,'#786954');
        if(raw||piers)box(u,y,.19,3.2,.37,paint);
      }else{
        const archway=type==='arches'||(deco&&f===floors-1);
        const w=Math.min(bay*.7,recessed?2.45:1.93);
        const count=id===19||id===304?2:1;
        for(let j=0;j<count;j++){
          windowAt(mid-w*.5+j*w/count,y+(recessed?.22:.78),w/count-.07,recessed?2.46:1.72,archway,false,!archway&&rand()<.4);
        }
        if(recessed)balcony(u+.04,y,bay-.08,id===318||id===306||id===300);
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
  // Soot under ledges, rain tracks and repairs, at stable world scale.
  for(let j=0;j<L*4;j++){
    const u=rand()*L,y=rand()*H;
    rect(u,y,.022+rand()*.13,rand()*1.72,'#452e2110');
  }
  for(let j=0;j<1800;j++)rect(rand()*L,rand()*H,.03+rand()*.12,.03,'#291e1514');
  shade(0,.81,L,.8,.10);
  panel(0,0,L,H,.045);
  const geo=new THREE.BufferGeometry();
  for(const [name,data,size] of [['position',vertices,3],['uv',uv,2],['color',colors,3]])
    geo.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
  geo.setIndex(indices);geo.computeVertexNormals();
  const map=new THREE.CanvasTexture(surface);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=PHONE?1:2;
  const material=spare??makeMaterial(sky);
  material.map=map;
  const mesh=new THREE.Mesh(geo,material);
  mesh.name='Casablanca · '+row[2]+' · '+id;
  mesh.rotation.y=Math.atan2(Z-z,x-X);
  mesh.position.set(X,0,Z);
  mesh.receiveShadow=true;mesh.renderOrder=4;
  return mesh;
}

function makeMaterial(sky){
  const material=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide});
  material.onBeforeCompile=s=>{
    s.uniforms.uReliefNight=sky.night;
    s.fragmentShader='uniform float uReliefNight;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      float glassMask = smoothstep(.015,.07,diffuseColor.b-diffuseColor.r);
      roughnessFactor=mix(.88,.22,glassMask);
      totalEmissiveRadiance+=uReliefNight*glassMask*vec3(.11,.065,.028);
    `);
  };
  return material;
}
