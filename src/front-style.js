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
// Keep chain lettering stable between districts. District names and branch
// suffixes remain searchable in the map, even on a short shop sign.
const chains=[
  [/^starbucks/i,11,'STARBUCKS','#184d3a','#fffaf0','bold','solid'],
  [/^mc ?donald/i,13,'McDonald’s','#3b3b37','#fff0bc','bold','flat'],
  [/^burger king/i,9,'BURGER KING','#ba4025','#fff5dc','bold','flat'],
  [/^pizza hut/i,13,'Pizza Hut','#a73028','#ffffff','script','solid'],
  [/^domino/i,7,'Domino’s Pizza','#104e8c','#ffffff','bold','solid'],
  [/^pralinor/i,8,'Pralinor','#562825','#f7d8ab','script','none'],
  [/^oliveri/i,8,'OLIVERI','#faf6ef','#963630','serif','stripe'],
  [/^amorino/i,10,'Amorino','#493226','#f5e1b5','script','solid'],
  [/^venezia ice/i,4,'Venezia Ice','#f9efe0','#68513c','script','solid'],
  [/^supeco/i,9,'supeco','#f8ca2d','#292822','bold','flat'],
  [/^radisson blu/i,5,'Radisson Blu','#233d64','#f7f4e3','sans','flat'],
  [/^carrefour/i,7,'Carrefour','#ffffff','#214880','bold','flat'],
  [/^marjane/i,7,'Marjane','#21468a','#ffffff','bold','flat'],
  [/^kfc\b/i,9,'KFC','#ae231f','#ffffff','bold','stripe'],
  [/^paul\b/i,13,'PAUL','#221f1c','#fbebcd','serif','solid'],
  [/^pomme de pain/i,9,'POMME DE PAIN','#912e25','#fff2db','bold','flat']
];
export function design(s){
  const {kind,name,point:i}=s;
  const r=references[i]||{},bits=Math.imul(i,2654435761)>>>0;
  const bim=/^Bim /i.test(name);
  const brand=!r.level&&chains.find(([re])=>re.test(name));
  const family=curated[i]||[];
  const program=r.level?null:/billard|pool\b/i.test(name)?'pool':
    kind==='sport'||/fitness|gym /i.test(name)?'fitness':
    kind==='school'||/lyc[eé]e|[eé]cole|institut|coll[eè]ge|universit/i.test(name)?'school':
    /pharmacie/i.test(name)?null:kind==='health'||/clinique|h[oô]pital|clinic/i.test(name)?'health':
    kind==='station'?'station':null;
  const idx=brand?.[1]??family[0]??(bim?9:kind==='bakery'?8:kind==='office'?12:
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
  if(program){
    design.program=program;
    const active=program==='pool'||program==='fitness';
    const palette=active?['#252a2d','#1b2022',program==='pool'?'#d8bc81':'#f1bb47']:
      program==='health'?['#e3ebe9','#347377','#185961']:
      [['#e2d9bf','#4c5648','#474e36'],['#ede8d3','#234568','#264b72'],['#f5e5d7','#743729','#823e23']][bits%3];
    [design.base,design.frame,design.ink]=palette;
    design.type=active?'bold':'sans';
    design.feature=active?'fins':program==='health'?'stone':'bricks';
    design.awning=active||bits%3===0?'none':'flat';
  }
  if(brand){
    const [,,text,base,ink,type,awning]=brand;
    Object.assign(design,{text,base,ink,type,awning,chain:true});
  }
  if(i===258&&!r.level)Object.assign(design,{ink:'#107141',frame:'#21734b'});
  if(!r.level&&(kind==="mosque"||kind==="worship"))Object.assign(design,{base:"#214844",ink:"#ebd8a2",type:"serif",awning:"none"});
  s.base=design.base;s.trim=design.ink;
}
