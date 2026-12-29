// Manual estimates from neighbouring 2014 Carte.ma views. The current
// road pair determines clearance. Omit a bed if either side is unloaded.
// Surface (grass, worn grass, sand or red soil), path wear, half width,
// carriageway start easting keys in dm, surveyed centre line in cm.
const beds=[
  // Boulevard Al Quds · 3004038–3004040
  [1,3,2.2,6475,5453,[64599,679631,60610,681819]],
  // Boulevard Abderrahim Bouabid · 2001276–2001278
  [0,4,3.3,-18622,-19441,[-189361,378593,-193237,375356]],
  // Boulevard Al Quds · 3004030–3004032
  [1,4,2.95,9027,7823,[89871,667378,89559,667540,89433,667628,87928,668315,83004,670388]],
  // Boulevard Bouchaib Doukkali · 000985–000987
  [1,4,2.89,29026,29656,[294076,320122,295954,318707,296617,318174]],
  // Boulevard Mohamed Bouziane · 3003695–3003697
  [1,0,2.54,71775,70361,[716773,269800,713353,271568,709338,273616]],
  // Avenue Mohamed Taib Naciri · 2000642–2000644
  [1,1,1.34,-43347,-43562,[-434033,434438,-434940,425936]],
  // Boulevard Panoramique · 3004420–3004426
  [0,2,1.45,14274,12278,[142385,461816,131269,465302,126173,466929]],
  // Boulevard Mohamed Bouziane · 3003701–3003703
  [1,0,2.75,70538,67655,[699946,278471,697240,279878]],
  // Boulevard Mohamed Zerktouni · 002348–002350
  [1,2,1.78,-14132,-13413,[-140417,53933,-135476,59968]],
  // Boulevard Mohamed Bouziane · 3003725–3003727
  [1,0,2.53,64860,62749,[646131,307477,638888,311426]],
  // Boulevard Mohamed Bouziane · 3003681–3003683
  [0,0,3.7,75372,74225,[745752,254636,742533,256356]],
  // Avenue Mohamed Taib Naciri · 2000651–2000653
  [0,1,0.77,-44928,-45459,[-449987,401234,-451336,399624,-452116,398647]],
  // Avenue Mohamed Taib Naciri · 2000654–2000656
  [4,1,0.9,-45519,-45674,[-456377,390311,-456675,389332,-457011,387999,-457283,386626,-457503,385173,-457591,383921,-457615,382750,-457571,381478,-457509,380704,-457451,380157]],
  // Boulevard Jinine · 3000095–3000097
  [2,0,2.64,127049,128577,[1270574,-274575,1273802,-276853,1276270,-278558]],
  // Boulevard Mohamed Bouziane · 3003715–3003717
  [1,0,3.29,67022,65101,[669156,294765,661936,298757]],
  // Route Al Jamiaa · 2002128–2002130
  [0,5,3.7,-22781,-22831,[-227808,363221,-227493,355728]],
  // Boulevard de Fès · 3004297–3004299
  [2,3,1.98,-1598,432,[-6963,580808,1481,578693]],
  // Boulevard Sidi Abderrahmane · 2001362–2001364
  [2,3,2.27,-39520,-41222,[-395859,279523,-398089,279287,-404232,278447]],
  // Boulevard Modibo Keita · 000845–000847
  [3,1,0.72,5202,7171,[53053,366617,54673,366618,57173,366661]],
  // Boulevard El Hachmi El Filali · 2002300–2002302
  [2,2,1.65,-2510,-3197,[-28987,483289,-29344,480849,-30203,474457]],
];
export function medianBeds(city,kerb) {
  for(const [surface,trail,w,a,b,p]of beds){
    let sides=0;
    city.streets.near(p[0]/100,p[1]/100,16,([e])=>{
      if(!e.one||e.kind>3)return;
      const key=Math.round(e.pts[0]*10);
      if(key===a)sides|=1;
      if(key===b)sides|=2;
    });
    if(sides!==3)continue;
    kerb.apron=true;
    const axis=trail*10;
    kerb.ribbon(p.map(x=>x/100),w,w,-32000-1000*surface,
      trail?axis-w:0,trail?axis+w:1);
  }
}

// Reuse the plaster sample and the existing noise field. Worn paths
// follow the longitudinal pavement links. Crossings remain paved.
export const medianStone=`
  if(vS.x < -31000.){
    float fleck=gn(w*4.8);
    float detail=1.-smoothstep(4.,15.,distance(cameraPosition,vW));
    float grain=detail*(gn(w*31.)-.5);
    float cover=.57*patina+.43*fleck+.28*grain;
    float turf=smoothstep(.22,.62,cover+(vS.x> -32500.?.30:vS.x> -33500.?-.04:-1.));
    // A close clipped silver-green understorey under the Naciri palms.
    bool border=vS.x < -35500.;
    float track=floor(vS.y*.1+.5);
    float offset=track<1.5?0.:track<2.5?.52:track<3.5?1.29:track<4.5?2.06:2.7;
    float trail=abs(abs(vS.y-10.*track)-offset);
    if(track>.5)turf*=.65+.35*smoothstep(.11,.38,trail+.17*(fleck-.5)+.12*grain);
    vec3 earth=vS.x < -34500.?vec3(.231,.079,.032):vec3(.31,.219,.122);
    vec3 blades=mix(vec3(.038,.085,.014),vec3(.142,.235,.034),fleck);
    if(border){
      turf=.87+.13*fleck;
      blades=mix(vec3(.077,.127,.035),vec3(.31,.36,.158),smoothstep(.42,.82,fleck+.35*grain));
    }
    c=mix(earth,blades,turf)*(.67+.34*patina+(.43+.48*turf)*grain)*(.62+.7*t.rgb);
    gRough=.91;
  }else `;
