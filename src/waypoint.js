// Optional only. Two ordinary directed shortest paths. No extra block around
// the centre, forced reversal or artificial loop to make an invalid join fit.
let pending;
async function loadBudget(){
  const url=new URL('../data/network/via.bin',import.meta.url);
  const response=await fetch(url);
  if(!response.ok)throw Error('Missing waypoint budget');
  return response.arrayBuffer();
}
const distance=(p,i,j)=>Math.hypot(p[i]-p[j],p[i+1]-p[j+1]);
export function estimate(points,data){
  const view=new DataView(data);
  if(!data.byteLength||data.byteLength%8)throw Error('Unexpected waypoint budget');
  const n=points.length/2,travel=new Float64Array(n);
  for(let i=1;i<n;i++)travel[i]=travel[i-1]+distance(points,2*i,2*i-2);
  const length=travel.at(-1),count=Math.ceil(length/145),samples=[];
  let j=0;
  for(let i=0;i<=count;i++){
    const s=i*length/count;
    while(j<n-2&&travel[j+1]<s)j++;
    const t=(s-travel[j])/(travel[j+1]-travel[j]||1);
    const x=points[j*2],z=points[j*2+1];
    samples.push(x+(points[j*2+2]-x)*t,z+(points[j*2+3]-z)*t,i===0||i===count?380:265);
  }
  let objects=0;
  for(let i=0;i<view.byteLength;i+=8){
    const x=128*view.getInt16(i,true),z=128*view.getInt16(i+2,true),extra=view.getInt16(i+4,true);
    for(let k=0;k<samples.length;k+=3){
      const dx=x-samples[k],r=samples[k+2]+extra;
      if(Math.abs(dx)>r)continue;
      if(dx*dx+(z-samples[k+1])**2<=r*r){
        objects+=view.getInt16(i+6,true);
        break;
      }
    }
  }
  return objects;
}
function tangent(p,first){
  const s=first?1:-1,start=first?0:p.length-2,x=p[start],z=p[start+1];
  for(let i=start+2*s;i>=0&&i<p.length;i+=2*s){
    const d=Math.hypot(p[i]-x,p[i+1]-z);
    if(d>=9)return [(p[i]-x)*s/d,(p[i+1]-z)*s/d];
  }
}
function retraced(a,b){
  const key=(p,j)=>Math.round(p[j]*10)*1e6+Math.round(p[j+1]*10);
  const forward=new Map();
  for(let i=2;i<a.length;i+=2)forward.set(key(a,i-2),key(a,i));
  let same=0;
  for(let i=2;i<b.length;i+=2){
    const x=key(b,i-2),y=key(b,i);
    if(forward.get(y)===x||forward.get(x)===y)same+=distance(b,i,i-2);
  }
  return same;
}
export async function planVia(a,v,b,planner,budget){
  if(v===a||v===b)return {reason:'same'};
  planner??=(await import('./itinerary.js')).planRide;
  const first=await planner(a,v),next=await planner(v,b);
  if(!first||!next)return {reason:'missing'};
  if([first.from,first.to,next.to].some(name=>/autoroute|tr[eé]mie|tunnel/i.test(name)))return {reason:'road'};
  const p=first.points,q=next.points;
  if(p.at(-2)!==q[0]||p.at(-1)!==q[1]||Math.max(first.offsetB,next.offsetA)>20)return {reason:'far'};
  for(const leg of [first,next]){
    if(leg.metres<80)return {reason:'short'};
    if(leg.metres>distance(leg.points,0,leg.points.length-2)*2.5+250)return {reason:'detour'};
  }
  const u=tangent(p,false),w=tangent(q,true);
  if(!u||!w||u[0]*w[0]+u[1]*w[1]<-.5)return {reason:'turn'};
  // Check the actual two segments too, including very short approach edges.
  const i=p.length-2;
  if((p[i]-p[i-2])*(q[2]-q[0])+(p[i+1]-p[i-1])*(q[3]-q[1])<
      -.5*distance(p,i,i-2)*distance(q,0,2))return {reason:'turn'};
  const shared=retraced(p,q);
  if(shared>.25*Math.min(first.metres,next.metres))return {reason:'overlap'};
  const points=p.concat(q.slice(2));
  if(!budget)budget=await (pending??=loadBudget().catch(error=>{pending=null;throw error}));
  const upper=estimate(points,budget);
  if(upper>=10000)return {reason:'budget',upper};
  let length=0;
  for(let k=2;k<points.length;k+=2)length+=distance(points,k,k-2);
  return {keys:first.keys,id:[a,v,b].join('-'),loop:a===b,viaIndex:i,upper,shared,
    fr:a===b?'Ma boucle':'Ma traversée',ar:a===b?'جولتي الدائرية':'جولتي',
    via:[first.to],from:first.from,to:next.to,metres:Math.round(length),points,
    offsetA:first.offsetA,offsetV:first.offsetB,offsetB:next.offsetB};
}

