import { PHONE } from './device.js';
import { coastWords } from './coast-ride.js';
import { clock, courses } from './run.js';
// Screens and signs. It draws what it is told and calls back; it knows nothing about the city.
import { W, F, LANGS, PLACES } from './words.js';
import { STATIONS } from './radio.js';
import { GOODS, fur } from './play.js';
import { CATS } from './talk.js';
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const el = (html, parent = $('ui')) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return parent.appendChild(t.content.firstChild); };
const ICON = p => `<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const GLYPH = { find: '<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 6 6"/>', street: '<path d="M8 3 5 23M18 3l3 20M13 4v3M13 12v3M13 20v3"/>', cross: '<path d="M13 3v20M3 13h20"/>', point: '<path d="M13 23s8-7 8-13a8 8 0 0 0-16 0c0 6 8 13 8 13z"/><circle cx="13" cy="10" r="2.4"/>', area: '<path d="M4 23V11l6-4v16M10 23V4h8v19M18 12h4v11M3 23h20"/>', place: '<path d="m13 3 3 6.4 7 .9-5.1 4.8 1.3 6.9L13 18.6l-6.2 3.4 1.3-6.9L3 10.3l7-.9z"/>', cafe: '<path d="M4 10h14v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM18 11h2a2.5 2.5 0 0 1 0 6h-2M9 3v3M13 3v3"/>', eat: '<path d="M7 3v20M4 3v5a3 3 0 0 0 6 0V3M18 23V3c-3 1-4 5-4 9h4"/>', hotel: '<path d="M3 22V6M3 17h20v5M23 17v-2a4 4 0 0 0-4-4h-8v6"/><circle cx="7" cy="12" r="1.5"/>', mosque: '<path d="M4 23V13c0-4 7-4 7-9 0 5 7 5 7 9v10zM22 23V7"/>', health: '<path d="M13 5v16M5 13h16"/>', school: '<path d="M2 10 13 5l11 5-11 5zM6 12v6c4 3 10 3 14 0v-6"/>', shop: '<path d="M5 9h16l-1 13H6zM9 9a4 4 0 0 1 8 0"/>', park: '<path d="M13 23v-9M13 14c-6 0-8-3-8-6 3-1 7 0 8 4 1-5 4-7 8-7 0 6-3 9-8 9"/>', sport: '<circle cx="13" cy="13" r="10"/><path d="M3 13h20M13 3c5 6 5 14 0 20M13 3c-5 6-5 14 0 20"/>', office: '<path d="M3 10 13 4l10 6zM6 10v9M11 10v9M15 10v9M20 10v9M3 22h20"/>', station: '<rect x="6" y="3" width="14" height="15" rx="3"/><path d="M6 11h14M9 22l2-4M17 22l-2-4"/>', tower: '<path d="M8 23V5l10-2v20M4 23h18M12 9h2M12 14h2"/>', me: '<circle cx="13" cy="13" r="6"/><path d="M13 2v4M13 20v4M2 13h4M20 13h4"/>', luck: '<rect x="4" y="4" width="18" height="18" rx="4"/><path d="M9 9h.1M17 17h.1M13 13h.1"/>', bike: '<circle cx="6" cy="17" r="4"/><circle cx="20" cy="17" r="4"/><path d="M6 17 10 8h7l3 9M10 8l4 9H6"/>', photo: '<path d="M4 9h4l2-3h6l2 3h4v11H4z"/><circle cx="13" cy="14" r="4"/>', home: '<path d="M4 12 13 4l9 8M7 10v12h12V10"/>', link: '<path d="M11 15a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-1 1M15 11a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l1-1"/>', x: '<path d="m6 6 14 14M20 6 6 20"/>', back: '<path d="M16 5 8 13l8 8"/>', tour: '<path d="M8 5v16l13-8z"/>', gear: '<path d="M4 8h9M19 8h3M4 18h3M13 18h9"/><circle cx="16" cy="8" r="3"/><circle cx="10" cy="18" r="3"/>', road: '<path d="M4 23c0-8 6-6 6-12S16 5 21 4M17 2l5 2-2 5"/>', dawn: '<path d="M3 19h20M7 19a6 6 0 0 1 12 0M13 4v4M5 9l2 2M21 9l-2 2"/>', noon: '<circle cx="13" cy="13" r="5"/><path d="M13 2v2M13 22v2M2 13h2M22 13h2M5 5l1.5 1.5M19.5 19.5 21 21M21 5l-1.5 1.5M6.5 19.5 5 21"/>', dusk: '<path d="M3 17h20M7 17a6 6 0 0 1 12 0M7 22h12M13 3v5M10.5 6 13 8.5 15.5 6"/>', night: '<path d="M21 15.5A9 9 0 1 1 11 4a7 7 0 0 0 10 11.5z"/>' };
GLYPH.motorbike='<circle cx="6" cy="17" r="4"/><circle cx="20" cy="17" r="4"/><path d="M6 17l6-7h4l-3 7H6m14 0-5-12h-3M4 10l5 1"/>';
GLYPH.skateboard='<path d="M2 12q2 3 6 3h10q4 0 6-3"/><circle cx="7" cy="19" r="1.5"/><circle cx="19" cy="19" r="1.5"/>';
GLYPH.worship = GLYPH.mosque; GLYPH.culture = GLYPH.place;
const G = k => ICON(GLYPH[k] || GLYPH.point), km = d => d < 950 ? Math.round(d / 10) * 10 + ' m' : (d / 1000).toFixed(1) + ' km', TIMES = [['dawn', 7], ['noon', 13], ['dusk', 17.7], ['night', 21.5]];
// Capture once per click. A moving rider can travel several metres while
// the browser asks for clipboard permission. Only a new request or closing
// the panel should invalidate the link the player is trying to copy.
function bindViewCopy(panel,copy,field,status,ui) {
  const hint={
    fr:'Copiez manuellement le lien de cette vue.',
    en:'Copy this view link manually.',
    ar:'انسخ رابط هذا المنظر يدويًا.'
  }[ui.set.lang];
  let request=0,timer;
  function reset(){
    request++;
    clearTimeout(timer);
    copy.textContent=ui.f.share;
    status.textContent='';
    field.hidden=true;
    field.value='';
  }
  field.onclick=()=>field.select();
  copy.onclick=async()=>{
    reset();
    const id=request, link=ui.act.viewLink(true);
    if(!link){
      status.textContent=copy.textContent={fr:'Vue indisponible ici',en:'View unavailable here',ar:'المنظر غير متاح هنا'}[ui.set.lang];
      timer=setTimeout(reset,2000);return;
    }
    const current=()=>id===request && panel.isConnected && !panel.hidden;
    try {
      await navigator.clipboard.writeText(link);
      if(!current())return;
      status.textContent=copy.textContent=ui.f.copied;
      timer=setTimeout(reset,2000);
    } catch {
      if(!current())return;
      field.value=link;
      field.hidden=false;
      status.textContent=hint;
      field.focus({preventScroll:true});
      field.select();
    }
  };
  return reset;
}

export class UI {
  constructor(set, act) { this.set = set; this.act = act; this.touch = PHONE; this.held = { turn: 0 }; document.body.classList.toggle('touch', this.touch); this.lang(set.lang); }
  get t() { return W[this.set.lang]; } get f() { return F[this.set.lang]; }
  lang(l) {
    this.set.lang = l; const t = this.t, D = document.documentElement; D.lang = l; $('ui').dir = l === 'ar' ? 'rtl' : 'ltr'; $('intro').textContent = t.intro; $('loadText').textContent = t.load; $('keys').textContent = this.touch ? t.keysT : t.keys;
    const help={
      en:['Try lighter startup','Diagnostics'],
      fr:['Démarrage allégé','Diagnostic'],
      ar:['تشغيل خفيف','التشخيص']
    }[l];
    $('lightStart').textContent=help[0];
    $('loadReport').textContent=help[1];
    $('modes').innerHTML = [['ride', t.ride, t.rideS], ['tour', t.tour, t.tourS]].map(([k, a, b]) => `<button data-mode="${k}"><b>${a}</b><span>${b}</span></button>`).join('') + `<button class="wide" id="from">${G('find')}<b>${this.f.from}</b><span>${this.f.fromS}</span></button>`; $('modes').onclick = e => { const b = e.target.closest('button'); if (b?.id === 'from') this.act.find(true); else if (b) this.act.start(b.dataset.mode); };
    $('langs')?.remove(); const box = el(`<div id="langs" role="group" aria-label="${t.lang}">${this.langs()}</div>`); box.hidden = $('title').hidden; box.onclick = e => { const b = e.target.closest('[data-l]'); if (b) { this.act.lang(b.dataset.l); $('langs').querySelector(`[data-l=${b.dataset.l}]`).focus(); } }; if ($('hud')) { $('hud').remove(); this.hud(); }
  }
  langs() { return Object.entries(LANGS).map(([k, v]) => `<button data-l="${k}" lang="${k}" aria-label="${{ en: 'English', fr: 'Français', ar: 'العربية' }[k]}" aria-pressed="${k === this.set.lang}">${v}</button>`).join(''); }
  progress(f) {
    const pct=f>=.97 && f<1 ? (100*f).toFixed(1) : Math.round(f*100);
    $('bar').style.width=pct+'%';
    $('loadPercent').textContent=pct+'%';
  }
  /** Nothing is written while the first pictures are drawn behind the title. */
  ready() { $('loading').hidden = true; $('modes').hidden = false; if (!this.touch) $('modes').firstChild.focus(); }
  fail(m, again, go = () => location.reload()) { $('loadHelp').hidden=false; const l = $('loadText'); l.textContent = m + ' '; const b = document.createElement('button'); b.className = 'link'; b.textContent = again; b.onclick = go; l.append(b); b.focus(); }
  title(on) { $('title').hidden = !on; $('langs').hidden = !on; if (on) $('hud')?.remove(); else this.hud(); }
  hud() {
    if ($('hud')) return; const t = this.t; el(`<div id="hud"><div id="coastCue" hidden></div><div id="where"><canvas id="mini" role="button" aria-label="${t.map}"></canvas><div id="speed" dir="ltr"><span>0</span><small>km/h</small><i id="breath"><b></b></i></div><div id="street" class="plaque" style="opacity:0"><b lang="ar" dir="rtl"></b><span lang="fr" dir="ltr"></span></div></div><div id="tools">${this.touch ? `<button class="tool eye" id="bEye" aria-label="${t.camera}">${ICON('<path d="M4 9h4l2-3h6l2 3h4v11H4z"/><circle cx="13" cy="14" r="4"/>')}</button>` : ''}<button class="tool with" id="bMap" aria-label="${this.f.goto}">${G('find')}<span>${this.f.goto}</span></button><button class="tool" id="bMenu">${t.menu}</button></div><div id="race" hidden><b dir="ltr"></b><span></span><small dir="ltr"></small></div><div id="job" hidden></div><div id="says"></div><div id="air"></div><div id="toast" class="plaque" role="status"></div><div id="note" role="status"></div><button id="stop" hidden></button>${this.touch ? this.pads() : ''}</div>`);
    this.hudMode();
    this.driveLabels();
    const directions = ['left','up','right','rear','down','center'];
    const glyphs = ['←','↑','→','↶','↓','⊙'];
    const buttons = directions.map((name,i) =>
      `<button data-gaze="${name}" title="${t.orbit[i]}" aria-label="${t.orbit[i]}">${glyphs[i]}</button>`).join('');
    const compass = el(`<div id="compass"><button class="tool" id="b360" aria-controls="pan" aria-expanded="false" title="${t.look}">360°</button><div id="pan" dir="ltr" hidden>${buttons}<button id="sight" aria-keyshortcuts="N" hidden><span dir="auto"></span><small></small></button><button id="openBook" aria-keyshortcuts="O" hidden></button><button id="copyView" dir="auto">${this.f.share}</button><input id="viewURL" dir="ltr" aria-label="${this.f.share}" aria-describedby="viewStatus" readonly hidden><span id="viewStatus" dir="auto" role="status" aria-live="polite" aria-atomic="true"></span></div></div>`, $('hud'));
    const toggle = $('b360'), pan = $('pan');
    const resetCopy=bindViewCopy(pan,$('copyView'),$('viewURL'),$('viewStatus'),this);
    $('sight').onclick=()=>this.act.glance();
    $('openBook').onclick=()=>this.act.menu('book');
    toggle.onclick = () => {
      resetCopy();
      pan.hidden = !pan.hidden;
      toggle.setAttribute('aria-expanded', String(!pan.hidden));
      $('hud').classList.toggle('viewing',!pan.hidden);
      this.act.inspect(!pan.hidden);
    };
    compass.querySelectorAll('[data-gaze]').forEach(button => {
      button.onclick = () => {
        this.act.lookAt(button.dataset.gaze);
        if (button.dataset.gaze === 'center') toggle.click();
        $('view').focus();
      };
    });
    $('mini').onclick = () => this.act.map(); $('bMap').onclick = () => this.act.find(true); $('bMenu').onclick = () => this.act.menu(); $('stop').onclick = () => { this.act.stop(); $('view').focus(); }; this.lastPrompt = null; if (this.touch) this.grip(); this.lastName = undefined; this.jobKey = null;
  }
  sight(label,distance,active) {
    const button=$('sight'),book=$('openBook');
    if(!button||!book)return;
    const t={fr:['Carnet','Regarder','Recentrer'],en:['Journal','Look','Recenter'],ar:['الدفتر','انظر','للأمام']}[this.set.lang];
    book.hidden=!this.act.canBook();
    if(book.textContent!==t[0]){book.textContent=t[0];book.title=t[0]+' (O)'}
    button.hidden=!label;
    if(!label)return;
    const small=(active?t[2]:t[1])+' · '+Math.round(distance)+(this.set.lang==='ar'?' م':' m');
    if(button.firstChild.textContent!==label)button.firstChild.textContent=label;
    if(button.lastChild.textContent!==small)button.lastChild.textContent=small;
    if(button.getAttribute('aria-pressed')!==String(active))button.setAttribute('aria-pressed',String(active));
    const title=label+' · '+small+' (N)';
    if(button.title!==title)button.title=title;
  }
  get clear() { return !this.set.game && !!this.set.clearView; }
  hudMode() {
    const hud = $('hud');
    if (!hud) return;
    hud.classList.toggle('freeRide', !this.set.game);
    hud.classList.toggle('clearView', this.clear);
    if (this.clear) {
      $('says').replaceChildren();
      $('note').className='';
      this.busy=0;
    }
    if (!this.set.game) {
      clearTimeout(this.tt);
      $('toast').className='plaque';
    }
  }
  tick(kmh, name) { if (!$('hud')) return; $('hud').classList.toggle('moving', kmh > 12); $('speed').firstChild.textContent = Math.round(kmh); const k = name ? name.join('|') : ''; if (k !== this.lastName) { this.lastName = k; const s = $('street'); s.style.opacity = k ? 1 : 0; if (k) { s.children[0].textContent = name[1]; s.children[1].textContent = name[0]; s.children[0].hidden = !name[1]; s.children[1].hidden = !name[0]; } } }
  ring() {
    // A visible cue even when the speaker is muted or vibration is unavailable.
    const bell = document.querySelector('.p-bell');
    bell?.animate?.([
      { outline: '2px solid rgba(255,255,255,.95)', outlineOffset: '1px' },
      { outline: '2px solid rgba(255,255,255,0)', outlineOffset: '15px' }
    ], { duration: 410, easing: 'ease-out' });
  }
  cup(selected, score, results, choose) {
    const t = this.t, lang = this.set.lang;
    const v = this.veil(`<div class="sheet cup"><header><h2>${t.cup}</h2><button class="x">${t.close}</button></header>
      <div class="cupScore"><strong dir="ltr">${score} / 9 ★</strong><span>${score >= 6 ? '✓ ' : ''}${t.reward}</span></div>
      <div class="cupWeather">${this.set.rain ? '☂ '+t.rain : '☀ '+t.dry} · ${t.bestRun}</div>
      <div class="courses">${courses.map((c,i) => {
        const { rank, dry, wet } = results[i];
        return `<button data-course="${c.id}"><span class="raceNo">0${i+1}</span><span><b>${t.races[c.id]}</b><small>${c.gates.map(id => PLACES.find(p => p.id === id)[lang]).join(' · ')}</small></span><span dir="ltr"><em aria-label="${rank}/3">${'★'.repeat(rank)}${'☆'.repeat(3-rank)}</em><small class="recordTimes"><span class="${!this.set.rain?'chosen':''}" aria-label="${t.dry}">☀ ${dry?clock(dry):'—'}</span><span class="${this.set.rain?'chosen':''}" aria-label="${t.rain}">☂ ${wet?clock(wet):'—'}</span></small></span></button>`;
      }).join('')}</div>
      <div class="podium"></div><button class="go big" data-a="startRun">${t.startRun}</button>
      <p class="lead">${t.cupInfo}</p></div>`);
    this.act.pause();
    const pick = c => {
      choose(c);
      for (const b of v.querySelectorAll('[data-course]')) b.setAttribute('aria-pressed', b.dataset.course === c.id);
      v.querySelector('.podium').innerHTML = c.goals.map((goal,i) => `<div>${t.ranks[i]}<b dir="ltr">${clock(goal*1000)}</b></div>`).join('');
    };
    pick(selected);
    v.querySelectorAll('[data-course]').forEach((b,i) => b.onclick = () => pick(courses[i]));
    v.querySelector('.go').onclick = () => this.act.startRun();
    v.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
  }
  coastCue(cue,place,distance) {
    const box=$('coastCue');
    if(!box)return;
    const label=cue?.wrong?'↶ '+this.t.wrong:cue?cue.arrow+' '+cue.distance+' m':
      place && distance<140?place+' · '+Math.round(distance)+' m':'';
    if(label!==box.textContent)box.textContent=label;
    box.hidden=!label;
  }
  race(run, name, metres, cue) {
    const box = $('race');
    if (!box) return;
    if (box.hidden !== !run) { box.hidden = !run; this.driveLabels(run?'bicycle':this.set.vehicle); }
    $('hud').classList.toggle('racing', !!run);
    if (!run) return;
    const [time, goal, delta] = box.children;
    const elapsed = clock(run.time);
    if (time.textContent !== elapsed) time.textContent = elapsed;
    goal.classList.toggle('urgent', !!cue?.wrong || cue?.distance <= 12);
    const dir = cue && !cue.wrong ? 'ltr' : 'auto';
    if (goal.dir !== dir) goal.dir = dir;
    const instruction = cue?.wrong ? '↶ ' + this.t.wrong :
      cue ? cue.arrow + ' ' + cue.distance + ' m · ' + name :
      (run.stage === 2 ? '⚑ ' : '1/2 · ') + name + ' · ' + Math.round(metres || 0) + ' m';
    if (goal.textContent !== instruction) goal.textContent = instruction;
    const diff = run.split - run.best.split;
    const comparison = run.split && run.best.split ? (diff > 0 ? '+' : '−') + (Math.abs(diff) / 1000).toFixed(1) + ' s' : run.split ? '✓ ' + clock(run.split) : '';
    const podium = run.course.goals.findIndex(s => s * 1000 >= run.time);
    const remaining = podium < 0 ? '—' : '★'.repeat(3-podium) + ' ' + clock(run.course.goals[podium] * 1000 - run.time);
    const showSplit = run.split && run.time - run.split < 4200;
    const pace = run.elapsed < run.nextHit ? '+3 s' : showSplit ? comparison :
      run.best.time && !run.started ? '★ ' + clock(run.best.time) : remaining;
    if (delta.textContent !== pace) delta.textContent = pace;
    delta.classList.toggle('late', run.elapsed < run.nextHit || (showSplit && diff > 0));
  }
  job(j) { const b = $('job'); if (!b) return; if (!j) { b.hidden = true; this.jobKey = null; return; } const k = j.head + j.sub + j.link; if (k !== this.jobKey) { this.jobKey = k; b.hidden = false; b.innerHTML = `<div class="row"><div id="clock" hidden></div><div style="flex:1"><h2>${esc(j.head)}</h2><p>${esc(j.sub)}</p></div></div><button>${esc(j.link)}</button>`; b.querySelector('button').onclick = j.off; } const c = $('clock'); c.hidden = j.time === undefined; if (j.time !== undefined) { const s = Math.max(0, Math.ceil(j.time)); c.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); c.className = s < 15 ? 'hot' : ''; } }
  toast(h, p = '', ms = 4000) { const b = $('toast'); if (!b) return; b.innerHTML = `<h2>${esc(h)}</h2>${p ? `<p>${esc(p)}</p>` : ''}`; b.className = 'plaque on' + (p ? '' : ' small'); clearTimeout(this.tt); this.tt = setTimeout(() => b.classList.remove('on'), ms); }
  /** The name of a place, large for a moment; then it moves to the corner with its story, out of the way of the street. */
  place(name, text) { const b = $('toast'); if (!b) return; b.innerHTML = `<h2>${esc(name)}</h2>`; b.className = 'plaque on big'; clearTimeout(this.tt); this.busy = performance.now() + 14000; this.tt = setTimeout(() => { b.classList.remove('on'); this.note(name, text, 11000); }, 2300); }
  note(head, text, ms = 9000) { const b = $('note'); if (!b) return; b.innerHTML = `<b>${esc(head)}</b><p>${esc(text)}</p>`; b.className = 'on'; this.busy = performance.now() + ms; clearTimeout(this.tn); this.tn = setTimeout(() => { b.className = ''; }, ms); }
  get quiet() { return performance.now() > (this.busy || 0); }
  /** What the E key would do here. */
  prompt(s) { const b = $('stop'); if (!b || s === this.lastPrompt) return; this.lastPrompt = s; b.hidden = !s; if (s) b.innerHTML = `${this.touch ? '' : '<kbd>E</kbd>'}<span>${esc(s)}</span>`; }
  /** Someone touched the glass of a machine that also has a mouse: from now on there are buttons. */
  fingers() { if (this.touch) return; this.touch = true; document.body.classList.add('touch'); $('hud')?.remove(); this.hud(); }
  driveLabels(ride=this.set.vehicle) {
    const drive=$('drive');
    if(!drive)return;
    const t=this.t, i=['motorbike','skateboard','carrossa'].indexOf(ride);
    const label=i<0?t.pads[2]:t.drive[i];
    const go=drive.querySelector('.p-go'), signal=drive.querySelector('.p-bell');
    go.setAttribute('aria-label',label);
    go.querySelector('small').textContent=label;
    drive.querySelector('.p-fast').setAttribute('aria-label',i<0?t.pads[4]:t.drive[i===2?5:4]);
    signal.setAttribute('aria-label',i===0?t.drive[3]:t.bell);
    signal.innerHTML=ICON(i===0?'<path d="M4 10h5l8-5v16l-8-5H4zM21 10q3 3 0 6"/>':
      '<path d="M6 19c2-2 1-9 3-11s6-2 8 0 1 9 3 11zM11 22h4"/>');
  }
  pads() { const b = (k, svg, w) => `<button data-p="${k}" class="p-${k}" aria-label="${w}">${ICON(svg)}${k === 'go' || k === 'brake' ? `<small>${w}</small>` : ''}</button>`, w = this.t.pads; return `<div id="steer" dir="ltr">${b('left', '<path d="M17 4 7 13l10 9"/>', w[0])}${b('right', '<path d="m9 4 10 9-10 9"/>', w[1])}</div><div id="drive" dir="ltr">${b('bell', '<path d="M6 19c2-2 1-9 3-11s6-2 8 0 1 9 3 11zM11 22h4"/>', this.t.bell)}${b('fast', '<path d="m5 14 8-8 8 8M5 21l8-8 8 8"/>', w[4])}${b('brake', '<path d="M8 6v14M18 6v14"/>', w[3])}${b('go', '<path d="M13 21V6M6 12l7-7 7 7"/>', w[2])}</div>`; }
  /** Thumbs may slide from one button to the next without letting go; the farther out on an arrow, the sharper the turn. */
  grip() {
    const H = this.held = { turn: 0 }, on = new Map(), tell = () => { const l = [...on.values()]; for (const k of ['go', 'fast']) H[k] = l.some(q => q.k === k);
      H.brake = l.reduce((max, q) => Math.max(max, q.brake || 0), 0);
      $('drive').style.setProperty('--pressure', H.brake);
       const thumb = l.find(q => q.steer); H.steering = !!thumb; H.turn = thumb?.turn || 0; for (const b of $('hud').querySelectorAll('[data-p]')) b.classList.toggle('on', l.some(q => q.k === b.dataset.p)); };
    this.release = () => { if (on.size) { on.clear(); tell(); } };
    for (const id of ['steer', 'drive']) {
      const box = $(id), find = e => { let best = null, D = 1e9; for (const b of box.children) { const r = b.getBoundingClientRect(), d = Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2) - r.width / 2; if (d < D) { D = d; best = b; } } const q = { k: D < 46 || id === 'steer' ? best.dataset.p : '', turn: 0 }; if (id === 'steer') { const left = box.firstElementChild.getBoundingClientRect(), right = box.lastElementChild.getBoundingClientRect();
          const center = (left.right + right.left) / 2, delta = e.clientX - center;
          const amount = Math.max(0, Math.min(1, (Math.abs(delta) - 6) / (left.width * .78)));
          q.steer = true;
          q.turn = Math.sign(delta) * amount * (.58 + .42 * amount);
          q.k = amount ? delta < 0 ? 'left' : 'right' : ''; }
          if (q.k === 'brake') {
            const r = best.getBoundingClientRect();
            q.brake = Math.max(.22, Math.min(1, .22 + 1.65 * (e.clientY - r.top) / r.height));
          }
          return q; };
      box.addEventListener('pointerdown', e => { e.preventDefault(); box.setPointerCapture(e.pointerId); const q = find(e); on.set(e.pointerId, q); if (q.k === 'bell') this.act.bell(); else if (q.k) this.act.feedback.pulse('touch'); tell(); }); box.addEventListener('pointermove', e => { if (!on.has(e.pointerId)) return; const was = on.get(e.pointerId).k, q = find(e); on.set(e.pointerId, q); if (q.k === 'bell' && was !== 'bell') this.act.bell(); else if (q.k && was !== q.k) this.act.feedback.pulse('touch'); tell(); });
      for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) box.addEventListener(t, e => { if (on.delete(e.pointerId)) tell(); }); box.addEventListener('contextmenu', e => e.preventDefault()); box.addEventListener('keydown', e => { const k = e.target.dataset?.p; if (k === 'bell' && e.key === 'Enter') this.act.bell(); });
    }
    $('bEye').onclick = () => this.act.set('cam', this.set.cam === 'first' ? 'third' : 'first');
  }
  /** What is left of the rider's breath; shown only while it is not full. */
  breath(k, tired) { const b = $('breath'); if (!b) return; const q = Math.round(k * 50); if (q === this.lastBreath && b.isConnected) return; this.lastBreath = q; b.style.opacity = k > .995 ? 0 : 1; b.firstChild.style.width = q * 2 + '%'; b.className = tired ? 'hot' : ''; }
  // Keep the street unobstructed. Only the most recent line is captioned.
  bubbles(lines) {
    const box = $('says');
    if (!box) return;
    const line = this.set.subtitles && !this.clear && lines.at(-1);
    if (!line) {
      if (box.firstChild) box.replaceChildren();
      return;
    }
    if (box.firstChild?.dataset.id !== String(line.id)) {
      box.replaceChildren();
      el(`<div class="subtitle" data-id="${line.id}" dir="auto">${esc(line.b || line.a)}</div>`, box);
    }
    box.firstChild.style.opacity = Math.min(1, line.t * 4);
  }
  /** The station's name slides in when the radio changes. */
  onair(i) { const b = $('air'); if (!b) return; b.innerHTML = i ? `<i></i><b lang="ar">${STATIONS[i].ar}</b><span lang="fr" dir="ltr">${STATIONS[i].fr}</span>` : `<span>${this.t.radio}: ${this.t.silent}</span>`; b.className = 'on'; clearTimeout(this.ta); this.ta = setTimeout(() => { b.className = ''; }, 3200); }
  /** The end of the tour, or of the ten places. */
  card(c) { const t = this.t, v = this.veil(`<div class="card"><div class="plaque"><p>${esc(c.over)}</p><h2>${esc(c.head)}</h2></div>${c.text ? `<p class="lead">${esc(c.text)}</p>` : ''}<dl>${c.lines.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd dir="ltr">${esc(b)}</dd></div>`).join('')}</dl><div class="row"><button class="go" data-a="${c.on}">${c.go}</button>${c.alt ? `<button class="alt" data-a="${c.onAlt}">${c.alt}</button>` : ''}${c.on === 'close' ? '' : `<button class="alt" data-a="close">${t.rideOn}</button>`}</div></div>`); v.classList.add('mid'); this.act.pause(); v.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) this.act[b.dataset.a](); }); v.querySelector('.go').focus(); }
  /** What the bike wears, and where the rest is to be found. */
  garage(save, has, wear) {
    const t = this.t, L = this.set.lang, v = this.veil(`<div class="sheet"><header><h2>${t.garage}</h2><button class="x">${t.close}</button></header><div id="wares"></div></div>`), box = $('wares'), from = by => by === 'cup' ? t.cup + ' · 6 ★' : by === 'cats' ? `${t.cat} ${save.cats.length}/30` : PLACES.find(p => p.id === by)[L];
    const draw = f => { box.innerHTML = Object.entries(GOODS).map(([k, l]) => `<h3>${t.kinds[k]}</h3><div class="wares">${l.map(([id, by, c]) => { const ok = has(by), on = save.wear[k] === id; return `<button data-k="${k}" data-id="${id}" aria-pressed="${on}" ${ok ? '' : 'disabled'}>${c ? `<i style="background:${c}"></i>` : ''}<b>${t.goods[id]}</b><span>${on ? t.worn : ok ? t.use : `${t.lock} ${from(by)}`}</span></button>`; }).join('')}</div>`).join('') + `<h3>${t.album} <small dir="ltr">${save.cats.length}/30</small></h3><ul class="cats">${CATS.map((n, i) => save.cats.includes(i) ? `<li><i style="background:${fur(i)}"></i>${n[L === 'ar' ? 1 : 0]}</li>` : `<li class="no" title="${t.unknown}"><i></i>· · ·</li>`).join('')}</ul>`; if (f) box.querySelector(`[data-id=${f}]`).focus(); }; draw();
    box.onclick = e => { const b = e.target.closest('button'); if (b && wear(b.dataset.k, b.dataset.id)) draw(b.dataset.id); }; v.querySelector('.x').focus();
  }
  close() { const v = $('veil'); if (!v) return false; this.openMap?.close(); this.openMap=null; v.remove(); this.last?.isConnected ? this.last.focus() : $('view').focus(); return true; }
  veil(html, id = '') { this.act.release(); this.close(); this.last = document.activeElement; const v = el(`<div class="veil" id="veil" role="dialog" aria-modal="true">${html}</div>`); if (id) v.firstElementChild.id = id; v.onkeydown = e => { if (e.key !== 'Tab') return; const f = [...v.querySelectorAll('button,input,summary')].filter(q => q.offsetParent), a = f[0], z = f.at(-1); if (e.shiftKey && document.activeElement === a) { z.focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === z) { a.focus(); e.preventDefault(); } }; v.onclick = e => { if (e.target === v || e.target.closest('.x')) this.act.close(); }; v.addEventListener('click', e => { if (e.target.closest('button')) this.act.click(); }); return v; }
  menu(hour, st) {
    const coast=coastWords[this.set.lang];
    const t = this.t, f = this.f, s = this.set, seg = (k, o) => `<div class="seg" data-k="${k}">${o.map(([v, n]) => `<button data-v="${v}" aria-pressed="${String(s[k]) === String(v)}">${n}</button>`).join('')}</div>`, sw = (k, n) => `<label class="sw"><span>${n}</span><input type="checkbox" role="switch" data-sw="${k}" ${s[k] ? 'checked' : ''}><i></i></label>`, hh = h => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor(h % 1 * 60)).padStart(2, '0')}`, tile = (a, g, n, p = '') => `<button class="tile" data-a="${a}">${G(g)}<b>${n}</b>${p ? `<small dir="ltr">${p}</small>` : ''}</button>`, more = this.more;
    const v = this.veil(`<div class="sheet menu"><header><h2>${t.paused}</h2><div class="seg small" role="group" aria-label="${t.lang}">${this.langs()}</div><button class="x round" aria-label="${t.close}">${G('x')}</button></header>
      <button class="go big" data-a="close">${t.resume}</button>
      ${st.racing?'':`<div class="rides" role="group" aria-label="${t.rides[0]}">${['bicycle','motorbike','skateboard'].map((id,i)=>`<button data-ride="${id}" aria-pressed="${s.vehicle===id}">${G(i?id:'bike')}<b>${t.rides[i+1]}</b></button>`).join('')}</div>`}
      ${s.game ? `<div class="row"><button class="ask" data-a="${st.racing ? 'startRun' : 'brief'}">${G('tour')}<b>${st.racing ? t.retryRun : t.cup}</b></button>${st.racing ? `<button class="alt" data-a="quitRun">${t.quitRun}</button>` : ''}</div>` : ''}
      <a class="ask network" href="facades/reseau.html${location.search.match(/[?&]place=(?:route-([a-z0-9]+)|(traversee-[a-z0-9-]+))(?:&|$)/)?.slice(1).find(Boolean)?.replace(/^/,'#')||''}">${G('road')}<b>${{fr:'Grands axes de Casablanca',en:'Main roads of Casablanca',ar:'المحاور الرئيسية للدار البيضاء'}[s.lang]}</b></a>
      <button class="ask" data-a="search">${G('find')}<span><b>${f.goto}</b>${f.ask}</span></button>
      ${st.racing?'':st.coastal ?
        `<div class="row"><button class="ask" data-a="coastFollow">${G('road')}<b>${coast[st.auto?3:2]}</b></button><button class="alt" data-a="coastEnd">${coast[4]}</button></div>` :
        `<button class="ask coast" data-a="coastRide">${G('road')}<span><b>${coast[0]}</b>${coast[1]}</span></button>`}
      <div class="tiles">${tile('map', 'point', t.map, s.game ? `${st.reached}/${PLACES.length} ★` : '')}${tile('garage', 'bike', t.garage, s.game ? `${st.cats}/30` : '')}${tile('photo', 'photo', t.photo)}${tile('tour', 'tour', t.tour)}${tile('street', 'road', f.stuck, st.racing ? '+3 s' : '')}${tile('home', 'home', t.home)}</div>
      <section><h3>${f.time}<output dir="ltr">${hh(hour)}</output></h3><div class="four">${TIMES.map(([g, h], i) => `<button data-h="${h}" aria-pressed="${Math.abs(h - hour) < .6}">${G(g)}<span>${f.when[i]}</span></button>`).join('')}</div><input id="hour" type="range" min="0" max="23.75" step=".25" value="${hour}" aria-label="${t.hour}">${sw('flow', t.flow)}${st.racing ? '<p>🔒 ' + (s.rain ? t.rain : t.dry) + '</p>' : sw('rain', t.rain)}</section>
      <section><h3>${f.soundS}</h3>${sw('sound', t.sound)}${sw('subtitles', t.subtitles)}${this.act.feedback.available ? `<h3>${t.vibration[0]}</h3>${seg('haptics', ['off','light','full'].map((k,i) => [k,t.vibration[i+1]]))}` : ''}${seg('radio', STATIONS.map((q, i) => [i, q ? (s.lang === 'ar' ? q.ar : q.fr) : t.silent]))}</section>
      <details ${more ? 'open' : ''}><summary>${G('gear')}<b>${f.settings}</b></summary>${sw('game', t.game)}${st.racing?'':`<button class="cart-mode" data-ride="carrossa" aria-pressed="${s.vehicle==='carrossa'}">${t.rides[4]}</button>`}${s.game?'':sw('clearView',t.clearView)}<div class="set"><span>${t.camera}</span>${seg('cam', [['third', t.third], ['first', t.first]])}</div><div class="set"><span>${t.quality}</span>${seg('quality', [['auto', t.auto], ['low', t.low], ['high', t.high]])}</div>${this.touch ? sw('look', t.look) : ''}<div class="set"><span>${t.controls}</span><p>${this.touch ? t.keysT : t.keys + '. ' + t.cam}</p></div>${st.metrics?.frames ? `<div class="set"><span>${t.performance}</span><p dir="ltr">${st.metrics.fps.toFixed(1)} fps · P95 ${st.metrics.p95} ms · P99 ${st.metrics.p99} ms</p></div>
        ${Object.values(st.scenes).map((q,i) => q.frames ?
          `<div class="set"><span>${t.motionStats[i]}</span><p dir="ltr">${q.seconds.toFixed(1)} s · ${q.fps} fps · P95 ${q.p95} ms</p></div>` : '').join('')}
        ` : ''}<button data-a="exportPerf" class="alt">${t.motionStats[3]}</button><p class="fine">${t.credits}</p></details></div>`);
    const hr = v.querySelector('#hour'), tell = h => { v.querySelector('output').textContent = hh(h); hr.value = h; for (const b of v.querySelectorAll('[data-h]')) b.setAttribute('aria-pressed', Math.abs(b.dataset.h - h) < .6); this.act.hour(h); }; hr.oninput = () => tell(+hr.value); for (const c of v.querySelectorAll('[data-sw]')) c.onchange = () => this.act.set(c.dataset.sw, c.checked); v.querySelector('details').ontoggle = e => { this.more = e.target.open; };
    v.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.ride) {
        this.act.set('vehicle',b.dataset.ride);
        v.querySelectorAll('[data-ride]').forEach(q=>q.setAttribute('aria-pressed',String(q===b)));
        this.act.close();
      } else if (b.dataset.a === 'search') this.act.find(true); else if (b.dataset.a) this.act[b.dataset.a](); else if (b.dataset.h) tell(+b.dataset.h); else if (b.dataset.l) { this.act.lang(b.dataset.l); this.act.menu(); } else if (b.dataset.v) { const k = b.parentNode.dataset.k, w = b.dataset.v; this.act.set(k, k === 'radio' ? +w : w); for (const q of b.parentNode.children) q.setAttribute('aria-pressed', q === b); } }); v.querySelector('.go').focus({ preventScroll: true });
  }
  /** Going anywhere: a box to type in, the map to tap, and a card for the place chosen. type: open the keyboard at once. */
  find(maps, finder, here, st, type) {
    const t = this.t, f = this.f, L = this.set.lang, v = this.veil(`<div><div class="sheet"><header><div class="box">${G('find')}<input id="q" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${f.ask}" aria-label="${f.goto}"><button class="wipe" aria-label="${f.clear}" hidden>${G('x')}</button></div><button class="x">${t.close}</button></header><div id="found" aria-live="polite"></div></div><div class="mapw"><canvas id="big"></canvas><div class="zoom"><button aria-label="+">+</button><button aria-label="−">−</button></div><span class="attr" dir="ltr">© OpenStreetMap contributors, Overture Maps</span></div></div>`, 'mapbox'), box = $('found'), q = $('q'), wipe = v.querySelector('.wipe'), whole = v.firstElementChild;
    // Cache three previews and two connecting legs per theme for this map opening. The bike
    // stays put while the map is open. Search never routes the whole index.
    const trips=new Map();
    const [chain,stopChain]={
      fr:['Relier les 3 adresses','Arrêter le parcours'],
      en:['Ride all 3 stops','End route'],
      ar:['زر العناوين الثلاثة','إنهاء المسار']
    }[L];
    let suggestions=[];
    const [road,air,next,city,done,free,coffee,hotels,empty]={
      fr:['Trajet à vélo','À vol d’oiseau','À découvrir à vélo','Repères de Casablanca','Toutes les façades explorées','Libre','Cafés','Hôtels','Toutes les adresses de ce thème ont été visitées.'],
      en:['Cycling route','Straight line','Discover by bike','Casablanca highlights','All façades explored','Any','Cafés','Hotels','You’ve visited every address in this category.'],
      ar:['مسار الدراجة','مسافة مباشرة','اكتشف بالدراجة','معالم الدار البيضاء','اكتشفت كل الواجهات','الكل','مقاهٍ','فنادق','زرت كل العناوين في هذه الفئة.']
    }[L];
    const far=o=>{
      const distance=trips.get(o.slug),routed=Number.isFinite(distance);
      const label=routed?road:air;
      const text=km(routed?distance:Math.hypot(o.x-here.x,o.z-here.z));
      return `<bdi title="${label}" aria-label="${label} ${text}">${routed?G('bike').replace('<svg ','<svg style="width:17px;height:17px;vertical-align:middle;margin-inline-end:4px" '):'≈ '}${text}</bdi>`;
    };
    let l = [], chosen = null, kind = ''; const kindName = o => o.kind === 'cross' ? f.corner : o.kind === 'point' ? f.point : f.kinds[o.kind] || '', name = o => o[L] || o.fr || f.point;
    const row = (o, i) => `<li><button class="p ${o.off ? 'off' : ''}" data-i="${i}" ${o.id ? `data-id="${o.id}"` : ''}><i class="dot ${o.id && st.reached.has(o.id) ? 'y' : ''}">${G(o.kind)}</i><span><b dir="auto">${esc(name(o))}</b><small>${o.off ? f.off : kindName(o)}</small></span><em dir="ltr">${far(o)}</em></button></li>`;
    const show = (parts, foot = '') => { l = parts.flatMap(p => p[1]); let i = 0; box.innerHTML = this.chips(kind) + parts.filter(p => p[1].length).map(([h, m]) => `${h ? `<h3>${h}</h3>` : ''}<ul>${m.map(o => row(o, i++)).join('')}</ul>`).join('') + (foot ? `<p class="fine">${foot}</p>` : ''); box.scrollTop = box.parentNode.scrollTop = 0; };
    const start = () => {
      kind = '';
      const {picks,other,chain:canChain}=st.discovery.nearby(finder.all,here);
      if(st.preview)for(const p of picks){
        if(!trips.has(p.slug))trips.set(p.slug,st.preview(p.arrival));
      }
      suggestions=picks;
      const count=st.discovery.seen.size,total=st.discovery.shops.size;
      show([
        ['',picks],
        [f.recent,st.recent.map(o=>({...o,off:!finder.inside(o.x,o.z)}))],
        [city,other],
        [this.set.game ? `${t.places} <small dir="ltr">${st.reached.size}/${PLACES.length}</small>` : t.places, finder.of('place', here)]
      ],f.hint);
      const title=count===total?done:next;
      const upcoming=st.target?.sequence?[st.target,...st.target.sequence]
        .map(p=>'<bdi>'+esc(name(p))+'</bdi>').join(' · '):'';
      const filters=[['',free],['icons',{fr:'Incontournables',ar:'معالم بارزة',en:'Icons'}[L]],['cafe',coffee],['hotel',hotels]].map(([key,label])=>
        `<button data-theme="${key}" aria-pressed="${key===st.discovery.theme}">${label}</button>`).join('');
      box.querySelector('.chips').insertAdjacentHTML('afterend',
        `<h3>${title} <small dir="ltr">${count}/${total}</small></h3>`+
        (count===total?'':`<div class="chips" role="group" aria-label="${next}">${filters}</div>`)+
        (st.target?.sequence?`<p class="fine" data-upcoming>${upcoming}</p><div class="chips"><button data-end-stops>${stopChain} · ${3-st.target.sequence.length}/3</button></div>`:'')+
        (finder.data&&!picks.length&&count!==total?`<p class="fine">${empty}</p>`:''));

      if(st.preview&&!st.target?.sequence&&canChain&&picks.every(p=>Number.isFinite(trips.get(p.slug)))){
        let length=trips.get(picks[0].slug);
        for(let i=1;i<3;i++){
          const key=picks[i-1].slug+'>'+picks[i].slug;
          if(!trips.has(key))trips.set(key,st.preview(picks[i].arrival,picks[i-1].arrival));
          length+=trips.get(key);
        }
        if(Number.isFinite(length))box.querySelector('ul').insertAdjacentHTML('afterend',
          `<div class="chips"><button data-three-stops>${G('bike')}${chain} · <bdi dir="ltr">≈ ${km(length)}</bdi></button></div>`);
      }
    };
    const list = () => { const s = q.value.trim(); wipe.hidden = !s; whole.classList.toggle('typing', !!s || document.activeElement === q && this.touch); if (!s) return kind ? of(kind) : start(); kind = ''; const r = finder.search(s, here); if (!r.length) show([], finder.point(s)?.short ? f.short : f.none); else show([['', r]], /^\s*(n[°o]\s*)?\d+\s*(bis|ter)?[\s,]+[^\d\s,.]/i.test(s) && r[0].kind === 'street' ? f.no : ''); }, of = k => { kind = k; show([[f.many[k], finder.of(k, here)]]); };
    const pick = (o, fly = true) => {
      chosen = o; whole.classList.remove('typing'); q.blur(); maps.mark(o, fly); const p = o.id && PLACES.find(p => p.id === o.id), a = finder.area(o.x, o.z), twin = o.kind !== 'place' && L !== 'ar' && o.ar !== o.fr ? o.ar : '';
      box.innerHTML = `<div class="pick"><button class="link" data-back>${G('back')}${f.back}</button><div class="head"><i class="dot ${p && st.reached.has(o.id) ? 'y' : ''}">${G(o.kind)}</i><div><h2 dir="auto">${esc(name(o))}</h2>${twin ? `<p lang="ar">${esc(twin)}</p>` : ''}<p>${[kindName(o), o.kind === 'area' ? '' : a && esc(a[L]), `<span dir="ltr">${far(o)}</span>`].filter(Boolean).join(' · ')}</p></div></div>${p ? `<p>${p.t[L]}</p>` : ''}${o.off ? `<p class="fine">${f.offLong}</p>` : `<div class="two"><button class="go" data-do="here">${f.here}</button><button class="alt" data-do="ride">${G('bike')}${f.ride}</button><button class="alt" data-do="share">${G('link')}<span>${f.share}</span></button></div>`}</div>`; box.scrollTop = box.parentNode.scrollTop = 0; box.querySelector('[data-do]')?.focus({ preventScroll: true });
    };
    box.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if ('threeStops' in b.dataset){
        this.act.place(suggestions[0],true,suggestions.slice(1));
        return;
      }
      if ('endStops' in b.dataset){this.act.endStops();return}
      if ('theme' in b.dataset) {
        st.discovery.theme=b.dataset.theme;
        q.blur(); start();
        box.querySelector('[data-theme][aria-pressed=true]')?.focus({preventScroll:true});
        return;
      }
      if (b.dataset.i) pick(l[b.dataset.i]); else if ('back' in b.dataset) { chosen = null; maps.mark(null); list(); } else if (b.dataset.kind) { q.value = ''; wipe.hidden = true; q.blur(); whole.classList.remove('typing'); if (b.dataset.kind === kind) start(); else of(b.dataset.kind); }
      else if (b.dataset.do === 'share') this.act.share(chosen, ok => { if (b.isConnected) b.querySelector('span').textContent = ok ? f.copied : this.act.link(chosen); }); else if (b.dataset.do) this.act.place(chosen, b.dataset.do === 'ride');
      else if (b.dataset.luck) { const c = finder.all.filter(o => o.kind === 'street' && !o.off); pick(c[Math.random() * c.length | 0]); }
      else if (b.dataset.me) { const sorry = m => { if (box.isConnected) { start(); box.insertAdjacentHTML('afterbegin', `<p class="warn">${m}</p>`); } }; if (!navigator.geolocation) sorry(f.meFail); else navigator.geolocation.getCurrentPosition(p => { if (!box.isConnected) return; const o = finder.point(`${p.coords.latitude.toFixed(6)}, ${p.coords.longitude.toFixed(6)}`); if (!o || o.off) sorry(f.meOff); else pick(o); }, () => sorry(f.meFail), { timeout: 9000, maximumAge: 60000 }); }
    };
    q.oninput = q.onfocus = () => { if (chosen) { chosen = null; maps.mark(null); } list(); }; q.onblur = () => { if (!q.value.trim()) whole.classList.remove('typing'); }; q.onkeydown = e => { if (e.key === 'Enter' && l[0]) { e.preventDefault(); pick(l[0]); } if (e.key === 'ArrowDown') { e.preventDefault(); box.querySelector('.p')?.focus(); } }; wipe.onclick = () => { q.value = ''; q.focus(); list(); };
    const z = v.querySelectorAll('.zoom button'); z[0].onclick = () => maps.zoom(1.5); z[1].onclick = () => maps.zoom(1 / 1.5); this.openMap=maps; maps.open($('big'), here, { ...st, lang: L, areas: () => finder.data?.areas || [] }, (o, x, z) => pick(o || finder.at(x, z), false)); start(); if (type) q.focus(); else v.querySelector('.x').focus();
    finder.load().then(() => { if (box.isConnected && !chosen) { list(); maps.draw(); } });
  }
  chips(on) { const f = this.f; return `<div class="chips"><button data-me="1">${G('me')}${f.me}</button><button data-luck="1">${G('luck')}${f.luck}</button>${Object.entries(f.many).map(([k, n]) => `<button data-kind="${k}" aria-pressed="${k === on}">${G(k)}${n}</button>`).join('')}</div>`; }
  photo(url) { const t = this.t, v = this.veil(`<div><img src="${url}" alt="${t.city}"><span class="row" style="align-items:center"><p>${t.photoS}</p><button class="x">${t.close}</button></span></div>`); v.id = 'veil'; v.style.cssText = 'align-items:center;justify-content:center;padding:16px'; v.firstElementChild.style.cssText = 'background:#fff;padding:12px;border-radius:6px;max-width:1000px;display:grid;gap:8px'; v.querySelector('img').style.cssText = 'max-width:100%;max-height:74vh;display:block;margin:auto;user-select:auto;-webkit-user-select:auto'; v.querySelector('p').style.cssText = 'flex:1;font-size:14px'; v.querySelector('.x').focus(); }
}
