"""Freight in Bellhaven. +Y up, +Z toward the toes of the boatman.
The wharf and hull are in metres with the origin on the water. Keep cargo
separate from its barrow, so the gathering state can affect just the load.
"""
from math import cos, sin, tau, pi, sqrt, atan2
import build as b
from build import (V, at, plank, loft, oval, beam, rod, relief, chain,
                   diamond, join, polygon, leafblade, rand, pick, rgb)
from horizons import hewn, asset
from studies import WOOD, STONE, LIME, arc, crest, pin
from waymarks import (OAK, DARK, FIR, BRASS, GOLD, LIGHT, IRON, ASH, SLATE,
                       parcel, roof_course)
from posthouse import wheel, gutter, arch_stones
from horology import GLASS, CAP

ROPE='c79256'
CORD='9a6a47'
TAR='3c2b2c'
WEAR=('804835','774533','78442b','915736','855536','9a6143','8f5b38')
QUAY=('71697b','776977','67657a','8f8180','676174','807580','796f86')
STAIN=('433d4f','434355','4f4558','404152')
FERROUS=('55525b','655e62','746673','6f6b6d','655461','554957')


def barrow():
    # A two-wheeled handcart with folding legs. The shafts are on the
    # positive X side. The same axle and wheelwright as the apple cart.
    with asset("Dray",131,-98,WOOD,.129):
        plank(TAR,-.186,.397,0,.117,.157,1.583,.009)
        for s in (-1,1):
            with at(-.186,.417,s*.711,yaw=pi if s<0 else 0,scale=.485):
                wheel()
            beam(FIR,(-.741,.41,s*.39),(1.605,.514,s*.402),.104)
            beam('9d6642',(1.385,.521,s*.402),(1.607,.532,s*.402),.116)
            beam(DARK,(.534,.454,.428*s),(.619,.015,.471*s),.114)
            beam(IRON,(.601,.091,.457*s),(.619,.009,.471*s),.126)
            for i in range(3):
                plank(pick(WEAR),0,.626+i*.11,s*.521,1.554,.107,.079,.011)
                plank(pick(OAK),s*.705,.626+i*.11,0,.091,.107,.986,.009)
            plank('ad713d',0,.929,s*.51,1.635,.051,.157,.007)
            for x in (-.626,.596):
                plank(IRON,x,.737,.568*s,.087,.494,.036,.009)
                for y in (.646,.843):
                    rod(BRASS,(x,y,.563*s),(x,y,.606*s),.019,.016,7)
        for j in range(6):
            plank(pick(WEAR),0,.523,(j-2.5)*.167,1.556,.088,.164,.009)
    with asset("Paydirt",135,-98,STONE,.215):
        # Paired orange-red haematite and cold metallic faces.
        for j in range(3):
            for i in range(5-j):
                with at((i-(4-j)*.5)*.241,.795+j*.105,(j-1)*.279,
                        yaw=rand(0,tau),roll=rand(-.4,.4)):
                    r=rand(.161,.237)
                    loft(pick(FERROUS),[(0,-r,0,r*.91,r),(.019,r*.42,0,r,r*.973),
                          (-.013,r*.672,.044,r*.731,r*.704),(.018,r,.05,r*.412,r*.337)],
                         7,.153)
                    if i%2==0:
                        for k in range(3):
                            with at(.091-.073*k,.118,rand(-.131,.109),roll=(k-1)*.381):
                                loft(pick(('cd7741','b25c29','efab60','bd6832')),
                                     [(0,-.116,0,.051,.071),(.024,.121,0,.069,.056),
                                      (-.013,.167,-.018,.038,.027)],5,.17)


def oil_lamp(x,y,z,r=1):
    with at(x,y,z,scale=r):
        loft('ffb139',[(0,-.183,0,.131,.131),(0,.169,0,.181,.181)],6)
        for k in range(6):
            with at(yaw=tau*k/6):
                beam(TAR,(.136,-.191,0),(.183,.179,0),.021)
        for h,w in ((-.173,.153),(.174,.192),(-.127,.148),(.111,.186)):
            rod(BRASS,(0,h-.011,0),(0,h+.011,0),w,n=6)
        loft(TAR,[(0,.176,0,.217,.217),(0,.236,0,.151,.151),(0,.266,0,.062,.062)],6)
        rod(GOLD,(0,.241,0),(0,.327,0),.051,.035)
        oval(GOLD,0,-.211,0,.037,.063,.037)
        arc(BRASS,0,.38,0,.067,.017,.024,-.017,tau-.034,13)


