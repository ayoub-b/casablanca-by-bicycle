import {design} from './front-style.js';
import {districts, locations} from './addresses.js';

const palette=[
  ['#25493d','#722f26','#223247'],['#183d44','#593747','#332d29'],
  ['#155965','#762b1d','#294876'],['#1b4743','#693c2a','#384735'],
  ['#244866','#196459','#632832'],['#62351e','#843737','#2a4b60'],
  ['#24526c','#652f29','#2e495d'],['#763c2a','#3e2720','#2c4234'],
  ['#172942','#104845','#632522'],['#4a4634','#723127','#1c5550'],
  ['#24312e','#734631','#1e384b'],['#622820','#254937','#614733'],
  ['#344446','#724327','#5b3038'],['#122e41','#61372b','#203c37'],
  ['#135440','#623739','#2b4959'],['#4e2f23','#713826','#234656'],
  ['#37464b','#472b1e','#1c4c36'],['#663427','#2b4d44','#2c3754']
];
const gold=['#fbe5af','#fff5dc','#f5ce85','#f3e5c7'];
// Snap to the same bay boundaries as the wall shader. Preserve the angle of
// the actual footprint and leave its original walls and collision data intact.
export function survey(city){
  const shops=new Map();
  for(const [district,rows] of locations.entries()){
    for(const [index,[point,name,kind,id,edge,X,Z]] of rows.entries()){
      const b=city.buildings[id],r=b?.rings[0];
      if(!r||b.skip||b.bare||edge*2>=r.length)continue;
      let area=0;
      for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)area+=r[j]*r[i+1]-r[j+1]*r[i];
      const i=edge*2,j=(i+r.length-2)%r.length,[a,c]=area>0?[j,i]:[i,j];
      const ax=r[a],az=r[a+1],len=Math.hypot(r[c]-ax,r[c+1]-az);
      const dx=(r[c]-ax)/len,dz=(r[c+1]-az)/len,along=(X-ax)*dx+(Z-az)*dz;
      if(Math.abs((X-ax)*dz-(Z-az)*dx)>.05||along<0||along>len)continue;
      const slots=Math.max(1,Math.floor(len/7.8));
      const n=Math.floor(len/[3.9,3.2,3.4,1.6][b.style]);
      const first=Math.floor(along/len*slots);
      const lo=Math.round(first*n/slots)*len/n,hi=Math.round((first+1)*n/slots)*len/n;
      const mid=(lo+hi)/2,x=ax+dx*mid,z=az+dz*mid,w=hi-lo-.045;
      const h=Math.min([3.17,4.23,3.87,4.16][b.style],b.h-.04);
      const seed=point+31,base=kind==='pharmacy'?'#146342':palette[district%palette.length][seed%3];
      const slug=index===0?districts[district][0]:'adresse-'+point;
      const shop={point,name,kind,district,seed,base,trim:gold[seed%4],x,z,w,h,dx,dz,slug,lo,hi};
      design(shop);
      (b.storefronts??=[]).push([i,lo,hi]);
      shops.set(point,shop);
    }
  }
  city.addresses=shops;
  return shops;
}

// Check again after benches, vehicles and trees have taken their places.
export function destination(city,shop){
  const {name,kind,slug,w}=shop;
  let {x,z,dx,dz}=shop;
  if(shop.point===341){
    // The Prince's entrance is on the fourth segment of the bow.
    x-=8.01*dx+1.305*dz;
    z-=8.01*dz-1.305*dx;
    [dx,dz]=[(dx+dz)*Math.SQRT1_2,(dz-dx)*Math.SQRT1_2];
  }
  // Prefer a gap between parked cars and an oblique view past the palms.
  const skew0=({248:-.47,43:-.28,394:.08,766:-.39,418:.46})[shop.point]??.18;
  const scale0=({248:.76,43:.76,394:.82,766:.59,418:.61})[shop.point]??.94;
  let fallback;
  for(const scale of [scale0,1,.84,1.16,.72,1.34,.6,1.55]){
    const s=Math.max(5.5,w*.94)*scale;
    for(const skew of [skew0,-skew0,0,.39,-.39,.57,-.57]){
      const a=x+s*(dz+dx*skew),b=z+s*(-dx+dz*skew);
      if(city.roof(a,b)||city.railed(a,b,1.2)||city.clearance(a,b,2)<1.25)continue;
      if([.25,.5,.75].some(t=>city.roof(x+(a-x)*t,z+(b-z)*t)))continue;
      const place={slug,x,z,kind,fr:name,en:name,ar:name,w:1.04,elevation:.12,
        arrival:{x:a,z:b,yaw:Math.atan2(x-a,b-z)}};
      fallback??=place;
      let clear=true;
      for(let d=1.35;d<s;d+=.65){
        if(city.clearance(x+(a-x)*d/s,z+(b-z)*d/s,1.2)<.84){clear=false;break}
      }
      if(clear)return place;
    }
  }
  return fallback;
}
