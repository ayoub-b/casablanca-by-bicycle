import {readFileSync as file} from 'node:fs';
import {strict as assert} from 'node:assert';
import {Walks} from '../src/walks.js';

const g=new Walks(JSON.parse(file('data/walks.json')));
const spawned=new Set();
for(const links of g.cells.values())for(const k of links)spawned.add(k);
const active=(n,i)=>g.links.subarray(g.first[n],g.first[n+1]).includes(i);
const inside=new Set([52821,52822,52823,52824,52825,52894,52895,52896,52897,52898,
  149886,149887,149888,150679,150680,150681,150682]);
let crossings=0,outside=0;
for(let i=0;i<g.a.length;i++){
  const a=g.a[i],b=g.b[i],enabled=active(a,i);
  assert.equal(enabled,active(b,i));
  assert.equal(spawned.has(i),enabled&&!g.over[i]);
  if(g.over[i]){
    assert.ok(enabled);
    crossings++;
  }
  if(inside.has(i)){
    assert.ok(!enabled);
    assert.ok(!g.over[i]);
  }
  const x=g.pts[2*a],z=g.pts[2*a+1];
  if((x>=1225&&x<=1440&&z>=4590&&z<=4700)||
     (x>=-4595&&x<=-4540&&z>=3785&&z<=3930)){
    if(!inside.has(i)){assert.ok(enabled);outside++}
  }
}
assert.ok(crossings>1000&&outside>45);
console.log({blocked:inside.size,crossings,outside});
