// Only for immutable, single-owner images. After a successful GPU upload
// the renderer samples the texture, not the canvas that painted it.
// Never apply this to the world map, dynamic UI or shared texture sources.
export function releaseImage(image) {
  if(image?.close)image.close();
  else if(image?.getContext){ image.width=0; image.height=0; }
}
export function uploadOnce(texture) {
  texture.onUpdate=()=>{
    texture.onUpdate=null;
    releaseImage(texture.image);
  };
  return texture;
}

// Capacity includes finished decodes waiting for a frame. Otherwise slow
// rendering or an open menu can leave every full-size bitmap in RAM.
export function uploadQueue(items,decode,capacity=2) {
  const ready=[];
  let active=0,stopped=false;
  function pump(){
    while(!stopped && active+ready.length<capacity && items.length){
      const [file,set]=items.shift();
      active++;
      decode(file).then(image=>{
        if(stopped)releaseImage(image);
        else ready.push([set,image]);
      }).catch(()=>{}).finally(()=>{active--;pump()});
    }
  }
  function advance(){
    if(stopped)return 0;
    const pair=ready.shift();
    if(pair)pair[0](pair[1]);
    pump();
    return items.length+active+ready.length;
  }
  advance.cancel=()=>{
    stopped=true;
    items.length=0;
    for(const [,image] of ready)releaseImage(image);
    ready.length=0;
  };
  advance.pending=()=>({decoding:active,waiting:ready.length,remaining:items.length});
  pump();
  return advance;
}
