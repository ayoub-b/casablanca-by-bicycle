// node scripts/check-facade-details.mjs
import assert from 'node:assert/strict';
import {facadeDetails,indexDetail} from '../src/facade-details.js';

function bytes(g){
  return Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,g.index?.array.byteLength||0);
}
let raw=0,indexed=0,bytesBefore=0,bytesAfter=0;
for(const [name,g] of Object.entries(facadeDetails())){
  const before=bytes(g),count=g.attributes.position.count;
  const attrs={...g.attributes};
  assert.equal(g.index,null);
  indexDetail(g);
  assert.equal(g.index.count,count,name);
  assert.ok(g.index.array instanceof Uint16Array);
  assert.ok(bytes(g)<before,name);
  const decoded=g.toNonIndexed();
  assert.deepEqual(Object.keys(decoded.attributes),Object.keys(attrs));
  for(const [key,a] of Object.entries(attrs)){
    const b=decoded.attributes[key];
    assert.equal(b.itemSize,a.itemSize,name);
    assert.equal(b.normalized,a.normalized,name);
    assert.deepEqual(new Uint8Array(b.array.buffer),new Uint8Array(a.array.buffer),name+' '+key);
  }
  const n=g.attributes.position.count;
  console.log(name,count,'to',n,'vertices,',count/3,'triangles');
  raw+=count;indexed+=n;bytesBefore+=before;bytesAfter+=bytes(g);
}
assert.ok(indexed/raw<.7);
assert.ok(bytesAfter/bytesBefore<.75);
console.log('Vertices',raw,indexed,'bytes incl. indices',bytesBefore,bytesAfter);
// The idle loader in kit.js owns a MessageChannel.
process.exit(0);
