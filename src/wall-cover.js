// The horizon in kit.js is conservative over many frames. At street height a
// single nearby facade can cover most of a view. Test *this camera* against
// the actual solid quads before BatchedMesh submits the remaining city blocks.
// The batches have identity transforms, with tile translations baked into at[].
const frontToBack=(a,b)=>a.z-b.z;
export function wallCover(){
  const walls=[], planes=[];
  function register(mesh,tiles){
    for(let i=0;i<tiles.length;i++){
      const g=tiles[i][0];
      mesh.at[i].push(g.boundingBox.min.y*.01);
      if(g.cover)walls.push({mesh,i,edges:g.cover});
    }
    mesh.setCustomSort(sort);
  }
  function sort(list,camera){
    const e=camera.matrixWorld.elements, x=e[12], y=e[13], z=e[14];
    // Shadows and panorama keep the stock path. Include temporal jitter
    // when bounding the furthest corner of the near plane.
    const p=camera.projectionMatrix.elements;
    if(!camera.isPerspectiveCamera || camera.isArrayCamera || y<.6 || y>5 ||
       p[2] || p[6] || camera.near*Math.hypot(1,(1+Math.abs(p[8]))/p[0],(1+Math.abs(p[9]))/p[5])>=1)
      return list.sort(frontToBack);
    let count=0;
    for(const tile of walls){
      const b=tile.mesh.at[tile.i];
      if((x-b[0])**2+(z-b[1])**2>(b[2]+65)**2 ||
          !tile.mesh.visible || !tile.mesh.getVisibleAt(tile.i))continue;
      for(const w of tile.edges){
        const ax=w[0]-x,az=w[1]-z, tx=w[2],tz=w[3];
        const d=ax*tz-az*tx, D=Math.abs(d);
        if(D<1 || D>60 || D>w[4]*2 || y>=w[5]-.2)continue;
        const L=ax*tx+az*tz+.1, R=L+w[4]-.2;
        if(L>D || R < -D)continue;
        // Normal points from the viewer towards the wall. Both angular
        // limits are unit half-plane normals in the horizontal plane.
        const nx=d>0?tz:-tz,nz=d>0?-tx:tx, l=Math.hypot(D,L),r=Math.hypot(D,R);
        const a=planes[count] ||= {};
        a.nx=nx; a.nz=nz; a.d=D+.1;
        a.lx=(D*tx-L*nx)/l; a.lz=(D*tz-L*nz)/l;
        a.rx=(R*nx-D*tx)/r; a.rz=(R*nz-D*tz)/r;
        a.up=(w[5]-y-.1)/D; a.down=(y-.1)/D;
        count++;
      }
    }
    // Require the entire bounding cylinder to fit inside one wall's shadow.
    // In particular, never infer that adjacent walls close a gap.
    let kept=0;
    next: for(const item of list){
      const b=this.at[item.index], X=b[0]-x,Z=b[1]-z,q=b[2]+.05;
      for(let j=0;j<count;j++){
        const a=planes[j], near=X*a.nx+Z*a.nz-q;
        if(near>a.d && X*a.lx+Z*a.lz>q && X*a.rx+Z*a.rz>q &&
           b[3]-y<near*a.up && y-b[4]<near*a.down)continue next;
      }
      list[kept++]=item;
    }
    list.length=kept;
    list.sort(frontToBack);
  }
  return register;
}
