// Ricardo Bofill's Twin Center, seen from Boulevard Zerktouni. Five window
// bays on each street wall, continuous blind stone faces above the stairs.
import * as THREE from '../vendor/three.module.js';
import {builder} from './facade.js';
import {THRIFT} from './device.js';

const chalk='#eee7d9', joint='#aea697', nickel='#bad0d4', graphite='#253640';
const both=[-1,1];

// The mullions and shadows of a single room stay sharp even on the
// distant towers. A shared sheet also carries the cladding and signage.
function sheet(tex){
  const uv={};
  const scale=THRIFT ? .5 : 1;
  const map=tex(1024*scale,1792*scale,g=>{
    g.scale(scale,scale);
    function tile(id,x,y,w,h,draw){
      uv[id]=[(x+3)/1024,1-(y+h-3)/1792,(x+w-3)/1024,1-(y+3)/1792];
      g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();
      draw(w,h);g.restore();
    }
    const fill=(color,...rect)=>{g.fillStyle=color;g.fillRect(...rect)};
    function shade(x,y,colors){
      const grad=g.createLinearGradient(0,0,x,y);
      colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));
      return grad;
    }
    for(let i=0;i<4;i++){
      tile('window'+i,256*i,0,256,256,()=>{
        fill(shade(0,256,['#183349',['#344d66','#466279','#537893','#5986a9'][i],'#2a445b']),0,0,256,256);
        for(let x=14;x<244;x+=8)if(x<12+i*9||x>231-i*12)fill(x%16===6?'#ebddbd47':'#e7d0ac17',x,8,7,189);
        fill('#162739',0,188,256,64);
        fill(shade(0,256,['#a6bbc6','#678599']),0,195,256,53);
        for(const x of [3,216,248]){fill('#142435',x,0,8,256);fill('#a5b4b8',x+1,0,3,256)}
        for(const y of [6,55,192,246])fill('#b7c3ca',0,y,256,3);
      });
      tile('lobby'+i,256*i,640,256,384,()=>{
        fill(shade(0,384,['#091420','#513d30','#1f2631','#131822']),0,0,256,384);
        fill('#453938',28,100,200,190);
        if(i%2){
          for(let x=35;x<225;x+=11)fill(x%2?'#ba8a5e':'#65402e',x,104,4,166);
          fill('#201e22',46,207,164,45); fill('#daac78',40,203,176,5);
        }else{
          fill('#22313a',41,120,174,113);
          for(let x=52;x<220;x+=26)fill('#ad906d',x,124,3,104);
          fill('#191c1e',35,220,186,48);fill('#856850',30,214,196,7);
        }
        for(const x of [[55,201],[],[130],[]][i]){
          fill('#3b291c',x,0,3,102);
          fill('#ffd594',x-11,89,22,17);
          const glow=g.createRadialGradient(x,97,5,x,97,65);
          glow.addColorStop(0,'#ffb66196');glow.addColorStop(1,'#ffbb6500');
          fill(glow,x-65,31,130,130);
        }
        // The darker glazed doors sit under a wide canopy.
        fill(i%2?'#071925b3':'#10162270',0,0,256,382);
        for(let x=0;x<256;x+=32){
          const y=170+Math.sin(x*.042+i)*24;
          fill('#93bfca2a',x,y,30,246-y);
          for(let k=0;k<3;k++)fill('#10141e80',x+3,y+6+k*17,23,10);
        }
        for(const x of [0,122,245])fill('#131d24',x,0,10,384);
        for(const y of [0,63,274,372])fill('#111921',0,y,256,8);
      });
    }
    tile('fixings',0,256,512,128,()=>{
      fill('#ede6d9',0,0,512,128);
      for(let x=40;x<512;x+=86){
        // Oxide carried down from exposed cladding anchors.
        fill('#776c62',x,58,14,16);fill('#302e2d',x+2,58,11,11);
        const run=shade(0,128,['#ab825300','#ab825300','#8557306a','#85573000']);
        fill(run,x+3,72,5,55-(x%19));
      }
    });
    tile('triangle',512,256,256,128,()=>{
      g.beginPath();g.moveTo(60,12);g.lineTo(196,12);g.lineTo(128,115);g.closePath();
      g.fillStyle=shade(0,110,['#2d3740','#64717c']);g.fill();
      g.strokeStyle='#c9beab';g.lineWidth=7;g.stroke();
    });
    tile('spa',768,256,128,128,()=>{
      g.fillStyle='#8c1c24';g.textAlign='center';g.textBaseline='middle';
      g.font='bold 32px Georgia, serif';g.fillText('O’SPA',64,85,120);
      g.font='italic 53px Georgia, serif';g.fillText('ℴ',64,36);
    });
    tile('flag',896,256,128,128,()=>{
      fill('#b91328',0,0,128,128);
      g.strokeStyle='#00533a';g.lineWidth=5;g.beginPath();
      for(let j=0;j<=5;j++){
        const a=j*4*Math.PI/5;
        g.lineTo(64+20*Math.sin(a),64-29*Math.cos(a));
      }
      g.stroke();
    });
    tile('office',0,384,1024,128,()=>{
      fill('#76266d',0,0,1024,128);
      g.lineWidth=35;g.lineCap='round';g.strokeStyle='#fff9f3';g.beginPath();
      for(const x of [203,821]){g.moveTo(x,30);g.lineTo(x,96)}
      g.moveTo(307,96);g.lineTo(307,58);g.bezierCurveTo(307,9,425,9,425,58);g.lineTo(425,96);
      g.moveTo(513,31);g.lineTo(513,71);g.bezierCurveTo(513,113,614,113,614,71);
      g.bezierCurveTo(614,113,717,113,717,71);g.lineTo(717,31);g.moveTo(614,71);g.lineTo(614,31);g.stroke();
    });
    for(const [i,name] of ['KENZI  TOWER  HOTEL','T W I N   C E N T E R'].entries()){
      tile(i?'center':'kenzi',0,512+64*i,768,64,()=>{
        fill(i?'#33495b':'#141b25',0,0,768,64);
        g.fillStyle='#ffe1a3';g.textAlign='center';g.textBaseline='middle';
        g.font=i?'600 45px Arial':'bold 48px Georgia, serif';g.fillText(name,384,34,713);
      });
    }
    tile('poster',768,512,256,128,()=>{
      fill(shade(256,0,['#f9e3b4','#eb9456','#984b40']),0,0,256,128);
      for(let x=20;x<256;x+=49){
        g.fillStyle='#a53730';g.beginPath();g.arc(x,106,20,Math.PI,0);g.fill();
        fill('#a53730',x-20,106,40,27);
      }
      g.fillStyle='#452026';g.textAlign='center';g.font='italic 31px Georgia,serif';
      g.fillText('Casablanca',128,44);g.font='23px Alexandria,Arial';g.fillText('الدار البيضاء',128,75);
    });
    // Shop displays and entrance doors share the tower atlas. Separate
    // foreground plinths in the scene give the display cases parallax.
    for(const [i,name] of ['PARFUMS  •  عطور','HORLOGERIE  •  ساعات','KENZI','TWIN CENTER'].entries()){
      tile('brand'+i,256*i,1024,256,64,()=>{
        fill(['#35211e','#1a323b','#211f26','#1f3a5a'][i],0,0,256,64);
        g.fillStyle='#ffde9a';g.textAlign='center';g.textBaseline='middle';
        g.font=i===2?'bold 36px Georgia, serif':'24px Georgia, serif';
        g.fillText(name,128,33,226);
        for(const y of [6,56])fill('#c0975b',5,y,246,2);
      });
      tile('shop'+i,256*i,1088,256,448,()=>{
        const hue=['#a87345','#286370','#a2754c','#3499c0'][i];
        fill(shade(0,448,['#0f1217',hue,'#29211c']),0,0,256,448);
        fill('#1d1714bd',18,106,220,251);
        for(let x=28;x<236;x+=18)fill(i===3?'#388ea1':'#795438',x,107,3,242);
        fill('#151b20',28,143,200,190);
        if(i===0){
          for(let row=0;row<5;row++){
            const y=178+row*34;
            for(let col=0;col<11;col++){
              if((col*3+row*5)%11===2||row===3&&col<4)continue;
              const x=35+col*17,j=(col*5+row*13)%7;
              fill(['#eab16d','#cb6955','#c1b196','#b97f65'][j%4],x,y-12-j,10,12+j);
              fill('#ffeba5',x+2,y-17-j,6,5);fill('#ffedbf',x+1,y-9,8,6);
            }
            fill('#ffd7a3',30,y,196,3);
          }
        }else if(i===1){
          // An oversize chronograph behind the smaller watches.
          for(const [r,c] of [[85,'#d7c89b'],[79,'#30332e'],[76,'#193d42']]){
            g.fillStyle=c;g.beginPath();g.arc(128,236,r,0,Math.PI*2);g.fill();
          }
          g.save();g.translate(128,236);
          for(let k=0;k<60;k++){
            const major=k%5===0;
            fill('#ffecb6',major?-2:-1,-72,major?4:2,major?12:5);
            g.rotate(Math.PI/30);
          }
          g.rotate(-1.04);fill('#fff0c1',-3,-48,6,57);
          g.rotate(2.07);fill('#fff0c1',-2,-63,4,77);g.restore();
        }else{
          for(let k=0;k<5;k++){
            const x=33+k*40;
            fill(i===2?'#b68a58':'#8ca8b0',x,155,28,165);
            fill(i===2?'#644733':'#447a91',x+4,156,22,157);
          }
          fill('#201814',14,255,225,94);fill('#be8650',12,254,232,6);
          fill('#e0b079',14,336,225,3);
          for(const x of [64,178]){
            fill('#131519',x,230,31,24);fill('#d1b281',x+2,232,27,2);
          }
        }
        // Warm cones from the small spotlights, cooler silhouettes outside.
        for(const x of [48,128,208]){
          const glow=g.createRadialGradient(x,93,0,x,93,98);
          glow.addColorStop(0,'#fffae7');glow.addColorStop(.15,'#ffdd9bb7');glow.addColorStop(1,'#e69b4c00');
          fill(glow,x-98,-5,196,196);
          fill('#fff2cd',x-11,88,22,5);
        }
        fill(shade(0,448,['#172a44a8','#8ca8b616','#09162788']),0,0,256,448);
        for(let j=0;j<3;j++){
          g.fillStyle='#abc8d20d';g.beginPath();g.moveTo(-50+j*126,0);g.lineTo(13+j*126,0);
          g.lineTo(-108+j*126,448);g.lineTo(-171+j*126,448);g.fill();
        }
      });
    }
    // Centrepieces, distinct from the inventory visible either side.
    for(let i=0;i<4;i++)tile('inset'+i,i*256,1536,256,256,()=>{
      const gold='#efcd93';
      const hue=['#a45a39','#254943','#886643','#19426e'][i];
      fill(shade(256,210,[hue,'#271d1b',hue]),0,0,256,256);
      g.strokeStyle=gold;g.lineWidth=2;g.strokeRect(10,10,236,236);
      g.fillStyle=gold;g.textAlign='center';g.textBaseline='middle';
      if(i===0){
        g.font='italic 31px Georgia, serif';g.fillText('Fleur d’oranger',128,44);
        // Bottle stopper, neck, liquid and a surrounding orange blossom.
        for(let k=0;k<8;k++){
          const a=k*Math.PI/4;
          g.beginPath();g.ellipse(128+72*Math.cos(a),154+56*Math.sin(a),20,6,a+.43,0,Math.PI*2);g.stroke();
        }
        fill('#dcaf68',95,127,66,79);fill('#c68333',99,137,58,65);
        fill('#f5e1ba',107,151,42,30);fill('#a96d37',118,93,20,35);fill(gold,110,86,36,19);
      }else if(i===1){
        g.font='bold 54px Georgia, serif';g.fillText('12',128,96);
        g.font='italic 21px Georgia, serif';g.fillText('Automatique',128,166);
        for(let j=0;j<21;j++)fill(gold,28+j*10,142,3,j%5?7:13);
      }else if(i===2){
        g.font='bold 93px Georgia, serif';g.fillText('K',128,96);
        g.font='22px Georgia, serif';g.fillText('KENZI  TOWER',128,172);
        g.font='16px Georgia, serif';g.fillText('H  O  T  E  L',128,200);
      }else{
        g.font='bold 39px Georgia, serif';g.fillText('Galerie',128,153);
        g.font='bold 37px Arial';g.fillText('المحلات',128,87);
        fill(gold,35,118,186,3);fill(gold,76,192,103,4);
        g.beginPath();g.moveTo(163,178);g.lineTo(181,194);g.lineTo(163,209);g.stroke();
      }
    });
  });
  return {map,uv};
}

