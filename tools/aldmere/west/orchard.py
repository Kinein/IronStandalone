"""A pear over the path, a beekeeper's rack and the keeper's tools.
The rack and its skeps are independent so the lower shelf can be raided.
Local Y up, Z to the visitor, X across the path.
"""
from math import cos, sin, tau, pi, atan2
from craft import (b, V, BARK, LIME, STONE, HOLLOW, TIMBER, BOARDS, IRON, GOLD, DARK, BRONZE,
                   MOSS, asset, at, finish, chain, loft, lathe, hoop, pin, plank, cable, beam,
                   oval, strip, rod, relief, ridge, rgb, pick, rand, variation)
from wild import root, blade
from field_trees import pad, knot, stool

axes={'Late pear':(-11,7.5,0),'Pear drift':(-10.8,5.51,.049),
      'Bee house':(-11,-4.76,.02),'Corn skep':(-11.82,-4.69,.526),
      'Honey crock':(-9.134,-5.596,.067),'Broken comb':(-10.63,-5.648,.033),
      'Picker ladder':(-8,-5.1,.03),'Crook light':(-12.28,5.12,.042)}

bark=('653b23','774229','8b4b28','472c22','7d4525','68371d','804124','543421')
indigo=('40568b','496ca0','435d97','4a6d9f','376288','344d78','395991','5677a3')
honey=('ffce63','e48b26','db982d','e9a23d','d18627','ecad45','daa345')
husk=('d59943','edb859','f2bd61','dda848','c99135','e8ab57')
petals=('ffe4b9','ffebce','fff8d4','fff0c4','fffada','fff7e2')


def flower(c):
    # Concave five-part corolla, with a folded rim. The under-side is
    # warm in shadow, the tips of the lobes are almost white.
    b.lookup.clear()
    tips=[]
    for i in range(15):
        a=tau*i/15
        r=(1 if i%3 else .49)*rand(.91,1.04)
        tips.append((r*cos(a),r*sin(a),.309 if i%3 else .076))
    for j in range(15):
        b.polygon(rgb(c,.99 if j%2 else .88),(0,0,.01),tips[j-1],tips[j])
        b.polygon(rgb(c,.875),(0,0,-.32),tips[j],tips[j-1])
    rod('ffae31',(0,0,-.17),(0,0,.216),.32,.292,5)


