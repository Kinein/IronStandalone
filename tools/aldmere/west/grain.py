"""The grain road. Flat sockets on the Southgate deck and on the miller's verge.

+X looks along the telescope, +Z through the mouth of the oven. The desk
supports any prop at 0.924 m. The bakeboard supports a tray at 1.012 m.
"""
from math import sin, cos, pi, tau
from craft import (HOLLOW, WOOD, STONE, LIME, BOARDS, IRON, V, DARK, BRONZE,
                   GOLD, CREAM, at, plank, ridge, lathe, hoop, loft, asset, finish,
                   cable, strip, relief, pin, rod, lamp, oval, rgb, pick, rand)
from bramble import larch
from aqueduct import ashlar

axes = {'Watch glass':(-8.1,-8.71,0),'Chart desk':(-6.07,-8.3,0),
        'Hollow chart':(-6.32,-8.25,.924),'North needle':(-5.544,-8.61,.924),
        'Sheaf oven':(-6.914,7.36,0),'Oven shelter':(-9.944,7.36,0),
        'Sheaf awning':(-9.944,6.121,2.911),'Bakeboard':(-9.944,6.35,0),
        'Brown loaves':(-9.944,6.35,1.012),'Bread peel':(-8.186,5.607,0),
        'Hearth hook':(-5.051,6.439,0)}
brass='d4862e'
lip='ffcd68'
turquoise='194562'
candle='ffb358'
brick=('983f29','b84e31','9c3d25','9d4c32','a5401e','ba5c39')
stone=('ac8b6e','aa805e','947355','998168','a57f59','b49372','bc9e72')
oak=('824328','8c4e26','b8642c','995c2e','ab602c','91502d')


def glass(study):
    with asset('Watch glass',HOLLOW,'Gimbal centre 1.59 m. The eyepiece is at -X. Lens looks up 3.2 degrees.',WOOD,.159):
        for i in range(3):
            with at(yaw=(i+.153)*tau/3):
                with at(0,.058,.466,pitch=-.274):
                    plank(pick(larch),0,.583,0,.117,1.192,.134,.016)
                plank(IRON,0,.038,.472,.182,.075,.197,.013)
                with finish(surface='iron'):
                    plank('545050',0,.106,.456,.146,.119,.162,.014)
                if not study:
                    tripod()
        lathe('74401e',0,0,[(1.123,.203),(1.155,.278),(1.22,.264),(1.246,.22)],10)
        with finish(surface='copper'):
            lathe(brass,0,0,[(1.234,.174),(1.284,.159),(1.348,.087),(1.394,.082)],14)
            cable(brass,[(0,1.596,-.182),(0,1.445,-.165),(0,1.379,-.086),
                         (0,1.371,.086),(0,1.445,.165),(0,1.596,.182)],.036,8)
            rod(brass,(0,1.59,-.222),(0,1.59,.222),.059,n=12)
        with at(y=1.59,roll=.056):
            # Two overlaps, a slightly flared objective and a small black eye cup.
            rod(turquoise,(-.491,0,0),(.592,0,0),.097,.161,16)
            rod('80442a',(-.861,0,0),(-.492,0,0),.051,.078,12)
            rod('331e21',(-.933,0,0),(-.845,0,0),.078,.038,12)
            with at(roll=-pi/2):
                with finish(surface='copper'):
                    lathe(brass,0,0,[(.578,.156),(.609,.182),(.686,.19),(.778,.218)],16)
                    hoop(brass,0,.801,0,.197,.041,.083,16)
                    for x,r in ((-.789,.069),(-.491,.125),(.007,.16),(.529,.186)):
                        hoop(brass,0,x,0,r-.021,.042,.064,16)
                lathe('2057a6',0,0,[(.775,.177),(.804,.16),(.817,.075)],16)
            if not study:
                optics()


