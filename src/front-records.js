// Interpreted lateral views, Carte.ma Casablanca. Each record describes
// just one elevation. The last field records what is visible in the image.
// id, photo, street, ride X/Z, rider bearing, atlas key, ring offset,
// oriented endpoints, upper storeys, bays, family, plaster, trim, sign, notes.
// Storey counts outside 313/17/13/16/22/303/304 are estimates.
export const records = [
  [313,"1000718l","AV FAR",354.94,-193.26,270,"",0,[339.1,-163.2,362.9,-166.2],3,6,"piers","#efe7da","#ad865c","SOCIETE GENERALE","Six axes verticaux, allèges ajourées et portique latéral"],
  [7,"1001183r","Bd Moqawama",864.33,1243.59,81,"",0,[851.7,1256.1,880.4,1251.7],3,6,"glass","#f2efea","#cb243d","INTERSPORT","Double peau miroir, courbe à gauche et épais bandeaux rouges"],
  [5,"1000542l","Rue Lahrizi",268.64,79.88,195,"",8,[274.8,88.5,277.8,71],3,6,"arches","#d7ac62","#af3872","AL MAMOUN","Stuc ocre ciselé, grilles vertes et marquise rose cintrée"],
  [17,"000128r","Bd Bourgogne",-2458.63,-225.69,241,"e80",6,[-2453.5,-241.7,-2475.1,-229.6],1,10,"piers","#944f91","#dc6030","Écoles Privées Lunion","Lames mauves, lettres orange et soubassement à losanges colorés"],
  [3,"1001888l","Bd de Paris",-411.63,-178.47,18,"",8,[-420.8,-191.9,-421.2,-172.5],3,4,"flats","#e2d4bd","#437765","","Balcons de rive arrondis, volets gris et stores dépareillés"],
  [6,"1000916r","Bd Al Massira Al khadra",-2123.61,811.17,106,"",0,[-2140.8,824.6,-2108.7,834.6],5,10,"glass","#c9c1b6","#4b637d","adidas","Miroirs bleutés à joints fins sur hall vitré et boutiques noires"],
  [8,"1002937r","Rue Smiha",955.96,-218.86,288,"",0,[964.8,-228.9,933,-241.1],5,9,"deco","#f0eade","#683d72","anapec","Oriels arrondis, fers noirs et consoles sous loggias hautes"],
  [13,"001420r","Av Mohammed VI",2237.52,3029.13,173,"",2,[2228.9,3019.9,2231.1,3039.7],4,7,"arches","#ae9e89","#514b47","","Arcades de béton brut et ossature ouverte en chantier"],
  [16,"3004013r","BD Al Qods",1404.1,6394.03,241,"",40,[1407.4,6372.7,1376.8,6389.6],4,9,"flats","#ece3cf","#c44737","VEGA KEBAB JUS","Cadres saillants, fenêtres grillagées et loggias à barreaux"],
  [19,"1001390l","Bd Emile Zola",1922.05,296.12,60,"",0,[1921.4,274.5,1905,284.2],4,5,"arches","#f2ede1","#21558c","MATÉRIELS ET SOLUTIONS INFORMATIQUES","Fenêtres cintrées groupées, loggias à gauche et socle bleu"],
  [22,"2001460r","Bd Ibn Sina",-4919.94,2798.55,243,"",2,[-4912.5,2774.7,-4934.4,2785.3],3,5,"plain","#e6d3be","#af6564","","Pans rouges en saillie, auvents de tuiles et baies étroites"],
  [26,"3003418r","BD Al Harti",3996.71,5456.54,55,"e2",2,[3990.6,5467.9,4012.1,5458.4],4,5,"plain","#ebd6ac","#79484a","BANQUE POPULAIRE","Petites casquettes, volets bordeaux et bandeau bancaire ivoire"],
  [292,"1001851l","Bd de Paris",-364.27,-12.13,291,"",18,[-380.8,7.5,-358.2,15.3],5,6,"piers","#d9c198","#7c503a","","Nervures verticales en pierre blonde et petits balcons en creux"],
  [295,"1000918r","Bd Al Massira Al khadra",-2064.93,828.95,106,"",0,[-2087,841.4,-2061.2,849.4],5,9,"glass","#c4baaa","#394860","ETIHAD","Rideau miroir bleu sur vitrines entre piles en pierre claire"],
  [301,"1000243r","Bd Roudani",-1835.02,2246.59,34,"",0,[-1829.5,2259.6,-1818.8,2243.3],5,4,"flats","#e7d8b8","#716253","Zin’Arte","Loggias en retrait et socle en pierre striée à fronton central"],
  [303,"1001493l","Av Pasteur",1906.13,-124.7,261,"",12,[1901.9,-96.8,1929.5,-101.4],3,10,"ribbon","#eeebe4","#437296","","Vitrage en trois bandes, cadre central saillant et attique ouvert"],
  [306,"000137l","Bd Bourgogne",-2566.33,-167.39,239,"e80",6,[-2566.5,-154.1,-2550.2,-163],5,5,"deco","#f1eae0","#8e2332","Lunette à l’œil","Balcons courbes en béton au-dessus de cinq impostes cintrées"],
  [308,"1001377l","Bd Emile Zola",1591.59,491.19,56,"",0,[1598.5,461.4,1567.7,478.9],5,8,"ribbon","#f2f0e9","#49494b","","Rubans de baies à gauche, trumeaux verticaux étroits à droite"],
  [316,"1001756r","Bd Lalla Yacout",464.67,377.51,291,"",16,[472.5,372.6,464.5,369.5],5,2,"deco","#f0e3c9","#942947","BOULANGERIE PÂTISSERIE","Consoles moulurées, balustres et deux stores couleur lie-de-vin"],
  [318,"1000927r","Bd Al Massira Al khadra",-1839.97,884.65,101,"",0,[-1853.6,900.7,-1833.5,904.2],5,5,"loggia","#e9dfd4","#a1aba9","","Balcons filants à nez arrondis et garde-corps translucides"],
  [319,"1001194r","Bd Moqawama",1078.29,1165.68,65,"",0,[1071.4,1178,1090.2,1169],4,5,"ribbon","#ceb18a","#b03235","Carrefour market","Allèges ocre en longs bandeaux, vitrines à montants rouges"],
  [321,"1000621l","Av Hassan Seghir",898.57,34.44,16,"",22,[894.6,15.7,889.4,37.5],4,5,"deco","#eae3d9","#b7786b","BAR DU TITAN","Balcons chantournés à ferronneries, entrée en retrait saumon"],
  [293,"1001750l","Bd Lalla Yacout",553.6,412.11,297,"",4,[548.6,420.7,570,429.3],7,6,"deco","#efe6db","#c5a77c","","Oriel courbe crème et porche cintré sur parement de pierre"],
  [300,"1002097r","Bd Ziraoui",-976.9,-184.46,230,"",0,[-975.6,-202.9,-993.2,-188],3,5,"loggia","#eee6dd","#b27469","","Loggias à grilles, allèges rouges en relief et socle maçonné"],
  [290,"1000798r","AV FAR",-690.15,1.05,244,"",2,[-689.3,-12.6,-700.7,-6.7],4,3,"loggia","#ede8dd","#9b263c","SOCIETE GENERALE","Balcons encastrés, stores rayés et plafond à lames sur rue"],
  [304,"000988r","Bd Bouchaib Doukkali",3022.32,3148.27,52,"",10,[3015.1,3166.9,3035.4,3152.1],3,4,"plain","#efe7d9","#305783","CHIRURGIEN DENTISTE","Baies jumelées, saillies horizontales et large portail bleu"],
  [312,"1000866r","AV Anfa",-1830.5,602.5,246,"",12,[-1830.4,581.9,-1845,588.3],7,4,"loggia","#eae3d6","#3f4240","artelux","Balcons en creux aux fers ouvragés et haute devanture noire"],
  [317,"1000466r","Rue Lahrizi",347.96,186.49,78,"",30,[331.8,198.9,365.8,192.8],5,7,"piers","#e1d6c6","#57524c","MASTER OPTIC","Galerie profonde sous grande poutre, chapiteaux sculptés"],
  [320,"1002876l","Rue Smiha",1038.97,178.12,358,"",2,[1032.3,169.3,1033.6,183.3],4,4,"piers","#c8b7a4","#585352","","Deux oriels vitrés prismatiques et passage sous piles nervurées"],
  [322,"002120r","Av Hassan II",-297.57,1262.53,19,"",2,[-295.2,1272.7,-289.5,1258.9],1,4,"deco","#f1ece2","#bda17e","LABORATOIRE LABOMEDIC","Angle bas arrondi, corniche filante et stores écrus sur terrasse"],
];

