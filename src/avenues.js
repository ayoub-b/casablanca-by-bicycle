import {observedStreets,outerProfile} from './atlas-streets.js';
// Match by street name rather than relying on a particular OSM export's indices.
// Five street types, with local overrides keyed by corridor, shared by greenery,
// paving and architecture. The lookup is used at build time only.
export const avenues=[
  ["mohammed-v", "arcade", "Boulevard Mohammed V"],
  ["far", "office", "Avenue des Forces Armées Royales"],
  ["anfa", "mixed", "Boulevard d'Anfa"],
  ["zerktouni", "mixed", "Boulevard Mohamed Zerktouni"],
  ["abdelmoumen", "office", "Boulevard Abdelmoumen"],
  ["hassan-ii", "arcade", "Avenue Hassan II"],
  ["roudani", "mixed", "Boulevard Brahim Roudani"],
  ["moulay-youssef", "garden", "Boulevard Moulay Youssef"],
  ["mohammed-vi", "market", "Boulevard Mohammed VI"],
  ["ghandi", "mixed", "Boulevard Ghandi"],
  ["anoual", "mixed", "Boulevard Anoual"],
  ["el-fida", "market", "Boulevard El Fida"],
  ["resistance", "market", "Boulevard de la Résistance"],
  ["yacoub", "garden", "Boulevard Yacoub El Mansour"],
  ["bordeaux", "arcade", "Boulevard de Bordeaux"],
  ["fes", "garden", "Boulevard de Fès"],
  ["al-qods", "market", "Boulevard Al Quds"],
  ["panoramique", "garden", "Boulevard Panoramique"],
  ["khattabi", "garden", "Boulevard Abdelkrim El Khattabi"],
  ["sidi-abderrahmane", "garden", "Boulevard Sidi Abderrahmane"],
];

export function indexAvenues(city,Grid,additional){
  const grid=new Grid(64),extra=observedStreets(city);
  // The explicitly surveyed profiles take precedence over inferred road types.
  if(additional)for(const [id,mode]of additional){
    if(!extra.has(id))extra.set(id,outerProfile(mode));
  }
  const names=new Map(avenues.map(([id,family,name])=>[name,{id,family,name}]));
  const lookup=city.names.map(([name],key)=>{
    const row=names.get(name);
    return row?{...row,key}:null;
  });
  for(const e of city.edges){
    const mode=city.atlas?.styles[e.id-city.atlas.edgeStart];
    const profile=lookup[e.name]||extra.get(e.id)||(mode&&outerProfile(mode));
    if(!profile)continue;
    e.axis=profile;
    const p=e.pts;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z;
      grid.addSegment(x,z,p[i],p[i+1],{x,z,dx,dz,inv:1/(dx*dx+dz*dz||1),profile},0);
    }
  }
  return grid;
}


// Street-level starts are real camera stops snapped to a rideable segment,
// facing the observed direction. The comparison images never enter the game.
const stops={
  'mohammed-v':[1696.89,182.6,94],
  'far':[553.27,-196.88,268],
  'anfa':[-1442.58,415.98,240],
  'zerktouni':[-344.63,1280.2,101],
  'abdelmoumen':[-536.12,2489.51,1],
  'hassan-ii':[-134.99,865.62,25],
  'roudani':[-1617.06,1940.1,41],
  'moulay-youssef':[-680.4,369.17,338],
  'mohammed-vi':[1702.49,1634.85,154],
  'ghandi':[-3379.63,1681.41,311],
  'anoual':[-891.99,2817.26,95],
  'el-fida':[2439.21,2482.17,259],
  'resistance':[968.13,1214.45,64],
  'yacoub':[-2132.79,2246.75,56],
  'bordeaux':[-1022.27,-408.92,304],
  'fes':[-550.54,5938.09,77],
  'al-qods':[1507.95,6338.48,243],
  'panoramique':[915.0,4811.01,220],
  'khattabi':[-4086.66,1537.15,63],
  'sidi-abderrahmane':[-3485.31,3092.62,279],
};
export function avenueStart(city,slug){
  if(!slug?.startsWith('axe-'))return null;
  const id=slug.slice(4),p=stops[id],row=avenues.find(a=>a[0]===id);
  if(!p||!row)return null;
  const [x,z,bearing]=p;
  const fr=row[2],ar=city.names.find(n=>n[0]===fr)?.[1]||fr;
  const start={x,z,fr,en:fr,ar,slug,kind:'point'};
  if(city.roof(x,z) || city.clearance(x,z,2)<1.1)return start;
  start.arrival={x,z,yaw:bearing*Math.PI/180};
  return start;
}
