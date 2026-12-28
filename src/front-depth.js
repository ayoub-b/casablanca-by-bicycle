// Opaque frontage layers used to be drawn plaster first, then shutters,
// then the same pixels again for glazing and trim. Submit the outer skin
// first so depth testing can reject covered fragments. Stable bins preserve
// coplanar decals. Keep upper and ground index ranges independent.
export function outsideFirst(pos,indices,ground){
  const count=indices.length/6;
  const order=new Uint16Array(indices.length);
  const bin=new Uint8Array(count),starts=new Uint16Array(256);
  function range(a,b){
    starts.fill(0);
    for(let i=a;i<b;i++){
      const k=i*12;
      const z=(pos[k+2]+pos[k+5]+pos[k+8]+pos[k+11])*.25;
      // 5 mm bins at entrances. Group projecting balconies and deep returns.
      const bucket=Math.max(0,Math.min(255,253-Math.round(200*z)));
      bin[i]=bucket;
      starts[bucket]++;
    }
    let head=a*6;
    for(let j=0;j<starts.length;j++){
      const size=starts[j];
      starts[j]=head;
      head+=size*6;
    }
    for(let i=a;i<b;i++){
      const j=starts[bin[i]];
      for(let k=0;k<6;k++)order[j+k]=indices[i*6+k];
      starts[bin[i]]+=6;
    }
  }
  range(0,ground/6);
  if(ground<indices.length)range(ground/6,count);
  return order;
}