def pear(study):
    with asset('Late pear',HOLLOW,'An out-of-season tree. Arch over the lane to the right of the trunk.',BARK,.166):
        stool(1.09,3.319,bark,not study)
        # A low fork, an elbow back towards the road, and a long dipping
        # limb. The negative space under the elbow is the view from below.
        root([(0,-.7,.02,1.17),(.21,.41,0,1.005),(-.23,1.32,-.1,.752),
              (-.21,2.13,-.049,.627),(.526,2.93,.164,.683),(1.136,3.733,.142,.483),
              (2.31,4.114,.43,.377),(3.612,4.267,.566,.294),(4.352,4.89,.673,.202),
              (5.741,5.181,.816,.109),(6.356,5.688,.732,.035)],15,3,.974,bark)
        arms=[
           [(.289,2.491,.125,.51),(.161,3.473,-.021,.464),(-.667,4.37,-.237,.433),
            (-.912,5.516,-.447,.333),(-.56,6.608,-.426,.221),(.462,7.479,-.35,.098),(.85,8.15,-.265,.046)],
           [(-.389,4.034,-.14,.33),(-1.715,4.514,-.206,.312),(-2.346,4.544,.286,.232),
            (-3.263,5.168,.524,.179),(-3.39,5.889,1.26,.092),(-3.973,6.072,1.49,.045)],
           [(.08,3.34,-.141,.289),(.397,4.113,-1.23,.305),(1.19,4.46,-1.89,.235),
            (1.14,4.936,-2.793,.193),(1.746,5.49,-3.491,.12),(1.484,6.307,-3.94,.041)],
           [(-.876,5.127,-.48,.29),(-1.152,5.81,-1.65,.21),(-2.113,5.926,-2.37,.14),(-2.318,6.947,-2.488,.051)],
           [(-.672,6.551,-.343,.177),(-1.495,6.86,.756,.166),(-1.989,6.764,1.678,.111),(-2.738,7.281,2.21,.042)],
           [(.048,3.782,.137,.292),(.518,4.649,1.11,.261),(.652,4.923,2.374,.202),
            (1.411,5.17,2.924,.156),(1.66,5.857,3.64,.071)],
           [(2.945,4.24,.39,.244),(3.412,5.091,-.514,.221),(3.125,5.929,-1.552,.177),
            (3.344,6.651,-1.986,.116),(4.564,7.069,-2.143,.047)],
           [(3.723,4.454,.589,.191),(4.197,4.864,1.49,.17),(4.242,5.641,2.287,.073)],
           [(4.35,4.924,.615,.139),(5.424,4.852,-.328,.082),(5.859,5.331,-.865,.033)],
           [(-3.113,5.114,.37,.123),(-3.929,5.314,-.615,.096),(-4.341,5.889,-1.516,.035)],
           [(-1.686,4.617,-.122,.193),(-1.7,5.34,1.038,.169),(-.875,5.554,2.474,.084),(-1.293,6.161,3.34,.039)],
           [(1.974,4.081,.338,.195),(2.392,5.476,.216,.145),(2.957,6.16,.68,.069)],
           [(-1.201,5.734,-1.604,.156),(-.205,5.723,-2.482,.123),(.046,6.567,-3.23,.069)]]
        for j,limb in enumerate(arms):
            root(limb,10 if j<4 else 8,2,.81,bark)
        if not study:
            knot(-.28,1.66,.515,.251,-.298)
            knot(1.837,3.951,.696,.179,.063)
            for i in range(8):
                # Ridges sweep up the trunk following the change of lean.
                a=tau*i/8
                k=cos(a)
                m=sin(a)
                path=[(.143+.78*k,.091,.921*m,.211),(.11+.883*cos(a+.19),.621,.834*sin(a+.19),.147),
                      (-.267+.698*k,1.448,-.084+.731*m,.09),(-.16+.587*k,2.242,.562*m,.107),
                      (.536+.538*k,2.874,.177+.605*m,.064),(.936+.434*k,3.459,.161+.39*m,.021)]
                root(path,6,2,.63,bark)
        high=('99b439','a8b934','b2bb43','b2c242','8eab39')
        mid=('6a962a','75922a','8aab36','719533','87a936')
        low=('4c7524','617f29','6d8320','64872d','6f8536')
        crowns=[
            (.61,8.072,-.316,2.458,1.376,2.064),(-1.037,7.513,-.382,2.342,1.297,1.82),
            (-2.133,7.294,1.874,2.106,1.294,1.931),(-2.442,6.81,-2.089,2.373,1.168,1.684),
            (-3.617,5.90,1.64,1.775,1.02,1.51),(-4.361,5.954,-1.219,1.588,1.067,1.892),
            (-1.107,6.123,3.126,1.99,1.224,1.414),(-.116,6.704,-3.327,2.16,1.351,1.559),
            (1.526,6.24,-3.728,1.787,1.069,1.599),(1.061,5.093,-2.759,1.291,.704,1.395),
            (1.623,5.762,3.439,1.719,.974,1.136),(.49,5.381,2.763,1.373,.792,1.388),
            (3.526,6.861,-1.975,2.347,1.156,1.804),(2.615,6.625,.828,2.571,1.461,2.141),
            (3.131,5.878,2.593,1.471,.919,1.198),(4.477,5.742,2.107,1.881,1.146,1.331),
            (4.914,5.487,-.561,1.944,.931,1.751),(5.866,5.128,-.933,1.171,.846,1.32),
            (5.703,5.645,.914,1.525,1.096,1.457),(6.82,5.573,.672,.928,.625,1.131),
            (2.914,4.505,.553,.879,.618,1.081),(-3.271,5.314,-.522,1.26,.834,1.024)]
        for idx,(x,y,z,w,h,d) in enumerate(crowns):
            palette=high if y>=7 else mid if y>5.71 else low
            pad((x,y,z),w,h,d,palette,not study and idx%3==0,tilt=rand(-.248,.242))
            with variation('pear flowers '+str(idx)),finish(LIME):
                for i in range(4 if y<6.45 else 3):
                    a=i*1.737+idx*.956
                    center=(x+.993*w*sin(a),y-h*rand(-.318,.704),z+.993*d*cos(a))
                    with at(*center,yaw=a,pitch=rand(-.377,.871),roll=rand(-1.54,1.549)):
                        oval(pick(palette),0,0,-.256,.602,.341,.457,6,.137)
                        for j in range(2 if not study and i!=2 else 1):
                            with at(.421*j-.142,.211*j-.093,.232-.071*j,roll=rand(-.75,.75),
                                    yaw=.45*j-.221,scale=(.307-.101*j)*rand(.801,1.281)):
                                flower(pick(petals))
    with asset('Pear drift',HOLLOW,'A windrow of spent blossom. Flush with a leafy verge.',LIME,.022):
        for i in range(15):
            with at(rand(-1.36,1.31),rand(.019,.036),rand(-.4,.4),yaw=rand(-pi,pi),
                    pitch=-pi/2+rand(-.13,.14),scale=rand(.046,.093)):
                flower(pick(petals))

