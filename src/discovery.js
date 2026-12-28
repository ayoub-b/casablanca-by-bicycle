import {highlights} from './highlights.js';
// The rider's notebook is independent of race and landmark progress.
// Persist POI ids, since a district's anchor slug may change with the route.
export class Discovery {
  constructor(shops,store){
    this.shops=shops;
    this.store=store;
    this.theme='';
    this.bySlug=new Map();
    for(const shop of shops.values())this.bySlug.set(shop.slug,shop);
    const ids=store.get('casa.discoveries',{}).ids;
    this.seen=new Set(Array.isArray(ids)?ids.filter(id=>shops.has(id)):[]);
  }

  visit(slug){
    const s=this.bySlug.get(slug);
    if(!s||this.seen.has(s.point))return false;
    this.seen.add(s.point);
    this.store.set('casa.discoveries',{ids:[...this.seen]});
    return true;
  }

  // Check only loaded fronts on the existing slow tick. A rider must be
  // on the street side, opposite this particular bay, with a clear view.
  pass(city,bike,active){
    for(const s of active.keys()){
      if(this.seen.has(s.point))continue;
      const x=bike.x-s.x,z=bike.z-s.z;
      const depth=x*s.dz-z*s.dx;
      if(depth<.1||depth>12||Math.abs(x*s.dx+z*s.dz)>s.w*.5)continue;
      if(city.roof(s.x+x*.33,s.z+z*.33)||city.roof(s.x+x*.66,s.z+z*.66))continue;
      this.visit(s.slug);
    }
  }

  // Build three suggestions only when the map opens. Prefer a mix of
  // businesses, but never send the rider far away just for variety.
  nearby(places,bike){
    const nearby=[],other=[];
    for(const p of places){
      if(!p.slug||p.off)continue;
      const shop=this.bySlug.get(p.slug);
      if(!shop){other.push(p);continue}
      if(this.theme==='icons'?!highlights.has(shop.point):this.theme&&p.kind!==this.theme)continue;
      if(!this.seen.has(shop.point))nearby.push({p,d:Math.hypot(p.x-bike.x,p.z-bike.z)});
    }
    nearby.sort((a,b)=>a.d-b.d);
    const picks=[];
    // Avoid chaining destinations whose arrival circles overlap. Keep
    // individual addresses discoverable even at the end of the notebook.
    const distinct=p=>[bike,...picks.map(q=>q.arrival)].every(q=>
      Math.hypot(p.arrival.x-q.x,p.arrival.z-q.z)>16);
    if(nearby.length){
      const limit=nearby[0].d+260;
      for(const {p,d} of nearby){
        if(picks.length===3||d>limit)break;
        if(distinct(p)&&!picks.some(q=>q.kind===p.kind))picks.push(p);
      }
      for(const {p} of nearby){
        if(picks.length===3)break;
        if(distinct(p))picks.push(p);
      }
    }
    const chain=picks.length===3;
    if(!picks.length&&nearby.length)picks.push(nearby[0].p);
    return {picks,other,chain};
  }
}
