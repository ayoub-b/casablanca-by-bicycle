'use strict';
const $=id=>document.getElementById(id);
const {views,names,paths,root='',samples,report,perf}=album;
const current=()=>views.find(v=>v.id===location.hash.slice(1));
let v=current()||views[0],mode='photo';
const asset=(s,k)=>s.imgs?.[k]||k+'/'+s.id+'.webp';
const subset=k=>views.filter(q=>q.axis===k);
const kmURL=s=>root+'velo.html?startup=light&axe='+s.axis+'&vue='+s.id;
const allAxes=Object.keys(names);
function select(q){
  if(v.axis!==q.axis)mode='photo';
  v=q;history.replaceState(null,'','#'+q.id);render();
}
function move(step){
  const row=subset(v.axis);select(row[(row.indexOf(v)+step+row.length)%row.length]);
}
function elem(tag,text){const o=document.createElement(tag);o.textContent=text;return o}
for(const [i,k] of allAxes.entries()){
  const b=elem('button',names[k]);b.prepend(elem('small','0'+(i+1)));
  b.append(elem('b',subset(k).length+' vues'));b.onclick=()=>select(subset(k)[0]);$('axes').append(b);
  const a=report[k],stat=elem('div','');
  stat.append(elem('strong',names[k]),elem('span',a[3]+' bâtiments retravaillés'),elem('br',''),elem('span',a[4]+' volumes retirés'),elem('br',''),elem('span',a[2]+'/30 contours à 85 % ou plus'));
  $('stats').append(stat);
  const tbl=elem('table',''),head=tbl.insertRow();
  for(const name of ['Progression','Bâtiment','Empreinte','Recouvrement','Niveaux OSM'])head.append(elem('th',name));
  for(const [id,m,d,score,source,ref,levels] of samples[k].sort((a,b)=>a[1]-b[1])){
    const r=tbl.insertRow();r.insertCell().textContent=m+' m';r.insertCell().textContent=id;
    const sourceCell=r.insertCell();
    if(source==='OSM'){
      const l=elem('a','OSM '+ref);l.href='https://www.openstreetmap.org/way/'+ref;l.target='_blank';l.rel='noreferrer';sourceCell.append(l)
    }else sourceCell.textContent=source?'Microsoft '+ref:'Non appariée';
    r.insertCell().textContent=score?score+' %':'—';r.insertCell().textContent=levels||'—';
  }
  $('samples').append(elem('h3',names[k]),tbl);
}
if(perf){
  const evidence=$('performance');
  evidence.append(elem('p','Chromium et SwiftShader, 704 × 704 px, mode léger, niveau 1. Même pose et même heure sur les 18 vues. Une première vue sert au démarrage puis, à chaque position, un rendu de préparation précède le rendu chronométré. On attend la fin du calcul WebGL. Sur 18 vues, le 95ᵉ percentile correspond au maximum. Le trafic peut varier. Ces durées sur processeur ne prédisent pas les images par seconde sur téléphone. Le jeu principal ne charge aucun fichier de cette étude.'));
  const table=elem('table','');
  const h=table.insertRow();for(const t of ['18 vues','Médiane (ms)','95ᵉ percentile (ms)','Appels moyens','Triangles moyens','Textures moyennes'])h.append(elem('th',t));
  for(const [i,row] of perf.entries()){
    const r=table.insertRow();r.insertCell().textContent=['Avant','Pilote'][i];
    for(const n of row)r.insertCell().textContent=n.toLocaleString('fr-FR');
  }
  if(album.serial){
    evidence.append(elem('p','Pour le test croisé, les versions passent à tour de rôle sur chaque vue. Celle qui passe la première change à chaque cadrage. Le premier test, en deux séries séparées, figure aussi dans le tableau pour montrer la variabilité des durées.'));
    for(const [i,row] of album.serial.entries()){
      const r=table.insertRow();r.insertCell().textContent=['Avant · série','Pilote · série'][i];
      for(const n of row)r.insertCell().textContent=n.toLocaleString('fr-FR');
    }
    table.rows[1].cells[0].textContent='Avant · croisé';
    table.rows[2].cells[0].textContent='Pilote · croisé';
  }
  evidence.append(table);
  const perView=elem('details',''),detailTable=elem('table',''),head=detailTable.insertRow();
  perView.append(elem('summary',album.serial?'Test croisé par vue':'Détail des 18 vues'),detailTable);
  for(const name of ['Vue','Avant (ms)','Pilote (ms)','Triangles avant','Triangles pilote'])head.append(elem('th',name));
  for(const q of views){
    const row=detailTable.insertRow(),link=elem('a',names[q.axis]+' · '+q.short);
    link.href='#'+q.id;link.onclick=e=>{e.preventDefault();select(q);$('study').scrollIntoView()};
    row.insertCell().append(link);
    for(const n of album.timings[q.id])row.insertCell().textContent=n.toLocaleString('fr-FR');
  }
  evidence.append(perView);
  const raw=elem('a','Mesures par cadrage');raw.href=root+'mesures.json';evidence.append(raw);
}
function images(){
  const m=v.url?mode:'before',isRef=m!=='before';
  $('fallback').hidden=true;$('photo').hidden=false;
  $('photo').onerror=()=>{$('fallback').hidden=false;$('photo').hidden=true};
  $('archive').textContent=isRef?'Photo · '+v.date.slice(8)+' août 2014':'Jeu actuel';
  $('version').textContent=m==='old'?'Jeu actuel':'Pilote 3D';
  $('source').hidden=!isRef;
  $('source').href='https://carte.ma/casablanca#s='+v.id.slice(0,-1)+'&d='+v.deg+'&p=0&z=90';
  $('open').href=v.url||asset(v,'avant');
  $('photo').alt=$('archive').textContent+' · '+v.title;
  $('game').alt=$('version').textContent+' · '+v.title;
  $('photo').src=isRef?(v.imgs?.photo||v.url):asset(v,'avant');
  $('game').src=asset(v,m==='old'?'avant':'jeu');
  for(const b of $('switch').children){
    b.hidden=!v.url&&b.dataset.mode!=='before';b.setAttribute('aria-pressed',String(m===b.dataset.mode));
  }
}
function render(){
  const row=subset(v.axis);
  for(const [i,b]of Array.from($('axes').children).entries())b.setAttribute('aria-pressed',String(allAxes[i]===v.axis));
  $('location').textContent=names[v.axis]+'  /  '+(v.axis==='mecque'&&v.url?'Vue voisine':v.m+' m sur 1 000')+'  /  '+(v.url?'Archive '+v.id:'Estimation');
  $('title').textContent=v.title;$('caption').textContent=v.caption;
  $('counter').textContent=String(row.indexOf(v)+1).padStart(2,'0')+' / '+String(row.length).padStart(2,'0');
  $('bearing').textContent='Cap '+v.deg+'°';
  $('gps').textContent=v.link.slice(2).split('/')[0].split(',').map(t=>(+t).toFixed(5)).join('  ·  ');
  $('ride').href=kmURL(v)+v.link;
  $('start').href=kmURL(v);
  if($('thumbs').dataset.axis!==v.axis){
    $('thumbs').dataset.axis=v.axis;$('thumbs').replaceChildren();
    for(const s of row){
      const b=elem('button',s.short),im=elem('img','');
      im.src=asset(s,'mini');im.alt='';b.prepend(im);b.onclick=()=>select(s);$('thumbs').append(b);
    }
  }
  for(const [i,b]of Array.from($('thumbs').children).entries()){
    b.setAttribute('aria-pressed',String(row[i]===v));
    if(row[i]===v)$('thumbs').scrollLeft=b.offsetLeft-$('thumbs').offsetLeft-16;
  }
  images();
}
function zoom(side){
  $('one').disabled=$('wipe').disabled=$('photo').hidden;
  $('one').textContent=$('archive').textContent.split(' · ')[0];
  $('two').textContent=$('version').textContent;
  $('blow').replaceChildren();$('legend').textContent=v.title;
  for(const k of ['photo','game']){
    if(side&&side!==k||$(k).hidden)continue;
    const i=$(k).cloneNode();i.removeAttribute('id');$('blow').append(i);
  }
  if(!$('viewer').open)$('viewer').showModal();
}
$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);
for(const b of $('switch').children)b.onclick=()=>{mode=b.dataset.mode;images()};
$('zoom').onclick=$('pair').onclick=()=>zoom();
$('one').onclick=()=>zoom('photo');$('two').onclick=()=>zoom('game');
$('photo').onclick=()=>zoom('photo');$('game').onclick=()=>zoom('game');
$('wipe').onclick=()=>{
  zoom();
  const holder=elem('div',''),bar=elem('input','');
  holder.className='wipe';
  holder.append(...Array.from($('blow').children));$('blow').append(holder);
  bar.type='range';bar.min=0;bar.max=100;bar.value=50;
  bar.setAttribute('aria-label','Part de l’image de gauche');
  bar.oninput=()=>holder.style.setProperty('--pos',bar.value+'%');
  holder.append(elem('span',$('one').textContent),elem('span',$('two').textContent));
  holder.append(bar);bar.oninput();bar.focus();
};
$('close').onclick=()=>$('viewer').close();
document.addEventListener('keydown',e=>{
  if(e.target.type==='range'||e.ctrlKey||e.altKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();move(e.key==='ArrowRight'?1:-1);if($('viewer').open)zoom();
});
window.addEventListener('hashchange',()=>{if(current()){v=current();render()}});
render();
