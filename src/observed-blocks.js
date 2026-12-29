// Some long footprints are flats over shops, others are industrial sheds.
// Match the original corner and seed after City has constructed solid rings.
// No change to tile records, corners or the IDs of neighbouring addresses.
const runKey=(x,z)=>x*1048576+z;
const runs=new Map([
  // 3001784–88. Youssef Ibn Tachafine. The long sunshades face the
  // industrial building across the avenue. Both share the OSM outlines.
  [44871,[12881,94,'slats',167,.454,-.891]],
  [42179,[11005,167,'slats',167,.454,-.891]],
  [44126,[11514,85,'cornermarket',167,-.454,.891]],
  [43777,[10980,83,'archedgate',69,-.454,.891]],
  [43629,[11076,86,'strip',167,-.454,.891]],
  // 2001757–61. Oued Daoura. The residential row with red and cream
  // lintels faces shuttered garages on the other side of the shrubs.
  [-60516,[51447,28,'strip',135,.438,-.899]],
  [-60577,[51568,29,'strip',135,.438,-.899]],
  [-60687,[51361,30,'plain',135,.438,-.899]],
  [-60728,[51443,31,'plain',135,.438,-.899]],
  [-60872,[51260,33,'plain',135,.438,-.899]],
  [-60940,[51376,34,'plain',135,.438,-.899]],
  [-61058,[51316,38,'brick',135,.438,-.899]],
  [-61111,[51292,51,'brick',135,.438,-.899]],
  [-61157,[51125,40,'brick',135,.438,-.899]],
  [-60289,[51301,217,'plain',135,-.438,.899]],
  [-61157,[50764,194,'plain',135,-.438,.899]],
  [-61351,[50621,196,'plain',135,-.438,.899]],
  // 3003807–10. Boulevard du Nil. A public forecourt and white wings,
  // then the one-storey building across the side street. No added signs.
  [50269,[39242,83,'civic',111,-.99,-.16,.16,-.99]],
  [49063,[39436,218,'office',43,-.588,-.809,.809,-.588]],
  [49564,[38815,154,'strip',135,.588,.809]],
  [49555,[38831,208,'rosebay',135,.588,.809]],
  [49438,[38935,170,'rosebay',135,.588,.809]],
  [49316,[38875,126,'strip',135,.588,.809]],
  [49199,[39018,62,'rosebay',103,.588,.809]],
  [49177,[39122,72,'rosebay',103,.588,.809]],
  [49059,[39103,84,'strip',135,.588,.809]],
  // 3001698l–1701l. Separate plaster panels and arched window surrounds.
  [57632,[13843,221,'gallery',167,-.156,-.988]],
  [57468,[13860,222,'roses',167,-.156,-.988]],
  [57244,[13883,223,'strip',135,-.156,-.988]],
  [57346,[13469,248,'rosebay',71,.156,.988]],
  [57218,[13472,157,'strip',71,.156,.988]],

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
].map(([x,row])=>[runKey(x,row[0]),row]));

