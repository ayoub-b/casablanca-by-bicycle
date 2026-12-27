import { atShop, isTrading, trades } from './commerce.js';

import { approaches } from './approaches.js';

const mapped = new Map(approaches.map(row=>[row[0],row]));
function surveyedExit(shop,W) {
  const row=mapped.get(shop.seed);
  if (!row || Math.hypot(shop.x-row[1],shop.z-row[2])>.01) return;
  const [,,,sign,link,from,s,cross,...points]=row;
  const to=W.a[link]===from ? W.b[link] : W.a[link];
  if (W.over[link] || from!==W.a[link] && from!==W.b[link]) return;
  const X=points.at(-2), Z=points.at(-1), l=W.length(link);
  const x=W.pts[from*2], z=W.pts[from*2+1];
  if (Math.hypot(x+(W.pts[to*2]-x)*s/l-X,z+(W.pts[to*2+1]-z)*s/l-Z)>.01) return;
  return {sign,link,from,to,s,X,Z,points,cross};
}

// Connect the last few metres of pavement before joining Walks. Each leg
// follows an obstacle-checked polyline. Curb waits use the normal traffic gap.
export function followExit(q,life,p,dt,fx,fz) {
  const i=q.leg*2, x=q.points[i]-q.X,z=q.points[i+1]-q.Z,d=Math.hypot(x,z);
  const crossing=q.leg+1===q.cross;
  if (d>.0001) { q.dx=x/d; q.dz=z/d; }
  let wait=false;
  if (crossing && !q.committed) {
    q.len=d;
    q.scan=(q.scan||0)+dt;
    if(q.scan>.7 && life.gap(q,p,fx,fz)) q.committed=true;
    else wait=true;
  }
  let yaw=Math.atan2(q.dx,-q.dz)-q.yaw;
  if(wait) yaw+=.86*Math.sin(q.scan*4);
  q.yaw+=Math.atan2(Math.sin(yaw),Math.cos(yaw))*(1-Math.exp(-dt*8));
  if (wait) return false;
  if(crossing) life.over.push(q);
  const a=Math.min(d,(crossing?1.62:q.pace)*dt);
  q.X+=a*q.dx; q.Z+=a*q.dz;
  q.ph+=a/(life.stride?.(q) || q.size*1.38);
  if (a>=d && ++q.leg*2>=q.points.length) {
    q.points=null;
    life.city.walks.aim(q);
  }
  return true;
}

// Awnings often extend beyond narrow footways. Use a single lane, turn
// out after the counter, then join a graph edge through a clear forecourt.
function shortVisit(shop,city) {
  function fits(u,v) {
    const [x,z]=atShop(shop,u,v);
    return !city.roof(x,z)&&city.clearance(x,z,.43)>.39 &&
      city.open(x,z,x,z,.2,.3)&&!city.railed(x,z,1.3);
  }
  for(const width of [2.77,2.1]) {
    let ok=true;
    for(let n=-28;n<=28;n++)if(!fits(width*n/28,1.58)){ok=false;break}
    if(!ok||!city.open(...atShop(shop,-width,1.58),...atShop(shop,width,1.58),.16,.2))continue;
    for(const sign of [1,-1])for(const depth of [2.16,1.7]) {
      let clear=true;
      for(let j=1;j<=6;j++)if(!fits(width*sign,1.58+(depth-1.58)*j/6)){clear=false;break}
      if(!clear)continue;
      const [x,z]=atShop(shop,width*sign,depth);
      const exit=city.walks?.pavement(x,z,sign*shop.dx,sign*shop.dz,city,14);
      if(exit)return {width,depth,sign,exit};
    }
  }
}
// Two customers share a queue on wide footways. Offset each shop's clock so
// neighbours don't all turn, collect a purchase or walk off at the same time.
function position(phase, span, depth=2.48) {
  if (phase<3) return [-span+(span-1.08)*phase/3,1.58,1];
  if (phase<5) return [-1.08,1.58,0];
  if (phase<6) return [-1.08*(6-phase),1.58,1];
  if (phase<21) return [0,1.58,0];
  if (phase<24) return [span*(phase-21)/3,1.58,1];
  return [span,1.58+Math.min(1,phase-24)*(depth-1.58),0];
}

