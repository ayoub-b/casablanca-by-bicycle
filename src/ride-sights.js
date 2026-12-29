// Look at something the rider can actually see. Dedicated buildings use
// points just outside the rendered wall, not the POI at the centre of a roof.
import {PLACES} from './words.js';
import {streetViews} from './find.js';
import {highlights,localNames} from './highlights.js';

const landmarks=[
  ['excelsior',296.46,-146.10,7],['hyatt',130.76,-101,10,110],
  ['lincoln',745.3,74.07,7.36],['habous',1257.57,1882.71,6],
  ['bmci',248.75,-97.33,10,105],['cafe-de-france',224.81,-71.09,5.49],
  ['mosque',-1186,-1440,20,125],['clock',262,-214,7],
  ['globe',153,12,4],['port',677,-498,6],
  ['rialto',508.9,66,5],['ricks',-32.13,-1121.2,4],
  ['market',756,-11,5],['coeur',-417,423,9],
  ['twins',-1141.97,919.59,12,105],['cfc',-3806.1,3464.08,11,110]
].map(([key,x,z,height,radius=75])=>({
  key,x,z,height,radius,point:streetViews.find(s=>s.slug===key)||PLACES.find(s=>s.id===key)
}));

// The plain capped boundary in props.js reaches 2.33 m. Identify its
// exact endpoints before looking over it. Other barriers (including those
// with the same collision radius), garden gates and foliage stay opaque.
// Keep this lazy index off the movement/collision path.
const boundaries=new WeakMap();
function aboveWall(city,s,t,height){
  if(!city.walls||!Number.isFinite(height)||s[4]!==Math.fround(.15)||
     1.6+t*(height-1.6)<2.57)return false;
  let byX=boundaries.get(city);
  if(!byX){
    byX=new Map();
    for(const w of city.walls){
      if(w.hedge||w.gate||w.seed!==undefined)continue;
      const p=w.pts;
      for(let i=2;i<p.length;i+=2){
        const x=p[i-2];
        if(!byX.has(x))byX.set(x,[]);
        byX.get(x).push(p[i-1],p[i],p[i+1]);
      }
    }
    boundaries.set(city,byX);
  }
  const ends=byX.get(s[0]);
  if(ends)for(let i=0;i<ends.length;i+=3)
    if(ends[i]===s[1]&&ends[i+1]===s[2]&&ends[i+2]===s[3])return true;
  return false;
}

// Test the whole sight line against the collision grid. A fixed number of
// roof samples misses thin walls. A wall exactly at the focal point is the
// storefront itself. Don't retain any of the grid's borrowed segment arrays.
export function openSight(city,b,p){
  const x=b.x,z=b.z,dx=p.x-x,dz=p.z-z,dd=dx*dx+dz*dz;
  let clear=true;
  city.solid.near(x+dx*.5,z+dz*.5,Math.max(Math.abs(dx),Math.abs(dz))*.5+.2,s=>{
    if(!clear)return;
    const ax=s[0]-x,az=s[1]-z,ex=s[2]-s[0],ez=s[3]-s[1];
    const cross=dx*ez-dz*ex;
    if(Math.abs(cross)>.00001){
      const t=(ax*ez-az*ex)/cross,u=(ax*dz-az*dx)/cross;
      if(u>=0&&u<=1&&t>0&&t<.99995){
        if(!aboveWall(city,s,t,p.height))clear=false;
        return;
      }
    }
    const a=dx*ax+dz*az,c=dx*az-dz*ax;
    if(Math.abs(cross)<.00001&&Math.abs(c)<.00001){
      const b=a+dx*ex+dz*ez;
      if(Math.max(a,b)>0&&Math.min(a,b)<dd*.99995){clear=false;return}
    }
    if(a>0&&a<dd*.99995&&c*c<=dd*(s[4]*s[4]+.000001))clear=false;
  });
  return clear;
}
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
export function labelOf(p,lang){
  if(p.elevation){
    const row=p.elevation.row;
    if(row[14])return row[14];
    return (lang==='ar'?'واجهة · ':lang==='en'?'Facade · ':'Façade · ')+row[2];
  }
  if(p.point?.fr)return p.point[lang]||p.point.fr;
  return (lang==='ar'&&localNames[p.key]?.[1])||p.shop.name;
}
export function visible(city,b,p,active){
  if(p.shop&&!active.has(p.shop)||p.elevation&&!p.elevation.mesh)return false;
  const dx=b.x-p.x,dz=b.z-p.z,dd=dx*dx+dz*dz;
  if(dd>p.radius*p.radius||dd<9)return false;
  // Do not frame the reverse of a wall or an unreadable edge-on sign.
  if((p.shop||p.elevation||p.district)&&dx*p.dz-dz*p.dx<.32*Math.sqrt(dd))return false;
  return openSight(city,b,p);
}
// Include only elevations whose detailed mesh has actually been loaded.
export function elevationTarget(e){
  const u=e.X-e.x,v=e.Z-e.z,length=Math.hypot(u,v);
  const dx=u/length,dz=v/length;
  return {key:'wall-'+e.row[0],x:e.cx+dz*.37,z:e.cz-dx*.37,dx,dz,elevation:e,
    radius:Math.min(83,38+length),height:e.row[14]?3.35:Math.max(2.2,Math.min(8.5,e.h*.39))};
}
export function nearbySight(city,b,active,yaw,previous,elevations){
  const candidates=[],moving=Math.abs(b.v)>.7;
  function add(p,bonus){
    const dx=p.x-b.x,dz=p.z-b.z,dd=dx*dx+dz*dz;
    if(dd>p.radius*p.radius||dd<16)return;
    const a=Math.atan2(dx,-dz),delta=Math.abs(wrap(a-b.yaw));
    if(moving&&delta>1.92)return;
    const score=Math.sqrt(dd)+Math.abs(wrap(a-yaw))*48+delta*5-bonus-(previous?.key===p.key?11:0);
    candidates.push({p,score});
  }
  for(const p of landmarks)add(p,24);
  if(city.districtSights)for(const p of city.districtSights)add(p,10);
  if(elevations)for(const e of elevations){
    if(e.mesh)add(elevationTarget(e),e.row[14]?12:4);
  }
  // Only 5–12 active, textured shops, even on a trip across Casablanca.
  for(const shop of active.keys()){
    let {x,z,dx,dz,point:key}=shop;
    if(key===341){
      x-=8.01*dx+1.305*dz;z-=8.01*dz-1.305*dx;
      [dx,dz]=[(dx+dz)*Math.SQRT1_2,(dz-dx)*Math.SQRT1_2];
    }
    add({key,x,z,dx,dz,shop,radius:highlights.has(key)?63:40,height:Math.min(shop.h,3.8)},highlights.has(key)?12:0);
  }
  candidates.sort((a,b)=>a.score-b.score);
  for(const {p} of candidates)if(visible(city,b,p,active))return p;
  return null;
}
