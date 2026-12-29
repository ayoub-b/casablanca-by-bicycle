import assert from 'node:assert/strict';
import {Path} from '../src/city.js';
import {tramAhead,tramScan} from '../src/tram-safety.js';
const line=new Path([-200,0,200,0]);
const make=(x,v=9,wait=0)=>({path:line,s:200+x,v,wait});
const stop={x:0,z:13}, head=make(-20);
function scan(b,...trams){return tramScan({trams},b)}
assert.equal(tramScan({tram:101,trams:[head]},stop),null);
assert.equal(tramAhead(null,0,6),9);
assert.equal(tramAhead(scan(stop,head),0,6),1.8);
assert.equal(tramAhead(scan(stop,head),0,0),9);
assert.equal(tramAhead(scan(stop,head),Math.PI,6),9);
assert.equal(tramAhead(scan(stop,head),0,6,.5),.5);
// A stopped train with only the tail, not the first four cars, on the crossing.
const tail=make(56.85,0,9);
assert.ok(tramAhead(scan(stop,tail),0,6)<=2);
assert.equal(tramAhead(scan(stop,make(86)),0,6),9);
assert.equal(tramAhead(scan(stop,make(-20,0,8)),0,6),9);
assert.equal(tramAhead(scan({x:0,z:2.5},tail),Math.PI*.5,5),9);
assert.ok(tramAhead(scan(stop,make(86),head),0,6)<=2);
const bend={s:190,path:new Path([-200,0,0,0,0,160]),v:9,wait:0};
assert.ok(tramAhead(scan({x:-10,z:8},bend),Math.PI/2,5)<=2);
assert.equal(tramAhead(scan({x:10,z:-10},bend),Math.PI/2,5),9);
const life={trams:[head]};
const s=tramScan(life,stop),buf=s.boxes[0];
assert.equal(tramScan(life,stop).boxes[0],buf);
life.trams=[make(112)];
assert.equal(tramScan(life,stop),null);
console.log('Approach, wait, last car, multiple trains, parallel travel, curves, reuse OK');
assert.equal(tramScan({tram:280,trams:[head]},stop),null);
assert.ok(tramAhead(scan({x:0,z:13},make(-11,0,.1)),0,5)<3,'accelerate after the dwell');
assert.equal(tramAhead(scan({x:0,z:13},make(-11,0,9)),0,5),9,'remain at the stop');
assert.equal(tramAhead(scan({x:0,z:5},make(-18,9,9)),0,5),9,'brake under dwell');
if(process.argv.includes('--bench')){
  const path=new Path(Array.from({length:4000},(_,i)=>i%2?Math.sin(i/120)*7:(i-2000)*3));
  let sum=0;
  for(const n of [0,1,2,4]){
    const life={tram:n?15:180,trams:Array.from({length:24},(_,j)=>({
      path,s:path.length/2+(j<n?-20+j*17:j*130),v:9,wait:0
    }))};
    const trials=[];
    for(let i=0;i<8;i++){
      const start=performance.now();
      for(let j=0;j<800;j++){
        const s=tramScan(life,stop);
        for(let k=0;k<23;k++)sum+=tramAhead(s,k*.02,j%8);
      }
      trials.push((performance.now()-start)*1000/800);
    }
    const median=trials.slice(1).sort((a,b)=>a-b)[3];
    const bytes=life.tramForecast?.boxes.reduce((a,b)=>a+b.data.byteLength,0)||0;
    console.log(n,'of 24 nearby, scan + 23 predictions, median',median.toFixed(2),'µs,',bytes,'buffer bytes');
  }
  assert.ok(Number.isFinite(sum));
}
