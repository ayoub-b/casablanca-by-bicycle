// Site-specific street furniture. Local +X follows the facade, +Z faces out.
// These are the surfaces you see from the service lanes. The riding graph
// remains at grade, so a railing never spans the entrance to a through lane.
import {apart} from './city.js';
import {Shape} from './kit.js';

function gallery(){
  const s=new Shape();
  const box=(x,y,z,w,h,d,color)=>s.box(w,h,d,{at:[x,y,z],color});
  // One shaded bay with a stepped pier, a travertine cornice and a pendant.
  box(0,3.55,.83,4.01,.36,1.81,'#d7c6ab');
  box(0,3.77,.91,4.01,.10,1.89,'#fff0d6');
  box(0,3.33,1.62,4.01,.14,.24,'#ad987c');
  box(1.81,1.75,1.43,.37,3.21,.41,'#eee3ce');
  box(1.81,.49,1.43,.40,.98,.44,'#563c34');
  box(1.81,1.01,1.43,.43,.075,.47,'#382c27');
  box(1.81,3.16,1.43,.49,.21,.53,'#d0bfa5');
  box(1.81,3.02,1.43,.43,.07,.45,'#ad937c');
  box(0,3.21,.88,.025,.36,.025,'#40352d');
  box(0,2.95,.88,.20,.27,.20,'#c99762');
  for(const y of [2.81,3.09])box(0,y,.88,.24,.048,.24,'#48382e');
  return s.build();
}
function transoms(){
  const s=new Shape();
  const face=(x,y,z,w,h,color,tint=0)=>s.box(w,h,.044,{at:[x,y,z],color,tint});
  face(0,1.55,.042,3.83,3.1,'#443933');
  face(0,1.46,.071,3.52,2.85,'#24363a');
  face(0,2.71,.133,3.50,.38,'#718180');
  face(0,2.99,.186,3.68,.22,'#bb9667');
  for(const x of [-.79,.79]){
    face(x,1.47,.125,.062,2.86,'#ab865a');
    face(x,1.22,.171,.033,.42,'#e1ba7d');
  }
  face(0,.27,.14,3.53,.54,'#584235');
  for(const y of [.10,.58,2.49])face(0,y,.17,3.54,.064,'#9b7955');
  return s.build();
}
// Locations refer to surveyed edges, not arbitrary repeats at regular
// intervals along the boulevard. Exclude every named bay from the infill.
const arcades=[
 [12091,1674.3,185.8,1731.6,188,.46],
 [12103,1748.9,189.6,1805.9,192.1,1.0],
 [12105,1825.7,193.1,1873,194.4,.88],
 [12104,1819.6,167.9,1778.4,166.4,1.16],
 [12106,1839.2,168.9,1819.6,167.9,1.22],
 [12107,1859.9,168,1839.2,168.9,1.25]
];
function blueRail(){
  const s=new Shape();
  const rod=(y,h,d,color)=>s.box(4.015,h,d,{at:[0,y,0],color});
  rod(.14,.28,.32,'#bcaf98');
  rod(.295,.05,.345,'#e6d9bb');
  rod(.35,.059,.06,'#123c65');
  rod(.88,.057,.062,'#205882');
  rod(1.08,.085,.081,'#287cae');
  s.box(.094,1,.094,{at:[-1.955,.66,0],color:'#163e5a'});
  for(let i=1;i<13;i++)s.box(.028,.55,.033,{at:[i*4/13-2,.606,0],color:'#1e4766'});
  return s.build();
}
// OSM surface-road gaps flank Zerktouni and the Hadj Omar Riffi underpass.
// End well short of the intersections. A single instanced mesh serves both.
// The map draws the two levels on a common plane. Fit a single blue rail
// along the divider of each exposed approach, outside the two traffic
// lines (3.08 m on either side). Leave the route centre clear for bikes.
const rims=[
 [-454,1262.8,-350,1283.2],[-269,1300,-214,1310.7],
 [768,1255.5,872,1235.3],[976,1204.3,1076,1161]
];
export function avenueDetails(city,S,plain,metal){
  const bays=[],glass=[],rails=[];
  const onRoad=e=>e.kind<=4;
  for(const [id,x,z,X,Z,depth] of arcades){
    const b=city.buildings[id],r=b?.rings[0];
    if(!r)continue;
    let match=false;
    for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)
      if(Math.hypot(x-r[j],z-r[j+1],X-r[i],Z-r[i+1])<.17)match=true;
    if(!match)continue;
    const length=Math.hypot(X-x,Z-z),dx=(X-x)/length,dz=(Z-z)/length;
    const n=Math.round(length/4),w=length/n;
    for(let j=0;j<n;j++){
      const u=(j+.5)*w;
      const item={x:x+dx*u,z:z+dz*u,yaw:Math.atan2(-dz,-dx),s:w/4,sy:1,sz:depth};
      const px=item.x-1.81*dx*item.s+1.43*depth*dz,pz=item.z-1.81*dz*item.s-1.43*depth*dx;
      const street=city.nearestStreet(px,pz,onRoad,30);
      if(!street||street.d<street.edge.w*.5+.06||city.clearance(px,pz,1)<.45){
        if(!b.storefronts?.length)glass.push({...item,sz:1});
        continue;
      }
      bays.push(item);
      city.addSolid(px,pz,px+.001,pz,.235);
      if(!b.storefronts?.length&&j%5!==3)glass.push(item);
    }
  }
  for(const [x,z,X,Z] of rims){
    const n=Math.round(Math.hypot(X-x,Z-z)/4),dx=(X-x)/n,dz=(Z-z)/n;
    for(let j=0;j<n;j++){
      const a=x+j*dx,b=z+j*dz,u=a+dx*.5,v=b+dz*.5;
      const street=city.nearestStreet(u,v,onRoad,30);
      if(!street||street.edge.one||street.edge.w<13||street.d<.96||street.d>1.59||
          city.clearance(u,v,1)<.3)continue;
      rails.push({x:u,z:v,yaw:Math.atan2(dz,dx),s:Math.hypot(dx,dz)/4,sy:1,sz:1});
      city.addSolid(a,b,a+dx,b+dz,.16);
    }
  }
  // The FAR reservation changes width approaching the hotels. Fit short
  // stone beds between the two curbs and leave side streets unobstructed.
  const beds=[];
  for(const [x,z,X,Z,width] of [
    [385,-187.1,424,-187.9,1.15], [442,-188.4,464,-188.85,1.12],
    [518,-189.89,584,-192.15,1.12], [618,-193.3,670,-195.09,1.74]
  ]){
    const n=Math.round(Math.hypot(X-x,Z-z)/5),dx=(X-x)/n,dz=(Z-z)/n;
    for(let i=0;i<n;i++){
      const a=x+i*dx,b=z+i*dz,u=a+dx*.5,v=b+dz*.5;
      const road=city.nearestStreet(u,v,onRoad,30);
      if(road?.edge.axis?.id!=='far'||road.d<road.edge.w*.5+width*.5)continue;
      let clear=true;
      city.streets.near(u,v,16,([e,k])=>{
        if(e.kind>4||e.axis?.id==='far')return;
        const p=e.pts;
        if(apart(u,v,p[k-2],p[k-1],p[k],p[k+1])<e.w*.5+4)clear=false;
      });
      if(!clear||city.crossings.some(([cx,cz])=>Math.hypot(cx-u,cz-v)<6))continue;
      beds.push({x:u,z:v,yaw:Math.atan2(dz,dx),s:Math.hypot(dx,dz)/5,sy:1,sz:width});
      city.addSolid(a,b,a+dx,b+dz,width*.43);
    }
  }
  if(beds.length){
    const bed=new Shape();
    bed.box(5,.18,1,{at:[0,.09,0],color:'#decdb4'});
    bed.box(5,.045,.84,{at:[0,.19,0],color:'#684c3e'});
    for(const [x,h,c] of [[-1.6,.38,'#546538'],[0,.43,'#697942'],[1.6,.33,'#465935']])
      bed.box(1.63,h,.75,{at:[x,.19+h/2,0],color:c});
    S(beds,bed.build(),plain,{max:180,rigid:true});
  }
  if(bays.length)S(bays,gallery(),plain,{max:220,shadow:true,rigid:true});
  if(glass.length)S(glass,transoms(),plain,{max:115,rigid:true});
  if(rails.length)S(rails,blueRail(),metal,{max:192,rigid:true});
}
