// The central ride keeps its original identifiers, including the hand-built
// joins and monuments appended by City. Network starts use their own tiles.
import {addBakkal} from './bakkal.js';
import {marketStalls,shoppers} from './selk-life.js';
import {addSelk} from './souk-selk.js';
import {clubParking} from './parking.js';
import {outerTracks} from "./outer-rails.js";
import {addRimWalls} from './rim-walls.js';
export function addOuterRoads(city,pack,Path,decode){
  const first=city.edges.length,ids=new Map(),newNodes=[];
  const names=new Map(city.names.map((n,i)=>[n.join('|'),i]));
  const key=(x,z)=>Math.round(x*10)*1e6+Math.round(z*10);
  const old=city.nodes,bounds=city.bounds.slice();
  for(let i=0;i<old.length;i+=2)ids.set(key(old[i],old[i+1]),i/2);
  function node(x,z){
    const k=key(x,z);
    if(ids.has(k))return ids.get(k);
    const id=city.adj.length;
    city.adj.push([]);newNodes.push(x,z);ids.set(k,id);
    return id;
  }
  for(const [kind,w,one,label,line]of pack.roads){
    const pts=decode(line),a=node(pts[0],pts[1]),b=node(pts.at(-2),pts.at(-1));
    // A block can have two distinct lanes joining the same junctions.
    if(a===b||city.adj[a].some(e=>{
      if(e.kind!==kind||e.pts.length!==pts.length)return false;
      if(e.b===b)return pts.every((x,i)=>x===e.pts[i]);
      return !e.one&&!one&&e.a===b&&pts.every((x,i)=>x===e.pts[pts.length-2-i+2*(i%2)]);
    }))continue;
    const k=label.join('|');
    if(!names.has(k)){names.set(k,city.names.length);city.names.push(label)}
    const path=new Path(pts);
    // The existing link flag gives each extra street its own prop seed.
    const e={id:city.edges.length,a,b,kind,w:w/10,side:[2.8,2.5,2.2,1.7,1][kind],
      one,strictOneWay:!!one,name:names.get(k),path,pts,len:path.length,westLink:true};
    // A parked car centred 0.95 m from the kerb must leave a usable
    // cycle line. Empty bays disable random parking on narrow streets.
    if((kind===2||kind===3)&&w<82)e.bays=[];
    city.adj[a].push(e);city.adj[b].push(e);city.edges.push(e);
    for(let i=0;i<pts.length;i+=2){
      const x=pts[i],z=pts[i+1];
      bounds[0]=Math.min(bounds[0],Math.floor(x)-90);
      bounds[1]=Math.min(bounds[1],Math.floor(z)-90);
      bounds[2]=Math.max(bounds[2],Math.ceil(x)+90);
      bounds[3]=Math.max(bounds[3],Math.ceil(z)+90);
    }
  }
  city.nodes=new Float32Array(old.length+newNodes.length);
  city.nodes.set(old);city.nodes.set(newNodes,old.length);
  city.bounds=bounds;
  city.outerTracks=outerTracks();
  for(const [h,style,seed,rings]of pack.houses)
    city.buildings.push({h:h/10,style,seed:seed/256,rings:rings.map(decode)});
  for(const ring of pack.green)city.ground.green.push([decode(ring)]);

  addRimWalls(city,pack.walls,decode);
  addBakkal(city);
  addSelk(city);
  if(city.selkTrees){
    city.selkStalls=marketStalls;
    city.selkShoppers=shoppers;
  }
  // Use only mapped streets to extend the book and shareable positions.
  city.onOuterRoad=outerStreet(city,first);
}

function outerStreet(city,first){
  return (x,z)=>{
    const hit=city.nearestStreet(x,z,e=>e.id>=first,30);
    return !!hit&&hit.d<Math.max(14,hit.edge.w/2+6);
  };
}

// Both tables are delta coded. The new links start after the last original
// pavement, so no central route, crossing or place changes its index.
// Two compact bays on Bd de Bourgogne. The centre of each adjoining
// walk moves out to 2.77 m past the road edge, behind the parked cars.
// Deltas in dm. Only six new pavement nodes move. No crossings or links
// change and a different snapshot falls back to the original street.
function clubWalk(pack){
  const walk=pack.walk,pts=walk?.points;
  if(!pts||walk.base[0]!==504888||pts.length!==12996||
      ![-68,42,-55,26,-68,42,-37,16].every((v,i)=>pts[i+444]===v)||
      ![-33,23,-72,35,-51,33,-72,35].every((v,i)=>pts[i+514]===v))return walk;
  const points=pts.slice();
  for(const [k,x,z] of [[222,-6,-10],[223,-4,-7],[224,-6,-10],
      [257,4,7],[258,6,10],[259,4,7]]){
    points[k*2]+=x;points[k*2+1]+=z;
    points[k*2+2]-=x;points[k*2+3]-=z;
  }
  return {...walk,points};
}
export function centralExtension(pack){
  const walk=clubWalk(pack);
  return {
    extend(city,Path,decode){
      const start=city.edges.length;
      addOuterRoads(city,pack,Path,decode);
      if(walk!==pack.walk)clubParking(city,start);
    },
    walk
  };
}
