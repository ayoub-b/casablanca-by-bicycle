// One conservative bounding circle per occupied 128 m cell. An object's
// complete polyline fits inside the radius, including the swath's margin.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const root=new URL('../data/network/',import.meta.url);
const read=k=>JSON.parse(fs.readFileSync(new URL(k+'.json',root)));
const cells=new Map();
function add(x,z,points,padding){
  const u=Math.round(x/128),v=Math.round(z/128),key=u*65536+v;
  let row=cells.get(key);
  if(!row)cells.set(key,row=[u,v,0,0]);
  row[3]++;
  for(let i=0;i<points.length;i+=2)
    row[2]=Math.max(row[2],Math.ceil(Math.hypot(points[i]-u*128,points[i+1]-v*128)+padding)+1);
}
for(const id of read('starts').keys){
  const [roads,houses,,,,fitted=[]]=read(id);
  for(const [k,,,,line] of roads){
    const pts=[];
    let x=0,z=0;
    for(let i=0;i<line.length;i+=2)pts.push(x+=line[i]/10,z+=line[i+1]/10);
    add((pts[0]+x)/2,(pts[1]+z)/2,pts,k<=2?70:k<5?0:-65);
  }
  for(const [plots,pad] of [[houses,45],[fitted,10]])for(const [,,,[ring]] of plots){
    const x=ring[0]/10,z=ring[1]/10;add(x,z,[x,z],pad);
  }
}
const data=Buffer.alloc(cells.size*8);let j=0;
for(const [,row] of [...cells].sort(([a],[b])=>a-b))for(const n of row){data.writeInt16LE(n,j);j+=2}
const file=new URL('via.bin',root);
if(process.argv.includes('--write'))fs.writeFileSync(file,data);
assert.ok(fs.readFileSync(file).equals(data),'Rebuild via.bin with --write');
console.log({cells:cells.size,bytes:data.length});
