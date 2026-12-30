"""Hollowbank headgear, spillway, bedded rock and the trees at either end of the mystery.
Y up, +Z facing the player. The watercourse is supplied by the landscape.
"""
from math import sin, cos, pi, tau
from craft import (b, V, BARK, LIME, STONE, HOLLOW, TIMBER, BOARDS, IRON, GOLD, DARK, BRONZE,
                   MOSS, asset, at, finish, chain, loft, lathe, hoop, pin, plank, cable, beam,
                   oval, strip, rod, relief, ridge, rgb, pick, rand, variation, quilt, flagstone, lamp)
from wild import root, blade
from field_trees import knot, pad, stool
from windthrow import cut, fern
from wayboard import wayboard

axes={'Red Sail fork':(15.23,-4.56,.04),'Ore headframe':(16.127,-12,.055),
      'Rail stop':(17.16,-15.86,.047),'Blast face':(9.4,-12,.046),
      'Alder flume':(.368,-10,.083),'Blue schist':(-7.474,-13,.07),
      'Three knocks':(4.791,-13.57,.081),'Wolf oak':(-16,-11,0),
      'Old thorn':(-2.034,-15.347,.045),'Strand':(-2.034,-15.347,.045)}
# Locations in the Blender gallery are Z up. Each moving part keeps
# its own socket for export, so the pulley can turn without sliding.
for key,x,y,z in [('tub',0,.857,.536),('ore',0,.857,.536),('ropes',0,7.244,.536),
                  ('wheels',0,7.244,0),('drum',0,3.379,-1.136)]:
    u,v,w=axes['Ore headframe']
    axes['Skip '+key]=(u+x,v-z,w+y)
bark=('684329','593422','774326','483026','70432c','653e28','593327','674329')
moss=('507533','597938','7b903e','688838','94a63e')
slate=('575871','655d64','6f6a78','53505c','6b6462')
frost=('c8e8d4','dae7d2','fff6c1','e9ffe1','ceefe6')


def lean(sx,sz):
    return 1.119 if sx<0 and sz>0 else .692


def frame(study):
    with asset('Ore headframe',HOLLOW,'Foot of the twin trestles. Central skip well 1.65 m wide, rope over a pair of crown pulleys.'):
        for sx in (-1,1):
            for sz in (-1,1):
                a=(sx*1.94,-.691,sz*1.786)
                top=(sx*(1.94-lean(sx,sz)),8.448,sz*.884)
                beam(pick(TIMBER),a,top,.403)
                with finish(STONE):
                    plank('8a7163',sx*1.843,.037,sz*1.731,.896,.839,.888,.068)
                beam('713f28',(sx*1.76,1.367,sz*1.498),
                     (sx*(1.94-.696*lean(sx,-sz)),5.668,-sz*1.182),.217)
                beam('673926',(sx*1.781,2.526,sz*1.537),(sx*1.772,2.524,-sz*1.501),.222)
                beam('724022',(sx*1.762,3.892,sz*1.361),(sx*2.186,5.784,sz*1.387),.182)
                if not study:
                    collars(sx,sz)
            beam(pick(TIMBER),(sx*1.528,5.763,-1.15),(-sx*1.518,7.828,-.944),.217)
        for z in (-1.133,1.133):
            plank('784329',0,5.832,z,5.135,.338,.356,.045)
            plank('6c3524',0,7.962,z*.82,3.71,.271,.266,.027)
        for i in range(-4,5):
            if -1<=i<=1: continue
            plank(pick(BOARDS),i*.544,6.057,0,.524,.163,3.21,.021)
        for s in (-1,1):
            with at(s*1.146,8.691,0,roll=-s*.337):
                for i in range(9):
                    plank('86412b' if i%2 else 'b04d27',0,.014*sin(i),.441*(i-4),
                          2.547+rand(-.101,.103),.152,.456,.023)
            beam('573726',(s*2.219,8.201,-1.92),(s*2.219,8.201,1.931),.232)
            for z in (-1.714,1.715):
                beam('542e22',(s*2.319,8.166,z),(0,9.001,z),.217)
        beam('d97531',(0,9.09,-2.173),(0,9.09,2.112),.259)
        winch(study)
    tackle(study)


