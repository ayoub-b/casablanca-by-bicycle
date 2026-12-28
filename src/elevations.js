import {civic,civicWall} from './civic-entries.js';
import {landmarkPlan,landmarks,upperLandmark,landmarkWing} from './upper-landmarks.js';
import {districtWalls,upperDistrict,districtBase} from './upper-districts.js';
import {planReturns} from './hotel-returns.js';
// Plan a single upper frontage for each surveyed wall. Coordinates have
// the same handedness as the balcony generator and the shop mesh.
import {locations} from './addresses.js';
import {hotelIds,upperHotel} from './upper-hotels.js';
import {heritageIds,narrowIds,upperHeritage} from './upper-heritage.js';

const hotels=new Set(hotelIds),heritage=new Set(heritageIds),narrow=new Set(narrowIds);
const blocks=new Set([799,659,620,1336,1286,259,352]);
export function planElevations(city){
  const walls=new Map();
  for(const [id,,,index,edge] of locations.flat()){
    if(!civic.has(id)&&!hotels.has(id)&&!heritage.has(id)&&!blocks.has(id)&&!districtWalls.has(id)&&!landmarks.has(id))continue;
    const shop=city.addresses.get(id),b=city.buildings[index];
    if(!shop||!b.bastion&&b.h-shop.h<1.6)continue;
    const r=b.rings[0],i=edge*2,j=(i+r.length-2)%r.length;
    const length=Math.hypot(r[j]-r[i],r[j+1]-r[i+1]);
    const key=index+':'+edge;
    if(!walls.has(key))walls.set(key,{b,i,length,rows:[]});
    walls.get(key).rows.push(shop);
  }
  for(const {b,i,length,rows} of walls.values()){
    const spans=(b.upperWalls??=new Map());
    rows.sort((a,b)=>a.lo-b.lo);
    const ranges=[];
    for(const [k,s] of rows.entries()){
      // On very long retail blocks only claim the matching bays.
      const isolated=civic.has(s.point)&&length>35||districtWalls.has(s.point)&&length>34||narrow.has(s.point)||length>80||blocks.has(s.point)&&length>26;
      const lo=isolated?s.lo:k?(rows[k-1].hi+s.lo)/2:0;
      const hi=isolated?s.hi:k+1<rows.length?(s.hi+rows[k+1].lo)/2:length;
      ranges.push([lo,hi]);
      s.upper={w:hi-lo-.024,x0:(s.hi+s.lo-lo-hi)/2,H:b.bastion?.top??b.h+.9};
      const combined=s.point===43&&b.h>60;
      // Do not conceal a neighbour sharing this street edge.
      const centre=(lo+hi)/2;
      const occupied=b.storefronts.filter(([edge])=>edge===i)
        .map(([,l,r])=>[l-centre,r-centre]);
      if(combined){
        for(const n of [23231,23233]){
          const side=city.buildings[n],r=side.rings[0];
          const origin=(r[0]-s.x)*s.dx+(r[1]-s.z)*s.dz;
          for(const [edge,l,r] of side.storefronts||[])if(edge===2)occupied.push([l+origin,r+origin]);
        }
      }
      if(combined){
        // The three street edges on this block are collinear. Retain all
        // three street-level addresses beneath a continuous limestone tower.
        s.upper.w=39.9;
        for(const n of [23231,23233])city.buildings[n].upperWalls=new Map([[2,[[0,14]]]]);
      }
      const wings=s.upper.wings=[];
      let left=-s.upper.w/2;
      const right=s.upper.w/2;
      for(const [l,r] of occupied.sort((a,b)=>a[0]-b[0])){
        if(Math.min(l,right)-left>.31)wings.push([left,Math.min(l,right)]);
        left=Math.max(left,r);
      }
      if(right-left>.31)wings.push([left,right]);
      // Survey distances run from the viewer's right to left. The mesh
      // rotates +Z towards (dz,-dx), so its local +X is (-dx,-dz).
      // Reflect the layout, never the geometry or the sign lettering.
      s.upper.x0*=-1;
      s.upper.wings=wings.reverse().map(([l,r])=>[-r,-l]);
      if([40,41,43,341,945].includes(s.point))planReturns(city,s,b);
      if(landmarks.has(s.point))landmarkPlan(s,b);
    }
    spans.set(i,ranges);
  }
}

