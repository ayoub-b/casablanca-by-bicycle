import {strict as assert} from 'node:assert';
import {readFileSync as file} from 'node:fs';
import {selectVerges,vergeDetail} from '../src/verges.js';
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
vergeDetail(raw,all);
const after=garden(raw.garden);
for(const [i,p]of start.entries())assert.deepEqual(p,after[i].slice(0,p.length));
assert.equal(after[6].length-start[6].length,2*counts.S);
const roads=new Set(),stops=db.starts.filter(([key],i)=>{
  const area=corridor(db,'route-'+i.toString(36));
  if(!selectVerges(all,area.path).length)return false;
  roads.add(key);return true;
});
assert.ok(roads.size>=440&&stops.length>=2351);
console.log({counts,ids:ids.size,wallMetres:Math.round(length),roads:roads.size,stops:stops.length});
process.exit(0);
