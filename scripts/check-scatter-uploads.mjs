// node scripts/check-scatter-uploads.mjs [older kit.js to compare]
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';

const three=new URL('../vendor/three.module.js',import.meta.url);
async function kit(path){
  const code=(await readFile(path,'utf8')).replace("'../vendor/three.module.js'","'"+three+"'")+'\nmc.port1.unref();';
  return import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
}
const current=await kit(new URL('../src/kit.js',import.meta.url));
const old=process.argv[2]?await kit(process.argv[2]):null;
const geom=new T.BoxGeometry(),mat=new T.MeshBasicMaterial();
const rows=(n,offset=0)=>Array.from({length:n},(_,i)=>({
  x:i%60*4-120+offset,z:Math.floor(i/60)*5-120,y:i%6,yaw:i%3,s:.5+i%5,
  color:new T.Color().setRGB(i%10/10,.02,.4)
}));
const places=rows(3000);
let uploaded=0,full=0,checks=0;
for(const live of [false,true])for(const reach of [.56,1,1.2]){
  const group=k=>{
    k.Scatter.reach=reach;
    const scatter=new k.Scatter(new T.Scene(),live?'live':places,geom,mat,
      {max:live?38:105,cap:800,step:4,cast:50,shadow:true});
    if(live)for(const i of [0,1])scatter.load(i,new k.Pack(rows(2400,i*3)));
    return scatter;
  };
  const s=group(current),ref=old&&group(old);
  const attrs=[s.mesh.instanceMatrix,s.mesh.instanceColor];
  const gpu=attrs.map(a=>a.array.slice());
  for(let i=0;i<180;i++){
    const pose=[Math.floor(i/3)*1.5-48,Math.sin(i*.05)*9,true,i%31?Math.sin(i*.05):null,i%17?.84:2.9];
    for(const [row,k] of [[s,current],[ref,old]])if(row){
      if(live&&i===25)row.drop(1);
      if(live&&i===27)row.load(1,new k.Pack(rows(2100,-12)));
      row.update(...pose);
      if(i===41){
        const pack=row.packs.get(0);
        pack.tint.fill(128);
        row.last=null;row.update(...pose);
      }
    }
    const before=attrs.map(a=>a.version);
    s.update(...pose);
    assert.deepEqual(attrs.map(a=>a.version),before,'Unchanged transforms uploaded again');
    if(i%11>=5)continue; // Six hidden updates, then a single real upload.
    for(const [j,a] of attrs.entries()){
      full+=s.all*a.itemSize*4;
      for(const {start,count} of a.updateRanges){
        gpu[j].set(a.array.subarray(start,start+count),start);
        uploaded+=count*4;
      }
      a.clearUpdateRanges();
      const n=s.all*a.itemSize;
      assert.deepEqual(gpu[j].subarray(0,n),a.array.subarray(0,n));
      if(ref){
        const b=j?ref.mesh.instanceColor:ref.mesh.instanceMatrix;
        assert.equal(ref.mesh.count,s.mesh.count);
        assert.equal(ref.all,s.all);
        assert.equal(ref.close,s.close);
        assert.deepEqual(a.array.subarray(0,n),b.array.subarray(0,n));
      }
    }
    checks++;
  }
}
assert.ok(uploaded<full);
console.log(checks,'draws verified,',full,'full bytes vs',uploaded,'dirty bytes,',
  (100*(1-uploaded/full)).toFixed(1)+'% saved on synthetic route');