export function buildElevation(shop,detail,{block,panel,quad}){
  const {w,x0,H}=shop.upper,h=shop.h,id=shop.point;
  const move=([x,y,z])=>[x-x0,y,z];
  const ctx={shop,id,w,x0,h,H,detail,
    block:(x,...args)=>block(x-x0,...args),
    panel:(x,...args)=>panel(x-x0,...args),
    quad:(a,b,c,d,...args)=>quad(move(a),move(b),move(c),move(d),...args),
    pane:(x,y,z,W,T,color='#45606b',lit=0)=>{
      // Integer part carries 16 levels of night light, fraction varies curtains.
      const key=Math.abs(Math.sin(x*2.35+y*7.7+id)*437.63)%1;
      const light=Math.round(15*Math.min(1,Math.max(0,lit)));
      panel(x-x0,y,z,W,T,color,8+(light+.02+.96*key)/16);
    }};
  if(civic.has(id))return civicWall(ctx);
  if(landmarks.has(id)){
    for(const [l,r] of shop.upper.wings)landmarkWing(ctx,l,r);
    return upperLandmark(ctx);
  }
  const district=districtWalls.has(id);
  for(const [l,r] of shop.upper.wings)(district?districtBase:arcade)(ctx,l,r);
  if(district)return upperDistrict(ctx);
  return hotels.has(id)?upperHotel(ctx):heritage.has(id)?upperHeritage(ctx):neighbourhood(ctx);
}

// In the absence of an upper-storey photograph, preserve the mapped roof
// and use local residential, retail or office motifs above the frontage.
function neighbourhood({id,w,h,H,x0,detail,block,panel,pane}){
  const office=id===799||id===620,market=id===659;
  const wall=market?'#d7bd96':id===1286?'#ebd1af':id===1336?'#d5a185':'#e5e1d7';
  const trim=id===259?'#31685f':id===352?'#ac8666':'#f1e7d5';
  const n=Math.max(2,Math.min(8,Math.round(w/(office?2.36:3.1))));
  const rows=Math.max(1,Math.round((H-h-.48)/3.12)),step=(H-h-.48)/rows,dx=w/n;
  panel(0,(h+H)/2,.094,w,H-h,wall,10);
  block(0,h+.1,.205,w,.165,.39,trim);
  for(let j=0;j<rows;j++){
    const y=h+step*(j+.53);
    for(let i=0;i<n;i++){
      const x=-w/2+dx*(i+.5),W=dx*(office?.85:.58),T=step*(office?.71:.6);
      panel(x,y,.121,W+.145,T+.171,'#7c7164');
      pane(x,y,.13,W,T,office?'#536776':'#463d37',((id+31*i+27*j)%7)<2?.64:0);
      panel(x,y,.153,.045,T,trim);
      if(detail){
        panel(x,y+T*.28,.154,W,.047,trim);
        block(x,y-T*.5,.205,W+.21,.068,.25,trim);
      }
      if(!office&&((i+j+id)%3===1||market)){
        block(x,y-T*.46,.424,W+.31,.13,.725,trim);
        panel(x,y-T*.46+.365,.813,W+.31,.65,market?'#9a7359':trim,10);
        if(detail)for(let k=-3;k<=3;k++)panel(x+k*W/7,y-T*.46+.4,.822,.024,.52,'#887562');
        block(x,y-T*.46+.75,.806,W+.36,.044,.08,'#423a35');
      }
    }
    if(office)block(0,y-step*.45,.168,w,.093,.194,trim);
  }
  block(0,H-.175,.171,w,.24,.31,trim);
  return true;
}

