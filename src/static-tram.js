// Passive infrastructure for optional network rides. Keep this data separate
// from city.trams: adding tracks there would start vehicle and audio loops.
// Derived from OpenStreetMap contributors (ODbL), Casablanca T1–T4 route
// relations and stop positions. Surface routes only, both directions, cut
// around roads, buildings and existing tram lines. On T1, both tracks at
// Zefzaf and one at Chouhada are adjusted to fit the mapped median.
// Platform lengths are estimates, trimmed at crossings.
export function trackwork([tracks,platforms],path){
  function local(x,z,margin){
    for(let i=0;i<path.length;i++){
      const p=path[i];
      if((x-p[0])**2+(z-p[1])**2<(p[2]+margin)**2)return true;
    }
    return false;
  }
  const runs=[],stops=[];
  for(const [route,way,bed,p] of tracks){
    if(!local(p[0]/10,p[1]/10,150))continue;
    const pts=new Float32Array(p.length);
    let x=0,z=0;
    for(let i=0;i<p.length;i+=2){
      pts[i]=(x+=p[i])/10;pts[i+1]=(z+=p[i+1])/10;
    }
    runs.push({route,way,bed,pts});
  }
  for(const [route,node,p] of platforms){
    if(local(p[0]/10,p[1]/10,60))stops.push({route,node,p});
  }
  return {runs,stops};
}

// Call just before the existing tramway pass in buildGround.
export function trackPaint(study,L){
  if(!study)return;
  for(const {pts,bed} of study.runs){
    if(bed){
      L.edge.ribbon(pts,1.76);L.bed.ribbon(pts,1.61);
    }
    for(const o of [-.718,.718]){
      L.slot.ribbon(pts,.065-o,.065+o);
      L.rail.ribbon(pts,.031-o,.031+o);
    }
  }
}

// Call in buildTramway before scatter creation. These are passive visuals,
// never registered as solids, moving trains, navigation targets or sound.
export function trackStops(city,decks,shelters,masts,line){
  const study=city.atlas?.trackwork||city.outerTracks;
  if(!study)return;
  // Share the existing tree and lamp exclusion index, after traffic setup.
  const reserve=(a,b,c,d)=>city.lines.addSegment(a,b,c,d,[a,b,c,d]);
  for(const {pts} of study.runs){
    for(let i=2;i<pts.length;i+=2)reserve(pts[i-2],pts[i-1],pts[i],pts[i+1]);
  }
  study.reservePlatforms?.(reserve);
  for(const {p} of study.stops){
    let contact;
    for(let i=0;i<p.length;i+=3){
      const x=p[i]/10,z=p[i+1]/10,yaw=p[i+2]/1000;
      const place={x,z,yaw,s:.70,sy:1,sz:1};
      const u=Math.cos(yaw),v=Math.sin(yaw);
      // The slab is 1.68 x 4.06 m. Its track-facing edge is on the left.
      const point=(a,b,h)=>[x+a*u+b*v,h,z+a*v-b*u];
      const edge=(b,h)=>point(.76,b,h);
      decks.push(place);
      reserve(x-2*v,z+2*u,x+2*v,z-2*u);
      const n=p.length/3,m=i/3;
      if(n>=6&&(m===Math.floor(n/2)||n>=12&&m===2)){
        shelters.push({...place,y:.28,sz:.90,s:.58});
      }
      // The short wire span belongs to this platform only. Keep both
      // supports inside the checked slab and outside the shelter roof.
      if(n>=6&&(m===1||m===n-2)){
        const [mx,,mz]=point(.65,0,0),tip=point(-2.33,0,5.55);
        masts.push({x:mx,z:mz,y:.28,yaw,s:.72,sy:.89,sz:.72});
        line(point(.65,0,6.82),tip);
        line(point(.65,0,5.55),tip);
        if(contact)line(contact,tip);
        contact=tip;
      }
      // Retain clear approaches at both ends. Two rails, posts and cross
      // braces share the overhead-wire line batches rather than solid bars.
      if(m===0||m===n-1)continue;
      for(const h of [.46,1.04,1.21,1.25])line(edge(-2,h),edge(2,h));
      for(let b=-2;b<2;b+=2){
        line(edge(b,.28),edge(b,1.25));
        line(edge(b,.46),edge(b+2,1.04));line(edge(b,1.04),edge(b+2,.46));
      }
      if(m===n-2)line(edge(2,.28),edge(2,1.25));
    }
  }
}
