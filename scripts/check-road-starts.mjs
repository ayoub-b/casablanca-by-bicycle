// Run with node scripts/check-road-starts.mjs. Load the road network once
// and add the passive T1–T4 tracks to the same exclusion grid used in game.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {City,Path} from '../src/city.js';
import {linkDistrict,studyStart} from '../src/atlas.js';
import {trackwork,trackStops} from '../src/static-tram.js';
import {attachView,viewFragment} from '../src/free-look.js';

const json=name=>JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url)));
const read=key=>json('network/'+key);
const {keys,starts,names}=read('starts'),data=json('city'),path=[[0,0,35000]];
linkDistrict(data,{parts:keys.map(read),shore:read('shore'),path,profiles:read('profiles'),
  estates:read('west'),verges:read('verges'),trackwork:trackwork(read('trackwork'),path)});
const city=new City(data);
trackStops(city,[],[],[],()=>{});
let centred=0,shifted=0,sum=0,twoWay=0,twoShifted=0;
const example={};
for(const [i,[street,x,z,bearing]] of starts.entries()){
  const id=i.toString(36),slug='route-'+id;
  const start=studyStart(city,Object.freeze({x,z,bearing,slug,fr:names[street]}));
  assert.ok(start,slug);
  assert.deepEqual([start.x,start.z],[x,z],slug+' map marker');
  const {arrival:a}=start;
  assert.equal(a.yaw,bearing*Math.PI/180);
  const c=Math.cos(a.yaw),s=Math.sin(a.yaw);
  const side=(a.x-x)*c+(a.z-z)*s,forward=(a.x-x)*s-(a.z-z)*c;
  assert.ok(Math.abs(forward)<1e-8,slug+' moved along road');
  assert.ok(side>=0&&side<=2.400001,slug+' wrong side');
  const {edge}=city.nearestStreet(x,z,e=>e.kind<=4,30);
  if(!edge.one)twoWay++;
  if(!side){centred++;continue}
  shifted++;
  if(!edge.one)twoShifted++;
  sum+=side;
  if(['nj','17v','t2','va','k4'].includes(id))example[id]=Number(side.toFixed(2));
  // Sample at twice the density of the initial test. The clearance
  // tolerance allows the quarter metre between samples.
  for(let d=0;d<=4;d+=.25){
    const u=a.x+d*s,v=a.z-d*c;
    assert.ok(city.clearance(u,v,2)>=(d?.75:1.2),slug+' obstacle');
    assert.ok(!city.railed(u,v,1.85),slug+' tram');
    assert.ok(!city.inSea(u,v)&&!city.roof(u,v),slug+' dry open ground');
    assert.ok(edge.path.project(u,v).d<=edge.w*.5-.75,slug+' road edge');
  }
}
assert.equal(starts.length,3313);
assert.ok(shifted>2600&&twoShifted>740);
console.log({starts:starts.length,centred,shifted,twoWay,twoShifted,
  meanShiftMetres:Number((sum/shifted).toFixed(2)),example});

// Reproduce the parking bay directly behind the bike at Ali Yata.
// The full offset crosses the car body, but the last 55 cm are usable.
{
  const [street,x,z,bearing]=starts[parseInt('k4',36)];
  const {edge}=city.nearestStreet(x,z,e=>e.kind<=4,30);
  const p=edge.path.at(78),offset=edge.w*.5-.95;
  const X=p.x-p.dz*offset,Z=p.z+p.dx*offset;
  city.addSolid(X-p.dx*1.3,Z-p.dz*1.3,X+p.dx*1.3,Z+p.dz*1.3,.8);
  assert.ok(Math.abs(city.clearance(x,z,2)-1.76735)<.001);
  const {arrival:a}=studyStart(city,{x,z,bearing,slug:'route-k4',fr:names[street]});
  assert.ok(Math.abs(Math.hypot(a.x-x,a.z-z)-.55)<.001);
  assert.ok(city.clearance(a.x,a.z,2)>=1.2);
}

// A parked car, wall or track ahead of the first pedal stroke must be
// considered even when the immediate start itself is unobstructed.
const edge={path:new Path([0,5,0,-12]),name:0,w:8};
const rider={x:0,z:0,bearing:0,slug:'route-1',fr:'Test'};
const street={names:[['Test']],roof:()=>0,inSea:()=>false,clearance:()=>2,railed:()=>false,
  nearestStreet:()=>({edge,s:5,d:0})};
const spawn=(test,point=rider)=>studyStart({...street,...test},point).arrival;
assert.equal(spawn({}).x,2.4);
assert.ok(spawn({clearance:(x,z)=>z< -2?Math.abs(3.05-x)-.8:2}).x<1.3);
assert.equal(spawn({railed:(x,z)=>z< -2}).x,0);
assert.equal(spawn({roof:x=>x>0?4:0}).x,0);
for(const point of [{...rider,track:edge.path},{...rider,slug:'traversee-1-2'},
  {...rider,slug:'atlas-c1'},{...rider,front:[1,0,1,-1]}])
  assert.deepEqual(spawn({},point),{x:0,z:0,yaw:0});
const exact={slug:'route-1',x:.273,z:-1.062};
attachView(exact,viewFragment(33.55,-7.65,0,{yaw:.45,up:.12},'first'),street);
assert.deepEqual(exact.arrival,{x:.273,z:-1.062,yaw:0});
console.log('Markers, available headroom, obstacles, track, pilot and shared views passed.');
process.exit(0);
