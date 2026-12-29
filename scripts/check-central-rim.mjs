// Run from the project root. Signed indices are one-based into rim.roads.
// Each case follows a real chain. Shared legs count in both directions.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {City,Path} from '../src/city.js';
import {centralExtension} from '../src/outer-roads.js';
import {Walks} from '../src/walks.js';
import {Finder,toGeo} from '../src/find.js';
import {viewFragment,attachView} from '../src/free-look.js';
const cases=[
  ["17s",1252,[1,2,3,4,5,6,7,8,9,10,11,12]],
  ["1by",530,[-13,-14,-15,-16,-17,-18,-19]],
  ["72",603,[20,21,22,23,24,25,26,27]],
  ["5n",333,[28,29,30,31,32]],
  ["26p",573,[33,34,35,36,37,38,39]],
  ["1q9",1364,[40,41,42,43,44,45,46,47,48,49]],
  ["1za",328,[50,51,52,53,54,55,56,57,58,59]],
  ["1za",312,[60,61,62,63,55,56,57,58]],
  ["wy",381,[64,65,66,67]],
  ["22u",570,[68,69,70,71,72,73,74,75,76,77,78,79]],
  ["1cu",1266,[80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96]],
  ["16f",690,[-97,-98,-99,-100,-101,-102,-103,-104,-105,-106,-107,-108,-109,-110]],
  ["10q",91,[111]],
  ["1ez",587,[112,113,114,115,116,117,118,119]],
  ["hc",410,[120,121,122,123,124]],
  ["2gl",637,[125,126,127,128,129,130,131,132,133,134,135]],
  ["1bg",293,[136,137]],
  ["1ge",633,[138,139,140,141,142,143,144,145,146,147,148,149,150]],
  ["q1",564,[151,152,153,154,155,156,157,158,159,160,161,162,163]],
  ["en",201,[164,165,166]],
  ["1a2",362,[167,168,169,170,171]],
  ["1dg",575,[172,173,174,175,176,177]],
  ["pe",559,[178,179,180,181,182,183,184,185,186,187,188]],
  ["15l",509,[189,190,191,192,193,194]],
  ["16n",543,[195,196,197,198,199,200]],
  ["4g",396,[-201,-202,203,204,205,206,207,208]],
  ["19u",482,[209,210,211,212,213,214,215,216]],
  ["lz",552,[217,218,219,220,221,222,223]],
  ["1ex",568,[224,225,226,227,228,229]],
  ["fm",541,[230,231,232,233,234,235,236,237,238,239]],
  ["17s-back",489,[240,241,242,161,243,244,245,246,247,248,249]],
  ["1by-back",639,[-250,251,252,253,250,19,18,17,16,15,14,13]],
  ["72-back",684,[254,255,256,257,258,259,260,17,16,15,14,13]],
  ["26p-back",672,[261,-262,-263,-264,265,266,267,268,269,270,271]],
  ["1q9-back",1594,[272,273,274,275,276,277,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297]],
  ["1za-back",339,[298,299,300,301,302,303,304,305,306,307,308]],
  ["1za-back",355,[59,298,299,300,301,302,303,304,305,306,307,308]],
  ["wy-back",297,[309,310,311,312,304,305,306,307,308]],
  ["22u-back",377,[313,314,315,-316,-317]],
  ["1cu-back",1039,[318,319,320,-321,-322,-323,324,325,326,327,328,329,-330,331,332,333,334]],
  ["16f-back",829,[335,-336,-337,-338,-339,-340,-341,-342,-343,-344,-345,-346,-347,348,349]],
  ["10q-back",100,[350,351]],
  ["1ez-back",386,[352,353,354,355,356]],
  ["hc-back",420,[357,227,228,229,358]],
  ["2gl-back",1743,[359,360,361,-362,-363,-364,365,366,367,368,369,370,371,372,373,374,375,376,377,378,379,380,381,382,-383,-384,385,386,387,388,-389]],
  ["1bg-back",356,[390,-391,-392,-393,-394]],
  ["1ge-back",762,[395,396,397,398,399,400,401,402,403,404,405,406,-143,-142,-141,-140,-139,-138]],
  ["q1-back",595,[407,-408,-409,241,242,161,243,244,245,246,247,248,249]],
  ["1a2-back",283,[410,411,412]],
  ["1dg-back",808,[413,414,415,416,417,418,419]],
  ["pe-back",631,[420,421,422,423,424,425,426,427,428,429,430,431,432,433,434,435,436]],
  ["15l-back",404,[437,438,439,440,441,442,443,444,445,446]],
  ["16n-back",708,[447,-448,449,450,451,452,453,454,455,456,457]],
  ["4g-back",431,[458,459,460,461,462,463,202,201]],
  ["19u-back",663,[-464,-465,-466,-467,-468,-469,-215,-214,-213,-212,-211,-210,-209]],
  ["lz-back",812,[470,471,472,473,474,475,476,477,478,479,-480,-481,-482,-483,-484]],
  ["1ex-back",140,[358]],
  ["fm-back",317,[485,486,487,488,489,490,491]]];
