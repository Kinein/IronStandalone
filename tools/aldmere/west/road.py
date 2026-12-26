"""Expedition and Brackenford. The wagon points down the road along +X."""
from craft import (BOARDS, BRONZE, DARK, GOLD, HOLLOW, INK, IRON, LIME, SHARED, STONE, TIMBER, V,
    asset, at, beam, cable, chain, cos, diamond, finish, flagstone, hoop, lamp, lathe, loft, pi,
    pick, pin, plank, quilt, rand, rgb, rod, rope_coil, scallop, sin, sqrt, strip, tau)


def wheel(broken=False):
    with at(pitch=pi/2):
        hoop(BOARDS[3],0,0,0,.622,.111,.139,20)
        with finish(surface='iron'):
            hoop(IRON,0,0,0,.682,.041,.148,20)
            hoop('766158',0,.073,0,.677,.019,.016,20)
        hoop('df9c50',0,.069,0,.581,.027,.02,20)
    rod(TIMBER[1],(0,0,-.17),(0,0,.17),.162,n=12)
    for i in range(10):
        with at(roll=i*tau/10):
            if broken and i in (0,1,2):
                rod('ce8b47',(0,.115,0),(.053,.21+.063*i,.073),.045,.014,5)
                rod(BOARDS[0],(0,.582,0),(-.018,.464,.018),.036,.016,5)
                continue
            rod(pick(BOARDS),(0,.1,0),(0,.598,0),.054,.031,6)
            rod(TIMBER[0],(0,.499,0),(0,.584,0),.034,.055,6)
            with finish(surface='iron'):
                plank(IRON,0,.616,.074,.071,.135,.015)
                pin(0,.618,.09,.019,'c28340')
    for i,(r,z,h,c) in enumerate([(.174,.07,.046,IRON),(.129,.13,.057,BOARDS[2]),
                                    (.135,.18,.04,IRON),(.093,.226,.083,BRONZE),
                                    (.055,.265,.015,INK if broken else GOLD)]):
        rod(c,(0,0,z-h/2),(0,0,z+h/2),r,n=10)


