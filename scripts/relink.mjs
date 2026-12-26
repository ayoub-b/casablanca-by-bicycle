// Rebind the surveyed exits to the same pavement segments after a walks bake.
// Node and link numbers can change, even far from new districts.
import {readFileSync,writeFileSync} from 'node:fs';
import {Walks} from '../src/walks.js';
import {approaches} from '../src/approaches.js';
const read=p=>new Walks(JSON.parse(readFileSync(p)));
const old=read(process.argv[2]),now=read('data/walks.json');
function key(w,i,j){return [w.pts[2*i],w.pts[2*i+1],w.pts[2*j],w.pts[2*j+1]].join(',')}
const links=new Map(approaches.map(row=>{
  const [,,,,i,a]=row,b=old.a[i]===a?old.b[i]:old.a[i];
  return [key(old,a,b),null];
}));
for(let i=0;i<now.a.length;i++)if(!now.over[i]){
  const a=now.a[i],b=now.b[i];
  if(links.has(key(now,a,b)))links.set(key(now,a,b),[i,a]);
  if(links.has(key(now,b,a)))links.set(key(now,b,a),[i,b]);
}
for(const row of approaches) {
  const [,,,,i,a]=row,b=old.a[i]===a?old.b[i]:old.a[i];
  const q=links.get(key(old,a,b));
  if(!q)throw Error('Survey changed for '+row[0]);
  [row[4],row[5]]=q;
}
const file='src/approaches.js';
writeFileSync(file,readFileSync(file,'utf8').split('[\n')[0]+'[\n  '+approaches.map(row=>JSON.stringify(row)).join(',\n  ')+'\n];\n');
