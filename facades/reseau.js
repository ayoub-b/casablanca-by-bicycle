// The same local metre coordinates as the bicycle. Z increases southwards.
const $=id=>document.getElementById(id);
const words=s=>String(s||'').toLowerCase().normalize('NFD')
  .replace(/[\p{M}ـ]/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
  .replace(/\bbd\b/g,'boulevard').replace(/\bav\b/g,'avenue');
const num=n=>n.toLocaleString('fr-FR');
function percentage(value,total){
  if(!total)return '—';
  const pct=100*value/total;
  if(pct>0&&pct<.05)return '< 0,1 %';
  if(pct>99.95&&pct<100)return '> 99,9 %';
  return pct.toLocaleString('fr-FR',{maximumFractionDigits:1})+' %';
}
const cap=a=>['N','NE','E','SE','S','SO','O','NO'][Math.round((a+360)/45)%8];
const bounds=()=>({l:Infinity,t:Infinity,r:-Infinity,b:-Infinity});
function grow(q,x,z){
  q.l=Math.min(q.l,x);q.r=Math.max(q.r,x);q.t=Math.min(q.t,z);q.b=Math.max(q.b,z);
}
function trace(lines){
  const box=bounds(),path=new Path2D();
  for(const a of lines){
    path.moveTo(a[0],a[1]);
    for(let i=0;i<a.length;i+=2){
      if(i)path.lineTo(a[i],a[i+1]);
      grow(box,a[i],a[i+1]);
    }
  }
  return {box,path};
}
function centroid(a){
  let x=0,z=0,w=0;
  for(let i=0,j=a.length-2;i<a.length;j=i,i+=2){
    const d=a[j]*a[i+1]-a[i]*a[j+1];
    x+=(a[j]+a[i])*d;z+=(a[j+1]+a[i+1])*d;w+=3*d;
  }
  return w?[x/w,z/w]:a.slice(0,2);
}
// Merge consecutive samples before zooming. Keep separate carriageways
// separate unless the actual endpoints coincide.
function missingSections(gaps=[]){
  const sections=[];
  for(const [x,z,u,v] of gaps){
    const line=sections.at(-1);
    if(line&&line.at(-2)===x&&line.at(-1)===z)line.push(u,v);
    else sections.push([x,z,u,v]);
  }
  return sections.map(line=>trace([line]));
}
const distanceLabel=m=>m<1000?num(Math.round(m))+' m':
  (m/1000).toLocaleString('fr-FR',{maximumFractionDigits:1})+' km';
// Nearest point on each OSM line or footprint. Straight-line distance
// from the actual route endpoint, rounded to 5 m. No detour to the site.
const districtMarks={
  '1we-1wa':[["Route de Zenata",220],["Boulevard Ahmed Mekouar",235]], // OSM 551710913, 245881680
  '1xo-1xk':[["Rue la Rochelle",230],["Rue Ibn Rachid",185]], // OSM 38555838, 574204405
  '1yi-1yd':[["Boulevard de Fès",55],["Rue Aéroport",70]], // OSM 662733344, 284293879
  '1yr-1yp':[["Boulevard Sud",130],["Avenue Mohamed Taib Naciri",80]], // OSM 595195219, 421567001
  '1zt-1zq':[["Route de l'Unité",15],["Rue 5",40]], // OSM 215459127, 588792128
  '206-201':[["Route de Nouaceur",90],["Boulevard El Hachmi El Filali",125]], // OSM 486894063, 298811360
  '21c-20q':[["Lycée Guy de Maupassant",735],["Boulevard Abdellah Baha",20]], // OSM 1349625218, 421377752
  '223-222':[["Hôpital Mohammed V",30],["Mosquée Al-Mouahidine",70]], // OSM 1365494534, 476407385
  '22z-22w':[["Boulevard du Golan",35],["Avenue du 10 Mars 1982",245]], // OSM 723183952, 699864739
  '234-232':[["Boulevard Al Imam Chafii",220],["Boulevard Jinine",30]], // OSM 315894510, 335594123
  '24e-24d':[["ISTA",50],["Avenue Assalam",65]], // OSM 1428668188, 277421365
};
const markLabel=([label,metres])=>label.replace(/^Boulevard /,'Bd ').replace(/^Avenue /,'Av. ')+' · ≈ '+metres+' m';
function initialise(data){
  const districts=data.districts.map(([name,ring],id)=>({name,id,...trace([ring]),center:centroid(ring)}));
  const city=bounds(),byStart=new Map();
  for(const {box:q} of districts){grow(city,q.l,q.t);grow(city,q.r,q.b)}
  const roads=data.roads.map(r=>{
    const row={...r,sections:missingSections(r.gaps),missing:r.gaps&&trace(r.gaps).path,allStarts:r.starts,photoStarts:r.starts.filter(s=>s[4]),...trace(r.lines),terms:words([r.name,r.ar].join(' '))};
    if(r.route)row.marks=districtMarks[r.route.slice(0,2).join('-')];
    if(row.marks)row.terms+=' '+words(row.marks.map(m=>m[0]).join(' '));
    r.starts.forEach(([key],i)=>byStart.set(String(key),[row,i]));
    return row;
  }).sort((a,b)=>a.name.localeCompare(b.name,'fr',{numeric:true}));
  // Larger streets take precedence over minor labels and draw on top.
  const hierarchy=[...roads].sort((a,b)=>a.kind-b.kind||b.length-a.length);
  const initials=roads.find(r=>words(r.name).includes('zerktouni')&&r.starts.length)||hierarchy.find(r=>r.starts.length);
  const canvas=$('map'), c=canvas.getContext('2d');
  const search=$('search'),district=$('district'),pick=$('pick'),photosOnly=$('photosOnly');
  const journeys=new Map(),main=document.querySelector('main');
  let trip=null,previousFrame=null,ride=null,request=0;
  let gap=-1,chosen,at=0,filtered,scope,frame=0,shareId=0;
  let width=0,height=0,pixel=1,cx=0,cz=0,zoom=1,minimum=1;
  const maximum=1.6;
  const hint=$('hint'),standardHint=hint.innerHTML;
  const unnamed=roads.filter(r=>r.name.includes(' · ')).length;
  const axisCount=roads.filter(r=>r.route).length;
  const axis=$('axisRide');
  const stretch=m=>m<500?'Aperçu':'Parcours';
  const photos=[...byStart.values()].filter(([r,i])=>r.starts[i][4]).length;
  $('method').textContent='Les '+num(roads.length)+' fiches comprennent '+num(roads.length-unnamed)+
    ' voies nommées et '+num(unnamed)+' groupes de tronçons sans nom, réunis par catégorie et arrondissement. Sur '+
    num(byStart.size)+' départs jouables, '+num(photos)+' proposent une photo de référence. '+
    num(axisCount)+' fiches proposent un trajet guidé sur un tronçon continu. La distance figure dans la liste.';
  for(const [count,label] of [[roads.length,'fiches'],[districts.length,'arrondissements'],[byStart.size,'départs']]){
    const span=document.createElement('span'),b=document.createElement('b');
    b.textContent=num(count);span.append(b,' '+label);$('stats').append(span);
  }
  for(const d of [...districts].sort((a,b)=>a.name.localeCompare(b.name,'fr')))
    district.add(new Option(d.name,d.id));

  const X=x=>(x-cx)*zoom+width*.5, Y=z=>(z-cz)*zoom+height*.5;
  const coord=(x,y)=>[cx+(x-width*.5)/zoom,cz+(y-height*.5)/zoom];
  function clamp(){
    cx=Math.min(city.r,Math.max(city.l,cx));
    cz=Math.min(city.b,Math.max(city.t,cz));
    zoom=Math.max(minimum,Math.min(maximum,zoom));
  }
  function repaint(){
    clamp();
    if(!frame)frame=requestAnimationFrame(draw);
  }
  function fit(box){
    // Leave room for both pins beside the compass, map controls and scale.
    const s=(width<500?48:62)+(trip?18:0),right=trip?49:26,bottom=trip?61:27;
    zoom=Math.min(.92,(width-s-right)/Math.max(1,box.r-box.l),(height-27-bottom)/Math.max(1,box.b-box.t));
    cx=(box.l+box.r)/2-(s-right)*.5/zoom;cz=(box.t+box.b)/2+(bottom-27)*.5/zoom;
    repaint();
  }
  function resize(){
    const rect=canvas.getBoundingClientRect(),initial=!width;
    // Browsers can hide a canvas for one layout pass during a capture
    // or rotation. Keep the last camera rather than fitting the whole city.
    if(rect.width<100||rect.height<100)return;
    width=rect.width;height=rect.height;pixel=Math.min(devicePixelRatio||1,2.5);
    canvas.width=Math.round(width*pixel);canvas.height=Math.round(height*pixel);
    const prev=minimum;
    minimum=Math.min((width-52)/(city.r-city.l),(height-34)/(city.b-city.t));
    if(initial||zoom<=prev*1.1)fit(city);
    else repaint();
  }
  function focusStop(){
    const start=chosen?.starts[at];
    if(start){cx=start[1];cz=start[2];zoom=Math.max(zoom,Math.min(width,height)/1050);repaint()}
  }
  function scaleAt(k,x=width/2,y=height/2){
    const [u,v]=coord(x,y);
    zoom*=k;clamp();
    cx=u-(x-width*.5)/zoom;cz=v-(y-height*.5)/zoom;
    repaint();
  }
  function visible(box){
    return X(box.l)<width+20&&X(box.r)>-20&&Y(box.t)<height+20&&Y(box.b)>-20;
  }
  function drawPin([x,z],end,via=false){
    c.beginPath();c.arc(X(x),Y(z),13,0,Math.PI*2);
    c.fillStyle=via?'#855933':end?'#155e61':'#a43f1b';c.fill();
    c.strokeStyle='#fff';c.lineWidth=2.5;c.stroke();
    c.fillStyle='#fff';c.font='bold 14px system-ui';c.fillText(via?'V':end?'B':'A',X(x),Y(z));
  }
  function draw(){
    frame=0;
    const k=zoom/minimum;
    c.setTransform(pixel,0,0,pixel,0,0);
    c.fillStyle='#e8e9de';c.fillRect(0,0,width,height);
    c.save();c.translate(X(0),Y(0));c.scale(zoom,zoom);
    c.lineJoin=c.lineCap='round';
    // The district contours supply the coastline. Only the open water
    // beyond the western and northern limits needs a background fill.
    c.fillStyle='#b8dcd9';c.beginPath();c.moveTo(-60000,-65000);c.lineTo(60000,-65000);
    c.lineTo(10962,-5092);c.lineTo(2300,600);c.lineTo(-6200,2200);
    c.lineTo(-12169,4623);c.lineTo(-60000,53500);c.closePath();c.fill();
    c.strokeStyle='#a5cfcd';c.lineWidth=.85/zoom;
    for(let j=0;j<6;j++){
      c.beginPath();c.moveTo(-17000,7300-j*330);
      c.bezierCurveTo(-2500,-10800-j*330,1100,3100-j*330,14800,-9400-j*330);c.stroke();
    }
    for(const d of districts){
      c.fillStyle=scope===d?'#fce5c7':['#fff9e9','#f6f2e3','#faf6e8','#f7f2e7','#f2f2e1'][d.id%5];
      c.fill(d.path);c.strokeStyle='#bacac1';c.lineWidth=1/zoom;c.stroke(d.path);
    }
    if(scope){c.strokeStyle='#a36a4c';c.lineWidth=1.5/zoom;c.setLineDash([6/zoom,4/zoom]);c.stroke(scope.path);c.setLineDash([])}
    const thick=Math.max(.82,Math.min(3.2,Math.pow(zoom/.035,.35)));
    const block=hierarchy.filter(r=>visible(r.box));
    for(let i=block.length-1;i>=0;i--){
      const r=block[i],active=trip?r.kind<=1:filtered.has(r);
      c.strokeStyle=active?['#296267','#508082','#7d9e97','#9cb0a5'][r.kind]:'#cfd6cc';
      c.lineWidth=(active?[1.85,1.35,1,.88][r.kind]:.8)*thick/zoom;
      c.stroke(r.path);
    }
    if(trip){
      c.lineWidth=9/zoom;c.strokeStyle='#fff9ed';c.stroke(trip.path);
      c.lineWidth=5/zoom;c.strokeStyle='#c44819';c.stroke(trip.path);
    }else if(chosen){
      c.lineWidth=(3.9+thick*2.35)/zoom;c.strokeStyle='#fff9ed';c.stroke(chosen.path);
      c.lineWidth=(2.2+thick*1.9)/zoom;c.strokeStyle='#cd5023';c.stroke(chosen.path);
      if(chosen.missing){
        c.strokeStyle='#6d3985';c.setLineDash([6/zoom,4/zoom]);c.stroke(chosen.missing);
      }
    }
    c.restore();
    // Labels and marker sizes remain legible regardless of magnification.
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
    const used=[[0,0,59,208],[width-49,0,width,67],[0,height-47,120,height]];
    if(gap>=0){
      const box=chosen.sections[gap].box;
      used.push([X(box.l)-22,Y(box.t)-22,X(box.r)+22,Y(box.b)+22]);
    }
    const selected=!trip&&chosen?.starts[at];
    if(trip)for(const [x,z] of trip.ends)used.push([X(x)-19,Y(z)-19,X(x)+19,Y(z)+19]);
    else if(ride)used.push([X(ride.a[1])-17,Y(ride.a[2])-17,X(ride.a[1])+17,Y(ride.a[2])+17]);
    const waypoint=trip?.viaIndex?trip.points.slice(trip.viaIndex,trip.viaIndex+2):ride?.v?.slice(1,3);
    if(waypoint){
      const x=X(waypoint[0]),y=Y(waypoint[1]);
      used.push([x-19,y-19,x+19,y+19]);
    }
    if(selected){
      const x=X(selected[1]),y=Y(selected[2]);
      used.push([x-17,y-17,x+17,y+17]);
    }
    function label(name,x,y,font,color,outline='#fff9ecd9'){
      c.font=font;
      const w=c.measureText(name).width*.5+4;
      if(x-w<0||x+w>width||y<12||y>height-12||used.some(([l,t,r,b])=>x+w>l&&x-w<r&&y+10>t&&y-10<b))return false;
      used.push([x-w,y-10,x+w,y+10]);c.lineWidth=3.5;c.strokeStyle=outline;c.strokeText(name,x,y);
      c.fillStyle=color;c.fillText(name,x,y);return true;
    }
    label('Océan Atlantique',X(-4900),Y(-3400),'italic '+(width<480?13:19)+'px Georgia','#347477','#b8dcd9');
    if(k<6)for(const d of districts)
      label(d.name,X(d.center[0]),Y(d.center[1]),'600 '+(width<480?11:13)+'px system-ui','#385356');
    if(k>2.2)for(const r of block){
      if(used.length>62)break;
      if((!filtered.has(r)&&k<5)||r===chosen||r.length*zoom<70||r.name.includes(' · '))continue;
      const name=r.name.replace(/^Boulevard /,'Bd ').replace(/^Avenue /,'Av. ');
      for(const path of r.lines){
        const i=Math.floor(path.length/4)*2;
        if(label(name,X(path[i]),Y(path[i+1]),'500 11px system-ui','#345b5e'))break;
      }
    }
    if(trip){
      // A few arrowheads show the direction even when a zoom hides both ends.
      const a=trip.points;
      let next=62;
      for(let i=2;i<a.length;i+=2){
        const x=X(a[i-2]),y=Y(a[i-1]),dx=X(a[i])-x,dy=Y(a[i+1])-y;
        const length=Math.hypot(dx,dy);
        for(;next<length;next+=95){
          const u=x+dx*next/length,v=y+dy*next/length;
          if(u<0||u>width||v<0||v>height)continue;
          c.save();c.translate(u,v);c.rotate(Math.atan2(dy,dx));
          c.beginPath();c.moveTo(-3,-3);c.lineTo(1,0);c.lineTo(-3,3);
          c.lineWidth=2;c.strokeStyle='#fff';c.stroke();c.restore();
        }
        next-=length;
      }
      drawPin(trip.ends[0],false);
      if(!trip.loop)drawPin(trip.ends[1],true);
      if(trip.viaIndex)drawPin(trip.points.slice(trip.viaIndex,trip.viaIndex+2),false,true);
    }else if(chosen){
      const seen=[];
      for(const s of chosen.starts){
        const x=X(s[1]),y=Y(s[2]);
        if(s===selected||x<0||y<0||x>width||y>height||
          (selected&&Math.hypot(X(selected[1])-x,Y(selected[2])-y)<17)||
          seen.some(q=>Math.hypot(x-q[0],y-q[1])<13))continue;
        seen.push([x,y]);c.beginPath();c.arc(x,y,4.5,0,Math.PI*2);c.fillStyle='#fff';c.fill();
        c.strokeStyle='#b94420';c.lineWidth=2;c.stroke();
      }
    }
    if(ride&&!trip){
      drawPin(ride.a.slice(1,3),false);
      if(ride.v)drawPin(ride.v.slice(1,3),false,true);
      if(selected&&selected!==ride.a&&selected!==ride.v)drawPin(selected.slice(1,3),true);
    }else if(selected){
      const [,x,z,bearing]=selected;
      c.save();c.translate(X(x),Y(z));c.rotate(bearing*Math.PI/180);
      c.fillStyle='#ae3f16';c.lineWidth=2.8;c.strokeStyle='white';
      c.beginPath();c.arc(0,0,13,0,Math.PI*2);c.fill();c.stroke();
      c.beginPath();c.moveTo(0,-8);c.lineTo(6,7);c.lineTo(0,4);c.lineTo(-6,7);c.closePath();c.fillStyle='#fff';c.fill();
      c.restore();
    }
    if(gap>=0){
      const section=chosen.sections[gap],box=section.box;
      c.save();c.translate(X(0),Y(0));c.scale(zoom,zoom);
      c.lineWidth=4/zoom;c.strokeStyle='#60277d';c.stroke(section.path);
      c.restore();
      c.beginPath();c.arc(X((box.l+box.r)/2),Y((box.t+box.b)/2),17,0,Math.PI*2);
      c.lineWidth=2;c.strokeStyle='#60277d';c.stroke();
    }
    c.save();c.translate(width-24,24);c.fillStyle='#133e42';c.font='bold 12px system-ui';c.fillText('N',0,-2);
    c.beginPath();c.moveTo(0,7);c.lineTo(7,29);c.lineTo(0,23);c.lineTo(-7,29);c.fill();c.restore();
    const m=[10,20,50,100,200,500,1000,2000,5000].filter(x=>x*zoom<=85).pop()||10;
    c.fillStyle='#fffef1e3';c.fillRect(10,height-42,Math.max(60,m*zoom+16),34);
    c.fillStyle=c.strokeStyle='#153e41';c.textAlign='left';c.font='600 11px system-ui';
    c.fillText(m>=1000?m/1000+' km':m+' m',17,height-30);c.lineWidth=1.6;
    c.beginPath();c.moveTo(17,height-21);c.lineTo(17,height-16);c.lineTo(17+m*zoom,height-16);c.lineTo(17+m*zoom,height-21);c.stroke();
    $('plus').disabled=zoom>=maximum;$('minus').disabled=zoom<=minimum;
  }

  function closestStart(r,x,z){
    let best=Infinity,index=0;
    r.starts.forEach(([,u,v],i)=>{
      const d=(u-x)**2+(v-z)**2;
      if(d<best){best=d;index=i}
    });
    return index;
  }
  function defaultStart(r){
    if(scope){
      c.save();c.resetTransform();
      const i=r.starts.findIndex(([,x,z])=>c.isPointInPath(scope.path,x,z));
      c.restore();
      if(i>=0)return i;
    }
    return Math.max(0,r.starts.findIndex(s=>s[4]));
  }
  // The selector stores just the verified endpoint IDs and distances.
  // Request the normal street planner only when a loop is chosen.
  const circuits=[
    ["1ok-5x-1ok", "Aïn Sebaâ", "عين السبع", 7747, 19],
    ["1np-10m-1np", "Aïn-Chock", "عين الشق", 10661, 22],
    ["is-oq-is", "Al Fida", "الفداء", 7010, 27],
    ["1c9-15e-1c9", "Anfa", "أنفا", 9360, 19],
    ["1gh-m2-1gh", "Ben M'Sick", "ابن مسيك", 5167, 6],
    ["15f-dk-15f", "Hay Hassani", "الحي الحسني", 10331, 18],
    ["yf-59-yf", "Hay Mohammadi", "الحي المحمدي", 9431, 17],
    ["e3-1mc-e3", "Maârif", "المعاريف", 5150, 12],
    ["x6-e3-x6", "Mers Sultan", "مرس السلطان", 8578, 14],
    ["sr-5z-sr", "Moulay Rachid", "مولاي رشيد", 7902, 12],
    ["a8-6t-a8", "Roches noires", "الصخور السوداء", 8193, 17],
    ["79-1jt-79", "Sbata", "سباتة", 8192, 9],
    ["18u-up-18u", "Sidi Belyout", "سيدي بليوط", 8443, 8],
    ["hu-1mo-hu", "Sidi Bernoussi", "سيدي البرنوصي", 8741, 34],
    ["wi-1mj-wi", "Sidi Moumen", "سيدي مومن", 10432, 30],
    ["4z-is-4z", "Sidi Othmane", "سيدي عثمان", 8423, 14]
  ];
  for(const [id,title,,metres]of circuits)
    $('districtLoop').add(new Option(title+' · '+distanceLabel(metres),id));
  $('districtLoop').onchange=()=>{
    if(ride)endRide();
    history.replaceState(null,'','#traversee-'+$('districtLoop').value);
    showLink();
  };
  async function circuit([id,fr,ar,length,photos]){
    const token=++request;
    $('districtLoop').value=id;
    $('message').textContent='Calcul de la boucle…';
    try{
      const {planVia}=await import('../src/waypoint.js');
      if(token!==request)return;
      const {planRide}=await import('../src/itinerary.js');
      const path=await planVia(...id.split('-'),planRide);
      if(token!==request)return;
      const t=makeTrip(path);
      if(!t||!t.loop||t.metres!==length)throw Error('Loop unavailable');
      showTrip({...t,fr,ar,photos});
    }catch{
      if(token!==request)return;
      $('districtLoop').value='';
      $('message').textContent='Boucle indisponible. Réessaie ou choisis un autre départ.';
      $('message').hidden=false;
    }
  }
  function tripMode(t){
    trip=t;
    $('districtLoop').value=t?.photos?t.id:'';
    $('loopCard').hidden=!t?.photos;
    $('loopCard').textContent=t?.photos?t.photos+' repères photo en chemin. Dans le menu ou avec la touche O, ouvre le carnet et choisis une vue à retrouver.':'';
    $('tripInfo').querySelector('i:last-of-type').textContent=t?.loop?'A':'B';
    main.classList.toggle('trip',!!t);
    $('details').classList.toggle('trip',!!t);
    $('details').setAttribute('aria-label',t?'Traversée choisie':ride?'Point d’arrivée':'Départ choisi');
    $('tripInfo').hidden=$('tripBack').hidden=$('tripNote').hidden=!t;
    $('fit').title=t?'Cadrer la traversée':'Cadrer la voie';
    $('fit').setAttribute('aria-label',$('fit').title);
    document.querySelector('.legend .selected').parentNode.lastChild.nodeValue=t?'Itinéraire conseillé':'Voie choisie';
    for(const entry of journeys.values())entry.button.setAttribute('aria-pressed',String(entry===t));
    $('play').firstChild.nodeValue=t?.loop?'Lancer la boucle ':t?'Lancer la traversée ':'Rouler ici ';
    if(t)hint.textContent=t.loop?'A · Départ et retour   →   V · Étape':t.viaIndex?'A · Départ   →   V · Étape   →   B · Arrivée':'A · Départ   →   B · Arrivée. Touche le tracé pour zoomer.';
    else hint.innerHTML=standardHint;
  }
  function showTrip(t){
    if(!ride)++request;
    if(!trip)previousFrame={cx,cz,zoom};
    tripMode(t);
    gap=-1;shareId++;
    tip.hidden=$('gapNav').hidden=$('manual').hidden=true;
    $('details').hidden=$('play').parentElement.hidden=$('fit').disabled=false;
    $('message').textContent='';
    $('category').textContent=t.photos?'Boucle · '+distanceLabel(t.metres):t.axis?(t.marks?'Tronçon du quartier':stretch(t.metres))+' · '+distanceLabel(t.metres):(ride?'Trajet personnalisé · ':'Traversée · ')+distanceLabel(t.metres);
    $('name').textContent=t.fr;
    $('arabic').textContent=t.ar||'';
    $('tripFrom').textContent=t.from;
    $('markNote').hidden=!t.marks;
    $('tripVia').textContent=t.via.length?'Via '+t.via.join(' · '):'';
    $('tripVia').hidden=!t.via.length;
    $('tripTo').textContent=t.loop?'Retour · '+t.to:t.to;
    const offsets=[['A',t.offsetA],['V',t.offsetV],['B',t.loop?0:t.offsetB]]
      .filter(([,m])=>Number.isFinite(m)&&m>=.5)
      .map(([point,m])=>point+' ≈ '+distanceLabel(m));
    $('offsets').hidden=!offsets.length;
    $('offsets').textContent='Décalage vers une voie jouable · '+offsets.join(' · ');
    $('play').href='../?place=traversee-'+encodeURIComponent(t.id);
    document.title=t.fr+' · Casablanca à vélo';
    history.replaceState(null,'','#traversee-'+encodeURIComponent(t.id));
    const list=$('tripList');
    if(t.button)list.scrollLeft=t.button.offsetLeft-list.offsetLeft-(list.clientWidth-t.button.offsetWidth)/2;
    fit(t.box);
    if(ride){
      $('viaActions').hidden=true;
      $('confirmB').textContent='Modifier';
      $('confirmB').disabled=false;
      $('cancelRide').textContent='Retour au plan';
      $('routeStatus').textContent=distanceLabel(t.metres)+' · Cet itinéraire suit les sens uniques du jeu. Ne l’utilise pas pour circuler en ville.';
    }
  }
  $('tripBack').onclick=()=>{
    if(!trip)return;
    const frame=previousFrame;
    selectRoad(chosen,at);
    if(frame){({cx,cz,zoom}=frame);repaint()}
    $('pick').focus({preventScroll:true});
  };
  function makeTrip(row){
    const a=row?.points;
    if(!row?.id||!row.fr||!(row.metres>0)||!Array.isArray(a)||a.length<4||a.length%2||
      !a.every(Number.isFinite)||!Array.isArray(row.via))return null;
    return {...row,...trace([a]),ends:[a.slice(0,2),a.slice(-2)]};
  }
  function addTrips(rows){
    if(!Array.isArray(rows))return;
    for(const row of rows){
      const t=makeTrip(row);
      if(!t||journeys.has(t.id))continue;
      const button=document.createElement('button'),km=document.createElement('small');
      km.textContent=distanceLabel(row.metres);
      button.append(row.fr,km);button.setAttribute('aria-pressed','false');
      t.button=button;
      journeys.set(t.id,t);button.onclick=()=>showTrip(t);
      $('tripList').append(button);
    }
    $('journeys').hidden=!journeys.size&&!circuits.length;
  }
  function beginRide(r,a,bKey,vKey){
    ride={a,r,original:a,search:search.value,district:district.value,photos:photosOnly.checked,cx,cz,zoom};
    if(vKey){
      const [via,j]=byStart.get(vKey);
      ride.v=via.allStarts[j];ride.vName=via.name;
    }
    $('nearPlace').open=false;
    $('placeQuery').value='';$('placeResults').replaceChildren();
    document.body.classList.add('planning');
    $('builder').hidden=false;
    $('details').setAttribute('aria-label','Point d’arrivée');
    $('start').setAttribute('aria-label','Point d’arrivée dans le jeu');
    search.placeholder='Voie d’arrivée';
    $('rideFrom').textContent=r.name;
    search.value=district.value='';photosOnly.checked=false;
    options();
    selectRoad(...byStart.get(bKey||a[0]));
    if(ride.v){
      const box=bounds();
      for(const pin of [a,ride.v,chosen.starts[at]])grow(box,pin[1],pin[2]);
      fit(box);
    }else fit(city);
  }
  function endRide(){
    ++request;
    ride=null;
    document.body.classList.remove('planning');
    $('builder').hidden=true;
    $('details').setAttribute('aria-label','Départ choisi');
    $('start').setAttribute('aria-label','Départ et cap dans le jeu');
    search.placeholder='Nom de voie';
    hint.innerHTML=standardHint;
  }
  function updateRide(){
    // Discard any late route result if the player changes B or cancels.
    ++request;
    $('alternatives').replaceChildren();
    const b=chosen?.starts[at],v=ride.v,valid=b&&b!==v&&(b!==ride.a||v);
    $('viaActions').hidden=false;
    $('waypoints').classList.toggle('hasVia',!!v);
    $('viaDot').hidden=$('rideVia').hidden=!v;
    $('rideVia').textContent=v?ride.vName:'';
    $('markVia').disabled=!v&&!valid;
    $('markVia').textContent=v?'Retirer l’étape':'En faire une étape';
    $('loop').disabled=!v&&!valid;
    $('nearPlace').hidden=!!v;
    $('rideFrom').textContent=ride.r.name;
    $('rideTo').textContent=valid?b===ride.a?'Retour au départ':chosen.name:'Choisis une arrivée';
    $('confirmB').textContent='Tracer l’itinéraire';
    $('confirmB').disabled=!valid;
    $('cancelRide').textContent='Annuler';
    $('routeStatus').textContent=valid?'Vérifie le point B sur le plan avant de tracer ton trajet.':'Touche une voie sur le plan ou recherche une rue pour choisir B.';
    if(v)$('routeStatus').textContent=valid?'Le parcours passera par l’étape sans arrêt automatique.':'Choisis B sur le plan ou reviens au départ avec « Retour à A ».';
    hint.textContent=v?'A · Départ   →   V · Étape   →   B · Arrivée':'A · Départ   →   B · Arrivée. Les flèches sous le nom de la voie permettent d’ajuster B.';
  }
  function setVia(r,point,label,place){
    ride.v=point;ride.vName=label||r.name;ride.place=place;
    $('nearPlace').open=false;
    updateRide();repaint();
  }
  $('markVia').onclick=()=>{
    if(ride.v){setVia(ride.r,null);return}
    const point=chosen?.starts[at];
    if(point&&point!==ride.a)setVia(chosen,point);
  };
  $('loop').onclick=()=>{
    if(!ride.v){
      const p=chosen?.starts[at];
      if(!p||p===ride.a)return;
      setVia(chosen,p);
    }
    search.value=district.value='';photosOnly.checked=false;
    options();selectRoad(...byStart.get(ride.a[0]));
    calculateRide();
  };
  let places;
  $('placeQuery').oninput=async()=>{
    const input=$('placeQuery'),out=$('placeResults'),raw=input.value;
    const terms=words(raw).split(' ').filter(Boolean);
    out.replaceChildren();
    if(!ride||!terms.length||raw.trim().length<2)return;
    const context=ride;
    try{
      const data=await (places??=fetch('../data/places.json').then(r=>{
        if(!r.ok)throw Error('Missing places');return r.json();
      }).then(({list})=>list.map(([name,,x,z])=>({name,x,z,terms:words(name)}))));
      if(input.value!==raw||ride!==context||ride.v)return;
      const {nearPlace}=await import('../src/waypoint.js');
      if(input.value!==raw||ride!==context||ride.v)return;
      for(const row of data){
        if(!terms.every(t=>row.terms.includes(t)))continue;
        const hit=nearPlace(row,roads,ride.a);
        if(!hit)continue;
        const button=document.createElement('button');
        const label=row.name+' · '+hit.road.name+' à '+distanceLabel(hit.metres)+' du lieu à vol d’oiseau';
        button.textContent=label;
        button.onclick=()=>{
          if(ride!==context||ride.v)return;
          search.value=district.value='';photosOnly.checked=false;options();
          selectRoad(...byStart.get(hit.point[0]),'stop');
          setVia(hit.road,hit.point,label,row);
          $('loop').focus({preventScroll:true});
        };
        out.append(button);
        if(out.childElementCount===4)break;
      }
      if(!out.childElementCount)out.textContent='Aucun repère du plan à moins de 100 m pour cette recherche.';
    }catch{
      places=null;
      if(context===ride&&input.value===raw)out.textContent='Recherche indisponible. Choisis une voie sur le plan.';
    }
  };
  function offerStop(side,stop,id){
    if(!stop||!byStart.has(stop.id)||stop.id===ride.a[0]||stop.id===chosen.starts[at][0])return;
    const button=document.createElement('button');
    button.textContent='Déplacer '+side+' de '+distanceLabel(stop.distance)+' · '+stop.name;
    button.dataset.side=side;
    button.onclick=()=>{
      if(request!==id)return;
      const [r,i]=byStart.get(stop.id),point=r.allStarts[i];
      if(side==='A'){
        ride.a=point;
        $('rideFrom').textContent=r.name;
        updateRide();repaint();
      }else{
        if(!filtered.has(r)||!r.starts.includes(point)){
          search.value=district.value='';photosOnly.checked=false;
          options();
        }
        selectRoad(r,r.starts.indexOf(point));
      }
      $('cancelRide').focus({preventScroll:true});
      calculateRide();
    };
    $('alternatives').append(button);
  }
  // Name the nearest mapped side street rather than repeating the same
  // boulevard at both ends. This is proximity, not a turn instruction.
  function nearStreet(r,[x,z],fallback){
    let best=55**2,street=null;
    for(const q of roads){
      if(q===r||q.name.includes(' · ')||q.name===r.name||
        x<q.box.l-55||x>q.box.r+55||z<q.box.t-55||z>q.box.b+55)continue;
      for(const path of q.lines)for(let i=2;i<path.length;i+=2){
        const a=path[i-2],b=path[i-1],dx=path[i]-a,dz=path[i+1]-b;
        const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
        const d=(x-a-t*dx)**2+(z-b-t*dz)**2;
        if(d<best){best=d;street=q.name}
      }
    }
    return street?'À proximité · '+street.replace(/^Boulevard /,'Bd ').replace(/^Avenue /,'Av. '):fallback;
  }
  async function calculateRide(){
    const from=ride.a[0],to=chosen?.starts[at]?.[0];
    const via=ride.v?.[0];
    if(!to||from===to&&!via||to===via)return;
    const id=++request;
    history.replaceState(null,'','#traversee-'+[from,via,to].filter(Boolean).join('-'));
    $('alternatives').replaceChildren();
    $('routeStatus').textContent='Calcul de l’itinéraire…';
    $('confirmB').disabled=true;
    try{
      const {planRide,nearbyStop}=await import('../src/itinerary.js');
      if(request!==id)return;
      const result=via?await (await import('../src/waypoint.js')).planVia(from,via,to,planRide):await planRide(from,to);
      if(request!==id)return;
      const t=makeTrip(result);
      if(!t){
        if(via){
          const reasons={turn:'Demi-tour trop serré à cette étape.',overlap:'Le retour reprend trop de chaussée en sens inverse.',
            detour:'Détour trop important pour cette étape.',short:'Ces deux repères sont trop proches.',
            budget:'Cette traversée demanderait trop de décor à charger.',far:'Étape trop loin d’une voie jouable.',
            road:'Autoroutes et trémies exclues.',missing:'Ces points ne sont pas reliés dans ce sens.'};
          const reason=reasons[result?.reason]||'Parcours indisponible.';
          $('routeStatus').textContent=reason+' Recherche d’une étape voisine…';
          const {alternate}=await import('../src/waypoint.js');
          if(request!==id)return;
          const other=await alternate(from,ride.v,to,roads,planRide,()=>request===id);
          if(request!==id)return;
          if(!other){
            $('routeStatus').textContent=reason+' Choisis une autre étape ou une autre arrivée.';
            return;
          }
          const {road,point,d,trip:proposal}=other,place=ride.place;
          const distance=place?Math.hypot(point[1]-place.x,point[2]-place.z):null;
          const label=place?place.name+' · '+road.name+' à '+distanceLabel(distance)+' du lieu à vol d’oiseau':road.name;
          $('routeStatus').textContent=reason+' A et B restent inchangés. Distances à vol d’oiseau.';
          const button=document.createElement('button');
          button.dataset.side='V';
          button.textContent='Déplacer V de '+distanceLabel(d)+' · '+label+' → '+distanceLabel(proposal.metres)+' de balade';
          button.onclick=()=>{
            if(request!==id)return;
            setVia(road,point,label,place);
            $('cancelRide').focus({preventScroll:true});
            calculateRide();
          };
          $('alternatives').append(button);
          return;
        }
        $('routeStatus').textContent='Aucun trajet disponible entre ces points dans le jeu. Change B ou annule pour choisir un autre départ.';
        if(result===null&&nearbyStop){
          const [a,b]=await Promise.all([nearbyStop(from),nearbyStop(to)]).catch(()=>[]);
          if(request!==id)return;
          offerStop('A',a,id);
          offerStop('B',b,id);
          if($('alternatives').childElementCount)
            $('routeStatus').textContent='Aucun trajet disponible entre ces points. Tu peux essayer un point voisin. Distances à vol d’oiseau.';
        }
        return;
      }
      // Reconstruct the same labels on a shared link. An ordinary A/B
      // journey along a different portion keeps its own name.
      const r=ride.r;
      if(!via&&r===chosen&&r.route?.[0]===from&&r.route[1]===to&&r.route[2]===t.metres){
        const [a,b]=[byStart.get(from)[1],byStart.get(to)[1]];
        const origin=r.allStarts[a],end=r.allStarts[b];
        const heading=Math.atan2(end[1]-origin[1],origin[2]-end[2])*180/Math.PI;
        t.axis=true;
        t.fr=r.name;
        t.ar=r.ar===r.name?'':r.ar;
        const start='Point '+(a+1)+' · côté '+cap(heading+180);
        const finish='Point '+(b+1)+' · côté '+cap(heading);
        t.from=nearStreet(r,t.ends[0],start);
        t.to=nearStreet(r,t.ends[1],finish);
        if(t.from===t.to){t.from=start;t.to=finish}
        if(r.marks){
          t.marks=r.marks;
          [t.from,t.to]=r.marks.map(markLabel);
        }
        $('rideFrom').textContent=start;
        $('rideTo').textContent=finish;
      }
      showTrip(t);
      if(matchMedia('(max-width:820px)').matches)$('builder').scrollIntoView({block:'start'});
    }catch{
      if(request===id)$('routeStatus').textContent='Calcul indisponible. Réessaie ou reviens au plan.';
    }finally{
      if(request===id)$('confirmB').disabled=false;
    }
  }
  axis.onclick=()=>{
    if(ride||trip||gap>=0||!chosen?.route)return;
    const [a,b]=chosen.route,original=chosen.starts[at];
    // The suggestion may span several districts and start outside the
    // current photo filter. Restore the exact pin when leaving the preview.
    beginRide(chosen,chosen.allStarts[byStart.get(a)[1]],b);
    ride.original=original;
    ride.shortcut=true;
    $('cancelRide').focus({preventScroll:true});
    calculateRide();
  };
  $('markA').onclick=()=>{
    beginRide(chosen,chosen.starts[at]);
    document.querySelector('nav').scrollIntoView({block:'start'});
    if(matchMedia('(pointer:fine)').matches)search.focus({preventScroll:true});
    else canvas.focus({preventScroll:true});
  };
  $('confirmB').onclick=()=>{
    if(trip){
      const b=chosen.starts[at][0];
      search.value=district.value='';photosOnly.checked=false;
      options();
      selectRoad(...byStart.get(b));
      document.querySelector('nav').scrollIntoView({block:'start'});
      return;
    }
    calculateRide();
  };
  $('cancelRide').onclick=()=>{
    const old=ride;
    endRide();
    search.value=old.search;district.value=old.district;photosOnly.checked=old.photos;
    options();
    selectRoad(old.r,old.r.starts.indexOf(old.original));
    ({cx,cz,zoom}=old);repaint();
    (old.shortcut?axis:$('markA')).focus({preventScroll:true});
  };
  // Archive panoramas are cubes. The back face can be closest to
  // the direction of travel on a divided boulevard.
  function showArchive(start,name){
    const ref=$('reference'),link=$('photo'),retry=$('archiveRetry');
    const photo=start?.[4],status=$('archiveStatus');
    ref.hidden=!photo;
    link.replaceChildren();
    if(!photo)return;
    const buttons=[...$('archiveDir').querySelectorAll('button')];
    const distance=start[6],at=distance?'≈ '+distance+' m':'au départ';
    function orient(d){
      const suffix='frbl'[(d+(start[5]?2:0))%4];
      const url='https://media.carte.ma/panos/casablanca/releases/2026-07-14-a/'+encodeURIComponent(photo)+'/mobile_'+suffix+'.jpg';
      const img=new Image();
      const direction=buttons.find(b=>+b.dataset.dir===d).textContent;
      for(const b of buttons)b.setAttribute('aria-pressed',String(+b.dataset.dir===d));
      ref.classList.remove('failed');
      retry.hidden=true;
      $('original').href=link.href=url;
      status.textContent='2014 · '+at+' · '+direction;
      img.alt=direction+' près de '+name+', archive de 2014';
      img.referrerPolicy='no-referrer';
      img.decoding='async';
      img.onerror=()=>{
        // A late error on another street must not replace the new photo.
        if(link.firstChild!==img)return;
        ref.classList.add('failed');
        link.textContent='Photo indisponible. Ouvrir directement sur Carte.ma ↗';
        retry.hidden=false;
      };
      retry.onclick=()=>orient(d);
      link.replaceChildren(img);
      img.src=url;
    }
    for(const b of buttons)b.onclick=()=>orient(+b.dataset.dir);
    orient(0);
  }
  function selectRoad(r,i,view){
    ++request;
    $("districtLoop").value="";
    tip.hidden=true;
    if(trip){tripMode(null);previousFrame=null}
    chosen=r;at=i;shareId++;
    if(gap>=0){
      $('play').firstChild.nodeValue='Rouler ici ';
      hint.innerHTML=standardHint;
    }
    gap=-1;
    if(ride)updateRide();
    $('gapNav').hidden=!!ride||!r?.sections.length;
    $('gapNext').textContent=r?.sections.length===1?'Voir l’écart':'Voir les écarts';
    $('gapReturn').hidden=true;
    repaint();
    $('details').hidden=!r;$('fit').disabled=!r;
    if(!r){history.replaceState(null,'',location.pathname+location.search);return}
    const start=r.starts[i];
    $('markA').hidden=!start;
    axis.hidden=!r.route||!start||!!ride;
    if(!axis.hidden){
      axis.classList.toggle('marked',!!r.marks);
      if(r.marks){
        $('markFrom').textContent=markLabel(r.marks[0]);
        $('markTo').textContent=markLabel(r.marks[1]);
      }
      axis.firstElementChild.textContent=r.marks?'Tronçon du quartier':
        r.route[2]<500?'Aperçu de la voie':'Parcours sur cet axe';
      $('markLength').textContent=distanceLabel(r.route[2])+' →';
    }
    pick.value=r.id;
    $('category').textContent=['Axe principal','Voie secondaire','Voie tertiaire','Autre avenue'][r.kind];
    $('name').textContent=r.name;
    document.title=r.name+' · Casablanca à vélo';
    $('arabic').textContent=r.ar===r.name?'':r.ar;
    $('places').textContent=r.districts.map(n=>districts[n].name).join(' · ');
    $('message').textContent='';$('manual').hidden=true;
    $('start').replaceChildren(...r.starts.map((s,j)=>new Option(
      (ride?'Point ':'Départ ')+(j+1)+' / '+r.starts.length+' · '+cap(s[3])+(s[4]&&!photosOnly.checked?' · photo':''),j)));
    $('start').value=i;
    $('prev').disabled=$('next').disabled=r.starts.length<=1;
    $('stops').hidden=$('play').parentElement.hidden=!start;
    if(!start)$('message').textContent='Aucun départ disponible sur ce tracé. Choisis une voie voisine.';
    else $('play').href='../?place=route-'+encodeURIComponent(start[0]);
    showArchive(start,r.name);
    const compare=$('compare'),swap=$('swap');
    compare.hidden=!['9u','lz','7a','8r','86','ij','uk','gp','za','iv','sb','1fe','1n7','wl','1o9','wb','nj','17z','va','1cz','8t','17v','1lz','1c5','11q','15y','10t','1gq'].includes(start?.[0]);
    if(!compare.hidden){
      const image=compare.querySelector('img');
      $('pair').href='comparaisons.html#'+start[0];
      const display=before=>{
        image.src='reseau/'+start[0]+(before?'-avant':'')+'.jpg';
        swap.setAttribute('aria-pressed',String(before));
        swap.textContent=before?'Voir après':'Voir avant';
        compare.querySelector('span').textContent=before?'Avant · 14 h':'En jeu · 14 h';
      };
      swap.onclick=()=>display(swap.getAttribute('aria-pressed')!=='true');
      display(false);
    }
    $('reach').textContent=percentage(r.reach,r.length);
    $('coverage').textContent=percentage(r.matched,r.length);
    const hash='#'+encodeURIComponent(start?start[0]:'voie-'+r.id);
    if(location.hash!==hash)history.replaceState(null,'',hash);
    if(view==='road')fit(r.box);
    if(view==='stop')focusStop();
  }
  function options(){
    const terms=words(search.value).split(' ').filter(Boolean);
    scope=district.value===''?null:districts[+district.value];
    const filtering=!!scope||!!terms.length||photosOnly.checked;
    // Filter the actual markers and the hit test, as well as the menu.
    // The full geometry and both coverage estimates stay attached to the road.
    for(const r of roads)r.starts=photosOnly.checked?r.photoStarts:r.allStarts;
    const list=roads.filter(r=>(!photosOnly.checked||r.starts.length)&&(!scope||r.districts.includes(scope.id))&&terms.every(w=>r.terms.includes(w)));
    filtered=new Set(list);
    pick.replaceChildren(...list.map(r=>new Option(
      !ride&&r.route?r.name+' · '+distanceLabel(r.route[2]):r.name,r.id)));
    pick.disabled=!list.length;
    if(!list.length)pick.add(new Option('Aucune voie trouvée',''));
    $('matches').hidden=!filtering;
    const count=list.reduce((n,r)=>n+r.starts.length,0);
    $('count').textContent=!list.length?'Aucun résultat':num(list.length)+(list.length===1?' fiche':' fiches')+
      ' · '+num(count)+(count===1?' départ':' départs');
    return list;
  }
  function filter(){
    const previous=chosen?.starts[at];
    const list=options(),r=list.includes(chosen)?chosen:list.find(q=>q.starts.length)||list[0];
    const keep=r===chosen&&r?r.starts.indexOf(previous):-1;
    selectRoad(r,keep>=0?keep:r?defaultStart(r):0,list.length===1?'road':null);
    if(list.length!==1)fit(scope?.box||city);
  }
  function showLink(){
    if(ride)endRide();
    const hash=location.hash.slice(1);
    const t=hash.startsWith('traversee-')&&journeys.get(hash.slice(10));
    if(t){showTrip(t);return}
    const loop=circuits.find(([id])=>hash==='traversee-'+id);
    if(loop){
      if(!chosen){
        options();
        const origin=byStart.get(loop[0].split('-')[0]);
        if(origin){selectRoad(...origin);fit(city)}
        history.replaceState(null,'','#'+hash);
      }
      circuit(loop);return;
    }
    search.value=district.value='';photosOnly.checked=false;
    options();
    const triple=/^traversee-([a-z0-9]{1,3})-([a-z0-9]{1,3})-([a-z0-9]{1,3})$/.exec(hash);
    if(triple&&triple.slice(1).every(id=>byStart.has(id))&&triple[1]!==triple[2]&&triple[2]!==triple[3]){
      const [r,i]=byStart.get(triple[1]);
      beginRide(r,r.allStarts[i],triple[3],triple[2]);
      calculateRide();
      return;
    }
    const pair=/^traversee-([a-z0-9]+)-([a-z0-9]+)$/.exec(hash);
    if(pair&&byStart.has(pair[1])&&byStart.has(pair[2])&&pair[1]!==pair[2]){
      const [r,i]=byStart.get(pair[1]);
      beginRide(r,r.starts[i],pair[2]);
      calculateRide();
      return;
    }
    const [r,i]=byStart.get(hash)||[roads.find(q=>'voie-'+q.id===hash)||initials];
    selectRoad(r,i??defaultStart(r),hash?'road':null);
    if(!hash)fit(city);
  }
  function step(d){
    selectRoad(chosen,(at+d+chosen.starts.length)%chosen.starts.length,'stop');
  }
  $('gapNext').onclick=()=>{
    const sections=chosen.sections;
    gap=(gap+1)%sections.length;
    axis.hidden=true;
    const box=sections[gap].box;
    fit(box);
    const [,x,z]=chosen.starts[at];
    const distance=Math.round(Math.hypot((box.l+box.r)/2-x,(box.t+box.b)/2-z));
    hint.textContent='Centre de l’écart à environ '+num(distance)+' m à vol d’oiseau du départ '+(at+1)+'.';
    $('play').firstChild.nodeValue='Départ '+(at+1)+' · Rouler ';
    $('gapNext').textContent='Écart '+(gap+1)+' / '+sections.length+(sections.length>1?' →':'');
    $('gapReturn').hidden=false;
    tip.hidden=true;
  };
  $('gapReturn').onclick=()=>selectRoad(chosen,at,'stop');
  search.oninput=filter;district.onchange=photosOnly.onchange=filter;
  search.onkeydown=e=>{if(e.key==='Enter'&&(trip||chosen))fit((trip||chosen).box)};
  $('reset').onclick=()=>{search.value=district.value='';photosOnly.checked=false;filter()};
  pick.onchange=()=>{
    const r=roads.find(q=>q.id===pick.value);
    if(r)selectRoad(r,defaultStart(r),'road');
  };
  $('start').onchange=e=>selectRoad(chosen,+e.target.value,'stop');
  $('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
  $('copy').onclick=async()=>{
    const id=++shareId,link=$('play').href;
    try{
      await navigator.clipboard.writeText(link);
      if(shareId!==id)return;
      $('manual').hidden=true;$('message').textContent='Lien de la balade copié.';
    }catch{
      if(shareId!==id)return;
      $('message').textContent='Copie le lien de la balade ci-dessous.';
      const input=$('manual');input.value=link;input.hidden=false;input.focus();input.select();
    }
  };
  $('manual').onclick=e=>e.target.select();
  $('all').onclick=()=>fit(city);$('fit').onclick=()=>fit((trip||chosen).box);
  $('plus').onclick=()=>scaleAt(1.7);$('minus').onclick=()=>scaleAt(1/1.7);
  addEventListener('hashchange',showLink);

  // Measure distance to the road, not just its start nodes. A click
  // between two junctions chooses the nearest playable start on that road.
  function hit(px,py,tolerance){
    const [x,z]=coord(px,py);
    let best=(tolerance/zoom)**2,road;
    for(const r of hierarchy){
      if(!filtered.has(r))continue;
      const q=r.box;
      if(Math.max(0,q.l-x,x-q.r)**2+Math.max(0,q.t-z,z-q.b)**2>best)continue;
      for(const path of r.lines)for(let i=2;i<path.length;i+=2){
        const dx=path[i]-path[i-2],dz=path[i+1]-path[i-1];
        const u=x-path[i-2],v=z-path[i-1];
        const t=Math.max(0,Math.min(1,(dx*u+dz*v)/(dx*dx+dz*dz||1)));
        const d=(u-t*dx)**2+(v-t*dz)**2;
        if(d<best){best=d;road=r}
      }
    }
    return road;
  }
  const pointer=new Map(),tip=$('tip');
  const local=e=>{const b=canvas.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]};
  let origin,dragged=false;
  function gesture(){
    const [a,b]=pointer.values();
    return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))]:[a[0],a[1],1];
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    pointer.set(e.pointerId,local(e));canvas.setPointerCapture(e.pointerId);
    origin=gesture();dragged=pointer.size>1;
    tip.hidden=true;canvas.style.cursor='grabbing';
  };
  canvas.onpointermove=e=>{
    const [x,y]=local(e);
    if(!pointer.has(e.pointerId)){
      if(pointer.size||e.pointerType!=='mouse')return;
      if(trip){canvas.style.cursor='zoom-in';return}
      const r=hit(x,y,7);
      canvas.style.cursor=r?'pointer':'grab';tip.hidden=!r;
      if(r){
        tip.textContent=r.name;tip.style.left=Math.max(5,Math.min(width-tip.offsetWidth-5,x+12))+'px';
        tip.style.top=Math.max(5,y-tip.offsetHeight-10)+'px';
      }
      return;
    }
    pointer.set(e.pointerId,[x,y]);
    const [u,v,d]=gesture(),[a,b,old]=origin;
    if(!dragged&&Math.hypot(u-a,v-b)<5)return;
    dragged=true;
    const [wx,wz]=coord(a,b);
    zoom*=d/old;clamp();cx=wx-(u-width/2)/zoom;cz=wz-(v-height/2)/zoom;
    origin=[u,v,d];repaint();
  };
  canvas.onpointerleave=()=>tip.hidden=true;
  canvas.onpointercancel=canvas.onlostpointercapture=canvas.onpointerup=e=>{
    if(!pointer.delete(e.pointerId))return;
    if(pointer.size){origin=gesture();dragged=true;return}
    canvas.style.cursor='grab';
    if(e.type!=='pointerup'||dragged)return;
    const [px,py]=local(e),[x,z]=coord(px,py);
    if(trip){scaleAt(1.7,px,py);return}
    const tap=e.pointerType==='touch';
    const j=chosen?closestStart(chosen,x,z):0,s=chosen?.starts[j];
    if(s&&Math.hypot(px-X(s[1]),py-Y(s[2]))<(tap?12:7)){
      selectRoad(chosen,j,'stop');return;
    }
    const r=hit(px,py,tap?17:10);
    if(!r){scaleAt(1.5,px,py);return}
    const i=closestStart(r,x,z);
    selectRoad(r,i,zoom<minimum*1.6?'road':null);
    const anchor=r.starts[i];
    if(anchor&&(X(anchor[1])<20||X(anchor[1])>width-20||Y(anchor[2])<20||Y(anchor[2])>height-20))focusStop();
  };
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();tip.hidden=true;
    scaleAt(Math.exp(Math.max(-.58,Math.min(.58,-e.deltaY*(e.deltaMode ? .08 : .003)))),...local(e));
  },{passive:false});
  canvas.onkeydown=e=>{
    switch(e.key){
      case '+':case '=':scaleAt(1.6);break;
      case '-':scaleAt(1/1.6);break;
      case 'Home':fit(city);break;
      case 'ArrowLeft':cx-=60/zoom;break;
      case 'ArrowRight':cx+=60/zoom;break;
      case 'ArrowUp':cz-=60/zoom;break;
      case 'ArrowDown':cz+=60/zoom;break;
      default:return;
    }
    e.preventDefault();repaint();
  };
  $('journeys').hidden=false;
  // The main plan stays usable if the optional tour catalogue is absent.
  const requested=location.hash;
  resize();showLink();
  const fallback=location.hash;
  fetch('traversees.json').then(r=>r.ok?r.json():null).then(rows=>{
    addTrips(rows);
    if(location.hash===fallback&&requested.startsWith('#traversee-')){
      const t=journeys.get(requested.slice(11));
      if(t)showTrip(t);
    }
  }).catch(()=>{});
  new ResizeObserver(resize).observe(canvas);
  $('loader').hidden=true;
}
try{
  const response=await fetch('reseau.json');
  if(!response.ok)throw Error('Réseau indisponible');
  initialise(await response.json());
}catch(error){
  $('loader').textContent='Plan indisponible. Recharge la page pour réessayer.';
  console.error(error);
}
