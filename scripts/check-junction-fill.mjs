// Run from the repository root with node scripts/check-junction-fill.mjs.
import assert from 'node:assert/strict';
import {Path} from '../src/city.js';
import {Flat} from '../src/kit.js';

// Compare the actual Float32 perimeter with the original 12-sided fan,
// then verify that every internal edge cancels and the winding faces up.
for (const [x,z,r] of [[0,0,8],[-4186.11,1301.42,.64],[5601.6,2764.29,11.38]]) {
  const shape=new Flat();
  shape.disc(x,z,r,12,true);
  const b=shape.bin(x,z),p=b.p.done(),a=b.a.done(),idx=b.i.done();
  assert.equal(p.length,36);
  assert.equal(idx.length,30);
  const boundary=new Set();
  for(let i=0;i<12;i++){
    const t=i/12*Math.PI*2;
    assert.equal(p[3*i],Math.fround(x+Math.cos(t)*r));
    assert.equal(p[3*i+1],0);
    assert.equal(p[3*i+2],Math.fround(z+Math.sin(t)*r));
    assert.equal(a[i*2],0);
    assert.equal(a[i*2+1],.5);
    boundary.add((i+1)%12+','+i);
  }
  const edges=new Set();
  for(let i=0;i<idx.length;i+=3){
    const u=idx[i],v=idx[i+1],w=idx[i+2];
    const dx=j=>p[j*3]-p[u*3],dz=j=>p[j*3+2]-p[u*3+2];
    assert.ok(dx(v)*dz(w)-dz(v)*dx(w)<0);
    for(const [a,b] of [[u,v],[v,w],[w,u]]){
      const edge=a+','+b;
      assert.ok(!edges.has(edge));
      if(!edges.delete(b+','+a))edges.add(edge);
    }
  }
  assert.deepEqual(edges,boundary);
}
for(const [n,flat] of [[12,false],[7,true]]){
  const shape=new Flat();
  shape.disc(0,0,2,n,flat);
  const b=shape.bin(0,0),a=b.a.done();
  assert.equal(b.p.length,3*(n+1));
  assert.equal(b.i.length,n*3);
  assert.equal(a[1],flat?.5:0);
  assert.equal(a[3],flat?.5:1);
}
for(const n of [0,1,2,3,15,3000]){
  const pts=Float32Array.from({length:2*n},(_,i)=>Math.sin(i*.27)*600);
  const path=new Path(pts),cum=[0];
  for(let i=2;i<pts.length;i+=2)
    cum.push(cum.at(-1)+Math.hypot(pts[i]-pts[i-2],pts[i+1]-pts[i-1]));
  assert.deepEqual(path.cum,cum);
  assert.equal(path.length,cum.at(-1));
}
console.log('Junction boundaries, winding, coordinates and path sums passed.');
// kit.js uses a MessageChannel for browser frame scheduling.
process.exit(0);