def satchel(x,y,z,s=1,yaw=0):
    with at(x,y,z,yaw,scale=s):
        plank('642e20',0,.247,0,.69,.474,.342,.047)
        plank('a95627',0,.382,.071,.697,.19,.276,.042)
        plank('7e3c28',0,.439,-.027,.722,.117,.301,.037)
        for k in (-1,1):
            u=.203*k
            chain(DARK,[(u,.216,-.186),(u,.478,-.175),(u,.52,-.126),
                        (u,.505,.131),(u,.441,.214),(u,.266,.221),(u,.12,.199)],
                  [.025]*7,5)
            plank(LIGHT,u,.262,.241,.093,.082,.021,.006)
            plank(DARK,u,.264,.253,.061,.041,.013)
            plank(GOLD,u,.264,.26,.014,.049,.015)
            oval('b26d37',u,.104,.181,.035,.057,.021)
        chain(DARK,[(-.161,.49,0),(-.149,.566,0),(-.084,.596,0),
                    (.103,.595,0),(.146,.576,0),(.159,.491,0)],[.024]*6,6)


def sealed(x,y,z,s=1,yaw=0):
    with at(x,y,z,yaw,pitch=-.29,scale=s):
        plank('f9d49e',0,.143,0,.453,.295,.052,.006)
        polygon('8e4821',(-.227,.293,.03),(.227,.293,.03),(0,.072,.036))
        polygon('fff1bf',(-.227,.293,.034),(.227,.293,.034),(0,.091,.04))
        rod('b2201a',(0,.123,.032),(0,.123,.072),.049,.056,10)
        diamond('fa9635',0,.127,.073,.028)


def escutcheon(x,y,z,r=1,yaw=0):
    with at(x,y,z,yaw,scale=r):
        for j,c in enumerate(('ad602e','922033')):
            w=.368-j*.027
            relief(c,[(-w,.054),(w,.054),(w,-.576+.051*j),(0,-.473+.047*j),
                      (-w,-.576+.051*j)],j*.013,.025)
        crest(0,-.182,.041,.323)


def hawser(x,y,z,r,courses=2):
    # Lay the outer grooves as a continuous spiral instead of overlaid tori.
    path=[]
    for i in range(23*courses+1):
        a=tau*i/23
        path.append((x+r*cos(a),y+.061*i/23,z+r*sin(a)))
    chain(ROPE,path,[.034]*len(path),6)
    points=[]
    for i in range(courses*23*3+1):
        a=tau*i/69
        v=tau*i/4
        points.append((x+(r+.031*cos(v))*cos(a),y+.061*i/69+.031*sin(v),z+(r+.031*cos(v))*sin(a)))
    chain(CORD,points,[.0065]*len(points),4)


def gunwale(t,part,k):
    # Quadratic waterlines become progressively finer below the rubbing strake.
    end=abs(t)
    h=-.371+.028*end+.602*end**4+.375*t*end**4
    rise=.777+.411*end**3+.112*t*end**3
    x=t*(2.236+.329*part)
    w=(1-end**2.31)*(.467+.36*part**.641)+.032
    return V((x,h+rise*part,k*w))


