"""Freestanding lengths of riven oak and the exposed lip of the quarry.
Coordinates are local metres, +Y up, +Z towards the approach.
"""
from math import cos, sin, tau, pi
from craft import (b, asset, HOLLOW, at, plank, loft, rod, finish, chain,
                   pick, rand, rgb, WOOD, STONE, LIME, MOSS)

# Show how the ends fit. The gallery holds only one of each piece.
axes={'Fold bars':(-3.91,-14.86,0),'Fold post':(-5.81,-14.86,0),
      'Slate scarp':(2.03,-17.1,.18)}


def hew(c, sections, across=False):
    """Octagonal cut with narrow adzed edges and a clear upper face."""
    b.lookup.clear()
    rows=[]
    for u,x,z,w,d,k in sections:
        ring=[(-w+k,-d),(-w,-d+k),(-w,d-k),(-w+k,d),
              (w-k,d),(w,d-k),(w,-d+k),(w-k,-d)]
        row=[(u,x+a,z+h) if across else (x+a,u,z+h) for a,h in ring]
        if rows:
            for i in range(8):
                step=(.71,.78,.88,.92,1.14,1.27,1.19,.96)[i] if across else (1.12,1.01,.92,1.14,.91,.86,1.11,.94)[i]
                b.polygon(rgb(c,step),rows[-1][i],rows[-1][i-1],row[i-1],row[i])
        rows.append(row)
    b.polygon(rgb(c,.82),*rows[0])
    b.polygon(rgb(c,1.18),*reversed(rows[-1]))


def fencing(study):
    with asset('Fold bars',HOLLOW,'3.8 m between post centres. Fit a separate upright at each joint.',WOOD,.09):
        # The lower course has a long bow, the upper one a split along
        # its waney edge. The post hides the tenons even on a grade.
        for j,c in enumerate(('965e39','ae7246')):
            h=.51+.654*j
            profile=[]
            for i,x in enumerate((-1.87,-1.621,-1.189,-.416,.116,.742,1.225,1.704,1.87)):
                y=h-.052*cos(x*1.383+j*.79)+.014*sin(i*1.58+.4)
                profile.append((x,y,.019*sin(x*2+j),.094+rand(-.006,.018),.072+rand(-.006,.005),.023))
            hew(c,profile,True)
            if study: continue
            # One long darker check and a section of exposed heartwood.
            for face in (-1,1):
                side=1 if j else -1
                chain('663922',[(side*1.67,h+.027,face*.077),(side*1.212,h+.008,face*.085),
                       (side*.802,h+.012,face*.073)],[.006,.015,.0018],5)
                rod('ce9257',(-1.568,h+.052,face*.076),(-.642,h+.031,face*.062),.012,.003,5)

    with asset('Fold post',HOLLOW,'Upright on the joint. Turn the band towards the pasture.',WOOD,.118):
        # A broad shoulder and a hatchet point. Keep the end grain pale.
        hew('8b512d',[(-.413,0,0,.148,.161,.029),(.154,0,.008,.156,.154,.034),
             (.722,.011,.006,.136,.14,.026),(1.267,.018,-.012,.145,.139,.032),
             (1.419,.024,-.009,.143,.138,.038),(1.516,.035,-.007,.106,.106,.028)])
        hew('c38c55',[(1.514,.035,-.007,.107,.107,.028),(1.533,.033,-.006,.099,.102,.03)])
        if not study:
            with finish(surface='iron'):
                hew('665347',[(1.303,.02,-.011,.148,.143,.032),
                     (1.315,.021,-.011,.159,.153,.033),(1.373,.023,-.01,.159,.153,.033),
                     (1.383,.023,-.009,.15,.142,.033)])
                for h in (.552,1.189):
                    for s in (-1,1):
                        rod('4a4140',(.013,h,.116*s),(.013,h,.167*s),.051,.045,9)
                        rod('ba9268',(.013,h,.162*s),(.013,h,.18*s),.034,.024,8)
            rod('613420',(.007,.062,.157),(.04,.375,.145),.018,.006,5)


def ledge(study):
    # A single connected geological direction. Separate closed stone
    # courses overlap below the breaks. No loose scree in the walking lane.
    with asset('Slate scarp',HOLLOW,'Broken stratified cliff. Bury below the lowest lip and expose the long side.',STONE,.182):
        for j,(x,z,w,d,h,tilt) in enumerate((
              (-2.46,-.283,1.635,1.28,3.682,.219),(-.27,-.63,1.933,1.626,5.194,-.087),
              (2.24,-.361,1.846,1.447,4.421,.163),(2.968,.568,1.191,.917,2.658,-.111),
              (-1.463,.716,1.606,.837,2.611,.094))):
            with at(x,0,z,roll=-.067,yaw=tilt):
                shade=pick(('746f73','766a68','736362','716a65','857770'))
                # Preserve one strong face across the courses, split the
                # silhouette at the upper arris and weather it into the turf.
                for k,(lo,hi,r) in enumerate(((-1.321,.437,1.12),(.356,.787,1.005),(.713,1,.933))):
                    base=lo*h if k else lo
                    y=h*hi
                    b.lookup.clear()
                    a=rand(-.12,.12)
                    edge=[(-.86,-.66),(-1,-.28),(-.962,.363),(-.646,.832),
                          (-.173,.987),(.381,.926),(.812,.741),(1,.269),
                          (.853,-.68),(.522,-.857),(-.427,-.91)]
                    for l,(v,t) in enumerate(((base,.89),(base+.138,1.),(y-.203,1.044),(y,.91))):
                        row=[]
                        for i,(u,p) in enumerate(edge):
                            dx=u*w*r*t+rand(-.046,.046)+a
                            dy=v+u*.16+p*.059+.067*sin(i*3+.68*j+k)
                            dz=p*d*r*t+rand(-.046,.046)-.206*k
                            row.append((dx,dy,dz))
                        if l:
                            b.join(rgb(shade,(.78,.926,1.03,1.18)[l]),prev,row,.052,False)
                        else:
                            b.polygon(rgb(shade,.61),*reversed(row))
                        prev=row
                    b.polygon(rgb(shade,1.173),*row)
                if study: continue
                with finish(LIME):
                    loft(pick(MOSS),[(0,h-.142,-.41,w*.913,d*.91),(.014,h+.061,-.424,w*.803,d*.744),
                         (-.078,h+.177,-.394,w*.64,d*.608)],11,.094,.026)
                for k in range(2 if j in (0,1) else 1):
                    with at((.382-.875*k)*w,h*(.45+.168*k),d*.848,roll=.1):
                        loft(pick(('938274','796c69','6e6561')),[(0,-.644,.01,w*.271,.231),
                             (-.037,-.18,.182,w*.314,.289),(-.015,.043,.169,w*.299,.247),
                             (.011,.144,.082,w*.236,.192)],7,.088,.415)


def build(study):
    fencing(study)
    ledge(study)
