import {Path} from '../city.js';
import {paths} from './lots.js';
export function parkBoulevards(city,colors,cars,taxi){
  const road=new Path(paths.ghandi.flat());
  for(const [start,end,offset] of [[16,435,6.45],[553,919,6.37],[22,178,-17.35]]){
    for(let i=start;i<end;i+=7){
      if((i*37)%11<4)continue;
      const p=road.at(i,{}),{dx,dz}=p,x=p.x-dz*offset,z=p.z+dx*offset;
      if([-2,0,2].some(u=>{
        const X=x+dx*u,Z=z+dz*u,q=city.nearestStreet(X,Z,()=>true,30);
        return !q||q.d<q.edge.w*.5+1.04||city.clearance(X,Z,1.4)<1.17||city.roof(X,Z);
      }))continue;
      const face=Math.sign(offset);
      cars.push({x,z,model:i%3?'hatch':'sedan',s:.92,yaw:Math.atan2(dx*face,-dz*face),color:colors[(i*3+1)%colors.length]});
      city.addSolid(x-1.24*dx,z-1.24*dz,x+1.24*dx,z+1.24*dz,.81);
    }
  }
  // Align a petit taxi with the pumps, leaving the two central columns clear.
  for(const [x,z,dx,dz] of [[1024,3162,.88,-.47],[970,3172,-.81,.59]]){
    if([-2,0,2].some(u=>city.clearance(x+dx*u,z+dz*u,1.2)<.94||city.roof(x+dx*u,z+dz*u)))continue;
    cars.push({x,z,model:'taxi',s:.96,yaw:Math.atan2(dx,-dz),color:taxi});
    city.addSolid(x-1.27*dx,z-1.27*dz,x+1.27*dx,z+1.27*dz,.81);
  }

}

// Shared road material keeps the service lanes and station aprons at road
// level. No overlay image or additional texture is requested.
export function paintBoulevards(city,L){
  for(const [x,z,dx,dz,w,d] of [[1024,3162,.47,.88,12,12],[970,3172,.81,-.59,12,12],[-1050,4476,.354,-.935,24,11]]){
    L.road.ribbon([x-dx*w,z-dz*w,x+dx*w,z+dz*w],d);
  }
  const road=new Path(paths.ghandi.flat());
  for(const [a,b]of [[15,184],[211,434],[552,911]]){
    const pts=[];
    for(let m=a;m<=b;m+=4){
      const p=road.at(m,{});pts.push(p.x-5.8*p.dz,p.z+5.8*p.dx);
    }
    L.road.ribbon(pts,1.63);
  }
}

// The photographed row is on the divider between the two carriageways.
// Use the game's own crown, trunk and distance buffers.
export function boulevardRows(city,lamps,trees,flat,palms,talls,colors){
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
      if(!tall)(city.boulevardPalms??=[]).push(row.at(-1));

    }
  }

}