export function viewRecord(slug) {
  return slug?.startsWith('vue-') ? records.find(row => 'vue-'+row[0] === slug) : null;
}

// Districts are appended in a different order for each start. The wall
// coordinates remain stable. Require both endpoints before changing a roof.
const key = (x,z) => Math.round(x*10)*1e6 + Math.round(z*10);
// A single lookup per building at load time, including optional sectors.
// First vertex of each footprint, in record order.
const origins = [
  [362.9,-166.2,313],
  [880.4,1251.7,7],
  [280.5,68,5],
  [-2486.1,-249.7,17],
  [-434.2,-204.1,3],
  [-2108.7,834.6,6],
  [933,-241.1,8],
  [2228.9,3019.9,13],
  [1342.3,6386.4,16],
  [1905,284.2,19],
  [-4912.5,2774.7,22],
  [3990.6,5467.9,26],
  [-412.1,29.6,292],
  [-2061.2,849.4,295],
  [-1818.8,2243.3,301],
  [1906.8,21.9,303],
  [-2553.4,-134.1,306],
  [1567.7,478.9,308],
  [478.2,370.1,316],
  [-1833.5,904.2,318],
  [1090.2,1169,319],
  [858.8,12.4,321],
  [531.3,432.9,293],
  [-993.2,-188,300],
  [-689.3,-12.6,290],
  [3085.8,3211,304],
  [-1847.3,574.6,312],
  [344.7,214.5,317],
  [1032.3,169.3,320],
  [-295.2,1272.7,322],
];
const corners = new Map(origins.map(([x,z,id])=>[key(x,z),viewRecord('vue-'+id)]));
export function identifyFront(b) {
  if (b.skip || b.bare || b.color || (b.style !== 1 && b.style !== 2)) return;
  const r = b.rings[0], row = corners.get(key(r[0],r[1]));
  if (!row) return;
  const i=row[7], j=i||r.length, [x,z,X,Z]=row[8];
  const matches = (a,b,u,v) => Math.abs(r[i]-a)<.06 && Math.abs(r[i+1]-b)<.06 &&
    Math.abs(r[j-2]-u)<.06 && Math.abs(r[j-1]-v)<.06;
  if (matches(x,z,X,Z) || matches(X,Z,x,z)) return row;
}
