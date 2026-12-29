import {strict as assert} from 'node:assert';
import {readFileSync as file} from 'node:fs';
import {selectVerges,vergeDetail} from '../src/verges.js';
import {plantBorders} from '../src/planted-borders.js';
import {City} from '../src/city.js';
import {linkDistrict} from '../src/atlas.js';
import {corridor} from '../src/network.js';

const read=k=>JSON.parse(file('data/network/'+k+'.json','utf8'));
const db=read('starts'),all=read('verges'),raw=JSON.parse(file('data/city.json','utf8'));
linkDistrict(raw,{parts:db.keys.map(read),shore:read('shore'),profiles:read('profiles'),
  estates:read('west'),path:[[0,0,24000]]});
const original=new City(raw);
const ids=new Set(),counts={};
let length=0;
for(const [k,id,p]of all){
  assert(Number.isInteger(id)&&id!==0);
  assert('SFTKWDPG'.includes(k));
  ids.add(id);counts[k]=(counts[k]||0)+1;
  if('PGDK'.includes(k)){
    for(const ring of p)assert(ring.length>=6&&ring.length%2===0&&ring.every(Number.isFinite));
    continue;
  }
  let x=0,z=0;
  for(let i=0;i<p.length;i+=2){
    const scale=k==='S'?.5:.1;
    const dx=p[i]*scale,dz=p[i+1]*scale;
    const d=i?Math.hypot(dx,dz):0,n=Math.max(1,Math.ceil(d*2));
    length+=d;
    for(let j=1;j<=n;j++){
      const a=x+dx*j/n,b=z+dz*j/n;
      assert(original.clearance(a,b,.51)>=.5&&!original.inSea(a,b)&&!original.roof(a,b)
        &&original.open(a,b,a,b,.15),'Conflict on '+id);
    }
    x+=dx;z+=dz;
  }
}
function garden(rows){
  let x=0,z=0;
  return rows.map(p=>{
    const a=[];
    for(let i=0;i<p.length;i+=2)a.push(x+=p[i],z+=p[i+1]);
    return a;
  });
}
const start=garden(raw.garden);
const survey=([x,z],counts)=>{
  const rows=Array.from({length:7},()=>[]);
  const site={atlas:{path:[[x,z,300]],styles:[]},walls:[],south:[],ground:{green:[],plaza:[],dirt:[]}};
  plantBorders(site,rows);
  assert.deepEqual(rows.map(a=>a.length),counts);
  for(const row of rows)for(const [a,b]of row){
    const u=a/2,v=b/2;
    assert.ok(original.open(u,v,u,v,.32)&&!original.roof(u,v)&&!original.inSea(u,v));
  }
  let span=0;
  for(const [,line]of site.walls){
    let a=line[0]/10,b=line[1]/10;
    for(let i=2;i<line.length;i+=2){
      const u=a+line[i]/10,v=b+line[i+1]/10;
      assert.ok(original.open(a,b,u,v,1.5));
      const n=Math.ceil(Math.hypot(u-a,v-b)*2);
      for(let j=0;j<=n;j++){
        const X=a+(u-a)*j/n,Z=b+(v-b)*j/n;
        assert.ok(original.clearance(X,Z,1)>=.95&&!original.roof(X,Z)&&!original.inSea(X,Z));
      }
      span+=Math.hypot(u-a,v-b);
      a=u;b=v;
    }
  }
  return Math.round(span);
};
assert.equal(survey([-4614.9,-149.7],[0,12,45,0,0,0,0]),183);
assert.equal(survey([-5681.8,4561.9],[11,2,0,0,0,0,42]),149);
assert.equal(survey([-6062.9,5122.8],[4,0,0,0,0,0,13]),0);
assert.equal(survey([4431.1,1179.4],[0,5,0,0,0,3,0]),0);
assert.equal(survey([4955.1,3898.7],[0,0,0,0,0,0,0]),110);
assert.equal(survey([11165.5,-421.1],[4,9,0,0,0,0,0]),177);
assert.equal(survey([11959.8,-2276.4],[0,0,0,0,0,0,0]),88);
assert.equal(survey([-6046,5696],[0,10,0,0,0,2,0]),0);
assert.equal(survey([-5923.6,3110.7],[0,10,0,0,0,5,0]),0);
assert.equal(survey([3392.5,2862.8],[0,0,11,0,0,0,0]),0);
assert.equal(survey([12276.4,-2899.4],[0,7,0,0,0,3,0]),0);
assert.equal(survey([4312.1,4368],[0,0,0,0,0,8,0]),0);
vergeDetail(raw,all);
const after=garden(raw.garden);
for(const [i,p]of start.entries())assert.deepEqual(p,after[i].slice(0,p.length));
assert.equal(after[6].length-start[6].length,2*(counts.S+42+13));
const roads=new Set(),stops=db.starts.filter(([key],i)=>{
  const area=corridor(db,'route-'+i.toString(36));
  if(!selectVerges(all,area.path).length)return false;
  roads.add(key);return true;
});
assert.ok(roads.size>=440&&stops.length>=2351);
console.log({counts,ids:ids.size,wallMetres:Math.round(length),roads:roads.size,stops:stops.length});
process.exit(0);
