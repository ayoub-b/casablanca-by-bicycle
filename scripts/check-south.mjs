import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {City} from '../src/city.js';
import {Finder} from '../src/find.js';
import {Walks} from '../src/walks.js';
import {customers,shopping,promenade} from '../src/mall-walk.js';
import {attend,trolleyPose} from '../src/trolley.js';
import {south,southernPlace} from '../src/south.js';
const get=async name=>JSON.parse(await readFile(new URL('../data/'+name+'.json',import.meta.url)));
const city=new City(await get('city')), finder=new Finder(city), walks=new Walks(await get('walks'));
finder.data=await get('places');
const size=[];
for(const p of south){
  const {x,z,slug}=p;
  for(const name of [p.fr,p.ar,...p.aliases]){
    const results=finder.search(name,{x:0,z:0});
    assert.ok(results.slice(0,3).some(q=>q.slug===slug),name);
  }
  assert.ok(finder.inside(x,z));
  assert.deepEqual(finder.spot(southernPlace(slug)),p.arrival);
  const road=city.route(0,0,x,z);
  assert.ok(road?.length>3000,slug);
  let blocked=0;
  for(let i=0;i<road.length;i++){
    const q=road.at(i);
    if(city.clearance(q.x,q.z,.8)<.58||city.roof(q.x,q.z))blocked++;
  }
  const b=city.buildings.filter(b=>Math.hypot(b.rings[0][0]-x,b.rings[0][1]-z)<450);
  size.push(b.length);
  const villas=b.filter(b=>b.style===5).length;
  console.log(slug,Math.round(road.length),'m',blocked,'blocked samples',b.length,'buildings',villas,'villas');
  assert.equal(blocked,0);
  assert.ok(walks.pick(x,z,()=>.46)>=0,slug+' pavements');
  if(slug==='californie')assert.ok(villas>.65*b.length);
  if(slug==='ain-chock')assert.ok(villas<.1*b.length && size[1]>1.35*size[0]);
}

// A blocked service drive must hold shoppers at the kerb. Once traffic
// clears, check a full circuit, including the path under the canopy.
const rider={x:-1884,z:5713,yaw:0,v:0};
for(const rate of [24,60,120]){
  const life={hour:16,over:[],gap:()=>false,stride:()=>1.4};
  const cast=[];
  life.shoppers=customers(o=>{
    const q={X:o.x,Z:o.z,ox:0,oz:0,ph:0,wake:.2,...o};
    cast.push(q);
    return q;
  });
  const first=life.shoppers.at(-1);
  function step(){
    life.over.length=0;
    for(const q of cast){
      shopping(q,life,rider,1/rate);
      assert.ok(city.clearance(q.x,q.z,.6)>.38);
      assert.ok(Number.isFinite(q.x+q.z+q.ph+q.yaw));
    }
  }
  for(let n=0;n<6*rate;n++)step();
  assert.ok(Math.abs(first.mall.s-promenade.cum[11])<.01);
  assert.equal(life.over.length,0);
  life.gap=()=>true;
  let crossings=0;
  for(let n=0;n<145*rate;n++){
    step();
    if(life.over.includes(first))crossings++;
  }
  assert.ok(crossings/rate>8);
  assert.ok(first.ph>72);
  life.hour=23;
  step();
  assert.ok(cast.every(q=>!q.here));
  console.log('Californie Mall',rate,'Hz, completed circuit, waited for traffic and closed');
}

// Eight minutes of merging at each cadence. Give the shoppers different
// speeds and dwell times. Test body spacing, stationary feet, departures
// and bag collection at the doors, including the return from a kerb.
for(const rate of [24,60,120]){
  const life={hour:16,over:[],gap:()=>true,stride:()=>1.4};
  life.shoppers=customers(o=>({
    X:o.x,Z:o.z,ox:0,oz:0,ph:0,wake:.12+(o.mall?.id||0)*.112,...o
  }));
  assert.equal(new Set(life.shoppers.map(q=>q.mall.route)).size,4);
  let min=10;
  for(let n=0;n<480*rate;n++){
    life.over.length=0;
    for(const q of life.shoppers){
      const bag=q.carry,phase=q.ph;
      shopping(q,life,rider,1/rate);
      if(q.mall.pickup && q.mall.inHand>0 && q.mall.inHand<1){
        assert.ok(!q.walking && q.mall.reach>0);
        q.lifted=true;
      }
      if(q.mall.pause>.6)assert.ok(q.ph-phase<.02);
      if(bag!==q.carry){
        assert.ok(!q.walking && !q.mall.crossing);
        if(q.carry)q.loaded=true;
        else q.delivered=true;
      }
    }
    for(const q of life.shoppers)for(const p of life.shoppers)if(p.mall.id>q.mall.id)
      min=Math.min(min,(q.x-p.x)**2+(q.z-p.z)**2);
  }
  assert.ok(life.shoppers.every(q=>q.lifted&&q.loaded&&q.delivered&&q.ph>200));
  assert.ok(min>.65**2);
  console.log('Four destinations',rate,'Hz, minimum spacing',Math.sqrt(min).toFixed(2),'m');
}

// Cross the path of a moving cart, wait in its path, then leave the
// attendant room to turn in. The release must happen after parking.
for(const rate of [24,60,120]){
  const cart={position:{set(x,y,z){Object.assign(this,{x,y,z})}},rotation:{}};
  const q={travel:0,speed:0,linger:0,trolley:cart};
  const passer={x:-1892,z:5696};
  const tick=()=>attend(q,passer,1/rate,16);
  for(let n=0;n<rate;n++)tick();
  assert.ok(q.walking && cart.visible);
  passer.z=q.z;
  for(let n=0;n<rate*4;n++)tick();
  assert.ok(q.wait>3 && q.linger===0 && !q.walking);
  assert.ok(cart.position.x-passer.x>1.17);
  assert.equal(tick(),0);
  passer.z=5696;
  for(let n=0;n<rate*12;n++){
    const step=tick();
    assert.ok(step>=0 && step*rate<=1.091);
    const p=trolleyPose(q.travel);
    assert.ok(Math.abs(Math.hypot(p.x-p.cx,p.z-p.cz)-.818)<.00001);
    if(q.linger>0)assert.ok(Math.abs(p.x+1895.6)<.00001);
  }
  assert.ok(q.linger>2 && !q.walking);
  assert.ok(Math.abs(cart.position.z-5688.792)<.00001);
  assert.ok(Math.abs(cart.rotation.y)<.00001);
  attend(q,passer,1/rate,23);
  assert.ok(!q.here && !cart.visible && q.travel===0);
  console.log('Trolley stopped for rider, parked and closed',rate,'Hz');
}
