"""West lookout, Bellhaven high crossing. See concepts/west-spur.jpg.
All measurements are in metres. The equator turns about the tilted brass axle.
"""
from math import cos, sin, tau, pi

import build as b
from build import (V, at, rand, pick, rgb, polygon, join, rod, plank, loft,
                   chain, relief, oval, diamond, beam)
from studies import STONE, WOOD, arc, crest, pin
from waymarks import FIR, DARK, GOLD, BRASS, BLUE, LIGHT, OAK, SLATE, roof_course
from horizons import asset

LIMESTONE=('bf9b84','bc998b','aa9090','b08a80','9d8382','b49889')
CAP='d8b397'
SHADOW='866c79'
LAPIS='1c3166'
PEARL='ffe19a'
PIVOT=3.618


def hoop(c,z,r,width,depth,n):
    b.lookup.clear()
    rows=[]
    for j in range(n):
        t=tau*j/n
        rows.append([V((sin(t)*(r+u),cos(t)*(r+u),z+v))
                     for u,v in ((-width*.5,-depth*.5),(width*.5,-depth*.5),
                                 (width*.5,depth*.5),(-width*.5,depth*.5))])
    for j,row in enumerate(rows):
        join(c,rows[j-1],row,.027,False)


def compass():
    # Bed the inlay in a ring of setts. All rays meet the same centreline.
    with asset("WindRose",199,-86,STONE,.077):
        loft('53495d',[(0,-.183,0,4.274,4.274),(0,.006,0,4.267,4.267)],48)
        for i in range(24):
            with at(yaw=tau*i/24):
                for a,d in ((1.681,2.382),(2.393,3.719),(3.748,4.17)):
                    c=pick(('55516c','444760','584962','3a4262'))
                    left=.0013
                    right=tau/24-.0013
                    mid=(left+right)*.5
                    ring=[V((sin(t)*r,.024,cos(t)*r)) for t,r in [
                        (left,a),(left,d),(mid,d),(right,d),(right,a),(mid,a)]]
                    join(c,[v-V((0,.047,0)) for v in ring],ring)
                if i%3:
                    with at(0,.042,3.737,pitch=-pi/2):
                        diamond(GOLD,0,0,0,.063)
        for r,w in ((2.375,.027),(3.736,.063),(4.187,.026)):
            with at(pitch=-pi/2):
                hoop(BRASS,.026,r,w+.02,.011,96)
                hoop(GOLD,.034,r,w,.011,96)
        for j in range(16):
            d=4.104 if j%4==0 else 3.57 if j%2==0 else 2.946
            x=.274 if j%4==0 else .19 if j%2==0 else .13
            with at(yaw=j*tau/16):
                p=(0,.053,d)
                q=(0,.054,2.49)
                for k in (-1,1):
                    edge=(x*k,.036,2.54)
                    polygon(GOLD if k<0 else BRASS,p,edge,q)
                    polygon(LIGHT if k<0 else GOLD,(0,.037,2.095),edge,q)
                if j%4==0:
                    with at(0,.048,3.242,pitch=-pi/2):
                        diamond(PEARL,0,0,0,.067)