def desk(study):
    with asset('Chart desk',HOLLOW,'Flat top 0.924 m. The chart and compass are separate.',WOOD,.153):
        for s in (-1,1):
            for t in (-1,1):
                plank(pick(oak),s*.636,.413,t*.334,.126,.816,.138,.016)
            plank('784329',s*.636,.67,0,.107,.194,.881,.019)
            plank('66351c',0,.667,s*.334,1.314,.191,.096,.014)
            ridge((s*.631,.221,s*.337),(s*.261,.685,s*.337),.102,.079,'915531')
        for i in range(-1,2):
            plank(pick(BOARDS),0,.864,.346*i,1.747,.12,.343,.017)
        if not study:
            joinery()
    with asset('Hollow chart',HOLLOW,'Rolled parchment in its own folding lectern, ink side facing +Z.',WOOD,.128):
        with at(0,.196,0,pitch=.386):
            plank('74371b',0,0,0,.853,.051,.837,.012)
            with finish(LIME,'linen'):
                plank('ffdf9a',0,.031,0,.822,.013,.78)
                for s in (-1,1):
                    z=.384*s
                    rod('e4ac5d',(-.426,.081,z),(.426,.081,z),.058,n=10)
                    rod(brass,(-.465,.081,z),(.465,.081,z),.028,n=8)
            if not study:
                ink()
        plank('764422',0,.028,.34,.743,.054,.096,.008)
        for x in (-.314,.314):
            plank('69341e',x,.173,-.318,.068,.342,.063,.008)
    with asset('North needle',HOLLOW,'Flat pocket compass. The warm tip points -Z.',WOOD,.092):
        with finish(surface='copper'):
            lathe(brass,0,0,[(0,.161),(.032,.19),(.075,.187)],16)
            hoop(lip,0,.08,0,.176,.027,.039,18)
        lathe('eec37c',0,0,[(.066,.162),(.079,.163)],16)
        with at(pitch=pi/2):
            relief('b82b1d',[(.034,0),(-.034,0),(0,-.153)],-.106,.023)
            relief('153955',[(-.034,0),(.034,0),(0,.153)],-.106,.023)
        if not study:
            bearing()



def bread_oven(study):
    with asset('Sheaf oven',HOLLOW,'Outside oven. Mouth to +Z. Surround with a low cobbled apron.',STONE,.188):
        plank('71533d',0,.17,0,2.911,1.289,2.562,.067)
        plank('81634e',0,.873,0,2.913,.247,2.784,.051)
        # Recess the open hearth. The dome remains behind the ring.
        with finish(LIME):
            loft('ffdfa6',[(0,.976,-.076,1.374,1.31),(0,1.547,-.083,1.319,1.249),
                   (0,2.063,-.102,1.199,1.188),(0,2.459,-.133,.963,.906),
                   (0,2.747,-.15,.569,.558),(0,2.863,-.151,.231,.202)],18,.021)
        plank('382120',0,1.239,1.184,1.433,.487,.133)
        for i in range(13):
            a=pi*i/13+.006
            d=pi*(i+1)/13-.006
            r=.637
            R=.903 if i==6 else .857
            def sector(a,d,r,R):
                return [(r*cos(a),1.455+r*sin(a)),(R*cos(a),1.455+R*sin(a)),
                        (R*cos(d),1.455+R*sin(d)),(r*cos(d),1.455+r*sin(d))]
            relief(pick(brick),sector(a,d,r,R),1.118,.953 if i==6 else .913)
            relief('26151a',[(0,1.455),(.647*cos(a-.012),1.455+.647*sin(a-.012)),
                   (.647*cos(d+.012),1.455+.647*sin(d+.012))],1.213,.093)
        for s in (-1,1):
            for i in range(2):
                plank(pick(brick),s*.748,1.106+i*.233,1.138,.231,.231,.881,.014)
        plank('845037',0,1.005,1.471,1.873,.141,.682,.039)
        plank('986948',.749,2.436,-.684,.661,2.907,.615,.024)
        plank('af8156',.749,1.467,-.684,.842,1.061,.841,.051)
        for i in range(7):
            plank(pick(stone),.749,2.099+i*.278,-.69,.713,.275,.728,.043)
        plank('d0a67e',.749,3.951,-.69,.911,.206,.881,.017)
        plank('794534',.749,4.056,-.69,.727,.051,.725)
        if not study:
            hearth()
    with asset('Hearth hook',HOLLOW,'Hanging lantern facing the lane. Set just off a stone corner.',WOOD,.149):
        plank('714029',0,1.384,0,.191,3.674,.183,.022)
        with finish(STONE):
            plank('ad8b75',0,.143,0,.409,.647,.414,.061)
        arm=[(0,2.772,.034),(0,3.148,.354),(0,3.239,.614),(0,3.179,.851),
             (0,3.013,.923),(0,2.927,.784)]
        with finish(surface='iron'):
            cable(IRON,arm,.036,7)
        lamp(0,2.931,.784,1.338)
        if not study:
            clasps()
    with asset('Bread peel',HOLLOW,'Rest handle against a dome at 1.86 m. Blade meets the paving.',WOOD,.119):
        with at(y=.029,pitch=-.211,roll=-.117):
            relief('b77337',[(-.189,.002),(.183,.002),(.233,.29),(.204,.421),
                   (.058,.588),(-.057,.592),(-.215,.442),(-.235,.291)],0,.049)
            plank('96542c',0,1.192,.02,.081,1.376,.051,.008)
            if not study:
                peel()


