import {surveyOuterHeight} from './peripheral-fronts.js';
import {identifyFront} from './front-records.js';
import {observedHeight} from './observed-blocks.js';
import {shoppingRows} from './shopping-rows.js';
// FAR. The long bars and the short frontage lots stand in different rows.
// Set a common eave for adjoining parts of one street wall. These heights
// are visual estimates in 3.2 m storeys, not surveyed altitudes. Each run
// is guarded by its first corner. No named address or footprint changes.
const rises = new Map();
function row(first,last,x,z,h,form){
  for(let id=first;id<=last;id++)rises.set(id,{first,x,z,h,form});
}
row(8602,8602,848,-238,33,1);
row(12231,12231,1419,-165,26.6,3);
row(23219,23222,588,-176,26.6,1);
row(23224,23225,698,-217,26.6,3);
row(23226,23226,629,-210,26.6,3);
row(23227,23228,616,-210,23.4,1);
row(23229,23230,575,-208,23.4,1);
row(23246,23247,758,-214,29.8,2);
row(23249,23250,723,-214,23.4,2);
row(23251,23252,735,-175,23.4,1);
row(23254,23256,772,-180,26.6,1);
row(23257,23257,866,-183,29.8,3);
row(23258,23258,893,-183,29.8,3);

export function axisHeight(b,index){
  const front=identifyFront(b);
  if(front){
    b.front=front;
    b.originalEave=b.h;
    return (b.style===1?4.4:3.9) + 3.2*front[9];
  }
  const observed=observedHeight(b);
  if(observed!==undefined)return observed;
  const outer=surveyOuterHeight(b);
  if(outer!==undefined)return outer;
  const run=rises.get(index);
  if(!run||b.style!==1||b.color||b.bare||b.skip||b.h<=13||b.h>=run.h)return b.h;
  const r=b.rings[0];
  if(Math.abs(r[0]-run.x)>1+(index-run.first)*17||Math.abs(r[1]-run.z)>7)return b.h;
  // Keep the original number of random draws for air conditioners. They
  // share a stream with café tables placed later in buildBuildings.
  b.originalEave=b.h;
  b.officeForm=run.form;
  return run.h;
}

// Carte.ma studies, from the street outwards. 1 ribbon windows, 2 vertical
// brise-soleil, 3 open concrete grid, 4 projecting apartment galleries,
// 5 paired loggias, 6 Art Deco, 7 shaded residential bays, 8 shops with
// roller shutters above. Repeated entries weight the mix on each road.
// All wings share one choice so the cornices continue through the bends.
const streets={
  'mohammed-v':       ['66664','f6f1e4 e8dfce f2e7d3 ebd0b5 f6f2ec'],
  far:                ['1113234','e7e5df e2dacb f0ede2 cbc1ae'],
  anfa:               ['145432','ede9df f2f0e9 d7c7ae dec9b2 e0dfda'],
  zerktouni:          ['441532','edeae1 f4f2ee e5dfd1 f5ede2 d9c3aa'],
  abdelmoumen:        ['132344','f1ece2 dbd8d0 f5f3ed e5d9c2'],
  'hassan-ii':        ['662235','f4f0e8 e3dccf e9d2b6 d9bb97'],
  roudani:            ['134544','f3f1e9 e5dcd0 edede5 c6b8a6'],
  'moulay-youssef':   ['74475','f5f2eb f1eee8 e6cc9f f4f0e9'],
  'mohammed-vi':      ['8848','efede3 e5ddce d3b99a f4eee2'],
  ghandi:             ['17754','f5f1eb eeece7 e9e4d8 f6f2eb'],
  anoual:             ['44578','f2f0ea e6dbca f3e8de e7e3dd'],
  'el-fida':          ['58848','ebe3d5 ecdabe dcc1a4 e5dfd4'],
  resistance:         ['84564','e6d9c1 ebe4d4 b59179 e2dcd2'],
  yacoub:             ['45478','eae4d7 f3f0e8 d8c09a c09e83'],
  bordeaux:           ['45641','eee7db ecc9b5 f0e4cd e2d8c6'],
  fes:                ['778','efe3cd eeeadf e2c7af f6f4f0'],
  'al-qods':          ['8875','f1e7d8 e5d4bd d8aea0 e1c299'],
  panoramique:        ['775','f9f6ec e7d4be f2ebe1 e8e4de'],
  khattabi:           ['774','f6f0e6 efe6d6 f6f5f0 e9ddc9'],
  'sidi-abderrahmane':['745','f6f4ee f1dfc4 f2ece3 e4d3bc']
};
for(const entry of Object.values(streets))entry[1]=entry[1].split(' ').map(hex=>'#'+hex);

