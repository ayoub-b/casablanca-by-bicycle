// The same trade and opening times drive the façade, lights, wares and cast.
// Eight slots per trade in the sign texture, followed by the mapped venues.
export const trades = [
  {kind:'grocer', picture:0, hours:[7,23], names:[
    ['Moulat Lhanout','مولات الحانوت'], ['Al Amal','مواد غذائية الأمل'],
    ['Chez Driss','عند ادريس'], ['Laiterie Al Wifaq','محلبة الوفاق'],
    ['Épicerie Al Manar','بقالة المنار'], ['Chez Khadija','عند خديجة'],
    ['Al Yousr','مواد غذائية اليسر'], ['Épicerie Rachid','بقالة رشيد']]},
  {kind:'bread', picture:1, hours:[5.5,20.5], names:[
    ['Four du quartier','فران الحومة'], ['Msemen & Harcha','مسمن وحرشة'],
    ['Pâtisserie Nada','حلويات ندى'], ['Boulangerie Al Fajr','مخبزة الفجر'],
    ['Four Saâda','فران السعادة'], ['Délices de Naïma','شهيوات نعيمة'],
    ['Boulangerie Annour','مخبزة النور'], ['Four El Baraka','فران البركة']]},
  {kind:'cloth', picture:3, hours:[10,20], names:[
    ['Caftans Zineb','قفاطين زينب'], ['Broderie Al Bahia','طرز الباهية'],
    ['Dar Lkhiyat','دار الخياط'], ['Le Fil Doré','الخيط الذهبي'],
    ['Tissus Bahia','أثواب بهية'], ['Chez Touria','عند ثريا'],
    ['Caftans Meriem','قفاطين مريم'], ['Atelier Louiza','خياطة لويزة']]},
  {kind:'phone', picture:5, hours:[10,21], names:[
    ['Réparation Jawal','إصلاح الهواتف'], ['Point Mobile','لوازم الهاتف'],
    ['Casa Télécom','كازا تيليكوم'], ['Allô Dar','ألو دار'],
    ['Amine Mobile','أمين موبايل'], ['Dar Phone','دار الهاتف'],
    ['Téléboutique Younès','هواتف يونس'], ['Jihane Mobile','جيهان موبايل']]},
  {kind:'press', picture:7, hours:[6.5,20], names:[
    ['Kiosque du matin','كشك الصباح'], ['Librairie du coin','مكتبة الحي'],
    ['Presse & Revues','صحف ومجلات'], ['Papeterie Al Qalam','وراقة القلم'],
    ['Librairie Ibn Rochd','مكتبة ابن رشد'], ['Kiosque Al Massae','كشك المساء'],
    ['Librairie des Écoles','مكتبة المدارس'], ['Le Cahier Bleu','الدفتر الأزرق']]},
  {kind:'coffee', picture:4, hours:[6,23.75], names:[
    ['Café Bab El Marsa','قهوة باب المرسى'], ['Café Les Arcades','مقهى الأقواس'],
    ['Café L’Horloge','قهوة الساعة'], ['Café des Habitués','مقهى العشرة'],
    ['Café Le Patio','مقهى الفناء'], ['Café Nassim','مقهى نسيم'],
    ['Café Al Mouja','مقهى الموجة'], ['Café Les Palmiers','مقهى النخيل']]}
];

// Coordinates in metres from the Overture place list in data/places.json.
// Use the name once, only on an eligible nearby public-facing wall.
const venues = [
  ['Café de France','مقهى فرنسا',227,-75],['Café Ramses','مقهى رمسيس',202,-37],
  ['Café Isis','مقهى إيزيس',237,-16],['Café Kevine','مقهى كيفين',508,-64],
  ['Café des Fleurs','مقهى الزهور',674,30],['Café Eden Ice','مقهى إيدن آيس',284,25],
  ['Café La Croissanterie','مقهى لا كرواسونتري',642,-152],['L’Entract Café','مقهى لونتراكت',673,-125]
];
const palette = [
  ['#236348','#efe2ad'],['#984524','#ffe4b9'],['#632743','#f5d399'],
  ['#264e78','#dbf3f4'],['#135557','#fcf1d2'],['#793626','#f4e3ba']
];
export const names = [...trades.flatMap(t=>Array.from({length:8},(_,i)=>t.names[i])), ...venues].map((entry,i)=>{
  if(!entry) return null;
  const [fr,ar]=entry;
  const [ink,paper] = palette[Math.min(5,i>>3)];
  return [fr,ar,...(i%4===2 ? [paper,ink] : [ink,paper])];
});
export const isTrading = (trade,h) => h>=trade.hours[0] && h<trade.hours[1];
export const atShop = (shop,side,out) => [
  shop.x+shop.dx*side+shop.dz*out, shop.z+shop.dz*side-shop.dx*out
];

