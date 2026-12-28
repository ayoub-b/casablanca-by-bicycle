// Merchandise in the shade of the restored loggia. Covers, enamel blades,
// menu boards and canvas valances share one draw call and one small atlas.
import * as THREE from '../vendor/three.module.js';

const dark='#36241f',brass='#ba8c4c',ivory='#ffedbd';
const shops=[
  [2,'مكتبة','LIBRAIRIE','#1a4942'],
  [6,'مقهى','CAFÉ','#84342c'],
  [14,'مطعم','BRASSERIE','#173745']
];
const spines=['#96582c','#193848','#80463e','#b9ac85','#719388','#ad842d','#593332'];
export function shopSigns(tex,regions){
  const map=tex(1024,512,g=>{
    function tile(name,x,y,w,h,coat,paint){
      g.save();g.translate(x,y);
      regions[name]=[(x+2)/1024,1-(y+h-2)/512,(x+w-2)/1024,1-(y+2)/512];
      g.beginPath();g.rect(0,0,w,h);g.clip();
      g.fillStyle=coat;g.fillRect(0,0,w,h);
      g.strokeStyle=brass;g.lineWidth=4;g.strokeRect(8,8,w-16,h-16);
      g.textAlign='center';g.textBaseline='middle';
      paint();g.restore();
    }
    const label=(title,x,y,size,w,font='Georgia')=>{
      g.font='bold '+size+'px '+font;g.fillStyle=ivory;g.fillText(title,x,y,w);
    };
    for(const [j,[,ar,fr,tint]] of shops.entries()){
      tile('blade'+j,j*256,0,256,184,tint,()=>{
        g.lineWidth=1.5;g.strokeRect(15,15,226,154);
        label(ar,128,63,59,208,'Alexandria,Arial');
        label('✦',128,104,17,45);label(fr,128,137,31,208);
      });
      tile('awning'+j,j*256,184,256,72,tint,()=>{
        label(fr,128,39,30,225);
      });
    }
    tile('menu',768,0,256,384,'#222f28',()=>{
      label('La carte',128,47,37,206);
      g.fillStyle=ivory;g.fillRect(40,78,176,2);
      for(const [i,t] of ['Café noir    12','Nous-nous  14','Thé menthe  15','Jus frais     18','Msemen     10'].entries())
        label(t,128,112+43*i,25,196);
      label('✦',128,337,29,79);
    });
    for(const [j,title] of ['CASA','الأيام','MAROC','Atlas','المغرب','ANFA'].entries()){
      tile('book'+j,j*128,256,128,192,spines[j],()=>{
        label(title,64,43,33,108,'Arial');
        g.fillStyle='#edb860';g.beginPath();g.arc(71,108,32,0,Math.PI*2);g.fill();
        g.fillStyle=spines[(j+1)%6];g.fillRect(12,126,104,32);
        for(let i=0;i<5;i++)g.fillRect(15+19*i,119-(i+3*j)%5*6,16,36);
        label('✦',64,168,18,42);
      });
    }
  });
  return new THREE.MeshStandardMaterial({map,emissiveMap:map,emissive:'#ffdf9f',roughness:.65});
}

