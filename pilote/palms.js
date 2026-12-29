import {avenueRows as original} from '../src/avenue-trees.js?game';
import {paths} from './lots.js';
import {Path} from '../src/city.js';
export {clearCorner,palmRows,fanHeads} from '../src/avenue-trees.js?game';
// The photographed row is on the divider between the two carriageways.
// Use the game's own crown, trunk and distance buffers.
export function avenueRows(...args){
  const [city,,lamps,trees,flat,palms,talls,,colors]=args;
  const plant=original(...args);
  for(const [key,lo,hi,spacing,offset] of [
    ['ghandi',12,445,10,-5.14],['ghandi',550,939,11,-5.46],
    ['mars',142,265,24,-5.25],['mars',365,708,31,-6.92],['mars',820,997,24,-6.5]
  ]){
    const route=new Path(paths[key].flat());
    for(let d=lo;d<hi;d+=spacing){
      const p=route.at(d,{}),x=p.x-p.dz*offset,z=p.z+p.dx*offset;
      const q=city.nearestStreet(x,z,()=>true,30);
      if(!q||q.d<q.edge.w*.5+.15||city.railed(x,z,3)||city.clearance(x,z,.6)<.5)continue;
      if([lamps,trees,flat,palms,talls].some(row=>row.some(o=>Math.abs(o.x-x)<2.1&&Math.abs(o.z-z)<2.1)))continue;
      const tall=key==='mars',row=tall?talls:palms;
      row.push({x,z,s:tall?.75:1.04,sy:tall?.85:1.28+.09*Math.sin(d),sz:tall?.76:1.08,yaw:d*3.1,color:colors[d%colors.length]});
      if(!tall)(city.pilotPalms??=[]).push(row.at(-1));
      city.addSolid(x-.04,z,x+.04,z,.25);
    }
  }
  return plant;
}
