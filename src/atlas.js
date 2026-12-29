import {apart} from './city.js';
import {outerJunctions} from './outer-junctions.js';
import {markCrossings} from './road-crossings.js';
import {parkingPlan,footOffset} from './parking.js';
import {vergeDetail} from './verges.js';
import {tramFronts} from './tram-fronts.js';
import {roadCharacter} from './road-character.js';
import {dressRoutes} from './network-scenes.js';
// Optional OSM strips are loaded only for a ride chosen from the atlas.
// Keep the originally indexed nodes, edges, buildings and shop IDs stable.
import {grab} from './kit.js';
const json=async name=>(await grab('data/atlas/'+name+'.json')).json();
export async function district(slug,read=json){
  const stops=await read('stops'),stop=stops[slug.slice(6)];
  if(!stop)return null;
  const [x,z,bearing,fr,keys]=stop;
  const parts=await Promise.all(keys.map(read));
  const shore=keys.length?await read('shore'):[];
  return {x,z,bearing,fr,slug,parts,shore};
}

export function linkDistrict(data,study){
  if(study?.profiles)data.streetProfiles=study.profiles;
  if(!study?.parts.length)return;
  const origin=data.nodes.length/2,ids=new Map(),names=new Map(data.names.map((n,i)=>[n.join('|'),i]));
  let lastX=0,lastZ=0;
  for(let i=0;i<data.nodes.length;i+=2){
    lastX+=data.nodes[i];lastZ+=data.nodes[i+1];
    ids.set(lastX+','+lastZ,i/2);
  }
  const b=data.bounds;
  const node=(x,z)=>{
    const key=x+','+z;
    if(ids.has(key))return ids.get(key);
    const i=data.nodes.length/2;
    data.nodes.push(x-lastX,z-lastZ);lastX=x;lastZ=z;ids.set(key,i);
    b[0]=Math.min(b[0],Math.floor(x/10)-90);b[1]=Math.min(b[1],Math.floor(z/10)-90);
    b[2]=Math.max(b[2],Math.ceil(x/10)+90);b[3]=Math.max(b[3],Math.ceil(z/10)+90);
    return i;
  };
  const edgeStart=data.edges.length,styles=[],places=[];
  for(const [roads,houses,parks,trees,pois] of study.parts){
    for(const [k,w,one,name,pts,style] of roads){
      let x=0,z=0;
      for(let i=0;i<pts.length;i+=2){x+=pts[i];z+=pts[i+1]}
      const a=node(pts[0],pts[1]),end=node(x,z);
      if(a===end)continue;
      const key=name.join('|');
      if(!names.has(key)){names.set(key,data.names.length);data.names.push(name)}
      data.edges.push([a,end,k,w,[28,25,22,17,10,0,0][k],one,names.get(key),pts]);
      styles.push(style);
    }
    data.south.push(...houses);
    for(const ring of parks)data.ground.green.push([ring]);
    data.trees.push(...trees);
    places.push(...pois);
  }
  if(study.path)outerJunctions(data,ids,node,styles,edgeStart);
  for(const points of study.shore){
    let u=0,v=0;const r=[];
    for(const [x,z] of points){r.push(x-u,z-v);u=x;v=z}
    data.ground.sea.push([r]);
  }
  data.atlas={origin,edgeStart,styles,places};
  if(study.path){
    data.atlas.network=true;
    data.atlas.path=study.path;
    data.atlas.trackwork=study.trackwork;
    dressRoutes(data,study);
    // In the far west the mapped residential blocks have few individual
    // footprints. These interpreted gardens are kept apart from survey data.
    if(study.estates){
      const [homes,walls,trees,fields]=study.estates;
      const nearby=([u,v])=>study.path.some(([x,z,r])=>(x-u/10)**2+(z-v/10)**2<(r+80)**2);
      for(const h of homes)if(nearby(h[3][0]))data.south.push(h);
      for(const w of walls)if(nearby(w[1]))data.walls.push(w);
      for(const t of trees)if(nearby(t))data.trees.push(t);
      for(const ring of fields)data.ground.dirt.push([ring]);
    }
    roadCharacter(data,study);
    data.atlas.bareStart=data.ground.dirt.length;
    vergeDetail(data,study.verges);
    data.atlas.bareEnd=data.ground.dirt.length;
    tramFronts(data,study);
    // Append after the original tile and bespoke frontages so their
    // building identifiers stay stable across updates.
    for(const tile of study.parts)if(tile[5])data.south.push(...tile[5]);
  }
}

// The map marker stays on the surveyed centreline. For free street starts
// only, look for a clear right-hand lane and four metres to get rolling.
// Props already registered their collision shapes, including parked cars.
function kerbStart(city,road,arrival){
  const {x,z,yaw}=arrival,{edge}=road;
  const s=Math.sin(yaw),c=Math.cos(yaw),t=edge.path.at(road.s);
  const heading=s*t.dx-c*t.dz;
  if((edge.one?heading:Math.abs(heading))<.92)return;
  const half=edge.w*.5;
  // Give wide streets a wider door zone. Leave the rider in the original
  // position when no rightward move can retain the required clearance.
  const target=Math.min(2.4,half-(half<2.8?1.2:1.6));
  if(target<.55)return;
  for(let trial=target;trial>.2;trial-=.35){
    // Include the minimum even when the regular 35 cm steps skip over it.
    const offset=Math.max(.55,trial);
    const X=x+c*offset,Z=z+s*offset;
    let safe=true;
    for(let d=0;d<=4;d+=.5){
      const u=X+s*d,v=Z-c*d;
      if(city.clearance(u,v,1.3)<(d?1:1.2)||city.railed(u,v,2.1)||
         city.roof(u,v)||city.inSea(u,v)||edge.path.project(u,v).d>half-1){
        safe=false;break;
      }
    }
    if(safe){arrival.x=X;arrival.z=Z;return}
  }
}

