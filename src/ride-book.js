import {subjectName} from './loop-photos.js';
import {detailsOnRide,clue} from './photo-details.js';
import {makeShutter} from './shutter.js';
import {referenceLabel,shotName,chapter,studied,startWalk} from './promenade.js';
// Optional photo notebook. The module loads at pause, and the road survey
// loads only on first opening the notebook. Never capture from the ride loop.
const storageKey='casa.ridebook.v1';
const heading=(delta)=>Math.round(Math.atan2(Math.sin(delta),Math.cos(delta))*180/Math.PI);
const projected=new WeakMap();
let catalog;
export function locations(data){
  return data.roads.flatMap(r=>r.starts.filter(s=>s[4]).map(([id,x,z,a],i)=>({
    number:i+1,id,x,z,yaw:a*Math.PI/180,fr:r.name,ar:r.ar||r.name
  })));
}
function references(){
  if(catalog)return catalog;
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),3500);
  return catalog=fetch(new URL('../facades/reseau.json',import.meta.url),{signal:controller.signal})
    .then(r=>r.ok?r.json():Promise.reject()).then(locations).catch(()=>{catalog=null;return []})
    .finally(()=>clearTimeout(timer));
}
export function onRide(points,path){
  let rows=projected.get(path);
  if(rows)return rows;
  rows=[];
  let base=0;
  for(const leg of path.legs||[path]){
    for(const p of points){
      const q=leg.project(p.x,p.z);
      if(q.d>20)continue;
      const t=leg.at(q.s);
      if(Math.sin(p.yaw)*t.dx-Math.cos(p.yaw)*t.dz>=.7)rows.push({...p,s:q.s+base});
    }
    base+=leg.length;
  }
  rows.sort((a,b)=>a.s-b.s);
  projected.set(path,rows);
  return rows;
}

// Prefer a point in the rider's field of view over the opposite lane.
// The free-look angle matters, even when the bike itself faces elsewhere.
export function hint(points,seen,view,path){
  let best=null,score=Infinity,near=null;
  const {x,z,yaw,v,up=0}=view;
  for(const p of points){
    if(seen.has(p.id))continue;
    const dx=p.x-x,dz=p.z-z,d2=dx*dx+dz*dz;
    if(d2>400)continue;
    const goal=p.focus?p.focus(view):p.yaw;
    if(!Number.isFinite(goal))continue;
    const turn=heading(goal-yaw),d=Math.sqrt(d2);
    const penalty=d+Math.abs(turn)*.23+(Math.abs(turn)>25?24:0);
    if(penalty<score){
      near={p,turn,d,tilted:Math.abs(up)>.5,ready:Math.abs(turn)<=25&&Math.abs(v)<2.5&&Math.abs(up)<=.5};
      score=penalty;
    }
  }
  if(near)return near;
  if(path){
    const along=path.project(x,z).s;
    const p=onRide(points,path).find(row=>row.s>along+10&&!seen.has(row.id));
    if(p)return {p,d:p.s-along,along:true};
    return null;
  }
  let distance=Infinity;
  for(const p of points){
    if(seen.has(p.id))continue;
    const dx=p.x-x,dz=p.z-z,d2=dx*dx+dz*dz;
    if(d2<distance){distance=d2;best=p}
  }
  if(!best||distance>700*700)return null;
  return {p:best,d:Math.sqrt(distance),direct:true};
}

