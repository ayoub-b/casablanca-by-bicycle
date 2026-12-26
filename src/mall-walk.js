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
  -1892.2,5657.4, -1895.6,5659.8
]);

export function customers(put){
  const people=[0,1,7,2,6,3,4].map((who,i)=>{
    const s=[11,25,34,48,59,68,79][i];
    const {x,z,dx,dz}=promenade.at(s);
    return put({x,z,who,yaw:Math.atan2(dx,-dz),carry:i===1||i===2||i===4,
      mall:{s,pace:1.04+(i*7%5)*.064,speed:0}});
  });
  const a=put({x:-1887.1,z:5696.4,yaw:1.73,who:5,mallSeat:true,carry:true});
  const b=put({x:-1885.98,z:5696.58,yaw:-1.42,who:2,mallSeat:true});
  a.pair=[a,b];a.companion=b;b.companion=a;
  return people;
}

const wrap=s=>s%promenade.length;
export function shopping(q,life,rider,dt){
  q.here=life.hour>=8 && life.hour<22.5;
  if(!q.here || !q.mall)return;
  const a=q.mall, c=promenade.cum;

  q.X=q.x+q.ox;q.Z=q.z+q.oz;
  let step=a.pace;
  for(const other of life.shoppers){
    if(q===other || !other.here)continue;
    const ahead=wrap(other.mall.s-a.s+promenade.length);
    step=Math.min(step,Math.max(0,(ahead-1.08)*1.24));
  }
  if(a.pause>0){a.pause-=dt;step=0}
  if(q.step || q.hop>0)step=0;
  let travel=step*dt;
  for(const j of [1,11]){
    if(a.s>=c[j+1] || a.s+travel<c[j])continue;
    if(!a.crossing){
      const cross=promenade.at(c[j]);
      q.dx=cross.dx;q.dz=cross.dz;q.len=c[j+1]-c[j];
      if(!life.gap(q,rider,Math.sin(rider.yaw),-Math.cos(rider.yaw))){
        travel=Math.max(0,c[j]-a.s);step=0;break;
      }
      a.crossing=c[j+1];
    }
    life.over.push(q);
    if(step>0)step=1.56;
  }
  a.speed+=Math.max(-dt*5,Math.min(dt*3.1,step-a.speed));
  const dist=Math.min(step?step*dt:travel,a.speed*dt);
  if(a.s<c[7] && a.s+dist>=c[7])a.pause=1.1+q.wake*2.7;
  if(a.s<c[14] && a.s+dist>=c[14])a.pause=1.8+q.wake*3.8;
  a.s=wrap(a.s+dist);
  if(a.crossing && a.s>=a.crossing)a.crossing=0;
  const p=promenade.at(a.s),ahead=promenade.at(wrap(a.s+.82));
  q.x=p.x;q.z=p.z;q.dx=p.dx;q.dz=p.dz;
  const angle=Math.atan2(ahead.x-p.x,p.z-ahead.z)-q.yaw;
  q.yaw+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-dt*8));
  q.ph+=dist/life.stride(q);
  q.walking=dist>.035*dt;
}
