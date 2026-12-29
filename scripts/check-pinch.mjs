// Three pre-contact snapshots, translated and rotated independently
// of their map positions. Also test the walking manoeuvre itself.
import {readFileSync} from 'node:fs';
import {compileFunction} from 'node:vm';
import assert from 'node:assert/strict';
import {gapHeading} from '../src/pass-gap.js';
const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const start=source.indexOf('function noseBlocked('),end=source.indexOf('// Briefly frame',start);
assert.ok(start>0&&end>start);
const blocked=compileFunction(source.slice(start,end)+'\nreturn noseBlocked;')();
for(const [x,z,heading,angle,speed,half] of [
  [.013,1.085,1.779,-4.251,.883,.9],
  [-.732,1.659,-1.237,-2.146,.272,2.15],
  [.426,-3.224,-41.055,.02,.495,2.15]
])for(let i=0;i<8;i++){
 const a=i*Math.PI/4,b={x:1000,z:-4000,v:speed,yaw:angle+a};
 const c={X:b.x+x*Math.cos(a)-z*Math.sin(a),Z:b.z+x*Math.sin(a)+z*Math.cos(a),v:0,yaw:heading+a,half};
 const life=half<1?{cars:[],mopeds:[c]}:{cars:[c],mopeds:[]};
 const before=JSON.stringify({b,life});
 assert.equal(blocked(life,b),true);
 assert.equal(blocked(life,{...b,yaw:b.yaw+Math.PI}),false);
 assert.equal(blocked(life,{...b,z:b.z-20}),false);
 assert.equal(JSON.stringify({b,life}),before);
 c.v=3;
 assert.equal(blocked(life,b),false);
 c.v=0;c.off=true;
 assert.equal(blocked(life,b),false);
}
const city={clearance:(x,z,r)=>r},bike={vehicle:'bicycle',x:0,z:0,yaw:0,v:0};
const car={X:1.9,Z:-3.3,dx:0,dz:-1,yaw:0,half:2.15,v:0};
const life={cars:[car],mopeds:[],people:[],departures:[],trams:[]};
const go=()=>gapHeading(city,life,bike,{x:0,z:-8},.56,{x:0,z:0,dx:0,dz:-1,width:8});
assert.ok(Math.abs(go())<1e-8);
car.yaw=Math.PI/2;
const side=go();
assert.ok(side<-.2);
car.dx=1;car.dz=0;
assert.equal(go(),side,'road tangent cannot change the stationary body');
console.log('Pre-contact braking in 24 poses, direction, departure and stationary vehicle heading verified.');
