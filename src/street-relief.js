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

function build({row,x,z,X,Z,h:H},sky,spare){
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
  const portrait=id===791||id===502||id===837||id===796||
    [514,541,593,635,646,667,691,717,739,841].includes(id);
  if(portrait){
    const lime='#f9f6ec',aluminium='#d9dad5';
    function panes(a,y,w,h,n,frame=aluminium,top='#bcd0de',base='#677788'){
      rect(a-.075,y-.065,w+.15,h+.13,frame);
      rect(a,y,w,h,grad(y,h,top,base));
      const d=w/n;
      for(let j=0;j<n;j++){
        const u=a+d*j;
        rect(u,y,d,h*(.12+.1*rand()+.17*Math.abs(Math.sin(.42*u))),'#38434e50');
        rect(u,y,d,h,'rgba(250,238,218,'+rand()*.17+')');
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