export function observedHeight(b){
  const r=b.rings[0],run=runs.get(runKey(Math.round(r[0]*10),Math.round(r[1]*10)));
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
    const front=L>(kind==='rosebay'?4.5:5)&&(dz*nx-dx*nz>.9||rx!=null&&dz*rx-dx*rz>.9);
    const cap=(u,v,y,h,d,tint)=>ledge(t,x+u*dx,z+u*dz,x+v*dx,z+v*dz,dz,-dx,
      y,h,d,b.seed,colour(tint));
    // The white building on Boulevard du Nil has a diagonal plan. The
    // side and front photographs show narrow grouped vertical openings.
    if(kind==='civic'||kind==='office'){
      const paint=kind==='civic'?'#f8f3e8':'#e6d3ad';
      if(!front){panel(0,L,0,H+.86,b.seed,8,paint);return true}
      const count=Math.max(2,Math.round(L/(kind==='civic'?2.08:4.7)));
      for(let j=0;j<count;j++){
        const a=L*j/count,c=L*(j+1)/count,w=(c-a)*.31,door=j===(count>>1);
        panel(a,a+w,0,H+.86,b.seed,8,paint);
        let last=0;
        panel(c-w,c,0,H+.86,b.seed,8,paint);
        for(let f=0;f<(kind==='civic'?3:1);f++){
          const base=f?4+(f-1)*3.2:0,y=base+(door&&!f?.08:.72);
          panel(a+w,c-w,last,y,b.seed,8,paint);
          panel(a+w,c-w,y,base+3,b.seed,8,j%3?'#3b454b':'#596568');
          last=base+3;
        }
        panel(a+w,c-w,last,H+.86,b.seed,8,paint);
      }
      cap(0,L,3.55,.18,.55,paint);
      return true;
    }
    if(kind==='archedgate'){
      const ivory='#eee7d9',stone='#b99672',door='#504c51';
      const side=(a,c)=>{
        panel(a,c,0,1.52,b.seed,6,'#a69b90');
        panel(a,c,1.52,H+.86,b.seed,8,ivory);
      };
      if(!front||L<44){side(0,L);return true}
      // A closed arched door at 3001787. Short chord sections form
      // the voussoirs without adding another material or draw pass.
      const m=L*.55,r=2.86;
      side(0,m-r);side(m+r,L);
      for(let j=0;j<20;j++){
        const a=m-r+2*r*j/20,c=a+r*.10;
        const h=2.46+Math.sqrt(r*r-((a+c)*.5-m)**2);
        panel(a,c,0,h,b.seed,7,door);
        panel(a,c,h,h+.34,b.seed,8,stone);
        panel(a,c,h+.34,H+.86,b.seed,8,ivory);
      }
      for(const u of [m-r-.28,m+r])cap(u,u+.28,0,2.95,.22,stone);
      cap(0,L,H+.54,.31,.29,'#e6ddcd');
      return true;
    }
    if(kind==='plain'||kind==='brick'){
      const colour=kind==='brick'?'#b46154':plaster[b.frontage[1]%5];
      if(!front){panel(0,L,0,H+.85,b.seed+14,2,colour);return true}
      const n=Math.max(1,Math.round(L/10.5));
      for(let j=0;j<n;j++){
        const a=j*L/n,c=(j+1)*L/n,t=(b.seed+j*.683)%1;
        // White and clay frames, small upper windows, no invented text.
        const skin=kind==='brick'?colour:plaster[(b.frontage[1]+j)%5];
        panel(a,c,3.8,H+.85,t+16,2,skin);
        const hue=kind==='brick'?'#925856':['#94827a','#a59d93','#988778'][(b.frontage[1]+j)%3];
        for(let i=0;i<3;i++){
          const u=a+i*(c-a)/3,v=u+(c-a)/3;
          panel(u,u+.24,0,3.8,t,8,skin);
          panel(u+.24,v,0,2.95,t,4,hue);
          panel(u+.24,v,2.95,3.8,t,8,skin);
        }
        cap(a,c,3.7,.26,.55,skin);
        cap(a+.19,c-.19,2.91,.16,.15,'#855c48');
      }
      return true;
    }
    // Keep anonymous shops anonymous. Ribbed metal shutters, transoms,
    // a dark central mullion and a projecting awning, with no text atlas.
    const storefront=(a,c,seed,paint,accent)=>{
      const n=Math.max(1,Math.round((c-a)/4.3));
      for(let j=0;j<n;j++){
        const u=a+j*(c-a)/n,v=u+(c-a)/n,m=(u+v)*.5;
        const shut=(seed*19+j*.618)%1>.68;
        panel(u,u+.29,0,3.98,seed,8,paint);
        if(shut)panel(u+.29,v,0,2.77,seed,4,'#a2978b');
        else{
          panel(u+.29,m-.055,0,2.77,seed,8,'#394147');
          panel(m-.055,m+.055,0,2.77,seed,8,'#b3ab98');
          panel(m+.055,v,0,2.77,seed,8,'#434951');
        }
        panel(u+.29,v,2.77,3.03,seed,8,accent);
        panel(u+.29,v,3.03,3.98,seed,8,paint);
      }
    };
    if(kind==='strip'||kind==='rosebay'){
      const paint=kind==='rosebay'?'#d18b7c':plaster[b.frontage[1]%5];
      if(!front){panel(0,L,0,H+.86,b.seed+14,2,paint);return true}
      const accent=kind==='rosebay'?'#963843':'#b38969';
      storefront(0,L,b.seed,paint,accent);
      panel(0,L,3.98,H+.86,b.seed+(H>11?8:16),2,paint);
      cap(.08,L-.08,3.03,.22,.85,accent);
      for(let y=6.9;y<H;y+=3.2)cap(0,L,y,.24,.34,paint);
      return true;
    }
    if(kind==='slats'||kind==='cornermarket'){
      const n=Math.max(1,Math.round(L/12));
      const market=kind==='cornermarket';
      if(!front){panel(0,L,0,H+.86,b.seed+14,2,'#efe5d2');return true}
      for(let i=0;i<n;i++){
        const a=i*L/n,c=(i+1)*L/n,t=(b.seed+i*.618)%1;
        const paint=market?'#f8edd9':['#dbc7a6','#ece2d0','#cb8069','#f3e8d5','#e7d4be'][i%5];
        cap(a,c,3.55,.35,.68,market?'#9c3438':'#d4c9bd');
        storefront(a,c,t,paint,market?'#a93037':'#a38769');
        if(!market&&L>24){
          const u=a+(i%2?.14:.43)*(c-a),v=u+.39*(c-a);
          panel(a,u,3.98,H+.86,t+14,2,paint);
          panel(v,c,3.98,H+.86,t+14,2,paint);
          panel(u,v,3.98,H+.86,t,4,i%5===2?'#914c49':'#736867');
          for(let f=0;f<4;f++){
            const y=4.14+f*3.2;
            cap(u-.06,v+.06,y-.14,.22,.26,'#dcd3bf');
          }
        }else panel(a,c,3.98,H+.86,t+(market?8:14),2,paint);
      }
      return true;
    }
    if(kind==='gallery'||kind==='roses'){
      const rose=kind==='roses',cream='#eee0c8',dark=rose?'#dc9886':'#744e41';
      if(!front){panel(0,L,0,H+.86,b.seed,8,cream);return true}
      storefront(0,L,b.seed,cream,dark);
      if(!rose){
        panel(0,L,3.98,7.15,b.seed+14,2,cream);
        panel(0,L,7.15,13.4,b.seed+8,2,dark);
        panel(0,L,13.4,H+.86,b.seed+14,2,cream);
        for(const y of [7.03,13.38,16.75])cap(0,L,y,.25,.58,cream);
      }else{
        const bays=Math.round(L/3.6),span=L/bays;
        for(let i=0;i<bays;i++){
          const a=i*span,c=a+span,r=span*.365;
          panel(a,a+.135*span,3.98,H+.86,b.seed,8,cream);
          panel(c-.135*span,c,3.98,H+.86,b.seed,8,cream);
          const left=a+.135*span,right=c-.135*span;
          for(let f=0;f<4;f++){
            const y=3.98+f*3.2;
            panel(left,right,y,y+1.23,b.seed,8,dark);
            panel(left,right,y+1.23,y+2.68,b.seed,8,'#644a41');
            if(f<3)panel(left,right,y+2.68,y+3.2,b.seed,8,dark);
            else for(let j=0;j<12;j++){
              const u=left+j*r/6,v=u+r/6,m=(u+v-a-c)*.5;
              const h=y+2.71+.85*Math.sqrt(1-(m/r)**2);
              panel(u,v,y+2.68,h,b.seed,8,dark);
              panel(u,v,h,H+.86,b.seed,8,cream);
            }
            cap(left,right,y+1.14,.11,.21,'#ad7568');
          }

        }
      }
      cap(0,L,3.5,.31,.72,'#b07860');
      return true;
    }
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
