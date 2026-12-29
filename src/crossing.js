// A crossing is a single route. Load its surroundings before the first
// turn of the pedals so the render loop never has to replace the city.
import {selectVerges} from './verges.js';
import {trackwork} from './static-tram.js';
import {Path} from './city.js';
import {grab} from './kit.js';
const get=async key=>(await grab('data/network/'+key+'.json')).json();
const tileSize=2400;
const gridSize=512;

function swath(track){
  const cells=new Map(),path=[];
  const count=Math.ceil(track.length/145);
  for(let i=0;i<=count;i++){
    const {x,z}=track.at(i*track.length/count);
    const p=[x,z,i===0||i===count?380:265];
    path.push(p);
    const a=Math.floor(x/gridSize),b=Math.floor(z/gridSize);
    for(let u=a-1;u<=a+1;u++)for(let v=b-1;v<=b+1;v++){
      const index=u*4096+v;
      if(!cells.has(index))cells.set(index,[]);
      cells.get(index).push(p);
    }
  }
  function nearby(x,z,extra=0){
    const block=cells.get(Math.floor(x/gridSize)*4096+Math.floor(z/gridSize));
    if(block)for(const p of block)if((x-p[0])**2+(z-p[1])**2<=(p[2]+extra)**2)return true;
    return false;
  }
  function keepRoad([k,,,,line]){
    const margin=k<=2?70:k<5?0:-65;
    let x=line[0]/10,z=line[1]/10;
    if(nearby(x,z,margin))return true;
    for(let j=2;j<line.length;j+=2){
      const dx=line[j]/10,dz=line[j+1]/10;
      if(dx*dx+dz*dz>120**2&&nearby(x+dx/2,z+dz/2,margin))return true;
      x+=dx;z+=dz;
      if(nearby(x,z,margin))return true;
    }
    return false;
  }
  const clip=([roads,plots,green,trees,names,recovered=[]])=>[
    roads.filter(keepRoad),
    plots.filter(b=>nearby(b[3][0][0]/10,b[3][0][1]/10,45)),
    green.filter(r=>nearby(r[0]/10,r[1]/10,105)),
    trees.filter(t=>nearby(t[0]/10,t[1]/10)),
    names.filter(t=>nearby(t[1],t[2],-65)),
    recovered.filter(b=>nearby(b[3][0][0]/10,b[3][0][1]/10,10))
  ];
  const touches=key=>{
    const [u,v]=key.split('_').map(q=>(Number(q)+.5)*tileSize);
    return path.some(([x,z,r])=>Math.max(0,Math.abs(u-x)-tileSize/2)**2+
        Math.max(0,Math.abs(v-z)-tileSize/2)**2<=(r+260)**2);
  };
  return {path,touches,clip};
}

const rides=new Set('atlantique corniche golf levant maarif palmiers marches sud deuxmars orient sidibelyout est couchant jardins anfa sudest'.split(' '));
export async function crossing(slug,read=get,planner,budget){
  const via=/^traversee-([a-z0-9]{1,3})-([a-z0-9]{1,3})-([a-z0-9]{1,3})$/.exec(slug);
  if(via){
    const {planVia,markVia}=await import('./waypoint.js');
    const t=await planVia(via[1],via[2],via[3],planner,budget);
    if(t.reason)return null;
    const study=await follow(t,slug,t.points,t,read);
    // Defence against a stale budget file. Never build an oversized scene.
    const count=study.parts.reduce((n,[w,h,,,,f=[]])=>n+w.length+h.length+f.length,0);
    if(count>=10000)return null;
    markVia(study.track,t.viaIndex);
    return study;
  }
  const pair=/^traversee-([a-z0-9]{1,3})-([a-z0-9]{1,3})$/.exec(slug);
  if(pair){
    const plan=planner||(await import('./itinerary.js')).planRide;
    const suggestion=await plan(pair[1],pair[2]);
    if(!suggestion)return null;
    return follow(suggestion,slug,suggestion.points,suggestion,read);
  }
  if(!slug.startsWith('traversee-')||!rides.has(slug.slice(10)))return null;
  const [detail,catalog]=await Promise.all([read(slug),read('starts')]);
  const {line,fr,ar,to}=detail;
  const pts=[];
  let u=0,v=0;
  for(let i=0;i<line.length;i+=2){
    u+=line[i];v+=line[i+1];pts.push(u/10,v/10);
  }
  return follow({fr,ar,to},slug,pts,catalog,read);
}

async function follow({fr,ar,to},slug,pts,catalog,read){
  const track=new Path(pts);
  const {x,z,dx,dz}=track.at(0),bearing=Math.atan2(dx,-dz)*180/Math.PI;
  const {path,touches,clip}=swath(track);
  const keys=catalog.keys.filter(touches);
  const west=path.some(([x,z,r])=>x-r < -8340 && z+r>2450 && z-r<7100);
  const [sections,shore,profiles,estates,tracks,verges]=await Promise.all([
    Promise.all(keys.map(async key=>clip(await read(key)))),
    read('shore'),read('profiles'),west?read('west'):null,keys.length?read('trackwork'):null,
    keys.length?read('verges'):null
  ]);
  const parts=sections.filter(t=>t[0].length);
  return {fr,ar,to,x,z,bearing,slug,track,path,keys,parts,shore,profiles,estates,
    verges:verges?selectVerges(verges,path):null,
    trackwork:tracks?trackwork(tracks,path):null};
}