def body():
    for side in (-1,1):
        for i in range(5):
            plank(pick(BOARDS),0,1.076+i*.156,side*(.856+i*.048),3.7,.15,.1,.011)
        plank(TIMBER[2],.01,.908,.733*side,3.98,.212,.172,.028)
        plank(TIMBER[1],0,1.799,1.049*side,3.96,.14,.164,.022)
        rod(TIMBER[0],(1.47,.86,side*.72),(4.07,.42,side*.42),.095,.071,7)
    for j in range(9):
        plank(pick(BOARDS),0,.971,(j-4)*.205,3.88,.113,.2,.009)
    for x in (-1.24,1.24):
        rod(DARK,(x,.7,-1.34),(x,.7,1.088 if x>0 else 1.35),.112,n=9)
        for side in (-1,1):
            if side==1 and x>0:
                continue
            with at(x,.704,side*1.193,yaw=pi if side<0 else 0):
                wheel()
    for x in (-1.72,1.72):
        for j in range(4):
            plank(pick(BOARDS),x,1.12+j*.169,0,.122,.151,1.75+j*.096,.012)
    for side in (-1,1):
        with at(yaw=0 if side>0 else pi):
            for i,x in enumerate([-1.79,-.935,0,.935,1.79]):
                with at(x,1.433,.998,pitch=.268):
                    plank(pick(TIMBER),0,0,0,.143,.962,.151,.02)
                    for j in [-1,1]:
                        scallop(0,.324*j,.088,.81)
                    if i%2==1:
                        ring=V((0,.086,.129))
                        with at(*ring,pitch=.24):
                            with at(pitch=pi/2):
                                hoop('c99443',0,0,0,.087,.021,.022,10)
            # Tie downs loop over the gunwale and return through the brass eyes.
            for j in [-1,1]:
                cable('e0ae62',[(j*.12,1.86,1.074),(j*.82,1.41,1.143),(j*.938,1.43,1.151),
                                 (j*1.2,1.65,1.176),(j*1.707,1.88,1.094)],.022)
                for k in range(3):
                    rod('dab16c',(1.864,.79,j*(.674+k*.025)),(1.864,.965,j*(.674+k*.025)),.018)
            for x in (-1.32,-.47,.43,1.35):
                with at(x,1.347,1.003,pitch=.268):
                    plank('235863',0,0,0,.676,.104,.032,.009)
                    diamond('ebba59',0,0,.028,.044)
                    for j in (-1,1):
                        pin(j*.27,0,.026,.014,'f7c472')
        for x in (-1.38,1.38):
            plank(IRON,x,.832,side*.71,.16,.069,.28,.01)
        with at(2.56,.683,.596*side,roll=-.164):
            for k in range(3):
                rod('c88940',(.114*k,0,0),(.076+.114*k,0,0),.089,n=8)
    plank(pick(TIMBER),3.65,.483,0,.131,.143,1.12,.019)
    for x in (-1.22,.06,1.22):
        plank(TIMBER[2],x,.812,0,.14,.114,1.99,.014)
    # The shattered end of the front axle sits on cribbing.
    for j in range(3):
        rod('d9a25a',(1.23+.055*sin(j*2.7),.706+.04*cos(j*2.7),1.032),
            (1.22+.076*sin(j*2.7),.702+.086*cos(j*2.7),1.215+.06*j),.052,.008,5)
    for i in range(3):
        with at(1.21,.1+.196*i,.86,yaw=i*1.43):
            plank(TIMBER[i],0,0,0,.928-i*.12,.201,.343,.031)
            plank(pick(BOARDS),0,0,.17,.79-i*.12,.08,.011)
    plank(IRON,1.21,.57,.86,.27,.055,.32,.01)
    with at(1.759,1.76,-.88,roll=-.13):
        rod('8d5732',(0,0,0),(0,.768,0),.054,.038)
        for j in range(3):
            rod(BOARDS[j],(0,.695,0),(.027*sin(2*j),.75+j*.06,.026*cos(j*2)),.032,.006,5)
        for y in (.075,.203):
            hoop(IRON,0,y,0,.083,.05,.083,8)
    with at(1.82,1.466,0,yaw=pi/2):
        plank('284e56',0,.041,.019,1.236,.195,.054,.01)
        for x in (-.448,0,.448):
            diamond('dfae58',x,.04,.063,.078)
        for s in (-1,1):
            beam('422a20',(s*.61,.19,0),(s*.61,.43,.439),.071)
        plank('774129',0,.441,.31,1.64,.138,.495,.04)
        plank('cc8b45',0,.49,.346,1.52,.083,.39,.025)
    with at(1.825,2.411,.71):
        rod(IRON,(0,-.32,0),(0,.23,0),.024)
        cable(IRON,[(0,.21,0),(.087,.3,0),(.28,.29,0),(.35,.211,0)],.034)
        lamp(.35,.21,0,.92)


