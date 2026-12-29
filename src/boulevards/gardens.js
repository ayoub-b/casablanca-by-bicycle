// Abdelkrim El Khattabi, Carte.ma 1003681–1003703 and 1003756–1003768.
// Keep the existing tree batches, collision setup and common random stream.
// The end of the planted divider is determined by the two road edges.
export function gardens(city,trees,palms,talls,lamps,colors,hedges,flat=[],reserved=()=>false){
  const rows=[],near=(x,z)=>(x>-4920&&x<-4760&&z>1860&&z<1975)||
    (x>-4310&&x<-4090&&z>1510&&z<1690)||(x>-2470&&x<-2280&&z>745&&z<860);
  for(const row of [trees,flat,palms,talls,lamps])for(const t of row){
    if(!near(t.x,t.z))continue;
    const broad=row===flat||row===trees;
    rows.push([t.x,t.z,row===lamps?1.45:4.8]);
    if(!broad)continue;
    const q=city.nearestStreet(t.x,t.z,e=>e.axis?.id==='khattabi',30);
    if(!q||q.d<q.edge.w/2+.42||q.d>q.edge.w/2+4.35||city.clearance(t.x,t.z,3)<2.7)continue;
    // Mature crowns leave the original trunks in place.
    t.s=Math.max(t.s,row===flat?1.24:1.34);
    t.sz=Math.max(t.sz||0,row===flat?1.34:1.38);
    t.sy=Math.max(t.sy||0,1.14);
  }
  for(const list of [city.crossings,city.signals,city.stops])for(const [x,z]of list)
    if(near(x,z))rows.push([x,z,5.5]);
  function free(x,z,bed=false){
    if(reserved(x,z)||city.roof(x,z)||city.railed(x,z,3.5)||city.clearance(x,z,1.85)<1.85)return false;
    for(const [u,v,r]of rows)if((u-x)**2+(v-z)**2<(bed&&r===4.8?4:r*r))return false;
    return true;
  }

  // The south pavement at 1003699 also carries mapped footpath 10649.
  // Roots go on its garden side, leaving the full 2.4 m walking strip.
  // Positions follow the normal to the measured carriageway at 8.8 m.
  for(const [x,z]of [
    [-4228.33,1587.5],[-4284.85,1637.83],[-4276.75,1634.4],[-4268.64,1630.98],
    [-4260.54,1627.55],[-4252.43,1624.12],[-4244.33,1620.7],[-4236.22,1617.27],
    [-4228.11,1613.85],[-4220.01,1610.42],[-4211.9,1607.0],[-4188.24,1594.09],
    [-4173.32,1586.7],[-4141.8,1571.03],[-4138.92,1545.9],[-4154.78,1553.53],
    [-2392.71,822.75],[-2320.05,807.25],
  ]){
    if(!free(x,z)||!city.open(x,z,x,z,.52))continue;
    const q=Math.abs(Math.sin(x*12.9+z*78.2));
    trees.push({x,z,s:1.23+.13*q,sz:1.28+.14*q,sy:1.09+.12*q,yaw:5*q,color:colors[Math.floor(q*23)%colors.length]});
  }
  // Actual room between the two lanes at 1003683l. The next two stretches
  // have overlapping mapped carriageways, so their median stays clear.
  for(const [x0,z0,yaw]of [[-4898.63,1947.17,1.10516],[-4823.85,1909.3,1.0674]]){
    const dx=Math.sin(yaw),dz=-Math.cos(yaw);
    for(let i=0;i<20;i++){
      const x=x0+dx*2.05*i,z=z0+dz*2.05*i;
      if(!free(x,z,true)||!city.open(x-dx*1.72,z-dz*1.72,x+dx*1.72,z+dz*1.72,.59))continue;
      hedges.push({x,z,s:.66,sy:.76+.07*Math.sin(x),sz:2.12,yaw});
    }
  }
}

// Clear the two deck approaches before both collision registration and
// crown generation. Do not leave a solid trunk behind an invisible tree.
export function clearStructures(omit,...rows){
  for(const row of rows)for(const t of row){
    if((t.x+867)**2+(t.z-3814)**2<36){omit.add(t);continue}
    if(t.x<740||t.x>1020||t.z<2850||t.z>3160)continue;
    const across=.805*(t.x-939)-.593*(t.z-3085);
    const along=-.593*(t.x-939)-.805*(t.z-3085);
    if(along> -74&&along<235&&across> -22&&across<9&&
        (Math.abs(across+6.9)>1.3||Math.abs(along)<12||Math.abs(along-113)<14))
      omit.add(t);
  }
}