const words={
  fr:['Carnet de vues','Garder cette vue','Ma balade','Repère retrouvé','Ralentis à moins de 9 km/h','Regarde à gauche','Regarde à droite','Plus loin sur le parcours','À vol d’oiseau','Photo Carte.ma','Revoir','Copier','Retirer','Confirmer le retrait','Vue enregistrée sur cet appareil','Lien copié','Stockage indisponible','Déjà dans le carnet','Repères photo indisponibles','Lien enregistré sans miniature','Vue libre','Les miniatures restent sur cet appareil. Le lien rouvre la vue au même endroit et sous le même angle. La circulation peut changer.'],
  en:['View journal','Save this view','My ride','Viewpoint matched','Slow down below 9 km/h','Look left','Look right','Further on your ride','Straight-line distance','Carte.ma photo','Revisit','Copy','Remove','Confirm removal','View saved on this device','Link copied','Storage unavailable','Already saved','Photo locations unavailable','Link saved without thumbnail','Free view','Thumbnails stay on this device. Links restore the position and angle. Street activity changes over time.'],
  ar:['دفتر المشاهد','احفظ هذا المنظر','جولتي','وجدت موقع الصورة','خفّف السرعة إلى أقل من 9 كم/س','انظر يسارًا','انظر يمينًا','على مسارك','على خط مستقيم','صورة Carte.ma','مشاهدة','نسخ','حذف','تأكيد الحذف','حُفظ المنظر على هذا الجهاز','نُسخ الرابط','التخزين غير متاح','محفوظ من قبل','مواقع الصور غير متاحة','حُفظ الرابط دون صورة مصغرة','منظر حر','تبقى الصور المصغرة على جهازك. يعيد الرابط موقعك وزاوية النظر بينما تتغير حركة الشارع.']
};

