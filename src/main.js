import {tyreSurface} from './tyre-surface.js';
import { viewRecord } from './front-records.js';
import { rotate as turnHead, preset, updateLook, glance, followGlance, dragView, viewFragment, attachView } from './free-look.js';
import {avenueStart} from './avenues.js';
import {Discovery} from './discovery.js';
import {storefronts} from './fronts.js';
import {destination} from './address-book.js';
import { RideLog, clientInfo, faultInfo, downloadReport } from './diagnostics.js';
import { showRecovery } from './recovery.js';
import { scanTurns, turnAhead } from './road-turn.js';
import { tramScan, tramAhead } from './tram-safety.js';
import { clearApproach, pushBike } from './pass-gap.js';
import { beamBlockers } from './headlamp.js';
import { carShadow } from './silhouette.js';
import { coastRide, rejoin, coastWords } from './coast-ride.js';
import { malls } from './marjane.js';
import { southernPlace } from './south.js';
import { shopView } from './commerce.js';
import { Spray } from './spray.js';
import { RouteGuide, guideOptions } from './route-guide.js';
import { Directions, raceLine } from './directions.js';
import { showers } from './weather.js';
import { RoadDetails } from './road.js';
import { PaceRider } from './ghost.js';
import { MarketRun, clock, courses, medal, plaza } from './run.js';
import { FrameStats, CoastTiming, pressure } from './perf.js';
import { Feedback, advanceReaction } from './feedback.js';
import { clearImpact } from './impact.js';
import * as THREE from '../vendor/three.module.js';
import { skyLight } from './light.js';
import { Walks } from './walks.js';
import { City, Grid, Path } from './city.js';
import { Sky } from './sky.js';
import { buildGround } from './ground.js';
import {boulevardDetails} from './boulevards/details.js';
import {streetShadows} from './boulevards/shade.js';
import { buildBuildings } from './buildings.js';
import { exposure } from './air.js';
import { buildLandmarks } from './landmarks.js';
import { buildProps } from './props.js';
import { Life } from './life.js';
import { moods } from './mood.js';
import { changeVehicle as equip, prepareRides } from './vehicles.js';
import { Bike } from './bike.js';
import { Rider } from './rider.js';
import { loadPerson, loadCloth } from './people.js';
import { Audio } from './audio.js';
import { Maps } from './map.js';
import { Finder, streetViews, toGeo } from './find.js';
import { UI } from './ui.js';
import { PLACES, W } from './words.js';
import { streetHorizon, Scatter, release, rest, near, grab, batch, early } from './kit.js';
import { waiting, stream, later, bitmap, fill } from './surface.js';
import { rgbe } from './radiance.js';
import { Post, Probe } from './post.js';
import { buildSigns } from './signs.js';
import { Play } from './play.js';
import { Stops } from './stops.js';
import { LORE } from './talk.js';
import { STATIONS } from './radio.js';
import { PHONE, IPAD, IPHONE, LIGHT_START, RECOVERING, THRIFT, falls, fell, mark, landed, left, retry } from './device.js';

const store = { get(k, d) { try { return { ...d, ...JSON.parse(localStorage.getItem(k)) }; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private window: nothing is kept */ } } };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, guess = (navigator.language || 'en').slice(0, 2);
const set = store.get('casa.settings', { lang: W[guess] ? guess : 'en', cam: 'third', vehicle: 'bicycle', quality: 'auto', sound: true, subtitles: false, flow: true, rain: false, game: false, clearView: false, hour: 16, radio: 0, look: true, haptics: calm ? 'off' : 'full' }), save = store.get('casa.ride', { reached: [] });
const rides=['bicycle','motorbike','skateboard','carrossa'];
if(!rides.includes(set.vehicle))set.vehicle='bicycle';
if (!W[set.lang]) set.lang = 'en';
const reached = new Set(save.reached), canvas = document.getElementById('view'), audio = new Audio(); audio.on = set.sound; audio.station = set.radio;
let mode = 'title', open = false, route = null, target = null, auto = false, play = null, stops = null, G = null, hour = set.hour, present = [], onStreet = 0;
let preferredCamera=null;
const keep = () => { store.set('casa.settings', { ...set, hour, cam:preferredCamera ?? set.cam }); store.set('casa.ride', { reached: [...reached], cats: save.cats, recent: save.recent, wear: save.wear, rideWear:save.rideWear, joys: save.joys, told: save.told, ...(G && mode !== 'title' ? { x: G.bike.x, z: G.bike.z, yaw: G.bike.yaw } : { x: save.x, z: save.z, yaw: save.yaw }) }); };

