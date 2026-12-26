"""Append southern districts to the original centre + CIL extract (abeb020).
Run from repo root with shapely 2 and pyosmium, passing a Geofabrik Morocco
.osm.pbf and a scratch folder. Follow with walks.mjs, skyview.mjs, daylight.mjs.
The new graph shares indices with the old graph at the Overture/OSM boundary.
"""
from pathlib import Path
import math, json, re, sys, random
from collections import Counter,defaultdict
from shapely import STRtree
from shapely.geometry import LineString,Polygon,Point,box
from shapely.geometry.polygon import orient

scratch=Path(sys.argv[2])
local=scratch/'local.json'
if not local.is_file():
    import osmium
    class Read(osmium.SimpleHandler):
        def __init__(self):
            super().__init__()
            self.nodes=[]
            self.ways=[]
        def node(self,n):
            if not n.tags or not inside(n.location): return
            t=dict(n.tags)
            if set(t).intersection(['name','name:fr','shop','amenity','place','highway','natural']):
                self.nodes.append([n.id,t,coord(n.location)])
        def way(self,w):
            if len(w.nodes)>1 and w.nodes[0].location.valid() and inside(w.nodes[0]):
                self.ways.append([w.id,dict(w.tags),[coord(n) for n in w.nodes if n.location.valid()]])
    def coord(n):return [round(n.lon,7),round(n.lat,7)]
    def inside(n):return -7.660<n.lon<-7.545 and 33.495<n.lat<33.587
    reader=Read()
    reader.apply_file(sys.argv[1],locations=True,idx='sparse_mem_array')
    local.write_text(json.dumps([reader.nodes,reader.ways],ensure_ascii=False))
nodes,ways=json.loads(local.read_text())
base=Path(sys.argv[3] if len(sys.argv)>3 else 'data')
data=json.loads((base/'city.json').read_text())
data['southStart']={'trees':len(data['trees']),'edges':len(data['edges']),'green':len(data['ground']['green'])}
places=json.loads((base/'places.json').read_text())
assert len(data['areas'])==2, 'start from the two-district data'
kx=111320*math.cos(math.radians(33.595))
def pt(p):return round((p[0]+7.62)*kx,1),round((33.595-p[1])*110920,1)
def enc(seq):
    x=z=0
    out=[]
    for a,b in seq:
        X,Z=round(10*a),round(10*b)
        if not out or (x,z)!=(X,Z):out.extend([X-x,Z-z])
        x,z=X,Z
    return out
def dec(seq):
    x=z=0
    for a,b in zip(seq[::2],seq[1::2]):
        x+=a;z+=b
        yield (x/10,z/10)
def new(x,z):
    return -2320<x<3090 and 2218<z<7300 and (x>-835 or z>4437)
def villa(x,z):return -1740<x<510 and z>4530 or -2040<x<-1130 and z>6080
def label(t):
    n=t.get('name','')
    fr=t.get('name:fr') or re.sub('[^0-9A-Za-zÀ-ÿ .’\'()&-]','',n).strip()
    ar=t.get('name:ar') or re.sub('[^ ؀-ۿ]','',n).strip()
    return fr,ar

kinds={'trunk':0,'primary':0,'secondary':1,'tertiary':2,'residential':3,'unclassified':3,'living_street':4,'service':4,'pedestrian':5,'cycleway':6,'footway':6,'path':6}
ns=list(dec(data['nodes']));origin=len(ns)
idx={p:i for i,p in enumerate(ns)}
names={tuple(n):i for i,n in enumerate(data['names'])}
tree=STRtree([Point(p) for p in ns])
roads=[];counts=Counter();houses=[];reserved=[];points=[]
for id,t,line in ways:
    xy=[pt(p) for p in line]
    if len(xy)<2:continue
    h=t.get('highway','').replace('_link','')
    if h in kinds and not t.get('tunnel') and t.get('access') not in ('private','no') and t.get('footway')!='sidewalk' and t.get('service') not in ('parking_aisle','driveway') and any(new(*p) for p in xy):
        k=kinds[h]
        if k>=5 and LineString(xy).length<10:continue
        one=t.get('oneway') in ('yes','1','-1') or t.get('junction')=='roundabout'
        if t.get('oneway')=='-1':xy.reverse()
        w=[13,11,8.5,6.6,4.6,4.4,2.4][k]
        if one:w*=.69 if k<3 else .85
        roads.append((k,w,int(one),label(t),xy))
        counts.update(set(xy));counts.update([xy[0],xy[-1]])
        continue
    if xy[0]!=xy[-1] or len(xy)<4:continue
    p=Polygon(xy)
    x,z=p.centroid.coords[0]
    if not new(x,z) or p.area<10 or not p.is_valid:continue
    p=orient(p.simplify(.32),1)
    if t.get('building') and t['building'] not in ('roof','construction','no'):
        houses.append((id,t,p))
        if t.get('name'):points.append((t,(x,z)))
    else:
        key='green' if t.get('leisure') in ('garden','park') or t.get('landuse') in ('grass','forest','recreation_ground') else 'pitch' if t.get('leisure')=='pitch' else 'parking' if t.get('amenity')=='parking' else 'pool' if t.get('leisure')=='swimming_pool' else None
        if key:
            data['ground'][key].append([enc(list(p.exterior.coords)[:-1])])
            reserved.append(p)
        if t.get('amenity') in ('school','university','college','hospital','grave_yard'):
            reserved.append(p)
            points.append((t,(x,z)))
