// Restore the missing frontage between the remains of the hotel and
// the market tram stop. The collision wall is inside the covered gallery.
export function mapLincoln(city){
  const block=city.buildings[8611],back=city.buildings[8615];
  if(Math.abs(block.rings[0][0]-749)>.1 || Math.abs(back.rings[0][0]-712.5)>.1)return;
  const r=block.rings[0],party=[];
  for(let i=12;i>=0;i-=2)party.push(back.rings[0][i],back.rings[0][i+1]);
  block.rings[0]=Float32Array.of(...r.slice(0,22),...r.slice(32));
  city.lincoln={bare:true,style:-1,h:19.2,color:'#eddfcd',seed:.6,rings:[
    Float32Array.of(705.85,67.12,783.45,86.32,782.8,92.1,744.7,92.5,...party,704,88.9)
  ]};
  city.buildings.push(city.lincoln);
}
