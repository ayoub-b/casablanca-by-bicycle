// Street planting, estimated from the Carte.ma views. Each sequence describes
// successive stretches, not a random species per tree. A solid dash leaves
// room for shop signs or a transport interchange. Distances are in metres.
// F ficus, C clipped canopy, N young tree, P date palm, W Washingtonia,
// S short fan palm. First row is the pavement, second is the divider.
import { apart, Grid, seeded } from './city.js';

const avenues = {
  'mohammed-v':       ['-', 20, '-', 20],
  far:                ['FFCCF-N', 8, 'NN--', 17],
  anfa:               ['NN-CNF-WS', 12, '-', 20],
  zerktouni:          ['N-NS--N', 16, '-', 20],
  abdelmoumen:        ['N-NF--', 16, 'SSS-', 19],
  'hassan-ii':        ['SSP-F', 14, '-', 20],
  roudani:            ['N-N--F', 16, '-', 20],
  'moulay-youssef':   ['PPPPWF', 10, 'WWWWPW', 10],
  'mohammed-vi':      ['N-FNS-', 15, 'SS-W', 17],
  ghandi:             ['FFP-WN', 15, 'PPPPP', 11],
  anoual:             ['C-CF--', 14, 'W--', 23],
  'el-fida':          ['NN---', 16, 'S--', 18],
  resistance:         ['--N---', 17, '-', 20],
  yacoub:             ['PP-PPC', 13, 'S--', 19],
  bordeaux:           ['PPWNC-', 14, 'P-W', 18],
  fes:                ['--N---', 18, 'FFFFFN', 10],
  'al-qods':          ['N--FC-', 13, 'SNN-S', 15],
  panoramique:        ['NC-CP-', 13, 'SP-', 16],
  khattabi:           ['CCFFCF', 10, '-', 18],
  'sidi-abderrahmane':['N-FN--', 14, 'NNN-F', 12],
};

// Horizontal and vertical scales are deliberately independent. Young
// street trees have a narrow crown, but still let a pedestrian walk under.
const sizes = { F:[1.07,1.08], C:[.84,.96], N:[.55,.86],
  P:[.96,1.09], W:[1.01,1.04], S:[.83,.51] };

// Reserve the complete turning envelope even at a junction mapped as two
// short overlapping segments. A parallel carriageway needs less clearance.
export function clearCorner(city,e,x,z,r=4) {
  let clear=true;
  city.streets.near(x,z,12,([q,i])=>{
    if(!clear || q===e || q.kind>4)return;
    const margin=q.name===e.name ? .46 : q.kind<=2 ? r : r*.7;
    const p=q.pts;
    if(apart(x,z,p[i-2],p[i-1],p[i],p[i+1])<q.w*.5+margin)clear=false;
  });
  return clear;
}

// Determine the real width of the central reservation at this point.
// Roads are digitised in the direction of traffic. Only one side plants
// a narrow median. Keep the centre of wider tram reservations free.
function divider(city,e,p) {
  let other, width=20;
  city.streets.near(p.x,p.z,27,([q,i])=>{
    if(q===e||q.name!==e.name||!q.one)return;
    const a=q.pts, dx=a[i]-a[i-2], dz=a[i+1]-a[i-1];
    if(dx*p.dx+dz*p.dz>=-.85*Math.sqrt(dx*dx+dz*dz))return;
    if(p.dz*(a[i]-p.x)-p.dx*(a[i+1]-p.z)<=0)return;
    const w=apart(p.x,p.z,a[i-2],a[i-1],a[i],a[i+1])-(e.w+q.w)*.5;
    if(w<width){width=w;other=q}
  });
  if(!other || width<1.2)return 0;
  if(width>7.5)return 1.08;
  return e.id<other.id ? width*.5 : 0;
}