def hull():
    n=26
    ts=[-1+2*i/n for i in range(n+1)]
    for k in (-1,1):
        # Slight step between individual lapstrakes. Give the rail a light
        # inner edge and the hull real thickness at the stern and stem.
        for j in range(6):
            b.lookup.clear()
            for i,t in enumerate(ts):
                low=gunwale(t,j/6,k)
                high=gunwale(t,(j+1)/6,k)
                row=[low+V((0,-.027,.012*k)),high+V((0,-.023,.024*k)),
                     high+V((0,.016,-.029*k)),low+V((0,-.016,-.063*k))]
                if i:
                    for m,c in enumerate((DARK,WEAR[(j+2)%7],'ad6232','774029')):
                        polygon(rgb(c,rand(.91,1.08)),prev[m-1],prev[m],row[m],row[m-1])
                prev=row
        for h,width,c in ((1.01,.058,GOLD),(.907,.018,BRASS),(.734,.011,'b2663c')):
            path=[gunwale(t,h,k)+V((0,0,.032*k)) for t in ts]
            chain(c,path,[width]*len(ts),8)
        for i in range(1,n-1):
            t=ts[i]
            p=gunwale(t,.968,k)+V((0,0,.079*k))
            rod(BRASS,p,p+V((0,0,.023*k)),.013,.018,6)
            if not i%3:
                ribs=[gunwale(t,j/6,k)+V((0,0,-k*.071)) for j in range(2,7)]
                chain(FIR,ribs,[.044]*5,5)
    for i in range(n):
        t,u=ts[i:i+2]
        polygon(FIR,gunwale(t,0,-1),gunwale(u,0,-1),gunwale(u,0,1),gunwale(t,0,1))
        if not 3<i<n-4:continue
        row=[gunwale(v,.551,k) for v,k in ((t,-1),(t,1),(u,1),(u,-1))]
        polygon(pick(OAK),*row)
    for t in (-1,1):
        ps=[gunwale(t,j/6,1)-V((0,.01,.032)) for j in range(7)]
        chain('693628',ps,[.108]*7,9)
        chain(GOLD,[p+V((.085*t,0,0)) for p in ps],[.051]*7,6)
        hawser(ps[-1].x,ps[-1].y-.13,0,.112,2)
    for x in (-1.71,1.339):
        plank('b26e43',x,.422,0,.338,.076,1.07,.024)
    plank('5f3221',-1.833,.327,0,.57,.093,1.083,.022)
    hawser(-1.706,.497,.021,.123,2)


def canopy():
    for x in (-1.22,.616):
        for k in (-1,1):
            rod('613723',(x,.144,k*.682),(x,1.394,k*.682),.048,.035)
            for y in (.491,.62,1.291):
                rod(GOLD,(x,y-.032,k*.682),(x,y+.032,k*.682),.057,.059,8)
            oval(LIGHT,x,1.402,.77*k,.069)
        with at(x,1.29,0,pi/2):
            arc('764023',0,0,0,.696,.079,.077,0,pi,18)
    # Piped seams, canvas draped between bows and cut into scallops.
    for j in range(7):
        colour='962136' if j%2==0 else 'ffe2a2'
        def p(u,v):
            x=-1.342+(.303*j)+.303*u
            a=pi*(.018+.964*v)
            drop=.067*sin(pi*(j+u)/7)
            w=.762+.016*sin(pi*u)
            return V((x,1.314+sin(a)*w*.823-drop,cos(a)*w))
        for i in range(12):
            t,u=i/12,(i+1)/12
            polygon(rgb(colour,rand(.91,1.06)),p(0,t),p(1,t),p(1,u),p(0,u))
        if j==0 or j==6:
            chain(GOLD,[p(j/6,t/12) for t in range(13)],[.024]*13,5)
        for k in (0,1):
            points=[p(i,k) for i in (0,.5,1)]
            hem=[pt-V((0,.073+.106*(i==1),0)) for i,pt in enumerate(points)]
            for i in (0,1):
                polygon(colour,points[i],points[i+1],hem[i+1],hem[i])
            chain(GOLD,hem,[.017]*3,5)
    rod(BRASS,(-1.382,1.946,0),(.846,1.946,0),.027)
    for x in (-1.381,.831):
        oval(LIGHT,x,1.953,0,.059)


def post_boat():
    with asset("NightSkiff",138,-91,WOOD,.14):
        hull()
        canopy()
        p=gunwale(1,1,1)
        with at(p.x,p.y,0):
            rod(BRASS,(0,-.126,0),(.047,.093,0),.14,.103,9)
            chain(GOLD,[(0,-.119,0),(.128,.047,0),(.372,.102,0),
                        (.476,.066,0),(.502,-.049,0)],[.031,.037,.028,.025,.02],6)
            oil_lamp(.499,-.452,0,.895)
            for j in range(3):
                with at(.016,.017,0,roll=.443*j-.301,scale=1.142-.089*j):
                    outline=[(0,-.039),(.094,.119),(.422,.305),(.774,.331),(.652,.245),
                             (.473,.157),(.287,.091),(.136,.024)]
                    relief(BRASS,outline,0,.063)
                    for k in (-1,1):
                        ridge=(.347,.186,.094*k)
                        for i,q in enumerate(outline):
                            polygon((LIGHT if i<4 else GOLD),(*outline[i-1],.031*k),
                                    (*q,.031*k),ridge)
        # Cargo sits in the hull, below a striped waterproof tilt.
        for i in range(5):
            plank(pick(WEAR),-.312,.142,(i-2)*.247,2.426,.121,.229,.013)
        for k in (-1,1):
            with at(-.291,.221,.378*k,yaw=0 if k>0 else pi):
                satchel(-.307,0,0,1.147,-.147)
                parcel(.45,.034,.071,1.257)
                sealed(.384,.364,.152,1.235,.01)
            with at(0,0,0,yaw=0 if k>0 else pi):
                escutcheon(.014,.426,.929,.911)
        with at(.995,.227,.28):
            loft('704028',[(0,0,0,.139,.139),(0,.329,0,.166,.166)],10)
            for i in range(5):
                x=.095*cos(i*2.39)
                z=.104*sin(i*2.39)
                rod('f6d692',(x,.091,z),(x*1.7,.615+.099*sin(i),z*1.7),.048,.053)
        satchel(1.182,.47,-.198,.791,.137)


