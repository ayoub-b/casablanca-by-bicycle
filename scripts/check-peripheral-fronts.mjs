import fs from 'node:fs';
import {City} from '../src/city.js';
import {survey} from '../src/address-book.js';
import {planElevations} from '../src/elevations.js';
import {linkDistrict} from '../src/atlas.js';
const get=k=>JSON.parse(fs.readFileSync('data/'+k+'.json'));
const raw=get('city');
const tile=k=>get('network/'+k);
linkDistrict(raw,{parts:tile('starts').keys.map(tile),shore:tile('shore'),profiles:tile('profiles'),
  estates:tile('west'),verges:tile('verges'),path:[[0,0,24000]]});
const c=new City(raw);survey(c);planElevations(c);
import {surveyOuterWall} from '../src/peripheral-fronts.js'
import {ShoppingStreets} from '../src/commerce.js'
import assert from 'node:assert/strict'
const sites=c.buildings.filter(b=>b.outerStudy), streets=new ShoppingStreets()
import {registerSight} from '../src/district-sights.js';
import {visible,openSight,nearbySight,labelOf} from '../src/ride-sights.js';
let all=0,A=0,B=0;
assert.equal(sites.length,13)
for (const b of sites) {
  assert.ok(!b.observed&&!b.plaster&&!b.upperWalls&&!b.storefronts&&!b.color&&!b.front)
  const r=b.rings[0],H=b.h+(b.style===4?.2:.9)
  let area=0, g=0, p=0, m=0
  for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)area+=r[j]*r[i+1]-r[i]*r[j+1]
  for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
    let [x,z,X,Z]=area<0?[r[i],r[i+1],r[j],r[j+1]]:[r[j],r[j+1],r[i],r[i+1]]
    const L=Math.hypot(X-x,Z-z),dx=(X-x)/L,dz=(Z-z)/L,rows=[]
    const hall=b.outerStudy[1]==='3000982r';
    const wall=(t,u,v,U,V,y,h,H,s,style,tint)=>{
      const a=(u-x)*dx+(v-z)*dz,b=(U-x)*dx+(V-z)*dz
      assert.ok([u,v,U,V,y,h,H,s,style].every(Number.isFinite))
      // The portal has actual returns, ceiling, a floor and a barrier in
      // front. Its depth and strokes are checked separately in check-centre-hall.
      if(hall&&(Math.abs((u-x)*dz-(v-z)*dx)>.001||
         Math.abs((U-x)*dz-(V-z)*dx)>.001)){
        g+=2;
        return;
      }
      assert.ok(a>=-1e-5&&b<=L+1e-5&&b-a>=.05&&h>y&&h-y>=.0199)
      assert.ok(/^#[0-9a-f]{6}$/.test(tint))
      for(const [a0,b0,y0,h0] of rows)assert.ok(Math.min(b0,b)-Math.max(a0,a)<.00001||Math.min(h0,h)-Math.max(y0,y)<.00001)
      rows.push([a,b,y,h]);g+=2
    }
    const ledge=(...a)=>{assert.ok(a.slice(1,-1).every(Number.isFinite));p+=6}
    if(!surveyOuterWall(b,{},x,z,X,Z,{wall,colour:t=>t,lid(){g+=2}},ledge)) continue
    registerSight(c,b,x,z,X,Z);
    const sum=rows.reduce((s,[u,v,y,h])=>s+(v-u)*(h-y),0)
    assert.ok(Math.abs(sum-L*H+(b.outerStudy[1]==='3000982r'?10.45*10.05:0))<.00001)
    let low=99
    for(let i=0,N=Math.max(2,Math.ceil(L/2));i<N;i++)low=Math.min(low,c.roof(x+dx*(i+.5)*L/N+.9*dz,z+dz*(i+.5)*L/N-.9*dx))
    assert.ok(low<2.5)
    const counter=streets.add(c,b,x,z,X,Z,L,b.style===4?0:Math.floor(L/3.4))
    assert.ok(!counter);
    m+=L
  }
  assert.ok(m>0); A+=g; B+=p;all+=m;console.log(b.outerStudy[1],b.originalEave,b.h,m.toFixed(1),g,p)
}
assert.equal(c.districtSights.length,13);
const plan=JSON.parse(fs.readFileSync('facades/reseau.json','utf8'));
const starts=new Map(plan.roads.flatMap(r=>r.starts.filter(s=>s[4]).map(s=>[s[4],s])));
let seen=0;
for(const p of c.districtSights){
  const key=p.key.slice(9,-1);
  const [id,x,z]=starts.get(key);
  const eye={x,z,v:0,yaw:Math.atan2(p.x-x,z-p.z)};
  const shot=nearbySight(c,eye,new Map(),eye.yaw);
  assert.ok(labelOf(p,'fr'));
  assert.match(labelOf(p,'ar'),/\p{Script=Arabic}/u);
  assert.ok(!visible(c,{x:p.x-12*p.dz,z:p.z+12*p.dx},p,new Map()));
  if(shot===p)seen++;
  else console.log('obstructed',p.key,id,Math.hypot(p.x-x,p.z-z),openSight(c,eye,p),shot?.key);
}
assert.equal(seen,13);
assert.ok(all>601&&all<603);
assert.ok(A<=3400&&B<=1100);
console.log({seen,metres:all,panels:A,trim:B});
process.exit(0)
