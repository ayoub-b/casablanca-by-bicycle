// The Mahkama occupies a whole block. Retain the surveyed street edges for
// routing and the narrow lane shared with its western neighbour.
export function mapHabous(city) {
  const b=city.buildings[11681],r=b?.rings[0];
  if(r?.length!==22 || Math.abs(r[18]-1278)>.1 || Math.abs(r[21]-1888.5)>.1)return;
  city.mahkama=Object.assign(b,{bare:true,style:-1,h:17.2,color:'#e6d5bd'});
}
