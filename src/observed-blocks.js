// Some long footprints are flats over shops, others are industrial sheds.
// Match the original corner and seed after City has constructed solid rings.
// No change to tile records, corners or the IDs of neighbouring addresses.
const runs=new Map([
  // Carte.ma 3003704–06, boulevard Mohamed Bouziane.
  [69369,[28520,133,'shops',167]],
  [68462,[28340,131,'gable',167]],
  [68043,[28559,110,'gable',167]],
  [67578,[28778,150,'gable',167]],
  // 3002579–83, the adjoining sheds along boulevard Ali Yata.
  [72465,[-4756,102,'yard',66]],
  [72547,[-4550,120,'yard',66]]
]);

export function observedHeight(b){
  const r=b.rings[0],run=runs.get(Math.round(r[0]*10));
  if(!run||Math.round(r[1]*10)!==run[0]||b.seed*256!==run[1]||b.bare||b.skip)return;
  b.observed=run[2];
  b.style=run[2]==='yard'?4:2;
  return run[3]/10;
}

const plaster=['#efe4ce','#f6ecd8','#e6d7bf','#f2e7d4','#ede0ca'];
// Ordinary walls and mouldings share the existing building buffers. One
// long retail front is divided at the changes of paint, not into new lots.
export function observedWall(b,t,x,z,X,Z,{wall,colour},ledge){
  const H=b.h,L=Math.hypot(X-x,Z-z),dx=(X-x)/L,dz=(Z-z)/L;
  const panel=(a,c,y,h,seed,style,paint)=>wall(t,x+a*dx,z+a*dz,x+c*dx,z+c*dz,
    y,h,H+.5,seed,style,colour(paint));
  if(b.observed==='yard'){
    // The whitewash turns onto the long west return seen on approach.
    // Retain the delivery doors on the back of the warehouses.
    const street=dz*.375-dx*.927,approach=-dz*.927-dx*.375;
    if(street<.6&&approach<.6)return false;
    panel(0,L,0,2.4,b.seed,8,'#f3eddf');
    panel(0,L,2.4,H+.2,b.seed,6,'#c7af91');
    return true;
  }
  if(b.observed==='gable'){
    // A blank red end wall perpendicular to the residential elevation.
    if(Math.abs(dx*.883-dz*.47)>.36)return false;
    panel(0,L,0,H+.9,b.seed,7,'#bd3741');
    return true;
  }
  const front=L>170, n=Math.max(1,Math.round(L/14.3));
  for(let i=0;i<n;i++){
    const a=i*L/n,c=(i+1)*L/n,seed=(b.seed+i*.618)%1,paint=plaster[i%plaster.length];
    panel(a,c,0,H+.9,seed+(front?48:14),2,paint);
    if(!front)continue;
    const trim=colour(i%4===2?'#a25244':'#e0cbb6');
    // Raised loggia aprons on the broad street front, using near LOD only.
    for(const y of [6.9,10.1,13.3]){
      const u=a+(i%2?.2:(c-a)*.49),v=u+(c-a)*.48;
      ledge(t,x+u*dx,z+u*dz,x+v*dx,z+v*dz,dz,-dx,y,.46,.54,seed,trim);
    }
  }
  if(front)ledge(t,x,z,X,Z,dz,-dx,3.54,.18,.7,b.seed,colour('#c6b59e'));
  return true;
}