def stop(study):
    with asset('Rail stop',HOLLOW,'Seat across the last .65 m of haul track. Pair of red end plates toward +Z.'):
        for s in (-1,1):
            plank(pick(TIMBER),s*.654,.519,0,.18,1.076,.233,.02)
            beam('734020',(s*.643,.011,-.722),(s*.643,.937,0),.166)
        plank('825034',0,.863,.163,2.124,.421,.261,.048)
        if not study:
            for i in (-1,1):
                with finish(surface='iron'):
                    plank('6f5344',i*.66,.86,.306,.312,.436,.089,.025)
                    rod('a33d21',(i*.653,.86,.328),(i*.653,.86,.478),.168,.171,11)
                    pin(i*.652,.86,.486,.048)
            for i in (-1,0,1):
                with at(i*.227,.86,.298,roll=.41):
                    plank('e5aa5e',0,0,0,.106,.375,.024)


def channel(study):
    # The low lip at +X is the origin of the falling stream. Its bottom
    # is 2.70 m at the outer edge, .39 m below the feed on the far bank.
    with asset('Alder flume',HOLLOW,'Runs along X. Let the outlet at (+4.4, 2.73, 0) spill over the downstream pool.'):
        for x in (-3.287,.716,3.172):
            h=2.943-.054*x
            for s in (-1,1):
                beam(pick(TIMBER),(x,-1.193,s*.849),(x+.09,h+.392,s*.593),.219)
                beam('693a26',(x,.147,.611*s),(x+.063,h-.423,-.581*s),.173)
                beam('734024',(x,.49,s*.688),(max(-4.286,x-1.773),h-.148,s*.519),.186)
                if x<2:beam('794832',(x,.663,s*.67),(x+1.764,h-.209,s*.605),.161)
            plank('703820',x+.094,h-.211,.012,.374,.233,1.977,.028)
        with at(0,2.943,0,roll=-.054):
            for s in (-1,1):
                plank('925638',0,.116,.494*s,8.841,.483,.171,.026)
                plank(pick(TIMBER),-.008,.321,.514*s,8.852,.124,.197,.018)
            plank('5f3b2b',0,-.071,0,8.8,.141,1.023,.022)
            with finish(LIME,'water'):
                plank('368685',0,.096,0,8.831,.169,.869,.039)
            if not study:
                fastening()


def cliffs(study):
    with asset('Blast face',HOLLOW,'Warm, shattered vein rock. Broad strata break at the far shoulder.',STONE,.169):
        for x,y,z,w,h,d,pitch,roll,c in [
            (-.97,1.701,-.627,3.091,3.585,2.182,.096,.178,'75584c'),
            (1.882,1.961,-.236,2.153,3.145,1.838,.102,.329,'7d6152'),
            (-1.546,5.06,-.547,2.121,2.586,1.651,-.06,.321,'9f7860'),
            (.461,5.771,-.131,1.854,1.447,1.696,.057,.304,'a07a5d'),
            (2.12,4.611,.073,1.896,1.421,1.644,.137,.456,'8b705f'),
            (2.654,1.622,1.006,1.404,2.416,1.033,.031,.384,'705745'),
            (-2.174,1.142,1.38,1.58,2.28,1.148,.276,.336,'8e6e5a'),
            (-.668,.991,1.731,.819,2.129,.879,.186,.317,'aa8261'),
            (1.148,.552,1.73,1.063,1.53,.947,.137,.211,'896853')]:
            cut(x,y,z,w,h,d,pitch,roll,c)
        if not study:
            quartz()
    with asset('Blue schist',HOLLOW,'Wet bedding plane with long seams. Align +Z down the bank.',STONE,.136):
        cut(-.336,.016,0,4.29,1.659,2.655,-.094,.171,'555261')
        cut(.311,1.107,-.28,4.568,.775,2.234,-.125,.177,'47454f')
        cut(-.202,1.804,-.483,4.131,.736,2.493,-.047,.204,'686271')
        cut(.874,2.731,-.221,3.589,.681,2.338,.034,.193,'646268')
        cut(.195,3.311,-.189,3.91,.677,2.257,-.022,.162,'818074')
        cut(.039,3.723,-.583,3.401,.326,2.112,-.093,.218,'758140','7c8e39')
        cut(2.789,4.321,-.145,1.902,.29,1.576,-.129,.213,'747945','a1a83a')
        if not study:
            fringes()


