// Only during the wall pass of a loaded district. The camera target is
// the visible part of the street frontage, not the footprint centroid.
const sights={
  '1003675r':[-5003.09,1998.41,"Boulevard Abdelhadi Boutaleb","شارع عبد الهادي بوطالب"],
  '2001199r':[-757.01,3579.94,"Boulevard Abdellah Cherkaoui","شارع عبد الله الشرقاوي"],
  '1004136r':[-4192.77,2371.84,"Boulevard Ibnou Sina","شارع ابن سينا"],
  '2000377r':[-4399.34,6237.71,"Boulevard Omar Khayam","شارع عمر الخيام"],
  '3000982r':[8015.15,-984.72,"Aïn Sebaâ Centre","المركز التجاري عين السبع"],
  '001759l':[3807.7,2688.89,"Boulevard Al Joulane","شارع الجولان"],
  '1003388r':[-5350.82,327.21,"Boulevard de la Corniche","شارع الكورنيش"],
  '3000736r':[4078.41,-1155.72,"Boulevard Moulay Slimane","شارع مولاي سليمان"],
  '3000584l':[7796.47,-2712.92,"Route de Zenata","طريق زناتة"],
  '3001504r':[7661.5,-1363.08,"Boulevard Chefchaouni","شارع الشفشاوني"],
  '3002455l':[5824.75,1022.93,"Avenue Zouhar Med. Najjar","شارع زوهار محمد النجار"],
  '1003399l':[-5393.06,443.37,"Boulevard de l'Océan Atlantique","شارع المحيط الأطلسي"],
  '3003650r':[8007.16,2801.96,"Boulevard Joudar Mohamed Ben Abdellah","شارع جودر محمد بن عبد الله"],
  '3003120l':[8673.5,3063.24,"Avenue Abdelkader Sahraoui","شارع عبد القادر الصحراوي"],
  '3003320r':[5016.23,5921.9,"Avenue Mekdad Lahrizi","شارع مقداد الحريزي"],
  '3000747l':[3721.67,-977.95,"Avenue de l'Ambassadeur Ben Aicha","شارع السفير بن عائشة"],
  '3000755r':[3495.52,-869.18,"Avenue de l'Ambassadeur Ben Aicha","شارع السفير بن عائشة"],
  '2002036r':[-4051.88,6434.28,"Boulevard Abdellah Baha","شارع عبد الله باها"],
  '3000458r':[10645.48,-3132.87,"Boulevard Al Bina","شارع البناء"],
  '3001230r':[9980.94,-2851.57,"Boulevard Chefchaouni","شارع الشفشاوني"],
  '000872r':[908.97,3647.11,"Boulevard Modibo Keita","شارع موديبو كيتا"],
  '3003044r':[8633.58,2352.43,"Boulevard Mohamed Zefzaf","شارع محمد زفزاف"],
  '3000364l':[11915.31,-2177.11,"Boulevard Mokhtar Ben Ahmed Al Geurraoui","شارع المختار بن أحمد الكراوي"],
  '3000886l':[4758.91,-493.59,"Boulevard Moulay Ismail","شارع مولاي إسماعيل"],
  '3000736l':[4078.41,-1155.72,"Boulevard Moulay Slimane","شارع مولاي سليمان"],
  '2001051l':[-3136.72,2909.19,"Boulevard Yacoub El Mansour","شارع يعقوب المنصور"],
  '3001555l':[7208.94,-981.33,"Boulevard de la Grande Ceinture","شارع الحزام الكبير"],
  '3003900r':[3346.13,5187.97,"Boulevard du Lieutenant Médecin Mohamed Bouafi","شارع الطبيب محمد بوافي"],
  '3000660l':[6213.68,-2253.53,"Route de Zenata","طريق زناتة"],
  '3000728l':[4385.18,-1307.93,"Voies principales · Aïn Sebaâ","الطرق الرئيسية بعين السبع"],
};
export function registerSight(city,b,x,z,X,Z){
  const [,ref,,nx,nz]=b.outerStudy;
  const length=Math.hypot(X-x,Z-z),dx=(X-x)/length,dz=(Z-z)/length;
  if(dz*nx-dx*nz<.93)return;
  const [u,v,fr,ar]=sights[ref];
  const arc=Math.max(1,Math.min(length-1,ref==='3000982r'?36.68:(u-x)*dx+(v-z)*dz));
  const q={key:'district-'+ref,point:{fr,ar},district:true,
    x:x+dx*arc+dz*.46,z:z+dz*arc-dx*.46,dx,dz,radius:Math.min(83,38+length),
    height:ref==='3000982r'?6.89:Math.min(7.5,Math.max(2.4,b.h*.4))};
  const targets=city.districtSights ||= [];
  const i=targets.findIndex(t=>t.key===q.key);
  if(i<0)targets.push(q);
  else if(Math.hypot(q.x-u,q.z-v)<Math.hypot(targets[i].x-u,targets[i].z-v))targets[i]=q;
}