def stall(study):
    with asset('Oven shelter',HOLLOW,'Left of an oven. The front has a lintel socket at 2.911 m.',WOOD,.146):
        for x in (-1.326,1.326):
            for s in (-1,1):
                with finish(STONE):
                    plank(pick(stone),x,.038,1.137*s,.413,.721,.425,.052)
                plank(pick(oak),x,1.506+.116*s,1.137*s,.206,2.749+s*.261,.211,.024)
                ridge((x,2.229+s*.176,s*1.173),(x*.59,2.686+s*.191,s*1.173),
                     .127,.138,'834625')
        for s in (-1,1):
            plank('96582b',0,2.754+s*.236,1.163*s,3.514,.24,.271,.022)
        with at(y=2.946,pitch=-.209):
            plank('734022',0,0,0,3.63,.196,3.372,.038)
            if not study:
                shingles()
        if not study:
            wheatPosts()
    with asset('Sheaf awning',HOLLOW,'Peg at the lintel above a stand. Hem faces +Z.',LIME,.061):
        def canopy(i,j):
            q=i/8
            return (-1.263+j*.28,-.462*q-.083*sin(pi*q),.79*q)
        def cloth(i,j):
            return 'e89a2e' if j%2 else 'fff0bf'
        with finish(surface='linen'):
            strip(cloth,[[canopy(i,j) for j in range(10)] for i in range(9)],(0,-.021,0))
            for j in range(9):
                x=-1.263+.28*j
                relief(cloth(8,j+1),[(x,-.705),(x+.14,-.739),(x+.278,-.706),(x+.278,-.449),
                                     (x,-.449)],.785,.028)
        if not study:
            stays()
    with asset('Bakeboard',HOLLOW,'Trestle for a bread tray. Use a central socket at 1.012 m.',WOOD,.154):
        for s in (-1,1):
            for k in (-1,1):
                with at(.884*s,.368,k*.328,pitch=-.209*k):
                    plank(pick(oak),0,0,0,.135,1.151,.143,.014)
            plank('865034',.884*s,.821,0,.194,.151,1.062,.019)
            plank('a0582c',0,.831,s*.428,2.339,.152,.091,.014)
        for j in (-1,0,1):
            plank(pick(BOARDS),0,.951,.37*j,2.338,.122,.366,.019)
        if not study:
            benchwork()
    with asset('Brown loaves',HOLLOW,'Three hot round loaves on checked cloth. Lift clear when taken.',LIME,.117):
        strip('ffdb9c',[[(-.744,0,-.491),(.533,0,-.491)],[(-.744,0,.472),(.533,0,.472)]],(0,.011,0))
        for x,z,yaw,r in ((-.453,-.092,.07,.29),(.231,-.158,.23,.312),(-.061,.274,-.23,.26)):
            with at(x,.012,z,yaw=yaw,scale=r):
                loft('c56021',[(0,0,0,.787,.684),(0,.224,0,1,.764),(0,.493,0,.868,.717),
                    (0,.738,0,.553,.442),(0,.831,0,.212,.181)],13,.014)
                if not study:
                    crust()
        if not study:
            towel()


