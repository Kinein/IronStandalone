"""Bellhaven signal court. The passage through the clock is along local Z."""
from math import sin, cos, tan, pi, tau, sqrt

import build as b
import studies as art
from build import (at, V, rgb, plank, beam, loft, rod, relief, chain, diamond,
                   join, polygon, leafblade, rand, pick)
from horizons import hewn, asset
from studies import WOOD, STONE, LIME, arc, crest, pin
from waymarks import (OAK, DARK, FIR, GOLD, LIGHT, BRASS, IRON, BLUE, ASH,
                       SLATE, parcel, roof_course)
from posthouse import arch_stones, gutter

CAP=('aa918a','bf9d8b','c1a08f','b5a09a','9f8787')
GLASS='ffad35'
RUBY='87243b'
CAPITAL='bfa090'
A=pi/8
R=5.164
D=R*tan(A)
Y=7.538


def octagon(h,g,r,t,c):
    loft(c,[(0,h,0,r/cos(A),r/cos(A)),(0,g,0,t/cos(A),t/cos(A))],8,phase=A)


def lancet(x,y,z,scale=1):
    with at(x,y,z,scale=scale):
        border=[(-.748,-1.147),(.748,-1.147),(.748,.57),(.484,1.116),
               (0,1.525),(-.484,1.116),(-.748,.57)]
        relief('4d3940',border,0,.2)
        relief(GLASS,[(a*.849,h*.891) for a,h in border],.118,.052)
        for k in (-1,1):
            plank('ad8b7b',k*.754,-.241,.114,.142,1.843,.226)
            beam('b49885',(k*.749,.649,.127),(k*.511,1.163,.127),.163)
            beam('ccae8d',(k*.511,1.137,.127),(0,1.552,.127),.163)
            plank('573229',k*.2,.041,.163,.052,2.079,.088)
            for i in range(3):
                y=-.452+i*.43
                beam('793d27',(k*.203,y,.173),(k*.667,y-.391,.173),.038)
                beam('633021',(k*.203,y-.391,.173),(k*.667,y,.173),.038)
        for h in (-.436,.468):
            plank('693628',0,h,.177,1.443,.093,.092)
        plank(CAPITAL,0,-1.173,.177,1.894,.17,.616,.024)


def banner(x,y,z,s=1):
    with at(x,y,z,scale=s):
        rod(GOLD,(-1.203,0,0),(1.203,0,0),.059,n=8)
        for k in (-1,1):
            b.oval(GOLD,k*1.231,0,0,.084,.093,.098,7)
        b.lookup.clear()
        for i in range(9):
            u=(i-4)/4
            w=.063*cos(u*9)
            base=-3.541+.936*abs(u)
            row=[V((u,h,w+d)) for h,d in [
                (0,.056),(-.347,.13),(-1.64,.073),(base+.123,.196),(base,.211)]]
            if i:
                for j in range(1,len(row)):
                    color=GOLD if j==4 else 'a03048' if i in (3,6) else RUBY
                    polygon(rgb(color,rand(.77,1.187)),prev[j-1],prev[j],row[j],row[j-1])
            prev=row
        crest(0,-1.403,.212,.938)
        diamond(GOLD,0,-2.698,.327,.134)


def dial():
    # Paired rings with twelve stepped gilt hour markers and slender ticks.
    rod(IRON,(0,Y,R+.097),(0,Y,R+.386),2.068,n=36)
    rod(BRASS,(0,Y,R+.383),(0,Y,R+.468),1.984,n=36)
    rod(BLUE,(0,Y,R+.469),(0,Y,R+.504),1.828,n=48)
    rod('22325d',(0,Y,R+.508),(0,Y,R+.531),1.309,n=32)
    for i in range(12):
        a,beta=tau*i/12,tau*(i+1)/12
        arc(GOLD,0,Y,R+.503,1.893,.087,.134,a+.004,beta-.004,5)
        arc('a86b32',0,Y,R+.541,1.286,.023,.04,a+.008,beta-.008,4)
        with at(0,Y,R+.576,roll=a):
            if i%3==0:
                relief(LIGHT,[(-.089,1.706),(0,1.287),(.089,1.706),(0,1.852)],0,.064)
                diamond(GOLD,0,1.164,.036,.093)
            else:
                plank(GOLD,0,1.621,0,.097,.311,.064,.012)
                diamond(LIGHT,0,1.443,.038,.057)
            for j in range(1,5):
                with at(roll=j*tau/60):
                    plank('df9954',0,1.749,0,.027,.082,.046)
            pin(0,1.984,.004,.046)
    for k in (-1,1):
        for j in range(2):
            art.feather(.17*k,Y-.887+.141*j,R+.578,k,.316+.24*j,.214+.063*j,.087)
    diamond(GOLD,0,Y-.732,R+.538,.134)