export function avenueRows(city,marks,lamps,trees,flat,palms,talls,benches,colors,hedges,reserved,roots=[]){
  const occupied=new Grid(12), rows={F:trees,C:flat,N:trees,P:palms,W:talls,S:talls};
  function block(x,z,d){occupied.addSegment(x,z,x,z,[x,z,d],d)}
  function free(x,z,d){
    let ok=true;
    occupied.near(x,z,d,q=>{
      if(ok&&(x-q[0])**2+(z-q[1])**2<(q[2]+d)**2)ok=false;
    });
    return ok;
  }
  for(const [x,z,r] of marks)block(x,z,r);
  for(const s of city.addresses?.values()??[])block(s.x,s.z,2.4);
  for(const [x,z] of city.stops)block(x,z,3);
  for(const [x,z] of city.signals)block(x,z,2);
  for(const [x,z] of city.crossings)if(city.axisAt(x,z,18))block(x,z,2.4);
  // Only index objects near the axes; this grid is discarded after setup.
  for(const row of [trees,flat,palms,talls,lamps])for(const q of row){
    if(city.axisAt(q.x,q.z,20))block(q.x,q.z,row===lamps ? .72 : 2);
  }
  return e=>{
    const id=e.axis?.id;
    // Carte.ma 3001698. These shopfronts are clear. A single row of
    // mixed-age Washingtonias follows the divider between carriageways.
    const belt=id==='survey-P' && city.names[e.name]?.[0]==='Boulevard de la Grande Ceinture'
      && e.pts[0]>=5400 && e.pts[0]<=6100 && e.pts[1]>1260 && e.pts[1]<1460;
    const plan=belt?['-',1,'W',11]:e.axis?.planting||avenues[id];
    if(!plan || e.kind>3 || e.side<1.4 || e.len<18 || !city.main[e.a])return;
    const random=seeded(e.id*19937+e.name);
    const at=(p,offset)=>[p.x-p.dz*offset,p.z+p.dx*offset];
    for(const k of [1,-1]){
      const median=e.one && k<0, pattern=plan[median?2:0],gap=plan[median?3:1];
      if(pattern==='-')continue;
      let kind=pattern[Math.floor(random()*pattern.length)];
      const skip=e.axis.family==='market' ? .21 : .09;
      for(let s=9+random()*gap*.6,i=0;s<e.len-8;s+=gap*(.94+.12*random()),i++){
        const p=e.path.at(s);
        if(i && i%5===0)kind=pattern[Math.floor(random()*pattern.length)];
        // The mature shade trees opposite the FAR hotels end before the
        // open junction. The block at the tram arcade is almost bare.
        let species=belt&&i%3===1?'S':kind;
        if(id==='far'&&!median&&p.x>595&&p.x<815)species='F';
        if(id==='anfa'&&p.x>-980)species=k===1?'S':'N';
        if(species==='-'||random()<skip)continue;
        const d=median?divider(city,e,p):Math.min(1.05,e.side*.38);
        if(!d)continue;
        const off=k*(e.w*.5+d),[x,z]=at(p,off);
        if(!free(x,z,1.9)||reserved(x,z)||city.railed(x,z,3.55)||!clearCorner(city,e,x,z)||
          !city.open(x,z,x,z,.36)||city.clearance(x,z,1.18)<1.18)continue;
        if((species==='C'||species==='F')&&city.clearance(x,z,2.58)<2.58)species='N';
        const broadleaf=species==='C'||species==='F'||species==='N';
        const [width,height]=sizes[species],scale=width*(broadleaf ? .835+.32*random() : .91+.18*random());
        const tall=id==='moulay-youssef'&&species==='W'?1.26:1;
        const sy=height*(broadleaf ? .90+.25*random() : .91+.18*random())*tall;
        const sz=scale*(broadleaf ? .81+.36*random() : .9+.18*random());
        const yaw=random()*6.283;
        rows[species].push({x,z,s:scale,sy,sz,yaw,color:colors[Math.floor(random()*colors.length)]});
        roots.push({x,z,yaw,s:scale,sz});
        // Low clipped planting on actual medians only. Share the existing
        // hedge meshes and keep gaps at crossings and around tram platforms.
        const longBed=id==='sidi-abderrahmane'||id==='al-qods';
        if(median&&d>=.85&&(longBed||id==='abdelmoumen'||id==='far')){
          for(const j of [-1,1])for(let n=0;n<(longBed?3:1);n++){
            const a=e.path.at(s+j*(1.15+n*1.52)),[u,v]=at(a,off);
            const dx=.79*a.dx,dz=.79*a.dz;
            if(!free(u,v,.88)||reserved(u,v)||!clearCorner(city,e,u,v,5)||
              !city.open(u-dx,v-dz,u+dx,v+dz,.57)||city.clearance(u,v,1.38)<1.38||
              city.railed(u-dx,v-dz,3.55)||city.railed(u+dx,v+dz,3.55))break;
            hedges.push({x:u,z:v,s:.92,sy:.65+.05*Math.sin(s*.43+j+n),sz:1.58,
              yaw:Math.atan2(a.dx,-a.dz)});
          }
        }
        block(x,z,2);
        if(median||e.side<3.7||random()>.13||e.axis.family==='market')continue;
        const q=e.path.at(s+2.7),[u,v]=at(q,off);
        if(!free(u,v,.46)||reserved(u,v)||city.railed(u,v,4)||!clearCorner(city,e,u,v,5)||
           !city.open(u-.85*q.dx,v-.85*q.dz,u+.85*q.dx,v+.85*q.dz,.4)||
           city.clearance(u,v,1.5)<1.5)continue;
        benches.push({x:u,z:v,yaw:Math.atan2(q.dz*k,q.dx*k),s:1});
        city.addSolid(u-.7*q.dx,v-.7*q.dz,u+.7*q.dx,v+.7*q.dz,.27);
        block(u,v,1.2);
      }
    }
  };
}

