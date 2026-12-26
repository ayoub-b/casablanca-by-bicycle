// The shipped panorama is Radiance RGBE, standard -Y +X scanlines.
// Keep linear radiance through the sky, environment convolution and bloom.
export function rgbe(buffer) {
  const b=new Uint8Array(buffer);
  const h=new TextDecoder().decode(b.subarray(0,512));
  const tag=h.match(/\n-Y (\d+) \+X (\d+)\n/);
  if(!tag || !h.startsWith('#?RADIANCE'))throw Error('Unsupported HDR header');
  const w=+tag[2],height=+tag[1];
  if(w!==1024 || height!==512)throw Error('Unexpected sky dimensions');
  let at=tag.index+tag[0].length;
  const row=new Uint8Array(w*4),pixels=new Uint16Array(w*height*4);
  // Convert the shared exponent to half floats. A lookup also handles
  // black pixels, subnormals and exceptionally hot solar pixels.
  const table=new Uint16Array(65536);
  const float=new Float32Array(1),bits=new Uint32Array(float.buffer);
  for(let e=1;e<256;e++)for(let m=1;m<256;m++){
    const v=Math.min(65504,m*2**(e-136));
    float[0]=v;
    table[e*256+m]=v<2**-14 ? Math.round(v*2**24) : (bits[0]>>>13)-114688;
  }
  for(let y=0;y<height;y++) {
    if(b[at++]!==2 || b[at++]!==2 || b[at++]*256+b[at++]!==w)throw Error('Invalid RGBE scanline');
    for(let i=0;i<4*w;){
      const code=b[at++],len=code>128?code-128:code;
      if(!len || i%w+len>w || at>=b.length)throw Error('Truncated RGBE data');
      if(code>128)row.fill(b[at++],i,i+len);
      else {row.set(b.subarray(at,at+len),i);at+=len}
      i+=len;
    }
    for(let x=0;x<w;x++){
      const n=(y*w+x)*4,e=row[x+3*w]*256;
      for(let i=0;i<3;i++)pixels[n+i]=table[e+row[x+i*w]];
      pixels[n+3]=0x3c00;
    }
  }
  return {pixels,w,height};
}
