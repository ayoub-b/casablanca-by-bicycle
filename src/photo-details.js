import {loopShots} from './loop-photos.js';
import {openSight} from './ride-sights.js';

// The 30 side views in the district album. Camera position from the paired
// study, followed by its aim point just in front of the matching in-game wall.
// Keep the road archive's forward-facing ID distinct from each lateral shot.
const details=[
  ["3000982r","1ok",8015.15,-984.72,8014.02,-968.55,"La galerie aux deux écritures","Two scripts over an arcade","الرواق بلافتة بلغتين"],
  ["1003675r","cs",-5003.09,1998.41,-4994.29,2015.68,"Le triangle vert sous les vitrages","Green triangle below the windows","المثلث الأخضر تحت الزجاج"],
  ["1003388r","1c9",-5350.82,327.21,-5359.77,331.38,"Les lettres rouges de Tio Pepe","Tio Pepe’s red letters","الحروف الحمراء لمطعم تيو بيبي"],
  ["001759l","is",3807.7,2688.89,3794.32,2703.24,"La croix blanche de la pharmacie","The pharmacy’s white cross","الصليب الأبيض للصيدلية"],
  ["1004136r","rv",-4192.77,2371.84,-4186.66,2380.9,"Les portails en retrait des haies","Gates behind the hedges","البوابات خلف السياج النباتي"],
  ["2001199r","e3",-757.01,3579.94,-767.91,3575.31,"La villa aux grilles bleues","Villa with blue railings","الفيلا ذات القضبان الزرقاء"],
  ["2000377r","10m",-4399.34,6237.71,-4361.47,6262.3,"La villa au porche surélevé","Villa with a raised porch","الفيلا ذات المدخل المرتفع"],
  ["3000736r","yq",4078.41,-1155.72,4072.11,-1168.08,"Les petites baies du bâtiment bas","Low building with small windows","المبنى المنخفض بنوافذه الصغيرة"],
  ["3000584l","1ox",7796.47,-2712.92,7798.96,-2695.17,"Le portail dans le mur rouge","Gate in the red wall","البوابة في الجدار الأحمر"],
  ["3001504r","n6",7661.5,-1363.08,7658.64,-1370.93,"Le portail couleur rouille","Rust-coloured gate","البوابة بلون الصدأ"],
  ["3002455l","26l",5824.75,1022.93,5823.88,998.14,"Les loggias au-dessus des boutiques","Loggias over shops","الشرفات فوق المتاجر"],
  ["1003399l","1ay",-5393.06,443.37,-5382.22,457.24,"Les terrasses aux auvents sombres","Terraces with dark awnings","الشرفات ذات المظلات الداكنة"],
  ["3003650r","sr",8007.16,2801.96,8031.36,2782.36,"Les trois travées rouges","Three red bays","الأقسام الحمراء الثلاثة"],
  ["3003900r","1gh",3346.13,5187.97,3331.55,5167.14,"Les étages au-dessus des commerces","Floors above the shops","الطوابق فوق المتاجر"],
  ["3000660l","1p2",6213.68,-2253.53,6222.43,-2233.87,"La marquise sombre du hall","Dark canopy over the hall","مظلة المدخل الداكنة"],
  ["3000755r","ad",3495.52,-869.18,3493.46,-873.61,"Les grilles de l’atelier","Workshop grilles","قضبان الورشة"],
  ["3000886l","yf",4758.91,-493.59,4756.66,-511.95,"Le bandeau ocre à l’angle","Ochre band around the corner","الشريط الأصفر الترابي عند الزاوية"],
  ["3001230r","na",9980.94,-2851.57,9968.89,-2864.49,"Le bardage rayé derrière le mur","Striped panels behind the wall","الألواح المخطّطة خلف الجدار"],
  ["3000364l","xs",11915.31,-2177.11,11935.39,-2153.18,"Les fenêtres jumelles de l’école","Twin windows of the school","نوافذ المدرسة المزدوجة"],
  ["3000728l","1w9",4385.18,-1307.93,4394.82,-1288.16,"Les deux rangs de baies","Two rows of windows","صفّان من النوافذ"],
  ["3003320r","79",5016.23,5921.9,5002.64,5903.19,"Les boutiques en décroché","Staggered storefronts","واجهات المتاجر المتدرجة"],
  ["3000736l","yq",4078.41,-1155.72,4091.46,-1130.11,"La façade claire des ateliers","Pale workshop panels","واجهة الورشات الفاتحة"],
  ["3003120l","54",8673.5,3063.24,8690.59,3085.11,"L’immeuble couleur crème","Cream-coloured building","العمارة بلون القشدة"],
  ["3000747l","a8",3721.67,-977.95,3731.32,-958.17,"Le parapet dentelé de la maison","House with a toothed parapet","المنزل ذو الحافة المسنّنة"],
  ["2001051l","15f",-3136.72,2909.19,-3148.96,2892.95,"Le panneau brun entre les balcons","Brown panel between balconies","اللوح البني بين الشرفات"],
  ["000872r","up",908.97,3647.11,910.64,3670.99,"L’auvent rayé et la porte grise","Striped awning and grey door","المظلة المخططة والباب الرمادي"],
  ["2002036r","dk",-4051.88,6434.28,-4027.78,6439.84,"Les baies cintrées à l’angle","Arched windows at the corner","النوافذ المقوّسة عند الزاوية"],
  ["3001555l","1cp",7208.94,-981.33,7221.07,-971.15,"Les portes bleues des ateliers","Blue workshop doors","الأبواب الزرقاء للورشات"],
  ["3003044r","wi",8633.58,2352.43,8632.77,2340.85,"Les quatre niveaux sur les ateliers","Four storeys over the workshops","الطوابق الأربعة فوق الورشات"],
  ["3000458r","hu",10645.48,-3132.87,10654.28,-3150.14,"Les piliers du mur ocre","Pillars along the ochre wall","أعمدة الجدار الأصفر الترابي"],
];
const byCode=new Map(details.map(d=>[d[0],d]));
export function clue(code,lang){
  return byCode.get(code)?.[lang==='ar'?8:lang==='en'?7:6];
}

