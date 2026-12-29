// The main shader already knows relief stucco, lit retail interiors,
// opposite-building reflections and shutters. Reuse its wall buffer.
export function boulevardWall(b,t,x,z,X,Z,tools,ledge){
  if(x===X&&z===Z)return true;
  const {wall,colour}=tools,{kind:k,nx,nz,paint,sign,id}=b.boulevard;
  const h=b.h,L=Math.hypot(X-x,Z-z),a=(X-x)/L,c=(Z-z)/L;
  const panel=(l,r,y,v,st=8,col=paint,off=0,seed=b.seed)=>{
    if(r-l<.055||v-y<.025)return;
    wall(t,x+l*a+off*c,z+l*c-off*a,x+r*a+off*c,z+r*c-off*a,y,v,h+.5,seed,st,colour(col));
  };
  const lip=(l,r,y,w,d,col=paint)=>ledge(t,x+l*a,z+l*c,x+r*a,z+r*c,c,-a,y,w,d,b.seed,colour(col));
  const office=k==='glass'||k==='ribbon'||k==='well',ivory='#f1ebdb';
  const face=c*nx-a*nz;
  if(L<2.1||face<.59&&!(office&&L>4&&face>-.05)){
    panel(0,L,0,h+.89,L>5&&face>-.55&&!office?2:8,office?ivory:paint);
    return true;
  }
  const glass=k==='glass',base=Math.min(h,office?4.7:3.98);
  const floors=Math.max(1,Math.round((h-base)/3.2)),step=(h-base)/floors;
  if(k==='mosque'){
    panel(0,L,0,h+.9);lip(0,L,h,.32,.49,'#538276');return true;
  }
  // The Pépitos shop is on a short facet of the rounded corner.
  const anchor=id===10104?Math.abs(x+7.6)<.2&&Math.abs(z-1333.4)<.2:face>.64;
  if(!tools.fine&&sign&&anchor&&(!b.boulevard.front||b.boulevard.front.L<L))
    b.boulevard.front={x,z,a,c,L};
  if(id===38218&&face>.94){
    // Low silver cladding, an open workshop bay and a continuous red fascia.
    panel(0,L,0,h+.9,8,'#d8d7cf');
    panel(.14,L-.14,.12,3.6,15,'#31454d',.018);
    for(let j=0;j<6;j++)panel(j*L/6,j*L/6+.25,0,3.81,8,'#d5d4ca',.048);
    panel(0,L,3.74,6.05,8,'#bd1f32',.04);
    lip(0,L,3.67,.18,.56,'#ebeae3');
    lip(0,L,6.06,.12,.42,'#c82c39');
    return true;
  }
  if(id===32705&&face>.94){
    panel(0,L,0,h+.9,8,'#b8bdc1');
    panel(.12,L-.12,.12,4.23,15,'#607483',.02);
    lip(0,L,4.35,.2,.81,'#373b43');
    const n=Math.max(2,Math.round(L/3));
    for(let j=0;j<n;j++)panel(j*L/n,j*L/n+.04,4.45,h+.9,8,'#737d88',.024);
    return true;
  }
  const n=Math.max(1,Math.round(L/(office?5.8:4.7)));
  for(let i=0;i<n;i++){
    const l=i*L/n,r=(i+1)*L/n;
    panel(l,l+.25,0,base,8,office?'#978c7f':paint);
    const st=office?15:sign||i%5!==2?12:13;
    panel(l+.25,r-.12,0,base-.56,st,office?'#32505b':'#9e8e78',0,(b.seed+i*.13)%1);
    panel(l+.25,r-.12,base-.56,base,8,office?'#ada799':paint);
    panel(r-.12,r,0,base);
  }
  lip(0,L,base-.18,.16,.53,office?'#8f918d':ivory);
  if(office){
    // Cool mirror wall at Ghandi Mall and silver ribbon at Oulmès.
    const inset=glass?.11:k==='well'?.8:.32;
    const frame=glass?'#388299':k==='well'?'#d7c5ac':'#dfddd4';
    const pane=glass?'#5eaaca':k==='well'?'#8698a6':'#667b8c';
    panel(0,inset,base,h+.9,8,frame);panel(L-inset,L,base,h+.9,8,frame);
    for(let j=0;j<floors;j++){
      const lo=base+j*step,hi=lo+step,sill=glass?.055:k==='well'?1.07:.63;
      panel(inset,L-inset,lo,lo+sill,8,frame);
      panel(inset,L-inset,lo+sill,hi,15,pane);
      if(!glass)lip(0,L,lo+sill-.14,.13,.32,frame);
    }
    panel(inset,L-inset,h,h+.9,8,frame);lip(0,L,h+.68,.16,.28,frame);
    return true;
  }
  if(step<1.6){panel(0,L,base,h+.9);return true}
  // Wider grouped bays and projecting pale surrounds. Avoid repeating a
  // window across an angled return by computing each run from its endpoints.
  const bays=Math.max(1,Math.round(L/(k==='piers'?3.26:k==='bands'?5.4:4.24)));
  const w=L/bays;
  for(let i=0;i<bays;i++){
    const l=w*i,r=l+w,loggia=k==='loggia'&&i%3===0||k==='balcony'&&i%3===1;
    const margin=w*(loggia?.075:k==='stripe'?.19:k==='piers'?.238:.128);
    const trim=k==='piers'&&i%3===1?'#977b70':k==='stripe'&&i%2?'#ecdfca':paint;
    panel(l,l+margin,base,h,8,trim);panel(r-margin,r,base,h,8,trim);
    for(let j=0;j<floors;j++){
      const lo=base+j*step,hi=lo+step,y=lo+(loggia?.28:step*.31),top=hi-step*.18;
      const shade=(i+7*j+Math.round(b.seed*256))%9;
      panel(l+margin,r-margin,lo,y,8,trim);
      panel(l+margin,r-margin,y,top,15,shade===0?'#aaa297':shade<4?'#5e6467':'#333e44');
      panel(l+margin,r-margin,top,hi,8,trim);
      if(loggia){lip(l,r,lo+.19,.66,.82,ivory);lip(l,r,lo+1.12,.05,.84,'#584c46')}
      else if(k==='bands'||k==='stripe')lip(l,r,lo+.14,.12,.43,ivory);
      else if(k!=='arc')lip(l+margin-.08,r-margin+.08,y-.11,.095,.16,ivory);
    }
  }
  panel(0,L,h,h+.9);lip(0,L,h+.67,.15,.37,ivory);
  return true;
}
