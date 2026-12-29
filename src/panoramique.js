// 3004420–26 and side views 3004421l / 3004423l. Only the six procedural
// dates on this grassy bed. Keep mapped trees, kerbs, lamps, pedestrian
// links and existing random streams, including the alternating ficus forms.
const row=[[1342.79,4643.58,0],[1328.30,4648.13,.34,1329.29,4647.814],[1313.91,4652.64,.40],
  [1299.17,4657.34,0],[1284.18,4662.12,.35],[1268.27,4667.20,0]];
export function panoramicBeds(city,palms,first,trees,hedges){
  let found=false;
  for(let i=palms.length-1;i>=first;i--){
    const t=palms[i];
    if(t.x<1268||t.x>1343||t.z<4643||t.z>4668)continue;
    const slot=row.find(([x,z])=>Math.abs(t.x-x)<.01&&Math.abs(t.z-z)<.01);
    if(!slot)continue;
    found=true;
    palms.splice(i,1);
    const [,,span,x,z]=slot;
    if(x!=null&&city.open(x,z,x,z,.68,2)&&city.clearance(x,z,2)>1.9)
      Object.assign(t,{x,z});
    if(span)trees.push({...t,s:span,sy:.58+.09*Math.sin(t.yaw),sz:span*.94});
  }
  if(!found)return;
  // Two clipped beds centred on the planted strip between crossings.
  for(const [x,z,height]of [[1336.62,4645.516,.46],[1333.62,4646.456,.48],[1332.28,4646.877,.49]]){
    if(!city.open(x-.64,z+.2,x+.64,z-.2,.49,2)||city.clearance(x,z,2)<1.9)continue;
    hedges.push({x,z,s:.62,sy:height,sz:1.41,yaw:1.267});
  }
}
