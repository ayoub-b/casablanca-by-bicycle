// The last 20 samples live on this device only. A WebKit process kill
// may deliver no JS event at all. An unfinished record is evidence of
// an interruption, never proof that Safari ran out of memory.
const CURRENT='casa.health.v1', PREVIOUS='casa.incident.v1', TAB='casa.active.v1';
export const BUILD='phone-memory-3';
const read=(key)=>{
  try{
    const item=JSON.parse(localStorage.getItem(key));
    if(item?.version===1 && Array.isArray(item.samples))return item;
  }catch{}
  return null;
};
function save(key,value){
  try{localStorage.setItem(key,JSON.stringify(value));return true}
  catch{return false}
}
export function localReport(){
  return {current:read(CURRENT),previous:read(PREVIOUS)};
}
export function clearReport(){
  try{localStorage.removeItem(CURRENT);localStorage.removeItem(PREVIOUS)}catch{}
  try{sessionStorage.removeItem(TAB)}catch{}
}
export function downloadReport(data){
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const link=document.createElement('a');
  link.href=URL.createObjectURL(blob);
  link.download='casablanca-performance.json';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
function unfinished(last,now){
  return last && ['loading','active','background'].includes(last.state) &&
    now>=last.at && now-last.at<30*60*1000;
}
// WebKit may restore a terminated tab as a navigation, or lose its
// session storage on reload. A normal pagehide marks the entry 'left'.
// Never assume that a fresh visit with no matching marker was a crash.
export function interruptedTab(client,last=read(CURRENT),now=Date.now()){
  if(!unfinished(last,now))return false;
  let tab;
  try{tab=sessionStorage.getItem(TAB)}catch{}
  const same=tab===String(last.started);
  if(client.iphone)return same || (!tab && client.navigation==='reload');
  return same && client.navigation==='reload' && last.state!=='loading';
}
export function clientInfo(){
  // Record reported versions, never a full user agent, device identifier,
  // GPS position, URL, speech or user input.
  const agent=navigator.userAgent;
  return {
    iphone:/iPhone|iPod/.test(agent),
    appleOS:agent.match(/(?:iPhone OS |CPU OS )([\d_]+)/)?.[1]?.replaceAll('_','.'),
    webkit:agent.match(/AppleWebKit\/([\d.]+)/)?.[1],
    browser:agent.match(/(?:CriOS|FxiOS|EdgiOS|Chrome|Firefox|Version)\/[\d.]+/)?.[0],
    navigation:performance.getEntriesByType?.('navigation')?.[0]?.type,
    pixelRatio:devicePixelRatio
  };
}
export function faultInfo(error,source,line){
  const name=String(error?.name||'Error');
  // Keep the module and line. Error messages and stacks can include
  // an address typed into search or a location shared in a ride link.
  const at=String(source||error?.stack||'').match(/\/(?:src|vendor)\/([\w.-]+\.js)(?::(\d+))?/);
  return {name:/^[a-zA-Z]+Error$/.test(name)?name:'Error',module:at?.[1],line:line||Number(at?.[2])||undefined};
}

export class RideLog {
  constructor(client,snapshot,now=Date.now){
    this.now=now;
    this.snapshot=snapshot;
    const start=now(),last=read(CURRENT);
    this.previous=read(PREVIOUS);
    this.interrupted=false;
    if(unfinished(last,start)){
      // A second tab can also leave this record. Keep a confirmed fault
      // separately so opening another page cannot destroy that evidence.
      const prior={...last,state:'unfinished',lastState:last.state};
      this.interrupted=interruptedTab(client,last,start);
      if(this.interrupted || !this.previous || this.previous.state==='unfinished' || start-this.previous.at>86400000){
        this.previous=prior;
        save(PREVIOUS,prior);
      }
    }
    this.current={version:1,build:BUILD,started:start,client,state:'loading',samples:[],faults:[]};
    this.due=0;
    this.persistent=false;
  }
  sample(event,detail){
    if(this.stopped)return;
    const r=this.current;
    r.at=this.now();
    let data;
    try{data=this.snapshot()}catch{data={incomplete:true}}
    const item={ms:r.at-r.started,event,...data};
    if(detail)item.detail=detail;
    if(r.samples.length>=20)r.samples.shift();
    r.samples.push(item);
    this.persistent=save(CURRENT,r);
  }
  tick(ms){
    if(ms<this.due||this.stopped)return;
    this.due=ms+5000;
    this.sample('sample');
  }
  state(value){
    if(this.stopped)return;
    this.current.state=value;
    try{
      if(value==='active'||value==='loading'||value==='background')sessionStorage.setItem(TAB,String(this.current.started));
      if(value==='left')sessionStorage.removeItem(TAB);
    }catch{}
    this.sample(value);
  }
  fault(kind,details){
    if(this.stopped)return;
    const r=this.current;
    if(r.faults.length>=4)r.faults.shift();
    r.faults.push({kind,ms:this.now()-r.started,...details});
    this.sample(kind);
  }
  stop(kind,details){
    if(this.stopped)return;
    this.current.state=kind;
    this.fault(kind,details);
    this.stopped=true;
    save(PREVIOUS,this.current);
  }
  report(){
    return {current:this.current,previous:this.previous,persistent:this.persistent};
  }
}