def awning():
    for j in range(5):
        x=(j-2)*.92
        chain('aa7138',[(x,1.804+1.516*sin(k*pi/14),1.061*cos(k*pi/14)) for k in range(15)],[.051]*15,6)
    # The near two gores split on a diagonal. The flaps curl away from the ribs.
    def point(j,t,a,shrink=0,flap=0):
        x=(j-2+t)*.92
        wave=sin(pi*t)
        r=1.065-.057*wave+.013*sin(23*t+j*1.2)*wave
        y=1.811+(1.523*r-shrink)*sin(a)+.012*sin(a*7+t*23)-.036*wave
        z=(1.066*r-shrink)*cos(a)+.012*sin(t*19+a*3)
        return (x,y-flap*.056,z+flap*.065)
    with finish(LIME,'linen'):
        for j in range(4):
            def fabric(a,i):
                return rgb(('e2c482','ffe1a0','efcc8d','f7db9b')[j],.932+.054*sin(3.2*i+j)+.024*cos(a))
            rows=[[],[]]
            for a in range(19):
                for f,shrink in enumerate([0,.021]):
                    pts=[]
                    for i in range(11):
                        t=i/10
                        lower=0
                        if j in (1,2):
                            u=(t+j-1)*.5
                            lower=(.97-.32*u+.094*cos(18*u)+.13*sin(45*u))*sin(pi*u)**.54
                        phi=lower+(pi-lower)*a/18
                        pts.append(point(j,t,phi,shrink,.81*lower if not a else 0))
                    rows[f].append(pts)
            quilt(fabric,*rows)
            for side in (-1,1):
                hem=[point(j,i/10,.027 if side>0 else pi-.027) for i in range(11)]
                if side<0 or j not in (1,2):
                    cable('be864a',hem,.019)
            if j in (1,2):
                cable('faddac',rows[0][0],.014)
                for i in [3,6,8]:
                    a=V(rows[0][0][i])
                    cable('eed099',[a,a+V((.018,-.073,.022)),a+V((-.023,-rand(.16,.29),.058))],.006,4)
        for j in range(5):
            start=.87 if j==2 else .015
            cable('8c5e33',[point(j,0,start+(pi-start)*i/20) for i in range(21)],.024)
            for s in (-1,1):
                if j==2 and s==1:
                    continue
                x=(j-2)*.92
                cable('ae814a',[(x,2.129,s*1.108),(x,1.789,s*1.156),
                                  (x+.014,1.64,s*1.12)],.018)
        # Loose, torn front flap caught on the left bow.
        flap=[[(.04,3.042,.764),(.182,2.91,.944),(.414,2.735,1.073)],
              [(.036,2.675,1.019),(.196,2.602,1.167),(.377,2.56,1.198)],
              [(.116,2.267,1.197),(.163,2.319,1.26),(.302,2.535,1.25)]]
        strip('e8c687',flap,(0,0,-.013))
        for s in (-1,1):
            cable('cd9952',[(1.861*s,3.45-.091*i,cos(i*.1)*.093) for i in range(4)],.012)
        for j in [-1,1]:
            x=1.858*j
            with at(x,2.78,0,yaw=j*pi/2):
                strip('dbad6c',[[(-.67,.373,0),(-.323,.579,0),(0,.652,0),(.323,.579,0),(.67,.373,0)],
                                 [(-.68,.112,.036),(-.332,.083,.071),(0,.053,.106),(.332,.089,.056),(.68,.103,.025)]],
                      (0,0,-.021))
                with at(0,.302,.084,scale=1.08):
                    diamond('835339',0,0,0,.187)
                    diamond('3a7880',0,0,.017,.127)
                    diamond('f2c56a',0,0,.036,.063)


