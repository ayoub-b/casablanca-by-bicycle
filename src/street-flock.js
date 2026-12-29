// A handful of feeding sites along a crossing. They exist independently of
// the camera. Only sample a site when the rider approaches its neighbourhood.
import {apart} from './city.js';

function pavement(city,p,side){
  // The crossing already follows a street centreline. Look up only the
  // segment under the sample rather than searching a 30 m neighbourhood.
  let road,best=.6;
  city.streets.near(p.x,p.z,best,([edge,i])=>{
    if(edge.kind>4||edge.rail||edge.side<.6||edge.w>=15)return;
    const a=edge.pts,d=apart(p.x,p.z,a[i-2],a[i-1],a[i],a[i+1]);
    if(d<best){best=d;road=edge}
  });
  if(!road)return null;
  const offset=(road.w*.5+Math.min(1.05,road.side*.85))*side;
  const x=p.x-p.dz*offset,z=p.z+p.dx*offset;
  if(city.railed(x,z,2.1))return null;
  return {x,z,dx:p.dx,dz:p.dz,mood:road.mood,centre:p};
}
// Follow an unbroken strip from the playable road to each perch. The
// collision grid already includes shoreline, walls and props. Checking it
// avoids rasterising an entire 128 m roof tile ahead of the rider.
function clear(city,a,b){
  const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.8);
  for(let i=1;i<=n;i++){
    const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;
    if(city.clearance(x,z,.62)<.62)return false;
  }
  return true;
}
function along(p,d,w){
  return {x:p.x+p.dx*d-p.dz*w,z:p.z+p.dz*d+p.dx*w};
}
function* groundPair(city,path,s,random){
  const side=random()<.82?1:-1;
  const a=pavement(city,path.at(s),side);
  if(!a)return;
  yield;
  const b=pavement(city,path.at(s+17+random()*11),random()<.76?-side:side);
  if(!b||a.dx*b.dx+a.dz*b.dz<.7)return;
  // Bigger flocks on café and market streets, pairs in residential areas.
  const busy=[2,4,5,7].includes(a.mood);
  const birds=[],limit=2+Math.floor(random()*(busy?7:4));
  for(let i=0;i<limit;i++){
    // Test a single bird's flight corridor per navigation tick. Never
    // probe an entire flock's candidate paths in the same frame.
    yield;
    const sideStep=random()-.5;
    const d=(i-(limit-1)*.5)*.84+sideStep*.38;
    const home=along(a,d,sideStep*1.25);
    const away=along(b,d*1.14,(random()-.5)*1.25);
    if(!city.open(home.x,home.z)||!city.open(away.x,away.z)||
      !clear(city,a.centre,home)||!clear(city,b.centre,away)||!clear(city,home,away))continue;
    const dx=away.x-home.x,dz=away.z-home.z;
    birds.push({home,away,dx,dz,bearing:Math.atan2(dx,-dz),size:.89+random()*.2,
      height:3.7+random()*1.9,time:Math.hypot(dx,dz)/(7.7+random()*.85),
      phase:random()*6.28,lag:random()*.16});
  }
  if(birds.length>=2)return {a,b,birds,departed:-Infinity,away:false,wait:38+random()*54};
}