def house(study):
    with asset('Bee house',HOLLOW,'Two open shelves. Place skeps at .506 and 1.395 m facing out over +Z.'):
        for sx in (-1,1):
            for sz in (-1,1):
                a=(sx*1.374,-.311,sz*.527)
                d=(sx*1.271,2.52,sz*.409)
                chain(pick(TIMBER),[a,(sx*1.303,1.173,sz*.457),d],[.106,.084,.093],7)
                beam('774126',(sx*1.286,1.647,sz*.435),(sx*.795,2.318,sz*.44),.111)
                if not study:
                    for j in range(3):
                        with at(sx*1.332,.368+j*.04,sz*.49,roll=.118*sx):
                            hoop('c59051',0,0,0,.112,.022,.035,9)
            beam('713e25',(sx*1.31,2.31,.45),(sx*1.31,2.31,-.45),.142)
            for sz in (-1,1):
                beam('a55f2f',(sx*1.435,2.08,sz*.769),(sx*1.435,2.716,0),.138)
        for h in (.506,1.395):
            for i in range(-2,3):
                plank(pick(BOARDS),.033*sin(i),h-.048,.247*i,2.962,.096,.244,.017)
            for x in (-1.326,1.326):
                plank('814a27',x,h-.143,.062,.141,.129,1.378,.021)
                for i in (-1,1):
                    pin(x,h-.143,.754,.034)
            plank('784524',0,h+.164,-.506,2.681,.179,.063,.018)
        for sz in (-1,1):
            chain('603028',[(-1.75,2.26,sz*.59),(.19,2.192,sz*.587),
                   (1.797,2.328,sz*.572)],[.084,.097,.083],6)
            for j in range(3):
                for i in range(11):
                    with at((i-5)*.331+.022*sin(j*4+i),2.291+.216*j+.079*((i-5)/5)**2,
                            sz*(.664-.248*j),pitch=sz*.692,yaw=rand(-.031,.031)):
                        plank(pick(indigo),0,0,0,.336,.081,.529+rand(-.039,.061),.019)
                        if not study and j!=2 and (i+3*j)%4==0:
                            with finish(LIME):
                                oval(pick(MOSS),.022,.039,sz*.136,.118,.016,.076,6,.138)
        chain('304669',[(-1.872,2.968,0),(.03,2.897,0),(1.889,2.979,.008)],[.126,.114,.145],7)
        if not study:
            chain('7f4e33',[(1.36,2.4,.05),(1.79,2.579,.043),(2.43,2.513,.093)],[.079,.057,.032],7)
            cable('47332a',[(2.356,2.516,.074),(2.324,2.25,.071),(2.32,2.121,.076)],.013)
            with at(2.324,1.95,.072,yaw=.729,roll=-.067):
                plank('cf8752',0,-.045,0,.278,.301,.252,.017)
                for s in (-1,1):
                    with at(s*.097,.144,0,roll=-s*.673):
                        plank('583322',0,0,0,.276,.047,.342,.009)
                pin(0,.01,.131,.047,'312221')
                rod('542e20',(0,-.09,.093),(0,-.09,.21),.014,n=6)
    with asset('Corn skep',HOLLOW,'Woven skep bottom at zero. The low entrance faces +Z.',LIME,.16):
        for i in range(10):
            h=.042+i*.072
            r=.355*(1-min(1,(h/.776)**1.85))**.61
            lathe(pick(husk),0,0,[(h-.039,r-.017),(h-.006,r+.008),(h+.036,r-.019)],15,.03*i)
        lathe('f4cb69',0,0,[(.657,.138),(.712,.115),(.749,.078)],11)
        hoop('be832e',0,.756,0,.061,.041,.046,9)
        if not study:
            for i in range(16):
                with at(yaw=i*tau/16):
                    for j in range(2):
                        y=.09+.282*j
                        r=.348*(1-min(1,(y/.776)**1.85))**.61
                        chain(pick(husk),[(-.013,y-.045,r+.009),(0,y,r+.027),
                              (.016,y+.048,r+.006)],[.009,.013,.008],5)
        with at(0,.156,.34):
            plank('8e572a',0,0,0,.202,.111,.044,.017)
            plank('2f2418',0,-.001,.018,.162,.065,.044,.011)
            plank('ab7130',0,-.057,.029,.251,.023,.163,.006)