export function buildMaarif({root,city,mesh,tex,painted}){
  if(!city.maintowers)return;
  const {west,east}=city.maintowers, {map,uv}=sheet(tex);
  const faces={
    stone:painted,
    flags:new THREE.MeshStandardMaterial({map,side:THREE.DoubleSide}),
    wall:new THREE.MeshStandardMaterial({map,roughness:.8,alphaTest:.5}),
    glass:new THREE.MeshStandardMaterial({map,roughness:.18,metalness:.28}),
    room:new THREE.MeshStandardMaterial({map,roughness:.23,metalness:.19,emissive:'#ffbc71',emissiveMap:map}),
    light:new THREE.MeshStandardMaterial({map,emissive:'#fff1df',emissiveMap:map})
  };
  const model=builder(root,mesh,faces,uv);
  function wall(a,b){
    const {at,len,box,panel,add,pave}=model.face(...a,...b);
    const block=(x,y,z,w,h,d,color=chalk)=>box(x,y,z,w,h,d,color);
    const pane=(id,x,y,z,w,h,key='wall')=>panel(id,x,y,z,w,h,key);
    return {at,len,block,pane,add,pave};
  }

  for(const tower of [west,east]){
    const hotel=tower===east, r=tower.rings[0], corners=[];
    for(let i=0;i<8;i+=2)corners.push([r[i],r[i+1]]);
    const [se,sw,nw,ne]=hotel?[...corners.slice(1),corners[0]]:[corners[3],...corners.slice(0,3)];
    // East and west footprints have different vertex origins.
    const front=wall(ne,nw),back=wall(sw,se);
    const outer=hotel?wall(se,ne):wall(nw,sw),inward=hotel?wall(nw,sw):wall(se,ne);
    const depth=outer.len;
    front.block(front.len/2,57.39,-depth/2,front.len-.22,115.22,depth-.22,chalk);
    for(const f of [front,outer,back,inward]){
      const {len,block,pane}=f, mid=len/2,pitch=len*.122,pier=(len-pitch*5)*.5;
      if(f===inward){
        block(mid,57.4,-.17,len,115.2,.46,'#b3a493');
        // Individually cut limestone panels over a recessed joint bed.
        // Match expansion joints to the 3.86 m pitch of the anchor rows.
        const panel=new THREE.PlaneGeometry(1,1);
        const cols=12,pw=len/cols,ph=3.86/2;
        for(let row=0; row<60; row++){
          const bottom=row*ph-.05,height=Math.min(ph,115-bottom);
          for(let col=0;col<cols;col++){
            const worn=row===0||row<5&&(col*11+row*7+(hotel?3:1))%5===0;
            const tone=(row*17+col*11+row*col*13+(hotel?3:0))%7;
            const shade=worn?['#d8caba','#dfd1c3','#e0d4c7'][tone%3]:
              ['#eee7d9','#eee7d9','#ece5d7','#efe9dd','#e8e1d3','#eee7d9','#f3ecdc'][tone];
            f.add(panel,(col+.5)*pw,bottom+height/2,.095,shade,[pw-.029,height-.024,1]);
          }
        }
        for(let j=0;j<26;j++)for(const s of both){
          pane('fixings',mid+s*(mid-pier/2),11.54+j*3.86,.132,pier,.94);
        }
        if(hotel)pane('spa',2.55,9.3,.16,4.24,4.15);
      }else{
        // Five openings between solid stone shoulders. Full-height fins
        // frame the centre triplet, then split at the two upper groups.
        for(const s of both){
          block(mid+s*(mid-pier/2),57.4,.08,pier,115.2,.52);
          block(mid+s*1.5*pitch,60,.13,.69,101,.74);
          for(let j=0;j<26;j++)pane('fixings',mid+s*(mid-pier/2),11.54+j*3.86,.365,pier,.94);
        }
        for(let j=0;j<26;j++){
          const y=9.6+(j+.5)*3.86;
          const frame=j===0||j===6||j===13||j>=20;
          for(let k=0;k<5;k++){
            const x=mid+(k-2)*pitch;
            const variation=(j*23+k*17+j*k*11+Math.round(len*8)+(hotel?2:5))%59;
            pane('window'+Math.min(3,Math.floor(j/9)+(variation<15?1:0)),x,y,.04,pitch,3.86,variation<(hotel?17:10)?'room':'glass');
          }
          if(frame){
            for(const s of both)block(mid+s*pitch*.5,y,.13,.54,3.86,.66);
            block(mid,y-1.63,.18,5*pitch,.64,.7);
            block(mid,y+1.65,.17,5*pitch,.57,.67);
          }else block(mid,y-1.89,.12,5*pitch,.13,.22,nickel);
        }
        block(mid,110.95,.08,pitch*5,2,.61);
        block(mid,9.34,.08,pitch*5,.76,.76);
      }
      if(hotel){
        for(let i=0;i<7;i++)pane('triangle',len*(i+.5)/7,112.69,.42,3.85,2.38);
      }else{
        if(f===front||f===outer){
          block(mid,113.03,.15,len+.19,3.88,.8,'#602451');
          pane('office',mid,113.03,.574,len+.19,3.79,'light');
        }
      }
      block(mid,115.07,.04,len+.12,.14,.95,joint);
      if(f!==inward){
        const width=len-(hotel?1.5:2.1);
        for(let i=0;i<6;i++){
          const x=mid+width*((i+.5)/6-.5);
          pane('lobby'+((i+1)%4),x,4.42,.51,width/6-.1,8.85,'room');
          block(x-width/12,4.3,.49,.18,9.16,.54,nickel);
        }
        block(mid,4.32,.56,width,.18,.28,nickel);
        if(f===front)entrance(f,hotel);
      }
    }
    // Broadcast masts and plant on the office tower crown.
    if(!hotel){
      front.block(13,116.23,-12,14,2.5,9,joint);
      for(let i=0;i<5;i++){
        const h=[5,7,4,6,9][i],x=8+i*2.7;
        front.block(x,115+h*.5,-3.6,.18,h,.18,graphite);
        front.block(x,113.8+h,-3.6,.53,2.22,.38,nickel);
        front.block(x,115.22+h,-3.6,.23,.44,.24,'#c64936');
      }
    }
  }

  function entrance(f,hotel){
    const {len,at,block,pane,add}=f;
    const mid=len/2, c=hotel?'#1e2130':graphite;
    block(mid,8.37,2.23,len-.18,.58,4.35,c);
    block(mid,8.72,2.29,len-.07,.12,4.39,joint);
    for(const s of both)for(const d of [4,10]){
      const x=mid+s*d;
      block(x,4,3.9,.45,8,.48,hotel&&d===10?'#a12022':nickel);
      const [a,,b]=at(x,0,3.9);city.addSolid(a,b,a+.01,b,.34);
    }
    if(hotel){
      // Angled staves follow the rise of the cloth attachment points.
      const staff=new THREE.CylinderGeometry(.047,.064,3.8,6).rotateX(.56);
      for(let j=-2;j<=2;j++){
        const x=mid+j*4.55-.9;
        add(staff,x,10.22,4.51,graphite);
        pane('flag',x+.94,11.02,5.02,1.88,1.25,'flags');
      }
    }
    block(mid,7.99,4.29,hotel?15.12:13.12,1.06,.36,c);
    pane(hotel?'kenzi':'center',mid,7.99,4.49,hotel?15:13,.97,'light');
    for(let k=-2;k<=2;k++){
      const x=mid+k*1.25;
      block(x,1.97,.91,.08,4,.1,nickel);
      if(k)block(x-.43*Math.sign(k),1.46,1.03,.05,1.32,.08,'#cea570');
    }
    block(mid,4.13,.84,5.29,.34,.34,c);
    block(mid,.09,2.67,5.12,.06,4.78,hotel?'#832534':'#435467');
    promenade(f,hotel,city);
  }

  // A continuous pedestrian apron stops short of the Zerktouni carriageway.
  const plaza=wall([-1104,919.7],[-1105,919.7]);
  plaza.pave(0,77,-3.3,11.3,'tower');
  stairs(wall);
  // Extend the game's own street palm batch instead of duplicating frond
  // meshes. The decorative garden batch does not add trunk collisions.
  const palms=[-1178,916,-1160,914,-1128,910,-1107,912,-1148,917,-1139,917];
  city.garden[1]=Float32Array.of(...city.garden[1],...palms);
  for(let i=0;i<palms.length;i+=2)city.addSolid(palms[i],palms[i+1],palms[i]+.01,palms[i+1],.32);
  model.finish();
  return n=>{
    faces.room.emissiveIntensity=.08+n*2.21;
    faces.light.emissiveIntensity=.21+n*1.41;
  };
}

