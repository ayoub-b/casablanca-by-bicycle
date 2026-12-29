import {apart} from './city.js';
import {cobbled} from './lane-paint.js';

// Follow the order of the ribbons in ground.js. The nearest centreline is
// insufficient at a junction: a footpath can cross a much wider avenue.
// A disconnected local road still has a visible surface under the wheel.
export function tyreSurface(city,x,z){
  let surface;
  city.streets.near(x,z,30,q=>{
    if(surface==='asphalt')return;
    const e=q[0],i=q[1],p=e.pts;
    const d=apart(x,z,p[i-2],p[i-1],p[i],p[i+1])-e.w*.5;
    if(d<=0&&e.kind<=5){
      surface=cobbled(city,e)?'setts':'asphalt';
    }else if(!surface&&d<=(e.side||0)+.4){
      surface='paving';
    }
  });
  return surface||((x+1150)**2+(z+1300)**2<260**2||(x-95)**2+(z-385)**2<90**2?'paving':'dirt');
}