// Allocate sign variants before the wall buffers go to the GPU. Among shops of
// the same trade, choose the most constrained location first. Ties follow map
// order. Streaming, time of day and draw distance never affect the result.
export function assignSigns(stores) {
  const shops = stores.filter(s=>!s.mapped);
  const links = shops.map(()=>[]), grid=new Map();
  for(let i=0;i<shops.length;i++) {
    const a=shops[i];
    const cell=Math.floor(a.x/100)*4096+Math.floor(a.z/100);
    for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)
    for(const j of grid.get(cell+x*4096+z)||[]) {
      const b=shops[j];
      if(a.type!==b.type || Math.abs(a.x-b.x)>=100) continue;
      const d2=(a.x-b.x)**2+(a.z-b.z)**2;
      if(d2>=10000) continue;
      // In a denser future block, prefer repeating the most distant name.
      const cost=1+10000/Math.max(.01,d2);
      links[i].push([j,cost]);
      links[j].push([i,cost]);
    }
    if(!grid.has(cell))grid.set(cell,[]);
    grid.get(cell).push(i);
  }
  const scores=Int32Array.from(links,row=>row.length);
  const seen=new Uint8Array(shops.length), costs=new Float64Array(8);
  for(let left=shops.length;left;left--) {
    let i=-1;
    for(let j=0;j<shops.length;j++) if(scores[j]>=0 && (i<0 || scores[j]>scores[i])) i=j;
    const shop=shops[i], count=trades[shop.type].names.length;
    costs.fill(0);
    for(const [j,cost] of links[i]) if(scores[j]<0) costs[shops[j].index%8]+=cost;
    // Keep an existing name if available, then use the original four first.
    let best=Math.floor(shop.seed/11)%(shop.outer?count:4);
    for(let k=0;k<count;k++) if(costs[k]<costs[best]) best=k;
    shop.index=shop.type*8+best;
    shop.name=names[shop.index][0];
    scores[i]=-1;
    for(const [j] of links[i]) if(scores[j]>=0 && !(seen[j] & (1<<best))) {
      seen[j]|=1<<best;
      scores[j]+=shops.length;
    }
  }
}

