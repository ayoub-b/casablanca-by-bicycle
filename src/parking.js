import {parkingRows} from './parking-rows.js';

// Existing street endpoints make stable keys across differently clipped rides.
// A parking strip adds width only outside the carriageway. Never move a lane.
const rows=new Map();
for(const record of parkingRows){
  const [x]=record;
  if(!rows.has(x))rows.set(x,[]);
  rows.get(x).push(record);
}
export function parkingPlan(city){
  if(!city.atlas?.network)return;
  const slots=city.atlas.parking=[];
  for(let i=city.atlas.edgeStart;i<city.edges.length;i++){
    const e=city.edges[i],p=e.pts;
    if(e.rail||!city.main[e.a])continue;
    const records=rows.get(Math.round(p[0]*10));
    if(!records)continue;
    const row=records.find(([,z,X,Z])=>Math.round(p[1]*10)===z&&
      Math.round(p.at(-2)*10)===X&&Math.round(p.at(-1)*10)===Z);
    if(!row)continue;
    const [key,,,,ref,use,,chain]=row;
    const bays=[];
    for(const n of chain){
      const sign=Math.sign(n),s=Math.abs(n)*.5;
      if(s>e.len-8)continue;
      const {x,z,dx,dz}=e.path.at(s),offset=sign*(e.w*.5+1.16);
      const a=x-dz*offset,b=z+dx*offset;
      // The service road on Mohamed Bouziane occupies the next strip.
      // Route the existing walk on the outer pavement beyond that road.
      const service=key===69339&&sign>0;
      const foot=service?8.1:use==='garden'?2.74:2.86;
      const bay={x:a,z:b,s,sign,dx,dz,ref,use,foot,service,one:e.one};
      bays.push(bay);
      slots.push(bay);
    }
    if(bays.length)e.bays=bays;
  }
}

// Keep existing collision-free foot links out of the occupied side only.
export function footOffset(e,sign){
  const bay=e.bays?.find(b=>b.sign===sign);
  return sign*(e.w*.5+(bay?.foot??e.side*.66));
}

// Use a sparse subset of the existing 000163 record. The cars are
// outside the 13.4 m road, including their mirrors. No car in the lane
// used by a swerving bus. The two parking positions are estimates.
export function clubParking(city,start){
  const record=rows.get(-29916)?.find(r=>r[1]===714&&r[4]==='000163');
  if(!record)return;
  for(let i=start;i<city.edges.length;i++){
    const e=city.edges[i],p=e.pts;
    if(e.one||e.w!==13.4||p.length!==4||
        !record.slice(0,4).every((v,j)=>v===Math.round(p[j]*10)))continue;
    for(const n of [342,-377]){
      if(!record[7].includes(n))continue;
      const sign=Math.sign(n),s=Math.abs(n)*.5;
      const {x,z,dx,dz}=e.path.at(s),o=sign*7.76;
      (e.bays||=[]).push({x:x-dz*o,z:z+dx*o,s,sign,dx,dz,ref:record[4]});
    }
    city.outerParking=e.bays;
    break;
  }
}

export function paintParking(city,L){
  for(const {x,z,dx,dz,sign}of city.outerParking||[]){
    const span=d=>[x-d*dx,z-d*dz,x+d*dx,z+d*dz];
    L.side.ribbon(span(9.8),sign>0?0:2.4,sign>0?2.4:0);
    L.road.ribbon(span(3.2),1.06);
    L.kerb.ribbon(span(3.2),1.20);
  }
  for(const {x,z,dx,dz,sign,service}of city.atlas?.parking||[]){
    const a=dx*3.23,b=dz*3.23,line=[x-a,z-b,x+a,z+b];
    L.road.ribbon(line,1.12);
    if(!service)L.side.ribbon(line,sign>0?0:2.52,sign>0?2.52:0);
    L.kerb.ribbon(line,1.26);
    for(const end of [-1,1]){
      const u=x+end*a,v=z+end*b;
      L.line.ribbon([u-dz*.94,v+dx*.94,u+dz*.94,v-dx*.94],.033);
    }
  }
}

export function parkedCars(city,colors){
  const cars=[];
  for(const {x,z,dx,dz,sign}of city.outerParking||[]){
    if(!city.open(x-dx*2.15,z-dz*2.15,x+dx*2.15,z+dz*2.15,.92,2)||
       [-1.4,0,1.4].some(d=>city.clearance(x+d*dx,z+d*dz,1.2)<1.17))continue;
    cars.push({x,z,model:'hatch',color:colors[sign>0?9:1],yaw:Math.atan2(dx*sign,-dz*sign),s:.92});
    city.addSolid(x-dx*1.14,z-dz*1.14,x+dx*1.14,z+dz*1.14,.81);
  }
  for(const {x,z,dx,dz,sign,one,use,s}of city.atlas?.parking||[]){
    // Tables, stops and tram shelters can be present at runtime. Preserve an
    // empty bay rather than replacing any object which already occupies it.
    if(city.clearance(x,z,1.2)<1.17||city.clearance(x+dx*1.35,z+dz*1.35,1.2)<1.17||
        city.clearance(x-dx*1.35,z-dz*1.35,1.2)<1.17)continue;
    const face=one?1:sign,k=Math.abs(Math.round(x*13+z*97+s*71));
    const goods=use==='trade'||use==='market';
    const model=goods&&k%3!==0?'van':k%4===0?'sedan':'hatch';
    // Bits selecting a model should not also choose its paint. Keep this
    // stable when a route loads only part of the curb.
    const mix=Math.imul(k^(k>>>13),0x9e3779b1)>>>0;
    const count=model==='van'?3:colors.length;
    const paint=(mix>>>16)%count;
    const previous=cars.at(-1);
    const repeat=previous?.model===model&&previous.color===colors[paint]&&
      (previous.x-x)**2+(previous.z-z)**2<27**2;
    const color=colors[repeat?(paint+1+(mix%(count-1)))%count:paint];
    cars.push({x,z,model,color,yaw:Math.atan2(dx*face,-dz*face),s:.92+.01*(k%5)});
    city.addSolid(x-dx*1.29,z-dz*1.29,x+dx*1.29,z+dz*1.29,.83);
  }
  return cars;
}