joints=set()
def node(p):
    if p in idx:return idx[p]
    x,z=p
    if z<2350 or abs(x+835)<145 and z<4540 or x<-835 and z<4590:
        i=int(tree.nearest(Point(p)))
        if math.dist(ns[i],p)<(3 if new(x,z) else 18):
            idx[p]=i;joints.add(i);return i
    idx[p]=len(ns);ns.append(p)
    return idx[p]
lines=[];forest=[]
for k,w,one,name,xy in roads:
    start=0
    for end in range(1,len(xy)):
        if counts[xy[end]]<2:continue
        part=xy[start:end+1];start=end
        if not any(new(*p) for p in part):continue
        if any(z>7370 or x>3200 or x<-2420 or z<1950 for x,z in part):continue
        a=node(part[0]);b=node(part[-1])
        if (a<origin and b<origin) or a==b:continue
        if any(i>=origin and not new(*ns[i]) and (ns[i][1]<2200 or ns[i][0]<-855 and ns[i][1]<4390) for i in [a,b]):continue
        path=LineString([ns[a],*part[1:-1],ns[b]]).simplify(.22)
        if path.length<.65:continue
        side=[2.6,2.4,2.1,1.8,1.1,0,0][k]
        if name not in names:names[name]=len(names);data['names'].append(list(name))
        data['edges'].append([a,b,k,round(w*10),round(side*10),one,names[name],enc(path.coords)])
        lines.append((path,k,w,side))
        forest.append(path.buffer(min(3.2,w*.48),quad_segs=2))
data['nodes']=enc(ns)
print('New edges, existing junctions',len(lines),len(joints),flush=True)
rng=random.Random(149)
occupied=[];extra=[];mapped=0
roadtree=STRtree(forest)
def store(p,h,style,seed):
    out=enc(list(orient(p,1).exterior.coords)[:-1])
    if len(out)>=6:
        extra.append([round(h*10),style,seed,[out]]);occupied.append(p)
for id,t,p in houses:
    x,z=p.centroid.coords[0];a=p.area
    if a<24:continue
    nearby=roadtree.query(p,predicate='intersects')
    for j in nearby:
        p=p.difference(forest[j])
        if p.geom_type!='Polygon' or p.is_empty:break
    if p.is_empty or p.geom_type!='Polygon' or p.area<20:continue
    # Keep one- and two-storey garden homes distinct from attached blocks.
    public=t.get('building') in ('school','retail','commercial','mosque','apartments','hospital')
    mode=5 if villa(x,z) and not public and a<560 else 4 if a>2400 or t.get('building') in ('industrial','warehouse') else 2
    fl=t.get('building:levels','')
    height=3.2*(min(20,int(fl)) if fl.isdigit() else rng.choice([2,3,3,3,4] if z>4500 else [3,4,4,5,5]))+.7
    if mode==4:height=9
    if id in (419589721,208356597):mode=4;height=11.2
    if id==229673816:mode=3;height=27
    store(p.simplify(.28),height,mode,rng.randrange(256))
mapped=len(extra)
# Fill missing residential frontages only. Test lots against the actual road
# reserve, mapped footprints, civic land and every previously committed lot.
corridors=[p.buffer(w/2+side-.15,quad_segs=2) for p,k,w,side in lines]
index=STRtree(occupied+reserved+corridors+[box(-2020,5495,-1780,5683),box(2330,3550,2540,3840)])
cells=defaultdict(list)
def keys(p):
    x,z,X,Z=p.bounds
    for i in range(math.floor(x/32),math.floor(X/32)+1):
        for j in range(math.floor(z/32),math.floor(Z/32)+1):yield i,j
def free(p):
    return not len(index.query(p,predicate='intersects')) and not any(g.intersects(p) for k in keys(p) for g in cells[k])
for path,k,w,side in sorted(lines,key=lambda a:a[1]):
    if k>4 or path.length<18:continue
    x,z=path.interpolate(.5,normalized=True).coords[0]
    v=villa(x,z) and k>=2
    step=26 if v else (12.6 if z>4500 and x>500 else 19)
    n=max(1,int(path.length/step))
    for sign in (-1,1):
        for j in range(n):
            dist=path.length*(j+.5)/n
            a,b=path.interpolate(dist-.5).coords[0],path.interpolate(dist+.5).coords[0]
            dx,dz=b[0]-a[0],b[1]-a[1]
            x,z=(a[0]+b[0])/2,(a[1]+b[1])/2
            if not new(x,z) or dx*dx+dz*dz<.97:continue
            def offset(l,r):return x+dx*l-sign*dz*r,z+dz*l+sign*dx*r
            r=w/2+side+(.45 if not v else 6)
            half=rng.uniform(6,8) if v else min(path.length/n/2-.16,11)
            d=rng.uniform(10.5,15)
            p=Polygon([offset(-half,r),offset(half,r),offset(half,r+d),offset(-half,r+d)])
            if free(p):
                for key in keys(p):cells[key].append(p)
                store(p,6.4 if v else rng.choice([7.4,10.6,10.6,13.8,17]),5 if v else 2,rng.randrange(256))
