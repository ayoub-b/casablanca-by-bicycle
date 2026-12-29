// Regenerate from the verified OpenStreetMap wall segments in the existing
// district data. Keep intact vertices. Never close a gap or move a crossing.
import {readFileSync,writeFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {City,Grid,apart} from '../src/city.js';
import {centralExtension} from '../src/outer-roads.js';
import {Walks} from '../src/walks.js';
const json=name=>JSON.parse(readFileSync('data/'+name+'.json'));
const rim=json('rim'), expected=rim.walls;
delete rim.walls;
const city=new City(json('city'),true,centralExtension(rim).extend);
const corridor=new Grid(45),foot=new Grid(16),rail=new Grid(30);
function segments(pts,fn){
 let u=pts[0],v=pts[1];
 for(let i=2;i<pts.length;i+=2){
   const x=u+pts[i],z=v+pts[i+1];
   fn([u/10,v/10,x/10,z/10],i/2-1);
   u=x;v=z;
 }
}
const add=(g,q)=>g.addSegment(...q,q);
for(const [id,r] of rim.roads.entries())
 segments(r[4],p=>corridor.addSegment(...p,[p,id]));
const walkers=new Walks(json('walks'),rim.walk);
for(let i=0;i<walkers.a.length;i++){
 const a=walkers.a[i]*2,b=walkers.b[i]*2,p=walkers.pts;
 add(foot,[p[a],p[a+1],p[b],p[b+1]]);
}
const [tracks,stops]=json('network/trackwork');
for(const [,,,p] of tracks)segments(p,q=>add(rail,q));
for(const [,,p] of stops)for(let i=0;i<p.length-3;i+=3)add(rail,[p[i]/10,p[i+1]/10,p[i+3]/10,p[i+4]/10]);
const distance=(g,x,z,r)=>{
 let d=r;g.near(x,z,r,q=>d=Math.min(d,apart(x,z,...q)));return d;
};
const lines=[],ids=new Set(),hits=new Set();
let total=0,steps=0,minFoot=10,minRoad=10,edges=0;
for(const [type,id,p]of json('network/verges')){
 if(type!=='W'||id<=0)continue;
 let stretch=[];
 function save(){
   if(stretch.length)lines.push([id,stretch]);
   stretch=[];
 }
 segments(p,([x,z,X,Z])=>{
   const n=Math.ceil(Math.hypot(X-x,Z-z)/.4);
   let close=false;
   const near=new Set();
   let rd=10,fd=10;
   for(let j=0;j<=n;j++){
     const a=x+(X-x)*j/n,b=z+(Z-z)*j/n;
     let center=55;
     corridor.near(a,b,55,([r,index])=>{
       const d=apart(a,b,...r);
       if(d<24)near.add(index);
       center=Math.min(center,d);
     });
     if(center>48)return save();
     close ||= center<22;
     city.streets.near(a,b,17,([e,i])=>{
       rd=Math.min(rd,apart(a,b,e.pts[i-2],e.pts[i-1],e.pts[i],e.pts[i+1])-e.w*.5);
     });
     fd=Math.min(fd,distance(foot,a,b,4));
     if(rd<1.6||fd<1||distance(rail,a,b,4)<3.6||
        city.railed(a,b,3.8)||city.roof(a,b)||city.clearance(a,b,.55)<.55)return save();
   }
   if(!close)return save();
   minFoot=Math.min(minFoot,fd);minRoad=Math.min(minRoad,rd);
   if(!stretch.length)stretch.push(Math.round(x*10),Math.round(z*10));
   stretch.push(Math.round((X-x)*10),Math.round((Z-z)*10));
   edges++;steps+=n+1;total+=Math.hypot(X-x,Z-z);
   ids.add(id);for(const k of near)hits.add(k);
 });
 save();
}
console.log({ways:ids.size,runs:lines.length,segments:edges,roadSegments:hits.size,total,minFoot,minRoad,steps,bytes:JSON.stringify(lines).length});
console.log(lines.filter(w=>w[0]===1364930757));
if(process.argv.includes('--write'))writeFileSync('data/rim.json',JSON.stringify({...rim,walls:lines}));
else assert.deepEqual(expected,lines);
process.exit(0);