export function displays(structure,front,city){
  const {box,column,panel,at,len,add}=front;
  const pitch=len/19;
  front.pave(0,len,.01,5.83,'lincoln');
  const obstacle=(l,r,z,depth)=>{
    const [x,,a]=at(l,0,z),[y,,b]=at(r,0,z);
    city.addSolid(x,a,y,b,depth);
  };
  const pot=new THREE.CylinderGeometry(.235,.155,.39,10);
  const blade=new THREE.SphereGeometry(1,6,4);
  function plant(x,z){
    add(pot,x,.29,z,'#ae5939');
    column(x,.49,z,.248,.082,'#d5845b');
    for(let i=0;i<9;i++){
      const a=i*2.4,r=i*.026;
      const leaf=blade.clone().scale(.064,.39-r*.5,.04).rotateZ(-r*4).rotateY(-a);
      add(leaf,x+r*Math.cos(a),.75-r*.42,z+r*Math.sin(a),['#4d602f','#7d8c4c','#2c452d'][i%3]);
    }
    obstacle(x,x+.02,z,.24);
  }
  for(const [j,[bay,,,tint]] of shops.entries()){
    const x=(bay+.5)*pitch;
    // A perpendicular blade with lettering on both sides.
    const u=x-pitch*.5;
    box(u,4.52,3.38,.074,.09,1.56,dark);
    box(u,3.92,3.48,.093,.86,1.19,tint);
    for(const s of [-1,1]){
      box(u,4.42,3.48+s*.39,.037,.24,.044,brass);
      const [a,,b]=at(u+.049*s,0,3.48+s*.59);
      const [c,,d]=at(u+.049*s,0,3.48-s*.59);
      structure.face(a,b,c,d).panel('blade'+j,.59,3.92,0,1.18,.85,'print');
    }
    // Awnings start behind the colonnade, leaving its capitals exposed.
    const span=pitch-.77;
    for(let i=0;i<13;i++){
      const w=span/13;
      const fold=new THREE.BoxGeometry(w+.002,.065,1.74).rotateX(.26);
      add(fold,x-span/2+(i+.5)*w,3.97,1.14,i%2?tint:ivory);
    }
    box(x,3.55,1.99,span,.4,.072,tint);
    panel('awning'+j,x,3.55,2.035,1.56,.39,'print');
    for(let i=0;i<11;i++)box(x+(i-5)*span/11,3.34,1.99,span/11-.015,.048,.077,brass);
    if(!j){
      // Three stepped shelves. Paperback covers sit proud of the wooden
      // lip, with stacks and spines in the bay next door.
      box(x-.79,.68,.61,1.97,1.24,.65,dark);
      for(let k=0;k<3;k++){
        const y=.53+.43*k,z=1.12-.13*k;
        box(x-.79,y,z-.32,2.01,.07,.69,brass);
        for(let l=0;l<7;l++){
          const a=x-1.6+l*.267,h=.29+.034*((l+k*2)%3);
          box(a,y+.035+h*.5,z-.065,.229,h,.13,spines[(l+3*k)%7]);
          panel('book'+((l*5+k*3)%6),a,y+.035+h*.5,z+.008,.228,h,'print');
        }
      }
      obstacle(x-1.56,x-.02,.71,.44);
      const v=x-pitch;
      for(let k=0;k<4;k++){
        const y=.49+.396*k;
        box(v,y,.41,2.78,.057,.59,brass);
        for(let l=0;l<25;l++){
          const h=.216+.03*((k*11+l*7)%4);
          box(v+(l-12)*.106,y+.029+h/2,.5,.097,h,.29,spines[(l*3+k*2+l%3)%7]);
        }
      }
      obstacle(v-1.23,v+1.23,.42,.29);
    }else{
      const a=x+1.28;
      for(const s of [-1,1])box(a+s*.427,.806,.88,.059,1.46,.096,brass);
      box(a,.94,.88,.85,1.21,.079,dark);
      panel('menu',a,.94,.928,.81,1.2,'print');
      obstacle(a-.27,a+.27,.88,.21);
      // A brass counter with three saucers and tea glasses.
      box(x-.94,1.04,.58,1.96,.14,.81,brass);
      box(x-.94,.54,.42,1.83,.98,.53,dark);
      for(const [i,t] of [-1.62,-1.24,-.58].entries()){
        const z=[.75,.65,.82][i];
        column(x+t,1.12,z,.159,.022,ivory);
        column(x+t,1.21,z,.077,.16,['#bb7223','#753d16','#c4842c'][i]);
        column(x+t,1.29,z,.078,.014,ivory);
        if(i!==1){
          for(const d of [-1,1])add(blade.clone().rotateZ(d*.39),x+t+d*.034,1.32,z,'#658948',[.037,.091,.059]);
        }
      }
      obstacle(x-1.68,x-.18,.58,.35);
    }
    plant(u-.6,2.31);
  }
  for(const s of [-1,1])plant(len/2+s*2.73,2.37);
}
