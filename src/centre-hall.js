import {hallText} from './hall-text.js';
// Aïn Sebaâ Centre. Archive 3000982r and its two neighbouring views.
// u increases to the left from the east-facing image plane, d into the lot.
// The shaded arcade is visual only. Keep the barrier at the collision line.
export function centreHall(t,b,{wall,colour,lid,flat,inscription,fine},x,z,dx,dz,a,c){
  const pt=(u,d)=>[x+dx*u-dz*d,z+dz*u+dx*d], mid=(a+c)*.5;
  const panel=(u,d,v,e,y,Y,col,st=8)=>wall(t,...pt(u,d),...pt(v,e),y,Y,b.h+.5,b.seed,st,colour(col));
  const front=(u,v,d,y,Y,col,st)=>panel(u,d,v,d,y,Y,col,st);
  const plane=(u,v,d,e,h,col,up)=>lid(t,[pt(u,d),pt(v,d),pt(v,e),pt(u,e)],h,colour(col),b.seed,up);
  const steel='#939698',red='#bb2c33',cream='#e1ddcb',height=10.05,depth=14.6;
  if(!fine){
    plane(a,c,0,depth,height,'#9b948b',-1);
    plane(a,c,0,depth,.063,'#817970',1);
    for(const sign of [-1,1]){
      const u=sign===1?a:c;
      const side=(d,e,y,Y,col)=>panel(u,sign===1?d:e,u,sign===1?e:d,y,Y,col);
      // The four recessed shop bays and the two rows of narrow upper windows.
      for(let i=0;i<4;i++){
        const d=depth*i/4,e=depth*(i+1)/4;
        side(d,d+.35,0,height,'#a69b8a');
        side(d+.35,d+.54,0,3.35,steel);
        side(d+.54,e,0,.81,i%2?'#483634':'#3e5e72');
        side(d+.54,e,.81,2.77,i===2?'#403c40':'#303840');
        side(d+.54,e,2.77,3.35,'#594641');
        side(d+.35,e,3.35,4.14,i%2?steel:sign===1?'#8f3227':'#9e7e51');
        for(const y of [4.14,7.095]){
          side(d+.35,d+1.6,y,y+2.955,'#b3a896');
          side(d+1.6,e,y,y+.6,'#b3a896');
          side(d+1.6,e,y+.6,y+2.26,'#343c46');
          side(d+1.6,e,y+2.26,y+2.955,'#b3a896');
        }
      }
    }
    for(let i=0;i<8;i++){
      const u=a+i*(c-a)/8,v=a+(i+1)*(c-a)/8;
      front(u,u+.13,depth,0,height,steel);
      front(u+.13,v,depth,0,4.3,i===4?'#aab0a6':'#403d39');
      front(u+.13,v,depth,4.3,height,'#615951');
    }
    // Red barrier end posts and a white-striped drop arm.
    for(const u of [a+.22,c-.49]){
      front(u,u+.27,-.11,0,1.28,red);
      front(u,u+.27,-.11,1.28,1.39,cream);
    }
    for(let i=0;i<12;i++)
      front(a+.49+i*(c-a-.98)/12,a+.49+(i+1)*(c-a-.98)/12,-.1,.84,1.02,i%2?red:cream);
    for(let i=0;i<5;i++)front(a-.28,c+.28,-.15,5.81+i*.48,5.88+i*.48,steel);
    for(const u of [a-.35,c+.14])front(u,u+.21,-.19,5.63,8.14,'#88919a');
    return;
  }
  // The upper inscription is fixed to the stone above the lintel.
  for(const [bottom,h,w,points,indices] of hallText){
    const [X,Z]=pt(mid-.36+w/2,-.073);
    inscription(X,Z,bottom,dx,dz,w,h,points,indices,colour('#173e62'),b.seed);
  }
  // Slim box letters fixed to the five rails. Strokes share the existing trim pass.
  const glyphs={
    A:['0059','5990','2474'],i:['5056','5859'],n:['0006','0426','2676','7694','9490'],
    a:['9096','0426','2676','7694','0204','0220','2070','7092'],
    e:['0393','9395','9576','7626','2604','0402','0220','2070','7091'],
    b:['0009','0426','2676','7694','9492','9270','7020','2002'],
    S:['9879','7929','2907','0706','0625','2574','7493','9392','9270','7020','2001'],E:['9909','0900','0090','0585'],
    N:['0009','0990','9099'],' ':[],
    C:['9909','0900','0090'],T:['0999','5950'],R:['0009','0979','7997','9796','9675','7505','4590']
  };
  const write=(text,y,h,spacing,weight,col,depth)=>{
    const widths=[...text].map(ch=>ch==='i'?.46:ch===' '?.37:1);
    let start=mid+widths.reduce((a,b)=>a+b)*spacing*.5;
    for(let i=0;i<text.length;i++){
      for(const g of glyphs[text[i]]){
        const value=j=>start-spacing*(text[i]==='i' ? .23 : .14+g[j]*.08);
        const u=value(0),v=value(2),lo=y+g[1]*h/9,hi=y+g[3]*h/9;
        const k=.5*weight/Math.hypot(v-u,hi-lo),r=(hi-lo)*k,s=(u-v)*k;
        const emit=(U,H)=>{const [X,Z]=pt(U,depth);return [X,H,Z]};
        const over=weight*.32/Math.hypot(u-v,hi-lo),du=(v-u)*over,dh=(hi-lo)*over;
        flat([...emit(u+r-du,lo+s-dh),...emit(v+r+du,hi+s+dh),
          ...emit(v-r+du,hi-s+dh),...emit(u-r-du,lo-s-dh)],
          [dz,0,-dx],colour(col),b.seed);
      }
      start-=spacing*widths[i];
    }
  };
  for(const [text,y,h,space]of [['Ain Sebaa',7.15,1.12,1.054],['CENTRE',5.99,.64,1.31]]){
    write(text,y,h,space,.302,'#fffaef',-.225);
    write(text,y,h,space,.153,'#18273f',-.251);
  }
}
