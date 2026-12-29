import {paths} from './lots.js';
import {Path} from '../src/city.js';
import {Finder} from '../src/find.js';

const query=new URLSearchParams(location.search),axis=query.get('axe');
if(Object.hasOwn(paths,axis)){
  const route=new Path(paths[axis].flat());
  const name={ghandi:'Ghandi',mars:'2 Mars',mecque:'La Mecque'}[axis];
  const panel=document.createElement('nav');
  panel.setAttribute('aria-label','Kilomètre pilote');
  panel.id='pilotControls';
  panel.innerHTML='<a href="pilote/">‹ Photos</a><button type="button" disabled id="pilotPlay">Chargement…</button><button type="button" id="pilotCollapse" aria-label="Réduire le bandeau">–</button>';
  const returnTo=query.get('vue');
  if(returnTo&&/^[a-z0-9]+$/.test(returnTo))panel.querySelector('a').hash=returnTo;
  document.body.append(panel);
  const play=panel.querySelector('#pilotPlay'),collapse=panel.lastChild;
  collapse.onclick=()=>{collapse.textContent=panel.classList.toggle('mini')?'+':'–';collapse.setAttribute('aria-label',collapse.textContent==='+'?'Afficher le bandeau':'Réduire le bandeau')};
  const go=m=>{
    const {act,G,state}=window.ride;
    if(state().mode==='title')act.start('ride');
    G.find??=new Finder(G.city);
    const p=route.at(m,{});
    act.place({kind:'place',x:p.x,z:p.z,arrival:{x:p.x,z:p.z,yaw:Math.atan2(p.dx,-p.dz)}},false);
    act.lookAt('center');
    document.querySelector('#view').focus();
  };
  const init=setInterval(()=>{
    if(!window.ride||window.ride.busy())return;
    clearInterval(init);
    play.remove();
    const jump=document.createElement('input'),meter=document.createElement('output');
    jump.type='range';jump.min='0';jump.max='1000';jump.step='1';jump.setAttribute('aria-label','Position sur le kilomètre');
    let dragging=false;
    const show=m=>meter.textContent=name+' · '+Math.round(m)+' m';
    jump.oninput=()=>{dragging=true;show(+jump.value)};
    jump.onchange=()=>{dragging=false;go(+jump.value)};
    jump.onpointercancel=jump.onblur=()=>{dragging=false};
    jump.onkeydown=e=>e.stopPropagation();
    panel.insertBefore(meter,collapse);panel.insertBefore(jump,collapse);
    if(ride.state().mode==='title')ride.act.start('ride');
    ride.act.hour(14);
    if(!location.hash.startsWith('#@'))go(0);
    // Side-facing panoramas start with a deliberate head turn. Return to the
    // road on the first pedal stroke unless the player has already looked away.
    let arrival=location.hash.startsWith('#@')?ride.gaze.yaw:0;
    const tick=()=>{
      if(arrival&&Math.abs(ride.gaze.yaw-arrival)>.01)arrival=0;
      if(arrival&&Math.abs(ride.G.bike.v)>.4){
        ride.act.lookAt('center');arrival=0;
      }
      if(dragging||document.hidden||panel.classList.contains('mini'))return;
      const b=ride.G.bike,p=route.project(b.x,b.z);
      jump.value=Math.round(p.s);show(p.s);
      if(p.d>38)meter.textContent=name+' · hors axe';
    };
    tick();setInterval(tick,400);
  },240);
}