const scenery = { frames:0, overruns:0, peakMs:0, peakBatches:0 };
const stats = new FrameStats(), coastTiming = new CoastTiming();
// Isolate sustained, moving frames from the title, menus and idle time.
// A moving sample only counts if both ends were in the same scene.
const sceneStats = Object.fromEntries(['day','night','rain'].map(k => [k,new FrameStats()]));
let lastScene = null;
function sampleRide(now, live) {
  stats.sample(now, live);
  const scene = live && Math.abs(G.bike.v)>1.5 ? set.rain ? 'rain' : G.sky.night.value>.5 ? 'night' : 'day' : null;
  if (scene !== lastScene && lastScene) sceneStats[lastScene].last = null;
  if (scene) sceneStats[scene].sample(now,true);
  coastTiming.sample(now,!!scene && !!target?.path && !target.crossing);
  lastScene = scene;
}
function resetTiming() {
  for (const s of [stats, ...Object.values(sceneStats)]) s.reset();
  lastScene = null;
  if(coastTiming.bands)coastTiming.reset();
  for (const k in scenery) scenery[k]=0;
}
function byScene() {
  return Object.fromEntries(Object.entries(sceneStats).map(([k,s])=>[k,s.read()]));
}
const feedback = new Feedback(set);
let run = null;
let selected = courses[0], ghost;
const recordKey = (c, wet = set.rain) => 'casa.' + c.id + (wet ? '.wet' : '');
const bestRun = (c, wet) => store.get(recordKey(c,wet), {});
function cup() {
  const results = courses.map(c => {
    const dry=bestRun(c,false).time, wet=bestRun(c,true).time;
    return { dry, wet, rank:Math.max(medal(c,dry),medal(c,wet)) };
  });
  const score = results.reduce((total,row) => total+row.rank,0);
  return { results, score };
}
let looking=false,sight=null,sightTools,loadingSight;
const canBrowse=()=>G&&mode==='ride'&&!run&&!open&&!stops?.seated&&!G.bike.impact?.fall;
function refreshSight(){
  if(!sightTools||!canBrowse())return;
  const {bike:b,city,fronts}=G;
  if(gaze.glance&&!sightTools.visible(city,b,gaze.glance.sight,fronts.active))act.lookAt('center');
  sight=gaze.glance?.sight||sightTools.nearbySight(city,b,fronts.active,gazeAt(),sight,G.relief.fronts);
  if(looking)ui.sight(sight?sightTools.labelOf(sight,set.lang):'',sight?Math.hypot(sight.x-b.x,sight.z-b.z):0,!!gaze.glance);
}
function readySight(done){
  if(sightTools)return done();
  (loadingSight??=import('./ride-sights.js')).then(api=>{sightTools=api;done()}).catch(()=>{loadingSight=null});
}
function restorable(b){
  const city=G.city;
  return (G.find||=new Finder(city)).inside(b.x,b.z)&&!city.roof(b.x,b.z)&&
    !city.inSea(b.x,b.z)&&city.clearance(b.x,b.z,2)>=.55;
}
const act = {
  canBook(){return mode==='ride'&&!run},
  inspect(show){
    looking=show;
    sight=null;
    if(!show){
      if(gaze.glance)act.lookAt('center');
      return;
    }
    ui.sight('',0,false);
    readySight(()=>{if(looking)refreshSight()});
  },
  glance(){
    if(!canBrowse())return;
    if(gaze.glance){act.lookAt('center');if(looking)refreshSight();return}
    const requested=looking?sight:null,yaw=gaze.yaw,prior=gaze.target;
    readySight(()=>{
      if(!canBrowse()||gaze.id!==null||gaze.target!==prior||Math.abs(gaze.yaw-yaw)>.1)return;
      if(requested){
        if(!looking||!sightTools.visible(G.city,G.bike,requested,G.fronts.active))return refreshSight();
      }else refreshSight();
      const p=requested||sight;
      if(!p)return;
      glance(gaze,p);
      if(looking)refreshSight();
      if(calm)snap=true;
    });
  },
  brief() {
    if (!set.game) return;
    const { score, results } = cup();
    ui.cup(selected, score, results, c => { selected = c; });
  },
  lookAt(dir) { preset(gaze, dir, calm); if (calm) snap = true; },
  startRun(id) {
    if (!set.game) return;
    if (id) selected = courses.find(c => c.id === id) || courses[0];
    act.jump(selected.gates[0]);
    changeVehicle(G.bike,'bicycle');
    play.stam = 1;
    stops.boost = 0;
    const b = G.bike;
    Object.assign(b, { tired: false, holdBrake: false, slide: 0, bump: 0, h: 0, vh: 0, brake: 0 });
    preset(gaze,'center',true);
    lost = 0;
    for (const q of [...G.life.cars, ...G.life.mopeds]) {
      if (Math.hypot(q.X - b.x, q.Z - b.z) < 32) q.off = true;
    }
    G.life.beat = 0;
    run = new MarketRun(bestRun(selected), selected);
    if (run.best.trace?.length) ghost ||= new PaceRider(G.scene, G.riderData);
    const line = aim(PLACES.find(p => p.id === selected.gates[1]));
    if (line) {
      const q = line.at(9);
      b.yaw = Math.atan2(q.x - b.x, b.z - q.z);
    }
    run.heading = b.yaw;
    slowTick = 0;
    ui.race(run, placeName(target), line?.length);
  },
  quitRun() { stopJobs(); act.close(); },
  feedback,
  release() {
    still = 1;
    sampleRide(0,false);
    down.clear();
    ui.release?.();
    gaze.id = gaze.tap = null;
    gaze.hold = 0;
    feedback.stop();
  },
  start(m) { stopJobs(); changeVehicle(G.bike,set.vehicle); audio.start(); audio.mute(!set.sound); mode = m; ui.title(false); canvas.focus(); target = null; auto = false; setRoute(null); if (m !== 'title' && save.x !== undefined && m !== 'tour' && (G.city.areas.some(([l,t,r,b])=>save.x>l&&save.x<r&&save.z>t&&save.z<b)||G.city.onOuterRoad?.(save.x,save.z))) putBike(save.x, save.z, save.yaw); else toStart(); if (shared?.trip && m==='ride') { startCrossing(shared.trip); shared=null; } if (shared?.coast && m==='ride') { startCoast(); shared=null; } if (shared) { if (m === 'ride') { const s = shared.arrival || G.find.spot(shared); if (s) { if (shared.staff) shared.staff.arrival = G.sky.time.value; putBike(s.x, s.z, s.yaw); framePlace(shared); G.discovery.visit(shared.slug); if (shared.fr) ui.toast(placeName(shared)); } } shared = null; } if (m === 'tour') { tourSeen.clear(); tourKm = G.bike.dist; nextTour(); } if (set.radio) ui.onair(set.radio); snap = true; slowTick = 0; log.sample('start'); },
  menu(section) { open = true; ui.menu(hour, { reached: reached.size, cats: save.cats.length, racing: !!run, coastal: !!target?.path, auto, metrics: stats.read(), scenes: byScene() });
    if(target?.path&&!run)guideOptions(set);
    const menu=document.querySelector('.menu');
    if(!run)prepareRides(G.bike,menu);
    if(!run&&mode==='ride')import('./ride-book.js').then(({mountBook})=>{
      if(!open||run||mode!=='ride'||!menu?.isConnected)return;
      mountBook(menu,set.lang,()=>{
        const {bike:b,city}=G,{x,z,v}=b;
        const street=city.nearestStreet(x,z,e=>e.kind<=5&&city.names[e.name]?.[0],30);
        const name=street&&city.names[street.edge.name];
        // Only offer links which can be restored by the shared-view reader.
        const valid=restorable(b);
        return {city,x,z,v,valid,yaw:gazeAt(),up:gaze.up,url:act.viewLink(),
          street:(gaze.glance&&sightTools?.labelOf(gaze.glance.sight,set.lang))||(set.lang==='ar'&&name?.[1])||name?.[0],
          path:target?.crossing?target.path:null,
          resume:!target&&G.archiveTrack&&canResume(G.archiveTrack.track,x,z)?
            ()=>{startCrossing(G.archiveTrack,true);act.close()}:null};
      },()=>{
        const vis=guide.visible,light=beacon.visible;
        guide.visible=beacon.visible=false;
        try{paintAll();return canvas}
        finally{guide.visible=vis;beacon.visible=light}
      },()=>open||run||auto||ui.clear||mode!=='ride'||!target?.crossing?null:
        {bike:G.bike,yaw:gazeAt(),up:gaze.up,lang:set.lang});
      if(section==='book'){
        const button=menu.querySelector('[aria-controls="rideBookSheet"]');
        if(button){
          button.click();button.focus({preventScroll:true});
          button.scrollIntoView({block:'start'});
        }
      }
    }).catch(error=>console.warn('Ride journal unavailable',error));
  }, map() { act.find(false); },
  find(type) { G.maps.finish(1e9); G.find ||= new Finder(G.city); open = true; ui.find(G.maps, G.find, G.bike, { route, target, reached, discovery:G.discovery, preview:mode==='title'?null:(spot,from=G.bike)=>tripTo(from,spot,null)?.length, recent: save.recent ||= [] }, type); },
  /** To a place found on the map: at once, or by the streets. */
  endStops(){
    if(!target?.sequence)return;
    target=null;auto=false;setRoute(null);act.close();
  },
  place(o, ride, sequence) {
    const s = G.find.spot(o); if (!s) return; if (o.kind !== 'place') save.recent = [{ ...(o.slug && {slug:o.slug,arrival:o.arrival,elevation:o.elevation}), kind: o.kind, x: o.x, z: o.z, fr: o.fr, en: o.en, ar: o.ar, ...(o.street !== undefined && { street: o.street }) }, ...(save.recent || []).filter(q => Math.hypot(q.x - o.x, q.z - o.z) > 20)].slice(0, 5);
    if (mode === 'title') { const at = [G.bike.x, G.bike.z]; ui.close(); open = false; act.start('ride'); if (!ride) putBike(s.x, s.z, s.yaw); else if (at[0] !== G.bike.x) snap = true; } else act.close(); stopJobs(); setRoute(null); target = null; const p = o.id ? PLACES.find(q => q.id === o.id) : { slug:o.slug, elevation:o.elevation, x: s.x, z: s.z, en: o.en || o.fr, fr: o.fr, ar: o.ar || o.fr };
    if (ride) {
      if(sequence&&!o.id)p.sequence=sequence;
      aim(p);
    } else { putBike(s.x, s.z, s.yaw); framePlace(p); G.discovery.visit(o.slug); snap = true; if (!o.id && o.fr) ui.toast(placeName(p)); } keep();
  },
  viewLink(validate=false) {
    if(validate&&!restorable(G.bike))return null;
    const b=G.bike, [lat,lon]=toGeo(b.x,b.z);
    const url=new URL(location.pathname,location.origin);
    const place=new URLSearchParams(location.search).get('place');
    if((G.city.atlas||G.city.centralTrack) && place)url.searchParams.set('place',place);
    const station=(target?.path||G.archiveTrack?.track)?.archiveStation?.();
    if(station!==undefined)url.searchParams.set('at',station);
    const view=gaze.glance?{up:gaze.up,yaw:(set.cam==='first'?gazeAt():camYaw+gaze.yaw)-b.yaw}:gaze;
    url.hash=viewFragment(lat,lon,b.yaw,view,set.cam);
    return url.href;
  },
  link(o) { if(o.slug)return `${location.origin}${location.pathname}?place=${o.slug}`; const [a, b] = toGeo(o.x, o.z); return `${location.href.split('#')[0]}#@${a.toFixed(5)},${b.toFixed(5)}`; },
  share(o, done) { const u = act.link(o); if (navigator.share && matchMedia('(pointer:coarse)').matches) navigator.share({ url: u, title: placeName(o) || T().city }).then(() => 0, e => { if (e.name !== 'AbortError') copy(); }); else copy(); function copy() { (navigator.clipboard?.writeText(u) || Promise.reject()).then(() => done(true), () => done(false)); } }, close() { ui.close(); open = false; if (mode === 'title') return; canvas.focus(); keep(); },
  exportPerf() {
    downloadReport({ ...window.ride?.perf(), quality:set.quality, touch:PHONE,
      width:canvas.width, height:canvas.height, diagnostics:log.report(),
      vibrationAPI:typeof navigator.vibrate === 'function', gamepadRumble:!!feedback.pad });
  },
  coastRide() { act.close(); startCoast(); },
  coastFollow() { act.close(); if(target?.path)auto=!auto; },
  coastEnd() { act.close(); stopJobs(); target=null; setRoute(null); },
  pause() { open = true; }, click() { audio.click(); }, garage() { open = true; ui.garage({ ...save, wear:play.gear }, by => !set.game || play.has(by), (k, id) => play.wear(k, id)); }, tour() { act.close(); act.start('tour'); },
  bell() { feedback.pulse('bell'); if (!calm) ui.ring();
    if(G.bike.vehicle==='motorbike')audio.horn(0,0);
    else if(G.bike.vehicle==='carrossa')audio.ting();
    else audio.bell();
    rung = .4; }, stop() { if (G && !G.bike.impact?.fall && !open && !run && mode !== 'title') { if (!stops.at) auto = false; stops.go(); } }, lang(l) { ui.lang(l); slowTick = 0; if (G) keep(); },
  set(k, v) {
    if(k==='cam')preferredCamera=null;
    if (k === 'rain' && run) return;
    if(k==='vehicle') {
      if(run || !rides.includes(v))return;
      if(stops.at)stops.leave();
      const b=G.bike;
      changeVehicle(b,v);
      for(let i=0;i<5;i++)b.collide();
      b.pose();
      snap=true; still=1; shadowTick=0;
      feedback.stop();
      ui.driveLabels(v);
      if(set.sound)audio.street?.travel?.(b);
    }
    set[k] = v;
    if (k === 'subtitles' && !v) {
      play.bubbles.length = 0;
      ui.bubbles([]);
    }
    if (k === 'game') {
      if (!v && run) stopJobs();
      if (v) here=null;
      present.length=0;
      party=0;
      play.tip=null;
      play.dress();
      ui.hudMode();
      if (open) act.menu();
    }
    if (k === 'clearView') ui.hudMode();
    if (k === 'haptics') { feedback.stop(); feedback.pulse('bell'); }
    if (k === 'rain') {
      G.sky.rain.value = +v; G.sky.setHour(hour, true);
      G.cam.far = v ? G.sky.scene.fog.far : 9000;
      G.cam.updateProjectionMatrix();
      G.bike.wet = G.drops.visible = v;
      if (!v) { G.spray.live=0; G.spray.mesh.visible=false; }
      G.road.material.roughness = v ? .3 : .74;
      still = 1; shadowTick = 0;
    }
    if (k === 'sound') { if(!v){play.conversations?.reset();play.encounters.reset();} audio.start(); audio.mute(!v); } if (k === 'radio') { audio.start(); audio.tuneTo(v); ui.onair(v); } if (k === 'quality') quality(); if (k === 'cam') { snap = true; still = 1; } keep(); }, hour(h) { still = 1; hour = h; G.sky.setHour(h); lights(); },
  street() {
    if (run && route) {
      // Return to a clear spot behind the current projection, never skip a gate.
      const b = G.bike, q = route.project(b.x, b.z);
      for (let behind=3; behind<=36; behind+=2) {
        const p = route.at(q.s-behind);
        if (G.city.clearance(p.x,p.z,1.4)<1 || G.life.crowded(p)) continue;
        putBike(p.x,p.z,Math.atan2(p.dx,-p.dz));
        if (run.started) {
          run.penalty += 3000;
          run.nextHit = run.elapsed+1200;
          run.track(b,true);
        }
        directions = new Directions(route);
        lost = 0;
        feedback.pulse('brake');
        break;
      }
      act.close();
      return;
    }
    if (run) stopJobs(); const s = G.city.nearestStreet(G.bike.x, G.bike.z, e => e.kind <= 4 && e.w > 3); if (s) { const p = s.edge.path.at(s.s); putBike(s.x, s.z, Math.atan2(p.dx, -p.dz)); } act.close(); },
  home() { stopJobs(); keep(); Object.assign(save, { x: G.bike.x, z: G.bike.z, yaw: G.bike.yaw }); ui.close(); open = false; mode = 'title'; setRoute(null); target = null; ui.title(true); },
  jump(id) { const p = PLACES.find(q => q.id === id); act.close(); stopJobs(); setRoute(null); target = null; putBike(p.x, p.z, Math.atan2(p.look[0] - p.x, -(p.look[1] - p.z))); framePlace(p); snap = true; },
  photo() { ui.close(); open = true; const { renderer, scene, cam } = G, vis = guide.visible; guide.visible = beacon.visible = false; const r = renderer.getPixelRatio(); renderer.setPixelRatio(Math.min(2, Math.sqrt((PHONE ? 2250000 : 5400000) / (innerWidth * innerHeight)), Math.max(r, 1920 / innerWidth))); G.post.fit(); paintAll(); const url = canvas.toDataURL('image/jpeg', .92); renderer.setPixelRatio(r); guide.visible = vis; ui.photo(url); } };
let shared = null; // a point in the address of the page: https://…/#@33.59,-7.62
const ui = new UI(set, act); let snap = true, rung = 0, guide, beacon;
const T = () => W[set.lang];

// ---- jobs: finding the way, delivering, being carried ------------------------
let directions;
function setRoute(r) { route = r; lost = 0; directions = r && (run || target?.path) ? new Directions(r) : null;
  if(G&&(!r||!target?.crossing))G.life.flock=null;
  if (directions && target?.path) {
    directions.stops=PLACES.map(place=>({place,...(r.whole||r).project(place.x,place.z)}))
      .filter(q=>q.d<34).sort((a,b)=>a.s-b.s);
  }
  ui.coastCue(null);
  if(G)guide.follow(r,!!target?.path);
}
const open2 = (x, z, X, Z) => { const l = Math.hypot(X - x, Z - z); for (let s = 0; s <= l; s += 1) if (G.city.clearance(x + (X - x) * s / l, z + (Z - z) * s / l, 1.2) < 1) return false; return l > 0; };
function canResume(track,x,z){
  const pos=track.project(x,z);
  return pos.d<=28&&track.length-pos.s>30;
}
function startCrossing(study,resume=false) {
  const {track:path,to,fr,ar}=study;
  const start=path.at(0),end=path.at(path.length);
  target={path,x:end.x,z:end.z,fr:to,en:to,ar:to,crossing:true};
  // Optional wildlife loads only after choosing a crossing. It borrows
  // the fountain's idle instance buffer, never a second flock draw.
  import('./street-flock.js').then(({streetFlock,rockDove})=>{
    if(target?.path!==path||!route)return;
    G.life.flock=streetFlock(path,G.city,(x,z,d)=>{
      if(!audio.c||!audio.on)return;
      const yaw=gazeAt();
      audio.dove((x*Math.cos(yaw)+z*Math.sin(yaw))/Math.max(2,d),d/18);
    });
    G.life.flock.shape=rockDove;
  }).catch(()=>{});
  if(!resume)putBike(start.x,start.z,Math.atan2(start.dx,-start.dz));
  setRoute(path);
  const km=(path.length/1000).toLocaleString(set.lang,{maximumFractionDigits:1});
  ui.toast(set.lang==='ar'?ar:fr,to+' · '+km+' km');
}
function startCoast() {
  const ride=coastRide(G.city);
  if(!ride) { ui.toast(T().noWay); return; }
  stopJobs();
  target=ride;
  coastTiming.reset();
  const a=ride.path.at(0);
  putBike(a.x,a.z,Math.atan2(a.dx,-a.dz));
  setRoute(ride.path);
  ui.toast(coastWords[set.lang][0],coastWords[set.lang][1]);
}
function aim(p) {
  if (here && here === p.id) here=null;
  target = p;
  const r=tripTo(G.bike,p,run);
  setRoute(r);
  if (!r) ui.toast(T().noWay);
  return r;
}
// Same route for the optional map preview and actual navigation. No changes
// to the active guide, race, tour or camera when inspecting a suggestion.
function tripTo(b,p,run) {
  let r = null;
  if (run?.course.id === 'market' && run.stage === 1 && Math.hypot(b.x - 240, b.z + 190) < 12) {
    const points = plaza(b, p, open2);
    if (points) return new Path(points);
  }
  const harbour = run?.course.id === 'harbour';
  if (Math.hypot(p.x-b.x,p.z-b.z)<220 && open2(b.x,b.z,p.x,p.z)) {
    r = new Path([b.x,b.z,p.x,p.z]);
  } else {
    // At Casa-Port the gate spans both carriageways. Choose the same outbound
    // carriageway for everyone, even when they just brush the edge of the gate.
    const split = harbour && run.stage === 2 && PLACES.find(q => q.id === 'port');
    const start = split && Math.hypot(b.x-split.x,b.z-split.z)<10 ? split : b;
    r = G.city.route(start.x,start.z,p.x,p.z,harbour);
    if (r) {
      const x=r.pts.at(-2), z=r.pts.at(-1), d=Math.hypot(p.x-x,p.z-z);
      if (d>1 && d<80 && open2(x,z,p.x,p.z)) r = new Path([...r.pts,p.x,p.z]);
      if (harbour) {
        const line = raceLine(r,G.city,p,open2);
        if (start!==b && open2(b.x,b.z,line[0],line[1])) line.unshift(b.x,b.z);
        r = new Path(line);
      }
    }
  }
  return r;
}
function finishRun() {
  const t = T(), { time, split, penalty, best } = run;
  const record = !best.time || time < best.time;
  run.track(G.bike, true);
  if (record) store.set(recordKey(selected), { time, split, trace: run.trace });
  const rank = medal(selected, time), score = cup().score;
  const lines = [[t.cup, score + ' / 9 ★'], [t.split, clock(split)], [t.penalty, '+' + penalty / 1000 + ' s'], [t.bestRun, clock(record ? time : best.time)]];
  stopJobs();
  audio.fanfare();
  ui.card({ over: t.races[selected.id], head: clock(time),
    text: [rank ? t.ranks[3-rank] : '', record ? t.record : t.finished].filter(Boolean).join(' · '),
    lines, go: t.retryRun, on: 'startRun', alt: t.cup, onAlt: 'brief' });
  feedback.pulse('reward');
}
function stopJobs() {
  if (ghost) ghost.body.visible = false;
  if (run) { changeVehicle(G.bike,set.vehicle); run = target = null; setRoute(null); ui.race(null); }
  auto = false; mode = 'ride'; ui.job(null); }
