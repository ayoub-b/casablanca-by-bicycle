import * as THREE from '../vendor/three.module.js';

// Depth only. Three passes the main camera's layer mask to the shadow
// pass too, so select the index range for the duration of that pass.
export function sunOnly(m){
  const g=m.geometry;
  m.castShadow=true;
  m.frustumCulled=false;
  g.setDrawRange(0,0);
  m.onBeforeShadow=()=>g.setDrawRange(0,Infinity);
  m.onAfterShadow=()=>g.setDrawRange(0,0);
  return m;
}

// Retain the detailed visible skin. In first person the camera cannot
// see the hidden face or hair. Sort those triangles to the end once.
function sortFace(mesh,r) {
  const g=mesh.geometry,skin=g.attributes.skinIndex.array;
  const index=g.index.array;
  const head=i=>skin[index[i]*4]===r.ix.head;
  const first=[],last=[];
  for(let i=0;i<index.length;i+=3) {
    const target=head(i) && head(i+1) && head(i+2)?last:first;
    target.push(index[i],index[i+1],index[i+2]);
  }
  index.set(first);index.set(last,first.length);
  g.index.needsUpdate=true;
  return first.length;
}

export function riderShadow(r) {
  const links=[['hips','chest',.193],['chest','neck',.19],['head','head',.133]];
  for(const s of ['L','R'])links.push(['uarm'+s,'farm'+s,.066],['farm'+s,'hand'+s,.05],
    ['uleg'+s,'lleg'+s,.099],['lleg'+s,'foot'+s,.073],['foot'+s,'toe'+s,.074]);
  for(const o of r.group.children)if(o.isSkinnedMesh)o.castShadow=false;
  const visible=sortFace(r.mesh,r);
  const m=sunOnly(new THREE.InstancedMesh(new THREE.SphereGeometry(1,7,5),
    new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}),links.length));
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  r.group.add(m);
  const axis=new THREE.Vector3(0,1,0),d=new THREE.Vector3(),pose=new THREE.Object3D();
  const segments=links.map(([a,b,w])=>({a:r.P[r.ix[a]],b:r.P[r.ix[b]],w}));
  return first=>{
    r.mesh.geometry.setDrawRange(0,first?visible:Infinity);
    for(let i=0;i<segments.length;i++){
      const {a,b,w}=segments[i];
      pose.position.lerpVectors(a,b,.5);
      const length=d.subVectors(b,a).length();
      if(length>1e-5){
        pose.quaternion.setFromUnitVectors(axis,d.multiplyScalar(1/length));
        pose.scale.set(w,.52*length+.59*w,w*.88);
      }else{
        pose.quaternion.identity();
        pose.position.y+=.078;
        pose.scale.set(w,.155,w);
      }
      pose.updateMatrix();
      m.setMatrixAt(i,pose.matrix);
    }
    m.instanceMatrix.needsUpdate=true;
  };
}

// A phone sun texel covers about 12 cm. Reuse the distant vehicle's
// silhouette, wheels and the visible car's exact instance transforms.
// Parked rows retain the behind-camera casters gathered by Scatter.
const depthOnly=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:THREE.DoubleSide});
export function carShadow(m,body,row) {
  const geo=new THREE.BufferGeometry().setAttribute('position',body.attributes.position).setIndex(body.index);
  const proxy=sunOnly(new THREE.InstancedMesh(geo,depthOnly,1));
  proxy.name=row?'parked car shadow':'traffic shadow';
  proxy.instanceMatrix=m.instanceMatrix;
  proxy.count=0;
  const start=proxy.onBeforeShadow,end=proxy.onAfterShadow;
  proxy.onBeforeShadow=()=>{
    start();
    proxy.count=!row?m.count:row.short?row.all:Math.min(m.count,row.close);
  };
  proxy.onAfterShadow=()=>{end();proxy.count=0;};
  m.add(proxy);
  m.castShadow=false;
  if(row)row.caster=proxy;
}