def knocks(study):
    with asset('Three knocks',HOLLOW,'Fasten to crown beam at 3.81 m above ground. Three strokes at the mouth of Hollowbank.'):
        plank('8b4e2c',0,3.81,.294,4.946,.487,.221,.042)
        if not study:
            for j in (-1,0,1):
                with at(j*.173,3.83,.412,roll=-.158+.057*j):
                    relief('3b231f',[(-.045,-.146),(-.029,.184),(.039,.172),(.017,-.176)],0,.021)
                    relief('b8794a',[(.014,-.176),(.039,.172),(.064,.061)],.014,.016)
            for x in (-2.16,-1.925,1.766,2.071):
                pin(x,3.787,.416,.062)
            for j in range(9):
                x=rand(-1.967,1.967)
                if abs(x)<.41:continue
                y=rand(3.691,3.974)
                ridge((x-.236,y,.41),(x+.104,y-.008,.41),.012,.011,'b4753c')


def sentinel(study):
    with asset('Wolf oak',HOLLOW,'Root plate to the right of a five metre pass. Long root hooks over the negative X shoulder.',BARK,.139):
        trunk=[(.23,-1.056,-.471,1.173),(-.084,1.089,-.351,1.102),
               (.472,2.96,-.133,.843),(-.013,4.873,-.278,.972),
               (-.839,6.293,-.016,1.116),(-.346,8.851,-.12,1.041),
               (1.383,10.469,.448,.748),(2.171,11.967,.221,.614),
               (2.498,13.314,-.221,.386),(3.714,14.427,-.243,.117)]
        root(trunk,15,4,1,bark)
        stool(1.09,3.346,bark,not study)
        long=[(-.187,7.53,.125,1.009),(-1.628,6.946,1.104,.811),
            (-2.112,6.618,1.252,.728),(-4.178,6.597,1.69,.591),
            (-6.62,6.197,1.576,.388),(-8.443,5.484,1.727,.347),
            (-9.141,4.334,1.625,.274),(-9.471,3.036,1.264,.185),
            (-10.411,2.322,1.167,.137),(-10.829,.437,.917,.028)]
        root(long,12,4,.93,bark)
        arms=[
            [(-1.314,6.864,.854,.539),(-2.141,5.781,1.226,.394),(-2.104,3.377,1.058,.267),
             (-1.899,2.873,1.616,.213),(-1.546,2.113,1.853,.071),(-1.441,1.029,1.316,.026)],
            [(-.783,6.441,.401,.734),(-.319,5.143,1.144,.527),(.691,4.243,1.286,.38),
             (1.737,4.19,1.477,.293),(2.859,2.797,1.492,.193),(3.841,1.763,2.193,.123),
             (4.541,-.117,2.754,.052)],
            [(-6.134,6.225,1.648,.31),(-6.687,5.814,1.711,.264),(-8.373,4.931,1.977,.178),
             (-8.954,4.732,1.977,.087),(-9.533,3.821,1.853,.032)],
            [(-.272,8.763,-.24,.879),(-2.697,9.264,-.36,.639),(-3.834,11.049,-.229,.453),
             (-5.546,11.851,.194,.396),(-7.317,12.493,1.426,.292),(-9.232,12.329,2.824,.036)],
            [(-6.078,12.087,.617,.342),(-6.742,13.761,.842,.24),(-6.963,14.979,.911,.097)],
            [(1.168,10.248,.377,.672),(.469,11.893,1.279,.546),(-.911,12.549,1.747,.438),
             (-1.178,13.393,2.38,.21),(-2.47,14.213,3.131,.039)],
            [(2.178,12,.06,.538),(3.785,12.131,.586,.369),(4.931,13.67,.868,.169),
             (6.743,13.837,1.477,.068)],
            [(-3.409,10.651,.21,.418),(-4.378,11.996,-1.792,.223),(-4.611,13.161,-2.681,.08)]]
        for branch in arms:
            root(branch,9,3,1,bark)
        crown=[(-8.289,12.913,2.472,3.788,1.576,2.437),(-6.528,14.479,.872,3.245,1.822,3.012),
               (-4.861,12.719,-2.643,3.161,1.771,2.986),(-2.742,14.53,2.719,3.012,1.337,2.42),
               (.218,15.624,.63,3.498,2.277,3.674),(3.716,15.846,-.603,3.735,2.041,2.516),
               (5.741,13.962,1.463,3.569,1.756,2.692),(1.98,13.126,2.115,3.31,1.626,2.217),
               (-2.644,15.343,-1.072,2.962,1.921,3.237)]
        for i,(x,y,z,w,h,d) in enumerate(crown):
            pad((x,y,z),w,h,d,('21432d','214639','254736','304930'),not study,.173*sin(i))
            pad((x,y+h*.477,z-.051),w*.983,h*.942,d*.972,('567636','669042','4a753c','6d842b'),
                not study,.173*sin(i))
        if not study:
            oakmarks()


