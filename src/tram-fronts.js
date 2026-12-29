import {vergeDetail} from './verges.js';

// Local stations in metres along the photographed carriageway, positive
// offsets to the right. Encode directly into the normal block/ground layers.
function survey(x,z,bearing){
  const s=Math.sin(bearing*Math.PI/180),c=Math.cos(bearing*Math.PI/180);
  const point=(u,v,k=10)=>[Math.round((x+s*u+c*v)*k),Math.round((z-c*u+s*v)*k)];
  function line(...pairs){
    let a=0,b=0;
    return pairs.flatMap(([u,v])=>{
      const [X,Z]=point(u,v),d=[X-a,Z-b];
      a=X;b=Z;return d;
    });
  }
  return {point,line};
}

function chouhada(raw){
  const {line}=survey(4778.1,495.1,165);
  // OSM 423507446 and 518363547 give two lanes, despite a single
  // moving file in the older 3002335–40 views. Keep both, 3.1 m each.
  const {edgeStart,styles}=raw.atlas;
  for(let i=edgeStart;i<raw.edges.length;i++){
    const e=raw.edges[i],p=e[7];
    if(!e[5]||e[3]!==70||raw.names[e[6]][0]!=='Boulevard Chouhada')continue;
    if(p[1]<4498||p[1]>6348||p[0]<47679||p[0]>48345)continue;
    e[3]=62;e[4]=27;styles[i-edgeStart]='H';
  }

  // Microsoft Global ML Building Footprints, 033112303. These blocks
  // failed the whole-polygon road clearance test of the network import.
  // Keep the rear alignments, cut back the shop fronts behind 2.7 m of
  // pavement and trim the corners at OSM 276540904 and 589327209.
  // Party walls, colours and storey counts inferred from Carte.ma.
  const block=(h,seed,...p)=>raw.south.push([h,2,seed,[line(...p)]]);
  // Split the 296 m² detection at the change in plaster and parapet.
  block(103,66,[-27,6.1],[-13,6.1],[-13,13.4],[-27.1,13.3]);
  block(135,53,[-13,6.1],[-5.7,6.1],[-5.7,13.6],[-13,13.4]);
  block(103,95,[-5.7,6.1],[6.8,6.1],[6.6,13.7],[-5.7,13.6]);
  block(103,19,[7.6,7.2],[11.5,7.7],[10.6,14.1],[7.2,13.5]);
  // 3002337r and 3002338r show the red café on the return of the
  // 338 m² corner block. Keep the recess between the two shops.
  block(103,116,[13.3,6],[17.9,6],[17.7,7.8],[17.4,13.6],[12.8,13.4]);
  block(103,145,[17.7,7.8],[20.9,8],[21.2,6],[31.2,6],[30.9,11.9],
    [29.7,11.8],[28.7,30.3],[18.5,29.8],[19.4,13.7],[17.4,13.6]);
  // Opposite the intersection, preserve the road opening, including
  // the marked pedestrian links at stations 32.7 and 50.7.
  // A low white annex precedes the café's tall rough-cast gable (3002339r).
  block(39,44,[43.2,5.7],[49.1,5.6],[48.9,13.4],[43.2,13.1]);
  block(135,24,[49.1,5.6],[59.1,5.3],[58.5,14],[48.9,13.4]);
  block(103,212,[43.2,14.1],[62.4,15.1],[62.1,21.2],[52.6,20.6],[52.3,27.7],[43.2,27.1]);
  block(103,78,[61.3,5.2],[65.3,5.5],[64.8,13.5],[60.8,13.3]);
  block(135,36,[66.7,5.3],[73.1,5.3],[72.2,20.4],[66.3,20.2]);
  block(103,201,[74.7,5.1],[81.3,5.1],[81.1,13.6],[74.5,13.5]);
  // The 570 m² row starts after the existing lot at station 90.
  block(103,170,[98.4,5.3],[105.2,5.4],[105.3,21.9],[98.5,21.9]);
  block(103,79,[105.2,5.4],[118.1,5.3],[118.1,21.7],[105.3,21.9]);
  block(135,32,[118.1,5.3],[130.7,5.2],[130.7,13.1],[118.1,13.2]);
  block(103,91,[130.7,5.2],[140.2,5.3],[140.3,13],[138.9,13],[138.9,19.2],[130.8,19.3]);
  block(103,213,[-21.8,-23.2],[-36.6,-23.9],[-36.6,-38.1],[-21.8,-38.1]);
  block(135,221,[-13.6,-23.3],[-21.8,-23.2],[-21.8,-38.1],[-13,-38.1]);
}

function facultes(raw){
  const {line,point}=survey(-3410,5435,257);
  // OSM Université Hassan II 140654846. Break the enclosure for the
  // access street and for the small building facing the tram stop.
  const boundary=u=>-17.56-.0892*u;
  for(const [a,b] of [[-18,11],[17,49],[64,104]]){
    raw.walls.push([0,line([a,boundary(a)],[b,boundary(b)]),a===17?7:24]);
  }
  for(const u of [-15,-7,0,6,19,24,31,37,44,66,75,82,91,99]){
    raw.trees.push(point(u,boundary(u)-2.4));
  }
  // Carte.ma 2000314–17. Keep the sandy strip inside the service
  // loop (1059817089/90) and leave its footpaths and entrances clear.
  raw.ground.dirt.push([line([-21,8],[6,7],[56,6],[91,3],[117,-1],
    [117,21],[70,26],[43,24],[-20,17])]);
  const shrubs=[];
  for(const u of [-15,-10,-8,2,6,15,18,20,29,43,47,51,53,56,60,62,64,69,75,77,80,87,92,98,102]){
    shrubs.push(['S',-2000317,point(u,9.3-.08*Math.max(0,u-39)+Math.sin(u*1.6),2)]);
  }
  vergeDetail(raw,shrubs);
}

export function tramFronts(raw,study){
  // Restrict each reconstruction to corridors that contain all its tiles.
  const near=(x,z)=>study.path.some(([a,b,r])=>r>185&&(x-a)**2+(z-b)**2<(r-185)**2);
  if(near(4778.1,495.1))chouhada(raw);
  if(near(-3410,5435))facultes(raw);
}
