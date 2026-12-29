// Distances estimated along the road and to its right, in metres. Origins
// are fixed to the surveyed street, not the current rider's viewpoint.
const rows=[
  [5808.7,4154.9,54],  // bd Driss El Harti, Carte.ma 3003522
  [12194.8,-2941.3,230], // route de Rabat, 3000323
  [390.6,1324.7,82] // bd Zerktouni, 1001156
];

// The first two vertices of these six procedural infill rectangles are
// the street fronts. Leave rear boundaries, indices and mapped lots intact.
function gardenSetback(raw){
  const lots=[3829,3958,4097,3846,3964,4093].map((x,i)=>{
    const b=raw.infill?.[i<3?118+i:121+i],p=b?.[3][0];
    if(p?.length===8&&p[0]===x&&p[1]===[13377,13359,13339,13135,13118,13100][i])return p;
  });
  if(lots.some(p=>!p))return false;
  lots.forEach((p,i)=>{
    const s=i<3?1:-1;
    p[0]+=s*8;p[1]+=s*59;p[4]-=s*8;p[5]-=s*59;
  });
  return true;
}

export function dressRoutes(raw,study){
  if(!study?.path||!(raw.garden?.length>=4))return;
  const plants=[[],[],[]];
  for(const [i,[x,z,bearing]] of rows.entries()){
    if(!study.path.some(([a,b,r])=>(x-a)**2+(z-b)**2<r*r))continue;
    const s=Math.sin(bearing*Math.PI/180),c=Math.cos(bearing*Math.PI/180);
    const point=(u,v,k)=>[Math.round((x+s*u+c*v)*k),Math.round((z-c*u+s*v)*k)];
    const trees=(kind,v,...stops)=>{
      for(const u of stops)plants[kind].push(point(u,v,2));
    };
    const wall=(start,end,v,seed)=>{
      const [a,b]=point(start,v,10),[A,B]=point(end,v,10);
      raw.walls.push([0,[a,b,A-a,B-b],seed]);
    };
    if(i===0){
      // Stagger the dense outer canopy. The side road opens at 39–48 m.
      trees(0,8.6,3,10,16,24,32,55,64,78,86);
      trees(0,12.4,6,13,20,30,61,72);
      trees(0,-8,8,21,35,52,68,82);
      trees(0,-26,15,28,47,78);
      wall(-3,35,-24.5,53);
      wall(41,82,-24.5,53);
    }else if(i===1){
      // Short white enclosures, leaving access between their ends.
      wall(-4,21,-17.4,54);
      wall(28,49,-17.4,53);
      wall(56,81,-16.2,54);
      trees(0,-18.5,4,11,18,37);
      trees(1,-18.5,25,32);
      trees(0,9,7,18,24,49,60,78);
      trees(1,11,14,54,71);
    }else if(gardenSetback(raw)){
      // Low iron railing on the right, pale rendered wall on the left.
      for(const [v,seed] of [[12.2,65],[-12.2,54]]){
        wall(-3,12,v,seed);wall(16,30,v,seed);
      }
      trees(1,14.4,4,11,21,28);
      trees(0,15.2,7,17,25);
      trees(0,-14.5,4,11);
      trees(2,-14.5,18,26);
      trees(1,-5,57,65);
      trees(1,1,55,68);
    }
  }
  // The garden is one continuous delta stream in half metres. Append
  // within the species row and restore the anchor of the following row.
  if(!plants.some(row=>row.length))return;
  let x=0,z=0;
  for(let i=0;i<plants.length;i++){
    const line=raw.garden[i],next=raw.garden[i+1];
    for(let j=0;j<line.length;j+=2){x+=line[j];z+=line[j+1]}
    const a=x,b=z;
    for(const [u,v] of plants[i]){line.push(u-x,v-z);x=u;z=v}
    next[0]+=a-x;next[1]+=b-z;
  }
}