def build(study):
    glass(study)
    desk(study)
    bread_oven(study)
    stall(study)



def tripod():
    with finish(surface='iron'):
        with at(0,.058,.466,pitch=-.274):
            for h in (.28,.448,1.072):
                plank('60504a',0,h,0,.129,.054,.148,.008)
                pin(0,h,.074,.018,'f0a74a')
            plank('4e2f26',0,.788,.067,.039,.41,.018,.006)
        pin(0,.108,.537,.022,lip)
        for s in (-1,1):
            pin(.051*s,.034,.571,.016,'cbc6bd')
    for s in (-1,1):
        rod('784225',(0,.473,.353),(.236*s,.506,.151),.036,.028,5)
    rod('6c371e',(0,.512,.015),(0,.478,.352),.033,n=6)
    rod('a9682e',(0,.515,0),(0,.514,.074),.036,.047,6)


def optics():
    with finish(surface='copper'):
        for x,r in ((-.853,.073),(-.715,.074),(-.537,.092),(-.465,.137),(-.043,.152),
                    (.044,.156),(.478,.178),(.591,.189),(.751,.221),(.837,.219)):
            with at(roll=-pi/2):
                hoop(lip,0,x,0,r-.007,.018,.021,16)
        # The brass rings stop at the edge of the glass.
        with at(roll=-pi/2):
            hoop('a66022',0,.817,0,.212,.021,.072,16)
            hoop('ffe29d',0,.844,0,.205,.038,.019,16)
        for s in (-1,1):
            rod('ac601c',(0,0,s*.188),(0,0,s*.235),.09,.076,12)
            rod(lip,(0,0,s*.236),(0,0,s*.249),.054,.039,10)
            rod('955222',(0,0,s*.249),(0,0,s*.254),.03,.024,6)
    # A hand-sewn leather jacket. Stitch rows follow a shallow diagonal.
    for side in (-1,1):
        def spot(x,delta):
            a=6.01*x+delta
            r=.13+.061*x
            return (x,r*sin(a),side*r*cos(a))
        cable('ac6f39',[spot(.132+i*.019,0) for i in range(16)],.007,5)
        for i in range(8):
            x=.141+.038*i
            rod('fad07b',spot(x-.013,.147),spot(x+.013,-.156),.005,n=4)
        for x in (-.365,-.318,-.271):
            pin(x,0,side*(.126+x*.058),.011,lip)
    with finish(surface='water'):
        # Layered bands of reflected sky at opposite sides of the dark lens.
        with at(roll=-pi/2):
            lathe('16346f',0,0,[(.805,.158),(.818,.151),(.836,.081),(.838,.027)],18)
        for a,b,r,c in ((.683,2.035,.112,'85c9f8'),(3.627,5.341,.132,'2674bc')):
            cable(c,[(.832,r*sin(a+(b-a)*i/7),r*cos(a+(b-a)*i/7)) for i in range(8)],.011,5)
        oval('f6fcf0',.841,.041,.045,.009,.023,.019,7)