// Centreline coordinates are checked after all benches, railings and posts
// have been added. Prefer the actual frame and then a nearby clear sample.
export function studyStart(city,study){
  if(!study)return null;
  const {bearing,fr,slug}=study,yaw=bearing*Math.PI/180;
  for(const distance of [0,2,-2,4,-4,8,-8,12,-12,16,-16,24,-24]){
    const x=study.x+Math.sin(yaw)*distance,z=study.z-Math.cos(yaw)*distance;
    if(city.roof(x,z)||city.inSea(x,z)||city.clearance(x,z,2)<1.2)continue;
    const road=city.nearestStreet(x,z,e=>e.kind<=4,30);
    if(!road||road.d>road.edge.w*.5)continue;
    const result={slug,kind:'point',fr,en:fr,ar:city.names[road.edge.name]?.[1]||fr,x,z,arrival:{x,z,yaw}};
    if(!study.track&&!study.front&&/^route-[0-9a-z]{1,3}$/.test(slug))
      kerbStart(city,road,result.arrival);
    if(study.front){
      // A street centreline can be several metres from the survey vehicle.
      // Keep pedalling along the road but face the centre of the actual wall.
      const [a,c,A,C]=study.front;
      const delta=Math.atan2((a+A)/2-x,z-(c+C)/2)-yaw;
      result.lookYaw=Math.atan2(Math.sin(delta),Math.cos(delta));
    }
    return result;
  }
  return null;
}

// Keep exactly City.open's 0.8 m test spacing and 9 m neighbourhood.
// While laying long pavements, check candidate road segments just once
// for the entire four-metre interval. Avoid touching the live city grid.
export function pavementOpen(city,x1,z1,x2,z2){
  const grid=city.streets,s=grid.size;
  const dx=x2-x1,dz=z2-z1,steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.8));
  // Pad only the broad phase for rounding at exact grid boundaries.
  // The rejection below still uses the original strict distance test.
  const pad=1e-8;
  const l=Math.min(x1,x2)-pad,r=Math.max(x1,x2)+pad,
        t=Math.min(z1,z2)-pad,b=Math.max(z1,z2)+pad;
  const xMax=Math.floor((r+9)/s),zMax=Math.floor((b+9)/s);
  for(let u=Math.floor((l-9)/s);u<=xMax;u++)for(let v=Math.floor((t-9)/s);v<=zMax;v++){
    const entries=grid.cells.get(grid.key(u,v));
    if(!entries)continue;
    for(let i=0;i<entries.length;i++){
      const e=entries[i][0],k=entries[i][1],p=e.pts;
      if(e.kind>6)continue;
      const d=(e.kind<5?e.w/2:Math.min(e.w/2,1.6))+.38+.12;
      const x=p[k-2],z=p[k-1],X=p[k],Z=p[k+1];
      if(Math.min(x,X)>r+d||Math.max(x,X)<l-d||Math.min(z,Z)>b+d||Math.max(z,Z)<t-d)continue;
      for(let j=0;j<=steps;j++){
        const a=x1+dx*j/steps,c=z1+dz*j/steps;
        if(apart(a,c,x,z,X,Z)>=d)continue;
        // On a wide boulevard the cell may be within reach of only
        // some of the samples. Respect the same 9 m query at each one.
        if(u>=Math.floor((a-9)/s)&&u<=Math.floor((a+9)/s)&&
           v>=Math.floor((c-9)/s)&&v<=Math.floor((c+9)/s))return false;
      }
    }
  }
  return true;
}

// Add local walks without changing any of the original walk and crossing
// indices. Never connect two pavements across an unverified junction.
export function localWalks(city,data){
  if(!city.atlas)return data;
  markCrossings(city,data);
  parkingPlan(city);
  const {points,links}=data;
  const network=city.atlas.network;
  let x=0,z=0,from=0;
  for(let i=0;i<points.length;i+=2){x+=points[i];z+=points[i+1]}
  for(let i=0;i<links.length;i+=2)from+=links[i];
  const add=path=>{
    if(path.length<3)return;
    for(let i=0;i<path.length;i++){
      const [u,v]=path[i],index=points.length/2;
      points.push(u-x,v-z);x=u;z=v;
      if(i){links.push(index-1-from,2);from=index-1}
    }
  };
  for(let i=city.atlas.edgeStart;i<city.edges.length;i++){
    const e=city.edges[i];
    if(e.kind<1||e.kind>3||e.len<35||e.side<1.6)continue;
    for(const sign of e.one?[1]:[1,-1]){
      const offset=footOffset(e,sign);
      let path=[];
      for(let d=7;d<=e.len-7;d+=4){
        const p=e.path.at(d),u=Math.round((p.x-p.dz*offset)*10),v=Math.round((p.z+p.dx*offset)*10);
        const [a,b]=path.at(-1)||[u,v];
        if(Math.hypot(u-a,v-b)>58||city.clearance(u/10,v/10,.6)<.6||
          !(network?pavementOpen(city,a/10,b/10,u/10,v/10):
            city.open(a/10,b/10,u/10,v/10,.38))||city.roof(u/10,v/10)){
          add(path);path=[];continue;
        }
        if(!path.length||Math.hypot(u-a,v-b)>18)path.push([u,v]);
      }
      add(path);
    }
  }
  return data;
}
