import {Path} from './city.js';

// From the porte-cochère, over the service road, around the waiting area
// and back by the other entrance. Two separated crossings share the traffic
// gap and yielding rules with the rest of the city.
export const promenade=new Path([
  -1895.6,5659.8, -1895.6,5661.0, -1895.5,5668.1,
  -1893,5674.5, -1887,5685.9, -1883.7,5697.3,
  -1883.1,5701.6, -1881.3,5702.7, -1879.3,5701.8,
  -1878.9,5699.0, -1878.2,5685.0, -1880.7,5668.6,
  -1880.9,5661.3, -1881.4,5659.6, -1884,5657.8,
  -1892.2,5657.4,-1894.72,5657.69, -1895.6,5659.8
]);

// The grocer, parcel collection and the taxi stand share only the
// crossings and the covered approach, so a queue at one does not stop all.
function trip(points,back,stop,look,door,receive) {
  const path=points instanceof Path ? points : new Path([
    -1895.6,5659.8,-1895.6,5661,-1895.5,5668.1,...points,
    -1880.7,5668.6,-1880.9,5661.3,-1881.4,5659.6,
    -1884,5657.8,-1892.2,5657.4,-1894.72,5657.69,-1895.6,5659.8
  ]);
  return {path,cross:[1,back],stop:path.cum[stop],look,door:path.cum[door],receive};
}

const trips=[
  trip(promenade,11,7,-1.05,14,4.4),
  trip([-1896,5673,-1895.2,5680,-1893.5,5684.4,-1893.2,5687.3,
    -1891,5687.3,-1888.5,5681,-1884.8,5676.1],10,6,-1.51,13,6.6),
  trip([-1892.4,5670.9,-1887.6,5672.2,-1886,5674.1,-1883.5,5674,
    -1882.5,5671.8],8,5,2.4,12,2.6),
  trip([-1894,5672,-1890,5676,-1885.6,5681.2,-1878.4,5686.4,
    -1877.8,5684,-1878,5679.1],9,7,1.52,12,3.8)
];

export function customers(put){
  const people=[0,1,7,2,6,3,4].map((who,i)=>{
    const route=trips[[2,1,0,0,3,1,0][i]];
    const s=[13,25,34,48,30,47,79][i];
    const {x,z,dx,dz}=route.path.at(s);
    return put({x,z,who,yaw:Math.atan2(dx,-dz),carry:s<route.stop,
      mall:{s,route,id:i,pace:1.04+(i*7%5)*.064,speed:0}});
  });
  const a=put({x:-1887.1,z:5696.4,yaw:1.73,who:5,mallSeat:true,carry:true});
  const b=put({x:-1885.98,z:5696.58,yaw:-1.42,who:2,mallSeat:true});
  a.pair=[a,b];a.companion=b;b.companion=a;
  return people;
}

// Yield to a moving person on a joining path. Estimate the time at
// which their centre crosses ours. Two people merging give priority to
// the one closer to the junction, then to the lower id for an exact tie.
function spacing(q,people){
  const a=q.mall, path=a.route.path, here=path.at(a.s);
  let speed=a.pace;
  for(const other of people){
    if(q===other||!other.here)continue;
    const dx=other.x-here.x,dz=other.z-here.z;
    if(dx*dx+dz*dz>12)continue;
    const length=dx*here.dx+dz*here.dz,side=dx*here.dz-dz*here.dx;
    const b=other.mall,p=b.route.path.at(b.s);
    const along=p.dx*here.dx+p.dz*here.dz;
    if(along>.58){
      if(length>0&&Math.abs(side)<.78)speed=Math.min(speed,Math.max(0,(length-1.02)*1.45));
    }else if(along>-.96){
      const cross=p.dx*here.dz-p.dz*here.dx;
      const arrive=-side/cross,meet=length+arrive*along;
      if(meet>-.18&&arrive>-.87&&arrive<2.1 &&
          (meet>arrive+.05||Math.abs(meet-arrive)<=.05&&a.id>b.id))
        speed=Math.min(speed,Math.max(0,(meet-.96)*1.35));
    }
    if(b.pause>0 && length>0 && Math.abs(side)<.77)
      speed=Math.min(speed,Math.max(0,length-.91));
  }
  return speed;
}

export function shopping(q,life,rider,dt){
  q.here=life.hour>=8 && life.hour<22.5;
  if(!q.here || !q.mall)return;
  const a=q.mall,{path,stop,door,receive,look,cross}=a.route,c=path.cum;
  q.X=q.x+q.ox;q.Z=q.z+q.oz;
  let step=spacing(q,life.shoppers);
  // Approach, reach, hold, then retract. At the pickup ledge a paper
  // bag already rests on the counter before the fingers take the handle.
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ease=x=>{const t=clamp(x);return t*t*(3-2*t)};
  a.reach=a.pause>0?ease((1.24-a.pause)/.54)*ease(a.pause/.48):0;
  a.pickup=a.pause>0 && a.atDoor;
  a.inHand=a.pickup?ease((.88-a.pause)/.52):1;
  if(a.pause>0){
    a.pause-=dt;step=0;
    if(a.pause<=.54)q.carry=a.atDoor;
  }
  if(q.step || q.hop>0)step=0;
  let limit=Infinity,waiting=false;
  for(const j of cross){
    if(a.s>=c[j+1] || a.s+step*dt<c[j])continue;
    if(!a.crossing){
      const curb=path.at(c[j]);
      q.dx=curb.dx;q.dz=curb.dz;q.len=c[j+1]-c[j];
      if(!life.gap(q,rider,Math.sin(rider.yaw),-Math.cos(rider.yaw))){
        limit=c[j]-a.s;waiting=true;break;
      }
      a.crossing=c[j+1];
    }
    life.over.push(q);
    if(step>0)step*=1.32;
  }
  q.wait=waiting?(q.wait||0)+dt:0;
  const target=a.s<stop?stop:a.s<door?door:Infinity;
  // Decelerate to the counter, then linger before turning away.
  const remaining=target-a.s;
  step=Math.min(step,Math.sqrt(4*remaining));
  a.speed+=Math.max(-dt*5,Math.min(dt*3.1,step-a.speed));
  let dist=Math.min(limit,step*dt,a.speed*dt);
  if(waiting && dist===limit)a.speed=0;
  if(remaining<=dist+.00001){
    dist=remaining;
    a.speed=0;
    a.atDoor=target===door;
    a.pickup=a.atDoor;
    a.inHand=a.pickup?0:1;
    a.pause=(a.atDoor?receive:2.6)+q.wake*(a.atDoor?4:6);
  }
  a.s=(a.s+dist)%path.length;
  if(a.crossing && a.s>=a.crossing)a.crossing=0;
  const p=path.at(a.s),ahead=path.at((a.s+.82)%path.length);
  q.x=p.x;q.z=p.z;q.dx=p.dx;q.dz=p.dz;
  const angle=(a.pause>.36?(a.atDoor?0:look):Math.atan2(ahead.x-p.x,p.z-ahead.z))-q.yaw;
  q.yaw+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-dt*7));
  q.ph+=dist/life.stride(q);
  q.walking=dist>.035*dt;
}