def stage():
    # 3.64 x 4.2 m. The posts and the edging have wear bands at water level.
    # Top planks at +.72, stair up to the east bank at +1.4.
    with asset("Landing",145,-97,WOOD,.172):
        for x in (-1.421,0,1.44):
            plank(FIR,x,.465,0,.207,.214,4.264,.018)
        for k in (-1,1):
            z=k*1.888
            plank('553327',0,.352,z,3.718,.181,.17,.014)
            for x in (-1.679,1.654):
                loft(pick(WEAR),[(x,-1.839,z,.146,.146),(x,.028,z,.172,.177),
                        (x,1.433,z,.154,.147),(x,1.486,z,.137,.131)],10,.027)
                rod(TAR,(x,-.279,z),(x,.117,z),.181,.175,10)
                rod('685145',(x,.102,z),(x,.227,z),.175,.166,10)
                for h in (.459,1.216):
                    rod(BRASS,(x,h-.058,z),(x,h+.054,z),.184,.184,9)
                    rod(GOLD,(x-.184,h,z),(x-.197,h,z),.029,n=7)
                    rod(GOLD,(x,h,z+k*.17),(x,h,z+k*.19),.023,n=7)
                rod('bb8152',(x,1.481,z),(x,1.492,z),.114,n=10)
                if x<0:
                    hawser(x,.872,z,.186,3)
                    beam('683823',(x,.12,z),(-.983,.519,z),.167)
        for i in range(17):
            z=(i-8)*.246
            plank(pick(OAK),0,.649,z,3.634+rand(-.041,.021),.142,.242,.013)
            if i%2==0:
                for u in (-1.431,1.444):
                    rod(IRON,(u,.719,z),(u,.729,z),.016,n=6)
        for s in (-1,1):
            for i in range(3):
                x=(i-1)*1.346
                plank(BRASS,x,.533,s*2.091,.111,.392,.069,.009)
                plank(GOLD,x,.722,s*1.899,.115,.038,.391,.008)
                rod('51312a',(x,.521,s*2.115),(x,.521,s*2.151),.03,n=7)
        # One open end faces the moored skiff. The curved rope faces the viewer.
        for j in range(2):
            pts=[]
            for i in range(12):
                u=i/11
                pts.append((-1.68+1.663*(j+u),1.121-.236*sin(pi*u),-1.89))
            chain(ROPE,pts,[.037]*12,6)
        rod(FIR,(0,.316,-1.891),(0,1.24,-1.891),.127,.106,9)
        rod(GOLD,(0,1.16,-1.891),(0,1.226,-1.891),.121,n=9)
        for i in range(4):
            plank(pick(WEAR),.581+i*.346,.809+i*.17,.667,.375,.182,1.674,.014)
            plank('cca16a',.407+i*.346,.857+i*.17,.667,.037,.053,1.679)
        for k in (-1,1):
            beam('604333',(.411,.723,.673+.782*k),(1.796,1.321,.673+.782*k),.138)
        with at(-.873,.746,-1.008,yaw=pi-.11):
            satchel(-.132,0,.051,1.31)
            parcel(.623,.014,-.027,1.181,-.117)
            sealed(.691,.394,.021,.951,-.09)
        with at(.397,.735,-.857,yaw=pi+.118):
            for j in range(4):
                plank(pick(WEAR),0,.161*j+.089,0,.97,.147,.647,.019)
            for k in (-1,1):
                plank(OAK[0],.462*k,.32,.334,.07,.698,.077)
                plank('aa774a',0,.673,.213*k,.982,.071,.137)
            escutcheon(.027,.68,.402,1.046)
            satchel(.08,.691,0,1.13,.052)
        hawser(-1.164,.764,.601,.257,2)
    with asset("Quayside",151,-101,STONE,.163):
        # The coping and blocks align along X. Top at y=0, water at -1.4 m.
        plank('5f5260',0,-1.651,0,4.018,3.16,1.194)
        for k in range(4):
            w=4/(4+k%2)
            for i in range(4+k%2):
                block=STAIN if k==3 else QUAY
                plank(pick(block),-2+(i+.5)*w,-.471-.366*k,0,
                      w-.009,.357,rand(1.217,1.279),.029)
        for j in range(5):
            plank(pick(CAP),.8*(j-2),-.135,0,.795,.271,1.328,.027)
    with asset("Mooring",156,-99,STONE,.13):
        # Perpendicular to the bridge. A deeper plinth buries the pier footing.
        for y,w,d,h,stone in ((-1.123,2.77,2.294,2.04,STAIN),(.089,2.542,2.093,.486,QUAY),
                              (.422,2.633,2.179,.224,CAP),(.739,2.318,1.94,.497,QUAY),
                              (1.112,2.423,2.023,.224,CAP)):
            plank(pick(stone),0,y,0,w,h,d,.088)
        for s in (-1,1):
            plank(pick(QUAY),s*.746,1.53,0,.44,.602,1.667,.044)
            plank(pick(CAP),s*.746,1.893,0,.511,.147,1.779,.041)
        for k in (-1,1):
            with at(0,0,.714*k,yaw=pi if k<0 else 0):
                plank('544456',0,1.572,.083,1.033,.898,.276,.021)
                plank(pick(CAP),0,2.044,.076,1.327,.167,.543,.031)
                diamond(GOLD,0,1.596,.247,.242)
                diamond('724137',0,1.596,.284,.157)


