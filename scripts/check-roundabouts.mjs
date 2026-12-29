import {readFileSync as file} from 'node:fs';
import assert from 'node:assert/strict';
import {trafficCircles,localOneWays,applyCircles} from '../src/roundabouts.js';
import {City} from '../src/city.js';
import {routingTable} from '../src/itinerary.js';

const json=p=>JSON.parse(file(p+'.json'));
const city=new City(json('data/city'));
const rings=[
  [509, 510, 523, 520, 519, 518, 512, 513],
  [766, 768, 769, 771, 770],
  [1226, 1234, 1233, 1229, 1228, 1227],
  [1376, 1377, 1380, 1379, 1378],
  [1471, 1472, 1473, 1474, 8967, 8964],
  [2218, 2219, 2221, 2223, 2222, 2220],
  [3112, 3119, 3123, 3120, 3113, 3116],
  [3786, 3788, 3789, 3796, 3794, 3797],
  [3868, 3870, 3872, 3871],
  [4494, 4499, 4520, 4498, 4538, 4559, 4541],
  [5903, 5907, 5910, 5906, 5904],
  [7794, 7795, 7796, 7797, 7798],
  [8334, 8335, 8340, 8635, 8634, 8341],
  [8817, 8818, 8830, 8829, 8819, 8820],
  [9810, 9811, 9818, 9823, 9822, 9819, 9820, 9821],
  [10326, 10337, 10335, 10336, 10334, 10339, 10340, 10341],
  [10355, 10356, 10357, 10360, 10358, 10359],
  [10835, 10838, 10836, 10837],
  [12073, 12074, 12076, 12075, 12084, 12085, 12086],
  [13328, 14648, 14645, 14644, 13348, 13341, 13342, 13329],
  [16739, 16741, 16742, 16740],
  [16880, 16882, 16886, 16884, 16885, 16883],
  [17335, 17417, 17416, 17415, 17340, 17347, 17345],
  [17521, 17683, 17687, 17686, 17685, 17684, 17681, 17682, 17522],
];
const arcs=new Map(),vertices=new Set(),counts={fixed:0,trips:0,suggestions:0,hub:0,forward:0};
const ids=new Set(trafficCircles.map(r=>r[0]));
assert.equal(ids.size,141);
assert.equal(rings.length,24);
const mock=[];
for(const [id,a,b,osm] of trafficCircles){
  const e=city.edges[id];
  assert.ok(e.a===a&&e.b===b&&e.one&&e.circle&&osm>0);
  mock[id]={a:b,b:a,one:0};
}
applyCircles(mock);
assert.ok(mock.every(e=>!e.one),'changed adjacent streets after geometry update');
// Decimetre coordinates are exact in the compressed graph. Check the
// direction of successive vertices, not only the ends of each long way.
const key=(x,z)=>Math.round(x*10)*1e6+Math.round(z*10);
for(const ring of rings){
  let area=0,entry=false,exit=false;
  for(let i=0;i<ring.length;i++){
    const id=ring[i],e=city.edges[id],p=e.pts;
    assert.ok(e.one&&e.b===city.edges[ring[(i+1)%ring.length]].a);
    if(ids.delete(id))counts.fixed++;
    for(const f of city.adj[e.a])if(!ring.includes(f.id)&&f.kind<5){
      entry||=!f.one||f.b===e.a;
      exit||=!f.one||f.a===e.a;
    }
    for(let j=2;j<p.length;j+=2){
      const a=key(p[j-2],p[j-1]),b=key(p[j],p[j+1]);
      if(a===b)continue;
      assert.ok(!arcs.has(a));
      arcs.set(a,b);vertices.add(a);
      area+=p[j-2]*p[j+1]-p[j]*p[j-1];
    }
  }
  assert.ok(area<0&&entry&&exit,'invalid ring at edge '+ring[0]);
}
assert.equal(ids.size,0);
for(const [id,a,b] of localOneWays){
  const e=city.edges[id];
  assert.ok(e.one&&e.strictOneWay&&!e.circle&&e.a===a&&e.b===b);
  assert.equal(city.names[e.name][0],'Rue Jalal Addine Assayouti');
  const p=e.pts;
  for(let j=2;j<p.length;j+=2){
    const from=key(p[j-2],p[j-1]),to=key(p[j],p[j+1]);
    arcs.set(from,to);vertices.add(from);
  }
}
function inspect(name,p){
  let last;
  for(let i=0;i<p.length;i+=2){
    const v=key(p[i],p[i+1]);
    if(vertices.has(v)){
      if(arcs.get(v)===last)assert.fail(name+' reversed at '+p[i]+','+p[i+1]);
      if(arcs.get(last)===v)counts.forward++;
    }
    last=v;
  }
}
for(const t of json('facades/traversees')){
  const {line}=json('data/network/traversee-'+t.id),p=[];
  let x=0,z=0;
  for(let j=0;j<line.length;j+=2)p.push((x+=line[j])/10,(z+=line[j+1])/10);
  inspect(t.id,p);counts.trips++;
}
const graph=routingTable(file('data/network/routing.bin'),json('data/network/starts'));
for(const road of json('facades/reseau').roads)if(road.route){
  const [a,b,d]=road.route,t=graph.lookup(parseInt(a,36),parseInt(b,36));
  assert.equal(t.metres,d);
  inspect(road.name,t.points);counts.suggestions++;
}
if(process.argv.includes('--all')){
  for(const [i,v] of graph.stops.entries())if(v>=0){
    const hub=parseInt('wl',36),k=graph.stops[hub]===v?parseInt('1fe',36):hub;
    for(const t of [graph.lookup(i,k),graph.lookup(k,i)]){
      inspect(t.id,t.points);counts.hub++;
    }
  }
  assert.ok(counts.hub>=5350);
}
assert.ok(counts.trips>=16&&counts.suggestions>=374&&counts.forward>100);
console.log(counts);
