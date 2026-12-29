// The aiming ring lives in rider space. A free camera can face backwards
// without changing the map rotation. The ring never changes the rider's pose.
const turn=d=>Math.atan2(Math.sin(d),Math.cos(d));
const labels={
  fr:['Tourne le regard à gauche','Tourne le regard à droite','Regarde plus haut','Regarde plus bas','Garder la vue (X)','Vue enregistrée','Enregistrement impossible','Lien seul enregistré'],
  en:['Look left','Look right','Look higher','Look lower','Save view (X)','View saved','Unable to save','Saved link only'],
  ar:['التفت يسارًا','التفت يمينًا','انظر للأعلى','انظر للأسفل','احفظ المنظر (X)','تم حفظ المنظر','تعذّر الحفظ','تم حفظ الرابط فقط']
};
const icons=[
  'M20 17v-4q0-5-5-5H5m5-5L5 8l5 5',
  'M4 17v-4q0-5 5-5h10m-5-5 5 5-5 5',
  'M12 20V4m-7 7 7-7 7 7',
  'M12 4v16m-7-7 7 7 7-7',
  'M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  'M4 12l5 5L20 6',
  'M5 5l14 14m0-14L5 19',
  'M8 16l8-8M9 10L6 13a4 4 0 1 0 5 5l3-3m1-1 3-3a4 4 0 1 0-5-5l-3 3'
];
// A quick shot is stricter than a bookmark made via the paused journal.
export function aimState(shot,rider,head,goal){
  if(!head||!shot||Math.abs(rider.v)>.35||rider.impact?.fall||
    (rider.x-shot.x)**2+(rider.z-shot.z)**2>400)return -1;
  if(goal===undefined)goal=shot.focus?shot.focus(rider):shot.yaw;
  if(!Number.isFinite(goal))return -1;
  const delta=turn(goal-head.yaw);
  if(Math.abs(delta)>Math.PI*25/180)return delta<0?0:1;
  return head.up<-.5?2:head.up>.5?3:4;
}
export function ring(g,b,u,goal,gaze,aligned){
  g.save();g.translate(b.x,b.z);g.rotate(b.yaw);g.scale(u,u);
  g.lineCap='round';
  g.beginPath();g.arc(0,0,21,0,Math.PI*2);g.strokeStyle='#193044ac';g.lineWidth=5;g.stroke();
  g.rotate(goal-b.yaw);
  g.beginPath();g.arc(0,0,21,-Math.PI/2-.436,-Math.PI/2+.436);
  g.lineWidth=10;g.strokeStyle='#163246';g.stroke();
  g.lineWidth=6;g.strokeStyle=aligned?'#57efb2':'#ffd051';g.stroke();
  g.rotate(gaze-goal);
  g.beginPath();g.moveTo(0,-29);g.lineTo(-5,-17);g.lineTo(5,-17);g.closePath();
  g.lineWidth=2;g.fillStyle='white';g.strokeStyle='#112d49';g.fill();g.stroke();
  g.restore();
}
export function makeShutter(head,save){
  let btn,code=-1,language=null,nearest=null,hold=0;
  function hide(){
    btn?.remove();btn=null;code=-1;nearest=null;hold=0;
  }
  function show(state,lang){
    if(btn?.isConnected&&code===state&&language===lang)return;
    const where=document.getElementById('where');
    if(!where)return;
    if(!btn?.isConnected){
      btn=document.createElement('button');btn.type='button';btn.id='bShot';
      btn.style.cssText='position:absolute;inset-inline-start:-7px;top:-7px;width:44px;height:44px;border-radius:50%;border:2px solid #fff;box-shadow:0 2px 6px #102f5066;display:grid;place-items:center;padding:0;touch-action:manipulation';
      btn.onclick=trigger;btn.setAttribute('aria-keyshortcuts','X');
      where.append(btn);
    }
    const label=labels[lang]?.[state]||labels.fr[state];
    btn.setAttribute('aria-label',label);
    btn.setAttribute('aria-disabled',String(state!==4));
    btn.style.cursor=state===4?'pointer':'default';
    btn.style.pointerEvents=state===4?'auto':'none';
    btn.tabIndex=state===4?0:-1;
    btn.style.borderRadius=state<4?'11px':'50%';
    btn.style.transform=state<4?'scale(.72)':'none';
    btn.style.background=state===6?'#99302d':state<4?'#122e4c':'#00605b';
    btn.style.color=state<4?'#ffd051':'#fff';
    btn.innerHTML='<svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24"><path d="'+icons[state]+'" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    code=state;language=lang;
  }
  function trigger(){
    if(!nearest||code!==4)return false;
    const eye=head();
    if(!eye||aimState(nearest,eye.bike,eye)!==4)return false;
    const outcome=save(nearest,eye.lang);
    hold=performance.now()+900;
    show(outcome,eye.lang);
    return outcome===5||outcome===7;
  }
  function draw(g,b,u,shot){
    if(!shot||Math.abs(b.v)>.35){
      if(btn&&(!hold||Math.abs(b.v)>.35||performance.now()>=hold))hide();
      return false;
    }
    const eye=head();
    const goal=shot.focus?shot.focus(b):shot.yaw;
    const state=aimState(shot,b,eye,goal);
    if(state<0){if(btn)hide();return false}
    nearest=shot;
    if(hold>performance.now())return true;
    hold=0;show(state,eye.lang);
    ring(g,b,u,goal,eye.yaw,state===4);
    return true;
  }
  return {draw,hide,trigger};
}
