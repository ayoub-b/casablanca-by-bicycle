import {strict as assert} from 'node:assert';
globalThis.matchMedia=()=>({matches:false});
const {palmTrunk,fronds}=await import("../src/plants.js");
import {Vector3} from '../vendor/three.module.js';

// Close, middle, distant, distant mobile. The fan geometry must fit the
// existing material, wind bounds and the previous per-instance budget.
for(const [count,steps,width,mobile,limit] of [
  [44,5,1,false,880],[30,3,1.2,false,360],[14,2,1.8,false,112],[11,2,1.8,true,44]
]){
  const mesh=fronds(count,steps,13,width,.62,mobile);
  const {position:p,normal,uv,aMove}=mesh.attributes;
  assert.ok(mesh.index.count/3<=limit);
  for(const a of Object.values(mesh.attributes)){
    assert.equal(a.count,p.count);
    assert.ok(a.array.every(Number.isFinite));
  }
  const v=new Vector3();
  for(let i=0;i<p.count;i++){
    assert.ok(Math.abs(v.fromBufferAttribute(normal,i).length()-1)<1e-5);
    assert.ok(uv.getX(i)>.5&&uv.getX(i)<1&&uv.getY(i)>.01&&uv.getY(i)<1);
    assert.ok(aMove.getX(i)>=0&&aMove.getX(i)<=2);
  }
  const read=i=>new Vector3().fromBufferAttribute(p,mesh.index.getX(i));
  for(let i=0;i<mesh.index.count;i+=3){
    const a=read(i),b=read(i+1),c=read(i+2);
    assert.ok(b.sub(a).cross(c.sub(a)).lengthSq()>1e-10);
  }
  mesh.computeBoundingBox();
  assert.ok(mesh.boundingBox.max.y>14.1&&mesh.boundingBox.min.y<12.1);
  console.log(count,mesh.index.count/3,mesh.boundingBox.min.y,mesh.boundingBox.max.y);
}
for(const [height,n,slim,light] of [[13,10,.62],[8,14,1],[8,5,1,true],[13,5,.62,true]]){
  const g=palmTrunk(height,n,slim,light);
  const {position:p,color}=g.attributes;
  assert.ok(height===8?color.count===p.count:!color);
  for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite));
  const rows=p.count/(n+1);
  for(let j=0;j<rows;j++){
    const a=new Vector3().fromBufferAttribute(p,j),b=new Vector3().fromBufferAttribute(p,j+rows*n);
    assert.ok(a.distanceTo(b)<1e-5);
  }
}
const {fanHeads,palmRows}=await import('../src/avenue-trees.js');
const older={x:1000,z:1000,sy:1.04,s:.9};
const young={x:6888.7,z:2844,sy:1.04,s:.97,yaw:3};
const dates=[young],fans=[older];
assert.equal(fanHeads(fans),fans);
palmRows([],dates,fans);
assert.equal(dates.length,0);
const crowns=fanHeads(fans);
assert.equal(crowns[0],older);
assert.ok(crowns[1].sy>=.72 && young.sy<.4);
assert.ok(Math.abs(13*crowns[1].sy+crowns[1].y-13*young.sy)<.00001);
process.exit(0);