const placeName = p => p[set.lang];
/** The nearest place not seen yet; the marina, and the sun going down behind it, is kept for the end. */
function nextTour() { const b = G.bike, left = PLACES.filter(p => !tourSeen.has(p.id)); if (!left.length) { auto = false; stopJobs(); setRoute(null); target = null; const t = T();
    if (!set.game) { ui.note(t.tour,t.tourE,6000); return; }
    audio.fanfare(); ui.card({ over: t.tour, head: t.tourDone, text: t.tourE, lines: [[t.places, PLACES.length], [t.km, ((b.dist - tourKm) / 1000).toFixed(1) + ' km']], go: t.ride, on: 'close', alt: t.garage, onAlt: 'garage' }); return; } const p = left.filter(q => q.id !== 'marina' || left.length === 1).map(q => [Math.hypot(q.x - b.x, q.z - b.z), q]).sort((a, c) => a[0] - c[0])[0][1]; if (p.id === 'marina' && (hour < 17.6 || hour > 18.6)) hour = 17.7; auto = !!aim(p); if (!auto) { tourSeen.add(p.id); pauseTour = .5; } }
let tourKm = 0, party = 0;
const tourSeen = new Set();
function arrive(dt,displayTick) {
  const b = G.bike;
  for (const p of PLACES) if (Math.hypot(p.x - b.x, p.z - b.z) < (run && target === p ? 10 : 26) && here !== p.id && (!run || target !== p || run.started)) { here = p.id; tourSeen.add(p.id); if (!set.game) {
      if (target === p || mode === 'tour') ui.place(placeName(p), p.t[set.lang]);
    } else if (!reached.has(p.id)) { reached.add(p.id); keep(); if (!run) { audio.chime(); feedback.pulse('reward'); ui.place(placeName(p), p.t[set.lang]); } present.push([p.id, 7]); if (reached.size === PLACES.length) party = 14; } else if (!run && (mode === 'tour' || target === p)) ui.place(placeName(p), p.t[set.lang]); if (mode === 'ride' && target === p) { target = null; setRoute(null); auto = false; } if (mode === 'tour') { pauseTour = 10; } }
  if (set.game && !run && present[0] && (present[0][1] -= dt) <= 0) { const g = play.gift(present.shift()[0]); if (g) { audio.gift(); ui.toast(g, T().gift, 4200); } }
  if (here) { const p = PLACES.find(q => q.id === here); if (Math.hypot(p.x - b.x, p.z - b.z) > 60) here = null; }
  // A road can stop a few metres short of a pavement behind bollards.
  const atEnd=target?.sequence&&route&&Math.hypot(b.x-route.pts.at(-2),b.z-route.pts.at(-1))<4;
  if(target?.path?.passVia?.(b)&&route!==target.path)setRoute(target.path);
  if(mode==='ride'&&target&&!target.id&&Math.hypot(target.x-b.x,target.z-b.z)<(target.path?6:target.sequence?(atEnd?25:8):14)&&
      (!target.path?.mayFinish||target.path.mayFinish(b))){
    const {sequence}=target,follow=auto;
    G.discovery.visit(target.slug);
    if(!sequence&&target.fr)ui.toast(placeName(target));
    if(set.game)audio.chime();
    target=null;setRoute(null);auto=false;
    // Keep pedalling. Recompute the next leg from the actual arrival point.
    if(sequence?.length){
      const [next,...rest]=sequence;
      const {x,z}=next.arrival;
      const leg=aim({slug:next.slug,fr:next.fr,ar:next.ar,en:next.en,x,z,sequence:rest});
      auto=follow&&!!leg;
    }
  }
  if (mode === 'tour') { if (pauseTour > 0) { pauseTour -= dt; if (pauseTour <= 0) nextTour(); } ui.job({ head: target ? placeName(target) : '', sub: T().tourS, link: T().stopTour, off: () => { stopJobs(); setRoute(null); target = null; canvas.focus(); } }); }
  if (set.game && !run && party > 0 && (party -= dt) <= 0) { const t = T(); audio.fanfare(); if (mode === 'tour') ui.toast(t.cityDone, t.finale, 6000); else ui.card({ over: t.cityS, head: t.cityDone, text: t.finale, lines: [[t.cat, `${save.cats.length}/30`], [t.km, (b.dist / 1000).toFixed(1) + ' km']], go: t.rideOn, on: 'close', alt: t.garage, onAlt: 'garage' }); }
  if (mode !== 'tour') ui.job(null);
  if (run?.started && !target) {
    if (run.pass()) { finishRun(); return; }
    audio.chime();
    feedback.pulse('reward');
    aim(PLACES.find(p => p.id === run.course.gates[run.stage]));
  }
  const q = route && target && route.project(b.x, b.z);
  const cue = q && directions?.update(b, q, dt);
  // Only refresh guidance and street events on a visible HUD tick.
  if(q && target.path && displayTick) {
    const pos=route===target.path?q:target.path.project(b.x,b.z);
    if(!target.crossing)coastTiming.locate(pos.s,pos.d);
    else G.life.flock?.locate(pos.s,G.life);
    const next=directions.stops.find(p=>p.s>q.s+6);
    ui.coastCue(cue,next && placeName(next.place),next?.s-q.s);
    guide.display(directions,q,cue,set,ui.clear,-gaze.yaw);
  }
  if (run && run.displayTick !== Math.floor(run.time / 100)) {
    run.displayTick = Math.floor(run.time / 100);
    const distance = q ? route.length - q.s : Math.hypot(target.x - b.x, target.z - b.z);
    ui.race(run, placeName(target), distance, cue);
  }
  if (q) {
    lost = q.d > 32 ? lost + dt : 0;
    if (lost > 1 && target.path) {
      // A detour must come back to this leg before joining the next one.
      const current=target.path.legs?.[target.path.leg-1];
      const back=rejoin(G.city,b,current?{path:current}:target);
      if(back)setRoute(back);
      else lost=0;
    } else if (lost > 1 || run && directions?.backwards > 3 && cue?.wrong) aim(target);
  }
}
let laneAt = 0, lane = 1, laneIs = 1, lookAt = 0; const self = { w: 0, k: 1, t: 9, n: 0, next: 0 };
let here = null, pauseTour = 0, lost = 0, jam = 0, pushing = null, held = 0, heldX = 0, heldZ = 0;
function steerSelf(b, dt = .016) { // follow the line, slowing for corners
  if (!route || pauseTour > 0) return { go: b.v > .4 ? -.5 : 0, turn: 0 }; const q = route.project(b.x, b.z), p = { ...route.at(q.s + 3 + Math.max(0, b.v) * .75) }, f = route.at(q.s + 13, {});
  const crossing=target?.crossing;
  let offset=0;
  if (route.length - q.s > 14 && q.s > 6) { // on the right-hand side, inside of the parked cars
    if (--laneAt < 0) { laneAt = 12; const e = G.city.nearestStreet(p.x, p.z, e => e.kind <= 5, 30)?.edge; lane = .5; if (e) for (let o = e.kind < 5 ? Math.max(.8, e.w / 2 - .95) : e.w * .2; o > .5; o -= .4) if (G.city.clearance(p.x - p.dz * o, p.z + p.dx * o, 1) > .9) { lane = o; break; } }
    // Crossing tracks can already follow one carriageway. A second full
    // half-road offset on a wide avenue puts the rider on the pavement.
    laneIs += (lane - laneIs) * .035;
    const shift=crossing?Math.min(laneIs,2.4):laneIs;
    const X=p.x-p.dz*shift,Z=p.z+p.dx*shift;
    if(G.city.clearance(X,Z,1)>.75){p.x=X;p.z=Z;offset=shift;}
  }
  if (pushing && (pushing.route!==route || q.s-pushing.s>4.5 || q.s<pushing.s-8)) {
    pushing=null; held=jam=lookAt=0; heldX=b.x; heldZ=b.z;
  }
  if(!pushing) {
    jam=b.v<.5 ? jam+dt : Math.max(0,jam-2*dt);
    if(jam>=2.4 && jam-dt<2.4)act.bell();
    const stuck=(held+=dt)>5 && Math.hypot(b.x-heldX,b.z-heldZ)<2.5;
    if(held>5){held=0;heldX=b.x;heldZ=b.z;}
    if((jam>3.1 || stuck) && !b.impact)pushing={route,s:q.s,next:0,goal:route.at(q.s+9),crossing};
  }
  // At walking speed the car may already be stationary across
  // the route. Stop before contact and look for a real opening.
  if(!pushing && crossing && b.vehicle==='bicycle' && !b.impact && b.v>=0 && b.v<2.3 && noseBlocked(G.life,b)){
    if(b.v>.12)return {go:-.75,turn:0};
    pushing={route,s:q.s,next:0,goal:route.at(q.s+9),crossing};
  }
  if(pushing)return pushBike(pushing,G.city,G.life,b,pushing.goal,dt,q.s);
  const want = Math.atan2(p.x - b.x, -(p.z - b.z)), d = Math.atan2(Math.sin(want - b.yaw), Math.cos(want - b.yaw)), far = Math.atan2(f.x - b.x, -(f.z - b.z)) - b.yaw, bend = Math.abs(Math.atan2(Math.sin(far), Math.cos(far))), max = 7.6 - Math.min(5, bend * 5.5); if (route.length - q.s < (target?.path || target?.sequence ? 1.5 : 5)) return { go: b.v > .4 ? -.6 : 0, turn: 0 };
  // looks three seconds ahead: a little to one side, a little slower, or a stop, whichever is safe with the least fuss
  if (--lookAt < 0) {
    lookAt=crossing?2:5;
    const nearby=G.life.aheadList?.(b);
    const turns=crossing?scanTurns(G.life,b):0;
    const trains=crossing?tramScan(G.life,b):null;
    const stopped=trains?tramAhead(trains,0,0):9;
    let best=1e9;
    const reach=Math.max(5,Math.hypot(p.x-b.x,p.z-b.z));
    // If even the centre candidate is blocked, brake instead of repeating
    // the previous steering decision until a gap opens.
    if(crossing){self.next=0;self.k=0;self.t=0;}
    for (const w of [0, .9, -.9, 1.8, -1.8, 2.7, -2.7]) {
      const X = p.x - p.dz * w, Z = p.z + p.dx * w;
      if(crossing){
        if(Math.abs(offset+w)>3.3 || !clearApproach(G.city,b,X,Z))continue;
      }else if(w && G.city.clearance(X,Z,1)<.8)continue;
      const yaw=b.yaw+d+Math.atan2(w,reach);
      for(const k of [1,.55,0]){
        const v=Math.max(b.v*k,max*k);
        let t=G.life.ahead(b,yaw,v,nearby);
        if(turns)t=turnAhead(turns,yaw,v,t);
        if(trains)t=v?tramAhead(trains,yaw,v,t):Math.min(t,stopped);
        const cost=Math.abs(w)*1.3+(1-k)*5+Math.abs(w-self.w)*.8+(t<3?5+(3-t)*5:0);
        if(cost<best){best=cost;self.next=w;self.k=k;self.t=t;}
      }
    }
    // A turn takes time. Brake for an imminent contact on the current
    // heading even if the preferred future heading is already clear.
    if(crossing && b.v>1){
      // A hard stop is unsafe if it strands the rider on the tracks.
      const rail=trains && stopped>=1.2 && tramAhead(trains,b.yaw,b.v,1)<1;
      const cutting=turns && turnAhead(turns,b.yaw,b.v,1.05)<1.05 && turnAhead(turns,b.yaw,0,1.2)>=1.2;
      if(cutting || rail || G.life.ahead(b,b.yaw,b.v,nearby)<.8 || brakeCrossing(G.life,b))self.k=0;
    }
    self.w=self.next;
    if(self.k<1 && self.t>2 && ++self.n%9===0 && !(rung>0))act.bell();
  }
  const top = max * self.k, side = Math.atan2(self.w, Math.max(5, Math.hypot(p.x - b.x, p.z - b.z))); return { go: b.v < top - .2 ? .9 : b.v > top + (self.k < 1 ? .3 : 1.2) ? self.k < .3 ? -1 : -.7 : 0, turn: Math.max(-1, Math.min(1, (d + side) * 2.6)) };
}
// A driver crossing the rider's line can brake while passing through it.
// Test that short interval with normal road braking, using the envelope
// of both bodies. The ordinary controller still chooses the steering.
function brakeCrossing(life,b) {
  if(b.v<2.1 || !life.cars?.length)return false;
  const fx=Math.sin(b.yaw),fz=-Math.cos(b.yaw);
  for(let l=0;l<2;l++)for(const c of l?life.mopeds:life.cars) {
    if(l && !c.delivery)continue;
    if(c.off || c.v<2 || c.X===undefined)continue;
    const x=c.X-b.x,z=c.Z-b.z;
    if(Math.abs(x)>23 || Math.abs(z)>23 || x*fx+z*fz<1.6)continue;
    const cx=Math.sin(c.yaw),cz=-Math.cos(c.yaw);
    const dot=fx*cx+fz*cz,cross=fz*cx-fx*cz;
    if(Math.abs(dot)>.75)continue;
    const a=x*cx+z*cz,w=z*cx-x*cz;
    const half=c.half+.95*Math.abs(dot)+.35*Math.abs(cross)+.20;
    const width=(l?.38:c.half>3?1.25:.9)+.95*Math.abs(cross)+.35*Math.abs(dot)+.20;
    if(Math.abs(w)<width || a>half)continue;
    const brake=life.wet?2.8:3.8;
    for(let i=1;i<=10;i++) {
      const t=i*.1;
      if(Math.abs(w-cross*b.v*t)>width)continue;
      const duration=Math.min(t,c.v/brake);
      if(Math.abs(a-dot*b.v*t+c.v*duration-.5*brake*duration*duration)<half)return true;
    }
  }
  return false;
}
// A short sweep of the bicycle against nearly stopped vehicles.
// Check their body heading, including during a slow turn across the lane.
function noseBlocked(life,b) {
  const fx=Math.sin(b.yaw),fz=-Math.cos(b.yaw);
  const reach=.17+b.v*.18+b.v*b.v*.12;
  for(let k=0;k<2;k++)for(const c of k?life.mopeds:life.cars) {
    if(c.off || c.v>.55 || c.X===undefined)continue;
    const x=c.X-b.x,z=c.Z-b.z;
    if(Math.abs(x)>9 || Math.abs(z)>9)continue;
    const dx=Math.sin(c.yaw),dz=-Math.cos(c.yaw);
    const dot=dx*fx+dz*fz,cross=dx*fz-dz*fx;
    const a=Math.abs(dot),s=Math.abs(cross);
    const l=c.half,w=k?.38:l>3?1.25:.9;
    const f=x*fx+z*fz;
    if(f<.25 || f>l*a+w*s+.99+reach || Math.abs(z*fx-x*fz)>w*a+l*s+.41)continue;
    const fore=x*dx+z*dz,side=z*dx-x*dz;
    const length=l+.95*a+.35*s+.05,width=w+.95*s+.35*a+.05;
    const g=Math.max(Math.abs(fore)-length,Math.abs(side)-width,f-l*a-w*s-.99);
    const h=Math.max(Math.abs(fore-reach*dot)-length,Math.abs(side-reach*cross)-width,f-l*a-w*s-.99-reach);
    if(h<0 && h<g-.001)return true;
  }
  return false;
}
// Briefly frame the marquee or balcony on a deliberate map jump. A look
// gesture overrides it immediately, and moving off returns eyes to the road.
function framePlace(p) {
  if (p.lookYaw !== undefined) {
    if(p.camera) {
      preferredCamera ??= set.cam;
      set.cam=p.camera;
    }
    turnHead(gaze,p.lookYaw,p.lookUp ?? .25);
    // A street visit starts looking across the road. Moving off returns
    // the gaze to the bike, unless the player has already turned their head.
    if(new URLSearchParams(location.search).get('balade')==='1'){
      gaze.free=false;gaze.arrival=true;gaze.hold=Infinity;
    }
    return;
  }
  if (!p.elevation || set.game || calm) return;
  gaze.up = p.elevation * (set.cam === 'first' ? .81 : 1);
  gaze.hold = 1.6;
  gaze.arrival = true;
}
function resetReaction(b) {
  clearImpact(b);
  b.impact=null;
  b.supportFoot=0;
  b.hit=b.bump=b.scrape=0;
}
function changeVehicle(b,kind) {
  resetReaction(b);
  equip(b,kind);
}
function putBike(x, z, yaw = 0) {
  // Populate parked vehicles and street furniture on a jump. Their colliders already
  // exist, even if the rolling refresh is still finishing the previous street.
  for(const row of G.props.arrivalProps)row.update(x,z,true,yaw,G.half);
  if(preferredCamera){set.cam=preferredCamera;preferredCamera=null;}
  preset(gaze,'center',true);
  const b = G.bike;
  if (play) { play.encounters.reset(); play.conversations?.reset(); play.bubbles.length = 0; ui.bubbles([]); }
  rung = 0;
   if (stops?.at) stops.leave(); Object.assign(b, { x, z, yaw, v: 0, steer: 0, lean: 0, throttle:0, rpm:.81, boosting:false, kick:0, kickWeight:0, holdBrake:false, effort: 0, gear: 1, shift: 0, cadence: 0, exposure: 0, breeze: 0, dive: 0, transfer: 0, brake: 0, skid: 0, slide: 0, pedal: false }); for (let i = 0; i < 12; i++) b.collide(); resetReaction(b); b.pose(); snap = true; here = null; }
