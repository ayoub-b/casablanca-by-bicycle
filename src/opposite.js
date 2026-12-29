// A coarse silhouette, not a second render. Sample the built roof map on a
// 16 m grid parallel to the street. Open ground has height zero. Adjacent
// window panels on the same straight wall share samples in world space.
// The two packed positive shorts are used only by the glass material.
// Height steps are 2 m. The common depth is the median hit in metres.
export function oppositeProfile(roof){
  let lastX=NaN,lastZ=NaN,lastNX,lastNZ,last;
  return function(x,z,nx,nz){
    const across=-x*nz+z*nx;
    const shift=16*Math.round(across/16)-across;
    x-=shift*nz;z+=shift*nx;
    if(Math.abs(x-lastX)+Math.abs(z-lastZ)<.01&&Math.abs(nx-lastNX)+Math.abs(nz-lastNZ)<.0001)return last;
    lastX=x;lastZ=z;lastNX=nx;lastNZ=nz;
    const depths=[];
    let heights=0;
    for(let i=0;i<5;i++){
      const u=(i-2)*16, a=x-u*nz,b=z+u*nx;
      for(let d=6;d<=62;d+=2){
        const h=roof(a+d*nx,b+d*nz);
        if(h<2)continue;
        depths.push(d);
        heights|=Math.min(15,Math.round(h/2))<<(4*i);
        break;
      }
    }
    depths.sort((a,b)=>a-b);
    const depth=depths[depths.length>>1]||24;
    return last=[(heights&4095)|((depth&7)<<12),(heights>>12)|((depth>>3)<<8)];
  }
}
