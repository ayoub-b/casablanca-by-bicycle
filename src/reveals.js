// Orthographic approximation to sky occlusion, in facade coordinates.
// Rasterise the projecting faces only when an address enters the active
// ring. Sweep the skyline down and in from each jamb, decaying in metres.
// The fragment compares its own depth, so the top of an awning stays lit.
export function shelter(shop,positions,light){
  const W=shop.upper?.w??shop.w,H=shop.upper?.H??shop.h,x0=shop.upper?.x0??0;
  const max=light?128:256;
  const width=Math.min(max,Math.max(64,Math.ceil(W*16)));
  const height=Math.min(max,Math.max(32,Math.ceil(H*16)));
  const dx=width/W,dy=height/H,origin=W*.5+x0;
  const data=new Uint8Array(width*height);
  // All shop primitives, including strips of the cornice, are quads.
  // Ignore returns behind the frontage and vertical edges facing sideways.
  const p=positions;
  for(let k=0;k<p.length;k+=12){
    const z=Math.min(p[k+2],p[k+5],p[k+8],p[k+11]);
    if(z<.065)continue;
    const a=Math.min(p[k],p[k+3],p[k+6],p[k+9]);
    const b=Math.max(p[k],p[k+3],p[k+6],p[k+9]);
    if(b-a<.03)continue;
    const y=Math.min(p[k+1],p[k+4],p[k+7],p[k+10]);
    const t=Math.max(p[k+1],p[k+4],p[k+7],p[k+10]);
    if(t-y<.025)continue;
    const l=Math.max(0,Math.floor((a+origin)*dx)),r=Math.min(width,Math.ceil((b+origin)*dx));
    const low=Math.max(0,Math.floor(y*dy)),top=Math.min(height,Math.ceil(t*dy));
    const value=Math.min(255,Math.round(z*104));
    for(let row=low;row<top;row++){
      for(let i=row*width+l,end=row*width+r;i<end;i++)if(data[i]<value)data[i]=value;
    }
  }
  const drop=Math.max(1,Math.round(71/dy)),side=Math.max(1,Math.round(191/dx));
  for(let y=height-1;y>=0;y--){
    const start=y*width,end=start+width;
    if(y<height-1)for(let i=start;i<end;i++)data[i]=Math.max(data[i],data[i+width]-drop);
    for(let i=start+1;i<end;i++)data[i]=Math.max(data[i],data[i-1]-side);
    for(let i=end-2;i>=start;i--)data[i]=Math.max(data[i],data[i+1]-side);
  }
  return {data,width,height,uv:[1/W,1/H,origin/W]};
}
