// 1003049r, Rue de Tiznit. Coordinates are relative to the academy
// façade. Keep clear of the central entrance and the public pavement.
export const bed=[[3.06,2.38],[7.38,2.38],[7.38,4.76],[2.26,7.31]];

export function gardenEdges(city){
  const dx=17.3/Math.hypot(17.3,8.5),dz=-8.5/Math.hypot(17.3,8.5);
  const corners=bed.map(([x,z])=>[-948.2+x*dx-z*dz,-1147+x*dz+z*dx]);
  for(let i=0;i<4;i++)city.addSolid(...corners[i],...corners[(i+1)%4],.07);
}
