// node scripts/check-axis-culling.mjs [camera-poses.json ...]
// Compare both pack orders on identical street segments. Each synthetic
// ornament sits on a real building edge, with its own tint and scale.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../vendor/three.module.js';
import {City} from '../src/city.js';
import {survey} from '../src/address-book.js';

const three=new URL('../vendor/three.module.js',import.meta.url);
const source=readFileSync(new URL('../src/kit.js',import.meta.url),'utf8')
  .replace("'../vendor/three.module.js'","'"+three+"'")+'\nmc.port1.unref();';
const {Scatter,Pack}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const city=new City(JSON.parse(readFileSync(new URL('../data/city.json',import.meta.url))));
const files=process.argv.slice(2);
const poses=files.length?files.flatMap(path=>Object.values(JSON.parse(readFileSync(path)))) :
  [...survey(city).values()].filter((_,i)=>!(i%43)).slice(0,20).map(s=>
    [s.x+7*s.dz,1.8,s.z-7*s.dx,s.x+s.dx*12,2,s.z+s.dz*12,12,70]);
const m=new T.Matrix4(),vp=new T.Matrix4(),bounds=new T.Sphere(),frustum=new T.Frustum();
const camera=new T.PerspectiveCamera(70,1,.1,9000),scene=new T.Scene();
const geo=new T.BoxGeometry(1.7,.32,.6).translate(.13,.25,-.1),mat=new T.MeshBasicMaterial();
let old=0,current=0,turned=0,tests=0;
const sizes=[0,0];
function signatures(mesh,count=mesh.count){
  const result=[];
  for(let i=0;i<count;i++){
    const row=mesh.instanceMatrix.array.subarray(i*16,i*16+16);
    const tint=mesh.instanceColor.array.subarray(i*3,i*3+3);
    result.push([...row,...tint].join(','));
  }
  return result.sort();
}
for(const [x,y,z,tx,ty,tz,,fov] of poses){
  const packs=[[],[]],yaw=Math.atan2(tx-x,z-tz),half=fov*Math.PI/360;
  camera.position.set(x,y,z);camera.fov=fov;camera.updateProjectionMatrix();
  for(const b of city.buildings){
    if(b.bare||b.skip)continue;
    const r=b.rings[0];
    for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
      if((r[j]-x)**2+(r[j+1]-z)**2>155**2)continue;
      const dx=r[i]-r[j],dz=r[i+1]-r[j+1],n=Math.floor(Math.hypot(dx,dz)/5);
      for(let k=0;k<n;k++){
        const f=(k+.5)/n;
        packs[k%2].push({x:r[j]+dx*f,z:r[j+1]+dz*f,y:k%2?7:4,yaw:Math.atan2(dz,dx),
          s:1+k%3*.24,sy:1,sz:k%2?1:-1,color:new T.Color().setRGB(k%8/8,.66,.2)});
      }
    }
  }
  const [a,b]=packs.map(items=>new Pack(items));
  for(const [reach,max,cap,shadow] of [[.6,150,1500,true],[1,96,450,false],[1.2,38,64,true]]){
    Scatter.reach=reach;
    const create=()=>{
      const row=new Scatter(scene,'live',geo,mat,{max,cap,shadow,rigid:true,cast:46,step:4});
      row.facade=true;row.twoSided=true;row.load(0,a);row.load(1,b);
      return row;
    };
    const ref=create(), test=create();
    ref.fringe=null;
    for(const angle of [yaw,yaw+.4]){
      for(const row of [ref,test])row.update(x,z,true,angle,half);
      assert.equal(test.close,ref.close);
      assert.equal(test.all,ref.all);
      assert.deepEqual(signatures(test.mesh),signatures(ref.mesh));
      const version=test.mesh.instanceMatrix.version;
      test.update(x,z,true,angle,half);
      assert.equal(test.mesh.instanceMatrix.version,version);
      if(shadow){
        for(const row of [ref,test])row.mesh.onBeforeShadow();
        assert.deepEqual(signatures(test.mesh),signatures(ref.mesh));
        for(const row of [ref,test])row.mesh.onAfterShadow();
      }
      for(const turn of [0,.23,2.4]){
        camera.rotation.set(.03,-angle-turn,0,'YXZ');
        camera.updateMatrixWorld();
        frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
        const count=test.mesh.count;
        for(const row of [ref,test])row.mesh.onBeforeRender(null,scene,camera);
        if(!turn){old+=ref.mesh.count;current+=test.mesh.count;}
        for(let i=test.mesh.count;i<count;i++){
          test.mesh.getMatrixAt(i,m);
          bounds.copy(geo.boundingSphere).applyMatrix4(m);
          assert(!frustum.intersectsSphere(bounds),'lost visible geometry');
          if(turn)turned++;
        }
        for(const row of [ref,test])row.mesh.onAfterRender();
        assert.equal(test.mesh.count,count);tests++;
      }
      ref.drop(0);test.drop(0);
    }
    // Include a moving rider and turns. Miss four uploads at a time,
    // just as when the group temporarily leaves the camera layers.
    for(const row of [ref,test])row.load(0,a);
    for(let i=0;i<36;i++){
      const angle=yaw+.72*Math.sin(i/5);
      for(const [index,row] of [ref,test].entries()){
        row.update(x+Math.sin(yaw)*i*1.8,z-Math.cos(yaw)*i*1.8,false,angle,half);
        if(i%11>=7)continue;
        for(const attr of [row.mesh.instanceMatrix,row.mesh.instanceColor]){
          for(const range of attr.updateRanges)sizes[index]+=range.count*4;
          attr.clearUpdateRanges();
        }
      }
      assert.equal(test.mesh.count,ref.mesh.count);
      assert.equal(test.all,ref.all);
    }
    scene.clear();
  }
}
assert(current<old&&turned>0);
console.log(poses.length,'views,',tests,'draws, aligned camera',old,'→',current,'instances,',
  (100*(1-current/old)).toFixed(1)+'% saved. Identical members, tints and shadow sets.');

console.log('Route transfers:',sizes[0], '→',sizes[1],'bytes');
