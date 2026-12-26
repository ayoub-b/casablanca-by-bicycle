import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {rgbe} from '../src/radiance.js';
import * as T from '../vendor/three.module.js';
import {finishes} from '../src/finish.js';

const file=await readFile(new URL('../assets/atlantic.hdr',import.meta.url));
const sky=rgbe(file);
assert.throws(()=>rgbe(file.subarray(0,2000)));
assert.equal(sky.w*sky.height*4,sky.pixels.length);
let peak=0,sum=0;
for(let i=1;i<sky.pixels.length;i+=4){
  const v=T.DataUtils.fromHalfFloat(sky.pixels[i]);
  peak=Math.max(peak,v);sum+=v;
}
const avg=sum/(sky.w*sky.height);
assert(peak>32 && avg>.1 && avg<4);
console.log('Linear HDR, green mean and peak',avg,peak);
finishes(T);
const map=T.ShaderLib.standard.uniforms.tFinish.value;
assert.equal(map,T.ShaderLib.physical.uniforms.tFinish.value);
assert.ok(map.generateMipmaps && map.image.data.some(x=>x>200));
// Resolve the browser import map in Node using the same vendored build.
const url=new URL('../vendor/three.module.js',import.meta.url);
const code=(await readFile(new URL('../src/temporal.js',import.meta.url),'utf8')).replace("'three'","'"+url+"'");
const {Motion,halton}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
assert.equal(new Set(halton.map(q=>q.join(','))).size,8);
const c=new T.PerspectiveCamera(64,2,.1,9000);
c.position.set(0,1.6,0);
c.updateMatrixWorld();
const vp=new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);
const m=new Motion(),car={X:0,Z:-6},person={X:0,Z:-4},life={cars:[car],people:[person]};
const update=cut=>m.update(life,c,vp,cut);
update(true);
assert.equal(m.count,0);
car.X+=.12;person.X-=.2;
update(false);
const i=(m.w*28+72)*4;
assert.equal(m.count,2);
assert.equal(m.data[i+2],4);
assert.ok(m.data[i]<0);
car.X=40;person.off=true;
update(false);
assert.ok(m.data.every(x=>x===0));
console.log('Nearest actor wins. Off-screen, inactive and recycled actors leave no velocity.');
