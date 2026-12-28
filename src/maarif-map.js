// North is up the Zerktouni approach. The empty slot on the building map
// between the towers is the stepped podium, not a through street.
export function mapMaarif(city) {
  const west=city.buildings[3405], east=city.buildings[3446];
  if(west?.style!==-4 || east?.style!==-4 || west.rings[0].length!==8 || east.rings[0].length!==8)return;
  west.bare=east.bare=true;
  const podium={style:-1,h:10.8,bare:true,seed:0,color:'#e4ddcf',
    rings:[Float32Array.of(-1154.8,919.7,-1132.1,919.7,-1136.3,946,-1151.9,946.7)]};
  city.buildings.push(podium);
  city.maintowers={west,east,podium};
}
