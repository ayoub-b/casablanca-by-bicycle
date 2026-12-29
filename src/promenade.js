// Built only in the paused journal. Nothing here changes the actual path,
// steering, archive URLs, camera, or speed. The walk is local to this crossing.
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const names={
  fr:['Dans l’axe','Côté gauche','Côté droit','Vue','nord','nord-est','est','sud-est','sud','sud-ouest','ouest','nord-ouest'],
  en:['Looking ahead','Left side','Right side','View','north','northeast','east','southeast','south','southwest','west','northwest'],
  ar:['إلى الأمام','على يسارك','على يمينك','منظر','الشمال','الشمال الشرقي','الشرق','الجنوب الشرقي','الجنوب','الجنوب الغربي','الغرب','الشمال الغربي']
};
export function referenceLabel(point,lang){
  const words=names[lang];
  const n=point.number?words[3]+'\u00a0'+point.number+' · ':'';
  return n+words[4+((Math.round(point.yaw*4/Math.PI)%8+8)%8)].replace('-','\u2011');
}
export function shotName(p,lang){
  const road=(lang==='ar'?p.ar:p.fr)||p.fr;
  return p.id?road:[names[lang][p.prompt],road].filter(Boolean).join(' · ');
}

function safe(city,p){
  return !city||city.clearance(p.x,p.z,2)>=1.2&&!city.railed(p.x,p.z,2)&&
    !city.inSea(p.x,p.z)&&!city.roof(p.x,p.z);
}

// A clear street axis, a side street opening up, a facade set back from the
// rider, or a gap looking out towards the shore. Only inspect the loaded city
// when the rider opens the preview. Never invent names or photographic sources.
// Compare the centre of the frame with the shoulders of the view. A wall
// close beside the camera is fine if it frames a deeper perspective.
function depth(city,x,z,yaw){
  if(!city)return 40;
  const dx=Math.sin(yaw),dz=-Math.cos(yaw);
  let far=0;
  for(let i=2;i<=40;i+=i<12?2:4){
    if(city.clearance(x+i*dx,z+i*dz,1.3)<1.1)break;
    far=i;
  }
  return far;
}
function frame(path,city,s,preferred,previous){
  const at=path.at(s),{x,z}=at;
  if(!safe(city,at))return null;
  const forward=Math.atan2(at.dx,-at.dz);
  const road=city?.nearestStreet(x,z,e=>e.kind<=5&&city.names[e.name]?.[0],30);
  const street=road&&road.d<=15&&city.names[road.edge.name];
  let best=null,score=-Infinity;
  for(let prompt=0;prompt<3;prompt++){
    const yaw=wrap(forward+(prompt===1?-1:prompt===2?1:0)*Math.PI/2);
    const dx=Math.sin(yaw),dz=-Math.cos(yaw);
    const far=depth(city,x,z,yaw);
    if(far<16)continue;
    const left=depth(city,x,z,yaw-.4),right=depth(city,x,z,yaw+.4);
    if(Math.max(left,right)<12)continue;
    const sea=far>=30&&city?.inSea(x+dx*90,z+dz*90);
    const cross=prompt&&far>=24&&city?.nearestStreet(x+dx*18,z+dz*18,e=>e.kind<=5&&e.name!==road?.edge.name,30);
    const plaza=cross&&cross.d<=6;
    const relief=Math.max(left,right,far)-Math.min(left,right,far);
    const open=left>=16&&right>=16;
    const repeat=previous&&Math.abs(wrap(yaw-previous.yaw))<.8;
    const value=(sea?110:plaza?70:0)+(prompt===preferred?38:0)+
      far+(open?15:0)+Math.min(26,relief)*1.25-(repeat?80:0);
    if(value>score){
      score=value;
      best={x,z,s,yaw,prompt,far,left,right,score,fr:street?.[0],ar:street?.[1]};
    }
  }
  return best;
}

// A short chapter at a time: first view within 400 m, no backtracking, no
// photo invented where reference imagery is missing. Favour different roads.
export function chapter(path,refs,offset=0,city){
  const start=Math.max(0,Math.round(offset));
  const span=Math.min(path.length-start-40,1880);
  const count=Math.max(0,Math.min(3,Math.floor(span/150)));
  if(!count)return [];
  const shots=[],size=span/count;
  for(let i=0;i<count;i++){
    const lo=start+i*size,hi=lo+(i===0?Math.min(size,430):size);
    const anchor=(lo+hi)/2;
    let score=Infinity,best=null;
    for(const p of refs){
      if(p.s<lo+42||p.s>hi-36||shots.some(q=>q.id===p.id||p.s-q.s<135))continue;
      const edge=path.at(p.s);
      if(Math.hypot(edge.x-p.x,edge.z-p.z)>14||!safe(city,edge))continue;
      const cost=Math.abs(p.s-anchor)+(shots.some(q=>q.fr===p.fr)?size:0);
      if(cost<score){score=cost;best=p}
    }
    if(!best){
      // Seek a straight stretch, away from sharp bends. A framing prompt
      // does not imply a photograph on Carte.ma or any named landmark.
      const preferred=(i+Math.floor(start/1850))%3;
      for(let j=0;j<7;j++){
        const d=lo+40+(hi-lo-80)*(j+1)/8;
        if(shots.length&&d-shots.at(-1).s<135)continue;
        const a=path.at(d-24),b=path.at(d+24);
        const shot=frame(path,city,d,preferred,shots.at(-1));
        if(!shot)continue;
        const cost=Math.abs(d-anchor)*.32+(1-a.dx*b.dx-a.dz*b.dz)*420-shot.score;
        if(cost<score){score=cost;best=shot}
      }
    }
    if(!best)continue;
    shots.push({...best,chapter:start,key:start+'-'+i+'-'+Math.round(best.s)+'-'+(best.prompt??best.id)});
  }
  return shots;
}
export function studied(shot,rows,slug){
  return rows.some(entry=>shot.id?entry.id===shot.id:entry.walk===slug+'/'+shot.key);
}
// Active only when the rider has explicitly opted in. Invoke from the
// existing minimap refresh, not from step() or the 3D renderer.
function mark(g,b,u){
  let nearest=null,r=135*135;
  for(let i=0;i<this.pending.length;i++){
    const p=this.pending[i],dx=b.x-p.x,dz=b.z-p.z,v=dx*dx+dz*dz;
    if(v<r){nearest=p;r=v}
  }
  if(this.shutter?.draw(g,b,u,r<=400?nearest:null))return;
  if(!nearest)return;
  g.save();
  g.translate(nearest.x,nearest.z);
  g.rotate(b.yaw);g.scale(u,u);
  // Keep the rider visible at the exact location of a shot.
  if(r<=400)g.translate(0,-17);
  g.fillStyle=r<=400?'#11675b':'#10334d';
  g.strokeStyle='#fff';g.lineWidth=1.5;
  g.beginPath();g.moveTo(-8,-5);g.lineTo(-4,-5);g.lineTo(-3,-7);
  g.lineTo(3,-7);g.lineTo(4,-5);g.lineTo(8,-5);g.lineTo(8,6);
  g.lineTo(-8,6);g.closePath();g.fill();g.stroke();
  g.beginPath();g.arc(0,0,3,0,2*Math.PI);g.stroke();g.restore();
}
export function startWalk(path,shots,rows,slug){
  if(!shots.length)return;
  path.journal={shots,slug,mark,pending:shots.filter(p=>!studied(p,rows,slug))};
}
