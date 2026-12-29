// Pick a real moving body that would cross the reflected sightline of the
// rider. Coordinates are tangent and normal distances to the main frontage.
// No render target or mesh. Skip the path entirely on mobile.
export function reflectPass(s,eye,cars,depth,pass,paint,track){
  const x=eye.x-s.x,z=eye.z-s.z;
  // Ease a change of subject near a junction. Hold only the ID and the
  // last few milliseconds of reflected strength, never a vehicle object.
  const prior=track?.id;
  const e=x*s.dz-z*s.dx;
  if(e<.1||x*x+z*z>=32*32){pass.w=0;return}
  const u=-x*s.dx-z*s.dz;
  let best=Infinity,car,a,d,h,value;
  for(let i=0;i<cars.length;i++){
    const c=cars[i];
    if(c.off||c.X===undefined)continue;
    const ax=c.X-s.x,az=c.Z-s.z;
    const gap=ax*s.dz-az*s.dx;
    if(gap<1.6 || gap>=depth || gap>22)continue;
    const parallel=Math.abs(c.dx*s.dx+c.dz*s.dz);
    if(!(parallel>.82))continue;
    const along=-ax*s.dx-az*s.dz;
    const bus=c.model==='bus';
    const plane=gap-(bus?1.2:.81);
    const half=(bus?5.9:2.15)*parallel+.7*Math.sqrt(Math.max(0,1-parallel*parallel));
    // Intersect the eye-to-mirror-image line with the glass. Include
    // both ends of a long coach before its centre comes into view.
    const delta=Math.abs(u*plane+along*e)/(e+plane)-half*e/(e+plane);
    const margin=s.w*.5-delta;
    if(margin<=0)continue;
    const score=gap+Math.max(delta,0)*.35-(prior!=null&&c.id===prior?1.15:0);
    if(score>=best)continue;
    best=score;car=c;a=along;d=plane;h=half;
    value=Math.min(1,margin*.85,(parallel-.82)*9,(22-gap)*.25);
  }
  if(track){
    const time=track.time.value,elapsed=time-track.last;
    track.last=time;
    const id=car?.id??null;
    if(elapsed>=0&&elapsed<.14&&id!==prior&&pass.w>0){
      pass.w=Math.max(0,pass.w-elapsed*13);
      return;
    }
    track.id=id;
    if(elapsed>=0&&elapsed<.14&&car)value=Math.min(value,pass.w+elapsed*11);
  }
  if(!car){pass.w=0;return}
  value*=Math.min(1,(1024-x*x-z*z)/560);
  pass.set(a,d,h,value);
  const c=car.color;
  if(car.model==='bus')paint.set(.77,.42,.055,1);
  else paint.set(c.r,c.g,c.b,0);
}

export const passGlass=`
uniform vec4 uPass,uPassPaint;
vec3 reflectPass(vec3 base,vec3 eye,vec3 normal,float incidence,float night){
  if(uPass.w<.001 || incidence<.14 || abs(vLocal.z)>.94)return base;
  vec3 up=viewMatrix[1].xyz;
  vec3 ray=2.*incidence*normal-eye;
  vec2 slope=vec2(dot(ray,cross(up,normal)),dot(ray,up))/incidence;
  vec2 p=vLocal.xy+slope*(uPass.y-vLocal.z)-vec2(uPass.x,0.);
  float bus=uPassPaint.a;
  float edge=uPass.z-abs(p.x);
  float lower=smoothstep(.04,.31,p.y);
  float top=mix(.81+.70*smoothstep(.2,1.05,edge),3.10,bus);
  float body=smoothstep(-.19,.15,edge)*(1.-smoothstep(top-.19,top+.11,p.y))*lower;
  float opening=smoothstep(.88,1.05,p.y)*(1.-smoothstep(top-.28,top-.12,p.y));
  vec3 metal=uPassPaint.rgb*(.25+.54*smoothstep(.21,.89,p.y));
  metal=mix(metal,vec3(.029,.073,.131),bus*smoothstep(.62,.85,p.y));
  vec3 colour=mix(metal,vec3(.053,.081,.097),opening)+vec3(.051,.055,.061)*smoothstep(.76,.92,p.y);
  // Pillars and the break between the bus doors stay soft in the glass.
  float seam=abs(fract(p.x*mix(.83,.58,bus)+.5)-.5);
  colour*=1.-.39*opening*(1.-smoothstep(.0,.086,seam));
  colour+=vec3(.078,.074,.065)*(1.-smoothstep(.0,.084,abs(p.y-.78)));
  float tyres=length(vec2(abs(p.x)-mix(1.34,3.43,bus),p.y-.34));
  colour*=.25+.75*smoothstep(.18,.48,tyres);
  colour*=1.-.91*night;
  return mix(base,colour,body*.89*uPass.w*smoothstep(.14,.28,incidence));
}
`;
