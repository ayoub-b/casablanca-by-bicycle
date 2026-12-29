import assert from 'node:assert/strict';
import {Path} from '../src/city.js';
import {Directions} from '../src/directions.js';
import {RouteGuide} from '../src/route-guide.js';

const pts=[];
for(let i=0;i<111;i++)pts.push(0,-i);
for(let i=1;i<=200;i++)pts.push(i,-110);
const road=new Path(pts);
const directions=new Directions(road),clock={value:3};
const guide=new RouteGuide(clock,false);
function step(s,mode='turns',clear=false){
  const pos={s,d:0},p=road.at(s);
  const cue=directions.update({yaw:Math.atan2(p.dx,-p.dz),v:6},pos,.15);
  guide.marks(directions,pos,cue,mode,clear);
  return cue;
}
guide.follow(road,true);
assert.equal(step(8),null);
assert.equal(guide.visible,false,'straight roads have no default paint');
const turn=step(89);
assert.deepEqual(turn,{arrow:'↱',distance:21});
assert.ok(guide.visible);
assert.equal(guide.material.uniforms.uTurn.value,110);
assert.equal(guide.material.uniforms.uSide.value,1);
const geom=guide.geometry;
assert.ok(geom.drawRange.start>0&&geom.drawRange.count<geom.index.count/10);
assert.ok(step(97,'map'));
assert.ok(!guide.visible,'map cues survive without paint');
step(98,'full');
assert.ok(guide.visible&&geom.drawRange.count===Infinity);
assert.equal(guide.material.uniforms.uTurn.value,-1);
step(100,'full',true);
assert.ok(!guide.visible,'unobstructed view takes precedence');
step(101);
assert.equal(guide.geometry,geom,'switching guide does not allocate another mesh');
assert.ok(guide.visible&&geom.drawRange.count<geom.index.count);
step(116);
assert.ok(guide.visible,'exit marks stay visible through the turn');
step(125);
assert.equal(guide.visible,false,'exit marks clear on the straight');
guide.marks(directions,{s:157,d:15},null,'turns',false);
assert.ok(guide.visible,'rider off the route gets a reference');
assert.equal(guide.material.uniforms.uSide.value,0);
guide.marks(directions,{s:158,d:0},{wrong:true},'turns',false);
assert.ok(guide.visible);
guide.follow(null,false);
assert.ok(!guide.visible);
guide.follow(road,false);
assert.ok(guide.visible&&guide.geometry.drawRange.count===Infinity,'normal race route');
assert.equal(guide.material.uniforms.uT,clock);
assert.equal(new RouteGuide(clock,true).material.uniforms.uT.value,0);
// Check which physical side of the road gets the arrow tips. The road can
// run in any direction, so a sign in world coordinates is not enough.
for(const [x,z] of [[0,-1],[1,0],[0,1],[-1,0]])for(const sign of [-1,1]){
  const rx=-z*sign,rz=x*sign;
  const path=new Path([0,0,x*20,z*20,x*32,z*32,x*32+rx*20,z*32+rz*20]);
  const dir=new Directions(path),pos={s:18,d:0};
  const cue=dir.update({yaw:Math.atan2(x,-z),v:4},pos,.1);
  assert.equal(cue.arrow,sign>0?'↱':'↰');
  guide.follow(path,true);
  guide.marks(dir,pos,cue,'turns',false);
  const side=guide.material.uniforms.uSide.value;
  assert.equal(side,sign);
  const {aS,position}=guide.geometry.attributes;
  // Compare the signed cross-track coordinate with the actual exit vector.
  for(let i=2;i<4;i++){
    const across=(aS.getY(i)*2-1)*side;
    const towardExit=(position.getX(i)-x*20)*rx+(position.getZ(i)-z*20)*rz;
    assert.ok(across*towardExit>0,'tip points toward the outgoing road');
  }
}
console.log('Route guidance passed. Turns, map, full route, cleared view, wrong way and race.');
process.exit(0);
