// Where people may walk: a line along every pavement, joined round the corners and over the crossings (data/walks.json, made by scripts/walks.mjs).
const CELL=40;
function undo(list,extra){
  // Optional deltas continue from the last point in the original table.
  const out=new Float32Array(list.length+(extra?.length||0));
  let x=0,z=0,k=0;
  for(const column of extra?[list,extra]:[list]){
    for(let i=0;i<column.length;i+=2){
      x+=column[i];z+=column[i+1];
      out[k++]=x/10;out[k++]=z/10;
    }
  }
  return out;
}
// The pavement generator traces both sides of each FAR carriageway. The
// two inward pavements coincide with the narrow planted reservations.
// Retain crossings and their end nodes, but don't route along the planters.
// Two generated pavements also run down the middle of the planted
// strips on Panoramique and Taib Naciri. These pairs of node ranges
// belong to the immutable central prefix of walks.json. Leave every
// crossing, kerb return and outside pavement in the graph.
function medianWalk(P,a,b){
  if(b!==a+1)return false;
  if((a>=77271&&a<77276)||(a>=77367&&a<77372)){
    return P[2*a]<-4558&&P[2*a]>-4578&&P[2*a+1]>3798&&P[2*a+1]<3921;
  }
  if((a>=201195&&a<201198)||(a>=202301&&a<202305)){
    return P[2*a]>1229&&P[2*a]<1430&&P[2*a+1]>4615&&P[2*a+1]<4681;
  }
  return false;
}
function planted(P,a,b){
  const x=P[2*a],X=P[2*b];
  if(x<350||x>700||X<350||X>700)return medianWalk(P,a,b);
  const centre=u=>u<485?-187.1-.021*(u-385):-189.89-.034*(u-518);
  if(Math.abs(P[2*a+1]-centre(x))>1.6||Math.abs(P[2*b+1]-centre(X))>1.6)return false;
  const lo=Math.min(x,X),hi=Math.max(x,X);
  return (lo<425&&hi>384)||(lo<465&&hi>441)||(lo<585&&hi>517)||(lo<671&&hi>617);
}
export class Walks {
  constructor(d,extra){
    // If these assets came from different releases keep only the original
    // walk graph. No per-frame work is needed to join the two districts.
    if(extra&&(extra.base[0]!==d.points.length||extra.base[1]!==d.links.length))extra=null;
    this.pts = undo(d.points,extra?.points); this.spots = undo(d.spots); this.zebra = d.zebra.map(z => z.map(v => v / 10)); const n = (d.links.length+(extra?.links.length||0))/2, A = this.a = new Int32Array(n), B = this.b = new Int32Array(n), first = this.first = new Int32Array(this.pts.length / 2 + 1); this.over = new Uint8Array(n);
    // Temporarily complement the start index of excluded links while building
    // adjacency and spawn cells. Restore it to keep external link IDs stable.
    let a=0,row=0;
    for(const column of extra?[d.links,extra.links]:[d.links]){
      for(let j=0;j<column.length;j+=2){
        const i=row++,v=column[j+1];
        a+=column[j];
        this.over[i]=v & 1;
        A[i]=a;B[i]=a+(v>>1);
        if(!this.over[i]&&planted(this.pts,A[i],B[i])){A[i]=~A[i];continue}
        first[A[i]+1]++;first[B[i]+1]++;
      }
    }
    for (let i = 1; i < first.length; i++) first[i] += first[i - 1]; const at = first.slice(), l = this.links = new Int32Array(n * 2); for (let i = 0; i < n; i++) { if(A[i]<0)continue; l[at[A[i]]++] = i; l[at[B[i]]++] = i; }
    this.cells = new Map(); const P = this.pts; for (let i = 0; i < n; i++) { if(A[i]<0){ A[i]=~A[i]; continue; } if (this.over[i]) continue; const x = (P[A[i] * 2] + P[B[i] * 2]) / 2, z = (P[A[i] * 2 + 1] + P[B[i] * 2 + 1]) / 2, k = Math.floor(x / CELL) * 4096 + Math.floor(z / CELL); this.cells.has(k) ? this.cells.get(k).push(i) : this.cells.set(k, [i]); }
  }
  // Project a shop exit onto a pavement, never onto a crossing. Use the
  // direction along the front of the shop to choose which end to walk to.
  pavement(x,z,dx,dz,city,reach=5) {
    const I=Math.floor(x/CELL), J=Math.floor(z/CELL), p=this.pts;
    let best=reach, exit=null;
    for(let i=I-1;i<=I+1;i++) for(let j=J-1;j<=J+1;j++) {
      const links=this.cells.get(i*4096+j);
      if(!links) continue;
      for(const link of links) {
        let from=this.a[link], to=this.b[link];
        const u=p[to*2]-p[from*2], v=p[to*2+1]-p[from*2+1], l=Math.hypot(u,v);
        if(l<.05) continue;
        const t=Math.max(0,Math.min(1,((x-p[from*2])*u+(z-p[from*2+1])*v)/(l*l)));
        const X=p[from*2]+t*u, Z=p[from*2+1]+t*v, d=Math.hypot(X-x,Z-z);
        if(d>=best) continue;
        let clear=true;
        const steps=reach>5?Math.max(1,Math.ceil(d/.1)):d/.4;
        for(let k=0;k<=steps;k++) {
          const a=k/Math.max(.001,steps), A=x+(X-x)*a, B=z+(Z-z)*a;
          if(reach>5 && (city.roof(A-.12,B)||city.roof(A+.12,B)||city.roof(A,B-.12)||city.roof(A,B+.12))){clear=false;break}
          if(city.clearance(A,B,.36)<(reach>5?.34:.28) || city.roof(A,B) || reach>5 && city.railed(A,B,1.3)) {clear=false;break;}
        }
        if(!clear || !city.open(x,z,X,Z,.16,.2)) continue;
        if(reach>5 && (city.railed(X,Z,1.3)||city.clearance(X,Z,.32)<.28||city.roof(X,Z))) continue;
        const forward=u*dx+v*dz>=0;
        best=d;
        exit={link,from:forward?from:to,to:forward?to:from,s:(forward?t:1-t)*l,X,Z,d};
      }
    }
    return exit;
  }
  /** Some piece of pavement near a point, longer ones more often; -1 if there is none. */
  pick(x, z, r) { const l = this.cells.get(Math.floor(x / CELL) * 4096 + Math.floor(z / CELL)); if (!l) return -1; let best = -1, w = -1; for (let k = 0; k < 5; k++) { const i = l[Math.floor(r() * l.length)], v = this.length(i) * (.3 + r()); if (v > w) { w = v; best = i; } } return best; }
  length(i) { const P = this.pts, a = this.a[i] * 2, b = this.b[i] * 2; return Math.hypot(P[a] - P[b], P[a + 1] - P[b + 1]); }
  /** Puts somebody on a piece, part of the way along. */
  put(q, i, r) { const f = r() < .5; q.link = i; q.from = f ? this.a[i] : this.b[i]; q.to = f ? this.b[i] : this.a[i]; q.s = r() * this.length(i); q.wait = 0; this.aim(q); }
  aim(q) { const P = this.pts, a = q.from * 2, b = q.to * 2, x = P[b] - P[a], z = P[b + 1] - P[a + 1], l = q.len = Math.hypot(x, z) || .01; q.dx = x / l; q.dz = z / l; }
  /** Which way next: mostly straight on, now and then across the road, back only when nothing else is left. */
  next(q, r) {
    const n = q.to, P = this.pts; let best = q.link, w = -1; for (let k = this.first[n]; k < this.first[n + 1]; k++) { const i = this.links[k]; if (i === q.link) continue; const m = this.a[i] === n ? this.b[i] : this.a[i], x = P[m * 2] - P[n * 2], z = P[m * 2 + 1] - P[n * 2 + 1], l = Math.hypot(x, z) || .01, v = 1.3 + (x * q.dx + z * q.dz) / l * .8 + r() * .9 - (this.over[i] ? q.tired ? 1.9 : .55 : 0); if (v > w) { w = v; best = i; } }
    q.from = n; q.to = this.a[best] === n ? this.b[best] : this.a[best]; q.link = best; q.s = 0; this.aim(q); q.wait = this.over[best] ? .01 : 0; q.tired = false;
  }
}
