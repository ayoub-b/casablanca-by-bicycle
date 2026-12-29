// Use one surface decision for paint, tyre noise and roughness. The three
// narrow carriageways are asphalt (Carte.ma 2000315, 3002336, 001702–06).
const narrowAsphalt=new Set(['Boulevard de Bouskoura','Boulevard Chouhada','Boulevard Al Joulane']);
export function cobbled(city,e){
  if(e.kind>=5)return e.kind===5;
  return e.w<4.6&&!(e.w===4.5&&e.one&&e.kind<=2&&city.atlas?.network&&
    narrowAsphalt.has(city.names[e.name][0]));
}

// OSM carriageway samples by corridor. The map has simplified widths and
// no per-edge lane count. On mixed streets, only use three lanes where the
// pavement actually fits them. A divided boulevard has one edge per side.
const three=new Set(['far','zerktouni','abdelmoumen','roudani','moulay-youssef',
  'mohammed-vi','ghandi','el-fida','resistance','al-qods','panoramique',
  'khattabi','sidi-abderrahmane']);
const four=new Set(['anfa','yacoub','bordeaux','panoramique']);

// Clip in centreline metres. The two signed widths below let Flat.ribbon
// apply the road's own mitres to both sides of the paint, including bends
// within a dash. Share the same clipped path across parallel stripes.
function trace(path,a,b){
  const first=path.at(a),last=path.at(b),p=[first.x,first.z];
  const {cum,pts}=path;
  function append(x,z){
    // Retain every real bend, even when the map contains many short edges.
    const n=p.length;
    if(n>=4){
      const u=p[n-2]-p[n-4],v=p[n-1]-p[n-3],dx=x-p[n-2],dz=z-p[n-1];
      if(u*dx+v*dz>0 && Math.abs(u*dz-v*dx)<1e-8)p.length-=2;
    }
    p.push(x,z);
  }
  for(let i=1;i<cum.length-1 && cum[i]<b-.0001;i++){
    if(cum[i]<=a+.0001 || cum[i]-cum[i-1]<.0001)continue;
    append(pts[2*i],pts[2*i+1]);
  }
  append(last.x,last.z);
  return p;
}

export function paintLanes(L,e,deg){
  if(e.kind>3 || e.w<=5.8)return;
  const a=deg[e.a]>2?11:0,b=e.len-(deg[e.b]>2?11:0);
  if(b-a<.1)return;
  const id=e.axis?.id,w=e.w;
  const wide=!e.one && (w>12 || (four.has(id)&&w>=11));
  function stripe(pts,off){
    L.line.ribbon(pts,.07-off,.07+off);
  }
  // Flat assigns a ribbon to the tile containing its first point. Split
  // kilometre-long roads only inside straight segments, never at a bend:
  // a joined pair then has identical end normals and preserves culling.
  if(e.kind<=2 || wide)for(let start=a;start<b;){
    let end=b;
    if(b-start>144){
      end=start+128;
      const margin=.9*w+.2; // clear the longest mitre even at a tight corner
      for(const s of e.path.cum)if(Math.abs(end-s)<margin)end=s+margin;
      end=Math.min(end,b);
    }
    const road=trace(e.path,start,end);
    if(e.kind<=2){
      stripe(road,.32-w/2);
      stripe(road,w/2-.32);
    }
    if(wide){
      stripe(road,-.12);
      stripe(road,.12);
    }
    start=end;
  }
  let offset=0;
  if(e.one){
    if(id==='mohammed-v')return;
    if(three.has(id) && w>=8.2)offset=w/6;
    else if(w<=6.2 && !id)return;
  }else if(wide)offset=w/4;
  else if(!e.mood)return;
  for(let s=a;s+3<b;s+=8){
    const dash=trace(e.path,s,s+3);
    stripe(dash,offset);
    if(offset)stripe(dash,-offset);
  }
}
