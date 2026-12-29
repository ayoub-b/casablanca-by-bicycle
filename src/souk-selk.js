// Souk Selk on Bd d'Afghanistan, OSM 391064130. Retain the open square,
// not a single 9,637 m² extrusion. Carte.ma 2000779r–2000783r locates the
// awnings, arcade, pharmacy and central entrance. Heights are estimates.
// Basis along the road and inland, in metres from the east junction.
const dx=-.88792,dz=.46;
const point=(u,v)=>[-5233.4+dx*u-dz*v,2623.6+dz*u+dx*v];
const ring=pts=>Float32Array.from(pts.flatMap(p=>point(...p)));
const units=[
  // First rank within Microsoft 033112303 line 7695. Opposite rank and
  // pharmacy within the OSM polygon, leaving an 8.6 m opening between.
  [[19.52,23.2],[54.1,24.38],[53.9,31.12],[19.4,30.12]],
  [[63,21.9],[102.1,20.72],[102.25,28.2],[63.2,29.3]],
  [[102.35,20.71],[115.1,20.33],[115.23,27.78],[102.5,28.18]],
  // Interior stalls stand well back from the boulevard. Keep the centre
  // aisle free all the way through. MS lines 12544, 84837 and 107099.
  [[73.3,44.95],[81.9,46.13],[81.1,52],[72.7,50.89]],
  [[25.5,52.12],[35.3,52.47],[34.8,76.8],[25.1,76.41]],
  [[102.31,61.63],[107.68,61.72],[107.49,70.05],[102.19,69.91]],
  // Four small workshops. MS3 167053, 105208, 125298 and 24115.
  [[38.98,72.55],[55.67,74.18],[55.37,77.94],[38.65,76.37]],
  [[65.53,79.58],[100.44,82.25],[100.16,87.9],[65.1,85.5]],
  [[88.66,53.35],[99.73,57.47],[97.82,63],[86.6,58.74]],
  [[79.55,95.7],[89.93,96.13],[89.87,98.8],[79.48,98.32]],
  // The roofed aisles seen through the gate in 2000781r have no
  // separate footprints. Their depth and the rear return are inferred
  // within the mapped market, leaving the central passage 7.3 m wide.
  [[55.1,32.13],[55.1,69.85],[47.6,69.85],[47.6,32.13]],
  [[62.4,69.85],[62.4,30.85],[69.85,30.85],[69.85,69.85]],
  [[44.6,104.1],[77.55,104.1],[77.55,111.4],[44.6,111.4]]
];
const roof='#e6d9bc',wood='#876447',steel='#5a5351',green='#276947',charcoal='#35353c';
const cloth=['#ebe6cd','#8e3c44','#477071','#e1b273','#984268','#3c5180','#bbb9b0','#df614a'];

export function addSelk(city){
  if(!city.edges.some(e=>e.westLink&&Math.abs(e.pts[0]+5288.6)<.08&&
      Math.abs(e.pts[1]-2652.2)<.08))return;
  (city.ground.plaza??=[]).push([ring([[6.5,5],[122.2,4.7],[122.5,33.2],[112.6,33],
    [112.5,72],[21,81],[15.6,36],[6.9,35]])]);
  units.forEach((unit,i)=>{
    const b={style:2,rings:[ring(unit)],seed:(i*17+2)/256,h:i===2?4.7:i===12?5.4:i>2?3.7:4.15};
    b.selk=(...args)=>front(b,i,...args);
    city.buildings.push(b);
  });
  city.selkTrees=align;
}

// 2000779f, 80f and 83r. Reuse inferred trees on each side. The two
// additional Washingtonias flank the gap, never the arch's centre line.
function align(city,trees,start,omit,fans,lamps){
  let n=0;
  for(let i=start;i<trees.length;i++){
    const t=trees[i],x=t.x+5233.4,z=t.z-2623.6;
    if(Math.abs(x)>115||Math.abs(z)>68||omit.has(t))continue;
    const u=x*dx+z*dz,v=z*dx-x*dz;
    if(u<8||u>95||Math.abs(Math.abs(v)-4.45)>.34)continue;
    if(v<0){
      omit.add(t);
      fans.push({...t,s:.76,sz:.76,sy:.72+.08*Math.sin(u)});
      continue;
    }
    const s=[12.3,23.7,42.4,85.6].find(o=>Math.abs(o-u)<7);
    if(!s)continue;
    if(place(t,s))omit.add(t);
  }
  for(const s of [69.2,110.5])place(fans[fans.length-1],s);
  function place(t,s){
    if(!t)return;
    const [x,z]=point(s,8.52);
    if(!city.open(x,z,x,z,1.1)||city.clearance(x,z,2)<1.9||city.railed(x,z,3.8)||
       city.roof(x,z)||lamps.some(p=>(p.x-x)**2+(p.z-z)**2<6))return;
    fans.push({x,z,s:.78,sz:.78,sy:.84+.13*Math.cos(s),yaw:s*4,color:t.color});
    return ++n;
  }
}

