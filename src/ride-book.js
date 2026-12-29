// Optional photo notebook. The module loads at pause, and the road survey
// loads only on first opening the notebook. Never capture from the ride loop.
const storageKey='casa.ridebook.v1';
const heading=(delta)=>Math.round(Math.atan2(Math.sin(delta),Math.cos(delta))*180/Math.PI);
const projected=new WeakMap();
let catalog;
export function locations(data){
  return data.roads.flatMap(r=>r.starts.filter(s=>s[4]).map(([id,x,z,a])=>({
    id,x,z,yaw:a*Math.PI/180,fr:r.name,ar:r.ar||r.name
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
  for(const p of points){
    const q=path.project(p.x,p.z);
    if(q.d>20)continue;
    const t=path.at(q.s);
    if(Math.sin(p.yaw)*t.dx-Math.cos(p.yaw)*t.dz>=.7)rows.push({...p,s:q.s});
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
    const turn=heading(p.yaw-yaw),d=Math.sqrt(d2);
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
  fr:['Carnet de vues','Garder cette vue','Ma balade','Repère retrouvé','Ralentis à moins de 9 km/h','Regarde à gauche','Regarde à droite','Plus loin sur le parcours','À vol d’oiseau','Photo sur le plan','Revoir','Copier','Retirer','Confirmer le retrait','Vue enregistrée sur cet appareil','Lien copié','Stockage indisponible','Déjà dans le carnet','Repères photo indisponibles','Lien enregistré sans miniature','Vue libre','Les miniatures restent sur cet appareil. Le lien rouvre la vue au même endroit et sous le même angle. La circulation peut changer.'],
  en:['View journal','Save this view','My ride','Viewpoint matched','Slow down below 9 km/h','Look left','Look right','Further on your ride','Straight-line distance','Photo on map','Revisit','Copy','Remove','Confirm removal','View saved on this device','Link copied','Storage unavailable','Already saved','Photo locations unavailable','Link saved without thumbnail','Free view','Thumbnails stay on this device. Links restore the position and angle. Street activity changes over time.'],
  ar:['دفتر المشاهد','احفظ هذا المنظر','جولتي','وجدت موقع الصورة','خفّف السرعة إلى أقل من 9 كم/س','انظر يسارًا','انظر يمينًا','على مسارك','على خط مستقيم','الصورة على الخريطة','مشاهدة','نسخ','حذف','تأكيد الحذف','حُفظ المنظر على هذا الجهاز','نُسخ الرابط','التخزين غير متاح','محفوظ من قبل','مواقع الصور غير متاحة','حُفظ الرابط دون صورة مصغرة','منظر حر','تبقى الصور المصغرة على جهازك. يعيد الرابط موقعك وزاوية النظر بينما تتغير حركة الشارع.']
};

const viewPattern=/^(?:\?place=[a-zA-Z0-9._-]+)?#@-?\d+\.\d+,-?\d+\.\d+\/(?:-?\d\.\d{4},){2}-?\d\.\d{4}\/[13]$/;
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
export function mountBook(menu,language,getView,capture){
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
    fr:['Précédent','Suivant','Quitter la balade et revoir','Partager','Prochain repère'],
    en:['Previous','Next','Leave ride and revisit','Share','Next viewpoint'],
    ar:['السابق','التالي','غادر الجولة وافتح المنظر','مشاركة','موقع الصورة التالي']
  }[language]||[];
  const messages={
    fr:['Chargement des repères…','Regarde vers l’horizon','Éloigne-toi du mur ou rejoins le parcours pour enregistrer une vue partageable.','Sélectionne le lien pour le copier manuellement.'],
    en:['Loading viewpoints…','Look towards the horizon','Move away from the wall or return to the route to save a shareable view.','Select the link to copy it manually.'],
    ar:['جارٍ تحميل المواقع…','انظر نحو الأفق','ابتعد عن الجدار أو عُد إلى المسار لحفظ منظر قابل للمشاركة.','حدد الرابط لنسخه يدويًا.']
  }[language];
  let points=[],loaded=false,serial=0;
  function refresh(){
    status.textContent='';
    const view=getView(),url=new URL(view.url),fragment=url.search+url.hash;
    const rows=readEntries(),seen=new Set(rows.map(r=>r.id).filter(Boolean));
    const suggestion=loaded?hint(points,seen,view,view.path):null;
    const road=suggestion?.p;
    const roadName=road?.[language==='ar'?'ar':'fr'];
    count.textContent=String(rows.length);
    title.textContent=roadName||view.street||t[2];
    tip.textContent=view.valid===false?messages[2]:!loaded?messages[0]:!points.length?t[18]:!road?t[20]:
      suggestion.along||suggestion.direct?t[suggestion.along?7:8]+' · '+distance(suggestion.d,language):
      suggestion.ready?t[3]+' ✓':Math.abs(suggestion.turn)>25?
        t[suggestion.turn<0?5:6]+' · '+Math.abs(suggestion.turn)+'°':suggestion.tilted?messages[1]:t[4];
    saveSlot.replaceChildren();buttons.replaceChildren();cards.replaceChildren();
    cards.style.marginTop=rows.length?'14px':'0';
    sheet.setAttribute('aria-busy',String(!loaded));
    const duplicate=rows.some(r=>r.url===fragment&&(r.id||!suggestion?.ready));
    const distant=suggestion?.along||suggestion?.direct;
    if(distant&&view.valid!==false)title.textContent=pageNames[4]+' · '+title.textContent;
    saveSlot.style.order=distant||duplicate?'-1':'1';
    reference.hidden=duplicate&&!road&&view.valid!==false&&loaded&&points.length>0;
    const save=action(saveSlot,duplicate?'✓  '+t[17]:t[1],()=>{
      const entry={title:suggestion?.ready?roadName:view.street||t[2],url:fragment,
        id:suggestion?.ready?road.id:null};
      try{
        const source=capture();
        entry.image=thumbnail(source);
        entry.portrait=source.height>source.width;
      }catch{}
      const next=[entry,...readEntries().filter(r=>r.url!==fragment)];
      let ok=writeEntries(next);
      if(!ok&&entry.image){delete entry.image;ok=writeEntries(next)}
      if(!ok){status.textContent=t[16];return}
      page=0;refresh();status.textContent=t[entry.image?14:19];summary.focus({preventScroll:true});
    });
    save.className='go';save.disabled=!loaded||view.valid===false||duplicate||!viewPattern.test(fragment);
    save.style.cssText+=duplicate?
      ';background:transparent;color:#136450;opacity:1;cursor:default;padding:0;min-height:24px;text-align:start;font-size:14px':
      ';width:100%;background:#10655c;color:#fff;font-size:15px';
    if(road)plan(buttons,road.id,t[9]);
    const pages=Math.ceil(rows.length/pageSize);
    page=Math.max(0,Math.min(pages-1,page));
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
      const caption=el('b',body,entry.title);caption.dir='auto';
      caption.style.cssText='color:var(--deep);line-height:1.4;text-align:match-parent';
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
        const field=card.querySelector('input')||el('input',card);
        field.style.cssText='grid-column:1/-1;min-width:0;width:100%;user-select:text;-webkit-user-select:text;touch-action:manipulation;font-size:16px;padding:10px;margin-bottom:8px;border:1px solid var(--line);border-radius:8px';
        field.value=link;field.readOnly=true;field.onclick=()=>field.select();
        field.setAttribute('aria-label',t[11]);field.dir='ltr';
        field.focus();field.select();status.textContent=messages[3];
      }
      const copy=action(actions,t[11],async()=>{
        try{
          await navigator.clipboard.writeText(link);
          if(card.isConnected)copy.textContent=status.textContent=t[15];
        }catch{if(card.isConnected)manual()}
      });
      const foot=el('div',card);
      foot.style.cssText='display:flex;grid-column:1/-1;flex-wrap:wrap;align-items:center;gap:0 10px;border-top:1px solid #e4eaf3;padding-top:4px';
      if(entry.id)plan(foot,entry.id,t[9]);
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
      points=rows;loaded=true;refresh();
    });
  };
  (menu.querySelector('.network')||menu.querySelector('.tiles')).after(book);
}