def joinery():
    for s in (-1,1):
        for t in (-1,1):
            pin(.561*s,.659,.388*t,.029,'e8ac55')
            with finish(surface='iron'):
                plank(IRON,.636*s,.107,.334*t,.132,.066,.148,.009)
        for i in (-1,0,1):
            rod(IRON,(.633*s,.921,.346*i),(.633*s,.931,.346*i),.014,n=6)
        plank('764524',0,.236,.334*s,1.248,.092,.087,.013)
    plank('512e20',0,.676,.386,.771,.174,.031,.011)
    plank('9f602f',0,.677,.404,.711,.15,.036,.009)
    with finish(surface='copper'):
        pin(0,.689,.433,.041,brass)
        with at(0,.636,.466,pitch=pi/2):
            hoop(brass,0,0,0,.056,.011,.014,12)


def ink():
    # A meandering blue wash, short footpaths and a single vermilion cross.
    with finish(LIME):
        def mark(c,pts,w=.006,h=.042):
            cable(c,[(x,h,z) for x,z in pts],w,5)
        for s in (-1,1):
            mark('be7b40',[(s*.383,-.362),(s*.383,.37)],.005)
            mark('98572d',[(s*.362,-.362),(s*.362,.37)],.003)
            for x in (-.414,.414):
                with finish(surface='copper'):
                    rod(brass,(x,.082,.384*s),(x*1.092,.082,.384*s),.061,.051,10)
        water=[(-.254,.344),(-.201,.277),(-.178,.175),(-.096,.138),(.021,.158),(.107,.111),
               (.097,.06),(.013,.031),(-.016,-.025),(.101,-.162),(.126,-.325)]
        mark('52839a',water,.015)
        mark('c1e0cf',[(x-.005,z-.005) for x,z in water],.005,.051)
        mark('865028',[(-.283,-.194),(-.182,-.185),(-.115,-.116),(-.138,-.008),
                       (-.216,.026),(-.214,.135),(-.115,.181),(.217,.219),(.334,.273)])
        mark('a56028',[(-.208,.058),(-.027,-.058),(.158,-.03),(.221,.059)])
        for x,z,u in ((-.26,-.174,.075),(-.179,-.191,.094),(-.072,-.213,.066),(.224,.088,.048)):
            mark('815335',[(x-u,z),(x,z-u),(x+u,z)])
            mark('9c6f42',[(x,z-u),(x+.012,z-.651*u),(x+.005,z-.338*u),(x+.031,z)],.005)
        for x,z in ((-.306,.135),(-.255,.061),(-.027,.262),(.216,-.188),(.252,-.117),(.295,-.211)):
            with at(x,.042,z,pitch=pi/2):
                relief('5e733b',[(-.029,.023),(0,-.045),(.032,.023)],0,.008)
                plank('724121',0,.031,0,.011,.028,.011)
        for s in (-1,1):
            mark('c53e1e',[(.204-.044*s,.212-.032),(.204+.044*s,.212+.032)],.012,.051)
        rod('a82815',(-.18,.042,-.027),(-.18,.063,-.027),.024,n=9)


def bearing():
    with finish(surface='copper'):
        rod('ac5613',(0,.094,0),(0,.127,0),.032,.024,9)
        hoop('714224',0,.079,0,.146,.006,.008,20)
        for j in range(16):
            with at(yaw=tau*j/16):
                plank('643822',0,.083,.127,.006 if j%4 else .012,.008,.031 if j%4 else .072)
        lathe(lip,0,-.209,[(.031,.02),(.066,.019)],6)
        hoop(brass,0,.051,-.25,.04,.011,.021,12)