def curl(x,y,z,r):
    pts=[]
    for i in range(16):
        a=-.83*pi+1.823*pi*i/15
        d=r*(1-i*.039)
        pts.append((x+cos(a)*d,y+sin(a)*d,z))
    chain(BRASS,pts,[.035-.001*i for i in range(16)],6)
    oval(GOLD,*pts[-1],.046)


def banks():
    # Planter and a brass crook, both freestanding. The cartouches echo
    # the gold mark on the cargo from the village and its little red canopy.
    with asset("Crook",159,-96,WOOD,.14):
        rod(TAR,(0,-.28,0),(0,3.42,0),.108,.074,9)
        for y,w in ((.049,.229),(.232,.173),(.383,.145),(2.332,.115),(3.341,.124)):
            rod(BRASS,(0,y-.084,0),(0,y+.031,0),w,w*.857,9)
            rod(LIGHT,(0,y,.001),(0,y+.031,.001),w*.921,n=9)
        oval(GOLD,0,3.511,0,.103,.178,.105,9)
        with at(y=3.229):
            chain(BRASS,[(-.281,.062,0),(-.044,-.016,0),(.286,.057,0),
                          (.635,.209,0),(.923,.248,0),(1.143,.161,0),
                          (1.238,-.011,0),(1.23,-.27,0)],[.046]*8,7)
            curl(-.276,.216,0,.177)
            beam('a2692c',(.012,-.289,0),(.57,.192,0),.055)
            oil_lamp(1.23,-.898,0,1.46)
            with at(y=-.169,yaw=pi/2):
                from horology import banner
                banner(0,0,-.108,.419)
    with asset("Embankment",164,-96,STONE,.158):
        plank(pick(QUAY),0,-.4,0,3.986,2.103,1.12,.031)
        for j in range(3):
            n=(5,4,5)[j]
            w=4/n
            for i in range(n):
                plank(pick(QUAY),w*(i+.5)-2,.463-.337*j,0,w-.017,.323,1.249,.026)
        plank('645263',0,.66,0,4.008,.076,1.269,.012)
        for j in range(5):
            plank(pick(CAP),(j-2)*.8,.821,0,.796,.241,1.332,.028)
        plank(pick(STAIN),0,.961,0,3.94,.052,1.057)