export function streetFinish(city,b){
  if(!city.axisAt||b.bare||b.color||b.skip||b.upperWalls||b.storefronts||
    (b.style!==1&&b.style!==2&&b.style!==3&&b.style!==5))return;
  const r=b.rings[0];
  if(b.front){
    const type=b.front[11], form={glass:3,ribbon:1,piers:2,arches:6,deco:6,flats:7,plain:7,loggia:5}[type];
    return {form,paint:b.front[12]};
  }
  if(b.style===2&&city.atlas?.network){
    const row=streetside.get(frontKey(Math.round(r[0]*10),Math.round(r[1]*10)));
    if(row&&row[0]===Math.round(r[1]*10)&&row[1]===b.seed*256)
      return {form:row[2],paint:row[3],market:true,street:row};
  }
  let axis=city.axisAt(r[0],r[1],31);
  if(!axis&&r.length>=6){
    const j=r.length>>2<<1;
    axis=city.axisAt(r[j],r[j+1],31);
  }
  const spec=axis&&(axis.finish||streets[axis.id]);
  if(!spec)return;
  const [mix,palette]=spec;
  let form=Number(mix[Math.floor(b.seed*127)%mix.length]);
  if(b.style===3)form=1+Math.floor(b.seed*47)%3;
  else if(form<=3&&b.h<12)form=axis.family==='market'?8:7;
  else if(form===6&&b.style!==1)form=4;
  if(b.officeForm)form=b.officeForm;
  return {form,market:axis.family==='market',paint:b.officeForm?palette[(form-1)%palette.length]:palette[Math.floor(b.seed*97)%palette.length]};
}

// On trading streets convert residential ground floors facing
// the avenue, leaving side alleys, back courts and mapped addresses alone.
export function retailFront(city,b,x,z,X,Z,length,street){
  if(street)return length>=5.2 && (Z-z)*street[4]-(X-x)*street[5]>length*.72;
  if(length<5.2||b.h<5.5||b.seed*7%1>.35)return false;
  const a=(x+X)*.5,c=(z+Z)*.5;
  const edge=city.nearestStreet(a,c,e=>e.axis?.family==='market',30);
  if(!edge||edge.d<3)return false;
  return (edge.x-a)*(Z-z)-(edge.z-c)*(X-x)>edge.d*length*.72;
}

// Front elevations interpreted from the forward and lateral views at
// 3001698 (Grande Ceinture), 001630 (Guédira) and 2000887 (Georges).
// First vertex and seed identify the lot, final pair points to the road.
// Keep the retail treatment off party walls and back courts.
const frontKey=(x,z)=>x*1048576+z;
const streetside=new Map([
  [57648,[13428,102,8,'#ede3ce',-.156,.988]],
  [57485,[13537,54,8,'#d9c6ae',-.156,.988]],
  [57350,[13462,143,7,'#eee8dc',-.156,.988]],
  [57346,[13469,248,8,'#d3a18a',-.156,.988]],
  [57218,[13472,157,8,'#ecddbe',-.156,.988]],
  [57701,[13952,177,5,'#eddcc2',.156,-.988]],
  [36238,[47903,114,8,'#cd9585',.588,.809]],
  [-65074,[47340,63,8,'#f5ebdf',-.588,-.809]],
  [-65408,[46884,25,5,'#f2ede8',.809,-.588]],
  [-65252,[46875,128,8,'#eaddce',-.588,-.809]]
].map(([x,row])=>[frontKey(x,row[0]),row]));
// Extend the same guarded street treatment to the photographed shopping
// stretches. Keep the existing trim buffer and narrow upper shutters.
const finishes={
  shops:['78785',['#eddabc','#f1e9da','#daa08d','#f7f0e2']],
  market:['8887',['#ecd1a3','#e5b391','#efe3c9']],
  avenue:['457',['#f6efe0','#ede0ca','#d9cdb9']],
  trade:['877',['#cfbca3','#ebe1cb','#bfa98f']]
};
for(const [x,z,seed,nx,nz,,use]of shoppingRows){
  const [mix,palette]=finishes[use];
  const key=frontKey(x,z);
  if(!streetside.has(key))streetside.set(key,[z,seed,+mix[seed%mix.length],
    palette[(seed*13)%palette.length],nx/100,nz/100]);
}