def hearth():
    # Tie the two corner courses together with quoins. Dark blocks frame
    # the lit mouth, bright caps catch light along the lip of the apron.
    with finish(STONE):
        for j in range(4):
            h=-.087+j*.294
            for s in (-1,1):
                n=5 if j%2 else 4
                for i in range(n):
                    x=-1.569+3.138*(i+.5)/n
                    plank(pick(stone),x,h,s*1.281,3.126/n-.012,.294,rand(.284,.377),.041)
                n=4 if j%2 else 3
                for i in range(n):
                    z=-1.138+2.276*(i+.5)/n
                    plank(pick(stone),s*1.428,h,z,.261,.29,2.246/n,.034)
            if j==3:
                for s in (-1,1):
                    for i in range(2):
                        plank(pick(ashlar),s*(1.042+i*.356),.945,1.249,.339,.183,.523,.024)
            for jx in (-1,1):
                z=-.686+.573*(j-1)
                plank(pick(ashlar),jx*1.403,.939,z,.279,.196,.577,.024)
        for k in (-1,0,1):
            plank(pick(ashlar),.607*k,1.033,1.591,.605,.155,.557,.024)
        plank('825b3f',.749,3.821,-.686,.784,.116,.777,.021)
        for j in range(4):
            with at(.749,4.118,-.686,yaw=j*pi/2):
                plank('997861',.008,0,.309,.739,.166,.126,.017)
        for s in (-1,1):
            plank('924321',s*.733,1.453,1.481,.299,.085,.273,.014)
    for i in range(3):
        z=1.332+i*.128
        rod('4b271c',(-.459,1.124+i*.026,z),(.515,1.183,z),.084,.063,7)
    with finish(surface='glow'):
        for i in range(-4,5):
            x=.107*i
            h=.147+.169*(1-abs(i/5))+.09*sin(i*7.7)
            loft('ff7509',[(x,1.174,1.429,.088,.071),(x+.018,1.211,1.45,.077,.089),
                (x-.034,1.17+.74*h,1.461,.04,.055),(x+.012,1.182+h,1.465,.004,.009)],6)
            oval('ffd34d',x,1.228,1.537,.049,.047+h*.147,.062,5)
            rod('ff8a2b',(x-.046,1.123,1.616),(x+.019,1.122,1.612),.012,.025,5)


def clasps():
    with finish(surface='iron'):
        for y in (2.628,2.887,3.184,.511):
            plank(IRON,0,y,0,.217,.092,.211,.014)
            pin(0,y,.102,.017,lip)
        cable('594440',[(0,2.567,.064),(0,2.756,.284),(0,3.024,.261)],.022,5)
        cable(IRON,[(0,3.222,.628),(0,3.366,.761),(0,3.401,.882),
              (0,3.322,.995),(0,3.242,.965),(0,3.241,.881)],.023,6)
    plank(pick(oak),0,3.261,0,.218,.088,.219,.026)
    plank('b1703e',0,3.318,0,.131,.039,.127,.011)


def peel():
    for k in (-1,1):
        cable('925024',[(.102*k,.016,.026),(.095*k,.24,.026),(.101*k,.515,.026)],.006,5)
    for h in (.552,.619,1.794):
        pin(0,h,.046,.014,IRON)
    with finish(surface='iron'):
        with at(0,1.872,0,pitch=pi/2):
            hoop(IRON,0,0,0,.053,.011,.016,10)
    plank('7e3b1a',0,1.727,.021,.088,.119,.054,.013)


def shingles():
    for row in range(6):
        w=3.773/(10+row%2)
        for j in range(10+row%2):
            x=-1.886+w*(j+.5)
            with at(x,.128,-1.427+.579*row+rand(-.047,.048),pitch=.083):
                plank(pick(oak),0,0,0,w-.003,.096,.769,.023)
    for x in (-1.751,1.751):
        plank('9e592f',x,.13,0,.172,.181,3.768,.026)
    plank('ad6831',0,.142,1.807,3.815,.177,.169,.029)
    plank('744730',0,.125,-1.755,3.816,.194,.157,.021)
    for i in range(-2,3):
        plank('784420',.718*i,-.133,.06,.147,.147,3.58,.018)