const toStart = () => putBike(-1082, -1212, Math.atan2(-104, 228));

// ---- input -----------------------------------------------------------------
const down = new Set();
addEventListener('keydown', e => {
  if(e.target?.id==='viewURL'&&e.code!=='Escape')return;
  if (broken || e.metaKey || e.ctrlKey || e.altKey) return; if (e.code === 'Escape') { if (open) act.close(); else if (mode !== 'title' && G) act.menu(); return; } if (open || mode === 'title' || !G) return; if (/^(Arrow|Space)/.test(e.code)) { if (e.code === 'Space' && e.target.closest?.('button')) return; e.preventDefault(); } down.add(e.code); down.add('k:' + e.key.toLowerCase()); if (e.repeat) return;
  if(e.code==='KeyN')return act.glance();
  if(e.code==='KeyO'&&mode==='ride'&&!run)return act.menu('book');
  if(e.key.toLowerCase()==='x')return target?.path?.journal?.shutter?.trigger();
  const k = e.key.toLowerCase(); if (e.code === 'Space') act.bell(); else if (k === 'e') act.stop(); else if (k === 'm') act.map(); else if (k === 'f' || e.key === '/') { e.preventDefault(); act.find(true); } else if (k === 'c') act.set('cam', set.cam === 'first' ? 'third' : 'first'); else if (k === 'v') act.lookAt('center'); else if (k === 'b') act.lookAt('rear'); else if (k === 'p') act.photo(); else if (k === 'g' && route && !run) auto = !auto; else if (k === 'r') act.set('radio', (set.radio + 1) % STATIONS.length);
});
addEventListener('keyup', e => { down.delete(e.code); down.delete('k:' + e.key.toLowerCase()); }); addEventListener('blur', () => { act.release(); if (!broken && run && !open) act.menu(); });
const gaze = { yaw: 0, up: 0, id: null, x: 0, y: 0, hold: 0 };
dragView(canvas, gaze, type => {
  if (mode === 'title' || open || broken) return false;
  if (type !== 'touch') return true;
  ui.fingers();
  return set.look || document.getElementById('b360')?.getAttribute('aria-expanded') === 'true';
}, () => act.lookAt('center'));
/** With thumbs on glass, a bicycle that already points down the street keeps to its line by itself. */
let rails = null, railsAt = 0;
function along() { const b = G.bike; if (b.v < 1.5) return 0; if (--railsAt < 0) { railsAt = 6; const s = G.city.nearestStreet(b.x, b.z, e => e.kind <= 5, 30); rails = s && s.d < s.edge.w / 2 + 1 ? s.edge.path.at(s.s) : null; } if (!rails) return 0; const fx = Math.sin(b.yaw), fz = -Math.cos(b.yaw), c = fx * rails.dx + fz * rails.dz, d = (fx * rails.dz - fz * rails.dx) * Math.sign(c); return Math.abs(c) < .9 ? 0 : Math.max(-.22, Math.min(.22, d * 1.1)); }
let nextUp = 0, padBell = false, padMenu = false, padStop = false;
function connectedPad() {
  const pads = navigator.getGamepads?.();
  if (pads) for (const p of pads) if (p?.connected) return p;
}
let padCenter = false, waitForNeutral = false;
function input(dt) {
  const has = (...k) => k.some(q => down.has(q)); let go = +has('ArrowUp', 'KeyW', 'k:w', 'k:z') - +has('ArrowDown', 'KeyS', 'k:s'), turn = +has('ArrowRight', 'KeyD', 'k:d') - +has('ArrowLeft', 'KeyA', 'k:a', 'k:q'), sprint = has('ShiftLeft', 'ShiftRight');
  { const h = ui.held; if (h.go || h.fast) go = 1; if (h.brake) go = -h.brake; if (h.fast) sprint = true; if (h.steering) turn = h.turn; else if (ui.touch && !turn && go > 0) turn = along(); }
  const pan = +has('KeyL') - +has('KeyJ'), tilt = +has('KeyI') - +has('KeyK');
  if (pan || tilt) turnHead(gaze, pan * dt * 2.6, tilt * dt * 1.65);
  const p = connectedPad(); feedback.pad = p?.vibrationActuator; if (p) { const a = p.axes[0] || 0, r = p.buttons[7]?.value || 0, l = p.buttons[6]?.value || 0; if (Math.abs(a) > .12) turn = a; if (r > .05) go = r; if (l > .05) go = -l; sprint ||= !!p.buttons[0]?.pressed; const gx = p.axes[2] || 0, gy = p.axes[3] || 0; const magnitude = Math.hypot(gx, gy);
    if (magnitude <= .16) waitForNeutral = false;
    if (!waitForNeutral && magnitude > .16) {
      const rate = Math.min(1, (magnitude - .16) / .84) * dt / magnitude;
      turnHead(gaze, gx * rate * 3.2, -gy * rate * 2);
    }
    const center = !!p.buttons[11]?.pressed;
    if (center && !padCenter) { act.lookAt('center'); waitForNeutral = true; }
    padCenter = center;
    const b = !!p.buttons[2]?.pressed, m = !!p.buttons[9]?.pressed; const x = !!p.buttons[3]?.pressed; if (x && !padStop) act.stop(); padStop = x; if (b && !padBell) act.bell(); if (m && !padMenu) open ? act.close() : act.menu(); padBell = b; padMenu = m; }
  return { go, turn, sprint };
}

