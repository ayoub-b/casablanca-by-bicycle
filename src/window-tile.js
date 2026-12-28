import {drawMarquee} from './marquees.js';
import {drawInterior} from './showcases.js';

// A fifth of the tile is lettering. Using a single image lets the glass,
// joinery, cloth and lettering share a single draw and depth buffer.
export function paintWindow(canvas,shop,photos){
  const g=canvas.getContext('2d',{alpha:false}),s=canvas.width;
  g.setTransform(s/384,0,0,s/440,0,0);
  drawMarquee(g,shop);
  g.setTransform(s/512,0,0,s/480,0,s/5);
  drawInterior(g,shop,photos);
  return canvas;
}

export async function samples(){
  const entries=await Promise.all(['boutiques','displays'].map(async name=>{
    const url=new URL('../assets/small/'+name+'.webp',import.meta.url);
    if(typeof document!=='undefined'){
      const image=new Image();
      image.src=url;
      await image.decode();
      return [name,image];
    }
    const r=await fetch(url);
    if(!r.ok)throw Error('Missing shop texture');
    return [name,await createImageBitmap(await r.blob())];
  }));
  return Object.fromEntries(entries);
}
