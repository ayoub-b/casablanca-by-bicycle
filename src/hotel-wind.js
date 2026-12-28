// Vertex-only billow. One clock for the square and the street hotels.
// The attachment never moves. Nearby pennants catch the same gust with
// a phase delay and fine ripples travel towards the loose end.
export const flutter=`
uniform float uBreeze;
vec3 billow(vec3 p,vec2 cloth) {
  float reach=clamp(cloth.x,0.,1.);
  vec3 world=(modelMatrix*vec4(p,1.)).xyz;
  float phase=world.x*.22+world.z*.16;
  float pulse=.62+.28*sin(uBreeze*.91-phase)+.1*sin(uBreeze*1.52+phase);
  float wave=reach*6.2-uBreeze*(4.6)+phase+cloth.y*.92;
  float swish=sin(wave)+.31*sin(wave*2.35+cloth.y);
  vec2 dir=vec2(.55,.835);
  vec2 local=vec2(dot(dir,modelMatrix[0].xz),dot(dir,modelMatrix[2].xz));
  p.xz+=local*(.145*swish*reach*pulse);
  p.y+=reach*(.077*swish*pulse-.094*(1.-pulse));
  return p;
}
`;
