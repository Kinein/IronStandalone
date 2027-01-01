"""Greenhollow · the timber landing and the small iron working.
Socket coordinates are in metres, +Y up, +Z towards the approach.
"""
from math import cos, sin, tau, pi, sqrt, atan2
from craft import (b, V, HOLLOW, asset, at, plank, beam, loft, lathe, hoop, pin, oval, rod,
                   strip, quilt, relief, chain, finish, cable, rgb, pick, rand, TIMBER, BOARDS, CLAY,
                   GOLD, CREAM, DARK, IRON, WOOD, STONE, LIME, BRONZE, MOSS, BARK)

axes={'Log shelter':(.1,2.1,0),'Saw block':(.7,-.6,0),'Skid log':(-1.26,-2.72,.13),
      'Barked alder':(-4.2,-4.8,0),'Coppice stool':(-4.2,-4.8,0),
      'Ore windlass':(6,4,0),'Ore bucket':(6,1.81,2.75),'Fallen cart':(7,-3.3,0),'Mattock':(5.83,-4.76,.054),
      'Riven slate':(3,-2,0),'Iron flowers':(3,-2,0)}
bark=('684329','593422','674029','52332a','754129','764529','71442c')
canvas=('366870','40777b','437d82','477e84','467c80')
shale=('58535b','72615c','52525a','81726a','675d5f')