// Alternate the journal and notebook customers at a newsagent. Trades on
// narrow pavements keep their display without placing anyone in the street.
export function staffShops(city,put) {
  // Preserve the cast of the city centre as new neighbourhoods join.
  for (const outer of [false,true]) for (const shop of city.shops || []) {
    if(!!shop.outer!==outer)continue;
    if (!shop.display) continue;
    const span = 3.2+shop.seed%8*.12;
    let fits = true;
    for (let t=-span;t<=span+.1 && fits;t+=.6) for (const depth of [1.58,2.48]) {
      const [x,z]=atShop(shop,t,depth);
      if (city.roof(x,z) || city.clearance(x,z,.4)<.37 || !city.open(x,z,x,z,.2,.3)) {fits=false;break;}
    }
    const [x,z]=atShop(shop,0,.26);
    // Try both ends, keeping the queue on the side opposite the exit.
    const findExit = sign => {
      const [x,z]=atShop(shop,span*sign,2.48);
      return city.walks?.pavement(x,z,sign*shop.dx,sign*shop.dz,city);
    };
    let exit=fits && (surveyedExit(shop,city.walks) || findExit(1)), sign=exit?.sign || 1;
    let width=span,depth=2.48,compact=false;
    if (fits && !exit) {
      exit=findExit(-1);
      if (exit) sign=-1;
    }
    // A one-customer counter needs only the actual approach and one
    // outbound turn to be clear. Leave the surveyed crossings unchanged.
    if(!exit && shop.outer){
      const route=shortVisit(shop,city);
      if(route) {
        ({exit,sign,width,depth}=route);
        compact=true;
      }
    }
    // Never queue a customer on a pavement with no safe way out.
    if(!exit)continue;
    const seller = put({x,z,shop,who:shop.type===0 && shop.seed%2===0 ? 2 : [0,3,7][shop.seed%3],yaw:shop.yaw});
    const queued = !compact && shop.seed%3!==0;
    shop.staff = {seller,span:width,depth,compact,queued,exit,sign,pace:.91+(shop.seed%19)*.01};
    for (let i=0;i<=(queued?1:0);i++) {
      const female = shop.type<3 || (shop.type>=4 && i===1);
      const q=put({x,z,shop,visit:i+1,who:(female?[1,4,6]:[0,3,7])[(shop.seed+i+1)%3],yaw:shop.yaw+Math.PI});
      q.pair=[q,seller];
      q.pair.store=shop;
    }
  }
}

// After the initial street population, fill a vacant queue place only when
// a pedestrian actually passes the entrance. Transfer their appearance and gait.
function invite(q,life,T) {
  const {shop}=q, staff=shop.staff;
  if(!staff.exit || T<q.askAgain || T<staff.busy || life.departures.length>=24) return;
  if((shop.x-life.lastX)**2+(shop.z-life.lastZ)**2>38**2) {q.askAgain=T+1;return;}
  q.askAgain=T+.36;
  const [x,z]=atShop(shop,-staff.sign*staff.span,1.9);
  const I=Math.floor(x/2), J=Math.floor(z/2);
  for(let i=I-1;i<=I+1;i++) for(let j=J-1;j<=J+1;j++) {
    for(let p=life.footways.get(i*65536+j);p;p=p.behind) {
      if(p.off || p.standing || p.f!==q.f || p.wave || p.wait || p.umbrella && life.wet ||
         life.city.walks.over[p.link] || p.who===q.who && p.color===q.color) continue;
      const side=staff.sign*((p.X-shop.x)*shop.dx+(p.Z-shop.z)*shop.dz);
      const out=(p.X-shop.x)*shop.dz-(p.Z-shop.z)*shop.dx;
      if(side< -staff.span || side> (staff.compact?-1.27:-2) || out<1.38 || out>2.65) continue;
      if(staff.compact && Math.abs(out-1.58)>.13)continue;
      p.off=true;
      life.on.people--;
      const {who,color,size,ph,yaw,X,Z,voice,face,build}=p;
      Object.assign(q,{who,color,size,ph,yaw,X,Z,voice,face,build,x:X,z:Z,ox:0,oz:0,
        vacant:false,start:T,entry:[side,out],talking:0,hop:0,wave:0});
      staff.busy=T+18/staff.pace;
      return;
    }
  }
}