// Continue the sill and colonnade under the entire upper wall. Each bay is
// clipped against the premises in the address book before it gets here.
function arcade(ctx,l,r){
  const {id,h,block,panel,pane,detail}=ctx;
  const W=r-l,x=(r+l)/2;
  const dark=[40,54,41,108,341].includes(id),trans=id===945;
  const stone=trans?'#d7c6ae':id===41?'#e1ded6':dark?'#312e2a':id===43?'#d8c3a1':'#d7cdbf';
  const base=trans?'#82777a':dark?'#524845':'#a1917a';
  const sill=trans?1.13:id===186?.881:dark?.29:.52;
  const count=Math.max(1,Math.floor(W/(trans?2.36:3.38))),pitch=W/count;
  if(id===40&&W>5){
    // A recessed continuous arcade behind the independently modelled piers.
    panel(x,h*.5,.056,W,h,'#191c24');
    const bays=Math.ceil(W/3.62),dx=W/bays;
    for(let i=0;i<bays;i++){
      const u=l+(i+.5)*dx;
      pane(u,h*.438,.076,dx-.081,h*.801,i%3?'#242c35':'#383837',i%3?.14:.41);
      panel(u,h*.74,.099,dx,.05,'#7d7568');
      if(detail){
        panel(u,h*.394,.1,.049,h*.787,'#877963');
        panel(u,.179,.112,dx,.161,'#8e8879');
      }
      panel(u,h*.892,.115,dx*.291,.041,'#ffc177',3);
    }
    block(x,h-.16,.49,W,.283,.939,'#aea99c');
    block(x,h-.339,.623,W,.065,.586,'#35302d');
    return;
  }
  if(id===41&&l<0){
    // Ground floor of the tall covered passage adjoining the glazed lobby.
    const gate=r-5.02,edge=gate-4.9;
    if(edge-l>1.6)arcade({...ctx,id:54},l,edge);
    panel((edge+r)/2,h/2,.081,r-edge,h,stone,10);
    panel(gate,h/2,.122,9.36,h,'#332d25');
    for(let j=-2;j<=2;j++)pane(gate+j*1.763,h*.446,.134,1.695,h*.89,'#181d22',.21);
    for(const d of [-1,1])block(gate+4.65*d,h*.5,.316,.461,h,.544,'#efede6');
    block(gate,h-.11,.4,9.15,.22,.74,'#282823');
    return;
  }
  panel(x,h/2,.081,W,h,stone,10);
  block(x,sill/2,.139,W,sill,.2,base,10);
  block(x,h-.16,.193,W,.318,.341,stone);
  if(W<1.6)return;
  for(let i=0;i<count;i++){
    const X=l+pitch*(i+.5),B=pitch*(trans?.518:dark?.884:.706);
    const T=h-sill-(trans?.92:.55),Y=sill+T/2;
    if(trans){
      panel(X,.48,.246,B+.2,.443,'#837572',6);
      panel(X,.473,.25,B,.326,'#30241f');
      if(detail)for(let k=-2;k<=2;k++)panel(X+k*.158,.473,.254,.023,.326,'#675958');
      for(const d of [-1,1])panel(X+d*(B*.5+.047),Y,.161,.078,T+.11,'#ded4ba');
      panel(X,Y+T*.5+.05,.168,B+.224,.102,'#e6dccb');
    }
    panel(X,Y,.095,B+.087,T+.128,'#241d17');
    pane(X,Y,.105,B,T,trans?'#34483f':dark?'#483833':'#484744',((id+i)%3===1)?.34:.071);
    block(X,Y-T*.5,.205,B+.123,.081,.254,stone);
    if(trans)for(let j=-3;j<=3;j++)panel(X+j*.121,Y,.2,.038,T,'#649282');
    if(detail){
      block(X,Y,.129,.054,T,.075,base);
      block(X,Y+T*.247,.129,B,.063,.071,base);
      if(!trans)block(X+pitch*.435,h*.5,.183,.135,h,.203,stone);
    }
  }
}
