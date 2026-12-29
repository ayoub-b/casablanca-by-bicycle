// Bd Mohammed V × rue Mohamed Ben Ahmed Al Bakkal. Local coordinates in
// metres along, then to the right of, OSM way 215642495. Simplified sections
// inside Microsoft Global ML footprints (033112303, zero-based indices).
// Heights and setbacks are estimated from Carte.ma 3002022–29 (2014).
const x0=2449.342,z0=429.267,dx=Math.sin(2.1093),dz=-Math.cos(2.1093);
const point=(s,v)=>[x0+dx*s-dz*v,z0+dz*s+dx*v];
const blocks=[
  // MS3 126032 crosses today's carriageway. Retain the surveyed street,
  // both pavements and the V-shaped notch behind the corner shop.
  ['garage',16.9,[[25.4,6.82],[38.8,7.32],[38.8,8.93],[36,11.37],[36,17.92],[25.4,17.92]]],
  ['stairs',16.9,[[36.2,11.44],[50.3,7.78],[50.3,16.8],[36.2,18]]],
  ['cafe',13.7,[[50.4,7.74],[82.4,8.94],[82.4,19.5],[53.4,19.5],[50.4,15.2]]],
  // MS3 161938, high wings and recessed diagonal frontage.
  ['tower',40.5,[[25.8,-22.2],[32,-16.3],[46.9,-16.3],[59.35,-29.85],
    [69.8,-20.4],[83.5,-27.1],[83.5,-39],[60.7,-39.2],[57.3,-35.7],
    [54.1,-32],[50.1,-29.1],[47.1,-33],[39,-38],[33.4,-32.2],
    [33.2,-22.1],[25.8,-28.3]]],
  // MS3 118247. Low industrial hall and last bays of the office block.
  ['shed',6.4,[[-35,-17.3],[8,-19.5],[7,-31],[-35,-31]]],
  ['offices',24.4,[[-68.7,-15.5],[-35.2,-17.28],[-35.2,-31],[-68.7,-29.7]]]
];

export function addBakkal(city){
  if(!city.onBakkal&&city.edges.some(e=>e.westLink&&e.kind===2&&
      Math.abs(e.pts[0]-point(19.4,0)[0])<.3&&Math.abs(e.pts[1]-point(19.4,0)[1])<.3)){
    city.onBakkal=true;
    city.bakkalTrees=trees;
    blocks.forEach(([name,h,outline],i)=>{
      const ring=Float32Array.from(outline.flatMap(p=>point(...p)));
      // Seeds within the unrounded range so the chamfers survive unchanged.
      const b={style:2,rings:[ring],h,seed:[2,3,4,7,8,11][i]/256};
      b.bakkal=(t,tools,ledge)=>front(b,name,t,tools,ledge);
      city.buildings.push(b);
    });
  }
}

// The trimmed row is on the traffic side of the tram in 3002023l–27l.
// Leave room behind each stem for the existing pavement route.
function trees(city,small,lamps,greens){
  for(const [i,s]of [-17.2,1.3,28.6,42.8,56.9,71.8].entries()){
    const [x,z]=point(s,-3.96+.037*Math.max(0,s-19.4));
    if(city.roof(x,z)||city.clearance(x,z,1)<.9||city.railed(x,z,1.92)||
       !city.open(x,z,x,z,.27)||lamps.some(p=>(p.x-x)**2+(p.z-z)**2<2.8))continue;
    const k=.48+.024*Math.sin(i*2.5);
    small.push({x,z,s:k,sz:k,sy:.65+.035*Math.cos(i),yaw:2.6*i,color:greens[i%4]});
  }
}

