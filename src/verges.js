import {plantBorders,wallFinish} from './planted-borders.js';

// Permanent physical features alongside the network. The first coordinate
// identifies each chunk in decimetres except half-metre garden positions.
// Retain source IDs for comparison. Negative IDs reference an archive view.
const zones={D:'dirt',P:'pitch',K:'parking',G:'green'};
export function selectVerges(rows,path){
  const found=[];
  for(const item of rows){
    const [code,,p]=item,isZone=zones[code],scale=code==='S'?.5:.1;
    const ring=isZone?p[0]:p,x=ring[0]*scale,z=ring[1]*scale,extra=isZone?220:70;
    for(let i=0;i<path.length;i++){
      const a=path[i];
      if((x-a[0])**2+(z-a[1])**2<(a[2]+extra)**2){found.push(item);break;}
    }
  }
  return found;
}

export function vergeDetail(data,rows){
  if(!rows)return;
  // Walls use existing plain cement and fence finishes. Never create an
  // opening or a gate where the source has none.
  const plants=Array.from({length:7},()=>[]);
  for(const [code,id,p]of rows){
    if(code==='T')data.trees.push(p);
    else if(code==='S')plants[6].push(p);
    else if(code==='W'||code==='F')data.walls.push([0,p,code==='F'?65:wallFinish(id,p)]);
    else data.ground[zones[code]].push(p);
  }
  // The separate Facultés shrub patch has only archive records.
  if(data.atlas?.path && rows.some(([,id])=>id>0))plantBorders(data,plants);
  if(!plants.some(row=>row.length)||!data.garden?.[7]?.length)return;
  // Garden species share one delta chain. End the inserted rows at the
  // original start of the next species so existing plants never shift.
  let x=0,z=0;
  for(let n=0;n<=6;n++){
    const r=data.garden[n];
    for(let i=0;i<r.length;i+=2){x+=r[i];z+=r[i+1]}
    if(!plants[n].length)continue;
    const u=x,v=z;
    for(const [a,b]of plants[n]){r.push(a-x,b-z);x=a;z=b}
    data.garden[n+1][0]+=u-x;data.garden[n+1][1]+=v-z;
  }
}