function stairs(wall){
  const {block,pane,add}=wall([-1143.8,919.7],[-1144.8,919.7]);
  // The wings converge towards a common upper landing. There is a
  // second, smaller glazed entrance in the space between the flights.
  const run=18, rise=10.8, steps=72;
  const rail=new THREE.CylinderGeometry(.055,.055,Math.hypot(run,rise),6).rotateX(-Math.atan2(run,rise));
  for(const s of both){
    for(let i=0;i<steps;i++){
      const d=(i+.5)*run/steps,h=(i+1)*rise/steps;
      const w=11.6-d*.12-3.4;
      block(s*(3.4+w/2),h/2,-d,w,h,.256,'#d0beaa');
      block(s*(3.4+w/2),h-.042,-d+.128,w,.066,.029,'#8e7967');
    }
    for(const dist of [3.51,7.23]){
      for(let i=0;i<=12;i++)block(s*dist,rise*i/12+.55,-run*i/12,.086,1.1,.086,graphite);
      for(const y of [.48,1.02])add(rail,s*dist,y+rise/2,-run/2,nickel);
    }
  }
  // Two glass-balustraded terraces step up between the flights. Their
  // bases meet the inside edges of the steps, hiding the lower structure.
  for(const [z,h] of [[0,4.65],[-7.75,7.89],[-13.15,10.8]]){
    const d=z===0?7.75:z===-7.75?5.4:4.85;
    block(0,h/2,z-d/2,6.8,h,d,'#706c67');
    block(0,h,z,6.87,.36,.4,chalk);
    pane('window2',0,h+.66,z+.04,6.69,.99,'glass');
    for(let j=-2;j<=2;j++)block(j*1.67,h+.65,z+.08,.087,1.14,.11,nickel);
    block(0,h+1.22,z+.08,6.89,.09,.16,graphite);
    if(z===0)continue;
    pane('lobby1',0,h-1.6,z+.02,6.64,2.78,'glass');
  }
  for(let i=-2;i<2;i++){
    const x=(i+.5)*1.59;
    pane(Math.abs(x)>2?'lobby2':'shop3',x,2,.06,1.56,4,'room');
    block(x,1.35,.11,1.56,.078,.05,nickel);
    if(Math.abs(x)>2)pane('inset3',x,1.96,.14,1.04,1.08,'light');
    else block(x*.27,1.42,.23,.079,1.24,.15,nickel);
  }
  for(let i=-2;i<=2;i++)block(i*1.59,2,.12,.092,4,.17,nickel);
  block(0,3.26,.15,6.54,.18,.22,graphite);
  block(0,.106,.64,3.14,.062,1.21,'#283b4b');
  block(0,4.47,.07,6.91,.73,.77,graphite);
  pane('center',0,4.47,.48,6.77,.68,'light');
  block(0,6.6,-4,4.73,2.38,.29,graphite);
  pane('poster',0,6.6,-3.83,4.54,2.19,'light');
  block(0,5.4,-22.55,18.86,10.8,9.1);
  block(0,14.4,-25.5,21.1,7.2,5.6);
  for(let i=0;i<3;i++)pane('window2',0,12+i*2.4,-22.65,4.9,2.4,'glass');
  const hedge=new THREE.IcosahedronGeometry(1,0);
  for(const s of both){
    block(s*5.93,11.38,-19.09,4.81,1.16,1.14,joint);
    for(let i=0;i<9;i++){
      add(hedge,s*(3.81+.52*i),12.07,-19.07,i%2?'#587133':'#40582f',[.54,.59+.14*Math.sin(i),.55]);
    }
  }
}