def hedge(study):
    with asset('Old thorn',HOLLOW,'Thorn beside the orchard. The pale strand catches on the broken twig at left.',BARK):
        root([(.204,-.213,-.08,.214),(.014,.614,.013,.153),(.295,1.072,.061,.123),
            (.237,1.644,-.02,.089),(-.144,2.078,.076,.073),
            (.057,2.594,.136,.047),(.017,3.241,.373,.012)],10,3,1,bark)
        for limb in [
            [(.143,.283,0,.139),(-.217,.749,.196,.1),(-.796,1.197,.153,.092),
             (-.921,1.857,.239,.045),(-1.273,2.356,.293,.015)],
            [(-.69,1.134,.164,.065),(-.95,1.391,.672,.043),(-1.394,1.441,.783,.016)],
            [(.098,.924,.106,.114),(.093,1.328,.684,.081),(.193,1.634,1.217,.044),
             (-.134,2.123,1.633,.019)],
            [(.272,1.546,.014,.078),(.64,1.857,.262,.064),(1.098,2.623,.017,.041),
             (1.372,2.817,.372,.012)],
            [(.166,.639,-.036,.118),(.281,1.132,-.861,.074),(.171,1.581,-1.247,.046),
             (.211,2.284,-1.732,.016)]]:
            root(limb,8,2,.761,bark)
            for i,(x,y,z,r) in enumerate(limb[1:]):
                rod('8d633d',(x,y,z),(x-.067-.074*i,y+.266,z+.076),.034,.009,6)
        for i,(x,y,z,w) in enumerate([(-.002,2.784,.218,.647),(-.081,3.147,.276,.419),
            (.917,2.366,.089,.656),(.174,1.594,-1.317,.663),(.134,1.733,1.309,.539),
            (.013,.898,-.616,.631),(-.168,.662,.379,.573)]):
            pad((x,y,z),w,w*.746,w*.929,('496822','365229','679732'),not study,.254*i)
        if not study:
            buds()
    with asset('Strand',HOLLOW,'Seat on Old thorn. Remove only the loops when the white thread is taken.',LIME,.022):
        with finish(LIME,'thread'):
            for j in range(3):
                grid=[]
                for i in range(18):
                    t=i/17
                    x=-1.047+.432*t+.17*sin(t*4.881+j*.483)
                    y=2.094-.891*t
                    z=.343+.062*sin(t*5.065+j)+.167*j*t+.318*t
                    grid.append([(x+.061*s,y+.024*sin(s+t*3.1),z+s*.028) for s in (-.65,.685)])
                strip(pick(frost),grid,(.007,0,-.013))
            if not study:
                for j in range(5):
                    a=(-1.082,2.071+.02*j,.282)
                    u=(-.069,2.342-.031*j,.121)
                    curve=[V(a).lerp(V(u),i/10)+V((0,-(.173+.061*j)*sin(pi*i/10),.121*sin(i*.36+j)))
                           for i in range(11)]
                    cable(pick(frost),curve,.0087)


def build(study):
    wayboard(mill=True)
    frame(study)
    stop(study)
    channel(study)
    cliffs(study)
    knocks(study)
    sentinel(study)
    hedge(study)