def hands():
    # Each piece rotates about its own Z axis, not the tower's origin.
    for i,name in enumerate(("HourLance","MinuteLance")):
        with asset(name,104+2*i,-121,STONE,.05):
            s=1.617 if i else 1.091
            w=.076 if i else .118
            hewn('d2842c',[(-w*.716,-.361),(w*.716,-.361),(w*.713,.324),
                (w*1.34,.672*s),(0,s),(-w*1.34,.672*s),(-w*.713,.324)],.046,.012)
            relief(LIGHT,[(-w*.564,.314),(w*.564,.314),(0,s*.947)],.059,.017)
            diamond(GOLD,0,-.394,.052,.134)
            rod(BRASS,(0,0,-.041),(0,0,.106),.227,n=15)
            rod(LIGHT,(0,0,.11),(0,0,.133),.162,n=12)
            rod('b03727',(0,0,.132),(0,0,.162),.073,n=8)


def clock_tower():
    with asset("SignalTower",132,-132,STONE,.19) as surface:
        # Eight independent wall panels leave an open north-south passage.
        # Avoid any full horizontal solid below the crown of the stone arch.
        for j in range(8):
            with at(yaw=j*tau/8):
                if j%4==0:
                    with at(z=R):
                        for k in (-1,1):
                            plank('80727b',1.928*k,1.144,-.32,.481,4.832,.871)
                        arch_stones(1.723,2.526,.533,.485,15,CAP)
                        for i in range(14):
                            u=1.733*(1-i/7)
                            v=1.733*(1-(i+1)/7)
                            h=lambda a:2.527+sqrt(max(0,1.724**2-a*a))
                            relief(pick(ASH),[(v,h(v)),(u,h(u)),(u,5.341),(v,5.341)],-.339,.68)
                        for k in (-1,1):
                            for i in range(5):
                                plank(pick(CAP),k*1.934,.21+.507*i,.133,.468,.501,.749,.033)
                            plank(CAPITAL,k*1.931,2.516,.082,.558,.26,1.027,.023)
                    dial()
                else:
                    plank(pick(ASH),0,1.988,R-.354,D*2+.051,6.527,.727)
                    plank('7f7179',0,.227,R,2*D,.494,.23)
                    if j%2:
                        banner(0,5.004,R+.498,1.318)
                    else:
                        lancet(0,2.51,R+.067,1.409)
                plank(pick(ASH),0,7.573,R-.328,D*2+.052,4.922,.676)
                for i in range(9):
                    u=(i%2-.5)*.417
                    for a,c in [(-D,u),(u,D)]:
                        plank(pick(ASH),(a+c)/2,5.374+.534*i,R,c-a-.018,.531,.054,.009)
                if j%4:
                    lancet(0,7.433,R+.107,1.382)
                # The buttress feet turn with each facet.
                with at(D,0,R,yaw=A):
                    for i in range(16):
                        y=.331+i*.611
                        plank(pick(CAP),0,y,.034,.661,.609,.747,.032)
                    plank('93868a',0,-.149,.114,1.119,1.793,1.135,.056)
                    for h in (.774,2.717,5.212,9.801):
                        plank(CAPITAL,0,h,.112,.914,.314,.987,.049)
                    plank('917c86',0,12.328,-.324,.676,4.513,.714,.058)
                    for h in (10.566,13.47,14.801):
                        plank('aa9188',0,h,-.314,.954,.31,1.077,.041)
                    with at(0,14.844,.218):
                        diamond(GOLD,0,.04,0,.208)
                with surface(WOOD):
                    for k in (-1,1):
                        beam('854528',(D*k,12.441,R-.224),(k*1.081,14.614,R-.269),.234)
                    plank('6a3d32',0,14.664,R-.222,2*D,.417,.476)
                # Festive crest and visible iron axle brackets.
                if j%2==0:
                    for k in (-1,1):
                        art.tendril('b98b52',[(1.773*k,12.494,R-.014,.086),
                            (1.45*k,13.849,R-.015,.079),(.68*k,14.499,R-.014,.088)],5,4)
        for k in (-1,1):
            plank('65535f',k*2.88,1.761,0,2.184,6.431,7.279)
            for z in (-3.393,0,3.393):
                plank('997f7b',1.816*k,1.318,z,.226,3.102,.448,.038)
        for z in (-3.393,0,3.393):
            with at(z=z):
                arch_stones(1.723,2.526,.238,.37,11)
        octagon(4.924,5.276,5.284,5.384,'a68c87')
        octagon(9.819,10.138,5.228,5.643,'ac9088')
        octagon(10.129,10.476,5.586,5.317,'685974')
        octagon(14.619,14.937,5.384,5.741,'603e40')
        octagon(14.942,15.148,5.752,5.928,GOLD)
        with surface(WOOD):
            plank(DARK,0,14.148,0,10.664,.438,.552)
            for k in (-1,1):
                beam('784122',(k*4.876,11.36,0),(k*2.486,14.181,0),.317)
                plank(IRON,k*.929,14.13,0,.23,.629,.644)
        # Exposed, layered slate courses turn each hip of the roof.
        octagon(15.111,20.78,5.861,.393,'282f4f')
        for j in range(8):
            with at(yaw=j*tau/8):
                for i in range(10):
                    def q(t,u):
                        r=.341+t*5.736
                        return V((r*tan(A)*u,20.758-5.533*t-.236*sin(pi*t),r))
                    n=2+i//2
                    for k in range(n):
                        u,v=2*k/n-1,2*(k+1)/n-1
                        t,T=i/10,(i+1)/10+.018
                        roof_course(q(t,u),q(t,v),q(T,v),q(T,u),pick(SLATE),.104)
                    rod('555471',q(i/10,1),q((i+1)/10,1),.101,n=6)
                with at(D,14.926,R):
                    loft('554c64',[(0,0,0,.428,.428),(0,1.913,0,.047,.047)],6)
                    b.oval(GOLD,0,1.884,0,.136,.219,.136)
        rod(GOLD,(0,20.648,0),(0,22.932,0),.19,.051,9)
        b.oval(GOLD,0,21.436,0,.417,.462,.417,10)
        crest(0,22.124,0,1.117)



