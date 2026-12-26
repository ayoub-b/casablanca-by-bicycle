// A continuous ride on the same road graph as the traffic. Approach the
// park from Moulay Youssef, then the tram, the port and the old city.
import { Path } from './city.js';
import { PLACES } from './words.js';

export const coastWords = {
  en:['Park to ocean · 5 km','Rialto, Marché Central, Casa-Port and the Medina','Follow automatically','Take the handlebars','End route'],
  fr:['Du parc à l’océan · 5 km','Rialto, Marché Central, Casa-Port et la médina','Suivre automatiquement','Reprendre le guidon','Quitter le parcours'],
  ar:['من الحديقة للمحيط · ٥ كلم','ريالطو، السوق المركزي، الدار البيضاء الميناء والمدينة القديمة','اتبع الطريق تلقائياً','تولَّ القيادة','إنهاء المسار']
};

export function coastRide(city) {
  const anchors=['park','rialto','market','port','ricks','mosque'].map(id=>PLACES.find(p=>p.id===id));
  const points=[];
  for(let i=1;i<anchors.length;i++) {
    const a=anchors[i-1],b=anchors[i];
    const leg=city.route(a.x,a.z,b.x,b.z,true);
    if(!leg)return null;
    points.push(...leg.pts.slice(i===1?0:2));
  }
  const whole=new Path(points);
  if(whole.length<5000)return null;
  const path=tail(whole,whole.length-5000);
  const end=path.at(path.length);
  const {en,fr,ar}=anchors.at(-1);
  return {path,x:end.x,z:end.z,en,fr,ar};
}

function tail(path,s,prefix=[]) {
  const start=path.at(s);
  const i=path.cum.findIndex(d=>d>s+.02);
  return new Path([...prefix,start.x,start.z,...(i<0?[]:path.pts.slice(i*2))]);
}

// Leave room for an unscheduled turn. Join the next stretch without
// replacing every remaining street with a shortcut to the final mosque.
export function rejoin(city,bike,destination) {
  const {path}=destination;
  const s=Math.min(path.length,path.project(bike.x,bike.z).s+50);
  const p=path.at(s);
  const link=city.route(bike.x,bike.z,p.x,p.z,true);
  if(!link)return null;
  if(s>path.length-.1)return link;
  return tail(path,s,link.pts.slice(0,-2));
}