// Carte.ma 3003703–07. The two rows on Mohamed Bouziane have younger
// fan palms, interspersed with broadleaf shade trees on the divider.
// Preserve tree positions, colliders and the original random stream.
export function palmRows(trees,palms,talls){
  for(const row of [talls,palms,trees]){
    for(let i=row.length-1;i>=0;i--){
      const t=row[i],x=t.x-6892.9,z=t.z-2832.6;
      // Ahl Loghlam (3002813–14), Mustapha Salamat (2001827–29)
      // and Mhamed Boucetta (2000825–27). Only the three surveyed
      // planting strips use the shorter fan palms. Do not shift roots.
      if(row===palms){
        let young=false,wide=false;
        if(t.x>11115&&t.x<11220){
          const X=t.x-11165.5,Z=t.z+421.1,u=.96126*X+.27564*Z,v=-.27564*X+.96126*Z;
          young=wide=u>=-43&&u<=55&&Math.abs(v-9-u*.012)<.5;
        }else if(t.x> -6060&&t.x< -5985){
          const X=t.x+6046,Z=t.z-5696,u=.5*X+.86603*Z,v=-.86603*X+.5*Z;
          young=u>=-22&&u<=102&&Math.abs(v+(u>35?6.1:5.75))<.5;
        }else if(t.x> -5930&&t.x< -5879){
          const X=t.x+5923.6,Z=t.z-3110.7,u=.42262*X+.90631*Z,v=-.90631*X+.42262*Z;
          young=u>=-15&&u<=86&&Math.abs(v+5.35-u*.019)<.5;
        }
        if(young){
          row.splice(i,1);talls.push(t);
          t.s=t.sz=wide?.64:.52;
          t.crownScale=wide?.58:.46;
          // Lowest leaf of the 44-frond mesh lies 3.1 local metres below the joint.
          t.sy=(wide?.179:.134)+.026*Math.abs(Math.sin(t.yaw*41));
          continue;
        }
      }
      // 3001785–88. Short fan palms on the narrow Tachafine median.
      if(row===palms&&t.x>4315&&t.x<4450){
        const X=t.x-4431.1,Z=t.z-1179.4;
        const along=-.89101*X-.45399*Z,side=.45399*X-.89101*Z;
        if(along>=-14&&along<=119&&Math.abs(side+6.32+.016*along)<.85){
          row.splice(i,1);talls.push(t);
          t.s=t.sz=.68;
          t.sy=.176+.037*Math.abs(Math.sin(t.yaw*41));
          continue;
        }
      }
      if(x< -135||x>76||z< -54||z>81)continue;
      const along=-.88295*x+.46947*z,side=-.46947*x-.88295*z;
      if(along< -64||along>146)continue;
      const outside=Math.abs(side-13.4)<.9;
      if(!outside && (Math.abs(side+7.7)>1.3 || row===trees))continue;
      if(row!==talls){row.splice(i,1);talls.push(t)}
      const variation=Math.abs(Math.sin(t.yaw*41));
      t.s=t.sz=.81+.18*variation;
      t.sy=(outside?.35:.31)+.071*variation;
    }
  }
}

// A younger palm has a shorter stem, not a flattened crown. Anchor the
// petioles at the tip of the stem in each of the three detail bands.
export function fanHeads(stems){
  if(!stems.some(t=>t.sy<.72))return stems;
  return stems.map(t=>{
    if(!(t.sy<.72))return t;
    const sy=t.crownScale??Math.max(.72,(t.s||1)*.86);
    return {...t,sy,y:(t.y||0)+13*(t.sy-sy)};
  });
}