const cream='#ede4d2',ivory='#fff2dd',pink='#c9a98c',sand='#b59b83';
const ink='#373643',glass='#69757b',ruby='#ac2934',wine='#82252e';
function front(b,name,t,{colour,wall,lid,roof,flat,fine},ledge){
  const ring=b.rings[0],H=b.h,seed=b.seed,N=ring.length;
  const tower=name==='tower',right=name==='garage'||name==='stairs'||name==='cafe';
  const base=tower?'#e4d7c6':cream;
  for(let i=0;i<N;i+=2){
    const j=(i+2)%N,x=ring[i],z=ring[i+1],X=ring[j],Z=ring[j+1];
    const l=Math.hypot(X-x,Z-z),a=(X-x)/l,c=(Z-z)/l;
    const side=right?1:-1,nx=side*c,nz=-side*a;
    const at=(u,d)=>[x+a*u-d*nx,z+c*u-d*nz];
    function face(u,d,v,e,y,Y,col,style=8){
      if(fine)return;
      const A=at(u,d),B=at(v,e);
      const p=right?A:B,q=right?B:A;
      wall(t,...p,...q,y,Y,H+.5,seed,style,colour(col));
    }
    const rect=(u,v,y,Y,col,d=0,style=8)=>face(u,d,v,d,y,Y,col,style);
    const slab=(u,v,d,e,y,col,up=1)=>{
      if(!fine)lid(t,[at(u,d),at(v,d),at(v,e),at(u,e)],y,colour(col),seed,up);
    };
    const band=(u,v,y,h,d,col)=>{
      if(fine)ledge(t,...at(u,0),...at(v,0),nx,nz,y,h,d,seed,colour(col));
    };
    function bays(u,v,n,draw){
      for(let k=0;k<n;k++)draw(u+(v-u)*k/n,u+(v-u)*(k+1)/n,k);
    }
    const front=tower?i<=8:!i;
    if(!front){
      if(name==='garage'&&i===N-2){
        // Around the corner the dark post changes to red, frame 3002024r.
        const edge=l-1.86,back=edge-5.62;
        // The shutter is inside the arcade, behind the sign and piers,
        // not flush with the face of the building (3002024r, 3002025r).
        rect(0,back,0,3.86,cream);
        rect(back,back+.48,0,3.86,ruby);
        face(back+.48,0,back+.48,1.86,0,3.86,wine);
        rect(back+.48,edge,0,3.86,wine,1.86,4);
        rect(back+.48,edge,3.58,3.86,ruby);
        slab(back+.48,edge,0,1.86,.16,sand);
        slab(back+.48,edge,0,1.86,3.86,'#bc9e90',-1);
        rect(l-.31,l,0,3.86,ink);
        for(const u of [edge-2.32,edge+.16])rect(u,u+.08,2.77,3.86,ink,.76);
        rect(edge-2.36,edge+.28,1.48,2.77,'#ede3ce',.76);
        rect(edge-2.23,edge-1.83,1.98,2.38,wine,.71);
        rect(edge-2.31,edge-1.75,1.81,1.91,wine,.71);
        for(const [u,y,col]of [[edge-.54,2.38,ink],[edge-1.15,1.86,wine]]){
          const line=(u,y)=>{const [a,b]=at(u,.7);return [a,y,b]};
          if(fine)flat([...line(u-.51,y),...line(u,y-.38),
            ...line(u+.51,y),...line(u,y+.38)],[nx,0,nz],colour(col),seed);
        }
        rect(0,l,3.86,H,cream);
        rect(back,l,3.86,4.34,ruby,-.054);
        band(back,l,4.21,.135,.44,ink);
        // Only the first sill is resolved. Repeat its scale on the
        // upper return as an estimate rather than a surveyed elevation.
        for(let k=0;k<4;k++){
          const y=4.77+k*3.08;
          for(const u of [1.32,4.47,7.88]){
            rect(u,u+1.79,y,y+1.89,'#a48878',-.055);
            rect(u+.11,u+1.68,y+.11,y+1.76,k===1&&u===4.47?sand:glass,-.11,15);
            band(u-.13,u+1.92,y-.14,.13,.26,pink);
          }
        }
        band(0,l,H-.17,.13,.23,ivory);
      }else if(tower&&i===N-2){
        // Solid end of the deep ochre core next to the first balcony.
        rect(0,l,0,4.3,sand);
        rect(.45,l-.45,.47,3.8,glass,-.046,15);
        rect(0,l,4.3,4.78,ivory);
        band(0,l,4.65,.135,.44,cream);
        rect(0,l,4.78,H,'#b09880');
        rect(l-.32,l,4.78,H,ivory,-.07);
        band(0,l,H-.35,.22,.42,ivory);
      }else rect(0,l,0,H,base,0,l>8&&name!=='shed'?2:8);
      continue;
    }
    // Real returns underneath the upper floors. Counters stay inside
    // the registered footprint, with no freestanding obstacle on the walk.
    function portico(n,top,depth,stone,shop){
      const size=l/n,p=.31;
      slab(p,l-p,0,depth,.16,sand);slab(p,l-p,0,depth,top,'#b09a83',-1);
      if(shop){
        // The covered walk turns the corner, behind a single dark pier.
        slab(0,p,p,depth,.16,sand);slab(0,p,p,depth,top,'#b09a83',-1);
        rect(0,p,0,top,wine,depth);
        rect(0,p,0,top,ink,p);
        rect(0,size,top-.25,top,ruby,-.04);
      }
      for(let k=0;k<=n;k++){
        const u=Math.max(0,k*size-p),v=Math.min(l,k*size+p);
        const red=shop&&k<2;
        rect(u,v,0,top,red?(k?ruby:ink):stone);
        if(k)face(u,depth,u,0,0,top,red?wine:sand);
        if(k<n)face(v,0,v,shop&&!k?p:depth,0,top,red?ink:sand);
      }
      bays(0,l,n,(u,v,k)=>{
        const red=shop&&!k;
        rect(u+p,v-p,0,top,red?wine:k%3===2?'#766558':'#3c3940',depth,red||k%3===2?4:8);
        if(red){
          rect(u+p,v-p,1.6,2.94,ivory,depth-.08);
          rect(u+.61,u+1.59,1.93,2.57,ruby,depth-.14);
          face(u+1.8,depth-.14,v-.57,depth-.14,1.89,2.17,wine);
        }else if(k%3!==2){
          rect(u+.48,v-.48,.45,top-.86,glass,depth-.08,15);
          if(name==='cafe'&&!k){
            // The name is legible above the door in 3002027r.
            rect(u+p,v-p,top-.81,top-.13,'#ceb793',depth-.13);
            if(fine){
              const paths={
                B:['0900','0969','6987','8786','8665','0565','6583','8382','8260','6000'],
                E:['0900','0989','0565','0080'],L:['0900','0080'],
                V:['0940','4089'],U:['0902','0220','2060','6082','8289']
              };
              const pos=(u,y)=>{const [a,b]=at(u,depth-.22);return [a,y,b]};
              let left=(u+v)*.5+1.664;
              for(const c of 'BELLE VUE'){
                for(const line of paths[c]||[]){
                  const [x,y,X,Y]=line.split('').map(Number);
                  const A=left-x*.035,B=top-.675+y*.046,C=left-X*.035,D=top-.675+Y*.046;
                  const length=Math.hypot(C-A,D-B),h=(D-B)*.036/length,w=(A-C)*.036/length;
                  flat([...pos(A+h+w,B+w-h),...pos(C+h-w,D+w+h),
                    ...pos(C-h-w,D-w+h),...pos(A-h+w,B-w-h)],[nx,0,nz],colour('#372535'),seed);
                }
                left-=.38;
              }
            }
          }else rect(u+.48,v-.48,top-.68,top-.42,'#584838',depth-.12);
        }
        if(tower&&k%2===0)rect(u+p,v-p,.22,.71,cream);
      });
      rect(0,l,top,top+.48,shop?ruby:ivory);
      band(0,l,top+.35,.135,.44,shop?ink:cream);
    }
    if(tower){
      portico(Math.ceil(l/5.6),4.3,1.55,sand,false);
      rect(0,l,4.78,H,base);
      const joints=i===4||i===6;
      const count=l<10?2:4;
      for(let k=0;k<11;k++){
        const y=4.98+k*3.18;
        bays(0,l,count,(u,v,j)=>{
          const edge=joints?(i===4?j===0:j===count-1):(i===2&&j===2)||(i===0&&j===1);
          const tint=(k+j)%5===0?'#aaa49a':glass;
          rect(u+.56,v-.48,y+.52,y+2.42,tint,-.064,15);
          if(edge){
            // A splayed white balcony on each side of the recessed bay.
            const p=u+.08,q=v-.08,r=.56;
            const bottom=y+.08;
            const path=[[p,0],[p+r,-.76],[(p+q)*.5,-1.16],[q-r,-.76],[q,0]];
            for(let w=0;w<4;w++)face(...path[w],...path[w+1],bottom,bottom+.85,w===0||w===3?cream:ivory);
            if(!fine)lid(t,path.map(uv=>at(...uv)),bottom,colour('#755c50'),seed,-1);
            rect(p+r,q-r,bottom+.85,bottom+.94,ink,-.86);
          }
        });
      }
      if(i===2||joints)rect(.13,.48,4.78,H,'#957964',-.14);
      band(0,l,H-.35,.22,.42,ivory);
    }else if(right){
      const shop=name==='garage';
      portico(shop?3:name==='stairs'?3:7,3.86,1.86,shop?'#795554':'#ad9789',shop);
      rect(0,l,4.34,H,shop?'#e5c4aa':base);
      const n=shop?3:name==='stairs'?3:6;
      bays(0,l,n,(u,v,k)=>{
        const red=shop&&k===1;
        if(red)rect(u+.16,v-.16,4.34,H,'#ab5958',-.07);
        for(let y=4.77,j=0;y+2<H;y+=3.08,j++){
          rect(u+.52,v-.52,y,y+1.96,(k+j)%4?'#685f56':'#a48f78',red?-.16:-.055,15);
          if(!red&&name!=='stairs'){
            rect(u+.27,v-.27,y-.18,y+.5,cream,-.56);
            face(u+.27,0,u+.27,-.56,y-.18,y+.5,pink);
            face(v-.27,-.56,v-.27,0,y-.18,y+.5,pink);
            band(u+.27,v-.27,y-.24,.13,.59,ivory);
          }
        }
      });
      band(0,l,H-.2,.16,.42,cream);
    }else if(name==='offices'){
      rect(0,l,0,H,cream);
      bays(0,l,5,(u,v)=>{
        rect(u+.24,v-.24,1.15,3.37,'#696257',-.05,15);
        for(let y=4.8;y+2<H;y+=3.24)rect(u+.19,v-.19,y,y+1.67,glass,-.046,15);
        band(u,u+.17,3.94,H-3.98,.24,'#abb0a9');
      });
      band(0,l,3.88,.18,.81,ivory);
    }else{
      rect(0,l,0,H,ivory);
      bays(0,l,7,(u,v,k)=>{
        if(k===1||k===4)rect(u+.25,v-.25,.12,3.57,'#a69b90',-.07,4);
        else rect(u+.85,v-.85,1.23,3.44,'#76818a',-.07,15);
      });
      band(0,l,H-.18,.14,.26,sand);
    }
  }
  roof(t,b.rings,H,colour('#bbae9c'),seed);
}
