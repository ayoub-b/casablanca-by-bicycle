import {cobbled} from '../src/lane-paint.js';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {City} from '../src/city.js';
import {linkDistrict,localWalks} from '../src/atlas.js';
import {markCrossings} from '../src/road-crossings.js';
import {observedWall} from '../src/observed-blocks.js';
import {corridor} from '../src/network.js';

const json=name=>JSON.parse(readFileSync('data/'+name+'.json','utf8'));
const get=key=>json('network/'+key),db=get('starts'),raw=json('city');
linkDistrict(raw,{parts:db.keys.map(get),shore:get('shore'),profiles:get('profiles'),
  estates:get('west'),verges:get('verges'),trackwork:get('trackwork'),path:[[0,0,24000]]});
const city=new City(raw),walks=json('walks'),original=walks.zebra.length;
const geometry=()=>[city.edges.length,city.walls.length,city.buildings.length];
const before=geometry(),count=city.crossings.length;
const paint=localWalks(city,walks).zebra.slice(original);
assert.deepEqual(before,geometry());
assert.equal(paint.length,848);
assert.equal(city.crossings.length-count,paint.length*2);
const marked={zebra:[]};
markCrossings(city,marked,false);
assert.equal(marked.zebra.length,266);
const centres=[],existing=walks.zebra.slice(0,original).map(([a,b,c,d])=>[(a+c)/20,(b+d)/20]);
for(const [u,v,a,b] of paint){
  const x=(u+a)/20,z=(v+b)/20;
  assert.ok(!centres.some(([X,Z])=>Math.hypot(X-x,Z-z)<2.7));
  assert.ok(!existing.some(([X,Z])=>Math.hypot(X-x,Z-z)<2.7));
  centres.push([x,z]);
  const span=Math.hypot(u-a,v-b)/10;
  assert.ok(span>4.1&&span<21);
  for(let j=0;j<=8;j++){
    const t=j/8,X=(t*u+(1-t)*a)/10,Z=(t*v+(1-t)*b)/10;
    assert.ok(city.clearance(X,Z,.6)>=.5&&!city.inSea(X,Z),[X,Z].join());
  }
}
let starts=0,max=0;
for(let i=0;i<db.starts.length;i++){
  const path=corridor(db,'route-'+i.toString(36)).path;
  const total=centres.filter(([a,b])=>path.some(([x,z,r])=>(a-x)**2+(b-z)**2<(r+24)**2)).length;
  if(total)starts++;
  max=Math.max(max,total);
}
const blocks=city.buildings.filter(b=>b.observed);
assert.deepEqual(blocks.filter(b=>!b.frontage).map(b=>b.observed).sort(),
  ['gable','gable','gable','shops','yard','yard']);
const observed={};
let streetMetres=0,panels=0,bands=0;
for(const b of blocks){
  if(b.frontage){
    observed[b.observed]=(observed[b.observed]||0)+1;
    assert.equal(b.h,b.frontage[3]/10);
  }else assert.equal(b.h,b.observed==='yard'?6.6:16.7);
  assert.equal(b.style,b.observed==='yard'?4:2);
  const r=b.rings[0],faces=[];
  let area=0;
  for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)
    area+=r[j]*r[i+1]-r[i]*r[j+1];
  const tools={colour:c=>c,wall:(_,x,z,X,Z,lo,hi,h,seed,style,paint)=>{
    const length=Math.hypot(X-x,Z-z);
    assert.ok(length>.05&&hi>lo&&seed<128&&paint.startsWith('#'));
    faces.push({style,seed,length,lo,hi});
  }};
  for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
    const a=area>0?j:i,c=area>0?i:j;
    const start=faces.length;
    const covered=observedWall(b,null,r[a],r[a+1],r[c],r[c+1],tools,()=>{
      if(b.frontage)bands++;
    });
    if(b.frontage){
      assert.ok(covered);
      const length=Math.hypot(r[a]-r[c],r[a+1]-r[c+1]);
      const base=faces.slice(start).filter(f=>!f.lo).reduce((s,f)=>s+f.length,0);
      assert.ok(Math.abs(length-base)<.002,'Incomplete base on '+b.frontage);
    }
  }
  if(b.frontage){
    panels+=faces.length;
    streetMetres+=faces.filter(f=>f.seed>=32).reduce((s,f)=>s+f.length,0);
  }else if(b.observed==='shops'){
    const retail=faces.filter(f=>f.seed>=48);
    assert.equal(retail.length,14);
    assert.ok(retail.reduce((s,f)=>s+f.length,0)>206);
  }else if(b.observed==='gable'){
    assert.equal(faces.length,2);
    assert.ok(faces.every(f=>f.style===7&&f.lo===0));
  }else assert.ok(faces.some(f=>f.lo===0&&f.hi===2.4&&f.length>70));
}
assert.deepEqual(observed,{row:9,corner:2,hall:3,arches:1,ribbon:1,flats:1,sandstone:2,rose:1,club:5,
  slats:2,archedgate:1,cornermarket:1,strip:18,rosebay:7,gallery:1,roses:1,brick:3,
  plain:15,civic:1,office:1,lintels:4,loges:1,works:3,stall:5,towers:1,
  oriel:5,florist:1,salon:2,redwings:1,bank:1,piers:1,frames:1,bazaar:1,campus:1,
  squares:8,courses:4,arcade:6,gableEnd:1});
assert.ok(streetMetres>1500);
console.log({paint:paint.length,explicit:marked.zebra.length,starts,max,blocks:blocks.length,
  streetMetres:Math.round(streetMetres),panels,bands});
process.exit(0);

const asphalt=new Set();
for(const e of city.edges)if(e.w<4.6&&e.kind<5&&!cobbled(city,e)){
  assert.ok(e.one&&e.w===4.5&&e.kind<=2);
  asphalt.add(city.names[e.name][0]);
}
assert.deepEqual([...asphalt].sort(),['Boulevard Al Joulane','Boulevard Chouhada','Boulevard de Bouskoura']);
assert.ok(cobbled(city,{kind:5,w:6}));
assert.ok(cobbled(city,{kind:3,w:4.5,one:1}));
