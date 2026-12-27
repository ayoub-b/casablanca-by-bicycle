"""Mid-distance street relief. Run blender -b -t 2 -P scripts/blender/street_trim.py"""
import os
import sys
import math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from facades import Part, fresh, frame, wall, bake, key, write, crown, straight

def casement():
    p = Part()
    frame(.62, .95, 2.45, p, 1)
    p.box(-.82, .82, 0, .17, .84, .95)
    straight(p, [(u, w * 1.2) for u, w in crown], .82, 2.79)
    key(p, 2.47)
    # The same moulding, scroll brackets and festoon as the close mesh.
    for sign in (-1, 1):
        for z in (.79, 2.75):
            x = sign * .67
            p.box(x-.078, x+.078, 0, .152, z-.04, z+.061)
            p.box(x-.055, x+.055, 0, .096, z-.209, z-.04)
    def drape(t):
        return .54 + .17*t*t + .014*math.cos(17*t)
    for k in range(12):
        t = k/6-1
        p.grid([[ (.42*u, .061, drape(u)+dz) for u in (t,t+1/6)] for dz in (-.03,.03)])
    for k in (-1, 0, 1):
        x = .42*k
        p.box(x-.041, x+.041, 0, .079, drape(k)-.062, drape(k)+.067)
    return bake(p, wall(1.3, 0, 3.2, .62, .95, 2.45), 40)

def louvres():
    p = Part()
    p.paint((1,1,1), 1)
    for k in (-1, 1):
        x = k*1.037
        p.box(x-.283, x+.283, .01, .043, .93, 2.47)
        for z in (.985, 1.70, 2.415):
            p.box(x-.283,x+.283,.04,.08,z-.045,z+.045)
        for j in range(24):
            if j in (11,12): continue
            z=1.04+j*.055
            p.grid([[(x+dx,y,z+h) for dx in (-.226,.226)] for h,y in ((0,.074),(.044,.045))])
    return bake(p,wall(1.6,.4,3),40,.7)

fresh(24)
Part.plain=True
write('assets/street-trim.bin',{'window':casement(), 'shutters':louvres()})
