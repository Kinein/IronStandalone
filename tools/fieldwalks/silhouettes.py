"""Game-distance meshes, in metres. Windows, chimney stacks, oak forks and
the spaces between them are kept at the same heights as the close models.
These use the same material and painted lighting passes as the originals.
"""
from math import cos, sin, pi
import build as b
from build import (at, chain, loft, plank, pick, polygon, rand, relief, beam,
                   rod, leafblade, rgb)
from horizons import asset, TRIM
from studies import BARK, LIME, STONE, WOOD


def crown(c,p,r,depth=.68,span=.86,n=6):
    x,y,z=p
    loft(c,[(x,y-r*depth,z,r*.52,r*.61*span),
            (x+.04*r,y,z,r,r*span),
            (x-.04*r,y+r*depth,z,r*.61,r*.59*span)],n,.19,shade=.177)


def house(town):
    name="FarWardHouse" if town else "FarCottage"
    with asset(name,213 if town else 221,-96,WOOD,.168) as surface:
        x,h,z,peak=(2.308,4.116,2.1,6.42) if town else (2.99,3.49,2.54,6.01)
        with surface(LIME):
            plank('c59877' if town else 'efd2a2',0,h*.5,0,x*2,h,z*2)
            relief('b68570' if town else 'e6c594',[(-x,h),(x,h),(0,peak)],0,z*2)
        with surface(STONE):
            plank('726172' if town else '897059',0,-.806 if town else -.297,0,x*2+.119,
                  2.67 if town else 1.77,z*2+.117)
        for side in (-1,1):
            with at(side*(1.247 if town else 1.721),5.28 if town else 4.862,0,
                    roll=-side*(.773 if town else .702)):
                with surface(STONE):
                    plank('405079' if town else 'b54e24',0,.042,0,
                          3.821 if town else 4.581,.268,z*2+.967)
                for k in (-1,1):
                    plank('683d2b',0,-.081,k*(z+.477),3.94 if town else 4.622,.273,.163)
        plank('765566' if town else 'a44c27',0,peak+.193,0,.387,.224,z*2+.995)
        plume=-1.308 if town else -1.413
        plank('725763' if town else 'a18565',plume,5.69,-1.23,.717,2.337,.716)
        plank('907675' if town else 'cfa686',plume,6.793,-1.23,.892,.259,.852)
        for k in range(4):
            w=x if k%2==0 else z
            with at(yaw=k*pi/2),at(z=z if k%2==0 else x):
                for v in ([.531,2.418,h] if town else [.647,h]):
                    plank(TRIM,0,v,.034,w*2+.19,.157,.241)
                for s in (-1,1):
                    plank(TRIM,s*(w-.103),h*.5,.014,.167,h,.184)
                    for yc in ([1.476,3.217] if town else [1.966]):
                        u=s*(1.354 if town else 1.761)
                        plank('3e2e38',u,yc,.04,.858,1.161,.193)
                        plank(('ffc863' if k!=3 or yc<2 else '855656') if town else '876347',
                              u,yc,.146,.659,.948,.051)
                        plank(TRIM,u,yc,.189,.069,1.,.04)
                    if k%2:
                        beam(TRIM,(.674*s,h-.095,.067),(1.682*s,h-1.449,.067),.109)
                    else:
                        beam(TRIM,((w-.434)*s,h+.048,.076),(0,peak-.104,.076),.13)
                if k%2==0:
                    u=0 if town else .898
                    plank('69412f',u,1.08,.12,1.237,2.16,.245)
                    plank(TRIM,u,2.156,.354,1.78,.174,.973)
                    plank('583337',0,h+.803,.074,.903,1.227,.201)
                    plank('ffce71' if town else '794f2e',0,h+.825,.196,.671,.913,.093)
                    plank(TRIM,0,h+.835,.248,.076,.941,.044)


def ward():
    with asset('FarWardWall',213,-90,STONE):
        plank('756576',0,-.822,0,4.004,5.771,.919)
        for y in (.233,1.982):
            plank('af9684',0,y,0,4.017,.104,1.176)
        for x in (-1.65,-.557,.557,1.65):
            plank('99817f',x,2.275,0,.641,.572,1.114)
    with asset("FarLantern",219,-90,WOOD,.05):
        for s in (-1,1):
            plank('a75823',0,s*.269,0,.48,.082,.48)
            for k in (-1,1):
                plank('58372b',s*.187,0,k*.187,.043,.514,.043)
        loft('a0612f',[(0,.31,0,.339,.339),(0,.439,0,.111,.111)],4,phase=pi/4)
    with asset("FarCypress",222,-89,BARK,.091) as surface:
        rod('674438',(0,-.621,0),(0,4.774,0),.224,.073)
        with surface(LIME):
            loft('345948',[(0,.58,0,.38,.48),(-.082,1.957,0,.92,.88),
                           (.025,3.765,.147,.611,.617),(-.074,5.945,.092,.057,.063)],7,.111)
            for i in range(7):
                with at(yaw=i*2.39):
                    s=.563-.032*i
                    loft(pick(('345d43','387054','326452')),[(0,.861+i*.476,.613,s*.67,s*.63),
                         (0,1.646+i*.484,.543,s,s),(0,2.803+i*.403,.601,.06,.073)],5,.162)


