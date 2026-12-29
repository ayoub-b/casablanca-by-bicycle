// Peripheral streets use short, disconnected sections of safe pavement.
// The traffic estimate includes both carriageways and streets without
// a walkable edge. Reserve eight metres per walker on average in that area.
export function walkingCapacity(city,p,want){
  const W=city.walks;
  if(!city.atlas||!W?.cells||want<12)return want;
  let left=want*8;
  const i0=Math.floor((p.x-100)/40),i1=Math.floor((p.x+100)/40);
  const j0=Math.floor((p.z-100)/40),j1=Math.floor((p.z+100)/40);
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){
    const links=W.cells.get(i*4096+j);
    if(!links)continue;
    for(const id of links){
      const a=W.a[id]*2,b=W.b[id]*2;
      const x=(W.pts[a]+W.pts[b])*.5-p.x,z=(W.pts[a+1]+W.pts[b+1])*.5-p.z;
      if(x*x+z*z>10000)continue;
      left-=W.length(id);
      if(left<=0)return want;
    }
  }
  return Math.max(0,Math.round(want-left/8));
}

// Never join a stationary shopper, a conversation, a crossing or somebody
// turning a corner. A pair is a short shared walk, not a shared identity.
function join(q,other,city,X,Z){
  if(other.standing||other.order||other.stroll||other.paid||other.wait||
     other.link!==q.link||other.keep<.29||other.who===q.who||
     other.s<.8||other.len-other.s<1||other.notice||other.brushed)return false;
  const s=other.s-.24-(q.ph%1)*.25;
  const keep=-.43;
  const g=city.walks.pts, x=g[other.from*2]+other.dx*s-other.dz*keep;
  const z=g[other.from*2+1]+other.dz*s+other.dx*keep;
  // Everyone else is at least 1.9 m from the candidate point. Keep
  // at least .8 m of that clearance when stepping alongside a friend.
  if((x-X)**2+(z-Z)**2>1.21)return false;
  if(city.clearance(x,z,.4)<.37||city.clearance(x+other.dx,z+other.dz,.4)<.37)return false;
  q.from=other.from;q.to=other.to;q.dx=other.dx;q.dz=other.dz;q.s=s;
  q.X=x;q.Z=z;q.keep=keep;
  q.stroll=other;other.stroll=q;
  return true;
}

export function part(q){
  const other=q.stroll;
  if(!other)return;
  q.stroll=other.stroll=null;
  if(q.keep<0)q.keep=.17;
  if(other.keep<0)other.keep=.17;
}

// Reuse the two-metre neighbour grid. Reserve the spot now so subsequent
// walkers on this frame also see it. No retry loop or whole-crowd search.
export function placeWalker(life,q,X,Z){
  const cells=life.footways;
  const key=Math.floor(X/2)*65536+Math.floor(Z/2);
  let neighbour;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    for(let o=cells.get(key+i*65536+j);o;o=o.behind){
      if(o.off||o===q)continue;
      const a=X-o.X,b=Z-o.Z;
      if(a*a+b*b>3.61)continue;
      if(neighbour||o.standing)return false;
      neighbour=o;
    }
  }
  const seed=life.r();
  if(neighbour){
    if(seed>.68||!join(q,neighbour,life.city,X,Z))return false;
  }else{
    q.keep=.04+seed*.39;
    q.X=X-q.dz*q.keep;q.Z=Z+q.dx*q.keep;
    if(life.city.clearance?.(q.X,q.Z,.36)<.33)return false;
  }
  const finalKey=Math.floor(q.X/2)*65536+Math.floor(q.Z/2);
  q.behind=cells.get(finalKey);
  cells.set(finalKey,q);
  q.spacing=.89+.56*seed;
  q.glance=life.time.value+(q.stroll?1.25:0)+seed*.85;
  return true;
}

// The partner's actual progress, not the animation clock, sets the pace.
// Break the pair when either leaves the pavement or is needed elsewhere.
export function together(q,over,t,near){
  const o=q.stroll;
  const x=o.X-q.X,z=o.Z-q.Z;
  if(over||q.wait||o.off||o.order||o.wait||o.brushed||q.brushed||
      q.dx*o.dx+q.dz*o.dz<.85||x*x+z*z>3.24){
    part(q);return 1;
  }
  const lag=x*q.dx+z*q.dz+(q.keep<0?-.32:.32);
  if(near&&t>q.glance){
    q.glance=t+3.1+(q.face%5)*.51;
    q.watch=t+.62+.19*(q.who%4);
  }
  return ((q.pace+o.pace)*.5+Math.max(-.27,Math.min(.27,lag*.55)))/q.pace;
}
