import {observations} from './road-observations.js';

// Keep the individually dressed arrivals and non-network rides untouched.
const originals=new Set(['route-wl','route-1fe','route-1o9','route-1n7']);
// Reuse existing villa wall finishes (City + gardens). W white render,
// C warm plaster, G greenery, B bougainvillea, R low iron railing.
const wallSeed={W:24,C:7,G:54,B:2,R:65};

// A sample belongs to a physical stretch, not to all roads sharing its
// name. Select only inside the loaded corridor. The 130 m inset contains
// adjacent observations and the complete lengths of shoulders and walls.
function nearby(study){
  const found=[];
  for(const sample of observations){
    const [,x,z]=sample;
    let d=Infinity;
    for(const [a,b,r] of study.path){
      const gap=(x-a)**2+(z-b)**2;
      if(r>130&&gap<Math.min(460,r-130)**2)d=Math.min(d,gap);
    }
    if(d!==Infinity)found.push({sample,d,start:(x-study.x)**2+(z-study.z)**2});
  }
  return found.sort((a,b)=>a.start-b.start||a.d-b.d).slice(0,study.track?24:3);
}

export function roadCharacter(raw,study){
  if(!study?.path||originals.has(study.slug)||!raw.garden?.[3]?.length)return;
  const sites=nearby(study);
  if(!sites.length)return;
  const plants=[[],[],[]];
  // On a crossing, space is bounded by the swath, not the first 3 sites.
  const budget=study.track?sites.length*12:36;
  let trees=budget,strips=study.track?sites.length*2:6;
  for(const {sample:[,x,z,row,edges,height]} of sites){
    // The existing garden renderer batches the three species separately.
    for(let i=0;i<row.length&&trees>0;i+=3){
      const u=2*x+row[i+1],v=2*z+row[i+2];
      if(height)(raw.atlas.groves??=[]).push([u/2,v/2,row[i],height]);
      else plants[row[i]].push(u,v);
      trees--;
    }
    for(const [kind,...p] of edges){
      if(!strips)break;
      const line=[];
      let a=0,b=0;
      for(let j=0;j<p.length;j+=2){
        const u=x*10+p[j],v=z*10+p[j+1];
        line.push(u-a,v-b);a=u;b=v;
      }
      if(kind==='D')raw.ground.dirt.push([line]);
      else raw.walls.push([0,line,wallSeed[kind]]);
      strips--;
    }
  }
  if(trees===budget)return;
  // All species share one delta stream. Correct the next row's first
  // delta after each insertion to leave every existing point unchanged.
  let x=0,z=0;
  for(let i=0;i<plants.length;i++){
    const line=raw.garden[i],next=raw.garden[i+1],p=plants[i];
    for(let j=0;j<line.length;j+=2){x+=line[j];z+=line[j+1]}
    const a=x,b=z;
    for(let j=0;j<p.length;j+=2){
      line.push(p[j]-x,p[j+1]-z);x=p[j];z=p[j+1];
    }
    next[0]+=a-x;next[1]+=b-z;
  }
}
