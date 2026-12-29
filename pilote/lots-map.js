// The map hook runs after the original lots have their final keys, before
// collision walls and the roof index. Never remove by array index alone.
import {mapLincoln as original} from '../src/lincoln-map.js?game';
import {lots} from './lots.js';
export function mapLincoln(city){
  original(city);
  for(const [id,X,Z,seed,nx,nz,h,kind,tint,sign,ref,axis] of lots){
    const b=city.buildings[id],r=b?.rings[0];
    if(!r||b.skip||b.bare||b.seed*256!==seed||Math.round(r[0]*10)!==X||Math.round(r[1]*10)!==Z)continue;
    b.pilot={id,nx,nz,kind,paint:'#'+tint,sign,ref,axis,h};
    if(kind==='remove'){b.skip=true;continue}
    if(kind!=='tint')b.style=2;
    b.h=h;
  }
  // Most of the mapped divider is too thin for adult date palms.
  // Narrow the marked lanes without changing centre lines or connectivity.
  for(const e of city.edges){
    const p=e.path.at(e.len/2,{}),u=(p.x+2914)*.69+(p.z-2208)*.724;
    if(e.axis||e.w<9.5||u<0||u>960)continue;
    const cross=-(p.x+2914)*.724+(p.z-2208)*.69;
    if(Math.abs(cross+Math.max(0,u-450)*.112+5.5)<9&&Math.abs(.69*p.dx+.724*p.dz)>.985)
      e.w=Math.min(e.w,9.0);
  }
  // Passenger hall, mapped station boundary OSM 419553951. Height inferred.
  // Retain existing retail lots on the western half of the polygon.
  city.buildings.push({bare:true,style:-1,h:7.8,seed:0,rings:[
    Float32Array.of(-1077.5,4487.7,-1069.8,4490.4,-1055.7,4453.1,-1061.4,4451.0)]});
}
