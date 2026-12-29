// Confirmed stations on sixteen named loops. Each item is either [metres,
// road photo id] or [metres, aim x, aim z, subject]. The latter is a personal
// composition and must never be credited as a Carte.ma reference. Only the
// selected loop is consulted, and only in the paused, expanded notebook.
const loops=new Map([
  ['traversee-1c9-15e-1c9',[9360,[1358,"1cu"],[2288,-4780.44,2301.71,324],[3444,-3873.59,2856.71,"bus"],[5470,-2853.85,2244.09,596],[6807,"2g7"],[8334,-4964.42,647.67,"trees"]]],
  ['traversee-15f-dk-15f',[10331,[1162,-3639.35,3234.8,8],[2870,-4264.83,4802.6,"long"],[3822,-4350.98,5595.39,"trees"],[6319,"1ne"],[8190,-2941.78,4238.65,"street"],[9909,"xy"]]],
  ['traversee-wi-1mj-wi',[10432,[1070,8778.18,1663.24,"windows"],[2070,8847.94,868.12,"long"],[3566,9313.75,-157.37,"trees"],[4842,"1mi"],[6202,11207.08,-434.68,"works"],[7999,10701.3,1120.7,"T1"],[9549,"wf"]]],
  ['traversee-sr-5z-sr',[7902,[1678,6628.3,2039.3,"T1"],[3030,5359.19,1745.15,"windows"],[4793,5694,2995.9,"T4"],[5952,6435.97,3719.58,"arches"],[7211,"1fc"]]],
  ['traversee-4z-is-4z',[8423,[619,"51"],[1806,4714.75,4762.33,"avenue"],[3045,4053.56,3757.6,"towers"],[5590,4562.4,3297.6,"T4"],[6830,5524.07,4069.73,"long"],[8069,"4y"]]],
  ['traversee-1gh-m2-1gh',[5167,[287,3115.8,5127.6,"T3"],[1806,2408.81,3845.52,"trees"],[2509,"m2"],[3830,2972.55,4309.93,"long"],[4396,3053.85,4770.44,"bus"]]],
  ['traversee-79-1jt-79',[8192,[344,4760.93,6136.6,"rosebay"],[1054,"7b"],[1670,4503.82,6917.38,"street"],[3630,5785.81,8213.94,"windows"],[5326,7026.02,7211.45,"avenue"],[6430,6399.81,6386.82,"long"],[7918,5228.98,5728.15,"trees"]]],
  ['traversee-1np-10m-1np',[10661,[1230,-2306.98,5058.73,"trees"],[3114,-3466.4,5456.2,"T1"],[6590,-2977.34,6908.59,"windows"],[7896,-1735.83,7187.24,"bus"],[8954,"jq"]]],
  ['traversee-is-oq-is',[7010,[215,3638.8,2556.8,"T2"],[1731,2292.47,2509.18,"shades"],[2601,1526.82,2888.63,1328],[3486,1001.49,3483.82,630],[4934,"m4"],[6425,3458.99,2779.48,"piers"]]],
  ['traversee-x6-e3-x6',[8578,[783,1666.69,2175.83,762],[1895,830.21,2817.1,1207],[3265,-516.7,2842.9,1275],[4883,-551.1,2976.48,60],[6671,788.15,2413.42,106],[7406,989.69,1736.6,"trees"]]],
  ['traversee-a8-6t-a8',[8193,[1102,2744.12,-446.84,"trees"],[2969,1358.27,567.23,654],[3794,609.0,430.05,349],[4401,508.9,66,"rialto"],[4678,756,-11,"market"],[6045,1915.57,-99.89,"ribbon"],[7342,3114.94,-634.28,"trees"]]],
  ['traversee-yf-59-yf',[9431,[2121,"1ss"],[3598,3712.87,1079.8,"avenue"],[4856,"59"],[5913,2154.37,1089.69,481],[6542,2502.72,598.64,"trees"],[8312,"yj"]]],
  ['traversee-1ok-5x-1ok',[7747,[1510,7000.19,-279.62,"long"],[2031,"1d4"],[3022,6575.44,1026.5,"trees"],[5231,"d4"]]],
  ['traversee-hu-1mo-hu',[8741,[2517,8532.88,-2027.85,"flats"],[4110,8680.05,-812.85,"long"],[5415,9302.45,-1427.11,"rosebay"],[7213,"1oc"]]],
  ['traversee-e3-1mc-e3',[5150,[918,-1077.94,4451.8,869],[2111,-2040.21,4753.57,1213],[3049,"1mf"],[4206,-1529.35,3539.15,"trees"]]],
  ['traversee-18u-up-18u',[8443,[1636,587.93,1607.7,623],[2778,420.15,2608.14,1160],[5521,1673.82,2816.73,1342],[6845,1837.16,1835.14,445]]],
]);
const labels={
  street:['L’immeuble vu de biais','Oblique view of the building','العمارة من زاوية مائلة'],
  bus:['Le toit bleu de l’abribus','Blue roof of the bus shelter','سقف موقف الحافلات الأزرق'],
  trees:['Les arbres en perspective','Trees stretching into the distance','صفوف الأشجار في الأفق'],
  avenue:['Le point de fuite du boulevard','The boulevard’s vanishing point','الشارع نحو الأفق'],
  long:['La longue façade de profil','Oblique view of the long frontage','الواجهة الطويلة من الجانب'],
  windows:['Des rangées de fenêtres','Rows of windows','صفوف النوافذ'],
  works:['Les baies hautes des ateliers','High workshop windows','النوافذ العالية للورشات'],
  arches:['Les arcs au-dessus des vitrines','Arches above the shop windows','الأقواس فوق واجهات المتاجر'],
  towers:['Les deux travées saumon','Twin salmon-coloured bays','القسمان باللون السلموني'],
  rosebay:['La façade rose et ses reliefs','Relief on the pink façade','الواجهة الوردية وتفاصيلها البارزة'],
  shades:['Les balcons sur le boulevard','Balconies facing the boulevard','الشرفات المطلة على الشارع'],
  piers:['Les piliers de la façade','Pillars along the façade','أعمدة الواجهة'],
  flats:['La ligne des balcons','The balcony line','خط الشرفات'],
  ribbon:['Les bandeaux de fenêtres','Ribbon windows','أشرطة النوافذ'],
  rialto:['Cinéma Rialto','Rialto Cinema','سينما الريالطو'],
  market:['Le Marché Central en perspective','Central Market in the distance','السوق المركزي من بعيد'],
  tram:['Un abri du tramway','Tram shelter','مظلة محطة الترامواي']
};
export function subjectName(p,lang){
  if(typeof p.subject==='string')return p.subject;
  if(typeof p.topic!=='string')return '';
  const line=/^T[1-4]$/.test(p.topic),set=labels[line?'tram':p.topic];
  return Array.isArray(set)?set[lang==='ar'?2:lang==='en'?1:0]+(line?' · '+p.topic:''):'';
}
export function loopShots(slug,path,city,offset,refs,stops,focus){
  const row=loops.get(slug);
  if(!row||Math.abs(row[0]-path.length)>2)return stops;
  const shots=stops.slice();
  for(let i=1;i<row.length;i++){
    const [station,X,Z,topic]=row[i];
    if(station+12<offset)continue;
    if(typeof X==='string'){
      const archive=refs.find(p=>p.id===X&&Math.abs(p.s-station)<1);
      if(!archive)continue;
      const p=path.at(archive.s);
      if(city.clearance(p.x,p.z,2)>=1.2&&!city.railed(p.x,p.z,2)&&!city.roof(p.x,p.z))
        shots.push({...archive,key:'street-'+X});
      continue;
    }
    const sign=typeof topic==='number'&&city.addresses?.get(topic);
    if(typeof topic==='number'&&(!sign||Math.hypot(X-sign.x,Z-sign.z)>1))continue;
    // A parked vehicle may obscure this wall on an individual crossing.
    // Try neighbouring viewpoints on the same road, never behind it.
    const ref=path.at(station),length=Math.hypot(X-ref.x,Z-ref.z);
    for(const delta of [0,4,-4,8,-8]){
      const s=station+delta,p=path.at(s),{x,z}=p;
      if(p.dx*ref.dx+p.dz*ref.dz<.87||s+12<offset||city.clearance(x,z,2)<1.2||
        city.railed(x,z,2)||city.roof(x,z)||city.inSea(x,z))continue;
      const shot={x,z,s,city,wall:{x:X,z:Z},nx:(X-ref.x)/length,nz:(Z-ref.z)/length,
        key:'loop-'+station,focus,topic,subject:sign?.name};
      const yaw=shot.yaw=shot.focus(p);
      if(!Number.isFinite(yaw))continue;
      const side=-p.dz*Math.sin(yaw)-p.dx*Math.cos(yaw);
      shot.prompt=Math.abs(side)<.43?0:side<0?1:2;
      const near=city.nearestStreet(x,z,e=>e.kind<=5&&city.names[e.name]?.[0],28);
      if(near&&near.d<=16)[shot.fr,shot.ar]=city.names[near.edge.name];
      shots.push(shot);break;
    }
  }
  shots.sort((a,b)=>a.s-b.s);
  for(const p of shots)p.circuit=true;
  return shots;
}
