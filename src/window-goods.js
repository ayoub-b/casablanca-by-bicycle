// Merchandise in shallow display cases. Keep silhouettes inside their bay,
// just in front of the glass, with an uninterrupted gap across the door.
export function windowGoods(shop,{block,panel,quad,inner,entry,doorW,ceramic}){
  const {kind,seed,name,base,trim}=shop;
  if(!['cafe','eat','bakery'].includes(kind))return;
  let state=Math.imul(seed,0x9e3779b9);
  const rand=()=>((state=Math.imul(state,1664525)+1013904223)>>>0)/4294967296;
  const pick=a=>a[Math.floor(rand()*a.length)];
  const gold='#ce9952',milk='#f3e7d0',cedar='#78422c',dark='#341f19';
  const blue='#277880',rust='#ba5633',z=.29;
  const patisserie=kind==='bakery',coffee=kind==='cafe';
  const bays=[];
  for(const d of [-1,1]){
    const a=entry+d*doorW/2,w=Math.abs(inner*d/2-a);
    if(w<.94)continue;
    const n=Math.max(1,Math.round(w/1.95));
    for(let i=0;i<n;i++)bays.push({x:a+d*w*(i+.5)/n,w:w/n-.21});
  }

  // Faceted front half of a turned vessel. Eight triangles per ring.
  function ring(x,y,r,R,h,color){
    const edge=(a,r,y)=>[x+Math.sin(a)*r,y,z+Math.cos(a)*r];
    for(let i=-2;i<2;i++){
      const a=i*Math.PI/4,b=(i+1)*Math.PI/4;
      quad(edge(a,r,y),edge(b,r,y),edge(b,R,y+h),edge(a,R,y+h),color);
    }
  }
  function plant(x,y,size){
    const h=size*.36;
    ring(x,y,.086,.14,h, pick([rust,blue,base,milk]));
    ring(x,y+h-.056,.148,.148,.055,gold);
    ring(x,y+h,.138,.005,.006,dark);
    for(let i=0;i<13;i++){
      const d=(i%2?1:-1),span=d*(.048+rand()*.237);
      const H=size*(.87-.8*Math.abs(span)-rand()*.26),u=y+h;
      const t=z+.02+.062*rand(),w=.021+rand()*.035;
      const p=[x+span*.07,u,t],q=[x+span,u+.84*H,t+.068];
      const l=[x+span*.46-w,u+H*.66,t+.041],r=[l[0]+2*w,l[1],l[2]];
      const m=[x+span*.46,u+H*.66+.02,t+.079];
      quad(p,m,q,l,pick(['#254327','#547037','#335a38']));
      quad(p,r,q,m,pick(['#748f41','#809948','#55904c']));
    }
  }
  function stand(x,w,h){
    const y=.598+h;
    block(x,y-h/2,.205,w-.084,h,.218,cedar);
    panel(x,y-h/2,.317,w-.124,h-.052,base,ceramic);
    block(x,y,.27,w,.052,.354,pick([trim,milk,gold]));
    panel(x,y-.043,.34,w,.033,dark);
    return y+.026;
  }
  function tagine(x,y,color,k){
    ring(x,y,.099,.156,.064,color);
    ring(x,y+.064,.159,.159,.028,gold);
    ring(x,y+.092,.148,.032,.205*k,color);
    ring(x,y+.092+.205*k,.028,.042,.049,dark);
    ring(x,y+.152,.115,.104,.019,milk);
  }
  function coffeePot(x,y){
    ring(x,y,.096,.134,.137,blue);
    ring(x,y+.137,.134,.08,.102,blue);
    ring(x,y+.239,.093,.027,.059,gold);
    ring(x,y+.298,.031,.023,.042,dark);
    quad([x+.081,y+.039,z],[x+.282,y+.288,z],[x+.24,y+.28,z],[x+.088,y+.165,z],gold);
    for(let j=0;j<3;j++){
      const handle=a=>[x-.098-.113*Math.sin(a),y+.134+.099*Math.cos(a),z];
      const a=j*Math.PI/3,b=(j+1)*Math.PI/3;
      const p=handle(a),q=handle(b);
      quad(p,q,[q[0]+.02,q[1],z+.02],[p[0]+.02,p[1],z+.02],gold);
    }
  }
  function cup(x,y,k){
    ring(x,y,.084,.093,.024,milk);
    ring(x,y+.024,.049,.067,.088*k,trim);
    ring(x,y+.024+.088*k,.063,.003,.001,dark);
    panel(x+.072,y+.069,z+.04,.031,.046,trim);
  }
  function sweets(x,y,n,m){
    const flavors=['#dfa263','#713620','#f2cb8c','#9eab54','#ca6741',milk];
    for(let k=0;k<m;k++)for(let j=0;j<n-k;j++){
      const dx=x+(j-(n-k-1)*.5)*.177,u=y+.108*k;
      block(dx,u+.054,.286,.155,.108,.192,pick(flavors));
      panel(dx,u+.057,.384,.156,.019,j%2?milk:dark);
    }
  }
  function parcels(x,y){
    for(let i=0;i<3;i++){
      const dx=x+(i-1)*.326,h=.16+rand()*.15;
      block(dx,y+h*.5,z,.307,h,.252,pick([cedar,blue,rust,base]));
      panel(dx,y+h*.5,.418,.04,h,gold);
      panel(dx,y+h-.047,.42,.307,.022,trim);
    }
  }
  function card(x,y){
    block(x,y+.193,.224,.348,.386,.052,cedar);
    panel(x,y+.193,.252,.315,.35,dark);
    panel(x,y+.305,.255,.211,.024,gold);
    for(let j=0;j<5;j++){
      panel(x-.054,y+.256-j*.044,.256,.11+.066*rand(),.013,trim);
      panel(x+.095,y+.256-j*.044,.256,.04,.013,trim);
    }
  }

  // Vary the display rhythm without covering the entire shopfront.
  const start=Math.floor(rand()*bays.length);
  for(let i=0;i<Math.min(bays.length,4);i++){
    const {x,w}=bays[(start+i)%bays.length];
    const span=Math.min(w,1.58);
    if(i===0&&/organic kitchen/i.test(name)){
      const y=stand(x,span,.16);
      for(let j=0;j<9;j++){
        const c=j<4?'#ec9a24':'#9eac45',u=x+(j%5-2+(j>4?.5:0))*.198;
        const v=y+.148*(j>4);
        ring(u,v,.054,.107,.116,c);
        ring(u,v+.116,.107,.034,.077,c);
        ring(u,v+.193,.028,.01,.034,'#526035');
      }
      for(let j=0;j<2;j++)block(x,y+.046+j*.085,.403,1.06,.049,.03,cedar);
    }else if(i===1){
      const d=rand()>.5?1:-1;
      plant(x+d*span*.237,.60,.78+rand()*.24);
      if(w>1.17)plant(x-d*span*.212,.60,.49+rand()*.18);
    }else if(i===0){
      const y=stand(x,span,.17+rand()*.14);
      if(patisserie){
        sweets(x,y,Math.min(7,Math.floor(span/.18)),2);
      }else if(coffee){
        coffeePot(x,y);
        for(const d of [-1,1])cup(x+d*.34,y,1+rand());
        if(span>1.32)cup(x-.556,y,1.21);
      }else if(/tajine|cantine|maroc|salut casa|tradition|mounia|casa jose|tunisiano/i.test(name)){
        for(let j=-1;j<=1;j++)tagine(x+j*.347,y,[blue,rust,base][j+1],.86+rand()*.39);
      }else{
        card(x,y);
        for(const d of [-1,1]){
          const u=x+d*.378;
          for(let j=0;j<3;j++)ring(u,y+.038*j,.104,.153,.037,j===1?base:milk);
          ring(u,y+.114,.148,.005,.001,milk);
        }
      }
    }else if(i===2){
      const y=stand(x,span*.88,.12+rand()*.135);
      if(patisserie)parcels(x,y);
      else if(coffee)sweets(x,y,5,2);
      else{
        coffeePot(x-.18,y);
        card(x+.285,y);
      }
    }else{
      plant(x,.60,.58+rand()*.39);
    }
  }
}
