import {shopTrim} from './shop-trim.js';
import {archiveRows,archiveWall} from './archive-blocks.js';
import {centreHall} from './centre-hall.js';
// Carte.ma lateral frames (2014), matched to existing footprints. Coordinates
// are decimetres of the first vertex, plus the seed to guard against retiling.
// Retain tagged level counts (1003675, 3003650). Other eaves are estimates.
// Heights, outward wall normal, render colour. No change to ground footprints.
const key=(x,z)=>x*1048576+z;
const studies=new Map([
  ...archiveRows,
  [-50257,20318,215,'1003675r',13.8,-.438,-.899,'#e1ddce'], // Boutaleb
  [-7686,35750,204,'2001199r',7.05,.992,.13,'#f3eddd'],
  [-41994,23940,68,'1004136r',7.25,-.492,-.87,'#f3ecdf'],
  [-43680,62402,74,'2000377r',7.15,-.925,-.38,'#f8f0db'],
  [80688,-9425,32,'3000982r',17.6,.058,-.998,'#ece8dc'], // route de Rabat
  [38130,27212,90,'001759l',16.65,.672,-.741,'#e8d2a7'], // Al Joulane
  [-53935,3214,241,'1003388r',3.95,.902,-.432,'#eeeae0'],
  [40510,-11963,250,'3000736r',4.2,.334,.942,'#e8dbbd'],
  [77887,-26932,107,'3000584l',4.85,-.118,-.993,'#a85c4d'],
  [76424,-13762,173,'3001504r',5.7,.246,.969,'#f0e5d6'],
  [58399,9806,37,'3002455l',16.7,.273,.962,'#e8dfd3'],
  [-53591,4592,74,'1003399l',7.35,-.664,-.747,'#f1e7d4'],
  [79823,27191,77,'3003650r',13.5,-.784,.62,'#f3e7d2']
].map(([x,z,...row])=>[key(x,z),row]));

export function surveyOuterHeight(b){
  const r=b.rings[0], row=studies.get(key(Math.round(r[0]*10),Math.round(r[1]*10)));
  if(!row||row[0]!==b.seed*256||b.bare||b.skip||b.front||b.color||b.observed||
     b.officeForm||b.storefronts||b.upperWalls||b.style!==(row[6]??(row[1]==='3000982r'?4:2)))return;
  b.outerStudy=row;
  b.originalEave=b.h;
  return row[2];
}

