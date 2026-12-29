// Three photographed shopfronts. Draw only the legible period names.
// Coordinates are metres on the existing wall; increasing u runs screen-left.
// All faces use the existing nearby moulding pass, including the lettering.
const strokes={
  D:['0009','0979','7997','9792','9270','7000'],Y:['0955','5599','5550'],
  A:['0059','5990','2373'],C:['9909','0900','0090'],E:['0999','0900','0080','0575'],
  I:['5059'],L:['0900','0090'],M:['0009','0953','5399','9990'],
  O:['0999','9990','9000','0009'],P:['0009','0999','9995','9505'],
  S:['9909','0905','0595','9590','9000'],T:['0999','5950'],V:['0950','5099']
};
export function shopTrim(site,{colour,flat},x,z,dx,dz,seed,a,c,L){
  const at=(u,y,d)=>[x+dx*u+dz*d,y,z+dz*u-dx*d];
  const front=(p,col)=>flat(p,[dz,0,-dx],colour(col),seed);
  const rect=(u,v,y,h,d,col)=>front([...at(u,y,d),...at(v,y,d),...at(v,h,d),...at(u,h,d)],col);
  const stroke=(u,y,v,h,d,w,col)=>{
    const l=Math.hypot(u-v,y-h),r=(h-y)*w/l*.5,s=(u-v)*w/l*.5;
    front([...at(u+r+s,y+s-r,d),...at(v+r-s,h+s+r,d),
      ...at(v-r-s,h-s+r,d),...at(u-r+s,y-s-r,d)],col);
  };
  const write=(text,mid,y,d,h,pitch,w,col)=>{
    let u=mid+text.length*pitch*.5;
    for(const ch of text){
      if(ch!==' ')for(const g of strokes[ch]){
        const left=j=>u-pitch*(.17+.073*g[j]);
        stroke(left(0),y+g[1]*h/9,left(2),y+g[3]*h/9,d,w,col);
      }
      u-=pitch;
    }
  };
  const ivory='#fffae5',rail='#325454',cherry='#ec2840';
  if(site==='modibo'){
    // A single enlarged name on the red fascia so the lettering still
    // reads from across the street. The photo repeats the same name twice.
    const m=(a+c)*.5;
    write('MY DELICE',m,4.065,.284,.576,.506,.111,ivory);
    for(let i=0;i<17;i++){
      const u=.06+i*.326,v=.06+(i+1)*.326;
      const tint=i%2?'#b44541':ivory;
      front([...at(u,2.89,.97),...at(v,2.89,.97),...at(v,3.38,.04),...at(u,3.38,.04)],tint);
      rect(u,v,i%2?2.59:2.64,2.89,.97,tint);
    }
    rect(.06,5.602,2.805,2.907,.996,ivory);
    for(let i=0;i<6;i++)rect(5.967+i*.34,6.016+i*.34,.12,2.59,.074,'#605e60');
    // Slotted lintel under the pergola and projecting rafter ends.
    rect(.03,L-.03,3.135,3.38,.061,'#5d4d40');
    for(let p=.17;p<L-.2;p+=.93){
      rect(p,p+.145,3.12,3.54,.18,'#b89770');
      rect(p,p+.145,3.47,3.75,.616,'#725844');
    }
    rect(6.6,8.71,5.28,6.61,.045,'#c8beb2');
  }else if(site==='mansour'){
    // Balustrades and vertical mullions inside the two white wings.
    for(const [u,v]of [[0,a],[c,L]]){
      const step=(v-u)/2;
      for(let j=0;j<5;j++){
        const y=4.02+j*3.18;
        for(let i=0;i<2;i++){
          const left=u+step*i+.51,right=u+step*(i+1)-.1,m=(left+right)*.5;
          const outside=(u===0)!==!!i;
          const d=outside?.868:.258;
          rect(left,right,y+.91,y+1,d,'#293332');
          rect(left,right,y+.67,y+.72,d,'#3f403d');
          rect(m-.04,m+.04,y+.65,y+2.52,.083,'#544f4d');
        }
      }
    }
    rect(a,c,2.29,3.52,.071,'#202027');
    for(const u of [a+.46,c-1.6])rect(u,u+1.14,2.42,3.39,.11,'#1d364d');
    for(let i=0;i<2;i++)rect((a+c)*.5-2.04,(a+c)*.5+2.04,2.75+i*.27,2.80+i*.27,.109,'#aea285');
  }else if(site==='corniche'){
    // Wood reveal, menu cases, paired sconces and the red letters over
    // the entrance. Position inferred from frames 1003387r–1003389r.
    const m=(a+c)*.5;
    write('TIO PEPE',m,3.72,.09,.46,.399,.087,cherry);
    for(const k of [-1,1]){
      const u=m+k*1.72,p=m+k*1.18;
      rect(p-.08,p+.08,.06,3.15,.095,'#522b21');
      rect(u-.285,u+.285,.92,1.81,.065,'#a79c87');
      rect(u-.21,u+.21,1,1.73,.091,ivory);
      for(const y of [1.32,1.48])rect(u-.134,u+.134,y,y+.044,.112,'#8e7459');
      rect(u-.062,u+.062,2.38,2.94,.09,'#b3a68e');
      rect(u-.124,u+.124,2.52,2.76,.15,ivory);
    }
    // Shallow lintel and four small lights on the transom.
    for(const k of [-3,-1,1,3]){
      const u=m+.263*k;
      rect(u-.177,u+.177,2.61,2.96,.052,'#9b6447');
      rect(u-.06,u+.06,2.71,2.85,.078,'#e1bd8c');
    }
    for(const [u,v]of [[.17,a-.09],[c+.17,c+12]]){
      const p=(u+v)*.5;
      rect(u,v,2.95,2.995,.91,ivory);
      rect(p-.058,p+.058,2.74,3.025,.937,'#704f39');
      rect(u,v,.78,.88,.13,'#c7c0b3');
    }
  }else if(site==='boutaleb'){
    // Dark green uprights on both faces. Keep the corner glazed.
    const count=Math.round((c-a)/4.3);
    for(let i=0;i<=count;i++){
      const u=a+.119+(c-a-.238)*i/count;
      rect(u-.075,u+.075,4,13.89,.054,rail);
    }
    for(const y of [5.15,8.51,11.87])rect(a,c,y,y+.09,.08,rail);
    if(a!==0)return;
    // 1003675r: turquoise fascia & closed shutter, darker glass and a
    // cream sign with a green inverted triangle over the next doorway.
    write('VITALIS',37.26,3.08,.089,.51,.56,.103,ivory);
    rect(35.28,39.14,2.851,2.943,.077,'#b5243e');
    rect(39.34,40.13,2.96,3.66,.064,ivory);
    stroke(39.97,3.45,39.72,3.14,.11,.08,rail);
    stroke(39.72,3.14,39.47,3.45,.11,.08,rail);
    rect(27.72,34.33,2.94,3.68,.083,ivory);
    write('CASEM',33.04,3.13,.124,.345,.397,.077,'#373342');
    rect(28,30.05,3.27,3.38,.118,'#373342');
    front([...at(31.99,3.68,.14),...at(30.29,3.68,.14),
      ...at(31.11,2.34,.14),...at(31.17,2.34,.14)],'#147548');
    for(const u of [26.11,26.95])rect(u,u+.21,.06,3.7,.079,'#94908c');
  }else{
    // 001759l: white cross on the green metal shutter, no invented name.
    const u=(a+c)*.5;
    for(const y of [.53,.93,1.33,1.73,2.13,2.53])rect(a,c,y,y+.035,.038,'#175039');
    rect(u-.25,u+.25,.82,2.37,.092,ivory);
    rect(u-.81,u+.81,1.37,1.82,.12,ivory);
    rect(a,c,2.87,3.23,.075,'#419359');
    for(const p of [a,c-.142])rect(p,p+.142,.05,3.25,.126,'#6db860');
  }
}