def gate_wall():
    # Build the spandrels round a true circular opening. The dark tailrace
    # stops behind the iron grating, which is set back into the arch.
    for s in (-1,1):
        plank(pick(QUAY),s*3.535,1.364,0,3.257,5.244,4.76,.03)
        for k in range(10):
            x=s*(4.843+.036*cos(k))
            y=.226+.388*k
            for i in range(2):
                block=STAIN if k==0 else QUAY
                plank(pick(block),s*(2.473+1.414*i+.04*sin(k)),y,2.371,
                      1.369+.058*sin(k),.383,.231,.021)
            plank(pick(QUAY),x,y,2.409,.877,.376,.913,.029)
            if k in (0,1,7,9):
                plank(pick(CAP),x,y+.109,2.453,1.03,.161,1.026,.018)
        plank(pick(QUAY),s*4.806,-.155,2.466,1.371,1.626,1.37,.053)
        plank(pick(CAP),s*4.806,.726,2.449,1.421,.282,1.431,.021)
        plank(pick(CAP),s*4.806,4.172,2.449,1.136,.281,1.141,.028)
        oval(pick(CAP),s*4.806,4.629,2.452,.319,n=8)
        for i in range(3):
            plank(pick(CAP),s*2.091,.161+i*.312,2.537,.448,.296,.542,.021)
        plank(pick(CAP),s*2.091,1.025,2.541,.539,.186,.623,.014)
    for i in range(16):
        def p(j):
            a=j*pi/16
            return V((1.91*cos(a),1.061+1.91*sin(a),0))
        v,w=p(i),p(i+1)
        shape=[(v.x,v.y),(v.x,3.983),(w.x,3.983),(w.x,w.y)]
        hewn(pick(QUAY),shape,2.384,.012)
    with at(z=2.431):
        arch_stones(1.862,1.125,.311,.471,15,CAP)
        arc('5b4b55',0,1.108,.145,2.393,.087,.291,0,pi,21)
        diamond('b59372',0,3.438,.411,.213)
        diamond(GOLD,0,3.438,.451,.133)
    plank('161527',0,1.157,-1.512,4.047,4.271,.192)
    for i in range(9):
        x=.425*(i-4)
        beam('342a37',(x,-.613,1.917),(x,1.12+sqrt(1.916**2-x*x),1.917),.105)
        if i%2==1:
            rod(BRASS,(x,.275,1.917),(x,.39,1.917),.087,.092)
    for h in (.344,1.233,2.061):
        span=1.971 if h<2 else 1.688
        plank(IRON,0,h,1.985,span*2,.128,.109,.013)
        for j in range(-4,5):
            if abs(.425*j)>=span:continue
            rod(BRASS,(j*.425,h,2.024),(j*.425,h,2.072),.038,n=6)
    for i in range(4):
        plank(pick(CAP),2.71*(i-1.5),4.058,0,2.707,.279,5.179,.035)
    for k in (-1,1):
        with at(k*5.126,0,0,k*pi/2):
            for j in range(10):
                length=4.798/(4+j%2)
                for i in range(4+j%2):
                    plank(pick(QUAY),-2.399+length*(i+.5),.211+j*.378,0,
                          length-.015,.371,.211,.028)
            plank(pick(CAP),0,3.586,0,4.914,.162,.291,.018)
    for k in range(15):
        u=(k-7)*.587
        plank(pick(ASH),u,4.381,2.29,.571,.452,.429,.016)
        if k%2==0:
            diamond('574552',u,4.377,2.517,.161)
            diamond('d3b394',u,4.379,2.533,.09)
    plank(pick(CAP),0,4.711,2.286,9.151,.214,.591,.027)


def finial(x,y,z):
    rod('9b6339',(x,y-.457,z),(x,y+.711,z),.097,.05,8)
    oval(GOLD,x,y+.299,z,.143,.151,.142)
    rod(LIGHT,(x,y+.411,z),(x,y+.926,z),.094,.012,6)


