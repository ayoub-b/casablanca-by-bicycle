import {readFileSync} from 'node:fs';
import {compileFunction} from 'node:vm';
import {clearApproach,pushBike} from '../src/pass-gap.js';
import {scanTurns,turnAhead} from '../src/road-turn.js';
import {tramScan,tramAhead} from '../src/tram-safety.js';

// Keep the controller under test identical to the one in the browser entry
// point. Only its closure is needed, never the DOM, audio or render setup.
const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const start=source.indexOf('let laneAt ='),end=source.indexOf('// Briefly frame',start);
if(start<0 || end<=start || !source.slice(start,end).includes('function steerSelf')){
  throw Error('Cannot locate the assisted steering controller');
}
const controller=compileFunction('let rung=0;\n'+source.slice(start,end)+'\nreturn steerSelf;',
  ['route','G','target','act','clearApproach','pushBike','tramAhead','tramScan','scanTurns','turnAhead']);

export function assistedDriver(track,city,life,trams=tramScan,turns=scanTurns){
  return controller(track,{city,life},{crossing:true,path:track},{bell(){}},
    clearApproach,pushBike,tramAhead,trams,turns,turnAhead);
}
