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
