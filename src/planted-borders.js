// Finishes on individual OSM wall segments. The same way can run round
// the whole block. Only the segments facing the avenue carry the hedge.
export function wallFinish(id,[x]){
  if(id===1497800254&&x===-40729)return 54; // Kennedy, south garden
  if(id===1498001279||id===1498291087&&x===-41614)return 4;
  if(id===1364930757&&(x===-31732||x===-31168))return 54; // Bourgogne
  return id%2?24:7;
}

// Coordinates in metres from the surveyed carriageway, positive right.
// Leaf types and spacing are estimates from Carte.ma. Only enclosure
// walls join the solid grid. Keep the existing OSM trees and lot edges.
export function plantBorders(raw,plants){
  const {path,styles,edgeStart}=raw.atlas,replace=new Map();
  function site(x,z,heading,first){
    if(!path.some(([X,Z,r])=>r>160&&(x-X)**2+(z-Z)**2<(r-160)**2))return;
    for(const [a,b]of first)replace.set(a,b);
    const s=Math.sin(heading*Math.PI/180),c=Math.cos(heading*Math.PI/180);
    const point=(u,v,k)=>[Math.round((x+s*u+c*v)*k),Math.round((z-c*u+s*v)*k)];
    function line(row){
      let a=0,b=0;
      const p=[];
      for(const [u,v]of row){
        const [X,Z]=point(u,v,10);
        p.push(X-a,Z-b);a=X;b=Z;
      }
      return p;
    }
    return {
      wall:(...row)=>raw.walls.push([0,line(row),24]),
      grow:(type,...row)=>{for(const [u,v]of row)plants[type].push(point(u,v,2))},
      bed:(kind,...row)=>raw.ground[kind].push([line(row)])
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
  // Corniche 1003339–47. Walkways and two zebra crossings at the junction
  // split the rows. On the curve the shorter palms take over on the sea side.
  const coast=site(-4614.9,-149.7,303,[[-45169,-927],[-45749,-1235],
    [-46439,-1687],[-46504,-1730],[-46569,-1771]]);
  if(coast){
    coast.grow(2,[-90,-8.6],[-80,-9.5],[-70,-10.9],[-60,-11.7],[-50,-12.5],
      [-39,-12.7],[-29,-12.6],[-19,-12.6],[-10,-12.2],[0,-11.9],[10,-11.6],
      [20,-11.2],[27,-11.1],[54,-11.7],[64,-11.9],[75,-12.6],[85,-15.1],
      [95,-14.5],[105,-20.4],[114,-24.4],[122,-29],[130,-34.5],[139,-43],[149,-52.6],
      [-88,14.8],[-78,14],[-68,13.2],[-58,12.4],[-39,12.2],[-29,11.6],[-19,11.6],
      [-9,11.6],[1,11.7],[10,11.7],[29,11.8],[40,11.9],[51,11.8],[61,11.6],
      [72,11],[83,9.4],[93,7.3],[103,4.7],[114,1.2],[134,-8.7],[159,-28.9]);
    coast.grow(1,[123,-2.9],[142,-14.6],[151,-21.6],[166,-36],[173,-44],[180,-51.4],
      [186,-59],[193,-66],[200,-73],[207,-80.5],[214,-88],[220,-95]);
    coast.wall([-32,-21.5],[29,-18.3],[36,-18]);
    coast.wall([53,-17.8],[63.2,-17.8]);
    coast.wall([74,-15.6],[88,-18]);
    coast.wall([153,-57.5],[179,-86],[214,-124]);
  }
  // Oued Tensift crossing Moulouya 2001700–06. White wall on the school
  // side, two isolated planted islands divided by road and crossing paths.
  const oulfa=site(-5681.8,4561.9,68,[]);
  if(oulfa){
    oulfa.wall([-58,12],[-28,11.4]);
    oulfa.wall([-20,11.4],[17.8,11.4],[20.7,19.5],[34.5,20.5],[34,79]);
    oulfa.grow(0,[-54,17],[-31,16],[-16,16],[-7,17],[3,15],[12,16],[29,26],[28,49],
      [54,23],[55,38],[55,-28]);
    oulfa.grow(1,[55,-19],[54,-42]);
    oulfa.bed('green',[50.5,19],[58.5,19],[58,84],[50,84]);
    oulfa.bed('green',[50.5,-18],[61,-18],[61,-59],[50.5,-59]);
    for(let v=20;v<=80;v+=3)
      oulfa.grow(6,[51.8,v],[57.5,v-.6]);
  }
  if(!replace.size)return;
  // Share the ordinary profile and its facade colours. Suppress the
  // random second row only on the corresponding survey edges.
  for(let i=0;i<styles.length;i++){
    const p=raw.edges[i+edgeStart][7];
    if(replace.get(p[0])===p[1]&&styles[i])styles[i]+='-';
  }
}