// ---- picture -----------------------------------------------------------------
// Seven steps from phone to workstation: [detail level, sharpness]. Auto starts in the middle and moves one step at a time.
// A phone on Auto gets a sharper picture that reaches further instead of the workstation's shadows and samples: those take memory it may not have.
const STEPS = PHONE ? [[0, .75], [0, 1], [1, 1], [1, 1.25], [1, 1.5], [1, 1.75], [2, 1.75]] : [[0, .75], [0, 1], [1, 1], [1, 1.25], [2, 1.15], [2, 1.5], [3, 1.75]];
let ratio = 1, level = 2, stepAt = 5, times = [], calmFor = 0, patience = 5, tried = false, ignore = 2, loadMore = null, shadowTick = 0;
const auto0 = () => THRIFT ? 2 - THRIFT : PHONE ? 2 : 4;
function quality() { const q = set.quality; stepAt = q === 'low' ? 1 : q === 'high' ? 6 : auto0(); useStep(); }
function useStep() { [level, ratio] = STEPS[stepAt]; apply(); }
function apply() {
  if(broken)return;
  G.probe.wetRoads(G.sky.env.texture,level>0 && set.rain);
  G.drops.density(level); const { renderer, sky, post, scatters, life } = G; const px = [1024, 1024, 2048, 4096][level]; const radius = [60,85,85,120][level]; if (px !== G.px || sky.r!==radius) { G.px = px; sky.shadowSize(px,radius); renderer.shadowMap.needsUpdate = true; } post.quality(level,THRIFT); { const O = post.mOut, on = level > 0 && !calm; const compact=level===1, key = (compact?4:0) + (on ? 2 : 0) + (level ? 1 : 0); if (O.key !== key) { O.key = key; O.defines = { ...(compact?{COMPACT:''}:{}), ...(on ? { BLUR: '' } : {}), ...(level ? { SHARP: '' } : {}) }; O.needsUpdate = true; } } post.glow = level > 0; for (const [o, need] of G.casts) o.castShadow = level >= need;
  const k = level === 1 && ratio > 1.4 ? .8 : [.4, .6, 1, 1.25][level]; life.near = (PHONE ? 28 : 33) * k; life.fine = k; if (k !== Scatter.reach) { Scatter.reach = k; tidy[0] = 1e9; // Initial warm-up is off the clock. In play, keep the old meshes until
    // the regular rolling update reaches them, even on a stationary camera.
    if (!window.ride) {
      const f = G.cam.position, yaw = gazeAt();
      for (const s of scatters) s.update(f.x, f.z, true, yaw, G.half);
    } } fit(); if(window.ride)log.sample('quality'); times.length = 0; ignore = Math.max(ignore, .6);
}
/** Check median and 95th percentile over each forty-frame window. A step up that turns out too heavy is taken back and not tried again for a while;
    a step down that gains nothing means the device itself holds the pace (a battery saver, a 30 Hz screen), so the better picture returns. */
let beat = 16.7; /* the screen's own pace, measured while nothing is drawn */ const tidy = [1e9, 0]; let slow = 0, down1 = null, pace = PHONE ? 34 : 21.5;
function pixelRatio(max) {
  // A fast frame says little about Safari's remaining memory. Keep Auto
  // below the last full-screen target reallocation on high-DPI iPhones.
  if(IPHONE && set.quality==='auto')max=Math.min(max,1.5);
  const budget = (PHONE ? 1500000 : 3600000) * (set.quality === 'high' ? 1.5 : set.quality === 'low' ? .7 : 1);
  return Math.min(devicePixelRatio || 1, max, Math.sqrt(budget / (innerWidth * innerHeight)));
}
const seen = i => STEPS[i][0] * 10 + pixelRatio(STEPS[i][1]), other = d => { let i = stepAt + d; while (i >= 0 && i < STEPS.length && seen(i) === seen(stepAt)) i += d; return i >= 0 && i < STEPS.length - PHONE && (d < 0 || seen(i) > seen(stepAt)) ? i : -1; };
function adapt(ms) {
  if (set.quality !== 'auto' || document.hidden || (IPHONE && THRIFT)) return;
  // Judge upgrades from riding frames, never the light title scene or
  // a half-loaded district.
  if(PHONE && (mode==='title'||loadMore))calmFor=0;
  if (ms >= 240 && stepAt > 0) {
    if (++slow >= 3) {
      stepAt = slow = calmFor = 0;
      down1 = null;
      useStep();
    }
    return;
  }
  slow = ms > 120 ? slow + 1 : 0;
  if ((ignore -= Math.min(ms, 200) / 1000) > 0) return;
  times.push(ms);
  if (times.length < 40 && slow < 6) return;
  const { mid: m, heavy, spare } = pressure(times, pace);
  calmFor = spare ? calmFor + times.reduce((a, b) => a + b, 0) / 1000 : 0;
  times.length = slow = 0;
  if (down1) { const o = down1; down1 = null; if (beat > 26 && o.m < beat * 1.25 && m > o.m * .9 && m < o.m * 1.15 && o.m > pace) { pace = o.m * 1.2; stepAt = o.at; calmFor = 0; useStep(); return; } }
  if (heavy) { calmFor = 0; let i = other(-1); if (i < 0) return; if (tried) patience = Math.min(120, patience * 3); else down1 = { at: stepAt, m }; tried = false; stepAt = i; if (m > 42 && (i = other(-1)) >= 0) stepAt = i; if (m > 120 && (i = other(-1)) >= 0) stepAt = i; useStep(); }
  else { if (calmFor > 6 && tried) tried = false; const i = other(1); if (calmFor > patience && i >= 0 && (!PHONE || (!loadMore && mode!=='title'))) { stepAt = i; tried = true; calmFor = 0; useStep(); } }
}
let nextCheckpoint=0;
let visibility = null, trimming = false; const gd = new THREE.Vector3(), gazeAt = () => { G.cam.getWorldDirection(gd); return Math.atan2(gd.x, -gd.z); };
// Setting pixel ratio and size separately allocates an intermediate
// drawing buffer at the old orientation. Change all three in one call.
let resizeTimer=0;
function fit() {
  if(broken || !innerWidth || !innerHeight)return;
  const {renderer,cam}=G,scale=pixelRatio(ratio);
  if(renderer.getPixelRatio()!==scale || canvas.width!==Math.floor(innerWidth*scale)
      || canvas.height!==Math.floor(innerHeight*scale)){
    // Leave evidence before a costly resize, even if Safari never returns.
    if(window.ride)log.sample('resize',{requested:[Math.floor(innerWidth*scale),Math.floor(innerHeight*scale)]});
    renderer.setDrawingBufferSize(innerWidth,innerHeight,scale);
  }
  cam.aspect=innerWidth/innerHeight;
  lens(0);still=1;
}
function resized() {
  if(broken)return;
  clearTimeout(resizeTimer);
  if(!PHONE){fit();return}
  // Safari sends a series of intermediate sizes as its toolbar moves.
  resizeTimer=setTimeout(()=>{fit();ignore=Math.max(ignore,1)},140);
}
/** The lens: wide through the rider's own eyes, 35 mm over the shoulder. */
function lens(z) { const { cam } = G, tall = cam.aspect < 1, own = mode === 'title' || (set.cam === 'first' && !G.bike.impact?.fall) || stops?.seated; cam.fov = (own ? tall ? 82 : 66 : tall ? 62 : 42) + z; cam.updateProjectionMatrix(); G.half = Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect); G.lens = own + '' + z; }
/** The sun's shadows are redrawn every other frame, every third on small machines. */
const paintAll = () => { if(broken)return; const { renderer, scene, cam, post, sky } = G; if (--shadowTick < 0) { shadowTick = level ? 1 : 2; renderer.shadowMap.needsUpdate = true; } { const o = post.mOut.uniforms, own = set.cam === 'first' || stops?.seated; o.uShut.value = snap ? 0 : .5; o.uMe.value.set(G.bike.x, own ? 1 : .95, G.bike.z); }
  G.ground.mirror.render(renderer,scene,cam,level>0 && set.rain && mode!=='title');
  post.render(scene, cam, sky, G.life); };
const lights = () => { G.props.light(); G.marks.update(); };

const eye = new THREE.Vector3(), look = new THREE.Vector3(), cp = new THREE.Vector3(), cl = new THREE.Vector3(); let swing = 0, pull = 0, camYaw = 0, orbit = 0, idle = 0, up = 0, zoom = 0;
function camera(dt, now) {
  const { cam, bike: b } = G;
  const cart=b.vehicle==='carrossa',board=b.vehicle==='skateboard',moto=b.vehicle==='motorbike';
  if (mode === 'title') { if (!calm) orbit += dt * .05; const a = .55 + Math.sin(orbit) * .5, s = Math.sin(a), c = Math.cos(a), off = cam.aspect < 1 ? 0 : 150; eye.set(-1186 + s * 520, 120, -1450 + c * 520); look.set(-1186 - c * off, cam.aspect < 1 ? -70 : 74, -1450 + s * off); cam.position.copy(eye); cam.lookAt(look); snap = true; b.group.visible = false; b.lamp.intensity = 0; return; }
  if (gaze.arrival && (gaze.id !== null || Math.abs(b.v) > .3)) {
    gaze.arrival = false;
    gaze.hold = 0;
  }
  if (b.impact?.fall && !b.impact.fall.framed) {
    b.impact.fall.framed=true;
    if(set.cam==='first') {
      snap=true;
      b.pose(0);
    }
  }
  if(gaze.glance&&!open){
    if(!canBrowse())act.lookAt('center');
    else followGlance(gaze,b,camYaw,set.cam==='first',dt,calm);
  }
  updateLook(gaze, dt, b.v);
  { const z = calm ? 0 : (b.sprinting ? 6 : moto ? Math.min(7,b.v*.38) : 0) - b.brake * 1.6; if (Math.abs(z - zoom) > .02) zoom += (z - zoom) * (1 - Math.exp(-dt * 3)); lens(zoom); } b.group.visible = true; if (stops.seated) { b.first = false; stops.view(cam, look, gaze); snap = true; return; } const first = set.cam === 'first' && !b.impact?.fall; b.first = first; const rest = Math.abs(b.v) < .4 && mode !== 'tour' ? Math.min(1, idle += dt * .5) : (idle = 0), shake = calm ? 0 : Math.min(1, Math.abs(b.v) / 9), bob = Math.sin(b.crank * 2) * .008 * shake * (b.effort || 0) + Math.sin(b.dist * 5.1) * .003 * shake;
  if (first) { let d = b.yaw - camYaw; d = Math.atan2(Math.sin(d), Math.cos(d)); camYaw = snap ? b.yaw : camYaw + d * (1 - Math.exp(-dt * 14)); const s = Math.sin(camYaw), c = Math.cos(camYaw), port = cam.aspect < 1 ? .16 : 0;
    const dive = calm ? 0 : b.dive || 0;
    const sway = calm ? 0 : Math.sin(b.crank) * (b.effort || 0) * (b.sprinting ? .034 : .017);
    const distance=cart?.24:board?.09:moto?.33+port:.36+port;
    const gait=cart?b.model.group.userData.phase||0:0;
    const rise=cart?1.77:board?1.68:moto?1.49:1.6;
    const bounce=calm?0:cart?.022*shake*Math.sin(gait*4*Math.PI):board?b.kickWeight*.035*Math.sin(b.kick*6.28):0;
    cam.position.set(b.x - s * (distance - dive * .075) + c * sway,
      rise + bounce + bob + b.h * 1.4 - dive * .052, b.z + c * (distance + (b.model?0:.02) - dive * .075) + s * sway); const t = b.steer * .5, g = camYaw + t + gaze.yaw; up += ((rest > .6 ? .10 : 0) - up) * (1 - Math.exp(-dt * 1.6)); const e = Math.max(-1.47,Math.min(1.47,(cart?-.207:board?-.24:-.178) + up + gaze.up - (calm ? 0 : .024 * dive + .037 * b.bump - .24 * (b.pitch || 0)))), ce = Math.cos(e) * 10; look.set(cam.position.x + Math.sin(g) * ce, cam.position.y + Math.sin(e) * 10, cam.position.z - Math.cos(g) * ce); cam.up.set(0, 1, 0); cam.lookAt(look); cam.rotateZ(-b.lean * (calm ? .1 : .42)); }
  else { // over the right shoulder. The camera has weight: it swings out in bends, falls back when the rider pulls away and leans a little with the bike
    let d = b.yaw - camYaw; d = Math.atan2(Math.sin(d), Math.cos(d)); swing += (d * 10 - swing * 5.2) * Math.min(dt, .05); camYaw = snap ? b.yaw : camYaw + swing * Math.min(dt, .05); if (snap) { swing = 0; pull = b.v; } pull += (b.v - pull) * (1 - Math.exp(-dt * 1.7));
    const a = camYaw + gaze.yaw, s = Math.sin(a), c = Math.cos(a), tall = cam.aspect < 1, side = tall ? .25 : .62; let r = 0; const R = Math.max(2.9, Math.min(4.9, (tall ? 4.1 : 4.45) + (b.v - pull) * .22 + Math.abs(b.v) * .05)) + (tall ? .5 : 0) + (cart?1.82:board?.36:0); while (r < R && G.city.clearance(b.x - s * (r + .5) + c * side, b.z + c * (r + .5) + s * side, .35) > .28) r += .3; r = Math.min(r, R);
    cp.set(b.x - s * r + c * side, (cart?2.36:1.78) + (R - r) * .30 + Math.max(-1.08,gaze.up * -1.2) + bob * .5 + b.h * .35 + (calm ? 0 : .075 * b.bump), b.z + c * r + s * side); if (snap || gaze.free || gaze.target) eye.copy(cp); else eye.lerp(cp, 1 - Math.exp(-dt * (gaze.id === null ? 11 : 18)));
    cl.set(b.x + s * 5 + c * side * .55, 1.0 + gaze.up * 5, b.z - c * 5 + s * side * .55); if (snap || gaze.free || gaze.target) look.copy(cl); else look.lerp(cl, 1 - Math.exp(-dt * 13)); cam.position.copy(eye); cam.up.set(0, 1, 0); cam.lookAt(look); if (!calm) cam.rotateZ(-b.lean * .16);
  }
  // Local offsets are re-applied to the clean view each frame, never
  // added to the camera springs. Keep the horizon steady on reduced motion.
  const h=b.impact;
  if(h?.fall) {
    const f=h.fall;
    const k=calm?1:f.camera||0;
    const drift=f.sign*k*(cam.aspect<1?.96:.61);
    const target=cp.set(b.x+Math.cos(b.yaw)*drift,.93-.59*k,b.z+Math.sin(b.yaw)*drift);
    cam.position.y+=k*.36;
    cam.lookAt(target);
  }
  if(h && !calm) {
    if(first) {
      cam.translateX(h.sway*.085);
      cam.translateY(-h.brace*(board?.105:.066));
      cam.translateZ(h.pitch*.058);
    } else {
      cam.translateY(-h.brace*.105);
    }
    cam.rotateX(h.nod*(first?.07:.025));
    cam.rotateZ(-h.roll*(first?.082:.045));
  }
  snap = false;
}