export class ShoppingStreets {
  stores = [];
  points = new Map();
  storesNear(x,z) {
    const key=Math.floor(x/22)*4096+Math.floor(z/22);
    for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++){
      const q=this.points.get(key+4096*i+j);
      if(q && (q.x-x)**2+(q.z-z)**2<14**2) return true;
    }
    return false;
  }
  // Outer displays are the last solid fixtures. A café table, tree or
  // parked scooter that already owns this patch of pavement gets priority.
  furnish(city) {
    for(const shop of this.stores)if(shop.outer && shop.display) {
      const [x,z]=atShop(shop,-.9,.61), [X,Z]=atShop(shop,.9,.61);
      shop.display=city.open(x,z,X,Z,.49,.25) &&
        city.clearance(x,z,.49)>.43 && city.clearance(X,Z,.49)>.43 &&
        city.clearance((x+X)/2,(z+Z)/2,.59)>.53;
      if(shop.display)city.addSolid(x,z,X,Z,.36);
    }
  }
  occupied = new Set();
  named = new Set();
  // Select a single bay on a frontage, using a local grid to keep clear of
  // neighbours. No changes to the city's seeded stream or to passable streets.
  add(city,b,x1,z1,x2,z2,len,n) {
    const south=z1>2400 && (x1>720 || z1<4450);
    if (b.style>2 || !n || len<5 || !south && (x1< -1470 || x1>1290 || z1< -1600 || z1>1090)) return;
    const dx=(x2-x1)/len, dz=(z2-z1)/len, bay=Math.floor(n/2), width=len/n;
    const x=x1+dx*(bay+.5)*width, z=z1+dz*(bay+.5)*width;
    const outer=x1< -240 || x1>925 || z1< -1200 || z1>235 ||
      (z< -300 && x>380) || (z< -620 && x>230);
    // Respect the original survey area and its walking routes across boundaries.
    if(outer && x1> -270 && x1<955 && z1> -1230 && z1<265 &&
       (z> -330 || x<410) && (z> -650 || x<260))return;
    // Keep industrial port sheds and isolated service roads out of the retail mix.
    if(outer && (x>360 && z< -550 || b.h<5.5 || b.style===0))return;
    const cell=Math.floor(x/22)*4096+Math.floor(z/22);
    if (city.roof(x+dz*1.6,z-dx*1.6)) return;
    const street=city.nearestStreet(x,z,e=>e.kind<=6,30);
    if (!street || street.d>16 || ((street.x-x)*dz-(street.z-z)*dx)<street.d*.68) return;
    const seed=Math.abs(Math.floor(31*x+73*z+b.seed*657));
    // Commercial avenues are busiest. Leave most of the residential
    // frontage to houses, garages and courtyards.
    if(south && Math.hypot(x-2040,z-6300)>260 && seed%(street.edge.kind<=2 ? 7 : 17)!==0)return;
    if(outer && (street.edge.kind>4 || street.d<street.edge.w*.5+1.35 || seed%3===0))return;
    const named=venues.findIndex(([, , X,Z],i)=> !this.named.has(i) && Math.hypot(X-x,Z-z)<17);
    if (named<0 && (this.occupied.has(cell) || seed%5===0)) return;
    if (named<0 && this.storesNear(x,z)) return;
    // Cloth, groceries and bread in the medina. More kiosks and cafés along the tram.
    const mix=outer ? (z< -400 ? [0,4,0,1,3,5,5,2] : [1,4,5,3,0,5,2,4,1]) : z< -195 ? [0,1,2,2,0,1,5,3,4] : [1,5,3,4,0,5,2,4,0];
    let type=named>=0 ? 5 : mix[seed%mix.length];
    // In the outer districts, a saturated block favours an underrepresented trade.
    if(outer) {
      const occupied=new Uint8Array(6);
      for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++) {
        const q=this.points.get(cell+i*4096+j);
        if(q && (q.x-x)**2+(q.z-z)**2<10000)occupied[q.type]++;
      }
      if(occupied[type]>=5)for(let k=1;k<6;k++) {
        const next=(seed+k)%6;
        if(occupied[next]<occupied[type])type=next;
      }
    }
    const index=named>=0 ? trades.length*8+named : type*8+(Math.floor(seed/11)%4);
    if (named>=0) this.named.add(named);
    this.occupied.add(cell);
    const shop={x,z,dx,dz,bay,width,type,index,outer,mapped:named>=0,seed,yaw:Math.atan2(dz,dx),name:names[index][0]};
    const [u,v]=atShop(shop,0,.62);
    const [a,bz]=atShop(shop,-.9,.61), [e,f]=atShop(shop,.9,.61);
    shop.display=(!outer || street.d>street.edge.w*.5+2.55 && !city.railed(u,v,2.4)) && city.clearance(u,v,.52)>.46 && city.clearance(a,bz,.46)>.4 &&
      city.clearance(e,f,.46)>.4 && city.open(a,bz,e,f,.45,.9);
    if (shop.display && !outer) city.addSolid(a,bz,e,f,.36);
    this.stores.push(shop);
    this.points.set(cell,shop);
    return shop;
  }
}

// A street-level arrival for a shared ride, without adding a mission or a marker.
// Face an open stretch of pavement from the edge of the road.
export function shopView(city,id) {
  if(id==='arcade' && city.arcade) {
    return {arrival:city.arcade.arrival,elevation:.05,
      en:'The shopping arcade',fr:'Les arcades',ar:'الرواق التجاري'};
  }
  const target=id==='bakery' ? [512,181,1] : id==='shops' ? [515,31,5] : null;
  if (!target) return;
  const [X,Z,type]=target;
  const shop = city.shops.find(s=>s.staff && s.type===type && Math.hypot(s.x-X,s.z-Z)<2);
  if (!shop) return;
  const [x,z]=atShop(shop,-3,7.6);
  if (city.roof(x,z) || city.clearance(x,z,2)<1.5 || city.railed(x,z,1.3)) return;
  return {staff:shop.staff,arrival:{x,z,yaw:Math.atan2(shop.x-x,z-shop.z)},elevation:.22,
    en:shop.name,fr:shop.name,ar:names[shop.index][1]};
}
