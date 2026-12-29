import {readFileSync as file} from 'node:fs';
import {strict as assert} from 'node:assert';
import {City,Path,apart} from '../src/city.js';
import {Walks} from '../src/walks.js';
import {centralExtension} from '../src/outer-roads.js';
import {trackStops} from '../src/static-tram.js';
const get=k=>JSON.parse(file('data/'+k+'.json','utf8'));
const rim=centralExtension(get('rim')),city=new City(get('city'),true,rim.extend);
const study=city.outerTracks;
const host=city.buildings.filter(b=>{
 const r=b.rings[0],j=r.length>>2<<1;
 return !b.skip&&!b.bare && Math.floor((r[0]+r[j])/236)===26 && Math.floor((r[1]+r[j+1])/236)===17;
});
assert.ok(host.length,'missing shared draw');
const wire=[],centre=[],shelters=[],decks=[],masts=[];
trackStops(city,decks,shelters,masts,(a,b)=>wire.push([a,b]));
assert.equal(decks.length+shelters.length+masts.length+wire.length,0);
study.furnish(city,centre,(a,b)=>wire.push([a,b]));
const faces=[],points=[],tile={ox:3127,oz:2065,room(){},quad(){faces.push(points.splice(0))}};
const put=(tile,x,y,z,nx,ny,nz)=>{
 assert.ok(Math.abs(Math.hypot(nx,ny,nz)-1)<1e-8);
 assert.ok(Math.abs(x-tile.ox)<320&&Math.abs(z-tile.oz)<320);
 points.push([Math.round(x*100)/100,Math.round(y*100)/100,Math.round(z*100)/100,nx,ny,nz]);
};
study.platforms(tile,put,c=>c);
const footprint=faces.filter(f=>f.every(p=>p[1]>=.01&&p[1]<=.27)&&f[0][4]>.95);
const roofs=faces.filter(f=>f.every(p=>p[1]===2.93)&&f[0][4]>.95);
assert.equal(footprint.length,6);assert.equal(roofs.length,5);assert.ok(faces.length<=300);
const track=study.runs.filter(r=>r.route===4).map(r=>new Path(r.pts));
const walks=new Walks(get('walks'),rim.walk),walk=[],W=walks.pts;
for(let i=0;i<walks.a.length;i++){
 const a=walks.a[i]*2,b=walks.b[i]*2;
 if(Math.max(W[a],W[b])<3110||Math.min(W[a],W[b])>3240||Math.max(W[a+1],W[b+1])<2040||Math.min(W[a+1],W[b+1])>2160)continue;
 walk.push([W[a],W[a+1],W[b],W[b+1]]);
}
let road=100,cycle=100,rail=100,clear=100,foot=100,count=0;
for(const f of [...footprint,...roofs])for(let i=0;i<4;i++){
 const a=f[i],b=f[(i+1)%4],m=Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/.1);
 for(let j=0;j<=m;j++){
  const x=a[0]+(b[0]-a[0])*j/m,z=a[2]+(b[2]-a[2])*j/m;
  assert.ok(city.railed(x,z,1.6));assert.ok(!city.roof(x,z));
  clear=Math.min(clear,city.clearance(x,z,5));
  for(const path of track)rail=Math.min(rail,path.project(x,z).d);
  for(const q of walk)foot=Math.min(foot,apart(x,z,...q));
  city.streets.near(x,z,15,([e,i])=>{
    const d=apart(x,z,e.pts[i-2],e.pts[i-1],e.pts[i],e.pts[i+1]);
    road=Math.min(road,d-e.w/2);cycle=Math.min(cycle,d-1.6);
  });
  count++;
 }
}
console.log({tiles:host.length,tris:faces.length*2,roofs:roofs.length,count,road,cycle,rail,clear,foot,walks:walk.length,centre:centre.length,lines:wire.length});
assert.ok(road>.35&&rail>1.8&&cycle>3&&clear>.55&&foot>1);
process.exit(0);