let still = 0, hearTick = 0, under = 'asphalt'; let last = 0, slowTick = 0, name = null, coast = 999, shore = null;
function frame(now) {
  if(broken)return;
  requestAnimationFrame(frame);
  // On ProMotion, avoid submitting a second city render 8 ms after
  // the previous one. Integrate the full elapsed time on the next frame.
  if(IPHONE && now-last<12)return;
  const raw = Math.min(1, (now - last) / 1000); last = now; const dt = Math.min(.05, raw); sampleRide(now, !document.hidden && !open && mode !== 'title'); if (document.hidden) return;
  if (raw > .05 && !open && mode !== 'title') {
    const half = Math.min(.05, raw / 2);
    step(half, now - half * 1000, true);
    step(half, now);
  } else step(dt, now); if (open && mode !== 'title') { if (still) { still = 0; ignore = 1; paintAll(); } return; } adapt(raw * 1000); paintAll(); if (loadMore && !loadMore()) loadMore = null;
  log.tick(now);
  // An iOS process termination can skip both pagehide and visibilitychange.
  if(IPHONE && !broken && mode==='ride' && !run && !open && !G.bike.impact && now>=nextCheckpoint){
    nextCheckpoint=now+12000;
    keep();
  }
}
function step(dt, now, catchUp = false) {
  if(broken)return;
  const { bike: b, sky, life, cam } = G, live = mode !== 'title' && !open; rung = Math.max(0, rung - dt);
  if (open && mode !== 'title') {
    const menu = !!connectedPad()?.buttons[9]?.pressed;
    if (menu && !padMenu) act.close();
    padMenu = menu;
  }
  if (live) { if (!auto) { pushing=null; held=jam=0; } let i = input(dt);
    if (open) return;
    if (run && !run.started && i.go <= 0) i.go = 0;
    stops.look(dt, mode === 'ride' && !auto && !run); if (stops.at) { stops.update(dt, i); i = { go: 0, turn: 0 }; b.v = 0; } else { stops.update(dt, i); if (auto) { if (i.go || i.turn) { if (mode !== 'tour') auto = false; else if (i.go < 0) i = { go: -1, turn: 0 }; else i = steerSelf(b, dt); } else i = steerSelf(b, dt); } } b.first=set.cam==='first' && !stops.seated;
    const wasDown=b.impact?.fall;
    advanceReaction(b,dt);
    if(wasDown && !b.impact) snap=true;
    const fall=b.impact?.fall;
    if(fall && !fall.sounded && b.impact.age>=fall.land) {
      fall.sounded=true;
      shadowTick=0;
      audio.landing(fall.speed,fall.sign,b.wet);
      feedback.pulse('landing',.63+.37*fall.speed,fall.sign);
    }
    b.update(dt, i); G.road.update(b, audio, auto ? null : feedback, calm); if (!open && !auto) feedback.ride(b); if (run && !open) { run.update(i.go > 0, dt); run.track(b); } if (set.flow) hour = (hour + dt / (hour > 17 && hour < 19 ? 150 : hour > 20 || hour < 5.5 ? 28 : 75)) % 24; } // slow while the light is golden, quick through the night
  b.starting = !!run && !run.started;
  if (!open || mode === 'title') life.sees(gazeAt(), G.half || 1), life.update(dt, mode === 'title' ? { x: -900, z: -1000, yaw: 0, v: 0 } : b, coast, rung > 0, cam.position);
  if (live && (b.wet || G.spray.live)) G.spray.update(dt,b,life.cars,gazeAt(),audio);
  if (live) { play.update(dt, true); if (!open) arrive(dt,!catchUp&&slowTick<=dt); if (life.horn) audio.horn(life.horn.pan, .1); if (life.ding) { audio.tram(life.heard?.tram.frontPan); life.ding = false; } if (life.flutter) { audio.flutter(life.flutter,gazeAt()); life.flutter = false; } } if ((hearTick -= dt) <= 0 && audio.c) { const yaw = gazeAt(), H = life.hear(b, yaw); if(life.attendant?.sound)audio.cart(life.attendant,b,yaw,live); audio.update({ rider: b, live, city: G.city, yaw, step: live && H.step, cup: live && H.cup, door: live && H.door, cafe: H.cafe, crowdPan: H.crowdPan, dt: .05 - hearTick, v: live ? b.v : 0, pedal: b.pedal && live, brake: live ? b.brake : 0, coast: mode === 'title' ? 200 : coast, shore: mode === 'title' ? null : shore, calm: H.calm || 0, hour, flow: set.flow, tram: H.tram, cars: H.cars, ground: under, crowd: H.crowd, green: Math.hypot(b.x + 395, b.z - 640) < 330 ? 1 : .25, medina: b.x > -260 && b.x < 340 && b.z > -950 && b.z < -230 ? 1 : 0, night: sky.night.value, mosque: Math.hypot(b.x + 1186, b.z + 1440), fountain: Math.hypot(b.x - G.marks.fountain[0], b.z - G.marks.fountain[1]) }); hearTick = .05; }
  if (catchUp) {
    slowTick -= dt;
    sky.time.value += dt;
    return;
  }
  if (open && mode !== 'title' && !still) return;
  if ((slowTick -= dt) <= 0) {
    if(looking&&document.getElementById('pan')?.hidden)looking=false;
    if(live&&(looking||gaze.glance)){
      if(canBrowse())refreshSight();
      else if(looking)ui.sight('',0,false);
    }
    if(live&&mode==='ride'&&!run)G.discovery.pass(G.city,b,G.fronts.active);
    slowTick = .15; if (mode !== 'title') trimming = true; if (Math.abs(hour - sky.hour) > .004) { sky.setHour(hour); lights(); } G.hours(life.hour = hour); if (mode !== 'title') { const s = G.city.nearestStreet(b.x, b.z, e => G.city.names[e.name].some(Boolean), 60); { const u0 = under; under = tyreSurface(G.city,b.x,b.z); if (live && under !== u0 && (under === 'paving' || u0 === 'paving') && Math.abs(b.v) > 2.5 && mode !== 'title') { b.bump = Math.max(b.bump, .3); b.vh = Math.min(5.5, 1.8 + Math.abs(b.v) * .4); audio.kerb(); feedback.pulse('kerb'); } b.surface = under; b.rough = { asphalt: .12, paving: .4, setts: 1, dirt: .8 }[under] * (calm ? .3 : 1); } { const n0 = name; name = s && s.d < s.edge.w / 2 + 14 ? G.city.names[s.edge.name] : null; const f = name?.[0], told = save.told ||= []; onStreet = n0 && f === n0[0] ? onStreet + .15 : 0; if (!ui.clear && !run && Math.abs(b.v) < 3 && onStreet > 2.5 && LORE[f] && !told.includes(f) && ui.quiet && !here && live) { told.push(f); ui.note(set.lang === 'ar' && name[1] || f, LORE[f][set.lang], 10000); } } G.props.wires(b.x, b.z, G.half); coast = 999; shore = null;
    G.coast.near(b.x, b.z, 400, p => {
      const d = Math.hypot(p[0] - b.x, p[1] - b.z);
      if (d < coast) { coast = d; shore = p; }
    }); b.exposure = exposure(G.city,b.x,b.z,coast); if (!ui.clear) ui.tick(Math.abs(b.v) * 3.6, name); const c = document.getElementById('mini'); if (c && !open && !ui.clear) G.maps.mini(c, b, route, target, reached, !set.game || run ? null : play.cat || play.tip, run?.ghost(),
      looking||gaze.glance||Math.abs(gaze.yaw)>.08?gazeAt():undefined,G.half,looking||gaze.glance?gaze.glance?.sight||sight:null); } }
  G.ground.focus(b.x,b.z);
  if(mode!=='title'){G.fronts.focus(b.x,b.z);G.relief.focus(b.x,b.z);}
  camera(dt, now); if (!open && mode !== 'title' && level > 0 && !THRIFT) G.probe.update(b.x, b.z, sky.hour); if (mode !== 'title') b.lamp.intensity = (b.vehicle==='skateboard'||b.vehicle==='carrossa') ? 0 : Math.max(b.wet ? .4 : 0,sky.night.value) * 60; const f = mode === 'title' ? { x: cam.position.x, z: cam.position.z } : b; { const y = gazeAt(); const L = G.scatters, begin = performance.now();
    beamBlockers(b,life.cast);
    // A single deadline covers façade construction, culling and instance uploads.
    // Always advance at least one group to avoid starving a slow device.
    // Reserve room for the last indivisible group of adjacent detail levels.
    const deadline=begin+(level<2?1.32:2);
    streetHorizon(G.city,f.x,f.z,level<2 && cam.position.y<5 && mode!=='title');
    G.marks.focus(f.x,f.z,G.scene.fog.far);
    const distance = Math.hypot(f.x-tidy[0], f.z-tidy[1]);
    if (distance>15) {
      tidy[0]=f.x; tidy[1]=f.z;
      G.focusBoulevards(f.x,f.z,520*Scatter.reach);
      visibility={batch:0,item:0};
      if (distance>60) trimming = true;
    }
    // On a map jump, finish the new visibility set before drawing. Reusing
    // the previous street's occlusion leaves gaps behind the foreground.
    if(visibility){
      const initial=!window.ride||distance>250;
      visibility=near(tidy[0],tidy[1],initial?Infinity:begin+.48,visibility);
    }
    if (trimming && performance.now()<begin+1.12)
      trimming = G.trim(b.x,b.z,false,begin+1.12,y);
    let n=0, i=nextUp;
    do {
      const upcoming=L[(i+1)%L.length];
      if ((n===7 && (upcoming.paired||upcoming.nextDetail)) || (n===6 && upcoming.nextDetail?.nextDetail)) break;
      i=(i+1)%L.length;
      if (!L[i].follows && L[i].update(f.x,f.z,false,y,G.half)) {
        n++;
        if (L[i].paired?.update(f.x,f.z,false,y,G.half)) n++;
        // Adjacent detail ranges must advance together so the seam cannot
        // skip a storey or leave both versions in the same frame.
        for(let l=L[i].nextDetail;l;l=l.nextDetail) {
          if(l.update(f.x,f.z,false,y,G.half)) n++;
        }
        if (performance.now()>=deadline) break;
      }
      // Checking a long run of unchanged or paired groups costs time too.
      // Resume at the next group without splitting a pair.
      if (!(i%12) && performance.now()>=deadline) break;
    } while (n<8 && i!==nextUp);
    nextUp=i;
    if (live && Math.abs(b.v)>1.5) {
      const ms=performance.now()-begin;
      scenery.frames++;
      if (ms>2) scenery.overruns++;
      scenery.peakMs=Math.max(scenery.peakMs,ms);
      scenery.peakBatches=Math.max(scenery.peakBatches,n);
    }
  } sky.update(dt, cam, mode === 'title' ? { x: -1100, z: -1300 } : b);
  if (ghost && run && !open) ghost.update(run.ghost(), b, dt, cam);
  if(target?.path&&ui.clear)guide.visible=false;
  beacon.visible = !!target && !target.path && mode !== 'title'; if (target) { beacon.position.set(target.x, 0, target.z);
    G.gate.visible = !!run;
    if (run) G.gate.material.color.setHex(run.stage === 1 ? 0x28daff : 0xffc64a);
     beacon.rotation.y = now * .0012; }
}