def thickets():
    with asset("FarHedgerow",214,-83,ao=.077):
        for q in range(5):
            crown(pick(('6e872e','8b9b33','637922')),(q*.661-1.32,.19,rand(-.31,.28)),.762,.666)
    with asset("FarSpelt",219,-83,ao=0):
        for i in range(20):
            x=rand(-1.087,1.088)
            y=rand(.671,1.187)
            z=rand(-.71,.69)
            with at(x,0,z,yaw=2.39*i):
                c=pick(('d29b33','ffce57','f8cd51','efb338'))
                polygon(c,(-.251,-.181,0),(.116,-.18,.087),(.126,y,.054))
                polygon(rgb(c,1.21),(.119,.471,.111),(.218,y+.081,.25),(.032,y-.292,.056))
    with asset("FarBankStone",225,-83,STONE,.078):
        loft('655b4e',[(.06,-.77,0,.629,.55),(0,-.041,.17,1.056,.764),
                       (-.156,.527,.245,.746,.61),(-.367,.774,0,.321,.377)],7,.24,shade=.177)
    with asset("FarHaircap",221,-83,LIME,.094):
        for i in range(7):
            a=i*2.39
            r=.192*i**.5
            crown(pick(('6f8e2b','8eab35','a1a631')),(r*cos(a),.105-r*.156,r*sin(a)),.347,.614,.877,5)
    with asset("FarMercyBell",223,-83,LIME,.088):
        for i in range(4):
            with at(yaw=i*2.39,scale=rand(.791,1.123)):
                chain('7e973d',[(0,0,0),(.25,.55,0),(.27,1.172,0)],[.021,.014,.006],4)
                for j in range(3):
                    crown(pick(('b74377','9b54a3','e283aa','a05094')),
                          (.256,.635+.181*j,0),.141-.021*j,1.267,.941,4)
        for i in range(6):
            with at(yaw=i*2.39):
                leafblade('60913e',(0,0,0),(.195,.289,.207),.137)
    with asset("FarRoyalFern",228,-83,LIME,.11):
        for i in range(10):
            with at(yaw=i*2.39):
                d=rand(.491,1.082)
                h=rand(.554,1.46)
                leafblade(pick(('526822','88a332','99b035')),(0,-.066,0),(.093,h*.693,d),.162,
                          bend=(0,.343,.095))
    with asset("FarLicoriceFern",231,-83,LIME,.076):
        for i in range(12):
            with at(yaw=pi*(i%2)+rand(-.462,.491)):
                leafblade(pick(('78943b','648127','a7bd43')),(0,.043,0),(rand(.62,1.267),-rand(.54,1.536),.131),
                          .182,(0,.05,.97),(.136,.51,.047))


def build():
    b.group("19 · Across the valley")
    house(False)
    house(True)
    ward()
    thickets()
    oaks()


# Collect the structural lines while modelling each oak. Capture these
# after the parent transformation so a fork cannot jump when the mesh swaps.
woods = {name:([],[]) for name in ("WindOak","WaysideOak","HillOak")}


def oak_line(points,radii):
    name=b.part.removeprefix('Draft ')
    if name in woods and max(radii)>=.092:
        woods[name][0].append(([b.basis@b.V(p) for p in points],radii))


def oak_tip(p,r,light):
    name=b.part.removeprefix('Draft ')
    if name in woods:
        woods[name][1].append((b.basis@p,r,light))


def oaks():
    for idx,(name,(limbs,tips)) in enumerate(woods.items()):
        assert limbs and tips, name
        high=name=="HillOak"
        with asset("Far"+name,213+idx*12,-72,BARK,.16) as surface:
            for pts,rs in limbs:
                chain('68412e',pts,rs,6 if max(rs)>.34 else 4)
            with surface(LIME):
                for i,(p,r,t) in enumerate(tips):
                    c='56732a' if t<.466 else '83902c' if t<.712 else 'afb038'
                    if high:
                        # Keep the gaps between branches even on the ridge.
                        x,y,z=p
                        loft(c,[(x,y-r*.35,z,r*.519,r*.414),(x+.142*r,y,z,r,.874*r),
                                (x+.126*r,y+r*.382,z,.562*r,.412*r)],4,.23,shade=.207)
                    else:
                        crown(c,p,r,.528,.93)
                        a=i*2.39
                        crown('46632c',p+b.V((.667*r*cos(a),-.28*r,.691*r*sin(a))),r*.716,.534,.966,5)
                        crown('d0bf35' if t>.686 else 'a7aa32',
                              p+b.V((-.268*r*cos(a),.413*r,-.236*r*sin(a))),r*.591,.58,.82,5)