const read=key=>JSON.parse(readFileSync('data/'+key+'.json'));
const base=read('city'),pack=read('rim');
const src=new Set();
for(const key of read('network/starts').keys)
  for(const [k,w,one,n,p]of read('network/'+key)[0])src.add(JSON.stringify([k,w,one,n,p]));
for(const row of pack.roads)assert.ok(src.has(JSON.stringify(row)),'source road, direction or width changed');
import {parkedCars} from '../src/parking.js';
import {apart} from '../src/city.js';
const extension=centralExtension(pack),city=new City(base,true,extension.extend);
const cars=parkedCars(city,Array.from({length:12},(_,i)=>i));
assert.equal(cars.length,2);
assert.notEqual(cars[0].color,cars[1].color);
assert.ok(!base.nodes&&!base.edges&&!base.buildings);
const sites=city.buildings.filter(b=>b.bakkal);
console.log('bakkal sites',sites.length);
assert.equal(sites.length,6);
let tot=0;
for(const b of sites){
  const r=b.rings[0];let low=1e2,g=0,p=0;
  for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
    const l=Math.hypot(r[i]-r[j],r[i+1]-r[j+1]);
    for(let k=0;k<=Math.ceil(l/.25);k++){
      const s=k/Math.ceil(l/.25),x=r[i]*s+r[j]*(1-s),z=r[i+1]*s+r[j+1]*(1-s);
      assert.ok(city.open(x,z,x,z,1.58),'road clearance');
      assert.ok(!city.railed(x,z,3.8),'rail clearance');
    }
  }
  for(const fine of [true,false]){
    const wall=(t,x,z,X,Z,y,Y,h,seed,style,col)=>{
      assert.ok(!fine);
      assert.ok(Math.hypot(X-x,Z-z)>.049&&Y>y&&Y<=b.h+.01&&y>=0&&col,'depth');
      g+=2;
    }
    const lid=(t,ring,y)=>{assert.ok(!fine);g+=ring.length-2};
    const roof=(t,rings,y)=>{if(!fine)g+=rings[0].length/2-2};
    const flat=(pts,n,c)=>{
      const [u,v,w,U,V,W]=pts.slice(3,9).map((a,i)=>a-pts[i%3]);
      assert.ok((V*w-W*v)*n[0]+(U*v-V*u)*n[2]>.0001);p+=2
    }
    const ledge=(t,x,z,X,Z,nx,nz,y,h,d)=>{
      assert.ok(fine&&Math.hypot(X-x,Z-z)>.05&&h>0&&y>0&&y+h<=b.h+.001);
      p+=6;
    }
    b.bakkal({}, {wall,lid,roof,flat,colour:c=>c,fine},ledge);
  }
  console.log('building',b.h,g,p);tot+=g+p;
}
const saplings=[];
city.bakkalTrees(city,saplings,[],[1,2,3,4]);
for(const t of saplings)city.addSolid(t.x,t.z,t.x+.01,t.z,.28);
console.log({tot,saplings:saplings.length});

const stalls=city.buildings.filter(b=>b.selk);
assert.equal(stalls.length,13);
let market=0;
for(const b of stalls){
 for(const fine of [true,false]){
  const wall=(t,x,z,X,Z,y,Y,h,seed,style,col)=>{
   assert.ok(!fine&&Math.hypot(X-x,Z-z)>.049&&Y>y&&Y<=5.82&&y>=0&&col);
   assert.ok(city.open(x,z,X,Z,.9));
   market+=2;
  }
  const lid=(t,ring,y)=>{assert.ok(!fine&&y>=0&&y<=5.82);market+=ring.length-2};
  const flat=(pts,n,c)=>{assert.ok(fine&&pts.every(Number.isFinite)&&pts.length===12);market+=2};
  b.selk({}, {wall,lid,flat,colour:c=>c,fine});
 }
}
console.log('Souk Selk',market);assert.ok(market<2200);