def pedestal():
    with asset("WestDial",199,-75,STONE,.174):
        # Coursed drums, staggered so the courses bridge the radial joints.
        for i,r in enumerate((2.01,1.681,1.367)):
            with at(0,.036+.133*i,0,yaw=.17*i):
                loft(SHADOW,[(0,-.08,0,r-.044,r-.044),(0,.125,0,r-.045,r-.045)],32)
                for j in range(18):
                    b.lookup.clear()
                    c=pick(LIMESTONE)
                    v=j*tau/18+.003
                    w=(j+1)*tau/18-.003
                    for n,(h,d) in enumerate(((0,r-.021),(.113,r),(.136,r-.018))):
                        row=[V((sin(t)*radius,h,cos(t)*radius)) for t,radius in (
                            (v,d),(v,r-.451),(w,r-.451),(w,d),((w+v)/2,d))]
                        if n:
                            join(rgb(c,.82+.143*n),last,row,cap=False)
                        last=row
                    polygon(rgb(c,1.21),*row)
        # Recessed ogees, one per bay in the pedestal.
        for c,h,u,a,d in ((CAP,.413,.531,.932,.946),(SHADOW,.521,.61,.877,.811),
                           ('b7927c',.588,1.223,.856,.703),(CAP,1.213,1.296,.789,.794),
                           (SHADOW,1.287,1.35,.719,.765),(CAP,1.334,1.396,.812,.811)):
            loft(c,[(0,h,0,a,a),(0,u,0,d,d)],8,phase=pi/8)
        for i in range(8):
            with at(yaw=i*pi/4):
                if i%4==0:
                    with at(0,.916,.743,pitch=-.235):
                        plank('aa7861',0,0,0,.551,.508,.113,.034)
                        crest(0,.025,.089,.256)
                else:
                    with at(0,.829,.762,pitch=-.204):
                        plank('766172',0,0,0,.403,.421,.064,.061)
                        arc(CAP,0,.082,.026,.206,.051,.098,-.08,pi+.08)
                        for s in (-1,1):
                            plank('cfac99',.209*s,-.062,.021,.058,.33,.079,.011)
                beam(CAP,(.293,1.248,.651),(.334,.621,.794),.051)
        # Solid spindle, hollow outer frame.
        for i,(h,r) in enumerate(((1.378,.577),(1.468,.483),(1.56,.372),(1.696,.229),
                                  (1.846,.14),(1.986,.124),(2.13,.207),(2.207,.11))):
            if i:
                rod(BRASS if i%2 else GOLD,(0,t,0),(0,h,0),d,r,20)
                rod(LIGHT,(0,h-.021,0),(0,h+.016,0),r+.027,r,20)
            t,d=h,r
        for j in range(4):
            with at(yaw=j*pi*.5):
                line=[(0,1.607,0),(.134,1.73,0),(.207,1.917,0),
                      (.329,2.004,0),(.418,1.961,0),(.392,1.869,0),(.338,1.877,0)]
                chain(GOLD,line,[.071,.06,.053,.041,.039,.028,.021],7)
                oval(LIGHT,*line[-1],.043,n=6)
        with at(0,PIVOT,0):
            hoop(GOLD,0,1.491,.053,.079,64)
            hoop(LIGHT,.036,1.491,.027,.016,64)
            with at(roll=-.176):
                for k in (-1,1):
                    rod(GOLD,(0,1.069*k,0),(0,(1.663 if k>0 else -1.516),0),.029,n=8)
                    with at(0,1.071*k,0,pitch=-pi/2):
                        hoop(BRASS,0,.053,.062,.1,16)
                        hoop(LIGHT,.021*k,.078,.018,.021,16)
                    for y in (1.394,1.514):
                        oval(BRASS,0,y*k,0,.077,.064,.076,8)
                sunburst(0,1.75,0,.183,4)
            with at(roll=.684):
                sunburst(0,1.496,.07,.402,14)
            with at(roll=-.122,pitch=-pi/2+.319):
                hoop(GOLD,0,1.725,.026,.028,70)
                for k in (-1,1):
                    rod(BRASS,(1.477*k,0,0),(1.716*k,0,0),.019,.031,7)
                    with at(1.724*k,0,0,pitch=pi/2):
                        sunburst(0,0,0,.186,4)


def sunburst(x,y,z,r,n):
    with at(x,y,z,scale=r):
        oval(GOLD,0,0,0,.46,.46,.176,14)
        hoop(LIGHT,.11,.41,.068,.071,18)
        for j in range(n):
            with at(roll=j*tau/n):
                w=.114 if n>5 else .28
                d=1.054 if j%2==0 else .716
                polygon(PEARL,(-w,.291,.04),(0,.342,.166),(0,d,0))
                polygon(GOLD,(w,.291,.04),(0,.342,.166),(0,d,0))
                polygon(BRASS,(-w,.291,.04),(w,.291,.04),(0,d,0))
        oval(PEARL,0,0,.144,.247,.247,.071,9)


def sphere():
    # A fictitious chart on a dark blue enamel globe. The meridians and
    # the gold land patches follow the curvature all the way around.
    with asset("StarGlobe",205,-75,STONE,.059):
        b.lookup.clear()
        def project(p,t,r=.746):
            return V((r*sin(p)*cos(t),r*sin(t),r*cos(p)*cos(t)))
        for j in range(23):
            lat=(j/22-.5)*(pi-.009)
            row=[project(i*tau/44,lat) for i in range(44)]
            if j:
                for i,p in enumerate(row):
                    a=i*tau/44
                    coast=cos(a*3+sin(lat*5))+.534*sin(5*a+lat*3.47)+.199*sin(a*22-4.1*lat)
                    coast+=.446*sin(lat*6+a*4.011)+.274*cos(8.35*lat+7*a)+rand(-.161,.161)
                    land=coast>.944 and abs(lat)<1.334
                    c=rgb(pick(('ceb06c','c4923e','d39641')) if land else LAPIS,rand(.813,1.067))
                    polygon(c,last[i-1],last[i],p,row[i-1])
            else:polygon(LAPIS,*reversed(row))
            last=row
        polygon(LAPIS,*row)
        for j in range(14):
            with at(yaw=2.39*j):
                with at(pitch=rand(-1.24,1.24)):
                    with at(0,0,.751,scale=rand(.573,1.166)):
                        diamond(PEARL,0,0,.0,.035)
                        for k in range(4):
                            with at(roll=k*pi/2):
                                polygon(GOLD,(-.017,0,.003),(.017,0,.003),(0,.077,.012))
        hoop(GOLD,0,.991,.039,.041,44)
        rod(GOLD,(0,-1.043,0),(0,1.043,0),.017,n=7)
        with at(yaw=pi/2):
            hoop(BRASS,0,.983,.031,.023,44)
        with at(roll=.276,pitch=-pi/2-.117):
            for k in (-1,1):
                rod(BRASS,(.676*k,0,0),(1.207*k,0,0),.024,.028,7)
            hoop(BRASS,0,1.233,.133,.154,72)
            for s in (-1,1):
                hoop(GOLD,s*.081,1.238,.159,.033,72)
                hoop(LIGHT,s*.086,1.319,.027,.027,72)
            for j in range(72):
                with at(roll=tau*j/72):
                    h=.08 if j%3 else .144
                    plank(LIGHT,0,1.302,.078-h*.5,.019,.018,h)