print('New mapped buildings, modelled infill',mapped,len(extra)-mapped,flush=True)
# Preserve IDs used by the hand-modelled centre. Southern walls and gates
# run parallel to a nearby street and leave the sidewalk unobstructed.
data['south']=extra
buildings=STRtree(occupied)
streets=STRtree([p for p,k,w,side in lines])
plants=[[] for i in range(9)]
gardenWalls=[]
for path,k,w,side in lines:
    if k>4:continue
    for sign in [-1,1]:
        last=None
        for i in range(1,int(path.length//2)):
            x,z=path.interpolate(2*i).coords[0]
            if not villa(x,z):continue
            a,b=path.interpolate(2*i-.5).coords[0],path.interpolate(2*i+.5).coords[0]
            dx,dz=b[0]-a[0],b[1]-a[1]
            nx,nz=-sign*dz,sign*dx
            r=w/2+side+.28
            P=x+nx*r,z+nz*r
            valid=False
            if k>=2 and not len(buildings.query(Point(P),predicate='dwithin',distance=.65)):
                home=buildings.nearest(Point(x+nx*(r+8),z+nz*(r+8)))
                valid=extra[home][1]==5 and occupied[home].distance(Point(P))<17 and not len(index.query(Point(P),predicate='intersects'))
            if valid:
                if last:
                    seg=LineString([last,P])
                    if seg.length<2.8 and not len(index.query(seg,predicate='intersects')):run.append(P)
                    else:valid=False
                else:run=[P]
            if last and (not valid or i==int(path.length//2)-1 or len(run)>12):
                if len(run)>2:gardenWalls.append(run)
                valid=False
            last=P if valid else None
            if valid and rng.random()<.54:
                d=rng.uniform(.8,2.5)
                p=x+nx*(r+d),z+nz*(r+d)
                if not len(buildings.query(Point(p),predicate='dwithin',distance=.85)):
                    plants[rng.choice([0,1,1,2,3,4,5,6,6,7,8])].append(p)
for r in gardenWalls:
    seed=rng.randrange(256)
    if len(r)>6:
        i=rng.randint(1,len(r)-4)
        for tag,l in [(0,r[:i+1]),(2,r[i:i+3]),(0,r[i+2:])]:
            data['walls'].append([tag,enc(LineString(l).simplify(.07).coords),seed])
    else:data['walls'].append([0,enc(LineString(r).simplify(.07).coords),seed])
x=z=X=Z=0
for i,old in enumerate(data['garden']):
    start=(x,z)
    x+=sum(old[::2]);z+=sum(old[1::2])
    if old:
        old[0]+=start[0]-X;old[1]+=start[1]-Z
        X,Z=x,z
    for a,b in plants[i]:
        A,B=round(a*2),round(b*2)
        old.extend([A-X,B-Z]);X,Z=A,B
print('Garden frontages, plants',len(gardenWalls),sum(map(len,plants)),flush=True)
for id,t,p in nodes:
    x,z=pt(p)
    if not new(x,z):continue
    if t.get('highway') in ['traffic_signals','crossing','bus_stop']:
        key={'traffic_signals':'signals','crossing':'crossings','bus_stop':'stops'}[t['highway']]
        data[key].append([round(x*10),round(z*10)])
    if t.get('natural')=='tree' and streets.geometries[streets.nearest(Point(x,z))].distance(Point(x,z))>5:
        data['trees'].append([round(x*10),round(z*10)])
    points.append((t,(x,z)))
seen=set()
for t,(x,z) in points:
    name=label(t)[0] or label(t)[1]
    kind={'school':'school','university':'school','college':'school','cafe':'cafe','restaurant':'eat','hospital':'health','place_of_worship':'mosque'}.get(t.get('amenity'))
    if t.get('shop') in ('supermarket','mall','department_store'):kind='shop'
    if t.get('tourism')=='hotel':kind='hotel'
    if 'Technopark' in name:kind='office'
    if not kind or 'marjane' in name.lower() or not 3<len(name)<51 or re.search('[0-9]{5}',name):continue
    key=(name,round(x/250),round(z/250))
    if key in seen:continue
    seen.add(key)
    places['list'].append([name,places['kinds'].index(kind),round(x),round(z)])
print('Named public places',len(seen))
data['source']+=' + OpenStreetMap contributors via Geofabrik Morocco (2026-12-25, ODbL)'
data['areas'].extend([[-835,2130,3090,7300],[-2320,4360,3090,7300]])
data['bounds']=[-5054,-2218,3138,7406]
for name,obj in [('city',data),('places',places)]:
    Path('data/'+name+'.json').write_text(json.dumps(obj,separators=(',',':'),ensure_ascii=False))
