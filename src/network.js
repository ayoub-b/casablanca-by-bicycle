// The overview and its photographs stay out of the game. Load only tiles
// intersecting this ride, then discard geometry away from its corridor.
import {grab} from './kit.js';
import {selectVerges} from './verges.js';
import {trackwork} from './static-tram.js';
const get=async key=>(await grab('data/network/'+key+'.json')).json();
const size=2400;
export function corridor(catalog,slug) {
  if(!/^route-[0-9a-z]{1,3}$/.test(slug))return;
  const id=parseInt(slug.slice(6),36);
  const start=catalog.starts[id];
  if(!start||id.toString(36)!==slug.slice(6))return;
  const [street,x,z,bearing]=start;
  const fr=catalog.names[street];
  // Samples can be on opposite carriageways. Follow neighbours of this
  // street, but avoid distant namesakes and unrelated unnamed stretches.
  const path=[[x,z,1050]];
  if(!fr.startsWith('Voies ')){
    // Route endpoints are selectable starts, not additional scenery anchors.
    // Keep loading the same free-ride corridor after adding more itineraries.
    const limit=catalog.corridorCount??catalog.starts.length;
    const remaining=[];
    for(let i=0;i<limit;i++){
      const s=catalog.starts[i];
      if(s!==start&&s[0]===street&&(s[1]-x)**2+(s[2]-z)**2<4000**2)remaining.push(s);
    }
    for(let i=0;i<path.length && path.length<34;i++){
      const [u,v]=path[i];
      for(let j=remaining.length-1;j>=0;j--){
        const [,a,b]=remaining[j];
        if((u-a)**2+(v-b)**2<590**2){
          path.push([a,b,480]);remaining.splice(j,1);
        }
      }
    }
  }
  const keys=catalog.keys.filter(key=>{
    const [a,b]=key.split('_').map(n=>(Number(n)+.5)*size);
    return path.some(([u,v,r])=>Math.max(0,Math.abs(a-u)-size/2)**2+
      Math.max(0,Math.abs(b-v)-size/2)**2<(r+195)**2);
  });
  return {x,z,bearing,fr,slug,path,keys};
}

export function clipTile(data,path) {
  const close=(x,z,margin=0)=>{
    for(let i=0;i<path.length;i++){
      const p=path[i];
      if((x-p[0])**2+(z-p[1])**2<(p[2]+margin)**2)return true;
    }
    return false;
  };
  const [roads,houses,parks,trees,places,recovered=[]]=data;
  // Facades fitted back to the kerb use a tighter envelope. The first
  // 320 m also cover the gaps between consecutive points on the same road.
  function onStreet([,,,[p]]){
    const x=p[0]/10,z=p[1]/10;
    return path.some(([u,v])=>(x-u)**2+(z-v)**2<320**2);
  }
  return [
    roads.filter(r=>{
      const p=r[4];
      // The short Youssoufia link ends at the start of the eastern
      // carriageway of La Croix. Keep both sides of that junction together.
      if(r[6]===40520923)return close((p[0]+p[2])/10,(p[1]+p[3])/10,325);
      return close(p[0]/10,p[1]/10,r[0]<=2?325:125);
    }),
    houses.filter(b=>close(b[3][0][0]/10,b[3][0][1]/10,60)),
    parks.filter(r=>close(r[0]/10,r[1]/10,220)),
    trees.filter(r=>close(r[0]/10,r[1]/10)),
    places.filter(r=>close(r[1],r[2])),
    recovered.filter(onStreet)
  ];
}

export async function networkStart(slug,read=get) {
  const ride=corridor(await read('starts'),slug);
  if(!ride)return null;
  const west=ride.path.some(([x,z,r])=>x-r < -8340 && z+r>2450 && z-r<7100);
  const [parts,shore,profiles,estates,tracks,verges]=await Promise.all([
    Promise.all(ride.keys.map(async key=>clipTile(await read(key),ride.path))),
    ride.keys.length?read('shore'):[],read('profiles'),west?read('west'):null,
    ride.keys.length?read('trackwork'):null,
    ride.keys.length?read('verges'):null
  ]);
  return {...ride,parts:parts.filter(t=>t[0].length),shore,profiles,estates,
    verges:verges?selectVerges(verges,ride.path):null,
    trackwork:tracks?trackwork(tracks,ride.path):null};
}