// Full-height strips are partitioned vertically so that all openings are
// opaque even in the distance. Mouldings use the existing nearby trim pass.
const dark='#35383b',wine='#822f32',glass='#76838a',stone='#ad947d';
export function surveyOuterWall(b,t,x,z,X,Z,tools,ledge){
  const {wall,colour}=tools;
  const [,ref,,nx,nz,base]=b.outerStudy;
  const L=Math.hypot(X-x,Z-z),dx=(X-x)/L,dz=(Z-z)/L,H=b.h+(b.style===4?.2:.9);
  const wing=ref==='1003675r'&&Math.round(x*10)===-49844&&Math.round(z*10)===20117;
  if(L<5||!b.outerStudy[6]&&!wing&&dz*nx-dx*nz<.93)return false;
  if(!b.outerStudy[6]&&ref!=='2001199r'&&L<(ref==='3000982r'?80:ref==='3003650r'?85:11))return false;
  const panel=(a,c,y,h,paint,style=8)=>wall(t,x+a*dx,z+a*dz,x+c*dx,z+c*dz,
    y,h,b.h+.5,b.seed,style,colour(paint));
  const cap=(u,v,y,h,d,tint=base)=>ledge(t,x+u*dx,z+u*dz,x+v*dx,z+v*dz,dz,-dx,
    y,h,d,b.seed,colour(tint));
  const strip=(a,c,paint=base,...openings)=>{
    let top=0;
    for(const [low,high,tint,style] of openings){
      if(low>top)panel(a,c,top,low,paint);
      panel(a,c,low,high,tint,style);
      top=high;
    }
    if(top<H)panel(a,c,top,H,paint);
  };
  const panes=(n,y,pitch,h,tint=glass)=>Array.from({length:n},(_,i)=>
    [y+i*pitch,y+i*pitch+h,tint,15]);
  const bays=(a,c,count,fn)=>{for(let i=0;i<count;i++)fn(a+(c-a)*i/count,a+(c-a)*(i+1)/count,i)};
  if(b.outerStudy[6])return archiveWall(b.outerStudy,x,z,L,H,{panel,cap,strip,panes,bays,tools,dx,dz,t});
  if(ref!=='1003388r')cap(0,L,H-.2,.14,.18);
  if(ref==='1003675r'){
    // Boutaleb 1003675r–76r. Continuous glass ribbons turn into the side
    // street, interrupted by a narrow stair at the change of alignment.
    // The camera ray hits u=35.3 m. The turquoise sign is just to its left.
    const wallPaint='#cac8c0',slate='#414951';
    const bay=(u,v,role,sign)=>{
      panel(u,u+.23,0,3.98,slate);
      panel(u+.23,v,0,2.72,role===13?'#99928e':slate,role);
      panel(u+.23,v,2.72,3.98,sign);
    };
    if(wing){
      bays(0,15,3,(u,v)=>bay(u,v,14,'#91705a'));
      bays(15,L,4,(u,v)=>bay(u,v,13,'#b7b2aa'));
      cap(.14,15,2.73,.26,1.3,'#e1d3bb');
    }else{
      bays(0,19,3,(u,v)=>bay(u,v,12,'#72615b'));
      bay(19,25.9,14,'#393541');
      bay(25.9,27.35,15,slate);
      bay(27.35,34.8,15,'#343441');
      bay(34.8,40.5,13,'#07899d');
      bay(40.5,L,14,'#857365');
      cap(19,25.9,2.73,.16,.68,slate);
    }
    const a=wing?2.54:0,c=wing?L:L-3.1;
    panel(wing?0:c,wing?a:L,3.98,H,'#475762',15);
    panel(a,c,3.98,4.22,wallPaint);
    for(let i=0;i<3;i++){
      const y=4.22+i*3.36;
      panel(a,c,y,y+2.7,'#96a3aa',15);
      panel(a,c,y+2.7,i===2?H:y+3.36,wallPaint);
      cap(.04,L-.04,y-.17,.14,.22,wallPaint);
    }
    cap(.04,L-.04,3.81,.17,.46);
    if(tools.fine)shopTrim('boutaleb',tools,x,z,dx,dz,b.seed,a,c);
  }else if(ref==='3000982r'){
    // The jambs are measured from the camera ray, not the lot midpoint.
    const a=31.46,c=41.91;
    const wings=(u,v)=>bays(u,v,Math.round((v-u)/8),(p,q,i)=>{
      strip(p,p+.33);
      strip(p+.33,q,base,[0,3.16,'#797977',i%3?13:15],[3.16,3.78,v<=a?'#434e56':'#c9ac44'],
        ...panes(4,4.45,3.34,2.34,'#a8b8c5'));
    });
    wings(0,a-9);wings(c+9,L);
    for(const start of [a-9,c])bays(start,start+9,4,(u,v)=>{
      strip(u,u+.8);
      strip(u+.8,v,base,[0,3.2,dark,15],...panes(3,4.8,3.26,1.96),[14.47,16.9,glass,15]);
    });
    centreHall(t,b,tools,x,z,dx,dz,a,c);
    panel(a,c,10.05,14.47,base);
    panel(a,c,14.47,16.9,glass,15);
    panel(a,c,16.9,H,base);
    cap(a,c,10.04,.18,.18,base);
    // Air-conditioning cabinets overlooking the entrance. Two awnings mark
    // the left bank of shops on the archive view.
    for(const p of [a-.8,a-2.6,c-1.5,c+5.9,c+7.25]){
      cap(p-.37,p+.37,12.32,.68,.44,'#c7c0ae');
      cap(p-.27,p+.22,12.43,.44,.49,'#49423c');
    }
    cap(c+.2,c+4.4,3.54,.53,.78,'#b54040');
    cap(c+4.4,c+8.5,3.54,.53,.64,'#294266');
    for(let i=0;i<4;i++){
      const y=4.02+3.34*i;
      cap(0,i===3?L:a-9,y,.44,.49);
      if(i!==3)cap(c+9,L,y,.44,.49);
    }
  }else if(ref==='001759l'){
    const edge='#363849', yellow='#d5a92f';
    // The local tangent of these outward-facing surfaces points towards
    // screen left. The yellow end occupies the eastern end of the longer wall.
    const flats=(u,v,n,white)=>bays(u,v,n,(p,q,i)=>{
      const tone=white?'#f0e9d8':base;
      strip(p,p+.44,tone);
      // 001759l: green roller shutter below the second sand-coloured bay.
      const pharmacy=!white&&i===1;
      strip(p+.44,q,tone,[0,3.3,pharmacy?'#247751':stone,pharmacy?8:13],
        ...panes(4,4.64,3.12,1.43,'#675e56'));
      if(pharmacy&&tools.fine)shopTrim('joulane',tools,x,z,dx,dz,b.seed,p+.44,q);
    });
    if(L<28)flats(0,L,4,true);
    else{
      const start=L*.37;
      flats(0,2.1,1,true);
      strip(2.1,4.92,'#c6755d',[0,2.94,dark,15],...panes(4,4.54,3.12,1.9));
      flats(4.92,start,2,false);
      bays(start,L-2.15,3,(p,q,i)=>{
        strip(p,p+.68,edge);
        strip(p+.68,q,yellow,[0,3.15,i?'#6c6860':dark,i?13:15],[3.15,3.88,edge],
          ...panes(4,4.72,3.12,1.42,'#979891'));
      });
      strip(L-2.15,L,edge);
    }
    cap(0,L,3.42,.27,.68);
  }else if(ref==='1003388r'){
    // Corniche 1003387r–89r. Dark projecting portal, two ochre canopies,
    // a low glazed dining room on the right and a clerestory on the left.
    const a=7.85,c=12.25,blue='#303445',oak='#743d2c';
    const room=(p,q,n)=>{
      bays(p,q,n,(u,v)=>{
        strip(u,u+.36);
        strip(u+.36,v,base,[.88,2.37,'#45414a',15]);
      });
      cap(p+.16,q-.08,2.74,.29,.88,'#a56b3b');
      cap(p,q,3.37,.14,.45);
      cap(p,q,H-.2,.14,.18);
    };
    room(0,a,2);
    strip(a,a+1.01,base,[0,H,blue]);strip(c-1.01,c,base,[0,H,blue]);
    const l=a+1.01,r=c-1.01;
    panel(l,r,2.42,3.16,oak);panel(l,r,3.16,H,blue);
    cap(a+.9,c-.9,3.13,.14,.27,'#462d2a');
    cap(a,c,H-.13,.12,.19,'#777473');
    room(c,L,3);
    if(!tools.fine){
      // A deep wood-lined vestibule with a sunlit rear wall, threshold
      // and the return of a slatted screen. Visual depth, no new entrance.
      const pt=(u,d)=>[x+dx*u-dz*d,z+dz*u+dx*d];
      const face=(u,d,v,e,y,Y,col,st=8)=>
        wall(t,...pt(u,d),...pt(v,e),y,Y,Y+.5,b.seed,st,colour(col));
      const lid=(u,v,d,e,y,col,up)=>
        tools.lid(t,[pt(u,d),pt(v,d),pt(v,e),pt(u,e)],y,colour(col),b.seed,up);
      const deep=5.1;
      lid(l,r,0,deep,.065,'#78554b',1);
      lid(l,r,0,deep,2.42,'#392c2a',-1);
      for(const [u,start,end] of [[l,0,deep],[r,deep,0]]){
        face(u,start,u,end,0,.92,'#412c26');
        face(u,start,u,end,.92,2.42,'#ad8f75');
      }
      face(l,deep,r,deep,0,2.42,'#cfbda3');
      for(let j=0;j<4;j++)face(l+.18+j*.24,3.4,l+.3+j*.24,3.4,0,2.28,'#442d28');
      face(l,.03,r,.03,0,.14,'#372928');
      // Only the left wing rises over the rooftop terrace. Set it back
      // inside the surveyed footprint so the return is visible from the west.
      const u=c+.34,v=L-.3,d=.56,e=6.6,top=7.42;
      face(v,d,v,e,3.95,top,base);
      face(u,e,u,d,3.95,top,base);
      face(v,e,u,e,3.95,top,base);
      lid(u,v,d,e,top,base,1);
      bays(u,v,2,(p,q)=>{
        face(p,d,p+.61,d,3.95,top,base);
        face(p+.61,d,q-.61,d,3.95,5.04,base);
        face(p+.61,d,q-.61,d,5.04,6.51,'#443f48',15);
        face(p+.61,d,q-.61,d,6.51,top,base);
        face(q-.61,d,q,d,3.95,top,base);
      });
    }
    if(tools.fine)shopTrim('corniche',tools,x,z,dx,dz,b.seed,a,c);
  }else if(ref==='1003399l'){
    const a=L*.32,c=a+4.8;
    const wing=(p,q)=>bays(p,q,2,(u,v)=>{
      strip(u,u+.42);
      strip(u+.42,v,base,[.62,2.82,dark,15],[2.82,3.08,wine],[4.41,6.42,glass,15]);
      cap(u,v,3.2,.17,.76,'#693d34');
    });
    wing(0,a);
    strip(a,a+.76,stone);strip(c-.76,c,stone);
    strip(a+.76,c-.76,stone,[0,3.05,'#513c30',15],[3.2,3.54,wine]);
    cap(a,c,3.03,.22,.73,dark);
    wing(c,L);
  }else if(ref==='3003650r'||ref==='3002455l'){
    const red=ref==='3003650r',floors=red?3:4,count=red?7:2;
    bays(0,L,count,(u,v,i)=>{
      const paint=red&&i===1?'#bd5d54':i%3===0?'#ebd3a6':base;
      bays(u,v,5,(p,q,j)=>{
        const lodge=j===3&&i!==1, open=j===2||!red&&j%2;
        const pad=(q-p)*(lodge?.09:.21);
        strip(p,p+pad,base);
        strip(p+pad,q-pad,paint,[0,3.02,open?dark:stone,open?15:13],
          [3.02,3.67,red?'#bcaa94':j===1?wine:'#71473d'],
          ...panes(floors,lodge?4.04:4.65,3.2,lodge?2.54:1.75,lodge?dark:glass));
        strip(q-pad,q,base);
        if(lodge)for(let f=0;f<floors;f++)cap(p,q,4+3.2*f,.54,.52);
      });
      cap(u,v,3.36,.27,red?.31:.89,red?base:wine);
    });
  }else if(ref==='3000736r'||ref==='3000584l'){
    const red=ref==='3000584l', start=red?L*.13:L-2.11, end=start+(red?4.62:2.11);
    if(red)strip(0,start,'#a85c4d',[0,.6,'#a05a4d']);
    strip(start,end,base,[0,red?2.94:3.52,red?'#543132':'#b98635']);
    bays(red?end:0,red?L:start,red?5:6,(u,v,i)=>{
      strip(u,u+1.63);
      strip(u+1.63,v,base,red?[2.87,3.39,dark,15]:[.86,2.27,glass,15]);
      if(!red)cap(u+1.43,v,2.29,.12,.32);
    });
  }else if(ref==='3001504r'){
    const a=L*.38;
    strip(0,a,base,[2.97,3.19,stone],[4,5.06,glass,15]);
    strip(a,a+2.35,base,[0,2.8,wine],[3.38,4.08,stone]);
    strip(a+2.35,L,base,[0,.76,stone],[3.03,3.64,'#aa5541',9]);
    cap(a-.44,a+2.79,2.79,.15,.41);
    cap(a+2.35,L,3.05,.27,.31,'#af5a43');
  }else{
    // Garden frontages, interrupted metal gates and recessed first-floor loggias.
    const terrace=ref==='1004136r', villa=ref==='2000377r';
    bays(0,L,terrace?4:1,(u,v,i)=>{
      const paint=terrace&&i%2===0?'#ead9d0':terrace?'#dbc1b0':base;
      const gate=villa?'#81614f':i%2?'#656365':'#706c68',rim='#998a7e';
      const span=v-u;
      // Iron double leaves and an inset wicket. The narrow lights over
      // the doors alternate opaque bars and shadowed glazing.
      const door=(a,c,wide)=>{
        const m=(a+c)*.5;
        if(wide){
          panel(a,m-.042,0,1.98,gate,4);
          panel(m-.042,m+.042,0,1.98,rim);
          panel(m+.042,c,0,1.98,gate,4);
        }else panel(a,c,0,1.98,gate,4);
      panel(a,c,1.98,2.06,stone);
        bays(a,c,wide?10:4,(p,q)=>{
          panel(p,p+.064,2.06,2.42,rim);
          panel(p+.064,q,2.06,2.42,'#565051',15);
        });
        panel(a,c,2.42,3.5,paint);
        if(villa)cap(a-.12,c+.12,2.43,.12,.27,rim);
      };
      const a=u+span*.18,c=a+Math.min(span*.16,1.18),d=u+span*.61,e=v-.44;
      for(const [p,q]of [[u,a],[c,d],[e,v]]){
        panel(p,q,0,2.38,'#dbcebd',10);
        panel(p,q,2.38,3.5,paint);
      }
      door(a,c,false);door(d,e,true);
      // A continuous coping supports the spilling greenery at the
      // top of the boundary wall, directly over the grille lintels.
      if(!villa)cap(u,v,2.39,.18,.49,terrace?'#e1d3bc':'#b3a28c');
      // The centre opening is a narrow stair light, not another balcony.
      const bay=(p,q,y,h,balcony)=>{
        panel(p,q,3.5,y,paint);
        panel(p,q,y,h,balcony?'#6c6862':'#918880',15);
        panel(p,q,h,H,paint);
        cap(p-.06,q+.06,y-.09,balcony?.45:.11,balcony?.46:.2,paint);
        cap(p-.04,q+.04,h,.12,.16,paint);
      };
      const left=u+span*.108,right=u+span*.323;
      const mid=u+span*.48,slit=mid+.45;
      const loggia=u+span*.64,edge=v-span*.124;
      for(const [p,q]of [[u,left],[right,mid],[slit,loggia],[edge,v]])
        panel(p,q,3.5,H,paint);
      bay(left,right,4.57,6.17,false);
      bay(mid,slit,4.38,6.37,false);
      bay(loggia,edge,4.22,6.46,true);
      cap(u,v,3.34,.16,.34,paint);
    });
  }
  return true;
}
