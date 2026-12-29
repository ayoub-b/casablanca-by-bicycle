// The same low-resolution environment on shop glass and modeled windows.
// Uploaded profile consists of two packed shorts plus the anchor column.
export const streetView=`
vec3 streetView(vec2 pos, vec3 rd, float blur, vec3 profile){
  // The seed and counter slots carry a 5-column roof profile for glazing.
  // Keep projected glazing stable as the camera moves between panes.
  int nearBits=int(profile.x+.5),farBits=int(profile.y+.5);
  float depth=float((nearBits>>12)+((farBits>>8)<<3));
  float tangent=pos.x;
  float centre=profile.z;
  vec2 opposite=vec2(tangent,pos.y)+rd.xy*(depth/max(rd.z,.17));
  float block=floor(opposite.x/16.+.5);
  int column=int(clamp(block-centre+2.,0.,4.));
  float roof=2.*float((((nearBits&4095)|((farBits&255)<<12))>>(4*column))&15);
  float unit=fract(block*.618034);
  float sky=smoothstep(roof-.24,roof+.24,opposite.y);
  // Narrow apartment bays alternate with wide office strips. Under
  // the first floor the reflection falls into the shade of shopfronts.
  vec2 gridUV=abs(fract(vec2((opposite.x+8.)*(4.+floor(unit*3.))*.0625,
            (roof-opposite.y)*.3125))-.5);
  float opening=max(gridUV.x*mix(.68,1.3,unit),gridUV.y);
  float windows=1.-smoothstep(.19-blur,.26+blur,opening);
  float course=1.-smoothstep(.04,.1+blur,abs(.46-gridUV.y));
  vec3 across=mix(vec3(.25,.234,.205),vec3(.195,.143,.109),unit);
  across=mix(across,vec3(.045,.073,.093),windows)*(1.-.24*course);
  across=mix(vec3(.077,.081,.079),across,smoothstep(2.8,3.8,opposite.y));
  across=mix(across,mix(vec3(.48,.57,.63),vec3(.32,.49,.69),smoothstep(.0,.48,rd.y)),sky);
  across=mix(vec3(.097,.088,.074),across,smoothstep(-.4,.15,opposite.y));
  return across;
}
`;
