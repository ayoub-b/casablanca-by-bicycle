// A short, low beam needs the moving silhouettes between the light and
// the pavement. Share a small uniform across all materials. No second
// scene render, shadow texture or per-person draw.
const crossing=new Float32Array(16), distance=new Float32Array(4);

export function beamBlockers(bike,cast) {
  crossing.fill(0);
  if(!bike.lamp.intensity) return;
  distance.fill(1e6);
  const a=-bike.beam.rotation.y, fx=Math.sin(a), fz=-Math.cos(a);
  for(const person of cast)for(const m of person.meshes) {
    const row=m.instanceMatrix.array;
    for(let i=0;i<16*m.count;i+=16) {
      const x=row[i+12]-bike.beam.position.x,z=row[i+14]-bike.beam.position.z;
      const d=x*fx+z*fz-.835;
      if(d<.32 || d>16 || d>=distance[3] || Math.abs(z*fx-x*fz)>.35+.55*d)continue;
      let j=3;
      while(j>0 && d<distance[j-1]) {
        distance[j]=distance[j-1];
        crossing.copyWithin(j*4,j*4-4,j*4);
        j--;
      }
      distance[j]=d;
      crossing[4*j]=row[i+12];
      crossing[4*j+1]=row[i+13];
      crossing[4*j+2]=row[i+14];
      crossing[4*j+3]=row[i+5];
    }
  }
}

export function headlamp(THREE) {
  const C=THREE.ShaderChunk;
  for(const {uniforms} of Object.values(THREE.ShaderLib))
    if(uniforms.spotLights)uniforms.uCrossing={value:crossing};
  C.lights_pars_begin+=`
    uniform vec4 uCrossing[4];
    float beamVisibility(vec3 lamp,vec3 point) {
      vec3 origin=cameraPosition+lamp*mat3(viewMatrix);
      vec3 ray=(point-lamp)*mat3(viewMatrix);
      float len=max(.01,length(ray.xz)), light=1.;
      vec2 dir=ray.xz/len;
      for(int k=0;k<4;k++){
        vec4 b=uCrossing[k];
        if(b.w==0.)break;
        vec3 q=b.xyz-origin;
        float d=dot(q.xz,dir);
        if(d<0. || d>=len-.14)continue;
        float h=(ray.y*d/len-q.y)/b.w;
        if(h>1.91 || h<-.14)continue;
        float side=abs(dot(q.xz,vec2(-dir.y,dir.x)))/b.w;
        float legs=abs(side-.106)-.087;
        float shoulders=.21+.05*smoothstep(.87,1.3,h)-.14*smoothstep(1.37,1.56,h);
        float edge=max(mix(legs,side-shoulders,smoothstep(.58,.85,h)),h-1.76);
        float penumbra=.036+.12*min(1.5,(len-d)/max(.4,d));
        float shade=(1.-smoothstep(-penumbra,penumbra,edge))*smoothstep(.14,.4,len-d);
        light=min(light,1.-.94*shade);
      }
      return light;
    }
  `;
  const spot='getSpotLightInfo( spotLight, geometryPosition, directLight );';
  C.lights_fragment_begin=C.lights_fragment_begin.replace(spot,spot+`
    if(directLight.visible && uCrossing[0].w>0.)
      directLight.color*=beamVisibility(spotLight.position,geometryPosition);
  `);
}