def provisions():
    with asset('Field · Open chest',HOLLOW,'Under the empty expedition chest. Lid is fixed open.'):
        for i in range(6):
            plank(pick(BOARDS),0,.051,(i-2.5)*.117,1.18,.099,.113,.008)
        for s in (-1,1):
            for i in range(4):
                plank(pick(BOARDS),0,.137+i*.131,s*.328,1.231,.127,.056,.009)
                plank(pick(BOARDS),.578*s,.137+i*.131,0,.077,.126,.623,.008)
            for j in (-1,1):
                plank(IRON,.521*s,.337,.367*j,.093,.611,.032,.007)
                for y in [.146,.528]:
                    pin(.52*s,y,.384*j,.022,'ca8b48')
        with at(0,.61,-.354,pitch=-.36):
            for i in range(5):
                plank(pick(BOARDS),0,.067+.136*i,0,1.224,.134,.09,.012)
            for s in [-1,1]:
                plank(TIMBER[0],.503*s,.346,.065,.114,.701,.058,.012)
        scallop(0,.552,.372,1.34)
    with asset('Field · Supply barrel',SHARED,'Bottom of the staves.'):
        lathe(pick(BOARDS),0,0,[(0,.345),(.125,.375),(.512,.413),(.878,.38),(1.01,.333)],14)
        for j in range(14):
            with at(yaw=j*tau/14):
                cable('603723',[(.337,.026,0),(.377,.144,0),(.414,.512,0),(.38,.875,0),(.332,.995,0)],.008,4)
        with finish(surface='iron'):
            for y,r in [(.06,.359),(.215,.389),(.792,.39),(.96,.35)]:
                hoop(IRON,0,y,0,r,.032,.056,14)
            hoop('b88d55',0,1.008,0,.324,.032,.038,14)
        for i in range(-2,3):
            plank(pick(BOARDS),i*.116,1.008,0,.107,.026,2*sqrt(.291**2-(i*.116)**2),.006)
    with asset('Field · Campfire',HOLLOW,'At the centre of the ashes.',STONE):
        for j in range(11):
            a=j*tau/11
            flagstone(.771*cos(a),.18,.771*sin(a),.262,.224,.24)
        for i in range(12):
            with at(yaw=tau*i/12):
                rod('412b28',(.084,.193,.037),(.518,.122,.034),.062,.083)
        with finish(surface='glow'):
            for i in range(14):
                with at(yaw=tau*i/14):
                    loft(pick(['ff7a15','eb4715','f69c2a']),[(.206,.125,0,.126,.052),(.159,.269,0,.097,.06),
                         (rand(.082,.196),rand(.35,.525),.03,.019,.009)],5)
        for j in range(3):
            with at(yaw=tau*j/3+.21):
                rod(pick(TIMBER),(.941,-.052,0),(-.16,1.94,0),.045,.035,6)
        for j in range(4):
            hoop('b98b51',0,1.57+j*.028,0,.112,.035,.038,10)
        cable(IRON,[(0,1.59,0),(0,1.284,0),(.32,.888,0)],.017)
        cable(IRON,[(0,1.284,0),(-.32,.888,0)],.017)
        with finish(surface='iron'):
            lathe('393137',0,0,[(.552,.176),(.598,.295),(.723,.365),(.863,.358),(.954,.279)],14)
            hoop('746456',0,.94,0,.291,.052,.045,14)
    with asset('Field · Torn shelter',HOLLOW,'Centre of the empty sleeping space. Front is open.'):
        for z in (-1.324,1.324):
            for s in (-1,1):
                beam(TIMBER[0],(s*1.674,-.018,z),(-s*.212,2.384,z),.086)
        rod('774e32',(0,2.139,-1.566),(0,2.139,1.565),.063)
        for s in (-1,1):
            for j in range(4):
                grid=[]
                for k in range(10):
                    row=[]
                    for i in range(5):
                        u=i/4
                        gap=0
                        if s==1 and j==2:
                            gap=.38*max(0,sin(u*pi))*(1+.19*sin(u*19))
                        t=(1-gap)*k/9
                        row.append((s*(1.586*t-.077*sin(t*pi)+.026*sin(4*pi*u)),2.196-2.12*t,
                                    -1.375+(j+u)*.688))
                    grid.append(row)
                strip('d9b573' if j%2 else 'dbba80',grid,(-.018*s,-.013,0))
            for z in [-1.34,1.34]:
                cable('c48c4c',[(0,2.194,z),(s*1.6,.066,z),(s*1.98,.11,z*1.12)],.014)
                rod(TIMBER[0],(s*1.89,-.06,z*1.12),(s*2,.24,z*1.12),.048)
    with asset('Field · Rope coil',SHARED,'Place on a floor or worktop.'):
        rope_coil(0,.002,0,1.23)
    with asset('Field · Trestle table',SHARED,'Floor centre. Top at 0.91 m.'):
        for x in [-.816,.816]:
            for s in [-1,1]:
                beam(pick(TIMBER),(x,.01,s*.451),(x,.84,-s*.271),.114)
            plank('553524',x,.779,0,.163,.144,.99,.017)
        plank(pick(BOARDS),0,.42,0,1.93,.107,.101,.01)
        for i in range(5):
            plank(pick(BOARDS),0,.861,(i-2)*.205,2.17,.094,.2,.012)


def build():
    with asset('Expedition · Broken wagon',HOLLOW,'Axle midpoint at ground. Missing forward wheel faces −Y.'):
        body()
        awning()
    with asset('Expedition · Thrown wheel',HOLLOW,'Tyre tangent to ground. Hub faces −Y.'):
        with at(y=.704):
            wheel(True)
    provisions()