def finial(x,y,z,scale):
    with at(x,y,z,scale=scale):
        loft(BRASS,[(0,0,0,.121,.121),(0,.148,0,.067,.067),(0,.201,0,.097,.097),
                    (0,.26,0,.056,.056),(0,.456,0,.009,.009)],8)
        oval(GOLD,0,.17,0,.091,.102,.091,8)
        oval(LIGHT,0,.216,0,.065,.037,.065,7)


def carriage():
    with asset("SilkGate",218,-86,STONE,.182) as surface:
        for k in (-1,1):
            with at(x=k*2.114):
                for i,(h,w) in enumerate(((-.188,.964),(.537,.846),(.987,.883),
                                           (1.092,.719),(2.968,.706),(3.119,.793))):
                    if i:
                        c=CAP if i in (2,3,5) else LIMESTONE[i]
                        plank(c,0,(y+h)/2,0,w,h-y,w*.89,.027)
                    y=h
                with surface(WOOD):
                    plank(FIR,0,3.737,0,.446,1.24,.561,.039)
                    for s in (-1,1):
                        plank(DARK,.2*s,3.636,.18,.061,1.076,.277,.011)
                        beam('936036',(-.074*k,3.338,.186),(-.773*k,4.047,.186),.141)
                        beam('b67537',(0,3.677,0),(0,4.167,.652*s),.16)
                        pin(0,3.533,s*.294,.06)
                for s in (-1,1):
                    with at(yaw=0 if s==1 else pi):
                        plank(BRASS,0,3.397,.709,.088,.09,.901,.011)
                        rod(BRASS,(0,3.381,1.098),(0,3.092,1.098),.033,n=6)
                        with at(0,3.089,1.098):
                            hoop(GOLD,0,.081,.021,.021,10)
                        diamond(GOLD,0,3.354,.304,.098)
        with surface(WOOD):
            for y,c,w,h,d in ((4.104,DARK,5.336,.188,.607),(4.247,'94633d',5.022,.117,.679),
                              (4.38,FIR,5.414,.237,.446)):
                plank(c,0,y,0,w,h,d,.031)
            for x in (-2.569,-1.521,-.496,.496,1.521,2.569):
                for k in (-1,1):
                    beam('644138',(x,5.064,.0),(x,4.132,k*1.299),.182)
        for k in (-1,1):
            with at(yaw=0 if k==1 else pi):
                for j in range(5):
                    a,step=-2.977,5.947/(13+j%2)
                    for i in range(13+j%2):
                        end=a+step
                        def v(x,f,drop=0):
                            return V((x,5.24-1.024*f+.081*f*f+drop,f*1.481))
                        t=j/5
                        roof_course(v(a,t),v(end,t),v(end,t+.229,.05),
                                    v(a,t+.229,.05),pick(SLATE),.082)
                        a=end
                plank('4e3641',0,4.24,1.434,5.94,.163,.189,.026)
                plank(GOLD,0,4.273,1.539,5.92,.033,.026)
                for i in range(25):
                    q=.246*i-2.952
                    plank(DARK,q,4.177,1.456,.081,.181,.118,.008)
        for x in (-2.972,2.972):
            for k in (-1,1):
                beam(FIR,(x,5.288,0),(x,4.244,1.524*k),.14)
                beam(BRASS,(x,5.353,0),(x,4.327,1.524*k),.043)
        for i in range(13):
            x=(i-6)*.456
            rod(SLATE[2],(x-.244,5.243,0),(x+.25,5.243,0),.114,.137,8)
            if i%2==0:
                finial(x,5.318,0,.907 if i in (0,12) else .492)
        # A swinging sign sits under the ridge. Its bottom edge is at 2.8 m.
        for x in (-.96,.96):
            for j in range(4):
                with at(x,4.02-.106*j,.017,yaw=j*pi/2):
                    hoop(BRASS,0,.069,.021,.026,9)
        for k in (-1,1):
            with at(0,3.29,0,yaw=0 if k==1 else pi):
                rim=[(-1.152,-.441),(1.152,-.441),(1.326,-.247),(1.326,.233),
                     (1.152,.429),(-1.152,.429),(-1.326,.233),(-1.326,-.247)]
                relief(BRASS,rim,.068,.072)
                relief(BLUE,[(x*.964,y*.884) for x,y in rim],.077,.018)
                crest(0,.034,.107,.52)
                for s in (-1,1):
                    diamond(GOLD,1.068*s,-.199,.114,.072)
                    pin(.96*s,.299,.113,.039)