def tools(study):
    with asset('Broken comb',HOLLOW,'A filter frame on the ground, leaning back on a skep or the shelf.'):
        with at(0,.348,0,pitch=-.401):
            for i in (-1,1):
                plank('9e592d',i*.295,0,0,.056,.728,.078,.011)
                plank('c87a42',0,i*.331,0,.684,.057,.086,.013)
                for j in (-1,1): pin(i*.294,j*.332,.044,.014)
            for i in range(-2,3):
                for j in range(-2,3):
                    if (i,j) in ((-1,2),(-2,2),(2,-2),(0,-2),(-1,-2),(-2,-2)): continue
                    x=.102*i
                    y=.112*j+.048*(i%2)
                    with at(x,y,-.021,pitch=pi/2):
                        lathe(pick(honey),0,0,[(-.021,.067),(.038,.069),(.068,.056)],6)
                        hoop('ffdd7d',0,.068,0,.054,.009,.012,6)
                        if (j*5+i)%3:
                            lathe('a95318',0,0,[(.063,.044),(.07,.039)],6)
    with asset('Honey crock',HOLLOW,'Amber stoneware. A tied linen lid with a loose hem.',STONE):
        lathe('bd5924',0,0,[(0,.111),(.037,.129),(.138,.206),(.214,.202),
              (.326,.156),(.331,.14),(.37,.154)],12)
        hoop('843926',0,.049,0,.137,.029,.035,12)
        hoop('ef9b27',0,.26,0,.181,.019,.017,12)
        with finish(LIME,'linen'):
            cloth=[]
            for j,(r,h) in enumerate(((.019,.41),(.161,.408),(.156,.334),(.202,.283))):
                cloth.append([(r*cos(i*tau/20),h+cos(i*13.9)*.009+(.035*cos(i*2.7) if j==3 else 0),r*sin(i*tau/20)) for i in range(21)])
            # A gathered hem, on a separate under-cap so the fold can lift.
            lathe('ffedce',0,0,[(.367,.152),(.411,.133)],12)
            strip('ffe6b4',cloth,(0,-.013,0))
        hoop(BRONZE,0,.335,0,.162,.026,.023,14)
        for i in (-1,1):cable('935622',[(0,.346,.161),(i*.028,.297,.186),(i*.079,.219,.213)],.011)
    with asset('Picker ladder',HOLLOW,'A narrow three-legged ladder for the apple harvest. Back leg folds out.'):
        for s in (-1,1):
            chain(pick(BOARDS),[(.448*s,-.144,.351),(.389*s,1.173,.132),
                   (.248*s,2.973,-.249)],[.046,.058,.052],7)
        for i in range(9):
            h=.256+.318*i
            w=.511-.069*h
            rod(pick(BOARDS),(-w,h,.317-.194*h),(w,h,.317-.194*h),.039,n=7)
            if not study and i in (0,4,8):
                for s in (-1,1):
                    for j in range(3):
                        hoop('b88b4a',s*(w-.075),h-.042+.044*j,.317-.194*h,.082,.021,.022,7)
        rod('814825',(.019,2.719,-.203),(.016,-.181,-.958),.066,.054,8)
        for s in (-1,1):
            cable('995632',[(s*.341,1.232,.105),(.154*s,1.1,-.28),(.014,1.249,-.571)],.016)
        if not study:
            # One picking bag left hanging off the high rung.
            with at(.252,1.912,.107,roll=-.287):
                with finish(LIME,'linen'):
                    cable('ad8a4c',[(-.121,.195,.015),(-.137,.437,-.18),(.071,.455,-.253),(.163,.203,.06)],.021)
                    lathe('dfc584',0,0,[(-.14,.11),(-.003,.202),(.198,.146),(.274,.17)],9)
                    hoop('973c32',0,.219,0,.157,.021,.06,9)
                for j in range(4):
                    oval(pick(('da3922','e34425','e37132')),rand(-.079,.066),.275+rand(-.016,.031),rand(-.096,.071),.072,n=6)
    with asset('Crook light',HOLLOW,'A hooked post with its lantern at +X. Keep the low brace beyond the shoulder.'):
        chain('7f4422',[(0,-.472,0),(.101,.64,0),(.16,1.641,.019),(.318,2.32,.031),
               (.478,2.978,.04)],[.146,.115,.087,.078,.047],8)
        beam('97512e',(.229,2.044,0),(.956,2.636,0),.089)
        chain('77431e',[(.053,2.45,0),(.754,2.642,0),(1.363,2.683,.045)],[.094,.083,.05],7)
        for i in range(4):hoop('bf9563',.368,2.479+.032*i,.031,.12,.021,.023,8)
        with at(1.194,2.044,.034,yaw=.221):
            rod(IRON,(0,.158,0),(0,.635,0),.019,n=5)
            with at(0,.328,0,pitch=pi/2):
                hoop(IRON,0,0,0,.107,.035,.038,9)
            lathe('653422',0,0,[(-.219,.14),(-.154,.181),(-.123,.143)],6)
            lathe('432d2c',0,0,[(.172,.22),(.222,.234),(.282,.082),(.304,.059)],6)
            with finish(LIME,'glow'):
                lathe('ffbc64',0,0,[(-.138,.149),(.175,.17)],6)
            for j in range(6):
                with at(yaw=j*tau/6):
                    rod(IRON,(.146,-.174,0),(.182,.211,.003),.021,n=5)
                    rod(IRON,(.149,-.166,0),(.087,.208,.16),.011,n=4)


def build(study):
    pear(study)
    house(study)
    tools(study)