def terrace():
    # A row of these bays forms a continuous covered walk. The origin is at
    # the centre of the opening, pillars sit either side of the through path.
    with asset("Loggia",151,-121,STONE,.187) as surface:
        for i in range(10):
            split=.651 if i%2 else -.947
            for u,w in ((-2.835,split),(split,2.835)):
                plank(pick(ASH),.5*(u+w),.278+i*.597,-3.767,w-u-.016,.597,.61,.025)
        for k in (-1,1):
            with at(k*2.489):
                for i in range(6):
                    plank(pick(ASH),0,.19+.413*i,0,.681,.412,.944,.027)
                for h,r,t in [(-.253,.961,1.083),(.37,.839,.188),(2.369,.827,.191),(2.563,1.048,.234)]:
                    plank(pick(CAP),0,h,.019,r,t,r+.216,.026)
                beam('87707b',(0,4.117,-.136),(0,5.674,-1.347),.236)
                plank(pick(ASH),0,4.16,-.152,.654,3.051,.844,.053)
        arch_stones(2.067,2.61,.511,.547,13)
        for j in range(16):
            p=lambda k:-2.121+4.242*k/16
            y=lambda k:2.613+sqrt(max(0,2.116**2-k*k))
            u,w=p(j),p(j+1)
            relief(pick(ASH),[(u,y(u)),(w,y(w)),(w,5.541),(u,5.541)],-.016,.748)
        for i in range(7):
            plank(pick(CAP),-2.425+i*.809,5.524,0,.799,.313,1.332,.032)
        for j in range(5):
            x=-2.244+j*1.122
            plank('ad9390',x,6.177,0,1.116,1.123,.356,.019)
            for k in range(4):
                t=k*tau/4
                rod('574a66',(x+.197*cos(t),6.171+.197*sin(t),.172),
                    (x+.197*cos(t),6.171+.197*sin(t),.216),.198,n=9)
            diamond('594255',x,6.172,.22,.266)
            diamond('dcc298',x,6.172,.236,.13)
        plank(CAPITAL,0,6.777,0,5.71,.211,.551,.026)
        plank('746374',0,5.674,-2.36,5.68,.46,4.763)
        plank('a89493',0,6.884,-3.112,5.68,2.776,2.942)
        lancet(-1.272,1.853,-3.337,1.038)
        lancet(1.283,1.853,-3.337,1.038)
        lancet(0,7.94,-1.556,1.06)
        with surface(WOOD):
            for j in range(6):
                plank(pick(OAK),-2.432+.976*j,5.301,-1.663,.184,.236,3.727)
            for k in (-1,1):
                plank('674232',k*2.37,7.638,-1.566,.187,3.947,.197)
                beam('744135',(k*2.269,6.387,-1.489),(k*1.084,8.314,-1.489),.192)
                beam('734327',(0,9.748,-1.557),(k*1.249,8.139,-1.56),.142)
            with at(0,0,-3.144):
                gutter(2.879,2.141,8.437,2.661,6,9,SLATE)
            # Smaller gable interrupts the tiled slope.
            relief('a69587',[(-1.149,8.112),(1.149,8.112),(0,9.667)],-1.727,.363)
            for k in (-1,1):
                for z in (-1.13,-2.112):
                    beam('4c3541',(0,9.884,z),(1.417*k,8.154,z),.181)
                polygon('4c5572',(0,9.887,-1.108),(1.412*k,8.156,-1.114),
                        (1.412*k,8.156,-2.98),(0,9.887,-2.986))
            b.oval(GOLD,0,10.177,-1.264,.121,.189,.119)
        for i in range(2):
            b.vine(2.416-.179*i,6.858,.413,rand(1.371,3.071),1.079)

    with asset("VelvetAwning",159,-121,WOOD,.108):
        for k in (-1,1):
            beam('57332a',(k*1.794,3.487,-1.539),(k*1.794,2.968,1.17),.083)
            rod(BRASS,(k*1.794,3.933,.012),(k*1.794,2.948,1.178),.043,n=6)
        for j in range(9):
            c='b43337' if j%2==0 else 'df9965'
            x=-1.944+j*.432
            b.lookup.clear()
            for i,(z,y) in enumerate(((-1.541,3.611),(-.626,3.243),(.415,3.077),(1.186,3.046),(1.207,2.673))):
                row=[(x+k*.216,y-.081*(k%2),z) for k in range(3)]
                if i:
                    for m in (1,2):polygon(rgb(c,1 if m==1 else .882),prev[m-1],prev[m],row[m],row[m-1])
                prev=row
            diamond(GOLD,x+.216,2.734,1.212,.063)

    with asset("CourierFlag",167,-121,STONE,.112):
        banner(0,0,0)


