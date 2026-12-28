import {paintWindow,samples} from './window-tile.js';

async function fonts(){
  const faces=[];
  for(const name of ['Alexandria','Lalezar'])for(const subset of ['latin','arabic']){
    const url=new URL('../fonts/'+name.toLowerCase()+'-'+subset+'.woff2',import.meta.url);
    const font=new FontFace(name,'url('+url+')',{
      weight:name==='Alexandria'?'100 900':'400',
      unicodeRange:subset==='latin'?'U+0000-024F,U+2000-206F':'U+0600-06FF,U+FB50-FDFF,U+FE70-FEFC'
    });
    faces.push(font.load().then(f=>self.fonts.add(f)));
  }
  await Promise.all(faces);
}
let assets;
self.onmessage=async({data:{shop,size}})=>{
  try{
    const [photos]=await (assets??=Promise.all([samples(),fonts()]));
    const image=paintWindow(new OffscreenCanvas(size,size),shop,photos).transferToImageBitmap();
    self.postMessage(image,[image]);
  }catch{self.postMessage(null)}
};
