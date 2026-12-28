import * as T from '../vendor/three.module.js';

// A tall hotel seen from its entrance can have thousands of triangles
// above the lens. Store one or two compact index ranges for this case,
// sharing all vertex data and preserving the depth order of every quad.
// Never change LOD or hide a visible floor, even during a camera tilt.
const view=new T.Matrix4(), frustum=new T.Frustum();
export function floorCull(g){
  const first=g.userData.groundIndices, source=g.index.array;
  if(source.length-first<1200)return null;
  const p=g.attributes.position.array,r=g.attributes.role.array;
  const ranges=[];
  let size=source.length;
  for(const height of [28,14]){
    const indices=[], box=new T.Box3();
    for(let i=first;i<source.length;i+=6){
      const offset=source[i]&~3,k=offset*3;
      // Retain wind-driven flags at all times. Every other quad is static.
      if(r[offset]>10.5 || Math.min(p[k+2],p[k+5],p[k+8],p[k+11])<-.42 || Math.min(p[k+1],p[k+4],p[k+7],p[k+10])<height){
        for(let j=0;j<6;j++)indices.push(source[i+j]);
      }else{
        for(let j=k;j<k+12;j+=3){
          box.min.x=Math.min(box.min.x,p[j]); box.max.x=Math.max(box.max.x,p[j]);
          box.min.y=Math.min(box.min.y,p[j+1]); box.max.y=Math.max(box.max.y,p[j+1]);
          box.min.z=Math.min(box.min.z,p[j+2]); box.max.z=Math.max(box.max.z,p[j+2]);
        }
      }
    }
    const count=first+indices.length;
    if(count>.84*source.length || size+count>2*source.length)continue;
    ranges.push({start:size,count,indices,box:box.expandByScalar(.12)});
    size+=count;
  }
  if(!ranges.length)return null;
  const packed=new Uint16Array(size);
  packed.set(source);
  for(const row of ranges){
    packed.set(source.subarray(0,first),row.start);
    packed.set(row.indices,row.start+first);
    row.indices=null;
  }
  g.setIndex(new T.BufferAttribute(packed,1));
  g.setDrawRange(0,source.length);
  const full=source.length;
  return function select(camera,world){
    if(camera.isPerspectiveCamera&&!camera.isArrayCamera){
      view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(world);
      frustum.setFromProjectionMatrix(view,camera.coordinateSystem,camera.reversedDepth);
      for(const row of ranges)if(!frustum.intersectsBox(row.box)){
        g.setDrawRange(row.start,row.count);return;
      }
    }
    g.setDrawRange(0,full);
  };
}
