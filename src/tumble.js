import { Euler, Quaternion, Vector3 } from '../vendor/three.module.js';
import { ease } from './fall.js';

// Work in metres relative to the axle, before the vehicle's roll. Keep
// orientations absolute, as in Rider.pose, and solve the limbs at full length.
export function tumble(r,b) {
  const {age:t,fall:f}=b.impact;
  if(!f.weight)return;
  const {sign,stand,rise,weight:w}=f;
  const at=f.land;
  const contact=ease(.17,at,t);
  const reach=ease(.11,.37,t)*(1-ease(at,at+.18,t));
  const push=ease(.94,1.34,t)*(1-ease(1.48,1.92,t));
  const roll=f.roll;
  const chestTurn=sign*(.26*contact+.55*rise-.18*stand);
  const base=f.base??={rot:r.R.map(q=>q.clone()),hips:new Vector3(),grip:new Vector3()};
  for(let i=0;i<r.R.length;i++)base.rot[i].copy(r.R[i]);
  base.hips.copy(r.P[r.ix.hips]);
  const lifting=sign>0?'L':'R';
  base.grip.copy(r.P[r.ix['hand'+lifting]]);
  const v=(x,y,z)=>new Vector3(x,y,z);
  const rotation=(x,y=0,z=0)=>new Quaternion().setFromEuler(new Euler(x,y,z,'ZXY'));
  const root=v(f.x,f.y-b.h,f.z);
  const hold=b.vehicle==='skateboard'?0:ease(1.34,1.66,t);
  const lean=-.26-.24*reach-.27*push+.15*stand-.42*hold;
  root.x-=sign*.23*hold*stand;
  root.z-=.18*hold;
  const torso=rotation(lean,chestTurn,roll);
  r.set('hips',rotation(-.17,.23*chestTurn,roll),root);
  r.set('spine',rotation(lean,.67*chestTurn,roll));
  r.set('chest',torso);
  r.set('neck',rotation(lean-.15,chestTurn,roll+.19*sign*contact*(1-stand)));
  r.set('head',rotation(-.23-.39*reach-.34*push,chestTurn+.2*sign,roll+.32*sign*contact*(1-stand)));

  function solve(a,m,end,target,bend,tip,twist){
    const from=r.set(a,new Quaternion());
    const joint=r.joint(from,target,r.len(a,m),r.len(m,end),bend);
    r.set(a,r.aim(a,m,from,joint,twist));
    r.set(m,r.aim(m,end,joint,target,tip));
    r.set(end,tip);
  }
  for(const {s,L} of r.hand) {
    const low=s===sign;
    // The lower arm catches the ground. The upper one crosses the body
    // to push against the road before the hand reaches for the bars.
    r.set('clav'+L,torso);
    const wrist=v(f.x+s*.50,.87,-.33+f.z);
    const down=v(f.x+sign*(low?.78:.30),low?.067:.18,f.z-(low?.37:.55));
    wrist.lerp(down,ease(.17,at-.025,t));
    wrist.lerp(v(f.x+sign*(low?.32:-.24),low?.075:.39,f.z-.39),rise);
    wrist.lerp(v(sign*.27+s*.24,1.02,-.20),stand);
    const palm=rotation(-.32,sign*.15,low?-.23:.22);
    const elbow=v(s*.86,(low?.22:.67)*contact-.61*stand,.8);
    solve('uarm'+L,'farm'+L,'hand'+L,wrist,elbow,palm,torso);
    for(let i=1;i<=5;i++)for(let j=1;j<=3;j++)r.set('f'+i+j+L,palm);

    // Independent knees fold as the boots leave the pedals. One foot
    // comes beneath the pelvis before the other, followed by the step up.
    const ankle=v(f.x*.54+s*.2,.36,f.z+.42);
    ankle.lerp(v(f.x-sign*(low?.57:.44),low?.10:.30,f.z+(low?.55:.72)),contact);
    ankle.lerp(v(sign*(low?.91:.64),.095,f.z+(low?.48:-.27)),rise);
    ankle.lerp(v(sign*.54+s*.17,.095,.15+s*.12),stand);
    const knee=v(.22*s,.25,-1);
    knee.y+=contact*(low?-.20:.30)*(1-rise);
    knee.x+=sign*.32*contact*(1-rise);
    const shoe=rotation(-.08,sign*.15,roll*.82);
    solve('uleg'+L,'lleg'+L,'foot'+L,ankle,knee,shoe,r.R[r.ix.hips]);
    r.set('toe'+L,shoe);
  }

  // Blend rotations, never the end points of bones. The motorcycle helmet
  // reads these same transforms. The torso may land facing down the lane.
  const unroll=r.frame.quaternion.clone().invert();
  const heading=rotation(0,f.angle);
  const turn=unroll.clone().multiply(heading);
  const hip=r.P[r.ix.hips];
  hip.applyQuaternion(heading).sub(r.frame.position).applyQuaternion(unroll);
  hip.lerp(base.hips,1-w);
  for(let i=0;i<r.R.length;i++){
    r.R[i].premultiply(turn).slerp(base.rot[i],1-w);
    const parent=r.par[i];
    if(parent>=0)r.P[i].subVectors(r.J[i],r.J[parent]).applyQuaternion(r.R[parent]).add(r.P[parent]);
  }

  // Reach the upper grip before taking the weight. Solve again after blending
  // so that the wrist follows the bar even while stepping over the saddle.
  if(hold>0){
    const L=lifting, C='clav'+L,A='uarm'+L,M='farm'+L,H='hand'+L;
    const pos=n=>r.P[r.ix[n]], rot=n=>r.R[r.ix[n]];
    const wrist=pos(H).clone().lerp(base.grip,hold);
    const palm=rot(H).clone().slerp(base.rot[r.ix[H]],hold);
    const span=r.len(A,M)+r.len(M,H)-.002;
    if(pos(A).distanceTo(wrist)>span){
      const target=r.joint(pos(C),wrist,r.len(C,A),span,pos(A).clone().sub(pos(C)));
      r.set(C,r.aim(C,A,pos(C),target,rot(C)));
    }
    const bend=pos(M).clone().sub(pos(A)).normalize()
      .lerp(v(-sign*.9,-.8,.35),hold);
    solve(A,M,H,wrist,bend,palm,rot('chest'));
    for(let i=1;i<=5;i++)for(let j=1;j<=3;j++){
      const n='f'+i+j+L;
      r.set(n,rot(n).slerp(base.rot[r.ix[n]],hold));
    }
  }
}
