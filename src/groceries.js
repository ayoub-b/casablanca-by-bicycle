import * as THREE from '../vendor/three.module.js';
import { Shape } from './kit.js';

// All produce shares one draw. Bake small-scale occlusion between
// neighbouring oranges, below the crate rim and in the bunch of mint.
export function groceries(phone) {
  const load=new Shape();
  const oranges=[
    [-.12,.03,-.19],[-.045,.03,-.2],[-.12,.03,-.27],[-.04,.03,-.275],
    [-.115,.03,-.345],[-.08,.088,-.235],[-.04,.035,-.35],[-.095,.086,-.31],[-.02,.08,-.31]
  ];
  const tint=(i,r,g,b)=>{
    load.c[i]*=r;load.c[i+1]*=g;load.c[i+2]*=b;
  };
  const fruit=new THREE.SphereGeometry(.0385,phone?14:22,phone?9:15);
  for(const [j,o] of oranges.entries()){
    const start=load.p.length;
    const pattern=j*2.39996,scale=.99+.044*Math.sin(pattern);
    const color=['#f18821','#ec7e16','#ffa232','#df6f11'][j%4];
    load.add(fruit,{at:o,scale:[scale,.93,1],color});
    const cx=o[0]+.012*Math.cos(pattern),cz=o[2]+.012*Math.sin(pattern);
    for(let i=start;i<load.p.length;i+=3) {
      const x=load.p[i],y=load.p[i+1],z=load.p[i+2];
      const pit=Math.max(0,1-((x-cx)**2+(z-cz)**2)*5400);
      if(y>o[1])load.p[i+1]-=.003*pit;
      let ao=.54+.46*Math.min(1,Math.max(0,(y-.041)/.069));
      for(const q of oranges)if(q!==o){
        const dist=(q[0]-x)**2+(q[1]-y)**2+(q[2]-z)**2;
        ao*=.52+.48*Math.min(1,Math.max(0,(dist-.0014)*450));
      }
      const mottle=.96+.06*Math.sin(355*x+296*y)*Math.cos(406*z);
      tint(i,ao*mottle*(1-.38*pit),ao*mottle*(1-.28*pit),ao);
    }
    load.cyl(.002,.003,.006,5,{at:[cx,o[1]+.034,cz],color:'#5b562a'});
    load.add(new THREE.CircleGeometry(.007,5),{
      at:[cx,o[1]+.033,cz],rot:[-1.57,0,pattern],color:'#53682d'});
  }
  // Opposite pairs on a stem, folded at a pale midrib. Vary their
  // tilt, tip and length so that the skyline of the mint stays loose.
  const leaf=new THREE.BufferGeometry();
  leaf.setAttribute('position',new THREE.Float32BufferAttribute([
    0,0,0, -.009,.011,-.004, .009,.011,-.004, 0,.016,.001,
    -.007,.023,-.003, .007,.023,-.003, 0,.033,-.006
  ],3));
  leaf.setIndex([0,2,3,0,3,1,1,3,4,3,2,5,4,3,6,3,5,6]);
  leaf.computeVertexNormals();
  for(let i=0;i<16;i++){
    const a=i*2.39996, r=Math.sqrt(i/16), dx=Math.cos(a),dz=Math.sin(a);
    const top=.213-.052*r+.016*Math.sin(i*12);
    const point=t=>[.09+dx*(.019+.041*t)*r,.06+(top-.06)*t,-.238+dz*(.019+.055*t)*r];
    load.tube([point(0),point(1)],.0018,{color:'#658442'},1,4);
    for(let j=0;j<5;j++)for(let side=0;side<2;side++){
      const origin=point(.45+.131*j);
      const yaw=a+.54*j+side*Math.PI;
      const start=load.p.length;
      const green=['#51932a','#468232','#609c34','#79ac43','#448032'][(i+j*3+side)%5];
      // The order of the rotations gives each pair a shared axis.
      load.add(leaf,{at:origin,rot:[0,yaw,.73+.56*Math.sin(4*a+j)+.48*r],
        scale:.78+.24*Math.cos(5*yaw+j),color:green});
      for(let k=start;k<load.p.length;k+=3) {
        const ridge=leaf.index.array[(k-start)/3]===3;
        const light=(.47+.135*j)*(ridge?1.38:.88);
        tint(k,light,light,light);
      }
    }
  }
  load.box(.1,.014,.19,{at:[.1,.07,-.335],rot:[.5,0,.1],color:'#ece8dc'});
  // Small galvanized fasteners in the top, middle and lower slats.
  for(const s of [-1,1])for(let i=0;i<3;i++)
    load.cyl(.003,.003,.0015,6,{at:[.162*s,-.02+i*.06,-.1403],rot:[Math.PI/2,0,0],color:'#605445'});
  return load.build();
}