def sluice():
    from horology import lancet, banner
    with asset("WaterGate",165,-103,WOOD,.192) as material:
        with material(STONE):
            gate_wall()
        for k in (-1,1):
            with at(3.784*k,3.603,2.751):
                banner(0,0,0,.661)
            plank('41323a',k*2.768,3.396,2.674,.194,.23,.691)
            rod(BRASS,(k*2.768,3.363,2.909),(k*2.768,3.019,2.909),.038)
            oil_lamp(k*2.768,2.479,2.916,1.355)
        with material(LIME):
            plank('dfa879',0,5.853,-.276,8.668,3.316,4.499)
            for s in (-1,1):
                roof=[(-2.163,7.285),(2.163,7.285),(0,9.103)]
                with at(s*4.211,0,-.276,yaw=s*pi/2):
                    relief('d9ab86',roof,0,.177)
                    for j in (-1,1):
                        beam('6c3e32',(j*2.121,7.197,.141),(0,9.133,.141),.183)
            plank('e8b285',0,6.182,1.972,3.239,3.237,1.431)
            relief('e6ad7a',[(-1.587,7.604),(1.587,7.604),(0,9.471)],1.893,1.578)
        for s in (-1,1):
            for x in (4.303,3.71,2.137,1.606):
                plank(DARK,x*s,5.757,1.997,.188,3.207,.207,.013)
            beam('7b503f',(s*1.567,4.231,2.05),(s*4.292,7.241,2.05),.141)
            beam('83503a',(s*1.567,7.241,2.074),(s*4.292,4.38,2.074),.144)
            for j in (-1,1):
                with at(x=j*4.341,z=-.276,yaw=j*pi/2):
                    plank(FIR,s*2.141,5.831,.05,.22,3.351,.221)
                    if s==1:
                        for k in (-1,1):
                            lancet(k*.927,5.974,.041,.752)
                        plank(FIR,0,7.346,.01,4.612,.204,.211)
                        plank(FIR,0,8.109,.01,.183,1.672,.211)
                    plank(FIR,s*1.829,7.209,.011,.158,.498,.352)
            lancet(s*2.963,5.951,2.217,.743)
            with at(z=-.276,yaw=pi):
                lancet(s*2.712,5.937,2.29,.912)
                plank(DARK,s*2.047,5.758,2.261,.191,3.251,.181)
            plank('633932',s*1.624,6.241,2.694,.191,3.928,.207,.021)
            beam(DARK,(1.721*s,7.664,2.697),(0,9.677,2.697),.214)
            beam('84412a',(.988*s,7.43,2.691),(0,8.591,2.693),.125)
            for k in range(3):
                plank(pick(CAP),s*1.546,4.944+k*.191,2.702,.443,.191,.484,.024)
            plank(DARK,s*4.216,5.812,-2.523,.232,3.282,.215)
            finial(s*4.243,9.328,-.278)
        plank(FIR,0,7.163,-2.596,8.76,.198,.22,.021)
        plank('774135',0,5.879,2.753,3.155,2.011,.168)
        lancet(0,6.767,2.913,1.187)
        plank('ab7f5c',0,5.253,3.031,3.268,.521,.792,.027)
        with at(z=-.276):
            gutter(4.843,2.818,7.327,2.038,6,16,SLATE)
        with at(y=0,z=1.87,yaw=pi/2):
            gutter(1.481,2.047,7.479,2.475,6,6,SLATE)
        finial(0,9.952,3.069)


def build():
    b.group("21 · Water Gate")
    barrow()
    post_boat()
    stage()
    sluice()
    banks()
    clusters()
    stair()
    ashlar()

