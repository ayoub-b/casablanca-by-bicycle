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
  [72547,[-4550,120,'yard',66]],
  // Archive fronts. Width, position and height are estimates per envelope.
  // Pairs after the eave give observed outward normals, excluding rear elevations.
  // Oued Tensift, Moulouya and Rue 127. 2001695–99, 2001702–06.
  [-58693,[46006,105,'row',103,.32,.95]],
  [-55883,[45532,110,'corner',103,-.93,.37,-.37,-.93]],
  [-55718,[46078,105,'corner',103,-.93,.37,-.37,-.93]],
  [-55761,[44618,138,'hall',43,.38,.93,-.93,.37]],
  // Souk Selk 2000780–82 and Kissariat Hay Mohammadi 3002402–08.
  [-53886,[25749,66,'hall',42,.48,.88]],
  [53683,[9162,196,'hall',42,-.97,.26]],
  // 3000053–55, 3000212–16, 3003550–53, 3000023–25, 3000270–73.
  [122173,[-21408,181,'row',167,-.99,-.13,.13,-.99]],
  [122819,[-21303,207,'row',167,.13,-.99]],
  [63637,[37712,22,'arches',167,-.54,-.84,-.97,-.23]],
  [114697,[-16133,96,'row',135,-.45,-.89,-.81,.59]],
  [119961,[-25795,215,'row',135,.52,.86]],
  // 3002136–39, 3003736–38, 3003743–46, 2001526–28, 3001879–81.
  [24208,[1795,36,'row',135,.84,.55,.66,-.75]],
  [61838,[31106,77,'ribbon',135,.54,.84,-.84,.55]],
  [60559,[31707,67,'row',167,-1,0,0,-1]],
  [-51104,[36923,130,'row',135,-.99,.15]],
  [23877,[8122,76,'row',167,.79,.61,-.31,.95]],
  // 3001286–88, apartments behind the palm garden.
  [84927,[-20527,13,'flats',199,.35,.94]],
  // Corniche 1003342–46. The small buildings beside the clubs are low
  // pavilions. Shoreward the skyline opens beyond their roofs.
  [-46799,[-1692,91,'sandstone',54,.92,-.39]],
  [-47147,[-1868,135,'rose',42,-.01,-1]],
  [-47447,[-1611,41,'sandstone',53,0,-1]],
  [-46750,[-2501,146,'club',43,-.97,.2]],
  [-46749,[-2520,6,'club',43,-.97,.2]],
  [-46426,[-2390,108,'club',47,-.97,.2]],
  [-47096,[-2689,235,'club',43,-.97,.2]],
  [-47887,[-2366,12,'club',47,.11,.99]],
]);

export function observedHeight(b){
  const r=b.rings[0],run=runs.get(Math.round(r[0]*10));
  if(!run||Math.round(r[1]*10)!==run[0]||b.seed*256!==run[1]||b.bare||b.skip)return;
  b.observed=run[2];
  if(run.length>4)b.frontage=run;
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
  if(b.frontage){
    const [,,kind,,nx,nz,rx,rz]=b.frontage;
    const front=L>5&&(dz*nx-dx*nz>.9||rx!=null&&dz*rx-dx*rz>.9);
    const cap=(u,v,y,h,d,tint)=>ledge(t,x+u*dx,z+u*dz,x+v*dx,z+v*dz,dz,-dx,
      y,h,d,b.seed,colour(tint));
    if(kind==='sandstone'||kind==='rose'||kind==='club'){
      const stone=kind==='sandstone',rose=kind==='rose';
      const face=stone?'#caa46d':rose?'#c74854':'#f6efe3';
      if(!front||rose){
        panel(0,L,0,H+.48,b.seed,8,face);
        if(rose&&front)cap(0,L,H,.21,.23,'#9b2934');
      }else if(stone){
        const n=Math.max(2,Math.floor(L/1.94));
        for(let i=0;i<n;i++){
          const a=i*L/n,c=(i+1)*L/n;
          panel(a,c,0,1.02,b.seed,8,face);
          panel(a,a+.35,1.02,H-.66,b.seed,8,face);
          panel(a+.35,c-.35,1.02,H-.66,b.seed,6,'#645450');
          panel(c-.35,c,1.02,H-.66,b.seed,8,face);
          panel(a,c,H-.66,H+.48,b.seed,8,face);
          cap(a+.16,c-.16,1.02,.16,.28,'#b08756');
        }
      }else panel(0,L,0,H+.48,b.seed+46,2,face);
      if(front)cap(0,L,H+.31,.16,.26,face);
      return true;
    }
    if(kind==='hall'){
      if(!front){panel(0,L,0,H+.48,b.seed,8,'#eadac0');return true}
      // A stepped portal opposite Oued Tensift. This is a closed facade.
      const gate=b.frontage[1]===138&&L>43;
      const street=(a,c)=>{
        panel(a,c,0,H+.48,b.seed+46,2,'#efe3cf');
        const n=Math.max(1,Math.round((c-a)/6));
        for(let i=0;i<n;i++){
          const u=a+i*(c-a)/n,v=a+(i+1)*(c-a)/n;
          cap(u+.08,v-.08,3.06,.22,.85+i%3*.15,['#c7af85','#974a46','#e6dfc5','#6a8176'][i%4]);
        }
      };
      if(gate){
        const a=L*.5-3,c=a+6;
        street(0,a);
        panel(a,c,0,4.52,b.seed,7,'#473c37');
        panel(a,c,4.52,5.86,b.seed,8,'#dfded3');
        cap(a-.35,c+.35,4.42,.19,.54,'#859388');
        street(c,L);
      }else street(0,L);
      return true;
    }
    const n=Math.max(1,Math.round(L/(kind==='row'?10.5:13)));
    for(let i=0;i<n;i++){
      const a=i*L/n,c=(i+1)*L/n,seed=(b.seed+i*.618)%1;
      const shade=kind==='corner'?(b.frontage[0]===45532?'#e7bc88':i?'#fbf2e7':'#f1cebd'):
        kind==='row'&&H<11&&i%5===1?'#bd635b':plaster[(i+b.frontage[1])%plaster.length];
      const shop=front&&kind!=='flats';
      const form=kind==='corner'?16:kind==='ribbon'?8:i%3===0?10:14;
      panel(a,c,0,H+.9,seed+form+(shop?32:0),shop&&kind==='arches'?1:2,shade);
      if(!front)continue;
      if(shop)cap(a+.12,c-.12,3.32,.19,i%2?.54:.83,kind==='corner'?'#9e444d':'#dbc6a7');
      if(kind==='ribbon'||kind==='arches'||kind==='flats')
        for(let y=6.9;y<H;y+=3.2)
          cap(a,kind==='ribbon'?c:a+(c-a)*.44,y,.32,.45,kind==='ribbon'?'#b87a6c':'#dfcfbc');
    }
    return true;
  }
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
