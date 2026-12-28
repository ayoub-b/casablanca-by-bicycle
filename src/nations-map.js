// The BMCI occupies the southwest end of the Excelsior block. The café
// stands across the tram tracks, in the ground floor of the rounded block.
export function mapNations(city) {
  const bank=city.buildings[7152], cafe=city.buildings[7155];
  if (!city.excelsior || Math.abs(bank.rings[0][0]-246)>.1 ||
      Math.abs(cafe.rings[0][0]-235.1)>.1) return;
  Object.assign(bank,{bare:true,style:-1,h:41.1,color:'#eae6de'});
  Object.assign(cafe,{bare:true,style:-1,h:24.4,color:'#eee6d4'});
  // Round the projecting southwestern corner, keeping both party walls.
  const r=cafe.rings[0], curve=[];
  for(let i=0;i<=6;i++){
    const t=i/6, a=(1-t)**2, b=2*t*(1-t), c=t*t;
    curve.push(206.55*a+202.5*b+204.55*c,-31.39*a-35.1*b-40.22*c);
  }
  cafe.rings[0]=Float32Array.of(...r.slice(0,6),...curve,...r.slice(8));
  city.nations={bank,cafe};
}