// A single, continuous geometry for views, turns and the journal. Project the
// rider only onto the leg currently being ridden. A figure eight, or the end
// of a loop directly over the start, must never switch the rider's leg.
export function markVia(path,index){
  const first=new path.constructor(path.pts.slice(0,index+2));
  const last=new path.constructor(path.pts.slice(index));
  const original=path.project.bind(path);
  path.legs=[first,last];
  path.leg=1;
  path.whole={project:original};
  // The rider can pass the same junction twice even on a single leg.
  // Keep the search close to the last confirmed station. A camera or a
  // journal query is read-only and cannot advance the station.
  let cursor=0,peak=0,px,pz;
  path.archiveStation=function(){
    return this.leg===1?Math.floor(cursor):Math.ceil(cursor);
  };
  path.restoreStation=function(at,x,z){
    px=pz=undefined;peak=0;
    if(Number.isInteger(at)&&at>=0&&at<=Math.ceil(path.length)){
      this.leg=at>=first.length?2:1;
      cursor=Math.min(at,path.length);
      if(this.project(x,z).d<=28)return;
    }
    cursor=original(x,z).s;
    this.leg=cursor>=first.length?2:1;
  };
  path.project=function(x,z,from,to){
    if(from!==undefined||to!==undefined)return original(x,z,from,to);
    const base=this.leg===1?0:first.length,leg=this.legs[this.leg-1],s=cursor-base;
    let q=leg.project(x,z,s-13,s+18);
    // Allow rejoining the active leg after an excursion. A local projection
    // stays authoritative at a crossing or across a narrow central reservation.
    if(q.d>12)q=leg.project(x,z);
    q.s+=base;
    return q;
  };
  path.passVia=function(b){
    let q=this.project(b.x,b.z);
    // When the nearest lane runs backwards after a hairpin, check the
    // adjacent outbound lane using the rider's actual direction of motion.
    if(px!==undefined&&q.s<peak-5&&q.d>1.3&&q.d<12){
      const vx=b.x-px,vz=b.z-pz,v=Math.hypot(vx,vz),p=this.at(q.s);
      if(v>.01&&p.dx*vx+p.dz*vz<-.5*v){
        const base=this.leg===1?0:first.length;
        const t=this.legs[this.leg-1].project(b.x,b.z,peak-base-2,peak-base+220);
        t.s+=base;
        const a=this.at(t.s);
        if(t.s>=peak-2&&t.s<peak+220&&t.d<=q.d+1&&a.dx*vx+a.dz*vz>.5*v)q=t;
      }
    }
    px=b.x;pz=b.z;
    if(q.d<12)cursor=q.s;
    peak=Math.max(peak,cursor);
    if(peak-cursor>14)peak=cursor;
    if(this.leg!==1||q.d>5||q.s<first.length-3.5)return false;
    this.leg=2;
    cursor=first.length;
    return true;
  };
  path.mayFinish=function(b){
    return this.leg===2&&this.project(b.x,b.z).s>this.length-12;
  };
  return path;
}

// A landmark is a search aid, never the assumed position of an entrance.
// The rider confirms the named road and the straight-line offset.
export function nearPlace({x,z},roads,origin){
  let best;
  for(const road of roads){
    if(/^Voies |autoroute|tr[eé]mie|tunnel/i.test(road.name))continue;
    for(const point of road.allStarts){
      if(point===origin)continue;
      const metres=Math.hypot(point[1]-x,point[2]-z);
      if(metres<100&&(!best||metres<best.metres))best={road,point,metres};
    }
  }
  return best;
}

// Search a few nearby markers, favouring the same street. Yield between
// attempts so dragging the plan or cancelling never selects a stale proposal.
export async function alternate(a,via,b,roads,planner,current,budget){
  const [,x,z]=via,choices=[];
  for(const road of roads){
    if(/^Voies |autoroute|tr[eé]mie|tunnel/i.test(road.name))continue;
    const same=road.allStarts.includes(via);
    for(const point of road.allStarts){
      if(point[0]===a||point[0]===b||point[0]===via[0])continue;
      const d=Math.hypot(point[1]-x,point[2]-z);
      if(d<5||d>400)continue;
      choices.push({road,point,d,score:d+(same?0:60)});
    }
  }
  choices.sort((a,b)=>a.score-b.score);
  for(const choice of choices.slice(0,8)){
    await new Promise(resolve=>setTimeout(resolve,0));
    if(!current())return null;
    const trip=await planVia(a,choice.point[0],b,planner,budget);
    if(!current())return null;
    if(!trip.reason)return {...choice,trip};
  }
  return null;
}
