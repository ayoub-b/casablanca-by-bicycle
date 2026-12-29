import {strict as assert} from 'node:assert';
import {readFile} from 'node:fs/promises';
globalThis.fetch=async url=>new Response(await readFile(new URL(url)));
const {coachShape,carsReady}=await import('../src/cars.js');
await carsReady;
const args={L:11.8,W:2.5,H:3.1,nose:.22,tail:.08,bogies:[-3.5,3.2],R:.48,kind:1,
  roof:[[-3.4,2.6,.26],[1.4,2.4,.2]],cover:'#3b3f42'};
for(const lod of [0,1]){
  const mesh=coachShape(args,lod),{position:p,aWheel:spin,aKind:kind}=mesh.attributes;
  const counts=[0,0],body=new Set();
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    assert.ok(Number.isFinite(x+y+z)&&y>=-.001&&y<3.4&&Math.abs(z)<6.2&&Math.abs(x)<1.55);
    const axle=spin.getX(i);
    if(axle){
      assert.ok(Math.hypot(y-.48,z-args.bogies[axle-1])<=.481);
      counts[axle-1]++;
    }
    if(kind.getX(i)>8&&y>1&&y<2.8&&Math.abs(x)>1.05&&Math.abs(z)>5.5)body.add([Math.sign(x),Math.sign(z)].join('/'));
  }
  assert.ok(mesh.userData.bus);
  assert.ok(counts[0]&&counts[0]===counts[1]);
  assert.equal(body.size,4);
  assert.equal(mesh.groups.length,0);
  assert.ok(mesh.index.count/3<=[4800,1700][lod]);
  console.log('City bus',lod,mesh.index.count/3,'triangles, one batch');
}
assert.ok(!coachShape({L:7,pan:1},0).userData.bus);
process.exit(0);