function front(b,index,t,{wall,colour,lid,flat,fine}){
  const r=b.rings[0],H=b.h,seed=b.seed,x=r[0],z=r[1],L=Math.hypot(r[2]-x,r[3]-z);
  const a=(r[2]-x)/L,c=(r[3]-z)/L,at=(u,d)=>[x+a*u-d*c,z+c*u+d*a];
  function face(p,q,y,Y,col,style=8){
    if(!fine)wall(t,...p,...q,y,Y,H+.5,seed,style,colour(col));
  }
  const rect=(u,v,d,y,Y,col,style)=>face(at(u,d),at(v,d),y,Y,col,style);
  const deck=(u,v,d,e,y,col,up=1)=>{
    if(!fine)lid(t,[at(u,d),at(v,d),at(v,e),at(u,e)],y,colour(col),seed,up);
  };
  const vert=(u,d,y)=>{const [X,Z]=at(u,d);return [X,y,Z]};
  const quad=(p,q,R,S,tint,n=[c,0,-a])=>{
    if(fine)flat([...p,...q,...R,...S],n,colour(tint),seed);
  };
  const card=(u,v,d,y,Y,tint)=>quad(vert(u,d,y),vert(v,d,y),vert(v,d,Y),vert(u,d,Y),tint);
  const corners=units[index].map(p=>point(...p));
  for(let i=1;i<4;i++)face(corners[i],corners[(i+1)%4],0,H,roof);
  if(!fine)lid(t,corners,H,colour('#b69f7e'),seed,1);
  if(index===10||index===11){
    // Racks, cloth rolls and awnings facing the inner aisle.
    rect(0,L,0,0,H,'#392937');
    for(let i=0;i<9;i++){
      const u=i*L/9,v=(i+1)*L/9,k=(index+3*i)%8;
      rect(u,u+.16,-.05,0,H,wood);
      rect(u+.16,v,-.09,.06,.81,i%3?wood:steel);
      for(let j=0;j<4;j++)rect(u+.36+j*.84,u+1.09+j*.84,-.16,.83+.14*((i+j)%3),2.58,cloth[(k+j)%8]);
      quad(vert(u,-1.64,2.52),vert(v,-1.64,2.52),vert(v,0,3.54),vert(u,0,3.54),i%3?cloth[k]:'#e7d3b2',[c*.53,.85,-a*.53]);
      rect(u,v,-1.64,2.36,2.52,i%3?cloth[k]:cloth[0]);
    }
    return;
  }
  if(index>2){
    rect(0,L,0,0,H,roof);
    for(let i=0;i<2;i++)rect(.26+i*L/2,(i+1)*L/2-.26,-.04,.08,2.95,steel,4);
    return;
  }
  if(index===2){
    rect(0,L,0,0,H,roof);
    for(let i=0;i<3;i++)rect(.22+i*L/3,(i+1)*L/3-.22,-.06,.08,2.73,'#af997d',4);
    rect(0,L,-.18,2.73,H,green);
    deck(0,L,0,-.8,2.84,roof,-1);
    rect(0,L,-.8,2.68,2.87,green);
    if(fine)pharmacy(L,card);
    return;
  }
  const n=index?10:9,size=L/n;
  rect(0,L,0,3.07,H,roof);
  rect(0,L,-.08,H-.15,H,wood);
  deck(0,L,0,1.6,3.07,'#79644d',-1);
  deck(0,L,-.09,1.6,.09,'#b88d69');
  for(let k=0;k<=n;k++){
    const u=Math.max(0,k*size-.17),v=Math.min(L,k*size+.17);
    rect(u,v,0,0,3.08,k%5===1?'#99a28f':roof);
    if(k)face(at(u,1.6),at(u,0),0,3.07,wood);
    if(k===n)continue;
    face(at(v,0),at(v,1.6),0,3.07,wood);
    const q=v+size*.5-.17,j=k+index*9;
    rect(v,(k+1)*size-.17,1.6,0,3.07,j%5===0?'#82675b':charcoal,j%5===0?4:8);
    card(q-.92,q+.92,-.04,3.43,3.83,j%3===0?steel:'#b6b0a3');
    if(j%5!==0){
      // Folding table at the back of a shaded recess. Strips of hanging
      // textiles and small stacks of fabrics vary between open bays.
      rect(q-1.42,q+1.42,.27,.11,.86,wood);
      deck(q-1.44,q+1.44,.27,1.11,.86,'#c7ab8e');
      for(let m=0;m<5;m++){
        const d=q-1.36+m*.55;
        card(d,d+.5,.25,.6,.98+.08*Math.sin(j*m),cloth[(m+j)%8]);
        card(d,d+.48,1.09,1.24+.24*Math.cos(m*j),2.52,cloth[(j*3+2*m)%8]);
      }
    }
    if(index&&k>2)continue;
    if(j%3!==1){
      // Two-tone canvas on the projecting shop arms.
      const tint=j%4===0?'#c29863':j%4===1?'#476f56':'#eee5d7';
      const u=q-size*.46,v=q+size*.46;
      quad(vert(u,-1.85,2.51),vert(v,-1.85,2.51),vert(v,0,3.07),vert(u,0,3.07),tint,[c*.29,.957,-a*.29]);
      rect(u,v,-1.85,2.36,2.51,j%2?cloth[1]:roof);
    }else{
      // The pole is inside the existing stall footprint.
      rect(q-.045,q+.045,.1,.05,2.96,wood);
      const sector=(i,r,y)=>vert(q+r*Math.cos(i*Math.PI/4),.1+r*Math.sin(i*Math.PI/4),y);
      for(let m=0;m<8;m++){
        const color=m%2?cloth[(j+1)%8]:'#fae9cf';
        quad(sector(m,1.91,2.29),sector(m+1,1.91,2.29),sector(m+1,.18,2.95),sector(m,.18,2.95),color,[0,1,0]);
        quad(sector(m,1.91,2.18),sector(m+1,1.91,2.18),sector(m+1,1.91,2.29),sector(m,1.91,2.29),color);
      }
    }
  }
  if(index===0){
    // Portal seen head-on in 2000781r. Only the two edge piers reach the
    // ground, inside the occupied stalls. The opening remains traversable.
    // The arcade continues inward beneath strips of fabric suspended
    // between the side stalls. No posts on the walking line.
    const xyz=(u,v,h)=>{const [X,Z]=point(u,v);return [X,h,Z]};
    for(const [d,len,y,tint]of [[25.7,3.1,3.65,'#304d54'],[33,5,3.15,'#5d6b73'],
      [39.1,8,2.97,'#85585d'],[48,4.7,3.25,'#36545e'],[53.4,9,2.96,wood],[64.2,5,3.25,charcoal]]){
      const U=d<30?53.85:55.05,V=d<30?63.26:62.46;
      for(const [u,v,h,H]of [[U,58.1,y+.5,y],[58.1,V,y,y+.5]]){
        quad(xyz(u,d,h),xyz(v,d,H),xyz(v,d+len,H+.08),xyz(u,d+len,h+.08),tint,[0,-1,0]);
        quad(xyz(u,d,h-.13),xyz(v,d,H-.13),xyz(v,d,H),xyz(u,d,h),tint);
      }
    }
    if(!fine)lid(t,[[54,23.9],[63.2,21.84],[62.4,70.6],[55.1,70.6]].map(p=>point(...p)),.083,colour('#897667'),seed,1);
    const A=point(53.66,24.45),B=point(63.48,22.15),C=point(63.61,29.21),D=point(53.53,30.9);
    face(A,B,5.08,5.81,roof);
    face(B,C,5.08,5.81,sandstone);
    face(C,D,5.08,5.81,roof);
    face(D,A,5.08,5.81,sandstone);
    for(const dir of [1,-1])if(!fine)lid(t,[A,B,C,D],dir>0?5.81:5.08,colour(dir>0?roof:'#9b866e'),seed,dir);
    for(const [u,v]of [[53.56,24.49],[63.47,22.22]]){
      face(point(u-.21,v),point(u+.21,v),H,5.08,roof);
      face(point(u+.21,v),point(u+.21,v+.5),H,5.08,sandstone);
      face(point(u-.21,v+.5),point(u-.21,v),H,5.08,sandstone);
    }
  }
}

const sandstone='#c6ad8c';
// 2000783r. Upright block capitals on the green fascia. The letters below
// the cornice are too small in the source to identify, so remain unlabelled.
function pharmacy(L,bar){
  const glyphs={
    P:'111101111100100',H:'101101111101101',A:'010101111101101',
    R:'110101110101101',M:'101111111101101',C:'111100100100111',
    I:'111010010010111',E:'111100110100111',D:'110101101101110',
    U:'101101101101111'
  };
  let u=(L+19*.578)*.5;
  for(const ch of 'PHARMACIE DU MARCHE'){
    const bits=glyphs[ch];
    if(bits)for(let y=0;y<5;y++)for(let x=0;x<3;x++){
      if(bits[y*3+x]!=='1')continue;
      const left=u-x*.134,bottom=3.35+(4-y)*.166;
      bar(left-.14,left,-.25,bottom,bottom+.17,'#fff5ce');
    }
    u-=.578;
  }
}
