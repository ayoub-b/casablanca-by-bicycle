// The west boundary of the original map cut both carriageways short of
// the Oued Laou junction. These five directed links exactly match the
// clipped data/network/-3_1.json tile (including the two curved turns).
// A partial tile can provide ANY subset of the links. Append only missing
// nodes and ways, after all tile indices have been assigned.
const nodes=[[-4882.7,3817.4],[-5098,3892.2],[-5107.5,3895.5],[-5098.4,3910],[-4995,3871.6]];
const links=[
  [0,1,1,10.3,[-4927,3832,-5095.7,3891.4]], // OSM 174297761
  [1,2,1,10.3,[]],
  [2,3,2,7,[-5104.8,3905,-5103.5,3906.9,-5101.2,3908.8]],
  [3,1,2,7,[-5097.3,3904.7,-5096.8,3899.9,-5097.1,3896]],
  [3,4,1,5.1,[]] // OSM 422540960
];

export function closeOumRabia(city,Path){
  const {edges,nodes:xy,names}=city;
  const west=edges[11748],east=edges[11773];
  if(west?.b!==8824||east?.a!==8841||names[west.name]?.[0]!=='Boulevard Oued Oum Rabia'||
     names[1063]?.[0]!=='Boulevard Oued Laou')return;
  const ids=[west.b,-1,-1,-1,east.a];
  const matches=(i,[x,z])=>Math.abs(xy[2*i]-x)<.01&&Math.abs(xy[2*i+1]-z)<.01;
  if(!matches(ids[0],nodes[0])||!matches(ids[4],nodes[4]))return;
  // Only an extension can reach the three points beyond the old city.
  for(let i=21693;i<xy.length/2;i++){
    if(xy[2*i]>-5096||xy[2*i]<-5108)continue;
    for(let k=1;k<=3;k++)if(matches(i,nodes[k]))ids[k]=i;
  }
  const add=[];
  for(let i=1;i<=3;i++)if(ids[i]<0){
    ids[i]=(xy.length+add.length)/2;
    add.push(...nodes[i]);
  }
  if(add.length){
    city.nodes=new Float32Array(xy.length+add.length);
    city.nodes.set(xy);city.nodes.set(add,xy.length);
  }
  const end=edges.length;
  for(const [u,v,kind,w,interior] of links){
    const a=ids[u],b=ids[v];
    let found;
    for(let i=30128;i<end;i++)if(edges[i].a===a&&edges[i].b===b){found=edges[i];break}
    if(found){
      // Secondary links in this junction are one-way even for guided rides.
      if(kind===2)found.strictOneWay=true;
      continue;
    }
    const pts=Float32Array.from([...nodes[u],...interior,...nodes[v]]);
    const path=new Path(pts);
    edges.push({id:edges.length,a,b,kind,w,side:kind===1?2.5:2.2,one:1,strictOneWay:true,
      name:kind===1?west.name:1063,path,pts,len:path.length,westLink:true});
  }
  if(city.bounds[0]>-5150){
    // One 128 m roof cell. Keep the existing Atlantic cap in place.
    city.coastWest=city.bounds[0];
    city.bounds=city.bounds.slice();
    city.bounds[0]-=128;
  }
}
