// The planner is loaded only when the player chooses their own endpoints.
// Integer positions, distances and intermediate vertices are in decimetres.
const root=new URL('../data/network/',import.meta.url);
let pending;
async function get(name){
  const res=await fetch(new URL(name,root));
  if(!res.ok)throw Error('Network file unavailable: '+name);
  return name.endsWith('.bin')?res.arrayBuffer():res.json();
}

export function routingTable(buffer,catalog){
  const data=new Uint8Array(buffer);
  let cursor=0;
  function read(){
    let x=0;
    for(let shift=0;shift<=28;shift+=7){
      if(cursor>=data.length)break;
      const byte=data[cursor++];
      x|=(byte&127)<<shift;
      if(byte<128)return x;
    }
    throw Error('Invalid road graph');
  }
  const signed=()=>{const x=read();return (x>>>1)^-(x&1)};
  const n=read(),count=read(),labels=read(),size=read();
  if(size!==catalog.starts.length||n>100000||count>150000)throw Error('Unexpected road graph size');
  const names=[''],decoder=new TextDecoder();
  for(let i=0;i<labels;i++){
    const len=read();
    names.push(decoder.decode(data.subarray(cursor,cursor+len)));cursor+=len;
  }
  const stops=Int32Array.from({length:size},()=>read()-1);
  let x=0,z=0;
  const xy=new Int32Array(n*2);
  for(let i=0;i<xy.length;i+=2){
    xy[i]=x+=signed();xy[i+1]=z+=signed();
  }
  // Opposite directions share the same polyline and label. The low
  // bit of the arc index records which way to decode the shape.
  const first=new Int32Array(n).fill(-1),next=new Int32Array(count*2);
  const target=new Int32Array(count*2),cost=new Float64Array(count);
  const meta=new Int32Array(count),offset=new Int32Array(count);
  const factors=[1,1.04,1.12,1.52,3];
  function add(slot,u,v){
    next[slot]=first[u];first[u]=slot;target[slot]=v;
  }
  let a=0;
  for(let i=0;i<count;i++){
    a+=read();
    const b=a+signed(),d=read(),flags=read();
    if(a>=n||b<0||b>=n||!d)throw Error('Edge outside graph');
    meta[i]=flags;cost[i]=d*factors[(flags>>1)&7];
    add(i*2,a,b);
    if(!(flags&1))add(i*2+1,b,a);
    else target[i*2+1]=a;
    offset[i]=cursor;
    for(let j=read()*2;j>0;j--)read();
  }
  if(cursor!==data.length)throw Error('Extra routing data');

  function lookup(start,end){
    const src=stops[start],dst=stops[end];
    if(src==null||dst==null||src<0||dst<0||src===dst)return null;
    const dist=new Float64Array(n).fill(Infinity);
    const previous=new Int32Array(n).fill(-1);
    const heap=new Int32Array(n),rank=new Int32Array(n).fill(-1);
    let used=0;
    function put(u,d,slot){
      dist[u]=d;previous[u]=slot;
      let i=rank[u]<0?used++:rank[u];
      while(i>0){
        const j=(i-1)>>1,parent=heap[j];
        if(dist[parent]<=d)break;
        heap[i]=parent;rank[parent]=i;i=j;
      }
      heap[i]=u;rank[u]=i;
    }
    put(src,0,-1);
    while(used){
      const u=heap[0],last=heap[--used];
      if(u===dst)break;
      rank[u]=-2;
      if(used){
        let i=0;
        for(;;){
          let j=i*2+1;
          if(j>=used)break;
          if(j+1<used&&dist[heap[j+1]]<dist[heap[j]])j++;
          if(dist[last]<=dist[heap[j]])break;
          heap[i]=heap[j];rank[heap[i]]=i;i=j;
        }
        heap[i]=last;rank[last]=i;
      }
      for(let j=first[u];j>=0;j=next[j]){
        const v=target[j];
        if(rank[v]===-2)continue;
        const d=dist[u]+cost[j>>1];
        if(d<dist[v])put(v,d,j);
      }
    }
    if(previous[dst]<0)return null;
    const legs=[];
    for(let v=dst;v!==src;){
      const slot=previous[v];
      legs.push(slot);v=target[slot^1];
    }
    const points=[],streets=new Map();
    let metres=0;
    function append(u,v){
      const px=u/10,pz=v/10;
      if(points.length){
        const d=Math.hypot(px-points.at(-2),pz-points.at(-1));
        if(!d)return;
        metres+=d;
      }
      points.push(px,pz);
    }
    append(xy[src*2],xy[src*2+1]);
    for(const slot of legs.reverse()){
      const i=slot>>1,b=target[slot],origin=target[(i<<1)+1],before=metres;
      let u=xy[2*origin],v=xy[2*origin+1];
      cursor=offset[i];
      const len=read();
      if(len){
        const shape=[];
        for(let j=0;j<len;j++)shape.push(u+=signed(),v+=signed());
        for(let j=0;j<len;j++){
          const k=(slot&1?len-1-j:j)*2;
          append(shape[k],shape[k+1]);
        }
      }
      append(xy[2*b],xy[2*b+1]);
      const name=names[meta[i]>>4];
      if(name)streets.set(name,(streets.get(name)||0)+metres-before);
    }
    if(metres<15)return null;
    const title=k=>catalog.names[catalog.starts[k][0]];
    const gap=(k,u)=>Math.hypot(catalog.starts[k][1]-xy[u*2]/10,catalog.starts[k][2]-xy[u*2+1]/10);
    const from=title(start),to=title(end);
    const selected=[...streets].filter(([s,d])=>s!==from&&s!==to&&d>100)
      .sort((a,b)=>b[1]-a[1]).slice(0,4).map(([s])=>s);
    const via=[...streets.keys()].filter(s=>selected.includes(s));
    return {keys:catalog.keys,id:start.toString(36)+'-'+end.toString(36),fr:'Ma traversée',ar:'جولتي',from,to,
      offsetA:gap(start,src),offsetB:gap(end,dst),via,metres:Math.round(metres),points};
  }
  return {lookup,stops,n,count};
}

export async function planRide(from,to){
  for(const id of [from,to])if(!/^[a-z0-9]{1,3}$/.test(id)||parseInt(id,36).toString(36)!==id)return null;
  const graph=await load();
  return graph.lookup(parseInt(from,36),parseInt(to,36));
}

function load(){
  return pending??=Promise.all([get('routing.bin'),get('starts.json')])
    .then(([data,starts])=>({...routingTable(data,starts),catalog:starts}))
    .catch(e=>{pending=null;throw e});
}

// Offer an alternative for an isolated point. Never replace a chosen pin
// silently, especially across a divided road or at a one-way exit.
export async function nearbyStop(id){
  const k=parseInt(id,36);
  if(!Number.isInteger(k)||k.toString(36)!==id)return null;
  const {stops,catalog}=await load();
  if(stops[k]!==-1)return null;
  const [street,x,z]=catalog.starts[k];
  let best=Infinity,option=null;
  for(let i=0;i<stops.length;i++){
    if(stops[i]<0)continue;
    const [key,u,v]=catalog.starts[i];
    const d=Math.hypot(u-x,v-z);
    const score=d+(street===key?0:100);
    if(d>800||score>=best)continue;
    best=score;
    option={id:i.toString(36),name:catalog.names[key],distance:Math.round(d)};
  }
  return option;
}