def rail():
    # A true pierced railing. Loft the four lobes through the stone and
    # flare both lips to catch light from either direction.
    with asset("Quatrefoil",217,-94,STONE,.151):
        plank(SHADOW,0,-1.103,0,3.012,2.612,.501,.035)
        for y,h,d,c in ((.167,.169,.476,'a79186'),(.254,.073,.532,CAP),
                        (.968,.079,.417,SHADOW),(1.047,.114,.529,CAP)):
            plank(c,0,y,0,3.008,h,d,.023)
        for j in range(4):
            with at((j-1.5)*.75,.612,0):
                c=pick(LIMESTONE)
                b.lookup.clear()
                for n,(z,r,square) in enumerate(((-.174,.195,True),(-.18,.251,False),
                        (-.134,.236,False),(.133,.236,False),(.18,.251,False),(.174,.197,True))):
                    row=[]
                    for i in range(28):
                        t=tau*i/28
                        u,v=cos(t),sin(t)
                        d=max(abs(u),abs(v))
                        r0=r+.051*cos(4*t)
                        w,h=(.375/d,.327/d) if square else (r0,r0)
                        row.append((u*w,v*h,z))
                    if not n:
                        back=row
                    else:
                        join(CAP if n in (2,4) else SHADOW if n==3 else c,last,row,.051,False)
                    last=row
                join(c,last,back,.07,False)
    with asset("LampPier",222,-94,STONE,.18):
        for y,h,w,c in ((-1.003,2.66,.606,SHADOW),(.23,.41,.671,'c99e89'),
                       (.884,1.038,.534,'a48881'),(1.364,.16,.595,SHADOW),(1.46,.133,.724,CAP)):
            plank(c,0,y,0,w,h,w,.026)
        for k in range(4):
            with at(yaw=k*pi/2):
                plank('786777',0,.865,.271,.339,.714,.019,.008)
                plank('c49989',0,.87,.29,.298,.69,.038,.014)
                diamond(CAP,0,.908,.319,.121)
        rod(BRASS,(0,1.515,0),(0,1.68,0),.197,.084,8)


def settle():
    with asset("GardenSeat",228,-94,WOOD,.143):
        for k in (-1,1):
            with at(1.122*k,0,0):
                plank(FIR,0,.223,.284,.151,.626,.148,.014)
                with at(0,.457,-.241,pitch=-.218):
                    plank(DARK,0,0,0,.15,1.17,.155,.019)
                with at(yaw=-pi/2):
                    arc(BRASS,.053,.881,.0,.281,.077,.104,pi,1.5*pi,11)
                for z in (-.287,.297):
                    plank(BRASS,0,.551,z,.177,.133,.211,.018)
                    pin(0,.553,z+.114,.037)
                    plank('342124',0,.026,z,.17,.061,.17,.014)
                plank(OAK[0],0,.594,.021,.118,.074,.687,.012)
        for j in range(5):
            plank(pick(OAK),0,.511,(j-2)*.128,2.184,.079,.119,.012)
        for j in range(3):
            y=.651+.142*j
            with at(0,y,-.217-(y-.538)*.22,pitch=-.218):
                plank(pick(OAK),0,0,0,2.271,.135,.067,.017)
                for k in (-1,1):
                    pin(k*1.031,0,.036,.014)
        # A short length of courier cloth follows the seat and the rear slats.
        b.lookup.clear()
        for i in range(9):
            x=-.423+.09*i
            z=.013*sin(i*2.186)
            row=[V((x,y+.011*sin(2.611*i),w+z)) for y,w in [
                (.734,-.491),(1.041,-.396),(1.07,-.304),(.956,-.229),
                (.661,-.153),(.578,-.066),(.574,.236),(.558,.346),(.257,.386)]]
            if i:
                for j,q in enumerate(row[1:]):
                    tint=GOLD if i in (1,8) else '932241'
                    polygon(rgb(tint,rand(.85,1.232)),last[j],row[j],q,last[j+1])
            last=row
        with at(-.059,.816,-.166,pitch=-.24):
            crest(0,.028,.03,.254)


def build():
    b.group("26 · The west lookout")
    compass()
    pedestal()
    sphere()
    carriage()
    rail()
    settle()
