import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../vendor/three.module.js';
import {City} from '../src/city.js';
import {survey} from '../src/address-book.js';
import {planElevations} from '../src/elevations.js';
import {floorCull} from '../src/floor-cull.js';
import {frontGeometry} from '../src/shopfront.js';
const city=new City(JSON.parse(readFileSync(new URL('../data/city.json',import.meta.url))));
const fronts=survey(city);
planElevations(city);
const frustum=new T.Frustum(), matrix=new T.Matrix4(), eye=new T.PerspectiveCamera(62,1.6,.1,9000);
let removed=0,probes=0,uses=0;
for(const detail of [false,true])for(const s of fronts.values())if(s.upper){
  const g=frontGeometry(s,detail),full=g.index.array;
  const select=floorCull(g);
  if(!select)continue;
  const m=new T.Mesh(g);
  m.position.set(s.x,0,s.z);
  m.rotation.y=Math.atan2(s.dz,-s.dx);
  m.updateMatrixWorld();
  const packed=g.index.array;
  assert(packed.length<=2*full.length);
  assert.deepEqual(packed.subarray(0,full.length),full);
  const a=new T.Vector3(), b=new T.Vector3(), c=new T.Vector3();
  for(const z of [3,10,40])for(const angle of [0,.5,1.1]){
    eye.position.set(0,1.7,z).applyMatrix4(m.matrixWorld);
    eye.lookAt(a.set(0,1.7+Math.sin(angle),z-Math.cos(angle)).applyMatrix4(m.matrixWorld));
    eye.updateMatrixWorld();
    select(eye,m.matrixWorld);
    const {start,count}=g.drawRange;
    probes++;
    if(count===full.length)continue;
    uses++;
    const active=new Set(packed.subarray(start,start+count));
    matrix.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);
    frustum.setFromProjectionMatrix(matrix);
    for(let i=0;i<full.length;i+=3)if(!active.has(full[i])){
      removed++;
      assert(i>=g.userData.groundIndices);
      assert(g.attributes.role.getX(full[i])<=10.5);
      a.fromBufferAttribute(g.attributes.position,full[i]).applyMatrix4(m.matrixWorld);
      b.fromBufferAttribute(g.attributes.position,full[i+1]).applyMatrix4(m.matrixWorld);
      c.fromBufferAttribute(g.attributes.position,full[i+2]).applyMatrix4(m.matrixWorld);
      assert(frustum.planes.some(p=>p.distanceToPoint(a)<0&&p.distanceToPoint(b)<0&&p.distanceToPoint(c)<0));
    }
  }
  select(new T.OrthographicCamera(),m.matrixWorld);
  assert.deepEqual(g.drawRange,{start:0,count:full.length});
}
assert(removed>0&&uses<probes);
console.log(uses,'reduced ranges over',probes,'views, all',removed,'omitted triangles outside camera');
