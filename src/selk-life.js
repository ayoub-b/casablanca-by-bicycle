// Coordinates along the two ranks of Souk Selk. The visual archive
// (2000779r–83r) shows the central aisle, vendors and textile rails.
// Stall placement and character blocking are interpretations.
const dx=-.88792,dz=.46,front=Math.atan2(dz,dx);
const position=(u,v)=>({x:-5233.4+dx*u-dz*v,z:2623.6+dz*u+dx*v});
export function marketStalls(city,racks,carts){
  // Stock the apron and leave the central aisle free for the rider.
  const rail=(u,v,angle)=>{
    const yaw=front+angle,a=Math.sin(yaw),b=-Math.cos(yaw);
    const {x,z}=position(u,v);
    if(!city.open(x,z,x,z,1.24)||city.clearance(x,z,2)<1.4)return;
    racks.push({x:x-.7*a,z:z-.7*b,yaw,s:1});
    city.addSolid(x-b*.83,z+a*.83,x+b*.83,z-a*.83,.32);
  };
  rail(37,20.5,-.05);rail(49,16.3,-.17);
  rail(51.5,19,.32);rail(66.2,17.1,-.28);
  rail(72.5,18.3,.07);rail(90,18.7,.18);
  // One nearby cart uses the original vendor interaction and collision.
  const {x,z}=position(46.1,12.3),yaw=front+.14;
  if(city.open(x,z,x,z,1.65)&&city.clearance(x,z,2)>1.65){
    carts.push({x,z,yaw,s:1,kind:0,selk:true});
    const a=Math.cos(yaw)*.65,b=Math.sin(yaw)*.65;
    city.addSolid(x-a,z-b,x+a,z+b,.55);
  }
}
export function shoppers(city,put){
  const one=(u,v,who,yaw=front+Math.PI)=>{
    const p=position(u,v);
    if(!city.open(p.x,p.z,p.x,p.z,.47)||city.clearance(p.x,p.z,1)<.47)return;
    return put({...p,yaw,who,market:true});
  };
  const chat=(u,v,a,b,angle)=>{
    const x=one(u,v,a,front+angle);
    const y=one(u+1.25*Math.sin(angle),v-1.25*Math.cos(angle),b,front+angle+Math.PI);
    if(!x||!y)return;
    x.pair=[x,y];x.companion=y;y.companion=x;
  };
  chat(32,20.7,7,2,.29);
  chat(51.6,15.9,1,3,1.8);
  chat(68.9,18.8,5,4,.78);
  chat(63.9,12.1,6,0,1.48);
  chat(77.8,16.1,3,7,-.9);
  chat(54.7,24.5,0,6,.47);
  chat(96,17.4,1,5,1.13);
  one(42.4,21.6,4);
  one(73.1,17.1,2);
  one(90.8,17.5,0);
  one(102.6,18.2,3);
}