// Exercise the actual stock and collision hooks before the road and walk probes.
const racks=[],carts=[],visitors=[];
city.selkStalls(city,racks,carts);
city.selkShoppers(city,p=>{visitors.push(p);return p});
console.log('market activity',racks.length,carts.length,visitors.length);
assert.equal(racks.length,6);
assert.equal(carts.length,1);
assert.equal(visitors.length,18);
for(const [i,p]of visitors.entries()){
  assert.ok(p.market&&p.who>=0&&p.who<8&&Number.isFinite(p.yaw));
  if(p.companion)assert.equal(p.companion.companion,p);
  for(const other of visitors.slice(0,i))
    assert.ok(Math.hypot(p.x-other.x,p.z-other.z)>.8);
}
const find=new Finder(city);
assert.equal(city.atlas,undefined);
let count=0,length=0,sampled=0;
const ends=new Map();
for(const [id,metres,segments]of cases){
  const coords=[];
  for(const key of segments){
    const [,,one,,line]=pack.roads[Math.abs(key)-1];
    if(key<0)assert.ok(!one,id+' reverse on one-way');
    let x=0,z=0;
    const points=[];
    for(let i=0;i<line.length;i+=2){
      x+=line[i];z+=line[i+1];points.push([x/10,z/10]);
    }
    if(key<0)points.reverse();
    if(coords.length)assert.deepEqual(points.shift(),coords.slice(-2),id+' discontinuity');
    coords.push(...points.flat());
  }
  const track=new Path(Float32Array.from(coords));
  assert.ok(Math.abs(track.length-metres)<1,id+' length');
  const end=coords.slice(-2).join(',');
  if(id.endsWith('-back'))assert.ok(ends.delete(coords.slice(0,2).join(',')),id+' return start');
  else {count++;ends.set(end,id)}
  const steps=Math.ceil(track.length*2);
  for(let i=0;i<=steps;i++){
    const {x,z,dx,dz}=track.at(i*track.length/steps);
    const hit=city.nearestStreet(x,z,e=>e.kind<=4,30);
    assert.ok(hit&&hit.d<.15,id+' pavement missing');
    const {edge:e,s}=hit;
    if(e.one&&s>1&&s<e.len-1){
      const road=e.path.at(s);
      assert.ok(road.dx*dx+road.dz*dz>0,id+' wrong way');
    }
    for(const o of [0,Math.min(1.6,e.w*.25)]){
      const u=x-dz*o,v=z+dx*o;
      assert.ok(city.clearance(u,v,1.2)>=.6&&!city.roof(u,v)&&!city.inSea(u,v),id+' obstacle');
    }
    if(i===steps>>1){
      const hash=viewFragment(...toGeo(x,z),Math.atan2(dx,-dz),{yaw:.1,up:.03},'first');
      const view=find.point(hash.slice(1));attachView(view,hash,city);
      assert.ok(view.arrival&&Math.hypot(view.arrival.x-x,view.arrival.z-z)<.01,id+' share link');
    }
    sampled++;
  }
  length+=metres;
}
assert.equal(count,30);
for(const [end,id]of ends){
  const [x,z]=end.split(',').map(Number);
  const road=city.nearestStreet(x,z,e=>e.id<30141,30);
  assert.ok(road&&road.d<.1,id+' missing return');
}
console.log({outbound:count,returns:cases.length-count,alreadyCentral:ends.size,length,sampled});
if(process.argv.includes('--walks')){
  const data=read('walks'),old=new Walks(data),walks=new Walks(data,extension.walk);
  assert.ok(walks.a.length>old.a.length);
  for(const key of ['a','b','pts','first','over','links']){
    const used=key==='links'?old.first.at(-1):old[key].length;
    for(let i=0;i<used;i++)assert.equal(old[key][i],walks[key][i],key);
  }
  const source=new Walks(data,pack.walk);
  let moved=0,foot=100;
  for(let i=0;i<walks.pts.length;i+=2){
    const shift=Math.hypot(source.pts[i]-walks.pts[i],source.pts[i+1]-walks.pts[i+1]);
    if(shift>0)moved++;
    assert.ok(shift<1.21);
  }
  assert.equal(moved,6);
  for(const {x,z,dx,dz}of city.outerParking){
    assert.ok(!city.railed(x,z,5));
    for(let i=0;i<walks.a.length;i++){
      const a=walks.a[i]*2,b=walks.b[i]*2,p=walks.pts;
      if(Math.min(p[a],p[b])>x+7||Math.max(p[a],p[b])<x-7)continue;
      for(let j=-10;j<=10;j++)foot=Math.min(foot,apart(x+dx*j/5,z+dz*j/5,p[a],p[a+1],p[b],p[b+1]));
    }
  }
  assert.ok(foot>1.65);
  console.log({moved,foot});
  let steps=0,metres=0;
  for(let i=old.a.length;i<walks.a.length;i++){
    const a=walks.a[i]*2,b=walks.b[i]*2,p=walks.pts;
    assert.ok(a>=old.pts.length&&b>=old.pts.length&&a!==b&&!walks.over[i]);
    const d=walks.length(i),n=Math.ceil(d/.25);
    metres+=d;
    for(let k=0;k<=n;k++){
      const x=p[a]+(p[b]-p[a])*k/n,z=p[a+1]+(p[b+1]-p[a+1])*k/n;
      assert.ok(city.clearance(x,z,.44)>=.44&&!city.roof(x,z)&&!city.railed(x,z,2)&&
        !city.inSea(x,z)&&city.open(x,z,x,z,.31),'blocked pavement '+i);
      steps++;
    }
  }
  console.log({links:walks.a.length-old.a.length,steps,metres});
}
process.exit(0);
