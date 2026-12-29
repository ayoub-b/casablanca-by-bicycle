// Facade and planting cues from the Carte.ma contact sheet. Use an OSM
// edge only where the sampled route and the direction of travel agree.
import {surveyed} from './atlas-index.js';
const treatments={
  // family, upper floors, plaster, street trees, median trees
  W:['office','113','d9d3c7 e3dac9 e1e0db',['N---',21,'-',20]],
  F:['garden','757','ded9cb e9d2b2 ebe6dd',['N-F-',15,'N--',18]],
  G:['garden','7745','f5ebd7 f6f2ec e7d7c6',['FCFCN',10,'N--',18]],
  P:['garden','745','f6eddb e9dfce f9f5ee',['PP-NF',13,'PSPP',12]],
  T:['mixed','3445','e4dcd2 e7e1d8 efebdd',['N--',17,'-',18]],
  B:['mixed','44551','eae4d7 f5ecdd dfcfba',['NF-C',13,'S--',17]],
  M:['market','8845','f3e7d4 e3c7af f1e5d7',['NN--',14,'S--',15]],
  H:['market','884588','c97766 ead6b7 e6e1d6 bca387 f1e5d2 dfae80',['NN-',16,'-',15]],
  A:['arcade','6645','f5eee0 e8d9bf efe9dc',['N-C-',16,'-',15]],
  R:['office','131245','deddd8 ece7dc d3c8b3',['C-N-',13,'S--',18]],
  L:['market','458','eae1cf f4ebdd e9d3bb',['FFCF',9,'-',16]],
  S:['market','6864','f7efdf e0c6a9 e5d9c9',['N---',18,'-',19]],
  C:['mixed','317','e9e4dc e4d8c6 ddd4bf',['F-NF',13,'S--',14]]
};
const profiles={};
for(const [id,[family,form,palette,planting]] of Object.entries(treatments))
  profiles[id]={id:'survey-'+id,family,finish:[form,palette.split(' ').map(h=>'#'+h)],planting};
// A measured planting replaces only the automatic tree rows on this edge.
for(const [id,p] of Object.entries(profiles))profiles[id+'-']={...p,planting:['-',1,'-',1]};
export function observedStreets(city){
  const found=new Map();
  for(const [name,mode,edges] of surveyed){
    const row={...profiles[mode],name};
    for(const i of edges){
      const e=city.edges[i];
      if(e && city.names[e.name]?.[0]===name)found.set(i,row);
    }
  }
  return found;
}
export function outerProfile(mode){return profiles[mode]}