def collars(x,z):
    for h in (.696,2.497,5.641,7.708):
        u=(h+.691)/9.139
        px,pz=x*(1.94-lean(x,z)*u),z*(1.786-.902*u)
        with finish(surface='iron'):
            with at(px,h,pz,pitch=-.097*z,roll=lean(x,z)/9.139*x):
                plank('4e3f3c',0,0,0,.49,.221,.483,.023)
                pin(0,0,.237*z,.061,'c98b54')
        if h<1:
            for j in range(3):
                with at(px,.876+.06*j,pz,pitch=-.097*z,roll=lean(x,z)/9.139*x):
                    hoop('b67741',0,0,0,.293,.051,.056,8)


def tackle(study):
    """The skip has a 1.45 m rim inside the 1.65 m well. Its bridle
    stops short of the sheaves even at the full 4.056 m lift."""
    with asset('Skip tub',HOLLOW,'Hollow ore skip. Set at (0, .857, .536) from the headframe foot.'):
        lathe('56352a',0,0,[(.014,.546),(.163,.58)],13)
        n=10 if study else 16
        def board(rise,r):
            end=pi*.987/n
            return [(sin(a)*d,rise,cos(a)*d) for d,a in
                    ((r-.044,-end),(r+.042,-end),(r+.042,end),(r-.044,end))]
        for j in range(n):
            with at(yaw=tau*j/n):
                b.lookup.clear()
                b.join(pick(TIMBER),board(.077,.535),board(1.304,.658))
        hoop('df8531',0,1.285,0,.673,.121,.112,n)
        hoop('524244',0,.19,0,.571,.116,.129,n)
        for sx in (-1,1):
            for sz in (-1,1):
                cable('4d3832',[(sx*.394,1.64,0),(sx*.427,1.543,sz*.25),
                                (sx*.489,1.216,sz*.462)],.038)
        if not study:
            staves()

    with asset('Skip ore',HOLLOW,'Loose blue iron. Share the pivot and travel of the tub.'):
        with finish(STONE):
            lathe('484354',0,0,[(.852,.564),(1.115,.573),(1.37,.349)],9)
            if not study:
                for i in range(10):
                    a=i*2.39
                    oval(pick(slate),cos(a)*.363,1.236+rand(-.071,.11),sin(a)*.321,.243,.151,.208,6,.211)
                oval('8d8a93',.143,1.376,.128,.213,.141,.184,6,.28)

    with asset('Skip ropes',HOLLOW,'Fall from the crown. Stretch only along the local vertical.'):
        for sx in (-1,1):
            rod('ae7740',(sx*.394,.01,0),(sx*.394,-4.762,0),.041,.041,7)

    with asset('Skip wheels',HOLLOW,'Paired sheaves, brake and handwheel. X axle at (0, 7.244, 0).'):
        rod('473439',(-1.217,0,0),(1.541,0,0),.128,.128,9)
        for sx in (-1,1):
            for j in (-1,1):
                with at(.394*sx+j*.087,0,0,roll=pi*.5):
                    hoop('986443',0,0,0,.538,.117,.086,17)
                    for k in range(4):
                        rod('775039',(0,0,0),(.537*cos(k*pi/2),0,.537*sin(k*pi/2)),.036,n=5)
        with at(-1.136,0,0,roll=pi*.5):
            hoop('b33d21',0,0,0,.468,.096,.116,14)
            for i in range(5):
                a=tau*i/5
                beam('ca7637',(0,0,0),(.421*cos(a),0,.421*sin(a)),.067)
            rod('c38745',(0,0,.041),(0,0,.152),.144,.116,9)
            if not study:
                crank()

    with asset('Skip drum',HOLLOW,'Return winding. X axle at (0, 3.379, -1.136).'):
        rod('683822',(-1.32,0,0),(1.312,0,0),.301,.301,12)
        if not study:
            for j in range(13):
                with at((j-6)*.099,0,0,roll=pi*.5):
                    hoop('b5844a',0,0,0,.344,.073,.082,12)
            for i in (-1,1):
                with at(.722*i,0,0,roll=pi*.5):
                    hoop('a4552c',0,0,0,.406,.147,.112,12)
                    for k in range(5):
                        a=tau*k/5
                        rod('d89544',(.382*sin(a),-.071,.382*cos(a)),
                            (.382*sin(a),.071,.382*cos(a)),.033,n=6)


