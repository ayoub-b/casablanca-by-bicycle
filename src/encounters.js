import { obstructed, relative } from './spatial.js';
import { replies } from './replies.js';

// Memory belongs to the pedestrian, never to the mesh or voice shared
// by several neighbours. Life clears it when a walker slot is recycled.
export function respond(q,event,t,speed) {
  const m=q.encounter??={
    actor:(q.f?2:0)+((q.face||q.who||0)%2),
    last:-Infinity, bell:-Infinity, rings:0, wary:0, contact:-Infinity
  };
  const away=t-m.last;
  m.last=t;
  if(event==='fall')return 'help';
  if(event==='brush') {
    m.contact=t;
    m.wary=t+180;
    return 'touch';
  }
  if(event==='scare') {
    if(t-m.contact<1)return;
    const known=t<m.wary;
    m.wary=Math.max(m.wary,t+75);
    return known?'wary':'warn';
  }
  if(event==='yield') {
    if(t<m.wary) {
      m.wary=0;
      return 'ease';
    }
    return 'thanks';
  }
  if(event!=='greet')return;
  m.rings=t-m.bell<11?m.rings+1:1;
  m.bell=t;
  // After the second bell a look is enough.
  if(m.rings>2)return;
  if(t<m.wary)return 'wary';
  if(m.rings===2)return 'again';
  if(speed>5)return 'rush';
  if(away<900)return 'back';
  return 'hello';
}

const priority={fall:5,brush:4,scare:3,yield:2,greet:1};
const delay={fall:.58,brush:.17,scare:.23,yield:.36,greet:.31};

export class Encounters {
  recent=new Map();

  reset() {
    this.checkIn=null;
    this.pending?.release?.();
    this.pending?.controller.abort();
    this.pending=null;
  }

  offer(play,event) {
    const {audio,G}=play.h, s=audio.street, q=event.person;
    if(!q || !s?.exchange || !audio.on)return false;
    const t=s.c.currentTime, speed=Math.abs(G.bike.v);
    const kind=respond(q,event.k,t,speed);
    const m=q.encounter;
    if(m.wary>t || m.rings>1)q.wave=0;
    if(!kind)return true;
    if(event.k==='brush' || event.k==='scare')q.startledAt=t;
    const key=m.actor+'-'+(m.actor===2 && kind==='touch'?'warn':kind);
    const line=replies[key];
    if(!line)return false;
    if(this.recent.get(key)>t || (this.pending && this.pending.rank>=priority[event.k]))return true;
    this.reset();
    const controller=new AbortController();
    const entry=this.pending={key,line,q,m,controller,rank:priority[event.k],
      at:t+delay[event.k],expires:t+(event.k==='fall'?2.8:1.55)};
    // Start the fetch during reaction time. Only update() can start sound.
    entry.ready=s.exchange('reactions/'+key,controller.signal).then(clip=>{
      if(this.pending===entry) {
        entry.clip=clip;
        if(clip)entry.release=s.retain?.(clip);
      }
    });
    play.chat=Math.max(play.chat,1.8);
    return true;
  }

  update(play) {
    const {audio,G,set}=play.h, s=audio.street;
    if(!s || !audio.on)return this.reset();
    const t=s.c.currentTime;
    // The same person softens only if the rider actually stopped and
    // remained nearby after the warning. Riding off leaves them wary.
    if(this.checkIn) {
      const {who,memory,after}=this.checkIn;
      const b=G.bike;
      if(who.off || who.here===false || who.encounter!==memory || t>after+3 ||
         Math.hypot(who.X-b.x,who.Z-b.z)>5 || b.impact?.fall) this.checkIn=null;
      else if(t>=after && Math.abs(b.v)<.6 && !who.mouth && !obstructed(G.city,b,who.X-b.x,who.Z-b.z)) {
        this.checkIn=null;
        this.offer(play,{k:'yield',person:who});
      }
    }
    if(!this.pending)return;
    const {q,m,at,expires,clip,line,key}=this.pending;
    const b=G.bike, x=q.X-b.x,z=q.Z-b.z,d=Math.hypot(x,z);
    if(!audio.on || t>expires || q.encounter!==m || q.off || q.here===false ||
       !(d<19) || clip===null) return this.reset();
    if(t<at || !clip || t<s.nextVoice || q.mouth)return;
    if(obstructed(G.city,b,x,z))return this.reset();
    const [right]=relative(x,z,G.life.listenerYaw??b.yaw);
    s.utter('reaction',0,clip.duration,q,right/Math.max(1.7,d),d/35,false,clip);
    q.notice=Math.max(q.notice||0,clip.duration+.3);
    q.makeRoom??=0;
    const [ar,fr,en]=line;
    play.bubble(q,ar,set.lang==='ar'?'':set.lang==='fr'?fr:en,clip.duration+.45);
    play.chat=clip.duration+3;
    if(this.pending.rank===priority.brush || this.pending.rank===priority.scare)
      this.checkIn={who:q,memory:m,after:t+clip.duration+.48};
    this.recent.set(key,t+65);
    this.pending.release?.();
    this.pending=null;
    return key;
  }
}