export function errand(q,hour,T,dt,life) {
  const shop = q.shop, staff=shop.staff;
  q.here = isTrading(trades[shop.type],hour);
  if (!q.here) {q.lastVisit=undefined;return;}
  if (!q.visit) {
    if(staff.refill && !shop.sold)staff.refill=0;
    if(staff.refill && T>=staff.refill) {
      // The vendor brings stock forward one item at a time between orders.
      q.collect=.68;
      shop.changeStock(shop.sold-1);
      staff.refill=shop.sold?T+.74:0;
    } else if(!staff.customer?.served)q.collect=Math.max(0,(q.collect||0)-dt*2);
    const buyer=staff.customer;
    const attentive=buyer?.here && (buyer.served || buyer.walking && Math.hypot(q.x-buyer.x,q.z-buyer.z)<2.7);
    const target=attentive ? Math.atan2(buyer.x-q.x,q.z-buyer.z) : shop.yaw+.21*Math.sin(T*.68+q.ph*6);
    q.yaw+=Math.atan2(Math.sin(target-q.yaw),Math.cos(target-q.yaw))*(1-Math.exp(-dt*5));
    return;
  }
  // Seed the scene only when it first streams in. A customer never reverses
  // along the shopfront to repeat the transaction.
  if(q.lastVisit===undefined || Math.abs(T-q.lastVisit)>1 || q.arrival!==staff.arrival) {
    q.arrival=staff.arrival;
    const offset=staff.arrival!==undefined && T-staff.arrival<1 ? 1 : T*staff.pace+shop.seed%36;
    const initial=staff.compact && staff.arrival===undefined?
      2+(offset%19):(offset+(q.visit-1)*18)%36;
    q.start=T-initial/staff.pace;
    q.entry=null;
    q.vacant=initial>=25;
    q.askAgain=T+.5;
    if(!q.vacant) staff.busy=Math.max(staff.busy || 0,q.start+18/staff.pace);
  }
  q.lastVisit=T;
  if (q.vacant && life) invite(q,life,T);
  if (q.vacant) {q.here=false;return;}
  const phase=(T-q.start)*staff.pace;
  let [side,out,dir]=position(phase,staff.span,staff.depth);
  if (q.entry && phase<3) {
    side=q.entry[0]+(-1.08-q.entry[0])*phase/3;
    out=q.entry[1]+(1.58-q.entry[1])*phase/3;
  }
  side*=staff.sign;
  dir*=staff.sign;
  let x=shop.x+shop.dx*side+shop.dz*out, z=shop.z+shop.dz*side-shop.dx*out;
  let leaving;
  const exit=staff.exit;
  if (phase>=25 && life && (x-life.lastX)**2+(z-life.lastZ)**2>85**2) {
    q.here=false;
    q.vacant=true;
    return;
  }
  if (exit && phase>=25 && life && life.departures.length<32) {
    const progress=exit.points ? 1 : Math.min(1,(phase-25)*1.25/Math.max(.01,exit.d));
    leaving=Math.atan2(exit.X-x,z-exit.Z);
    if (!exit.points) { x+=(exit.X-x)*progress; z+=(exit.Z-z)*progress; }
    if (progress>=1) {
      const walker={...exit,X:x,Z:z,leg:0,who:q.who,face:q.face,build:q.build,size:q.size,color:q.color,f:q.f,yaw:q.yaw,
        seeking:!!q.seeking,carry:q.carry,ph:q.ph,pace:1.28*staff.pace,paid:true,keep:.13,wait:0,avoid:0};
      life.city.walks.aim(walker);
      life.departures.push(walker);
      q.here=false;
      q.vacant=true;
      return;
    }
  }
  if (phase>=3 && phase<21.8) staff.customer=q;
  q.served = phase>=6 && phase<21;
  // The shopkeeper reaches first, the customer takes the purchase a beat later.
  const collect=phase-19.85;
  q.collect=Math.max(0,1-Math.abs(collect-.35)/.78);
  if(staff.customer===q) staff.seller.collect=Math.max(0,1-Math.abs(collect+.32)/.93);
  q.carry = shop.type!==5 && phase>20.6;
  if(phase>=6 && phase<=20.6)q.pendingAt=q.start;
  if(shop.changeStock && q.carry && q.pendingAt===q.start && q.boughtAt!==q.start) {
    q.boughtAt=q.start;
    shop.changeStock(Math.min(4,shop.sold+1));
    if(shop.sold===4)staff.refill=T+8;
  }
  // This intention survives loss of audio focus and the handoff to Walks.
  q.seeking=q.f && !staff.seller.f && shop.type!==5 && (shop.seed+q.visit)%3===0;
  q.available = phase>=6 && phase<10.5;
  const distance = Math.min(.25,Math.hypot(x-q.x,z-q.z));
  const yaw = leaving!==undefined ? leaving : phase>=24 && phase<25 ? shop.yaw : dir ? shop.yaw+dir*Math.PI/2 : shop.yaw+Math.PI+Math.atan2(side,1.8);
  const d = yaw-q.yaw;
  q.yaw += Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-dt*7));
  q.walking = distance>.001;
  if (q.walking) q.ph += distance/(life?.stride?.(q) || 1.38*q.size);
  q.x=x; q.z=z;
}
