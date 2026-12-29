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
const shopFaces=new Map([['1003388r',0],['1003675r',0],['001759l',0],['2001051l',0],['000872r',0]]);
assert.equal(sites.length,32)
for (const b of sites) {
  assert.ok(!b.observed&&!b.plaster&&!b.upperWalls&&!b.storefronts&&!b.color&&!b.front)
  const r=b.rings[0],H=b.h+(b.style===4?.2:.9)
  let area=0, g=0, p=0, m=0
  for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)area+=r[j]*r[i+1]-r[i]*r[j+1]
  for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
    let [x,z,X,Z]=area<0?[r[i],r[i+1],r[j],r[j+1]]:[r[j],r[j+1],r[i],r[i+1]]
    const L=Math.hypot(X-x,Z-z),dx=(X-x)/L,dz=(Z-z)/L,rows=[]
    const dining=b.outerStudy[1]==='1003388r';
    const cafe=b.outerStudy[1]==='000872r'&&Math.round(x*10)===9114;
    const hall=b.outerStudy[1]==='3000982r';
    const wall=(t,u,v,U,V,y,h,H,s,style,tint)=>{
      const a=(u-x)*dx+(v-z)*dz,b=(U-x)*dx+(V-z)*dz
      assert.ok([u,v,U,V,y,h,H,s,style].every(Number.isFinite))
      // The portal has actual returns, ceiling, a floor and a barrier in
      // front. Its depth and strokes are checked separately in check-centre-hall.
      if((hall||dining||cafe)&&(Math.abs((u-x)*dz-(v-z)*dx)>.001||
         Math.abs((U-x)*dz-(V-z)*dx)>.001)){
        if(dining||cafe){
          for(const [p,q]of [[u,v],[U,V]]){
            const depth=(q-z)*dx-(p-x)*dz;
            assert.ok(depth>=-1e-5&&depth<(cafe?3.46:6.61));
            assert.ok(c.roof(p-dz*.08,q+dx*.08)>0||depth<.3);
          }
          assert.ok(h>y&&h<=(cafe?2.76:7.42));
          assert.notEqual(style,14);
        }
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
    const id=b.outerStudy[1];
    if(shopFaces.has(id)){
      // These surveyed shopfronts use the nearest moulding pass.
      // Check the orientation and height of every sign stroke and count
      // their triangles once, in addition to the ordinary wall and trim.
      const flat=(pts,n,col)=>{
        assert.ok(/^#[0-9a-f]{6}$/.test(col));
        assert.ok(pts.every(Number.isFinite));
        const [u,v,w,U,V,W]=pts.slice(3,9).map((a,i)=>a-pts[i%3]);
        assert.ok((V*w-W*v)*n[0]+(U*v-V*u)*n[2]>.0001);
        for(let i=0;i<12;i+=3){
          const a=pts[i]-x,d=pts[i+2]-z,arc=dx*a+dz*d,depth=dz*a-dx*d;
          assert.ok(arc>=-1e-5&&arc<=L+1e-5&&depth>.025&&depth<1);
          assert.ok(pts[i+1]>.02&&pts[i+1]<H);
          if(depth>.3)assert.ok(pts[i+1]>2.5);
        }
        p+=2;
        shopFaces.set(id,shopFaces.get(id)+1);
      };
      surveyOuterWall(b,{},x,z,X,Z,{wall(){},fine:true,colour:t=>t,flat},()=>{});
    }
    registerSight(c,b,x,z,X,Z);
    const sum=rows.reduce((s,[u,v,y,h])=>s+(v-u)*(h-y),0)
    assert.ok(Math.abs(sum-L*H+(b.outerStudy[1]==='3000982r'?10.45*10.05:dining?2.38*2.42:cafe?3.55*2.76:0))<.00001)
    let low=99
    for(let i=0,N=Math.max(2,Math.ceil(L/2));i<N;i++)low=Math.min(low,c.roof(x+dx*(i+.5)*L/N+.9*dz,z+dz*(i+.5)*L/N-.9*dx))
    assert.ok(low<2.5)
    const counter=streets.add(c,b,x,z,X,Z,L,b.style===4?0:Math.floor(L/3.4))
    assert.ok(!counter);
    m+=L
  }
  assert.ok(m>0); A+=g; B+=p;all+=m;console.log(b.outerStudy[1],b.originalEave,b.h,m.toFixed(1),g,p)
}
assert.equal(c.districtSights.length,30);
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
assert.equal(seen,30);
assert.ok(all>1480&&all<1482);
assert.deepEqual([...shopFaces.values()],[51,71,11,65,104]);
assert.ok(A+B<=9270);
console.log({seen,metres:all,panels:A,trim:B});
process.exit(0)