def staves():
    # Keep the inside hollow when the ore is taken from the skip. One
    # vertical iron strap below each shackle, with two brass rivets.
    with finish(surface='iron'):
        hoop('473831',0,.378,0,.597,.087,.078,16)
        for i in range(4):
            with at(yaw=(i+.5)*pi*.5):
                with at(0,.728,.648,pitch=.103):
                    plank('543e33',0,0,0,.123,1.176,.062,.015)
                    for h in (-.43,.414):
                        pin(0,h,.046,.039,'dc9756')
        for s in (-1,1):
            with at(s*.394,1.637,0,roll=pi*.5):
                hoop('473831',0,0,0,.078,.043,.066,8)
            rod('b67838',(s*.394,1.662,0),(s*.394,1.801,0),.059,.063,7)


def crank():
    # Local +Y along the axle towards the operator. Five brass pegs
    # pick out the wheel even in the shadow of the tiled overhang.
    hoop('e58a31',0,.064,0,.468,.036,.031,20)
    for i in range(5):
        a=tau*i/5
        x,z=.466*cos(a),.466*sin(a)
        rod(GOLD,(x,.043,z),(x,.086,z),.041,.033,7)
    a=.48
    with at(.397*cos(a),0,.397*sin(a)):
        rod('4d3832',(0,.016,0),(0,.213,0),.042,.042,7)
        lathe('f4b745',0,0,[(.109,.061),(.156,.048),(.241,.054),(.254,.039)],9)
    rod('403437',(0,.145,0),(0,.169,0),.059,.061,6)


def winch(study):
    for sx in (-1,1):
        cable('916041',[(sx*.394,7.21,.536),(sx*.394,7.597,.374),
                         (sx*.394,7.764,.059),(sx*.394,7.633,-.331),
                         (sx*.394,7.279,-.511),(sx*.388,3.719,-.975)],.039)
        beam('6b4028',(sx*1.654,2.147,-1.318),(sx*.964,3.515,-1.169),.194)
        # One free bay to step onto the left-hand deck. Keep the red
        # cloth and lantern visible on the closed side of the well.
        for x in (.994,2.237):
            plank('864225',sx*x,6.491,1.41,.138,1.173,.183,.015)
        for h in (6.545,7.03):
            if sx==1:
                plank('9a5c32',1.723,h,1.454,1.917,.147,.162,.017)
                for x in (.994,2.237):pin(x,h,1.552,.036)
            plank('9a5c32',sx*2.308,h,0,.143,.121,3.026,.018)
        plank('864225',sx*2.304,6.518,-1.41,.164,1.113,.175,.017)
        plank('653923',sx*.951,6.774,-.016,.181,1.37,.268,.024)
        beam('764329',(-1.837+.32*sx,-.113,2.628),(-1.837+.32*sx,6.56,1.658),.126)
    for j in range(16):
        plank(pick(BOARDS),-1.837,.286+j*.366,2.664-.054*j,.896,.094,.159,.014)
    if study:
        return
    for sx in (-1,1):
        for z in (-1.41,1.41):
            for h in (6.545,7.03):
                rod('cd9656',(sx*2.311,h,z),(sx*2.412,h,z),.036,.039,6)
    beam('754329',(2.237,6.897,1.27),(2.237,6.966,2.286),.117)
    lamp(2.237,6.953,2.201,1.62)
    for i in (-1,0,1):
        with at(1.591+.123*i,6.781,1.536):
            rod('493935',(0,0,-.038),(0,0,.119),.035,n=5)
    with finish(LIME,'linen'):
        grid=[]
        for i in range(14):
            u=i/13
            grid.append([(1.512+.445*u*u+1.123*(j-3)/6-.21*sin(u*4.211),
                          6.811-u*(2.793-.104*abs(j-3)+.135*sin(4.23*j)),
                          1.601+.173*sin(u*5.61+2.25*j)+.86*u) for j in range(7)])
        strip(lambda i,j:'ebad54' if j in (1,6) or i in (4,5,11) else 'a23823',grid,(.023,0,-.034))