def wheatPosts():
    for x in (-1.326,1.326):
        with at(x,1.936,1.257):
            relief('653620',[(-.121,-.252),(-.082,-.428),(0,-.565),(.103,-.418),(.156,.121),
                (.131,.286),(0,.442),(-.146,.279)],.007,.038)
            rod(lip,(0,-.511,.046),(0,.252,.046),.014,n=6)
            for j in range(4):
                for s in (-1,1):
                    h=-.263+.131*j
                    relief('ffc553',[(.014*s,h),(.084*s,h+.045),
                           (.117*s,h+.168),(.032*s,h+.096)],.041,.025)
            relief('ffa82e',[(-.031,.252),(0,.167),(.031,.252),(0,.365)],.053,.026)
        for z in (-1.137,1.137):
            plank('8b5a33',x,.493,z,.236,.166,.25,.016)
            pin(x,.486,z+.131,.023,IRON)
        rod('af713d',(x,2.966,1.153),(x,2.966,1.42),.154,.159,10)
        rod('754420',(x,2.966,1.422),(x,2.966,1.445),.064,.066,9)
        pin(x,2.966,1.446,.021,'dfac5e')
    # A low rear screen and two boards to stack flour against.
    for j in range(4):
        plank(pick(larch),0,.227+.256*j,-1.101,2.547,.252,.091,.019)
    for i in (0,1):
        plank(pick(BOARDS),0,1.221+.583*i,-.996,2.551,.077,.362,.014)
        for x in (-.96,.96):
            plank('603922',x,1.139+.583*i,-.979,.109,.11,.305,.011)


def stays():
    for s in (-1,1):
        rod('704121',(s*1.233,-.463,.784),(s*1.326,-.814,-.132),.027,.023,7)
        pin(s*1.233,-.456,.788,.023,lip)
    rod('683823',(-1.348,-.452,.756),(1.348,-.452,.756),.031,n=9)
    rod('85411e',(-1.343,-.028,-.02),(1.343,-.028,-.02),.044,n=8)
    for i in range(9):
        plank('d88624' if i%2 else 'f4ce98',-1.123+i*.28,-.656,.805,.275,.023,.009)



def benchwork():
    for s in (-1,1):
        for t in (-1,1):
            pin(.884*s,.827,.473*t,.027,IRON)
            ridge((.917*s,.312,.313*t),(.493*s,.791,.358*t),.103,.118,'904521')
    plank('773c1a',0,.312,0,1.966,.138,.152,.017)
    for s in (-1,1):
        plank('924924',.884*s,.331,0,.115,.132,.804,.017)


def crust():
    # A slash of pale dough bordered in dark caramel at each cut.
    with finish(LIME):
        def stroke(x,z):
            u=x+z*.269
            r=(u*u+(z/.819)**2)**.5*1.019
            h=.831-.27*max(0,r-.212)-.495*max(0,r-.553)
            return (u,h-.009,z)
        for x in (-.41,-.059,.282):
            cable('8c350d',[stroke(x,k*.112) for k in range(-4,5)],.052,6)
            cable('ffc165',[stroke(x+.056,k*.104) for k in range(-4,5)],.039,6)
        for i in range(13):
            a=rand(.241,2.733)
            x=.794*cos(a)
            z=.619*sin(a)
            oval('fbd488',x,rand(.417,.466),z,.022,.021,.039,5)


def towel():
    def colour(i,j):
        return 'd47c30' if j in (2,4,11,13) else ('f5bd63' if i in (4,6) else 'f6dcad')
    with finish(LIME,'linen'):
        levels=[(.007,.447),(.013,.549),(-.019,.564),(-.161,.574),
                (-.292,.566),(-.306,.565),(-.321,.563),(-.376,.567)]
        grid=[[(-.428+i*.052,h+.011*sin(i*1.6)+.017*cos(i*.77)*(j==7),z+.009*sin(i*1.63)*j/7)
              for i in range(15)] for j,(h,z) in enumerate(levels)]
        strip(colour,grid,(0,-.013,-.009))
        for i,x in enumerate(grid[-1]):
            rod('f1cb85',x,(x[0]+.006,x[1]-.041-.017*sin(i),x[2]+.003),.011,.008,4)
