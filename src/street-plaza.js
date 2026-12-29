import {medianBeds,medianStone} from './median-beds.js';
// Planar treatment and borrowed furniture only where archive and current
// OSM agree. Never shrink a lane or displace a crossing to match the photo.
function local(x,z,azimuth){
  const rad=azimuth*Math.PI/180,s=Math.sin(rad),c=Math.cos(rad);
  return (u,v)=>[x+s*u+c*v,z-c*u+s*v];
}
const coast=local(-4614.9,-149.7,303),belt=local(5777.8,1358.1,261);
const near=(city,[u,v])=>city.atlas?.path?.some(([x,z,r])=>r>140&&(x-u)**2+(z-v)**2<(r-140)**2);
export function surveyedPaving(city,L){
  medianBeds(city,L.kerb);
  if(near(city,coast(42,0))){
    L.line.apron=L.kerb.apron=true;
    // 1003342. A red blockwork apron laid under the existing two zebras.
    L.line.ribbon([...coast(30.8,.12),...coast(54.1,.12)],5.07,5.07,-24576);
    // Sand-coloured square tree wells on either side of the main paths.
    for(const [u,v]of [[0,-12.1],[10,-11.5],[20.1,-11.5],[26.9,-11.1],[54.1,-11.5],
      [63.9,-11.9],[1.1,11.6],[10.1,11.7],[29.2,11.8],[40,11.9],[50.9,12],[60.7,11.6]])
      L.kerb.ribbon([...coast(u-.91,v),...coast(u+.91,v)],.91,.91,-28672);
  }
  if(near(city,belt(32,-6))){
    L.kerb.apron=true;
    L.kerb.ribbon([...belt(-36,-6),...belt(107,-6)],2.14,2.14,-20480);
    for(const v of [-3.61,-8.4])
      L.kerb.ribbon([...belt(-36,v),...belt(107,v+.12)],.145,.145,-4096,-2,-2);
  }
}
export function surveyedSeats(city,benches,clutter){
  if(!near(city,coast(42,0)))return;
  const posts=city.atlas.studs=[];
  const place=(u,v,w,d)=>{
    const [x,z]=coast(u,v),[a,b]=coast(u-w,v),[c,e]=coast(u+w,v);
    if(city.roof(x,z)||city.clearance(x,z,.95)<.95||!city.open(a,b,c,e,d+.1))return;
    if(city.crossings.some(([X,Z])=>(X-x)**2+(Z-z)**2<12))return;
    city.addSolid(a,b,c,e,d);
    return {x,z,yaw:Math.PI*(v<0?33:-147)/180};
  };
  // Between the palm trunks. The paths (4.4 m wide) and the two
  // pedestrian crossings are kept clear, including the seats' ends.
  for(const [u,v]of [[6,-11.8],[32,-10],[57,-11.3],[18,11.8],[46,11.5],[69,10.6]]){
    const p=place(u,v,.75,.30);
    if(p)benches.push({...p,s:1});
  }
  for(const [u,v]of [[35.3,-9.9],[37,11.5],[53,11.8]]){
    const p=place(u,v,.12,.34);
    if(p)clutter.put('bin',p.x,p.z,p.yaw);
  }
  for(const u of [38,40.5,43,45.5,54,56.5,59]){
    const p=place(u,9.74,.01,.23);
    if(p)posts.push({...p,s:.87,sy:.19});
  }
}

// Use the same image, normals and ground buffers as lane paint. Keep the
// survey flags out of standard scenes and unrelated districts entirely.
export const apronLine=`
  if(vS.x < -23000.){
    vec2 p=vec2(vS.x+24576.,vS.y*10.14);
    vec2 paver=p/vec2(.21,.105);
    paver.x+=.5*mod(floor(paver.y),2.);
    float tile=gh(floor(paver));
    float gaps=joint(paver,.044);
    float band=joint(p/vec2(3.88,3.38),.019);
    vec3 terra=mix(vec3(.20,.052,.040),vec3(.31,.10,.079),tile);
    vec3 stone=mix(terra,vec3(.65,.62,.56),band*.88);
    c=stone*(.64+.65*gn(w*.45)+.04*tile)*(1.-gaps*.24);
  }`;
export const apronStone=medianStone+`
  if(vS.x < -27500.){
    vec2 p=vec2(vS.x+28672.,vS.y*1.82);
    vec2 edge=min(p,1.82-p);
    float rim=1.-smoothstep(.105,.145,min(edge.x,edge.y));
    c=mix(vec3(.21,.137,.075),vec3(.53,.44,.28),rim)*(.80+.35*gn(w*4.));
  }else if(vS.x < -19000.){
    vec2 p=vec2(vS.x+20480.,vS.y*4.28);
    float jointing=joint(p/.45,.029);
    c=vec3(.60,.54,.42)*(.91+.14*gn(w*.29))*(1.-jointing*.34);
  }`;
