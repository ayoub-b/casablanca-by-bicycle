import { strict as assert } from 'node:assert';
import { CoastTiming } from '../src/perf.js';
const perf=new CoastTiming();
assert.equal(perf.read(),undefined);
perf.reset();
for(const [s,d,now,live] of [
  [20,1,1,true],[200,1,21,true],[201,1,43,false],[220,1,1000,true],
  [1000,1,1015,true],[1100,2,1047,true],[1300,52,1090,true],[1350,1,2000,true],
  [4995,2,2020,true],[5000,2,2080,true],[5000,2,3000,false]
]) {perf.locate(s,d);perf.sample(now,live);}
assert.deepEqual(perf.read().map(q=>[q.km,q.frames,q.p95,q.over50]),[[1,1,20,0],[2,1,32,0],[5,1,60,1]]);
perf.reset();
assert.deepEqual(perf.read(),[]);
console.log('Route timing excludes stops, menu gaps, side streets and kilometre transitions.');
