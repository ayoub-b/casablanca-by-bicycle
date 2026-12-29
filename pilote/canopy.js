// Allocate the existing low-detail tree budget to the larger median rows.
// Bark and full leaf geometry remain at street distance.
import {treeBands as standard} from '../src/tree-bands.js?game';
export {matchGroves} from '../src/tree-bands.js?game';
export function treeBands(...args){

  const items=args[1];
  args[1]=items.filter(t=>{
    if(Math.hypot(t.x+867,t.z-3814)<6)return false;
    if(t.x<740||t.x>1020||t.z<2850||t.z>3160)return true;
    const across=.805*(t.x-939)-.593*(t.z-3085);
    const along=-.593*(t.x-939)-.805*(t.z-3085);
    return !(along> -74&&along<235&&across> -22&&across<9&&
        (Math.abs(across+6.9)>1.3||Math.abs(along)<12||Math.abs(along-113)<14));
  });
  const [near,mid,far]=standard(...args);
  near.max=mid.min=Math.min(near.max,34);
  mid.max=far.min=Math.min(mid.max,115);
  far.max=Math.min(far.max,690);
  return [near,mid,far];
}