def shed_cover():
    # The ridge is drawn tight between forks and the two panels sag over it.
    def point(u,v):
        x=-.17+2.344*u+.047*sin(7*v+u)
        z=1.656*v+.039*sin(9*u+v)
        h=2.74-.916*abs(u)-.174*sin(abs(u)*pi)-.105*(1-v*v)
        h+=.051*sin(14*v+3*u)+.031*sin(9*v-17*u)-.062*u*v
        return x,h,z
    grid=[[point(i/8,j/10) for i in range(-8,9)] for j in range(-10,11)]
    with finish(LIME,'linen'):
        strip(lambda i,j: 'bcb98d' if j in (1,16) else canvas[min(abs(j-8)//2,4)],grid,(0,-.041,0),.018)
        for v in (-1,1):
            cable('8c9f79',[point(i/8,v) for i in range(-8,9)],.021,5)
            for i in range(5):
                x,y,z=point(-.899+i*.035,v)
                rod('dfc898',(x,y+.01,z-.039*v),(x+.02,y-.072,z+.035*v),.009,n=5)
        for u in (-1,1):
            grid=[]
            for j in (0,1):
                row=[]
                for i in range(21):
                    x,y,z=point(u,i/10-1)
                    row.append((x+j*.046*u,y-.014-j*(.156+.049*cos(1.7*i)),z))
                grid.append(row)
            strip(lambda _,j:canvas[j%5],grid,(u*.031,0,0))
        # Reinforce each seam and hem the long scalloped return. Avoid
        # a dark, straight stripe across the open side of the shelter.
        for u in (-.625,0,.625):
            cable('729e92',[point(u,j/10) for j in range(-10,11)],.014,6)
        for s in (-1,1):
            for u in (-.91,.875):
                x,y,z=point(u,s)
                with at(x,y,z):
                    strip('ca9c64',[[(-.054,.056,.017),(.054,.048,.018)],
                          [(-.052,-.066,.061),(.04,-.071,.063)],
                          [(-.033,-.156,.027),(.046,-.139,.038)]],(0,0,-.014))
    for j in range(3):
        x=(-2.33,-.177,2.025)[j]
        # The fork peeks above the tarp on the corner poles.
        h=1.832 if j!=1 else 2.691
        rod('623e2c',(x,h-.224,-1.69),(x,h-.207,1.678),.08,.089,8)
        for s in (-1,1):
            z=s*1.436
            a=x+.034*s
            chain(pick(bark),[(x+s*.131,-.431,z-.062),(x,.615,z+.016),
                  (a,h-.22,z),(a+.056,h+.175,z+.009)],[.113,.092,.084,.057],8)
            rod('a76239',(a,h-.351,z),(a-.167,h+.16,z-.04),.073,.04,7)
            for k in range(4):
                hoop(('c59762','ae814f')[k%2],a,h-.29+.041*k,z,.118,.049,.038,9)
            cable('bb9356',[(a,h-.39,z),(a+.142,h+.024,z-.142),
                    (a-.113,h+.024,z-.103),(a-.063,h-.277,z+.124)],.021)
            if j!=1:
                beam('805134',(x,h-.768,z),(x,h-.148,z*.56),.096)
    for z in (-1.038,.947):
        rod('643b25',(-1.99,.062,z),(.821,.062,z),.132,.126)
    for i in range(4):
        for j in range(5-i):
            x=-1.674+.492*j+.249*i
            y=.388+.424*i
            z=rand(.918,1.267)
            r=rand(.222,.25)
            rod(pick(bark),(x,y,-1.281),(x,y,z),r,r+.003,15)
            for side,d in ((1,z),(-1,-1.281)):
                rod(pick(('dca26b','cf9b65','e8b982')),(x,y,d-.019*side),
                    (x,y,d+.006*side),r*.875,r*.897,16)
                # Eccentric rings and radial splits on the cut, with
                # pale sapwood visible just inside the dark rind.
                u,v=rand(-.044,.033),rand(-.042,.042)
                for k,(ratio,c) in enumerate(((.722,'b47743'),(.666,'e7b577'),
                          (.415,'bf8750'),(.357,'d7a563'),(.112,'855631'))):
                    a=x+u*(1-ratio)
                    f=y+v*(1-ratio)
                    rod(c,(a,f,d+.001*side),(a,f,d+(.009+.0034*k)*side),r*ratio,n=14)
                with at(x,y,d+.022*side,roll=rand(-pi,pi)):
                    rod('775138',(0,.203,0),(.033,.073,.001),.012,.003,5)
                    if j%2==0:
                        rod('80522b',(-.167,-.134,0),(-.116,-.068,.002),.008,.002,5)
    # The stack of kindling occupies only one side, leaving a shelter.
    for j in range(3):
        with at(.93+.36*j,0,rand(-.7,.18),roll=rand(-.11,.1)):
            for k in range(7):
                t=k*tau/7
                rod(pick(BOARDS),(.095*cos(t),-.064,.095*sin(t)),
                    (.104*cos(t),rand(.614,.783),.104*sin(t)),.058,.053,6)
            for y in (.16,.5):
                hoop('edc17a',0,y,0,.159,.024,.044,9)


def splitting_block():
    with finish(BARK):
        loft('7f4b2d',[(0,-.32,0,.65,.587),(-.034,.05,.01,.593,.503),
             (.018,.266,.016,.442,.452),(0,.7,0,.451,.455)],11,.055,.184)
        for i in range(10):
            with at(yaw=i*tau/10):
                loft(pick(bark),[(0,-.213,.516,.152,.252),(.074,.141,.412,.157,.157),
                     (.023,.287,.392,.11,.102),(-.037,.69,.384,.074,.065)],6,.19)
    for i in range(6):
        r=.416-.071*i
        lathe(('f2c07c','c58547','eeb879','e5a060','f1ba79','a56535')[i],
              -.012-.008*i,.009,[(.681,r),(.715+i*.0017,r*.988)],12,.274)
    for i in range(4):
        with at(yaw=i*1.31):
            rod('75442b',(.008,.724,.421),(.041,.724,rand(.134,.28)),.013,.003,5)
    with at(.069,.686,.015,yaw=.37,roll=-.366):
        chain('aa6833',[(-1.014,.246,0),(-.943,.255,0),(-.773,.201,-.017),
                         (-.39,.214,.005),(.197,.237,0)],[.069,.061,.041,.045,.054],9)
        with finish(surface='iron'):
            relief('424148',[(-.143,.107),(-.119,.33),(.118,.362),(.29,.089),
                        (.32,.018),(.31,-.033),(.059,.045),(-.037,.11)],0,.17)
            relief('b4c8cb',[(.037,.055),(.27,.012),(.31,-.033),(.27,-.071),
                  (.056,-.014),(-.006,.032)],0,.174)
            for s in (-1,1):
                pin(-.031,.22,s*.079,.023,'cc9b57')
        for i in range(6):
            with at(-.727-i*.032,.208+.01*cos(i),-.01,roll=pi/2):
                hoop('654128',0,0,0,.051,.017,.031,8)


def coppice(study):
    with asset('Log shelter',HOLLOW,'Wood shed open on the right. Align the cut ends and the path at +Z.'):
        shed_cover()
    with asset('Saw block',HOLLOW,'Useful marker for a woodlot. The axe haft leans left.'):
        splitting_block()
    with asset('Skid log',HOLLOW,'A fallen trunk, cut ends along X. Bury a third of its thickness.',BARK):
        chain('68432e',[(-2.355,.345,.033),(-.31,.362,.006),(1.59,.334,-.15),(2.44,.307,-.093)],[.452,.429,.384,.35],10)
        for i in range(13):
            with at(.041,.342,-.068,pitch=i*tau/13):
                k=pick(bark)
                chain(k,[(-2.347,.391,.086),(-1.298,.403,-.011),(.601,.351,.05),
                         (1.432,.328,-.029),(2.412,.306,-.023)],[.044,.067,.048,.077,.034],6)
        for s in (-1,1):
            x=s*2.355+.081*(s+1)*.5
            z=.03 if s<0 else -.089
            for i,r in enumerate((.322,.242,.216,.121,.089,.027)):
                rod(('e4b372','8b522c','d1985a','82532e','d49751','704223')[i],
                    (x-s*.061,.323,z),(x+s*(.033+i*.008),.327,z-.008*i),r,n=10)
        for i in range(5):
            with finish(LIME):
                oval(pick(MOSS),1.02+i*.218,.69,-.022,.24,.084,.162,6,.16)
        chain('885433',[(-1.61,.417,.031),(-1.47,.669,.254),(-1.262,.761,.409)],[.147,.119,.099],7)
        rod('e8b471',(-1.272,.754,.401),(-1.243,.771,.424),.079,.077,7)
    with asset('Coppice stool',HOLLOW,'The cut surface remains when its matching alder is felled.',BARK):
        loft('654536',[(0,-.41,0,.32,.32),(.01,.07,-.018,.281,.26),(0,.369,0,.204,.2)],9,.053)
        for i in range(5):
            with at(yaw=i*1.261):
                chain(pick(bark),[(0,.283,.11),(-.044,.137,.232),(.032,.014,.491),
                      (-.064,-.09,.767)],[.089,.119,.073,.023],6)
        for i in range(3):
            r=.18-.061*i
            lathe(('f2c07c','cf8d51','f1ba79')[i],0,-.0031*i,[(.358,r),(.372+i*.004,r)],11)
    with asset('Barked alder',HOLLOW,'Set on the stool. Twin pale cuts mark an alder that can be felled.',BARK):
        from field_trees import pad
        # The pale blaze passes round the whole trunk. Its cuts read even
        # when this tree faces away from the visitor.
        chain('7a533a',[(0,.333,0),(-.073,1.585,.039),(-.032,2.146,.092),
                  (.416,2.816,-.202),(.391,3.636,-.094),(.009,4.443,-.221),
                  (.196,5.527,-.462)],[.192,.174,.165,.141,.117,.091,.032],10)
        for i in range(8):
            with at(yaw=i*tau/8):
                rod(pick(bark),(-.026,.371,.166),(.021,.836,.156),.038,.017,6)
        for i,h in enumerate((.918,1.196)):
            with at(-.041-.014*i,h,.023,roll=.087,pitch=-.12):
                lathe('b77037',0,0,[(-.024,.191),(.013,.207),(.155,.2),(.17,.18)],10)
                lathe('ffe6a4',0,0,[(0,.208),(.12,.21),(.15,.193)],10)
        # A high fork and three subordinate forks support the asymmetric crown.
        for points,radii in [
            ([(-.056,1.89,.064),(-.351,2.416,.227),(-.873,2.709,.386),
              (-1.24,3.115,.511),(-1.379,3.89,.48)],[.117,.107,.095,.075,.026]),
            ([(.391,3.05,-.141),(.921,3.588,.16),(1.264,3.796,.56),(1.412,4.49,.789)],[.089,.073,.052,.026]),
            ([(.127,2.407,-.01),(.274,2.783,-.612),(.658,3.273,-.91),
              (.809,4.389,-1.45)],[.103,.078,.073,.034]),
            ([(-.763,2.636,.39),(-.93,2.984,-.057),(-.797,3.683,-.773)],[.081,.058,.022]),
            ([(1.161,3.707,.462),(1.909,3.903,.191),(2.16,4.126,.15)],[.061,.035,.017]),
            ([(.16,4.13,-.166),(-.529,4.374,.202),(-.88,4.921,.351)],[.082,.054,.03]),
            ([(-1.151,3.03,.47),(-1.688,3.271,.7),(-1.97,3.637,.614)],[.057,.042,.026]),
            ([(-.006,2.119,.089),(-.124,2.316,.337),(.013,2.566,.481)],[.089,.067,.058])]:
            chain(pick(bark),points,radii,7)
        low=('498344','537d34','67902a','719835')
        high=('8caf3b','9ab842','afbf3e','82af46')
        for x,y,z,w,h,d in [
            (.35,5.512,-.73,1.196,.784,1.118),(-.573,4.965,.167,1.24,.833,.94),
            (-1.19,3.954,.555,1.352,.76,1.031),(-2.051,3.699,.541,.727,.52,.728),
            (-.754,3.883,-.785,.89,.757,.881),(.705,4.456,-1.321,1.131,.774,1.026),
            (1.214,4.29,.681,1.076,.778,1.015),(2.006,4.034,.346,.711,.501,.813),
            (.212,4.806,.616,.945,.635,.955),(-.84,5.537,.162,.797,.421,.658),
            (-1.487,4.383,.933,.762,.391,.631),(1.434,4.839,.911,.699,.484,.647),
            (1.387,5.043,-.581,.843,.484,.645)]:
            pad((x,y,z),w,h,d,high if y>4.32 else low,not study,tilt=rand(-.32,.27))


def hoist():
    with asset('Ore windlass',HOLLOW,'Crane base. Attach the bucket 2.19 m forward and 2.75 m up.'):
        for s in (-1,1):
            x=s*.808
            for k in (-1,1):
                with at(x,1,0,yaw=pi/2):
                    # These continue down into the rock and through the sills.
                    from craft import ridge
                    ridge((k*1.334,-1.47,0),(0,1.36,0),.245,.213,pick(TIMBER))
                    for f in (.131,.764,.949):
                        with at(k*1.334*(1-f),-1.47+f*2.83,0,roll=atan2(2.83,-k*1.334)):
                            with finish(surface='iron'):
                                plank('594a44',0,0,0,.146,.271,.231,.01)
                            for a in (-1,1):
                                pin(.007,0,.111*a,.034,'ab8964')
            plank(pick(BOARDS),x,.123,0,.236,.241,2.733,.024)
            plank('784631',x,1.085,0,.252,.263,1.558,.023)
            for k in (-1,1):
                with finish(surface='iron'):
                    plank('584a42',x,1.085,k*.51,.275,.286,.149,.015)
                rod('cd985f',(x-.15,1.085,k*.51),(x+.15,1.085,k*.51),.052,n=8)
            # Width of the roller deliberately leaves room for the pawl.
            beam('a26939',(x,2.061,-.583),(x,2.716,2.33),.183)
            beam('6c3a25',(x,1.18,.514),(x,2.48,1.586),.135)
            with at(x,2.71,2.162,roll=pi/2):
                plank('4e4036',.011,0,0,.246,.219,.291,.031)
                lathe('a3845a',0,0,[(-.13,.061),(.13,.061)],8)
        for z in (-.966,.966):
            beam('603520',(-.81,.06,z),(.81,.06,z),.183)
        rod('744223',(-1.41,1.085,0),(1.239,1.085,0),.157,n=10)
        rod('aa6942',(-.651,1.085,0),(.649,1.085,0),.327,n=14)
        for s in (-1,1):
            with at(.59*s,1.085,0,roll=pi/2):
                lathe('7c492e',0,0,[(-.063,.427),(-.041,.46),(.057,.46),(.069,.43)],14)
                with finish(surface='iron'):
                    hoop('534641',0,0,0,.458,.046,.069,14)
            with at(1.007*s,1.085,0,roll=pi/2):
                lathe('422f29',0,0,[(-.091,.232),(.095,.232)],10)
                lathe('a77943',0,0,[(-.109,.183),(.103,.183)],10)
        with at(-1.29,1.09,0,yaw=-pi/2):
            with at(roll=-.63):
                plank('593629',0,.251,0,.18,.781,.109,.024)
                pin(0,0,.057,.058,'d3994c')
                rod('503735',(0,.534,0),(0,.534,.517),.061,n=8)
                rod('c07b41',(0,.534,.135),(0,.534,.539),.085,.087,n=9)
                rod('5e4536',(0,.534,.494),(0,.534,.57),.099,n=9)
        for i in range(17):
            with at(-.487+.061*i,1.09,0,roll=pi/2+.011):
                hoop(('b8844d','d19b63','a57843')[i%3],0,0,0,.355,.061,.057,16)
        with at(0,2.736,2.19,roll=pi/2):
            rod('584735',(0,-.988,0),(0,.988,0),.082,n=9)
            lathe('5e3a23',0,0,[(-.144,.279),(-.093,.308),(-.058,.257),(.058,.257),
                  (.096,.305),(.147,.276)],14)
            for s in (-1,1):
                with finish(surface='iron'):
                    hoop('715844',0,s*.118,0,.285,.031,.048,15)
            for h in (-.54,.54):
                lathe('be965a',0,0,[(h-.039,.108),(h+.039,.108)],8)
        cable('d2a35e',[(.372,1.39,-.2),(.314,1.464,-.057),
              (-.015,2.952,2.013),(0,3.019,2.164),(0,2.991,2.33),
              (0,2.825,2.458),(0,2.666,2.47),(0,2.658,2.192)],.034,7)
    with asset('Ore bucket',HOLLOW,'Hang from the nose of a windlass. Origin at the axle.'):
        rod('ad7f4e',(0,.034,0),(0,-.873,0),.033,n=7)
        for y in (-.775,-.824,-.871):
            hoop('cc9c61',0,y,0,.056,.043,.041,8)
        with finish(surface='iron'):
            with at(0,-.952,0,pitch=pi/2):
                hoop('372d2b',0,0,0,.104,.052,.044,12)
            cable('514441',[(.331*cos(i*pi/10),-1.337+.326*sin(i*pi/10),0)
                  for i in range(11)],.025,7)
            lathe('594b43',0,0,[(-1.827,.228),(-1.779,.255),(-1.327,.326),
                  (-1.253,.332),(-1.247,.286),(-1.734,.211)],12)
            for y,r,t in [(-1.779,.253,.061),(-1.429,.311,.048),(-1.276,.339,.067)]:
                hoop('866953',0,y,0,r,.032,t,12)
            for i in range(12):
                with at(yaw=i*tau/12+pi/12):
                    pin(0,-1.43,.31,.024,'b49969')
            for s in (-1,1):
                rod('a9774a',(.259*s,-1.347,0),(.367*s,-1.347,0),.053,n=8)


def gem(u,v):
    return .686-.246*v-.098*abs(u)


def seam():
    with asset('Riven slate',HOLLOW,'A vein face. Set the iron at the same pivot.',STONE):
        # Four individual plates with sheared faces expose an oblique seam.
        for i,(l,r,h) in enumerate([(-1.248,-.636,1.286),(-.716,.029,1.614),
                                     (-.089,.764,1.76),(.614,1.241,1.983)]):
            col=pick(shale)
            u=.5*(l+r)
            v=.841+u*.591
            a=(r-l)*.633
            loft(col,[(u-.327,-.916,.013,a,.658),(u-.204,.072,-.031,a*.95,.70),
                 (u+.065,v-.08,-.107-v*.173,a,.701),
                 (u+.186,h-.116,-.397,a*.82,.652),(u+.254,h,-.434,a*.74,.516)],6,.081,.152)
            for j in range(3):
                x=u-.146+j*.071
                y=v-.147-.093*j
                with at(x,y,gem(x,y)-.1,roll=.43):
                    loft(pick(shale),[(0,-.114,0,.273,.115),(.015,.006,0,.341,.167),
                           (.083,.108,0,.318,.138)],5,.117,.18)
            with finish(LIME):
                oval(pick(MOSS),u+.242,h-.012,-.352,.415,.107,.345,7,.162)
        for i in range(8):
            x=i*.341-1.148
            y=.854+x*.58
            with at(x,y,gem(x,y)-.091,roll=.49):
                loft('403d49',[(0,-.263,0,.309,.205),(.053,.102,-.017,.416,.191),
                     (.028,.251,-.036,.366,.201)],6,.126,.112)
    with asset('Iron flowers',HOLLOW,'The removable metal in the exposed layer of slate.',STONE):
        with finish(surface='iron'):
            for x,v,d in [(-1.081,.162,.137),(-.852,.382,.183),(-.66,.469,.113),
                  (-.526,.464,.233),(-.211,.74,.212),(-.03,.86,.157),(.096,.817,.116),
                  (.246,1.03,.23),(.552,1.201,.124),(.704,1.323,.201),(.862,1.426,.154),
                  (1.087,1.393,.113)]:
                with at(x,v,gem(x,v)+.031,roll=.424,pitch=.136):
                    loft(pick(('81a8c0','a1b7c8','597c9f','84a8c6')),
                         [(0,-d,-.076,d*.819,d*.924),(0,-.014,0,d*1.132,d*1.073),
                          (.045,d*.68,.031,d*.841,d*.896),(.031,d,.079,d*.452,d*.517)],6,.175,.057)
                    rod('c0e8ff',(-d*.33,d*.41,d*.86),(d*.41,d*.78,d*.94),.018,.006,6)
                    rod('b8d5e0',(d*.39,-d*.61,d*.913),(d*.774,-d*.24,d*.81),.014,.005,5)


def barrow():
    with asset('Fallen cart',HOLLOW,'An abandoned two-wheel ore cart. Drawbars point to the path.'):
        with at(0,.616,0,pitch=.375,roll=-.133):
            # Two slightly different wheels, one broken axle and a tipped box.
            rod('643b25',(-.911,-.085,-.263),(.91,-.085,-.263),.091,n=8)
            for s in (-1,1):
                with at(.747*s,-.136,-.263,roll=pi/2+s*.076,yaw=.17*s):
                    hoop('734424',0,0,0,.543,.098,.145,14)
                    with finish(surface='iron'):
                        hoop('524546',0,0,0,.59,.041,.157,14)
                    for i in range(10):
                        with at(yaw=i*tau/10):
                            if s==1 and i in (0,1):
                                beam('995429',(.043,0,0),(.188,0,.06*i),.063)
                            else:
                                beam('925229',(.087,0,0),(.531,0,0),.064)
                                pin(.431,0,0,.012,'db9958')
                            rod('c88957',(.542,-.085,0),(.542,.096,0),.021,n=6)
                    lathe('a46a37',0,0,[(-.16,.101),(-.116,.143),(.12,.137),(.16,.109)],10)
                    lathe('574236',0,0,[(-.173,.094),(.175,.094)],8)
                    lathe('aa7f55',0,0,[(-.177,.066),(.179,.066)],7)
            for i in range(6):
                plank(pick(BOARDS),(i-2.5)*.181,.119,0,.177,.084,1.533,.016)
            for s in (-1,1):
                for i in range(3):
                    with at(.542*s,.234+i*.177,-.081,roll=-.132*s):
                        plank(pick(('a53f26','9d3e2a','bb4b2a','c45a3d')),i*s*.017,0,0,.085,.168,1.383,.013)
                    if s<0:
                        plank('8b3724',0,.234+i*.177,-.764,1.064,.152,.093,.017)
                beam('78421f',(s*.371,0,-.851),(s*.371,0,1.941),.129)
                rod('8d532a',(s*.37,.004,1.856),(s*.374,-.031,2.139),.063,.061,7)
                for k in (-1,1):
                    with at(s*.612,.422,k*.574-.077,roll=-.104*s):
                        plank('61392c',0,0,0,.109,.761,.114,.014)
                        with finish(surface='iron'):
                            for h in (-.166,.167):
                                plank('554544',0,h,0,.127,.072,.126,.012)
                                rod('b68248',(-.068,h,0),(.068,h,0),.018,n=6)
            for i in range(11):
                x,z=rand(-.361,.364),rand(-.479,.387)
                with finish(STONE):
                    oval(pick(shale),x,.232,z,rand(.132,.231),rand(.114,.178),.184,6,.138)
    with asset('Mattock',HOLLOW,'Rest on a low stone, blade towards the quarry face.'):
        with at(0,.211,0,yaw=.23,roll=-.401):
            rod('af6937',(-.57,0,0),(.613,0,0),.054,.033,8)
            for i in range(5):
                with at(.334+.043*i,0,0,roll=pi/2):
                    hoop('6c4536',0,0,0,.041,.012,.038,9)
            with finish(surface='iron'):
                plank(IRON,-.48,0,0,.116,.196,.137,.03)
                chain('656776',[(-.283,-.434,0),(-.42,-.244,0),(-.486,0,0),
                     (-.454,.273,0),(-.392,.501,0)],[.01,.04,.063,.039,.023],6)
                relief('989496',[(-.484,.329),(-.421,.288),(-.346,.413),(-.381,.441)],0,.184)


def build(study):
    coppice(study)
    hoist()
    seam()
    barrow()