// Both porticoes face north. The office tower has two independent shops,
// the Kenzi side a brass lobby, a bell desk and a luggage trolley.
function promenade({at,block,pane,add,len},hotel,city){
  const mid=len/2,bronze='#bc9251',bronzed='#62442e',trim=hotel?bronze:nickel;
  const post=new THREE.CylinderGeometry(.035,.035,1,7);
  const lamp=new THREE.CylinderGeometry(.17,.13,.06,9);
  const bowl=new THREE.CylinderGeometry(.46,.29,.88,10);
  const contact=new THREE.CylinderGeometry(.54,.57,.022,14);
  const foliage=new THREE.IcosahedronGeometry(1,0);
  const solid=(x,z,r)=>{
    const [a,,b]=at(x,0,z);city.addSolid(a,b,a+.01,b,r);
  };
  // Freshly honed skirting and a darker entrance threshold.
  block(mid,.15,.82,len-.5,.2,.77,graphite);
  block(mid,4.38,.88,len-.38,.28,.59,trim);
  for(let i=-5;i<=5;i++){
    const x=mid+2.32*i;
    block(x,6.27,.78,.084,3.54,.21,trim);
    add(lamp,x,8.055,3.16,'#ffe7b0');
    block(x,8.065,2.42,.09,.16,3.73,'#312b28');
  }
  for(const s of both){
    for(const d of [4,10]){
      const x=mid+d*s;
      block(x,.32,3.9,.61,.53,.62,graphite);
      for(const y of [.64,7.63])block(x,y,3.9,.52,.11,.56,trim);
      block(x,4,4.15,.095,6.71,.045,hotel?bronze:'#496478');
    }
    const x=mid+7.86*s,brand=hotel?2:s<0?0:1;
    const base=hotel?'#201c1b':s<0?'#472522':'#132d38';
    block(x,2.21,.66,7.48,4.21,.17,base);
    for(let i=-1;i<=1;i++){
      const u=x+i*2.39;
      const backdrop=brand===1&&i!==0?'lobby0':'shop'+brand;
      pane(backdrop,u,2.02,.76,2.36,3.64,'room');
      if((!i&&brand===0)||(brand===1&&i!==0)||(hotel&&!i&&s>0)){
        block(u,2.31,.815,1.77,1.75,.084,bronze);
        pane('inset'+brand,u,2.31,.872,1.73,1.71,'light');
      }
      block(u-1.19,2,.81,.072,3.8,.15,trim);
    }
    block(x+3.59,2,.81,.072,3.8,.15,trim);
    block(x,4.06,.92,7.5,.87,.45,base);
    if(!hotel||s<0)pane('brand'+brand,x,4.06,1.16,4.66,.78,'light');
    for(const y of [.36,3.55])block(x,y,1,7.23,.085,.29,bronze);
    block(x,.22,1,7.32,.37,.67,base);
    if(!hotel)display(x,brand,base);
    const [x0,,z0]=at(x-3.68,0,1.12),[x1,,z1]=at(x+3.68,0,1.12);
    city.addSolid(x0,z0,x1,z1,.32);
    const plant=mid+3.27*s;
    add(contact,plant,.091,2.11,'#746a5d');
    add(bowl,plant,.52,2.11,hotel?'#ab7048':'#6b6c66');
    block(plant,.11,2.11,.81,.1,.81,graphite);
    for(let i=-2;i<=2;i++)
      add(foliage,plant+i*.135,1.43-Math.abs(i)*.08,2.11+.18*Math.sin(i*2),
        ['#355d4a','#48723a','#658044'][Math.abs(i)],[.21,.75-.12*Math.abs(i),.25]);
    for(let i=0;i<10;i++){
      const a=i*2.4,length=.63+.28*Math.sin(i*1.7);
      const leaf=new THREE.OctahedronGeometry(1,0).scale(.095,length*.5,.052)
        .rotateZ(.55+.35*Math.cos(a*2.3)).rotateY(a);
      add(leaf,plant-.23*Math.cos(a),1.26,2.11+.23*Math.sin(a),i%2?'#639154':'#597028');
    }
    solid(plant,2.11,.43);
  }
  const [ax,,az]=at(mid-3.68,0,.92),[bx,,bz]=at(mid+3.68,0,.92);
  city.addSolid(ax,az,bx,bz,.12);
  // Slim safety strips across the glass swing doors.
  for(let i=-2;i<=2;i++){
    const x=mid+i*1.25;
    if(i<2){
      const central=i===-1||i===0;
      pane(central?'shop'+(hotel?2:3):i===1?'lobby0':'lobby3',x+.625,2,.86,1.19,3.8,'room');
      if(i===-2&&hotel)pane('inset2',x+.625,1.76,.94,.52,.52,'light');
      for(const y of [1.13,1.21])block(x+.625,y,.92,1.18,.042,.03,'#e3ceab');
    }
    block(x,.19,.95,.1,.15,.3,trim);
  }
  if(hotel){
    const x=mid+5.73,z=2.13;
    const loop=new THREE.TorusGeometry(.61,.034,5,16,Math.PI);
    add(loop,x,1.73,z,bronze);
    block(x,.41,z,1.44,.14,.81,'#7c2933');
    block(x,.31,z,1.46,.12,.84,bronze);
    for(const s of both){
      add(post,x+s*.61,1.08,z,bronze,[1,1.42,1]);
      for(const t of both)add(foliage,x+s*.53,.2,z+t*.28,graphite,[.132,.132,.095]);
      block(x+s*.29,.73,z,.54,.51,.51,s<0?'#885637':'#282e3a');
      block(x+s*.29,1,z,.17,.075,.092,bronze);
    }
    block(x,.092,z,1.51,.024,.84,'#756859');
    block(x-.24,1.16,z,.71,.29,.47,'#86452b');
    for(const s of both)block(x-.24+s*.19,1.16,z,.039,.30,.48,bronze);
    block(x-.24,1.34,z,.22,.07,.07,bronzed);
    solid(x,z,.71);
  }
  function display(x,brand,base){
    const dial=new THREE.CylinderGeometry(.098,.093,.065,9).rotateX(Math.PI/2);
    const vial=new THREE.CylinderGeometry(.054,.092,.225,9);
    const cap=new THREE.CylinderGeometry(.039,.039,.072,8);
    for(const offset of [-2.4,0,2.4]){
      const center=x+offset;
      block(center,.125,1.08,2.02,.089,.73,'#251d1a');
      block(center,.57,1.08,1.96,.79,.64,base);
      block(center,.99,1.08,2.02,.09,.67,'#d7c9a9');
      block(center,.82,1.41,1.91,.039,.04,bronze);
      const count=offset<0?2:1;
      for(let j=-count;j<=count;j++){
        const u=center+j*(count===2 ? .36 : .52),h=(offset ? .53 : .28)-Math.abs(j)*.09;
        const tint=['#931f27','#e2b962','#593e38','#bb7162','#d09643'][j+2];
        block(u,1.03+h*.5,1.08,.29,h,.31,brand?'#223235':'#9a6950');
        if(brand){
          block(u,1.05+h,1.13,.09,.34,.15,bronzed);
          add(dial,u,1.07+h,1.21,bronze);
          add(dial,u,1.07+h,1.238,j%2?'#214051':'#fcedbb',[.8,.8,.41]);
          block(u,1.093+h,1.256,.012,.073,.015,bronze);
        }else{
          if(offset>0)add(dial,u,1.14+h,1.08,tint,[1,1,1.82]);
          else if(j%2||!offset)add(vial,u,1.14+h,1.08,tint);
          else block(u,1.14+h,1.08,.132,.22,.12,tint);
          add(cap,u,1.28+h,1.08,j%2?'#f9d074':bronze);
          block(u,1.14+h,1.155,.109,.075,.012,'#f7e4ba');
        }
      }
    }
  }
}