const viewPattern=/^(?:\?place=[a-zA-Z0-9._-]+(?:&at=\d{1,6})?)?#@-?\d+\.\d+,-?\d+\.\d+\/(?:-?\d\.\d{4},){2}-?\d\.\d{4}\/[13]$/;
export function readEntries(storage){
  try{
    const rows=JSON.parse((storage||localStorage).getItem(storageKey))||[];
    return rows.filter(r=>r&&typeof r.url==='string'&&viewPattern.test(r.url)&&
      typeof r.title==='string'&&(!r.id||/^[a-z0-9]{1,3}$/.test(r.id))&&
      (!r.image||/^data:image\/(?:jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(r.image)));
  }catch{return []}
}
export function writeEntries(rows,storage){
  try{(storage||localStorage).setItem(storageKey,JSON.stringify(rows));return true}
  catch{return false}
}

function thumbnail(source){
  const scale=Math.min(320/source.width,(source.height>source.width?300:210)/source.height);
  const c=document.createElement('canvas');
  c.width=Math.round(source.width*scale);c.height=Math.round(source.height*scale);
  c.getContext('2d').drawImage(source,0,0,c.width,c.height);
  return c.toDataURL('image/jpeg',.78);
}
function el(tag,parent,text){
  const node=document.createElement(tag);
  if(text!=null)node.textContent=text;
  parent.append(node);return node;
}
function action(parent,label,click){
  const b=el('button',parent,label);b.type='button';b.className='alt';b.onclick=click;
  b.style.cssText='max-width:100%;min-height:44px;white-space:normal;overflow-wrap:anywhere;font:600 14px/1.35 Alexandria,sans-serif;padding:7px 10px';
  return b;
}
function plan(parent,id,text){
  const link=action(parent,text,()=>window.open('facades/reseau.html#'+id,'_blank','noopener'));
  link.style.cssText+=';background:transparent;color:var(--blue);text-decoration:underline;text-underline-offset:3px;padding-inline:2px;font-size:13px';
}
function distance(d,lang){
  const ar=lang==='ar';
  return d<1000?Math.round(d)+(ar?' م':' m'):(d/1000).toFixed(1)+(ar?' كم':' km');
}
function record(view,fragment,slug,road,capture,language){
  const t=words[language];
  if(!viewPattern.test(fragment)||view.valid===false)return null;
  const entry={title:road?shotName(road,language):view.street||t[2],url:fragment,
    id:road?.id||null};
  if(road?.key){
    entry.walk=slug+'/'+road.key;
    entry.metres=Math.round(road.s);
    entry.angle=road.focus?view.yaw:road.yaw;
    if(road.detail)entry.detail=road.detail;
    if(road.topic){entry.topic=road.topic;entry.subject=road.subject}
    if(!road.id)Object.assign(entry,{prompt:road.prompt,fr:road.fr,ar:road.ar});
  }
  try{
    const source=capture();
    entry.image=thumbnail(source);
    entry.portrait=source.height>source.width;
  }catch{}
  const next=[entry,...readEntries().filter(r=>r.url!==fragment)];
  let ok=writeEntries(next);
  if(!ok&&entry.image){delete entry.image;ok=writeEntries(next)}
  return ok?{entry,next}:null;
}
// This closure retains the game view accessors, never a detached pause menu.
function attachShutter(path,slug,head,getView,capture){
  const journal=path.journal;
  journal.shutter=makeShutter(head,(shot,lang)=>{
    const view=getView(),url=new URL(view.url);
    if(view.path!==path||journal!==path.journal||slug!==url.searchParams.get('place')||
      !journal.pending.includes(shot)||!hint([shot],new Set(),view)?.ready)return 6;
    const saved=record(view,url.search+url.hash,slug,shot,capture,lang);
    if(!saved)return 6;
    journal.pending=journal.shots.filter(p=>!studied(p,saved.next,slug));
    return saved.entry.image?5:7;
  });
}
export function mountBook(menu,language,getView,capture,head){
  if(!menu?.isConnected||menu.querySelector('.rideBook'))return;
  if(!words[language])language='fr';
  const t=words[language];
  const book=document.createElement('div');book.className='rideBook';
  book.style.cssText='max-width:100%;min-width:0;overflow-wrap:anywhere';
  const summary=el('button',book),icon=menu.querySelector('[data-a="photo"] svg');
  summary.type='button';summary.className='ask';
  summary.style.cssText='width:100%;background:#124d50;color:#fff;min-height:54px;gap:12px';
  summary.setAttribute('aria-controls','rideBookSheet');
  summary.setAttribute('aria-expanded','false');
  if(icon)summary.append(icon.cloneNode(true));
  el('b',summary,t[0]).style.cssText='flex:1;color:#fff';
  const count=el('small',summary);
  count.style.cssText='padding:3px 9px;border-radius:20px;font-weight:600;background:#d9f2e8;color:#11463e';
  const marker=el('strong',summary,'+');marker.setAttribute('aria-hidden','true');
  marker.style.fontSize='20px';
  const sheet=el('div',book);sheet.style.cssText='display:grid;grid-template-columns:minmax(0,1fr);padding:10px 0 14px';
  sheet.id='rideBookSheet';sheet.hidden=true;
  const current=el('div',sheet);
  current.style.cssText='display:grid;grid-template-columns:minmax(0,1fr);gap:8px;background:#e6f2ef;padding:12px 14px;border-radius:14px;color:#143a40';
  const saveSlot=el('div',current);
  const reference=el('div',current);
  reference.style.cssText='display:flex;flex-wrap:wrap;align-items:center;gap:2px 12px';
  const info=el('div',reference);
  info.style.cssText='display:grid;gap:3px;flex:1 0 144px;max-width:100%';
  const title=el('b',info);title.dir='auto';title.style.cssText='line-height:1.4;text-align:match-parent';
  const tip=el('span',info);tip.style.cssText='font-size:13px;line-height:1.5';
  const buttons=el('div',reference);
  const walk=el('div',sheet);
  walk.style.cssText='display:grid;grid-template-columns:minmax(0,1fr);gap:10px;padding:12px 0';
  const w={
    fr:['Promenade photo','Suivre ces cadrages','Ne plus afficher les repères','Proposer la suite','À retrouver','En mémoire','À revoir en repassant','Cadrage personnel','Reprendre la traversée ici','Série conservée dans Mes vues','Arrête-toi près de l’appareil. Oriente le regard vers l’arc doré avec la vue 360°. Touche le déclencheur vert sur la mini-carte ou appuie sur X.','Reprendre la série','Cadrage retrouvé','depuis le départ','Mes vues','Référence sur le plan'],
    en:['Photo ride','Follow these shots','Hide photo markers','Explore further','To find','Saved','On a return visit','Personal shot','Resume the crossing here','Series saved in My views','Stop near the camera. Use 360° to aim at the gold arc on the mini-map. Tap the green shutter on the mini-map or press X.','Resume series','Shot matched','from the start','My views','Reference on map'],
    ar:['جولة بالصور','تتبّع هذه اللقطات','إخفاء مواقع الصور','اكتشف المزيد','ابحث عنها','محفوظة','في الجولة القادمة','لقطة شخصية','تابع عبور المدينة من هنا','تم حفظ السلسلة في مشاهدي','توقّف قرب الكاميرا. وجّه نظرك إلى القوس الذهبي على الخريطة عبر وضع 360°. اضغط زر الالتقاط الأخضر على الخريطة أو اضغط X.','تابع السلسلة','تم ضبط اللقطة','من البداية','مشاهدي','المرجع على الخريطة']
  }[language];
  const status=el('span',sheet);status.setAttribute('role','status');
  status.style.cssText='color:#105852;font-size:14px;line-height:1.5';
  const cards=el('div',sheet);cards.style.cssText='display:grid;grid-template-columns:minmax(0,1fr);gap:14px';
  const help=el('small',sheet,t[21]);help.style.cssText='color:var(--soft);line-height:1.55;margin-top:12px';
  // A hash-only change does not run the game's startup parser. Re-enter
  // in this same tab instead of creating a second WebGL context on mobile.
  const open=url=>{
    if(new URL(url).search!==location.search){location.assign(url);return}
    if(location.href!==url)history.pushState(null,'',url);
    location.reload();
  };
  const pageSize=4;
  let page=0;
  const pageNames={
    fr:['Précédent','Suivant','Quitter la balade et revoir','Partager','Prochain repère','Autre angle'],
    en:['Previous','Next','Leave ride and revisit','Share','Next viewpoint','Another angle'],
    ar:['السابق','التالي','غادر الجولة وافتح المنظر','مشاركة','موقع الصورة التالي','زاوية أخرى']
  }[language]||[];
  const messages={
    fr:['Chargement des repères…','Regarde vers l’horizon','Éloigne-toi du mur ou rejoins le parcours pour enregistrer une vue partageable.','Sélectionne le lien pour le copier manuellement.'],
    en:['Loading viewpoints…','Look towards the horizon','Move away from the wall or return to the route to save a shareable view.','Select the link to copy it manually.'],
    ar:['جارٍ تحميل المواقع…','انظر نحو الأفق','ابتعد عن الجدار أو عُد إلى المسار لحفظ منظر قابل للمشاركة.','حدد الرابط لنسخه يدويًا.']
  }[language];
  const facade={
    fr:['Détails d’architecture','Vues de rue','Comparer avec l’album'],
    en:['Architectural details','Street views','Compare with album'],
    ar:['تفاصيل معمارية','مشاهد الشوارع','قارن مع الألبوم']
  }[language];
  let points=[],loaded=false,serial=0,index=new Map(),expanded=false,details=false,showAll=false;
  // Paused here. Toggling the preview, paging saved shots and copying links
  // all stay at this same station until the menu closes.
  let preview;
  function refresh(){
    status.textContent='';
    const view=getView(),url=new URL(view.url),fragment=url.search+url.hash;
    const rows=readEntries(),seen=new Set(rows.map(r=>r.id).filter(Boolean));
    const path=view.path,slug=url.searchParams.get('place')||'',walkState=path?.journal;
    const album=walkState?.shots;
    const active=album?.filter(p=>!studied(p,rows,slug));
    if(walkState)walkState.pending=active;
    let suggestion=null;
    if(loaded&&active){
      const close=hint(active,new Set(),view);
      if(close&&!close.direct)suggestion=close;
    }
    const at=path&&path.project(view.x,view.z);
    if(loaded&&active&&!suggestion){
      const p=active.find(p=>p.s>at.s);
      if(p)suggestion={p,d:p.s-at.s,along:true};
    }
    if(loaded&&!suggestion)suggestion=hint(points,seen,view,active?null:path);
    if(active&&suggestion?.direct)suggestion=null;
    const road=suggestion?.p;
    const roadName=road&&shotName(road,language);
    walk.replaceChildren();walk.hidden=true;
    if(loaded&&view.resume){
      walk.hidden=false;
      action(walk,w[8],view.resume);
    }else if(loaded&&path&&(album||path.length-at.s>=190)){
      walk.hidden=false;
      const toggle=action(walk,w[0]+(active?.length===0?'  ✓':'')+(expanded?'  −':'  +'),()=>{
        expanded=!expanded;refresh();walk.querySelector('button').focus({preventScroll:true});
      });
      toggle.setAttribute('aria-expanded',String(expanded));
      toggle.style.cssText+=';background:#e6f2ef;color:#124d50;text-align:start;padding-inline:14px';
      if(expanded){
        const last=rows.find(r=>typeof r.walk==='string'&&r.walk.startsWith(slug+'/'));
        const prior=last&&Number(last.walk.split('/')[1].split('-')[0]);
        const resume=Number.isInteger(prior)&&prior>=0&&at.s>=prior-25&&at.s<=prior+1880;
        const refs=onRide(points,path);
        const options=album?[]:(preview??=detailsOnRide(path,index,view.city,at.s,slug,refs));
        if(options.length){
          const toggleView=action(walk,details?facade[1]:facade[0]+' · '+options.length,()=>{
            details=!details;refresh();walk.querySelector('[data-series]')?.focus({preventScroll:true});
          });
          toggleView.setAttribute('data-series','');
        }
        const shots=album||(details&&options.length?options:chapter(path,refs,resume?prior:at.s,view.city));
        if(shots.length){
          const all=shots[0].circuit,done=all&&shots.filter(p=>studied(p,rows,slug)).length;
          const detail=el('small',walk,(all?done+' / '+shots.length+' · ':'')+(active?.length===0?w[9]:w[10]));
          detail.style.cssText='font-size:13px;color:var(--soft);line-height:1.55';
          const upcoming=all&&shots.filter(p=>p.s+12>=at.s&&!studied(p,rows,slug));
          const sample=all&&upcoming.length?upcoming.slice(0,3):shots.slice(-3);
          for(const p of all&&!showAll?sample:shots){
            const found=studied(p,rows,slug),passed=p.s+(p.focus?12:20)<at.s;
            const slot=el('div',walk);
            slot.style.cssText='border-inline-start:3px solid '+(found?'#1a7666':passed?'#c3cad2':'#cd9033')+';padding-inline-start:10px;display:grid;gap:4px';
            const body=el('b',slot,shotName(p,language));body.dir='auto';body.style.fontSize='14px';
            const state=found?'✓ '+w[5]:passed?w[6]:w[4];
            const line=el('small',slot,state+' · '+distance(p.s,language)+' '+w[13]+' · '+referenceLabel(p,language));
            line.style.cssText='font-size:13px;color:var(--soft)';
            if(!p.id)el('small',slot,clue(p.detail,language)||subjectName(p,language)||w[7]).style.color=p.detail?'#10655c':'var(--soft)';
          }
          if(all&&shots.length>3){
            const more={fr:['Toute la série','Version courte'],en:['Full series','Short list'],ar:['كل اللقطات','قائمة مختصرة']}[language];
            const expand=action(walk,more[+showAll],()=>{
              showAll=!showAll;refresh();walk.querySelector('[data-all]')?.focus({preventScroll:true});
            });
            expand.setAttribute('data-all','');expand.setAttribute('aria-expanded',String(showAll));
          }
          const begin=stops=>{
            if(!stops.length){status.textContent=t[18];return}
            showAll=false;startWalk(path,stops,rows,slug);
            if(head)attachShutter(path,slug,head,getView,capture);
            refresh();summary.focus({preventScroll:true});
          };
          if(!album){
            const start=action(walk,resume&&!all&&!shots[0].detail?w[11]:w[1],()=>begin(shots));
            start.style.cssText+=';background:#10655c;color:#fff';
          }else{
            const next=Math.max(at.s,shots.at(-1).s+80,(shots[0].chapter??0)+1880);
            if(!all&&!shots[0].detail&&next+200<path.length&&at.s+20>=shots.at(-1).s)action(walk,w[3],()=>begin(chapter(path,refs,next,view.city)));
            // Repeat the pause menu's existing resume action below the list,
            // so touch users need not scroll back to the top after activating.
            const close=menu.querySelector('[data-a="close"]');
            if(close){
              const back=action(walk,close.textContent,null);
              back.setAttribute('data-a','close');
              back.style.cssText+=';background:#10655c;color:#fff';
            }
            action(walk,w[2],()=>{path.journal.shutter?.hide();delete path.journal;expanded=false;refresh();summary.focus({preventScroll:true})});
          }
        }else el('small',walk,t[18]);
      }
    }
    count.textContent=String(rows.length);
    title.textContent=roadName||view.street||t[2];
    tip.textContent=view.valid===false?messages[2]:!loaded?messages[0]:!road?(points.length?t[20]:t[18]):
      suggestion.along||suggestion.direct?t[suggestion.along?7:8]+' · '+distance(suggestion.d,language):
      suggestion.ready?(road.id?t[3]:w[12])+' ✓':Math.abs(suggestion.turn)>25?
        t[suggestion.turn<0?5:6]+' · '+Math.abs(suggestion.turn)+'°':suggestion.tilted?messages[1]:t[4];
    if(road)tip.textContent+=' · '+referenceLabel(road,language)+(!road.id?' · '+(clue(road.detail,language)||subjectName(road,language)||w[7]):'');
    saveSlot.replaceChildren();buttons.replaceChildren();cards.replaceChildren();
    cards.style.marginTop=rows.length?'14px':'0';
    sheet.setAttribute('aria-busy',String(!loaded));
    const duplicate=rows.some(r=>r.url===fragment&&(r.id||r.walk||!suggestion?.ready));
    const distant=suggestion?.along||suggestion?.direct;
    if(distant&&view.valid!==false)title.textContent=pageNames[4]+' · '+title.textContent;
    else if(duplicate&&road&&view.valid!==false)title.textContent=pageNames[5]+' · '+title.textContent;
    saveSlot.style.order=distant||duplicate?'-1':'1';
    reference.hidden=duplicate&&!road&&view.valid!==false&&loaded&&points.length>0;
    const save=action(saveSlot,duplicate?'✓  '+t[17]:t[1],()=>{
      const result=record(view,fragment,slug,suggestion?.ready?road:null,capture,language);
      if(!result){status.textContent=t[16];return}
      page=0;refresh();status.textContent=t[result.entry.image?14:19];summary.focus({preventScroll:true});
    });
    save.className='go';save.disabled=!loaded||view.valid===false||duplicate||!viewPattern.test(fragment);
    save.style.cssText+=duplicate?
      ';background:transparent;color:#136450;opacity:1;cursor:default;padding:0;min-height:24px;text-align:start;font-size:14px':
      ';width:100%;background:#10655c;color:#fff;font-size:15px';
    if(road?.id)plan(buttons,road.id,t[9]);
    const pages=Math.ceil(rows.length/pageSize);
    page=Math.max(0,Math.min(pages-1,page));
    if(rows.length)el('b',cards,w[14]).style.color='#105852';
    if(pages>1){
      const nav=el('div',cards);nav.style.cssText='display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px';
      action(nav,pageNames[0],()=>{page--;refresh();cards.querySelector('button:not(:disabled)').focus()}).disabled=!page;
      el('small',nav,(page+1)+' / '+pages).dir='ltr';
      action(nav,pageNames[1],()=>{page++;refresh();cards.querySelector('button:not(:disabled)').focus()}).disabled=page===pages-1;
    }
    for(const entry of rows.slice(page*pageSize,page*pageSize+pageSize)){
      const card=el('article',cards);
      const portrait=entry.image&&entry.portrait;
      card.style.cssText='display:grid;grid-template-columns:minmax(0,1fr);gap:12px;padding:12px 12px 6px;border:1px solid var(--line);border-radius:16px;background:#fff;box-shadow:0 3px 9px #0a32690a';
      if(portrait)card.style.gridTemplateColumns='minmax(0,42%) minmax(0,1fr)';
      if(entry.image){
        const shot=el('img',card);shot.alt=entry.title;shot.src=entry.image;
        shot.style.cssText='width:100%;display:block;align-self:center;border-radius:10px;object-fit:cover';
        if(portrait)shot.style.height='clamp(210px,61vw,280px)';
      }
      const body=el('div',card);
      body.style.cssText='display:grid;grid-template-columns:minmax(0,1fr);align-content:center;gap:14px';
      const source=index.get(entry.id);
      const personal=[0,1,2].includes(entry.prompt)&&(!entry.fr||typeof entry.fr==='string')&&(!entry.ar||typeof entry.ar==='string');
      const caption=el('b',body,source||personal?shotName(source||entry,language):entry.title);caption.dir='auto';
      caption.style.cssText='color:var(--deep);line-height:1.4;text-align:match-parent';
      if(source||Number.isFinite(entry.angle)){
        const note=(source?'':w[7]+' · ')+referenceLabel(source||{yaw:entry.angle},language);
        el('small',body,note+(Number.isFinite(entry.metres)?' · '+distance(entry.metres,language):'')).style.color='var(--soft)';
      }
      const actions=el('div',body);
      actions.style.cssText=portrait?'display:grid;grid-template-columns:minmax(0,1fr);gap:7px':'display:flex;flex-wrap:wrap;gap:8px';
      const link=new URL(location.pathname+entry.url,location.origin).href;
      const revisit=action(actions,t[10],()=>{
        if(revisit.textContent===t[10]){revisit.textContent=pageNames[2];return}
        open(link);
      });
      revisit.style.cssText+=';color:white;background:var(--blue);flex:1';
      if(navigator.share)action(actions,pageNames[3],async()=>{
        try{await navigator.share({title:entry.title,url:link})}
        catch(error){if(error.name!=='AbortError'&&card.isConnected)manual()}
      });
      function manual(){
        let field=card.querySelector('input');
        if(!field){
          const instructions=el('small',card,messages[3]);
          instructions.style.cssText='grid-column:1/-1;color:var(--soft)';
          field=el('input',card);
        }
        field.style.cssText='grid-column:1/-1;min-width:0;width:100%;user-select:text;-webkit-user-select:text;touch-action:manipulation;font-size:16px;padding:10px;margin-bottom:8px;border:1px solid var(--line);border-radius:8px';
        field.value=link;field.readOnly=true;field.onclick=()=>field.select();
        field.setAttribute('aria-label',messages[3]);field.dir='ltr';
        field.focus();field.select();status.textContent='';
      }
      const copy=action(actions,t[11],async()=>{
        try{
          await navigator.clipboard.writeText(link);
          if(card.isConnected)copy.textContent=status.textContent=t[15];
        }catch{if(card.isConnected)manual()}
      });
      const foot=el('div',card);
      foot.style.cssText='display:flex;grid-column:1/-1;flex-wrap:wrap;align-items:center;gap:0 10px;border-top:1px solid #e4eaf3;padding-top:4px';
      if(source)plan(foot,source.id,w[15]);
      const topic=subjectName(entry,language);
      if(topic)el('small',body,topic).style.color='#10655c';
      const feature=clue(entry.detail,language);
      if(feature){
        el('small',body,feature).style.color='#10655c';
        action(foot,facade[2],()=>window.open('facades/quartiers.html#'+entry.detail,'_blank','noopener'));
      }
      const remove=action(foot,t[12],()=>{
        if(remove.textContent===t[12]){remove.textContent=t[13];remove.style.color='var(--red)';return}
        if(writeEntries(readEntries().filter(r=>r.url!==entry.url))){
          refresh();summary.focus({preventScroll:true});
        }else status.textContent=t[16];
      });
      remove.style.cssText+=';margin-inline-start:auto;padding-inline:3px;background:transparent;color:var(--soft);font-size:13px';
    }
  }
  summary.onclick=()=>{
    sheet.hidden=!sheet.hidden;
    summary.setAttribute('aria-expanded',String(!sheet.hidden));
    marker.textContent=sheet.hidden?'+':'−';
    if(sheet.hidden)return;
    const token=++serial;
    if(!points.length)loaded=false;
    refresh();
    if(!points.length)references().then(rows=>{
      if(!book.isConnected||sheet.hidden||token!==serial)return;
      points=rows;index=new Map(rows.map(p=>[p.id,p]));loaded=true;refresh();
    });
  };
  (menu.querySelector('.network')||menu.querySelector('.tiles')).after(book);
}
