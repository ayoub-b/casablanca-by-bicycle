// The render and contact model use two coupled four-car sets. Distances
// refer to each car's centre relative to the leading car.
export const TRAM_SET=[[0,1,0],[-8.15,0,0],[-15.8,0,0],[-23.95,1,1],
  [-32.9,1,0],[-41.05,0,0],[-48.7,0,0],[-56.85,1,1]];

const STEPS=15, STRIDE=6;
const front={},rear={};

// Use Life.train's braking and departure rates. A dwell can end during
// the three-second forecast, even when the tram is still slowing down.
function advance(train,time){
  let v=train.v,dist=0;
  if(train.wait>0){
    const t=Math.min(time,train.wait,v/4);
    dist=v*t-2*t*t;
    v-=4*t;
    time-=Math.min(time,train.wait);
  }
  const ramp=Math.min(time,(9-v)/1.2);
  return dist+v*ramp+.6*ramp*ramp+9*(time-ramp);
}

// Once per steering decision, never once per candidate. Cache nearby car
// footprints relative to the rider. Distant tracks require no per-car work.
export function tramScan(life,bike){
  if(life.tram>100 || !life.trams.length)return null;
  let scan=life.tramForecast;
  if(scan)scan.count=0;
  const maxSpeed=Math.max(9,bike.v||0); // steering target <= 7.6 m/s
  for(const tram of life.trams){
    tram.path.at(tram.s,front);
    if((front.x-bike.x)**2+(front.z-bike.z)**2>10000)continue;
    scan??=life.tramForecast={count:0,boxes:[]};
    const slot=scan.boxes[scan.count]??={data:new Float32Array(STEPS*TRAM_SET.length*STRIDE),end:0};
    const data=slot.data;
    let at=0;
    for(let i=1;i<=STEPS;i++){
      const s=tram.s+advance(tram,i*.2);
      // The largest padded corner is under 9 m from the car centre.
      const reach2=(maxSpeed*i*.2+9)**2;
      for(let j=0;j<TRAM_SET.length;j++){
        const d=s+TRAM_SET[j][0];
        tram.path.at(d+4,front);
        tram.path.at(d-4,rear);
        const x=(front.x+rear.x)*.5-bike.x,z=(front.z+rear.z)*.5-bike.z;
        if(x*x+z*z>reach2)continue;
        const dx=front.x-rear.x,dz=front.z-rear.z;
        const len=Math.sqrt(dx*dx+dz*dz);
        data[at++]=i;
        data[at++]=x;
        data[at++]=z;
        data[at++]=len?dx/len:front.dx;
        data[at++]=len?dz/len:front.dz;
        data[at++]=j===0?8.5:5.5;
      }
    }
    slot.end=at;
    if(at)scan.count++;
  }
  return scan?.count?scan:null;
}

// Life.train uses half-length 4.9 and half-width 1.7 m at contact.
// The leading cab needs an extra 0.4 s at line speed to allow for
// steering reaction and braking. Keep the side margin small enough
// to ride in parallel and account for the 0.2 s sampling interval.
export function tramAhead(scan,yaw,speed,limit=9){
  if(!scan)return limit;
  const vx=Math.sin(yaw)*speed,vz=-Math.cos(yaw)*speed;
  for(let j=0;j<scan.count;j++){
    const {data,end}=scan.boxes[j];
    for(let i=0;i<end;i+=STRIDE){
      const t=data[i]*.2;
      if(t>=limit)break;
      const a=vx*t-data[i+1],b=vz*t-data[i+2];
      const dx=data[i+3],dz=data[i+4],along=a*dx+b*dz;
      if(along<data[i+5] && along>-5.5 && Math.abs(b*dx-a*dz)<2.4){
        limit=t;break;
      }
    }
  }
  return limit;
}