export function streetFlock(path,city,coo,random=Math.random){
  const sites=[];
  for(let s=Math.min(118+random()*130,path.length*.55);s+36<path.length;s+=1350+random()*1750)
    sites.push({s,attempt:0});
  let group,quietUntil=0;
  return {
    locate(s,life){
      group=null;
      for(const q of sites){
        if(Math.abs(q.s-s)>110)continue;
        // Limit the work to one candidate per slow tick. Don't let a
        // change of weather or the morning sun pop a flock into view.
        if(!q.group&&q.s-s>45&&life.hour>6&&life.hour<19.7&&!life.wet){
          if(!q.search&&q.attempt<12){
            const at=q.s+q.attempt++*5;
            const p=path.at(at);
            const [fx,fz]=life.marks.fountain;
            if(Math.hypot(p.x-fx,p.z-fz)>335)q.search=groundPair(city,path,at,random);
          }
          if(q.search){
            const next=q.search.next();
            if(next.done){q.group=next.value;q.search=null}
          }
        }
        group=q.group;
        break;
      }
    },
    draw(life,p,bell,t,place){
      const f=group;
      if(!f)return 0;
      const origin=f.away?f.b:f.a;
      const dx=origin.x-p.x,dz=origin.z-p.z,d=Math.hypot(dx,dz);
      if(d>85)return 0;
      const speed=Math.max(0,p.v),closing=(Math.sin(p.yaw)*dx-Math.cos(p.yaw)*dz)*speed;
      if(t-f.departed>f.wait&&t>quietUntil){
        if(d<1.6||bell&&d<17||closing>1&&d<Math.min(12,2.1+speed*.97)){
          f.departed=t;
          f.away=!f.away;
          // The nearest bird moves first. The disturbance travels through
          // the group instead of triggering a synchronised animation.
          for(const q of f.birds){
            const a=f.away?q.home:q.away;
            q.delay=q.lag+.052*Math.max(0,Math.hypot(a.x-p.x,a.z-p.z)-d+1);
          }
          if(!(life.nextFlutter>t)){
            life.flutter={x:dx,z:dz};
            life.nextFlutter=t+2;
          }
          quietUntil=t+25;
        }else if(d<11&&speed<1.8&&!(f.coo>t)){
          coo(dx,dz,d);
          f.coo=t+35+random()*42;
        }
      }
      let n=0;
      for(const q of f.birds){
        const age=t-f.departed-(q.delay||0);
        const u=f.departed===-Infinity?1:Math.max(0,Math.min(1,age/q.time));
        const v=f.away?u:1-u;
        const x=q.home.x+v*q.dx,z=q.home.z+v*q.dz;
        const flying=u>0&&u<1;
        const beat=t*2.7+q.phase;
        const peck=Math.pow(Math.max(0,Math.cos(beat)),6);
        const y=.128+4*q.height*u*(1-u);
        const yaw=flying?q.bearing+(f.away?0:Math.PI):q.phase+.36*Math.sin(beat*.34);
        const pitch=flying?.34*(1-2*u):-.39*peck;
        const m=life.mPig.instanceMatrix.array;
        place(m,n,x,y,z,yaw,q.size);
        const i=16*n++;
        // Pitch about local X for a peck, a climb or a shallow glide.
        const sn=Math.sin(pitch),cs=Math.cos(pitch);
        for(let j=i+4;j<i+7;j++){
          const a=m[j],b=m[j+4];
          m[j]=a*cs+b*sn;m[j+4]=b*cs-a*sn;
        }
      }
      return n;
    }
  };
}

// A rock dove with a slate head, green neck and black wing bars.
// The existing instanced bird material supplies the flight animation.
export function rockDove(Shape){
  const bird=new Shape()
    .ball(.083,{scale:[.85,.88,1.53],color:'#828991'},8)
    .ball(.054,{scale:[.88,1.39,.9],at:[0,.048,-.079],rot:[-.39,0,0],color:'#426663'},6)
    .ball(.041,{at:[0,.104,-.106],color:'#4c5460'},7)
    .cone(.013,.05,5,{at:[0,.097,-.154],rot:[-1.48,0,0],color:'#38383d'})
    .box(.088,.012,.124,{at:[0,.018,.128],rot:[.11,0,0],color:'#444850'});
  for(const k of [-1,1]){
    bird.ball(.007,{at:[.037*k,.108,-.113],color:'#d39136'},4)
      .box(.008,.066,.01,{at:[.025*k,-.087,.01],color:'#b65e56'})
      .box(.011,.009,.038,{at:[.025*k,-.119,-.002],color:'#c56e5b'});
    bird.box(.158,.024,.124,{at:[.102*k,.027,0],rot:[0,.04*k,.1*k],move:2,color:'#a2abb2'});
    for(const x of [.109,.145])bird.box(.018,.027,.127,{at:[x*k,.032,0],move:2,color:'#424652'});
    for(let i=0;i<5;i++){
      const length=.19-.003*(i-2)**2;
      bird.box(length,.009,.032,{at:[(.15+length/2)*k,.035-i*.001,-.059+i*.026],
        rot:[0,-k*(.019+i*.046),0],move:2,color:i%2?'#414655':'#555969'});
    }
  }
  return bird.build();
}
