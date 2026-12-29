import {strict as assert} from 'node:assert';
import {centreHall} from '../src/centre-hall.js';

const b={h:17.6,seed:32/256}, a=31.46,c=41.91;
const x=7971.2,z=-970.3,L=Math.hypot(90.7,5.3),dx=90.7/L,dz=5.3/L;
const local=(X,Z)=>[(X-x)*dx+(Z-z)*dz,(Z-z)*dx-(X-x)*dz];
const tools={
  colour(col){assert.match(col,/^#[a-f0-9]{6}$/i);return col},
  wall(t,X,Z,U,V,y,h){
    const [u,d]=local(X,Z),[v,e]=local(U,V);
    assert.ok(h>y&&h<=10.05&&Math.hypot(u-v,d-e)>.05);
    if(u<a-.001||v>c+.001)assert.ok(d<0&&e<0);
    if(d>=0&&e>=0){
      assert.ok(Math.max(d,e)<14.61);
      if(Math.abs(d-e)<.001)assert.ok(Math.abs(d-14.6)<.001);
      else if(Math.abs(u-a)<.001)assert.ok(e>d);
      else assert.ok(Math.abs(u-c)<.001&&e<d);
    }
    t.area+=Math.hypot(u-v,d-e)*(h-y);
    t.panels++;
  },
  lid(t,ring,y,col,seed,up){
    assert.equal(ring.length,4);
    assert.equal(up,y>10?-1:1);
    t.lids++;
  },
  inscription(X,Z,y,dx,dz,w,h,points,indices){
    const [u,d]=local(X,Z);
    assert.ok(d<-.05&&d>-.1&&u-w>a&&u<c);
    assert.ok(y>10.23&&y+h<13);
    for(let i=0;i<indices.length;i+=3){
      const x=j=>points[indices[i+j]*2],H=j=>points[indices[i+j]*2+1];
      assert.ok((x(1)-x(0))*(H(2)-H(0))<(H(1)-H(0))*(x(2)-x(0)));
    }
    arabic+=indices.length/3;
  },
  flat(p,n){
    assert.ok(p.every(Number.isFinite));
    const u=p[3]-p[0],v=p[4]-p[1],w=p[5]-p[2],U=p[6]-p[0],V=p[7]-p[1],W=p[8]-p[2];
    assert.ok((V*w-W*v)*n[0]+(U*v-V*u)*n[2]>.001);
    for(let i=0;i<12;i+=3){
      const [s,d]=local(p[i],p[i+2]);
      assert.ok(s>a&&s<c&&d<-.21&&d>-.27);
    }
    letters++;
  }
};
let letters=0,arabic=0;
const t={area:0,panels:0,lids:0};
centreHall(t,b,tools,x,z,dx,dz,a,c);
assert.equal(letters,0);
assert.equal(arabic,0);
assert.equal(t.lids,2);
assert.ok(t.area>(2*14.6+c-a)*10.05&&t.panels<195);
centreHall({area:0,panels:0,lids:0},b,{...tools,fine:true},x,z,dx,dz,a,c);
// 77 strokes, each with a separate outline. A missing glyph is visible
// from the street, even when the height and triangle budget remain valid.
assert.equal(letters,154);
assert.equal(arabic,333);
console.log({panels:t.panels,slabs:t.lids,letters,arabic});
