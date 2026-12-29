// Route des Ouled Ziane, T4. Platform outlines from OSM contributors
// (ODbL), ways 1319751390 and 1319751391. Follow the offset pair in
// outer-rails.js (808854853 / 1316035051). The second platform tapers
// and starts 16 m later to clear the wider in-game eastbound carriageway.
// Shelter positions and finishes are estimates, not measured buildings.
const U=.77294898,V=.63446818;
const quays=[
  [-1,56,128,-13.91,-12.68,2.95,2.95,[78,96,112]],
  [ 1,64,126, -4.55, -3.69,1.40,2.56,[95,112]]
];
function outline(row){
  const [side,start,end,a,b,w,h]=row;
  const width=u=>w+(h-w)*(u-start)/(end-start);
  const at=(u,d)=>{
    const v=a+(b-a)*(u-start)/(end-start)+side*d;
    return [3099.513+U*u-V*v,2048.954+V*u+U*v];
  };
  return {at,width};
}

// Same static exclusion grid as the track bed. Filter furniture after
// the street's random sequence has run. The two line ends are walkable.
export function reservePlatforms(reserve){
  for(const row of quays){
    const [,a,b]=row,{at,width}=outline(row);
    reserve(...at(a,width(a)/2),...at(b,width(b)/2));
  }
}

// Append to the existing masonry tile. Reusing the distant tram-deck
// scatter instead would activate two extra draws in this neighbourhood.
export function platforms(tile,put,colour){
  if(!tile)return;
  for(const row of quays){
    const [side,a,b,,,,,bays]=row,{at,width}=outline(row);
    const point=(u,d,y)=>{const [x,z]=at(u,d);return [x,y,z]};
    // Front-facing quads, with a second height for the accessible ramps.
    function face(p,q,r,s,tint){
      const A=q[0]-p[0],B=q[1]-p[1],C=q[2]-p[2];
      const D=s[0]-p[0],E=s[1]-p[1],F=s[2]-p[2];
      const x=E*C-F*B,y=F*A-D*C,z=D*B-E*A;
      const n=side/Math.hypot(x,y,z),c=colour(tint);
      tile.room(4,6);
      for(const [u,v,w] of (side>0?[p,q,r,s]:[p,s,r,q]))
        put(tile,u,v,w,x*n,y*n,z*n,c,u-tile.ox+w-tile.oz,v,12,.42,8,1);
      tile.quad();
    }
    function box(i,j,l,r,y,h,c,bottom=false,top=h){
      const d=(u,v)=>v===null?width(u):v;
      const p=point(i,d(i,l),y),q=point(j,d(j,l),y),r0=point(j,d(j,r),y),s=point(i,d(i,r),y);
      const P=point(i,d(i,l),h),Q=point(j,d(j,l),top),R=point(j,d(j,r),top),S=point(i,d(i,r),h);
      face(P,Q,R,S,c);
      face(p,q,Q,P,c);face(q,r0,R,Q,c);face(r0,s,S,R,c);face(s,p,P,S,c);
      if(bottom)face(p,s,r0,q,c);
    }
    const edge='#e1ddc8',steel='#5b6362',red='#b7482c',deck='#b7ad9b';
    box(a,a+5,0,null,0,.03,deck,false,.26);
    box(a+5,b-5,0,null,0,.26,deck);
    box(b-5,b,0,null,0,.26,deck,false,.03);
    for(const [l,r,c] of [[0,.22,edge],[.31,.51,'#c7a466']])
      face(point(a+5,l,.28),point(b-5,l,.28),point(b-5,r,.28),point(a+5,r,.28),c);
    // Keep an open boarding strip, a thin canopy, enamel fascia, steel
    // uprights and a bench supported at both ends. Leave gaps for views.
    for(const u of bays){
      const w=width(u-4)-.08;
      box(u-4,u+4,.08,w,.26+2.55,2.93,edge,true);
      box(u-4,u+4,.04,.11,2.78,2.98,red);
      box(u-4,u+4,w-.04,w+.03,2.78,2.98,red);
      for(const x of [u-3,u+3])box(x-.07,x+.07,w-.22,w-.08,.26,2.82,steel);
      box(u-1.6,u+1.6,w-.17,w-.09,.91,2.31,'#73959d');
      box(u-1.65,u+1.65,w-.21,w-.06,2.29,2.48,'#303f43');
      box(u-1.55,u+1.55,w-.55,w-.12,.66,.75,'#90654b');
      for(const x of [u-1.1,u+1.1])box(x-.07,x+.07,w-.47,w-.16,.26,.66,steel);
    }
  }
}