def clusters():
    # Cascades of bellhaven hydrangea. Large, round heads in the shade and
    # individual coloured florets across the sunny crown and outer edges.
    greens=('79892f','8c963e','a8ab30','b0b637','749344','76762b','578044')
    with asset("Garden",174,-96,None,.106):
        for i in range(13):
            x=rand(-.972,.942)
            u=rand(-.283,.208)
            y=rand(.07,.24)
            oval(pick(('435334','41602f','4f643a','37533a')),x,y,u,.373,.241,.351,6,.22)
            for j in range(5):
                a=j*2.39+i
                p=(x+sin(a)*.568,y+rand(-.223,.313),u+cos(a)*.361)
                leafblade(pick(greens),(x,y,u),p,.115,(cos(a),.281,-sin(a)),(0,.141,0))
        for i in range(6):
            with at(.336*(i-2.5),.169,.336,roll=rand(-.492,.493)):
                n=rand(.46,1.176)
                pts=[(.071*sin(j*2.11),-n*j*.195,.058*j) for j in range(6)]
                chain('587632',pts,[.018]*6,4)
                for j,p in enumerate(pts):
                    x,y,z=p
                    for k in (-1,1):
                        length=.217-j*.02
                        leafblade(pick(greens),p,(x+length*k,y-.24+rand(-.11,.05),z+.083),
                                  .092-j*.008,(.561,.82*k,0),(0,0,.076))
        for i in range(9):
            r=rand(.139,.264)
            x=.244*(i-4)
            y=.199+r*1.135+rand(-.089,.123)
            z=rand(-.274,.263)
            choices=(('ae4b8f','e36799','f591ae','fdaebe'),
                     ('9c52a2','c170cb','d395e9','faa4e9'),
                     ('9677b5','b597e4','dec6fa','fff4ef'))[i%3]
            rod('556836',(x-.026,.023,z),(x,y,z),.031,.021,5)
            leafblade('759635',(x,.174,z),(x+.271,y+.061,z-.171),.087,(.016,.26,.954),(0,.109,.054))
            oval(choices[0],x,y,z,r,.94*r,r,6,.066)
            for j in range(23):
                a=j*2.39
                h=1.-1.361*j/23
                side=V((cos(a),0,-sin(a)))
                eye=V((sin(a)*sqrt(1-h*h),h,cos(a)*sqrt(1-h*h)))
                base=V((x,y,z))+r*eye
                t=side.cross(eye)
                c=pick(choices[1:]) if h>.26 else pick(choices[:2])
                w=.444*r
                for sign in (-1,1):
                    polygon(c,base+w*side*sign,base+w*.911*t*sign,base+w*.323*eye,
                            base+w*.772*side*sign-w*.412*t*sign)
                if j%3==0:
                    polygon('ffe2a6',base+w*.355*eye,base+w*(side*.42+eye*.239),
                            base+w*(t*.332+eye*.228))


def stair():
    # One four-metre rise. Repeated five times from the lock to Crown Hill.
    # Top support profile and the landings are used by waterGate in the game.
    with asset("LockStair",179,-106,STONE,.149):
        hewn(pick(STAIN),[(0,-2.671),(8,1.508),(8,4.039),(7,4.039),(0,-.146)],2.224,.043)
        for i in range(20):
            x=.348*(i+.5)
            y=(i+1)*.21
            n=4+i%2
            w=4.04/n
            for j in range(n):
                z=(j+.5)*w-2.02
                plank(pick(QUAY),x,y-.163,z,.384,.319,w-.012,.019)
                plank(pick(CAP),x-.033,y-.04,z,.419,.078,w-.007,.014)
        for k in (-1,1):
            z=k*2.174
            for i in range(10):
                x=.696*(i+.5)
                y=(i+1)*.42
                plank(pick(QUAY),x,y-.417,z,.697,2.658,.501,.044)
                plank(pick(CAP),x,y+.873,z,.705,.173,.623,.037)
            with at(3.488,1.204+2.086,z,roll=atan2(4.2,6.959)):
                plank(pick(ASH),0,0,0,8.134,.264,.571,.037)
                plank('c49560',0,.106,0,8.139,.071,.618,.013)
            plank(pick(QUAY),7.468,3.765,z,1.08,3.159,.527,.042)
            plank(pick(CAP),7.468,5.396,z,1.138,.244,.626,.033)
            plank(pick(QUAY),7.511,5.524,z,.587,1.413,.573,.071)
            plank('d8ac84',7.511,6.119,z,.691,.199,.677,.037)
            plank(pick(CAP),7.511,5.562,z,.637,.131,.618,.031)
            with at(7.511,5.047,z-.316*k,yaw=pi if k>0 else 0):
                diamond('724543',0,0,0,.171)
                diamond(GOLD,0,0,.033,.12)
        for j in range(5):
            plank(pick(CAP),7.504,4.086,(j-2)*.807,1.099,.226,.794,.024)


def ashlar():
    with asset("PierBase",190,-101,STONE,.196):
        for i in range(8):
            c=STAIN if i==0 else ASH if i in (3,6) else QUAY
            x=i*.027
            y=.219+i*.547
            for j in range(4+i%2):
                w=7.712/(4+i%2)
                plank(pick(c),x,y,(j-1.5-(i%2)*.5)*w,2.24-.049*i,.543,w-.016,.031)
            if i==3 or i==6:
                plank(pick(CAP),x,y-.233,0,2.331,.142,7.939,.023)
        plank(pick(STAIN),0,-.623,0,2.513,1.431,7.957,.056)
        plank(pick(CAP),.176,4.338,0,2.23,.222,7.983,.061)
        for k in (-1,1):
            for i in range(4):
                plank(pick(QUAY),k*1.079,1.603,3.497-i*2.332,.229,3.913,.467,.021)