/** Draws one triangle of everything, seen or not, by day and in shadow, so that all shaders and shapes are on the card before the ride. */
async function b0(wait) {
  const { scene, cam, renderer, bike, probe, sky, post } = G, back = [], own = new Set([guide, G.spray.mesh]); bike.group.traverse(o => own.add(o)); own.add(G.life.ball);
  // Don't queue the entire city's hidden shader variants before the
  // first frame on iOS. Three compiles visible materials on demand.
  // Keep the CPU buffer cleanup for each mesh when it first uploads.
  if(IPAD || IPHONE || LIGHT_START){
    scene.traverse(o=>{
      if((o.isMesh || o.isPoints || o.isLineSegments) && !own.has(o) && !o.geometry.attributes.aWalk)
        release(o.geometry);
    });
    return;
  }
  // the card may do this on the side. A few effects at a time: all at once is more than a phone can hold
  { const kinds = new Map(); scene.traverse(o => { if (!o.material) return; const m = [].concat(o.material).map(m => m.uuid).join() + (o.isInstancedMesh ? 'i' + !!o.instanceColor : o.isBatchedMesh ? 'b' : '') + !!o.receiveShadow; if (!kinds.has(m)) kinds.set(m, o); }); const all = [...kinds.values()], step = PHONE || THRIFT ? 3 : 12;
    for (let i = 0; i < all.length; i += step) { renderer.setRenderTarget(post.main); const some = all.slice(i, i + step), done = renderer.compileAsync({ traverse: f => some.forEach(f), traverseVisible() {} }, cam, scene); renderer.setRenderTarget(null); await done; await wait(.97 + .01 * Math.min(1, i / all.length)); } }
  scene.traverse(o => { if (!o.isMesh && !o.isPoints && !o.isLineSegments) return; const g = o.geometry; back.push([o, o.visible, o.frustumCulled, o.count, g, g.drawRange.count]); if (!own.has(o) && !g.attributes.aWalk) release(g); }); for (const [, , , , g] of back) g.setDrawRange(0, 3); const v = bike.group.visible; bike.group.visible = true;
  const N = 8; for (let k = 0; k < N; k++) { back.forEach(([o, , , n], i) => { o.visible = i % N === k; o.frustumCulled = false; if (o.isInstancedMesh && !n) o.count = 1; }); shadowTick = 0; mode = 'ride'; paintAll(); mode = 'title'; await wait(.98 + k * .001); }
  for (const [o] of back) o.visible = true; mode = 'ride'; paintAll(); mode = 'title'; if (level > 1) for (let i = 0; i < 6; i++) { probe.rest = 0; probe.update(bike.x, bike.z, sky.hour); }
  for (const [o, vis, cull, n, g, q] of back) { o.visible = vis; o.frustumCulled = cull; if (o.isInstancedMesh) o.count = n; g.setDrawRange(0, q); } bike.group.visible = v;
}
let broken=false, stage=0, phase='modules';
function snapshot() {
  const renderer=G?.renderer, info=renderer?.info, b=G?.bike;
  return {
    stage,phase,mode,menu:open,hidden:document.hidden,phone:PHONE,ipad:IPAD,iphone:IPHONE,thrift:THRIFT,recovering:RECOVERING,
    quality:set.quality,stepAt,level,pixelRatio:renderer?.getPixelRatio(),
    viewport:[innerWidth,innerHeight],buffer:[canvas.width,canvas.height],
    vehicle:set.vehicle,rain:set.rain,hour:Math.round(hour*10)/10,
    // Coarse cell in the virtual city, never browser geolocation.
    cell200m:b && mode!=='title' ? [Math.floor(b.x/200),Math.floor(b.z/200)] : undefined,
    frames:stats.n,worstMs:stats.worst,over50:stats.hitches,
    ...info?.memory,programs:info?.programs?.length,...G?.post.calls,
    taa:G?.post.taa,shadowSize:G?.px,probeSize:G?.probe.rt.width,
    stream:loadMore?.pending?.(),people:G?.life.cast.length,
    mapPixels:G?.maps.sheet ? G.maps.sheet.width*G.maps.sheet.height : 0,
    roofTiles:G?.city.roofs?.size || 0,
    pcmBytes:audio.street?.pcmBytes || 0,jsHeapBytes:performance.memory?.usedJSHeapSize
  };
}
const log=new RideLog(clientInfo(),snapshot);
addEventListener('ride-loading-delay',()=>log.sample('loading-delay'),{once:true});
function graphicsInterrupted(event) {
  if(broken)return;
  broken=true;
  const message=event.statusMessage || '';
  const hint=/out of memory|allocation failed/i.test(message)?'allocation':
    /reset/i.test(message)?'reset':undefined;
  log.stop(event.type,{hint});
  clearTimeout(resizeTimer);
  if(window.ride){keep();left();}
  loadMore?.cancel?.();
  loadMore=null;
  act.release();
  audio.c?.suspend().catch(()=>{});
  showRecovery(set.lang,act.exportPerf,()=>{
    if(!IPHONE)return location.reload();
    const url=new URL(location.href);
    url.searchParams.set('startup','light');
    location.replace(url);
  });
}
canvas.addEventListener('webglcontextcreationerror',graphicsInterrupted);
canvas.addEventListener('webglcontextlost',event=>{
  event.preventDefault();
  graphicsInterrupted(event);
});
// A lost context can be restored by WebKit at any time. No timer or
// restoration handler may navigate away from the report.
let nextError=0;
function noteError(kind,error,source,line){
  if(performance.now()<nextError)return;
  nextError=performance.now()+1000;
  log.fault(kind,faultInfo(error,source,line));
}
addEventListener('error',e=>noteError('error',e.error,e.filename,e.lineno));
addEventListener('unhandledrejection',e=>noteError('unhandledrejection',e.reason));
let leaving=false;
addEventListener('pagehide',()=>{
  if(broken)return;
  leaving=true;
  left();
  if(window.ride)keep();
  log.state('left');
});
addEventListener('pageshow',e=>{
  leaving=false;
  if(e.persisted && !broken)log.state(window.ride?'active':'loading');
});
document.addEventListener('visibilitychange',()=>{
  if(broken || leaving)return;
  if(document.hidden){
    stats.last=null;
    act.release();
    if(window.ride && mode!=='title')keep();
    audio.c?.suspend().catch(()=>{});
    log.state('background');
  } else {
    audio.c?.resume().catch(()=>{});
    log.state(window.ride?'active':'loading');
  }
});
async function boot() {
  if (falls > 2 && !LIGHT_START) { ui.fail(T().tooMuch + ' (' + fell + ')', T().again, retry); return; }
  if(log.interrupted && !LIGHT_START){
    // If Safari already restarted an unfinished ride, let the rider save
    // the evidence before allocating the 3D scene a second time.
    await new Promise(resolve=>showRecovery(set.lang,act.exportPerf,resolve,true,RECOVERING));
  }
  if(LIGHT_START){
    const url=new URL(location.href);
    url.searchParams.delete('startup');
    try{history.replaceState(history.state,'',url)}catch{}
  }
  phase='streets';
  log.state('loading'); mark('0%');
  const folk = Promise.all(['rider', 'karim', 'khadija'].map(loadPerson)); folk.catch(() => 0); const cloth = loadCloth('rider').catch(() => null); const lit = skyLight().catch(() => 0);
  const panorama=grab('assets/atlantic.hdr').then(r=>r.arrayBuffer()).then(rgbe).catch(()=>null);
  const studyId=new URLSearchParams(location.search).get('place');
  const record=viewRecord(studyId);
  const sector=record?.[6]?'atlas-'+record[6]:studyId;
  const across=/^traversee-(?:[a-z]{2,18}|[a-z0-9]{1,3}(?:-[a-z0-9]{1,3}){1,2})$/.test(sector);
  const network=across||/^route-[0-9a-z]{1,3}$/.test(sector);
  // Drain the city stream while the network corridor loads. Waiting for all
  // tiles before reading the response can exhaust grab's body timeout.
  let cancelled=false;
  const edgeStudy=!network&&!record&&!/^atlas-/.test(sector)?
    Promise.all([import('./outer-roads.js'),grab('data/rim.json').then(r=>r.json())])
      .then(([{centralExtension},pack])=>centralExtension(pack))
      .catch(()=>null):null;
  const readCity=async()=>{
    const res=await grab('data/city.json'), reader=res.body.getReader(), chunks=[];
    let got=0;
    for(;;){
      if(cancelled){await reader.cancel();return;}
      const {done,value}=await reader.read();
      if(done)return chunks;
      chunks.push(value);
      got+=value.length;
      if(!cancelled)ui.progress(.04+.4*Math.min(1,got/6750000));
    }
  };
  const readDistrict=async()=>{
    const atlas=network || record || /^atlas-[ce]\d{1,3}$/.test(sector)?await import('./atlas.js'):null;
    const study=across ? await (await import('./crossing.js')).crossing(sector) :
      network ? await (await import('./network.js')).networkStart(sector) :
      record && !record[6] ? {parts:[]} : atlas?await atlas.district(sector):null;
    if (record && study) {
      const [,,fr,x,z,bearing]=record;
      Object.assign(study,{fr,x,z,bearing,slug:studyId,front:record[8]});
    }
    if(cancelled)return;
    const walkData=grab('data/walks.json').then(r=>r.json());
    const ways=edgeStudy?Promise.all([walkData,edgeStudy]).then(([data,rim])=>
      new Walks(data,rim?.walk)):
      walkData.then(data=>study?.parts.length?data:new Walks(data));
    ways.catch(()=>0);
    return {atlas,study,ways};
  };
  const [{atlas,study,ways},parts]=network ?
    await Promise.all([readDistrict(),readCity()]).catch(error=>{cancelled=true;throw error;}) :
    [await readDistrict(),await readCity()];
  const wait = async f => {
    phase=f>=.99?'first-frame':f>=.97?'shaders':f>=.95?'riders':
      f>=.88?'street-life':f>=.8?'landmarks':f>=.68?'buildings':f>=.55?'terrain':'street-graph';
    if(broken)throw new Error('Graphics interrupted');
    ui.progress(f);
    const progress=Math.round(f*1000)/10;
    if(Math.floor(progress)!==Math.floor(stage)){
      stage=progress;
      log.sample('loading');
    }
    mark(progress+'%');
    await new Promise(r=>setTimeout(r,20));
    if(broken)throw new Error('Graphics interrupted');
  };
  await wait(.45);
  const raw=JSON.parse(await new Blob(parts).text());
  if(study)atlas.linkDistrict(raw,study);
  const city=new City(raw,!!(raw.atlas?.network||edgeStudy),edgeStudy?(await edgeStudy)?.extend:null);
  // Crossings wholly inside the original map may not need any extension.
  if(study?.track&&!city.atlas)city.centralTrack=study.track.whole||study.track;
  parts.length=0;
  city.walks=city.atlas?new Walks(atlas.localWalks(city,await ways)):await ways;
  await wait(.55);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, stencil: false, powerPreference: 'high-performance' }); renderer.toneMapping = THREE.AgXToneMapping; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.enabled = THRIFT < 2; renderer.shadowMap.autoUpdate = false;
  await lit; const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(66, 1, .1, 9000), sky = new Sky(scene, renderer, await panorama);
  for (const m of PLACES) { const s = city.nearestStreet(m.x, m.z, e => e.kind <= 5 || e.kind === 6); if (s && (city.clearance(m.x, m.z, 1) < 1 || city.inSea(m.x, m.z))) { m.x = s.x; m.z = s.z; } }
  // A font request must not keep the city waiting indefinitely.
  await Promise.race([
    Promise.all(['700 40px Alexandria','52px Lalezar'].map(f=>document.fonts.load(f,'Aé مخ'))).catch(()=>{}),
    new Promise(resolve=>setTimeout(resolve,3000))
  ]);
  batch.done = early(renderer); moods(city); const ground=buildGround(scene, city, sky.time, sky.night, sky.rain); await wait(.68); const detail = await buildBuildings(scene, city, sky, k => ui.progress(.68 + .12 * k)); const focusBoulevards=boulevardDetails(scene,city); await wait(.8); const marks = buildLandmarks(scene, city, sky.time, sky.night); malls(scene,city); await wait(.88);
  // keep trees off the monuments and off the spots where people arrive
  const props = await buildProps(scene, city, sky.time, sky.night, [[-1100, -1250, 24], [...marks.globe, 11], [...marks.fountain, 15], [-424, 594, 14], [262, -214, 7], ...PLACES.map(p => [p.x, p.z, 4])], detail.cafes); await wait(.95);
  streetShadows(scene,sky,city);
  detail.furnish();
  const signs = buildSigns(scene, city, detail.blind, sky.night); const coastG = new Grid(120); for (const p of city.ground.sea) for (const r of p) for (let i = 0; i < r.length; i += 2) coastG.addSegment(r[i], r[i + 1], r[i], r[i + 1], [r[i], r[i + 1]]);
  const [me, ...cast] = await folk, bike = new Bike(scene, city); bike.rider = new Rider(me, bike, await cloth);
  await rest(); detail.hours(hour); const life = new Life(scene, city, sky.time, sky.night, marks, cast, detail.cafes, props.guards, props.carts, undefined, props.benches); life.hour = hour; await rest();
  const road = new RoadDetails(scene, city);
  city.roofs = null; city.roofLimit=128; G = { ground, focusBoulevards, spray: new Spray(scene, calm), drops: showers(scene, sky, calm), road, riderData: me, renderer, scene, cam, sky, city, signs, relief:detail.relief, trim: detail.trim, hours: detail.hours, marks, props, scatters: [...road.scatters, ...detail, ...props.scatters, ...signs.scatters], bike, life, maps: new Maps(city,bike), coast: coastG, post: new Post(renderer, PHONE), probe: new Probe(renderer, scene, sky.pm) };
  if(PHONE) for(const [name,rows] of Object.entries(life.fleet)) {
    if(name!=='bus') carShadow(rows[0],rows[2].geometry);
  }
  // on small machines only the big shapes throw shadows: not every capital and window grille, nor cars far down the street
  G.casts = []; scene.traverse(o => { if (!o.isMesh || !o.castShadow) return; const g = o.geometry, n = (g.index || g.attributes.position)?.count / 3, all = n * (o.isInstancedMesh ? o.count : 1); if (o.isInstancedMesh && o.count > 3 && n > 200 && all > 20000) G.casts.push([o, all > 60000 && o.count > 100 ? 2 : 1]); }); for (const k in G.life.fleet) G.life.fleet[k].forEach((m, i) => { if (i) G.casts.push([m, i]); });
  sky.lite = (LIGHT_START || (IPHONE && THRIFT>0) || set.quality === 'low' || set.quality === 'auto' && auto0() < 4);
  sky.rain.value = +set.rain; bike.wet = G.drops.visible = set.rain;
  road.material.roughness = set.rain ? .3 : .74;
  sky.setHour(hour, true);
  if (set.rain) { cam.far = scene.fog.far; cam.updateProjectionMatrix(); }
  play = new Play({ G, save, set, ui, cup, audio, feedback, impact: () => run?.hit(), reached, T, keep, coast: () => coast }); play.setup(); stops = play.stops = new Stops({ G, save, set, ui, audio, T, play, gaze, keep, calm, cafes: detail.cafes });
  if (sky.lite) { G.probe.pause=8; for(const face of G.probe.cam.children){face.far=185;face.updateProjectionMatrix();} G.probe.rt.setSize(128,128); G.probe.one.setSize(128,128); }
  // Let wet asphalt and polished stone share the vehicle probe. Keep the
  // sky lighting on dry roads and on devices that skip local reflections.
  G.probe.ground=ground.surfaces;
  // The planar rain pass also sees traffic. Keep these out of the slowly
  // refreshed cubemap so a passing taxi never leaves a frozen reflection.
  {
    for(const fleet of Object.values(life.fleet))
      for(const m of fleet.slice(0,2))m.layers.enable(2);
    for(const s of props.scatters)if(s.min<70 && s.mesh.material.userData?.u)s.mesh.layers.enable(2);
  }
  sky.onEnvironment = env => {
    const probe = G.probe;
    probe.wetRoads(env,level>0 && set.rain);
    if (level<1 || !probe.env || probe.rain !== set.rain) {
      for (const m of probe.users) m.envMap = env;
      probe.side = -1;
      probe.at = null;
      probe.rain = set.rain;
    }
  };
  G.fronts=storefronts(scene,city,sky,marks.glazing[0],life.cars);
  G.discovery=new Discovery(city.addresses,store);
  G.probe.use(sky.env.texture, ...G.marks.glazing, ...G.life.shiny, ...props.shiny, ...bike.shiny);

  guide=new RouteGuide(sky.time,calm);scene.add(guide);
  beacon = new THREE.Group(); const red = new THREE.MeshBasicMaterial({ color: '#d5241f' }), col = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 60, 24, 1, true).translate(0, 30, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying float y;void main(){y=position.y/60.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float y;void main(){gl_FragColor=vec4(.84,.12,.10,.5*pow(1.-y,2.2));}' })), pin = new THREE.Mesh(new THREE.ConeGeometry(.7, 1.3, 4).rotateX(Math.PI), red), halo = new THREE.Mesh(new THREE.RingGeometry(1.7, 2.2, 40).rotateX(-Math.PI / 2), red); pin.position.y = 4.4; halo.position.y = .06; beacon.add(col, pin, halo); beacon.traverse(o => { o.renderOrder = 21; }); beacon.visible = false; scene.add(beacon);
  // Match the exact scoring radius. The bright annulus is visible through the turn.
  G.gate = new THREE.Mesh(new THREE.RingGeometry(9.42, 10, 72).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: .8, depthWrite: false }));
  G.gate.position.y = .065;
  G.gate.visible = false;
  beacon.add(G.gate);
  if(LIGHT_START || (IPHONE && THRIFT)){stepAt=auto0();useStep();}else quality();
  lights(); addEventListener('resize', resized);
  phase='textures';
  log.sample(phase);
  await Promise.all(waiting); waiting.length=0;
  await wait(.97);
  // Warm up at thumbnail size before allocating the first full frame.
  toStart(); renderer.setSize(96, 54, false); step(.016, 0); await b0(wait); await wait(.99); fit(); step(.001, 0); shadowTick = 0; paintAll(); ui.job(null);
  loadMore = stream(THRIFT > 1 ? 0 : level > 1 ? 2 : 1);
  (async () => {
    for (const n of ['nadia', 'youssef', 'salma', 'hassan', 'imane', 'driss'].slice(0, [6, 4, 2][THRIFT])) {
      const person=await loadPerson(n);
      if(broken)return;
      G.life.join(person);
    }
    if (level > 1 && !IPHONE) {
      const b=await bitmap('people/rider-big.webp',false);
      if(broken){ b.close?.(); return; }
      fill(me.map,b);
    }
  })().catch(() => 0);
  const draw = () => { if (!broken && !G.maps.finish(5)) setTimeout(draw, 40); };
  setTimeout(draw, 300);
  if (!document.hidden) { const t = []; for (let i = 0; i < 14; i++) t.push(await Promise.race([new Promise(requestAnimationFrame), new Promise(f => setTimeout(f, 120, 0))])); const d = t.slice(1).map((x, i) => x - t[i]).filter(x => x > 2 && x < 110).sort((a, b) => a - b); if (d.length > 6) beat = d[d.length >> 1]; }
  if(broken)return;
  stage=100; phase='ready';
  mark('100%');
  let more=20;
  const timer=setInterval(()=>{
    if(broken){clearInterval(timer);return;}
    if(!document.hidden && --more<0){clearInterval(timer);landed();}
  },1000);
  {
    const h = location.hash.match(/^#(@.+)/);
    const id = new URLSearchParams(location.search).get('place');
    if (h || id) {
      G.find = new Finder(city);
      // A wide angle on the two towers, independent of the Gardens race gate.
      if(h){
        shared=G.find.point(h[1]);
        attachView(shared,location.hash,city);
        // A shared view has priority over the ride until explicitly resumed.
        if(study?.track&&shared?.arrival){
          const at=new URLSearchParams(location.search).get('at');
          study.track.restoreStation?.(at===null?null:Number(at),shared.x,shared.z);
          G.archiveTrack={track:study.track,to:study.to,fr:study.fr,ar:study.ar};
        }
      }
      else if(study?.track)shared={trip:study};
      else if(id==='5km')shared={coast:true};
      else if(id==='maarif')shared={...PLACES.find(p=>p.id==='twins'),
        arrival:{x:-1145,z:843,yaw:Math.atan2(2,-78)},elevation:.61};
      else {
        const shop=Array.from(city.addresses.values()).find(p=>p.slug===id);
        shared=(study&&atlas.studyStart(city,study)) || avenueStart(city,id) || (shop&&destination(city,shop)) || southernPlace(id) || streetViews.find(p=>p.slug===id) || shopView(city,id) || PLACES.find(p=>p.id===id);
      }
      if (shared?.off) shared = null;
    }
  }
  ui.progress(1); ui.ready();
  const startupMs = Math.round(performance.now());
  window.ride = {
    perf: () => ({ ...stats.read(), scenes: byScene(), parkToOcean:coastTiming.read(), scenery:{...scenery}, startupMs, stepAt, level, ratio: renderer.getPixelRatio(), pcmBytes: audio.street?.pcmBytes || 0 }),
    diagnostics:()=>log.report(), resetPerf: resetTiming, G, act, step, set, play, stops, gaze, state: () => ({ mode, open, target, route, auto, run, reached: reached.size, name, hour, coast }), aim: id => { aim(PLACES.find(p => p.id === id)); auto = true; }, draw: paintAll, info: () => G.post.calls, level: n => { level = n; ratio = 1; set.quality = 'fixed'; apply(); }, busy: () => { if (loadMore && !loadMore()) loadMore = null; return !!loadMore; } };
  log.state(document.hidden?'background':'active');
  last = performance.now(); requestAnimationFrame(frame);
}
boot().catch(e => {
  if(broken)return;
  log.stop('load-error',faultInfo(e));
  console.error(e);
  ui.fail(T().loadFail, T().again);
});