def flight():
    with asset("KingStair",168,-134,STONE,.239):
        # 9.6 m run, 2.56 m rise. The bottom tread is at its local origin.
        for j in range(20):
            z=-.239-.48*j
            with at(0,.128*(j+1),z):
                split=(-.443 if j%2 else .207)
                pts=[-3.397,-1.724+split,split+.081,1.581+split,3.397]
                for i in range(4):
                    x=(pts[i]+pts[i+1])/2
                    plank(pick(CAP),x,-.151,0,pts[i+1]-pts[i]-.006,.302,.551,.019)
                for k in (-1,1):
                    plank(pick(ASH),k*3.679,.085,0,.584,1.383,.488,.018)
        for k in (-1,1):
            for i in range(5):
                x=k*3.684
                with at(x,.64*i,-2.4*i):
                    plank(pick(CAP),0,.334,0,.773,1.723,.742,.04)
                    plank('bfa497',0,1.221,0,.891,.204,.871,.035)
                    if i%2==0:
                        loft('ab8d84',[(0,1.284,0,.316,.316),(0,1.557,0,.212,.212)],8)
                        b.oval('d2b798',0,1.656,0,.238,.238,.238,9)
                    if i<4:
                        beam('c5a491',(0,.893,0),(0,1.533,-2.4),.334)
                        beam('8a7d88',(0,-.331,0),(0,.31,-2.4),.411)


def windlass():
    with asset("BellWinch",174,-124,WOOD,.096):
        for i in range(4):
            plank(pick(OAK),0,.136,(i-1.5)*.291,3.814,.271,.289,.034)
        for x in (-1.671,.597):
            plank('7f4826',x,1.361,0,.237,2.276,.292,.039)
            beam('8a4c26',(x,1.132,0),(x,.213,.48),.17)
            beam('8a4c26',(x,1.132,0),(x,.213,-.48),.17)
            plank(BRASS,x,.477,0,.272,.227,.348,.034)
            pin(x,.487,.184,.034)
        plank('985326',-.476,2.443,0,3.157,.295,.429,.026)
        for x in (-1.697,.639):
            plank(IRON,x,2.446,0,.208,.352,.476,.017)
            pin(x,2.441,.246,.054)
        crest(-.561,2.476,.224,.28)
        for x in (.873,1.562):
            plank('854826',x,.661,0,.126,.943,.414,.021)
            rod(BRASS,(x-.053,.961,0),(x+.053,.961,0),.337,n=17)
        rod(IRON,(.421,.966,0),(1.911,.966,0),.13,n=12)
        for j in range(11):
            x=.967+.051*j
            rod('d19742',(x,.966,0),(x+.049,.966,0),.247,n=11)
        beam(BRASS,(1.839,.966,0),(1.839,.711,.483),.098)
        rod('c96e2b',(1.828,.711,.483),(2.287,.711,.483),.069,n=8)
        chain('d4a348',[(1.031,1.166,.087),(.149,1.634,.128),(.011,2.257,.083),
              (-.674,2.262,-.013)],[.034]*4,6)


def build():
    b.group("17 · Signal court")
    clock_tower()
    hands()
    terrace()
    flight()
    windlass()
