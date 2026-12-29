// OSM wall geometry selected and checked offline by check-rim-walls.mjs.
// Use the ordinary masonry and moulding passes. Two neutral finishes
// without the villa renderer's automatic railings and climbing flowers.
export function addRimWalls(city,rows,decode){
  if(!rows)return;
  for(const [way,line] of rows){
    const high=way%2===0||way===1364930757;
    city.walls.push({pts:decode(line),seed:(high?24:7)/256,tall:high?1.85:1.6});
    if(way===1364930757&&line[0]===-31732&&line[1]===1537)
      city.clubTrees=clubTrees;
  }
}

// Boulevard de Bourgogne. The canopy is continuous in 000163r, 000164r,
// 000168r and 000169r. Keep the existing recess and both corners clear.
// Positions are estimates along the 44.4 m straight outer wall of the club.
function clubTrees(city,dates,fans,first,omit,saplings,greens){
  const x=-3124.5,z=133,dx=-.87225,dz=.48907;
  for(const [row,start] of [[dates,first[1]],[fans,first[2]]])
    for(let i=start;i<row.length;i++){
      const t=row[i],u=t.x-x,v=t.z-z;
      const along=u*dx+v*dz,out=u*dz-v*dx;
      // Only procedural kerb palms, not mapped trees.
      if(along> -4&&along<48&&Math.abs(out-2.7)<.6)omit.add(t);
    }
  // The archive shows a low, continuous green screen, with one taller
  // crown above. Reuse 15 short runs of garden ivy and one medium ficus.
  city.clubScreen=[];
  for(let i=0;i<15;i++){
    const d=2.35+2.83*i;
    city.clubScreen.push({
      x:x+dx*d-.64*dz,z:z+dz*d+.64*dx,y:1.55,yaw:Math.atan2(-dx,dz),
      s:1.01+.06*Math.sin(i),sz:1.45,sy:2.24+.52*Math.cos(1.77*i)+.28*Math.sin(i*.65),
      color:greens[i%4]
    });
  }
  const a=x+dx*17.1-dz*2.15,b=z+dz*17.1+dx*2.15;
  if(!city.roof(a,b)&&city.clearance(a,b,1)>=.9&&city.open(a,b,a,b,1,2))
    saplings.push({x:a,z:b,y:-.7,yaw:2.4,s:.75,sz:.75,sy:1.04,color:greens[1]});
}
