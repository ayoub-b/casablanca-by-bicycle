// Three transects into the street. Read the same 1 m roof grid as the
// rider, once on activation. No reflection camera or per-frame ray casts.
function skyline(city,s){
  const distances=[],heights=[];
  for(const skew of [-.85,0,.85]){
    let height=0,d=4;
    for(;d<50;d+=2){
      height=city.roof(s.x+d*(s.dz-s.dx*skew),s.z+d*(-s.dx-s.dz*skew));
      if(height>2)break;
    }
    heights.push(height);distances.push(d);
  }
  return [...heights,distances.sort((a,b)=>a-b)[1]];
}

// The longest pane-bearing segment on each flank sees a different
// street. Ignore short chamfers when choosing the two sample locations.
export function opposite(city,s){
  const front=skyline(city,s),sides=[front,front],length=[1,1];
  for(const path of s.upper?.paths??[]){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[u,v]=path[i];
      const L=Math.hypot(u-x,v-z),k=v>z?0:1;
      if(L<=length[k]||Math.abs(v-z)<.55*L)continue;
      const a=(x+u)*.5-s.upper.x0,b=(z+v)*.5;
      const m=(u-x)/L,n=(v-z)/L;
      sides[k]=skyline(city,{
        x:s.x-a*s.dx+b*s.dz,z:s.z-a*s.dz-b*s.dx,
        dx:m*s.dx-n*s.dz,dz:m*s.dz+n*s.dx
      });
      length[k]=L;
    }
  }
  return [front,...sides];
}

export const projectGlass=`
  // Per-vertex selection keeps all pixels of one pane on the same street.
  vOpposite=normal.x<-.55?uLeft:normal.x>.55?uRight:uFront;
  vAlong=dot(position.xz,vec2(normal.z,-normal.x));
`;

// A low-frequency proxy for the opposite block. Reflect in eye space,
// then project back into metres. Only the skyline follows the survey,
// the lit rows and window rhythm are an approximation.
export const reflection=`
varying vec4 vOpposite;varying float vAlong;
uniform sampler2D uLime;
vec3 facingStreet(vec3 n,vec3 eye,float incidence,float night){
  // Reflection about a unit normal retains the angle of incidence.
  vec3 ray=2.*incidence*n-eye;
  vec3 up=viewMatrix[1].xyz;
  vec2 slope=vec2(dot(ray,cross(up,n)),dot(ray,up))/max(.32,incidence);
  float t=clamp(slope.x*1.18,-1.,1.);
  float height=mix(vOpposite.y,t<0.?vOpposite.x:vOpposite.z,abs(t));
  vec2 p=vec2(vAlong,vLocal.y)+slope*vOpposite.w;
  vec2 cell=p/vec2(3.24,3.38);
  vec2 bay=abs(fract(cell)-.5);
  float inset=(1.-smoothstep(.15,.31,bay.x))*(1.-smoothstep(.18,.34,bay.y));
  float sky=smoothstep(height-.48,height+.48,p.y);
  vec3 blue=mix(vec3(.66,.78,.87),vec3(.23,.48,.77),clamp(slope.y,0.,1.));
  vec3 wall=mix(vec3(.35,.29,.23),vec3(.048,.066,.088),inset);
  wall*=.25+.75*smoothstep(-.5,6.,p.y);
  float lit=step(.73,fract(dot(floor(cell),vec2(.471,.321))));
  return mix(wall,blue,sky)*(1.-.965*night)
    +vec3(.38,.19,.076)*(night*lit*inset*(1.-sky)*smoothstep(0.,2.,p.y));
}
`;
