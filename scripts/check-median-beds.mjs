import {Walks} from '../src/walks.js';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {City,apart,Grid} from '../src/city.js';
import {linkDistrict,localWalks} from '../src/atlas.js';
import {trackwork,trackStops} from '../src/static-tram.js';
import {moods} from '../src/mood.js';
const json=name=>JSON.parse(fs.readFileSync('data/'+name+'.json'));
const read=key=>json('network/'+key);
const {keys}=read('starts'),data=json('city'),path=[[0,0,35000]];
linkDistrict(data,{parts:keys.map(read),shore:read('shore'),path,profiles:read('profiles'),estates:read('west'),verges:read('verges'),trackwork:trackwork(read('trackwork'),path)});
const city=new City(data);
trackStops(city,[],[],[],()=>{});
moods(city); city.walks=new Walks(localWalks(city,json('walks')));
import {medianBeds}from'../src/median-beds.js';
import {Flat}from'../src/kit.js';
const kerb=new Flat();let count=0,length=0,tri=0,road=99,zebra=99,entrance=99,bad=0;
const grid=new Grid(20);for(const q of city.walks.zebra)grid.addSegment(...q,q);
const f=kerb.ribbon;
kerb.ribbon=function(pts,w,...other){
 ++count;let len=0,mn=99,zeb=99,wire=false,roof=false,feet=99;
 for(let j=2;j<pts.length;j+=2){
  let x=pts[j-2],z=pts[j-1],dx=pts[j]-x,dz=pts[j+1]-z,L=Math.hypot(dx,dz);len+=L;
  for(let k=0;k<=Math.ceil(L*4);k++){
   let t=k/Math.ceil(L*4),u=x+t*dx,v=z+t*dz;
   city.streets.near(u,v,15,([e,i])=>{if(e.kind>6)return;let p=e.pts,d=apart(u,v,p[i-2],p[i-1],p[i],p[i+1])-w-e.w/2;if(e.kind<5)mn=Math.min(mn,d);else feet=Math.min(feet,d)});
   grid.near(u,v,10,q=>zeb=Math.min(zeb,apart(u,v,...q)-w));
   wire||=city.railed(u,v,w+2.32);roof||=!!city.roof(u,v);
  }
 }
 f.call(this,pts,w,...other);
 if(mn<.2||wire||zeb<1||feet<.1||roof)bad++;
 road=Math.min(mn,road);length+=len;zebra=Math.min(zeb,zebra);entrance=Math.min(feet,entrance);
}
medianBeds(city,kerb);
const bytes=kerb.geos('along').reduce((n,[p])=>{tri+=p.index.count/3;return n+p.index.array.byteLength+Object.values(p.attributes).reduce((sum,k)=>sum+k.array.byteLength,0)},0);
console.log({count,length,tri,road,zebra,entrance,bad,bytes});
assert.equal(count,20);
assert.equal(bad,0);
assert.ok(length>1434 && length<1435);
assert.ok(tri<=78 && bytes<=2828);
// The near half of the carriageway pair should never be enough on its own.
const partial={streets:{near(x,z,r,visit){
  let first;
  city.streets.near(x,z,r,([e])=>{
    if(!first && e.one && e.kind<=3)first=e;
  });
  if(first)visit([first]);
}}};
medianBeds(partial,{ribbon(){assert.fail('Unpaired median')}});
process.exit(0);
