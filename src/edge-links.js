// Links at the edge of the original districts, from data/network/0_0
// (Ibn Tachafine, Ifni and Émile Zola) and -1_0 (Ben Kaddour). Preserve
// the directed endpoints, the intermediate vertices and the lane widths.
// Nodes [x,z,base index] without an index may already exist in a tile.
const nodes=[
  [2160.5,854.4,7839],[2358.6,887.2],[2368.3,874.5],[2238.2,862.5,7851],[2246.8,994.1,7866],
  [2240,69.4,7869],[2340,-10.1],[2413.8,32.5],[2347.9,98.7],[2300.6,145.4,7878],
  [-2267.5,448.2,1793],[-2343.7,475.3],[-2340.6,486.5],[-2188.3,433.4,1777]
];
// from, to, road class, metres, one-way, street, interior coordinates.
const links=[
  [0,1,0,5.3,1,955,[2170.7,857.2,2192.2,863.8,2213.4,869.5,2225.9,872.5,2245.7,875,2279.2,878.6]],
  [1,2,2,13.4,0,-1,[]],
  [2,3,0,10.3,1,955,[2282.3,866.8,2254.4,864.3]],
  [4,1,2,7.1,0,998,[]],
  [5,6,1,13.5,0,986,[2264.2,50.2]],
  [7,6,3,7,0,991,[2356.4,-1.6]],
  [8,7,3,7,0,975,[]],
  [9,8,3,7,0,975,[]],
  [10,11,1,7.1,1,320,[]],
  [12,13,1,7.1,1,320,[-2289.4,468.7]]
];
export function restoreDistrictLinks(city,Path){
  const {edges,nodes:xy,names}=city;
  const ids=nodes.map(([, ,i])=>i);
  const matches=(i,[x,z])=>Math.abs(xy[2*i]-x)<.01&&Math.abs(xy[2*i+1]-z)<.01;
  if(names[955]?.[0]!=='Boulevard Youssef Ibn Tachafine'||
     names[986]?.[0]!=='Boulevard Émile Zola'||names[320]?.[0]!=='Boulevard Abdellatif Ben Kaddour'||
     nodes.some((n,k)=>ids[k]!==undefined&&!matches(ids[k],n)))return;

  // Map the external corners only. The original indices and any previously
  // attached nodes (including a partial network corridor) stay unchanged.
  for(let i=21693;i<xy.length/2;i++){
    const x=xy[2*i];
    if(x>=2340&&x<2414){
      for(const k of [1,2,6,7,8])if(matches(i,nodes[k]))ids[k]=i;
    }else if(x>=-2344&&x<-2340){
      for(const k of [11,12])if(matches(i,nodes[k]))ids[k]=i;
    }
  }
  const add=[];
  for(const k of [1,2,6,7,8])if(ids[k]===undefined){
    ids[k]=(xy.length+add.length)/2;
    add.push(...nodes[k]);
  }
  if(add.length){
    city.nodes=new Float32Array(xy.length+add.length);
    city.nodes.set(xy);city.nodes.set(add,xy.length);
  }
  const stop=edges.length;
  for(const [u,v,kind,w,one,key,inside] of links){
    const a=ids[u],b=ids[v];
    // Ben Kaddour is joined only to actual district nodes. Without
    // either atlas stop a synthetic dead end would lead out of town.
    if(a===undefined||b===undefined)continue;
    let found=false;
    for(let i=30128;i<stop;i++){
      const e=edges[i];
      if((e.a===a&&e.b===b)||(!one&&e.a===b&&e.b===a)){found=true;break}
    }
    if(found)continue;
    let name=key;
    if(name===-1){
      name=names.findIndex(n=>n[0]==='Boulevard Bahmad');
      if(name<0)name=names.push(['Boulevard Bahmad',''])-1;
    }
    const pts=Float32Array.from([...nodes[u].slice(0,2),...inside,...nodes[v].slice(0,2)]);
    const path=new Path(pts);
    edges.push({id:edges.length,a,b,kind,w,side:[2.8,2.5,2.2,1.7][kind],one,name,path,pts,
      len:path.length,westLink:true});
  }
}