// The direction is relative to the actual rider, not to the centre line.
// A wall behind a corner is not a match. Only check at rest near a marker.
function focus(b){
  const p=this.wall,dx=p.x-b.x,dz=p.z-b.z;
  if((b.x-this.x)**2+(b.z-this.z)**2>144||dx*dx+dz*dz<16||
     dx*this.nx+dz*this.nz<.62*Math.hypot(dx,dz)||!openSight(this.city,b,p))return NaN;
  return Math.atan2(dx,-dz);
}

// Previewed only in the expanded, paused journal. Check each leg separately,
// so the arrival end of a circuit cannot swallow the outward leg.
export function detailsOnRide(path,index,city,offset=0,slug,refs=[]){
  if(!city?.solid)return [];
  const found=[];
  let base=0;
  for(const leg of path.legs||[path]){
    for(const [code,id,x,z,X,Z] of details){
      const road=index.get(id);
      if(!road)continue;
      const q=leg.project(x,z),s=q.s+base;
      if(q.d>26||s+12<offset||s>path.length-20)continue;
      const pt=leg.at(q.s),len=Math.hypot(X-x,Z-z);
      if(city.clearance(pt.x,pt.z,2)<1.2||city.roof(pt.x,pt.z)||city.railed(pt.x,pt.z,2)||
         city.inSea(pt.x,pt.z)||city.clearance(X,Z,1.3)>=1.25)continue;
      const shot={x:pt.x,z:pt.z,city,s,focus,wall:{x:X,z:Z},nx:(X-x)/len,nz:(Z-z)/len,
        detail:code,key:'side-'+code,prompt:0,fr:road.fr,ar:road.ar};
      const yaw=shot.yaw=shot.focus(pt),right=-pt.dz*Math.sin(yaw)-pt.dx*Math.cos(yaw);
      if(!Number.isFinite(yaw)||Math.abs(right)<.52)continue;
      shot.prompt=right<0?1:2;
      found.push(shot);
    }
    base+=leg.length;
  }
  found.sort((a,b)=>a.s-b.s);
  const picks=[];
  for(const p of found){
    if(!picks.some(q=>q.detail===p.detail||p.s-q.s<80))picks.push(p);
    if(picks.length===3)break;
  }
  return loopShots(slug,path,city,offset,refs,picks,focus);
}