def fastening():
    for x in (-3.421,-1.848,.636,1.916,3.192,4.267):
        with finish(surface='iron'):
            for s in (-1,1):
                plank('504640',x,.088,s*.549,.17,.648,.198,.018)
                pin(x,.262,s*.647,.046,'b18f67')
            plank('655344',x,-.181,0,.169,.145,1.228,.021)
    for i in range(3):
        with at(-1.13+.117*i,.128,.486,roll=pi/2):
            hoop('92643c',0,0,0,.319,.082,.084,10)
    for i in range(10):
        x=rand(-4.063,3.677)
        with finish(LIME):
            oval(pick(moss),x,.311,.574,rand(.136,.621),rand(.056,.136),.176,7,.13)
            for j in range(3):
                root([(x,.291,.668,.047),(x-.092*j,.04,.706,.031),
                    (x+.011,.113-rand(.157,.723),.711-.043*j,.009)],6,1,.721,moss)
    for x in (-2.425,.081,2.379):
        with at(x,.361,.583,scale=.48):
            fern(4,4)


def quartz():
    # Broken skins of oxidised iron. Keep a single mineral seam on each
    # block, with the smaller chips following its descending rake.
    for i in range(6):
        x=-2.977+1.08*i
        with at(x,2.471+.488*i,1.426,yaw=.133*sin(i)):
            cut(.141,.118,.023,1.054,.227,.681,.138,.37,'704431')
            for j in range(3):
                cut(-.326+.342*j,.321+.101*j,.122,.452,.093,.552,.077,.383,
                    pick(('b77140','c8995c','a8653d','bc8841')))
    cut(-1.649,6.79,-.077,1.914,.451,1.614,-.138,.29,'a98961','9a964d')
    for j in range(8):
        y=.421+.146*j
        cut(-2.688+.517*j,y,2.054+.17*sin(j),.647,.163,.418,.072,.317,'9e7660')


def fringes():
    for i in range(3):
        cut(-2.236+1.833*i,2.671+i*.326,1.391,.965,.361,.799,.034,.144,'5d6366','778733')
    for x,y,z in [(-2.552,3.506,.512),(-1.93,2.895,1.676),(.128,3.407,1.632),(2.211,3.693,1.468)]:
        with finish(LIME):
            for i in range(5):
                oval(pick(moss),x-.443+.221*i,y+.062*i,z-.017*i,.439,.158,.416,7,.176)
        with at(x,y+.135,z,yaw=rand(-1,1),scale=.81):
            fern(5,6)
    for j in range(3):
        cut(-2.694+j*.643,1.51+j*.121,2.17,.779,.106,.431,.057,.12,'9f9991')


def oakmarks():
    # Pale drag marks and stripped cambium. One of the great roots holds
    # torn cloth, high enough to leave the missing hunters' trail visible.
    knot(-.24,2.316,.537,.311,-.613)
    for j in range(3):
        path=[(-.473+.204*j,.745,.812,.093),(-.459+.204*j,1.441,.774,.071),
              (-.159+.204*j,2.112,.683,.054),(.15+.217*j,2.586,.734,.017)]
        root(path,6,2,.859,('ae6b3b','8e5732','c7864a'))
    for i in range(15):
        u=-2.988-i*.33
        v=6.362-.026*(u+3)**2
        with finish(LIME):
            oval(pick(moss),u,v+.49,1.937,.558,.218,.346,6,.179)
            if i%3!=1:
                chain(pick(moss),[(u,v+.631,1.943),(u+.06,v+.413,2.183),
                    (u-.11,v+.011,2.249),(u-.174,v-rand(.117,1.011),2.271)],
                    [.08,.096,.058,.013],7)
    with finish(LIME,'linen'):
        strip('923324',[[(-7.614+.116*j-.034*i,6.031-.199*i+.072*j,1.916+.117*sin(i*1.542+j))
                         for j in range(3)] for i in range(5)],(.014,0,-.016))


def buds():
    with finish(LIME):
        for i in range(9):
            y=.771+.198*i
            x=.093+.499*sin(i*.88)
            z=.181+.139*cos(i)
            for j in range(4):
                a=tau*j/4+.317
                blade(pick(moss),(x,y,z),(x+.267*sin(a),y+.103,z+.214*cos(a)),
                      (.064,.021,.047),(-.012,.063,.029))
            for j in range(3):
                oval('aa3421',x+.054*j,y+.017*j,z+.031*cos(j*2.4),.042,.057,.046,5,.078)
