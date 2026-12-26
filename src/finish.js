// One linear repeat texture for previously untextured finishes. RG are
// tangent slopes, B is roughness variation and A is a low frequency stain.
// Coordinates are in the rest pose so grain rides with people and cars.
export function finishes(T) {
  const N=128,bytes=new Uint8Array(N*N*4),height=new Float32Array(N*N);
  let seed=35;
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<height.length;i++)height[i]=noise()*.66+noise()*.34;
  const at=(x,y)=>height[(x&127)+(y&127)*N];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const i=4*(x+y*N);
    bytes[i]=128+123*(at(x-1,y)-at(x+1,y));
    bytes[i+1]=128+123*(at(x,y-1)-at(x,y+1));
    bytes[i+2]=255*at(x,y);
    bytes[i+3]=128+42*Math.sin(x*.147262+y*.19635)+31*Math.cos(y*.24544)+42*(at(x,y)-.5);
  }
  const tex=new T.DataTexture(bytes,N,N);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
  tex.generateMipmaps=true;tex.needsUpdate=true;
  for(const name of ['standard','physical']){
    const lib=T.ShaderLib[name];
    lib.uniforms.tFinish={value:tex};
    lib.vertexShader='varying vec2 vFinish;\n'+lib.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vFinish=vec2(position.x+.61*position.z,position.y+.72*position.z-.29*position.x)*1.62;`);
    lib.fragmentShader='varying vec2 vFinish; uniform sampler2D tFinish;\n'+lib.fragmentShader;
  }
  // Existing mapped materials and custom normals keep their authored detail.
  T.ShaderChunk.normal_fragment_maps+=`
    #if defined(STANDARD) && !defined(USE_NORMALMAP) && !defined(USE_BUMPMAP)
      {
        float grain=smoothstep(.04,.84,roughnessFactor)*(1.-smoothstep(5.,27.,length(vViewPosition)));
        vec4 finish=texture2D(tFinish,vFinish)-.5;
        roughnessFactor=clamp(roughnessFactor+grain*(finish.b*.32+finish.a*.14),.045,1.);
        diffuseColor.rgb*=1.+grain*(finish.a*.076+finish.b*.08);
        vec3 axis=abs(normal.y)<.96?vec3(0.,1.,0.):vec3(1.,0.,0.);
        vec3 t=normalize(cross(axis,normal));
        normal=normalize(normal+grain*.16*(finish.r*t+finish.g*cross(normal,t)));
      }
    #endif
  `;
}
