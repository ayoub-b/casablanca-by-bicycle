import {references} from './photo-data.js';

// Only records in photo-data carry a reference level. These palettes are
// art direction for the remaining sites, including chain colours.
const families=[
  // paint, joinery, lettering, face, finish, canopy
  ['ebe3cd','4a3830','352828','serif','stone','solid'],
  ['243932','222e27','f2d89f','serif','brass','stripe'],
  ['a06f45','212721','211a15','script','slats','none'],
  ['913e32','4d2c22','ffeccd','serif','arch','none'],
  ['ece9df','203535','273635','sans','planters','flat'],
  ['303335','171c20','e6ddc9','sans','fins','flat'],
  ['f2eade','415e63','344f57','script','tile','stripe'],
  ['2c4562','193550','f4ecd8','bold','terrace','solid'],
  ['fcf8ed','857051','703c2c','script','brass','none'],
  ['a83b24','332626','fff3d4','bold','bricks','flat'],
  ['52372c','302521','f1d8b8','serif','slats','solid'],
  ['224938','35372a','efe6cd','sans','terrace','flat'],
  ['eee9df','443f39','3e3938','sans','fins','none'],
  ['272428','302b26','e6ba82','serif','stone','none'],
  ['295765','2d3636','e1d2ac','serif','tile','none']
];
const curated={
  766:[7,'Café Rossini'],333:[10,'AMOUD'],935:[6,'Jean Mermoz','CAFÉ AVION'],
  394:[4,'Browse','COFFEE & BRUNCH'],418:[5,'BOOST COFFEE'],1268:[0,'Café Gigi'],
  100:[13,'BLEND','GOURMET BURGER'],378:[13,'PAUL'],616:[8,'Pralinor'],
  51:[10,'Jeff de Bruges'],91:[12,'% Arabica'],722:[13,'NEUHAUS'],
  1275:[8,'Brioche Dorée'],258:[4,'PHARMACIE VITA'],106:[7,'Domino’s Pizza'],
  688:[9,'POMME DE PAIN'],570:[1,'Luigi'],424:[3,'Alforno Cabano']
};
export function design(s){
  const {kind,name,point:i}=s;
  const r=references[i]||{},bits=Math.imul(i,2654435761)>>>0;
  const bim=/^Bim /i.test(name);
  const family=curated[i]||[];
  const idx=family[0]??(bim?9:kind==='bakery'?8:kind==='office'?12:
    kind==='culture'?0:kind==='hotel'?13:bits%families.length);
  const [base,frame,ink,type,feature,awning]=families[idx];
  const text=family[1]||(bim?'BİM':name);
  const design=s.design={base:'#'+base,frame:'#'+frame,ink:'#'+ink,type,feature,
    sign:'letters',text,sub:family[2]||'',door:[0,-1,1,0][bits>>12&3],
    panes:Math.min(7,Math.max(3,Math.round(s.w/(1.6+(bits>>9&3)*.25)))),
    awning, ...r};
  if(r.level) {
    design.text=r.text||text;
    design.sub=r.sub||'';
    design.door=r.door??0;
    design.awning=r.awning||'none';
    design.feature=r.feature||'stone';
  }
  if(bim&&!r.level)Object.assign(design,{base:'#b92227',ink:'#ffffff',type:'bold',feature:'stone',awning:'none'});
  if(i===258&&!r.level)Object.assign(design,{ink:'#107141',frame:'#21734b'});
  s.base=design.base;s.trim=design.ink;
}
