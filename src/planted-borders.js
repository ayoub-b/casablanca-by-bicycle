// Finishes on individual OSM wall segments. The same way can run round
// the whole block. Only the segments facing the avenue carry the hedge.
export function wallFinish(id,[x]){
  if(id===1497800254&&x===-40729)return 54; // Kennedy, south garden
  if(id===1498001279||id===1498291087&&x===-41614)return 4;
  if(id===1364930757&&(x===-31732||x===-31168))return 54; // Bourgogne
  return id%2?24:7;
}

// Coordinates in metres from the surveyed carriageway, positive right.
// Leaf types and spacing are estimates from Carte.ma. Do not shift the
// existing OSM trees, divide any lots, or add objects to the solid grid.
export function plantBorders(raw,plants){
  const {path,styles,edgeStart}=raw.atlas,replace=new Map();
  function site(x,z,heading,first){
    if(!path.some(([X,Z,r])=>r>160&&(x-X)**2+(z-Z)**2<(r-160)**2))return;
    for(const [a,b]of first)replace.set(a,b);
    const s=Math.sin(heading*Math.PI/180),c=Math.cos(heading*Math.PI/180);
    const point=(u,v,k)=>[Math.round((x+s*u+c*v)*k),Math.round((z-c*u+s*v)*k)];
    return {
      grow:(type,...row)=>{for(const [u,v]of row)plants[type].push(point(u,v,2))},
      bed:(kind,...row)=>{
        let a=0,b=0;
        const ring=[];
        for(const [u,v]of row){
          const [X,Z]=point(u,v,10);
          ring.push(X-a,Z-b);a=X;b=Z;
        }
        raw.ground[kind].push([ring]);
      }
    };
  }
  // Kennedy 1003852–56. The existing row on the right follows the
  // OSM enclosure. Palms and a tall Araucaria stand behind it.
  const kennedy=site(-4085.5,167.3,258,[[-42231,1858],[-39770,1438],[-40500,1597]]);
  if(kennedy){
    kennedy.grow(1,[5,13],[15,12],[66,17],[98,22],[106,24]);
    kennedy.grow(3,[28,13],[76,-23]);
    kennedy.grow(0,[17,-26],[26,-24],[32,-23],[42,-24],[50,-22],[61,-22],[72,-21],
      [49,12],[56,15],[90,21]);
  }
  // Bourgogne 000161–64. The frontage steps back for a gate at -2…7 m.
  const bourgogne=site(-3113.4,138.8,241,[[-29916,714]]);
  if(bourgogne){
    for(const u of [-82,-65,-54,-43,-32,-26,-16,-7,11,17,25,30,39,47,51])
      bourgogne.grow(0,[u,12.5+Math.sin(u)*.6]);
    bourgogne.grow(0,[-72,-13],[-57,-12],[-12,-11],[13,-13]);
    bourgogne.grow(3,[-54,-16]);
  }
  // Bouziane 3003703–07. Keep the 17 trees of way 483773729. The
  // outer row is beyond the parallel service road, not on its parking.
  const bouziane=site(6892.9,2832.6,242,[[67655,29180],[69639,27952],[69339,28107]]);
  if(bouziane){
    bouziane.bed('green',[-71,-8.6],[138,-9.6],[138,-6.2],[-71,-6]);
    bouziane.grow(1,[-62,-7.3],[-38,-7.3],[-20,-7.4]);
    bouziane.grow(0,[-30,-7.4]);
    for(const u of [-33,-16,1,17,34,54,71,91,105,127])
      bouziane.grow(1,[u,13.4+.35*Math.sin(u)]);
  }
  // Ali Yata 3002579–83. A strip of earth leads to OSM wall 483329196.
  // Keep the embankment bare. The low trees follow the curved divider.
  const yata=site(7204.6,-347.7,68,[[71331,-3132],[72797,-3851]]);
  if(yata){
    yata.bed('dirt',[-62,10.7],[-37,7.2],[15,6.1],[68,8.2],[112,10.6],
      [112,21.8],[46,17.4],[10,15],[-58,20.5]);
    yata.grow(5,[-36,-3.3],[-23,-4],[-11,-4.5],
      [1,-4.8],[12,-5],[24,-4.6],[36,-4.1],[48,-3.5],[61,-3],[73,-2.4],[85,-1.7]);
  }
  if(!replace.size)return;
  // Share the ordinary profile and its facade colours. Suppress the
  // random second row only on the corresponding survey edges.
  for(let i=0;i<styles.length;i++){
    const p=raw.edges[i+edgeStart][7];
    if(replace.get(p[0])===p[1]&&styles[i])styles[i]+='-';
  }
}
