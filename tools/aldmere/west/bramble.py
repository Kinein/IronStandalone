"""Bramble Watch. Removable gantry for the Breached watch kit.

At the arch centre facing the wagon (+Z). Stair foot at (-16.28, 0, 3.16)
and gallery at 5.544. The two-tree study uses the lane to the right.
"""
from math import sin, cos, tau, pi, atan2
from craft import (HOLLOW, WOOD, STONE, LIME, BARK, BOARDS, IRON, V, DARK, TIMBER, MOSS,
                   at, beam, plank, ridge, lathe, hoop, loft, asset, finish, variation,
                   cable, quilt, relief, chain, pin, rod, lamp, flagstone, oval, rgb, pick, rand)
from wild import blade, root
from field_trees import pad, stool, knot
from orchard import bark, flower
from aqueduct import ashlar, damp, leaf

deck = 5.544
axes = {'Watch stair':(0,0,0),'Watch trestle':(0,0,0),
        'Watch canopy':(-4.153,-3.16,deck),'Watch drape':(1.635,-4.408,deck+.935),
        'Latcher':(2.769,-4.451,3.717),'Watch ivy':(-3.472,-4.459,deck-.183),
        'Crest oak':(6.408,-2.14,0),'Briar apple':(12.49,7.66,0),
        'Rail ribbon':(8.691,6.52,.991),'Spilled pippins':(10.876,5.24,.02),
        'Cornbells':(9.281,4.217,0),'Tread flags':(6.376,5.281,0),
        'Crab rose':(13.13,4.638,0),'Gold bracken':(11.57,6.283,0)}
larch=('88603d','734c34','7f4e2e','98603c','9e653c','945435','684532','734026')
rose=('e597ac','ffa5ba','ffbcbd','ffcad3','fac9bb','ffe9d7')
red=('af2c17','b83018','c1361a','ab2916','c03918')
leaflight=('bdc634','bac237','a5b82b','d7cf3c','a7bd2d')
leafdark=('6b8726','668a22','829729','649028','779529')
holly=('376439','55782d','40662e','789831','59862a')


def staircase(study):
    with asset('Watch stair',HOLLOW,'Reverse down -X from the gallery. Tread .36, rise .198, socket at arch.',STONE,.188):
        # The foundation steps up like an old boundary wall. All the upper
        # treads and both guards are fresh repairs.
        relief('806951',[(-16.314,-.794),(-6.105,-.794),(-6.105,5.479),(-16.314,-.101)],3.16,2.079)
        for i in range(28):
            x=-16.28+.36*(i+.5)
            y=(i+1)*.198
            with finish(STONE if i<9 else WOOD):
                plank(pick(ashlar if i<9 else larch),x-.014,y-.101,3.16,.378,.202,2.428,.032)
        with finish(WOOD):
            for z in [2.068,4.292]:
                for i in (0,7,14,21,28):
                    x=-16.189+.36*i
                    y=.198*i
                    plank(pick(TIMBER),x,y+.39,z,.206,1.517,.221,.023)
                ridge((-16.374,.868,z),(-6.156,6.487,z),.168,.183,'855537')
                ridge((-16.376,-.263,z),(-6.109,5.386,z),.265,.214,'74472c')
        if not study:
            stairwork()


def gallery(study):
    with asset('Watch trestle',HOLLOW,'Walk across +X and over the gateway along -Z. Coincide with Watch stair.',WOOD,.158):
        for z in (2.064,4.342):
            plank('683923',-1.355,5.21,z,9.951,.331,.274,.038)
        for i in range(26):
            x=-6.2+9.84*(i+.5)/26
            rear=-1.795 if abs(x)<1.279 else 1.832
            plank(pick(larch),x,deck-.088,(rear+4.504)/2,.369,.176,4.504-rear,.018)
        # Cut-in rear bay overlooking the tents.
        for x in (-1.162,1.139):
            plank('774734',x,5.205,.186,.19,.319,4.179,.029)
        for x in (-5.987,-4.551,-2.318,-.164,1.864,3.443):
            plank(pick(TIMBER),x,deck+.362,4.323,.201,1.471,.215,.019)
        plank('825330',-1.273,deck+.857,4.351,9.88,.172,.194,.026)
        for x in (-1.147,1.133):
            plank('674633',x,deck+.496,-1.603,.164,1.187,.182,.014)
        plank('855031',0,deck+.853,-1.61,2.513,.152,.181,.019)
        plank('754a2e',3.439,deck+.852,3.103,.196,.183,2.455,.029)
        plank('79462c',3.471,deck+.398,1.992,.227,1.369,.221,.024)
        for x in (-5.987,-4.254):
            plank('815233',x,deck+.433,2.045,.186,1.264,.205,.019)
        plank('693d29',-5.241,deck+.872,2.017,2.112,.193,.196,.019)
        # Buttresses fall clear of the arch, the road and the stairs.
        for x in (-5.989,-3.831,-1.984,2.775):
            with finish(STONE):
                plank(pick(damp),x,.299,4.268,.767,1.914,.816,.046)
            plank('603726',x,2.993,4.268,.397,4.361,.404,.051)
            plank('855431',x,4.948,3.288,.388,.292,2.91,.042)
        if not study:
            trestlework()


def hood(study):
    with asset('Watch canopy',HOLLOW,'Gable points down the stair. Centre over the western end of a gallery.',WOOD,.204):
        for z in (-1.108,1.153):
            for x in (-1.837,1.835):
                plank(pick(TIMBER),x,1.352,z,.253,3.043,.255,.029)
            plank('784321',0,2.734,z,4.533,.29,.26,.034)
        for x in (-1.827,1.822):
            plank('774427',x,2.756,0,.261,.306,3.037,.034)
            for s in (-1,1):
                beam('6f4026',(x,4.157,0),(x,2.517,1.775*s),.219)
        with finish(STONE):
            for s in (-1,1):
                with at(yaw=pi/2*s):
                    ridge((0,4.245,0),(1.916,2.587,0),.237,4.799,'a45028')
        if not study:
            tilework()


def rag(name,small,study):
    with asset(name,HOLLOW,'A ripped strip of madder cloth snagged on a top rail. Hangs forward (+Z).',LIME,.056):
        with at(scale=.51 if small else 1),finish(surface='linen'):
            folds=[(-.147,-.687,.66),(-.198,-.39,.33),(-.164,.041,.09),
                   (-.123,.133,0),(.107,.123,0),(.216,.027,.063),(.241,-.431,.19),
                   (.367,-1.047,.36),(.264,-1.309,.53),(.359,-2.323,1)]
            grid=[]
            edges=[.171,.403,.891,.567,.414,.335,.47,.628,.639,.289,.108,-.028,.208,.762,.373,.508,.357]
            for i,(z,y,flutter) in enumerate(folds):
                row=[]
                for j in range(len(edges)):
                    a=j/16
                    w=(a-.5)*(.878-.057*flutter)
                    wave=sin(a*15.361+.261*i)+.234*cos(a*27.3+.49*i)
                    row.append((w+(.149+.163*a)*flutter,
                        y+.039*wave+edges[j]*(i==9),z+.061*wave+.046*sin(i+3*a)))
                grid.append(row)
            inside=[]
            for i,row in enumerate(grid):
                direction=(V(grid[min(i+1,9)][8])-V(grid[max(i-1,0)][8])).normalized()
                inset=V((0,direction.z,-direction.y))*.023
                inside.append([V(p)-inset for p in row])
            # Rows run over the rail, from the back to the front hem.
            quilt(lambda i,j:red[int(2.5+1.67*sin(j*.92-.277*i))],inside,grid)
            if not study:
                hems(grid,small)


def bracket(study):
    with asset('Latcher',HOLLOW,'Iron arm and a shuttered horn lamp. Rear face sits on the wall.',WOOD,.108):
        plank('63432c',0,-.331,.09,.241,.947,.244,.029)
        with finish(surface='iron'):
            rod(IRON,(0,-.041,.051),(0,-.021,.992),.053,n=8)
            rod('302f36',(0,-.61,.177),(0,-.037,.777),.041,n=8)
        lamp(0,-.126,.908,1.774)
        with at(0,-.089,.897,roll=pi/2),finish(surface='iron'):
            hoop(IRON,0,0,0,.117,.037,.049,12)
        if not study:
            ironwork()


def mantle(study):
    with asset('Watch ivy',HOLLOW,'Old vines follow a left-hand pier. Set lip 20 cm below deck.',LIME,.076):
        for x,z,d,m,t in [(-.604,.026,3.732,-.801,-.251),(-.192,0,3.284,-.714,.146),
                          (.146,.099,1.89,-.731,-.036),(.748,.031,.719,-.611,.314),
                          (1.351,.072,.862,-.309,.031)]:
            v=[(x+m*j/10+sin(j*.849)*.083,.116-j*d/10,z+sin(j*.311)*.168) for j in range(11)]
            cable('777327',v,.037)
            for i,p in enumerate(v):
                with at(*p,yaw=t,roll=(-1)**i*.69,scale=1.575-.061*i):
                    leaf(pick(leafdark))
        if not study:
            tendrils()


def oak(study):
    with asset('Crest oak',HOLLOW,'Tall bent oak. Arching limb toward -X leaves a high window beneath.',BARK,.166):
        stool(1.23,4.186,bark,not study)
        trunk=[(0,-.988,0,1.687),(.132,.376,0,1.451),(-.346,1.444,-.117,1.161),
               (-.826,2.833,-.386,1.053),(-.722,3.913,-.546,.955),(.159,5.547,-.352,.966),
               (.232,6.661,.044,.889),(-.334,7.994,.131,.747),(-1.61,8.981,.255,.581),
               (-2.994,9.584,.317,.423),(-4.461,9.812,.151,.319),(-5.372,9.777,.192,.266),
               (-6.858,10.884,.519,.184),(-8.286,11.704,.717,.141),(-9.184,11.512,.79,.041)]
        root(trunk,15,3,.957,bark)
        arms=[
            [(.181,5.731,-.14,.704),(1.261,6.691,-.063,.621),(2.593,6.928,-.432,.538),
             (4.144,7.836,-.356,.372),(5.754,8.413,.48,.224),(6.617,9.39,.718,.084),(7.363,9.539,.869,.034)],
            [(-.242,7.681,.098,.553),(.317,9.233,-.133,.517),(.028,10.216,.459,.418),
             (-.721,11.741,.151,.334),(-1.192,12.554,-.58,.214),(-1.267,13.584,-.814,.071)],
            [(1.464,6.656,-.056,.506),(2.313,7.96,.496,.473),(2.982,9.312,.413,.382),
             (2.861,10.437,.25,.304),(3.673,11.969,.227,.162),(3.546,12.707,.424,.088)],
            [(-2.237,9.373,.236,.386),(-3.241,10.827,-.428,.333),(-4.481,11.924,-.361,.237),
             (-5.146,12.691,.553,.107),(-5.321,13.307,.615,.054)],
            [(-3.814,9.721,.133,.294),(-5.177,10.536,-.627,.239),(-5.693,10.959,-1.774,.154),
             (-6.824,11.025,-2.116,.065)],
            [(-.11,7.517,.241,.521),(-.596,8.503,1.713,.423),(-.315,9.446,2.893,.376),
             (-1.469,10.387,4.081,.203),(-2.331,10.569,4.608,.077)],
            [(-.501,8.682,2.241,.372),(.867,9.463,3.421,.294),(2.466,9.546,4.514,.173),(2.921,10.492,4.996,.089)],
            [(.178,6.31,-.364,.493),(-.461,7.581,-1.891,.36),(-.093,8.316,-3.294,.274),(-.576,9.246,-4.471,.165),
             (-1.337,9.458,-5.063,.059)],
            [(2.469,7.098,-.419,.387),(3.619,7.975,-1.913,.314),(4.721,8.819,-2.613,.286),
             (4.696,9.463,-3.923,.191),(5.707,10.186,-4.568,.066)],
            [(-1.506,8.911,.07,.421),(-2.423,9.567,-1.748,.333),(-3.392,9.761,-3.183,.264),
             (-3.265,10.828,-4.421,.077)],
            [(-3.837,9.731,.103,.312),(-4.826,10.008,1.691,.237),(-5.647,10.377,2.872,.148),(-6.738,10.737,3.166,.047)],
            [(-1.54,10.32,4.031,.221),(-2.927,10.386,4.146,.177),(-4.386,11.054,4.769,.092)],
            [(4.053,7.87,-.25,.285),(4.113,8.431,1.132,.207),(4.181,8.491,2.939,.178),(5.326,8.986,3.766,.047)],
            [(.449,9.151,-.302,.481),(1.61,10.082,-1.257,.346),(1.988,11.781,-2.83,.24),(2.652,12.064,-4.147,.064)],
            [(-.408,3.946,-.535,.313),(.754,4.664,-.561,.268),(1.703,5.074,-.751,.127),(2.108,5.601,-.859,.08)]]
        for j,a in enumerate(arms):
            root(a,10 if j<8 else 8,2,.97,bark)
        if not study:
            barkwork(trunk)
        foliage=[(-1.39,13.239,-1.314,3.297,1.994,3.409),(1.717,13.218,-.09,3.74,2.102,3.137),
                 (3.64,12.376,.422,3.79,1.977,2.71),(-4.376,12.961,.303,3.324,1.986,2.665),
                 (-5.864,11.624,-2.528,2.987,1.573,2.076),(-7.569,11.574,-.226,2.587,1.189,2.317),
                 (-9.216,11.469,.638,1.962,.972,1.413),(-5.489,11.359,2.602,2.724,1.306,2.133),
                 (-3.524,10.934,4.716,3.02,1.763,2.137),(-.596,11.329,4.613,2.493,1.528,2.119),
                 (1.256,12.212,3.381,2.895,1.962,2.699),(3.054,10.342,4.773,2.679,1.651,2.296),
                 (5.161,9.271,3.592,2.086,1.368,1.986),(6.568,9.652,1.318,2.452,1.341,2.389),
                 (7.851,9.571,-.116,1.967,1.019,1.72),(5.417,10.882,-1.689,3.444,1.794,2.222),
                 (5.676,10.232,-4.288,2.735,1.55,2.239),(2.393,12.217,-3.878,3.448,1.929,2.715),
                 (-.819,10.12,-4.45,3.489,1.702,2.478),(-3.393,11.087,-4.211,2.691,1.559,2.381),
                 (4.321,8.907,-2.806,1.946,1.022,1.772),(-1.751,11.791,1.314,3.179,1.516,2.628),
                 (-4.814,10.875,.263,2.321,.964,1.713),(-1.224,10.283,2.985,2.164,1.233,1.672),
                 (3.617,9.99,1.372,2.319,1.434,2.084)]
        for idx,(x,y,z,w,h,d) in enumerate(foliage):
            pal=leaflight if y>11.2 else leafdark
            pad((x,y,z),w,h,d,pal,not study and idx%4==0,tilt=rand(-.264,.219))
            if not study:
                with variation('tips '+str(idx)),finish(LIME):
                    clusters(x,y,z,w,h,d,pal)


def briar(study):
    with asset('Briar apple',HOLLOW,'Crooked crab apple. Long bough and pink blossom reach to -X.',BARK,.129):
        stool(.524,2.329,bark,not study)
        root([(0,-.661,0,.644),(-.13,.321,-.084,.461),(.146,.902,-.114,.378),
              (-.243,1.646,-.07,.343),(-.531,2.486,.07,.284),(-1.281,2.679,.076,.226),
              (-1.969,2.706,.062,.197),(-2.513,3.118,.25,.126),(-3.474,3.227,.348,.113),
              (-4.213,3.046,.34,.06),(-4.822,3.256,.569,.021)],11,3,.794,bark)
        arms=[([(-.446,2.177,.066,.273),(-.374,3.139,-.161,.242),(-.717,3.635,-.234,.18),
                (-.617,4.166,.174,.159),(-1.218,4.931,.156,.095),(-1.231,5.357,-.017,.041)],5.141,1.488),
              ([(-.359,1.963,.069,.229),(.236,2.64,.077,.214),(.76,2.783,.174,.191),
                (1.008,3.618,.253,.164),(1.784,3.866,.471,.106),(2.278,4.63,.399,.036)],4.357,1.278),
              ([(-.427,3.049,-.129,.176),(.529,3.848,-.474,.136),(.882,4.836,-.275,.096),(.641,5.153,-.164,.036)],5.277,1.199),
              ([(-1.792,2.666,.036,.196),(-1.982,3.368,-.411,.147),(-2.436,3.97,-.758,.131),(-3.072,4.383,-.616,.036)],4.229,1.39),
              ([(-2.346,3.038,.251,.141),(-2.85,3.471,1.067,.096),(-3.309,3.586,1.374,.042)],3.518,1.057),
              ([(-3.961,3.11,.381,.094),(-4.093,3.791,.137,.062),(-4.646,3.858,.097,.022)],3.74,1.131),
              ([(-.276,1.903,.025,.173),(.08,2.427,1.169,.119),(.921,2.988,1.652,.123),(1.19,3.163,2.159,.062)],3.261,1.185),
              ([(-.636,3.689,-.143,.161),(-.791,3.951,.978,.124),(-1.397,4.115,1.447,.094),(-1.642,4.613,1.943,.046)],4.277,1.15),
              ([(-1.209,2.67,.019,.106),(-1.571,2.866,-.944,.086),(-1.521,3.452,-1.942,.048)],3.314,1.191),
              ([(-.344,3.013,-.092,.147),(-.211,3.528,-1.068,.126),(-.469,4.579,-1.781,.048)],4.46,1.279),
              ([(.631,2.722,.174,.137),(.914,3.103,-.918,.108),(1.846,3.514,-1.307,.043)],3.477,1.17),
              ([(-.686,2.473,.063,.148),(-.767,3.298,.981,.095),(-.318,3.686,1.818,.082)],3.693,.977),
              ([(-2.323,3.906,-.693,.114),(-3.154,3.898,-1.249,.063),(-3.489,3.613,-1.327,.022)],3.709,1.062)]
        for j,(limb,y,w) in enumerate(arms):
            root(limb,8,2,.81,bark)
            x,_,z,_=limb[-1]
            pal=leaflight if y>4.42 else leafdark
            pad((x,y,z),w,w*.608,w*.931,pal,False,tilt=rand(-.336,.38))
            if not study:
                with variation('crab apple'+str(j)),finish(LIME):
                    bloom(x,y,z,w,j)
        if not study:
            knot(-.157,1.429,.178,.134,-.16)


def windfalls(study):
    with asset('Spilled pippins',HOLLOW,'Open end faces left along -X. Insert the handle end in the uphill bank.',WOOD,.062):
        with at(.693,.391,-.041,roll=pi*.506):
            lathe('a56832',0,0,[(-.269,.295),(-.216,.311)],12)
            for i in range(13):
                hoop('b87e44' if i%2 else 'd09547',0,-.213+i*.054,0,.302+.007*i,.043,.057,12)
            hoop('915127',0,.442,0,.393,.065,.074,12)
            if not study:
                weave()
        with finish(LIME):
            for x,z,d in [(.395,-.04,.077),(.174,.112,.129),(.105,-.027,.087),
                          (-.054,-.212,.113),(-.118,.143,.099),(-.732,.037,.088),
                          (-1.516,-.263,.109),(-1.718,-.179,.083),(-2.256,.295,.096)]:
                with at(x,.929*d,z,yaw=rand(-1,1),roll=rand(-.981,.863),scale=d):
                    loft(pick(('b42d1e','c33614','ef9532','d83e13','d4230c')),
                         [(0,-.893,0,.37,.352),(0,-.52,0,.769,.802),
                          (0,.18,0,1.036,.976),(0,.768,0,.754,.717),(0,.862,0,.437,.48)],9,.076,.15)
                    if not study:
                        rod('573623',(0,.81,.068),(.27,1.41,.03),.077,.058,5)
                        blade('91a135',(.132,1.101,.061),(.349,1.507,-.834),(.261,.031,.067),(0,.229,0))


def verge(study):
    with asset('Cornbells',HOLLOW,'A shallow ribbon of bluebells and silvery seed heads for hedge feet.',LIME,.034):
        for i in range(12):
            with at(rand(-1.281,1.112),-.054,rand(-.463,.459),yaw=i*2.7,scale=rand(.577,1.172)):
                chain('7ba533',[(0,0,0),(0,.541,.04),(.069,.69,.132),(.169,.716,.227)],
                      [.027,.016,.013,.008],5)
                for j in range(3):
                    a=tau*j/3
                    blade(pick(leafdark),(0,0,0),(.281*cos(a),.468,.281*sin(a)),
                          (-.071*sin(a),0,.071*cos(a)),(0,.077,0))
                if not study:
                    bells(i)
    with asset('Tread flags',HOLLOW,'Fractured remnants from the old paved road. Align +Z with the carriage rut.',STONE,.049):
        for x,z,w,d,a in [(-.153,1.132,.374,.276,.196),(.409,.965,.217,.252,-.413),
                          (.115,.392,.576,.356,-.052),(-.167,-.364,.422,.317,.168),
                          (.416,-.283,.182,.263,.171),(-.26,-1.471,.345,.216,-.409)]:
            with at(x,-.018,z,yaw=a):
                flagstone(0,0,0,w,d,.19,pick(ashlar),7)
        if not study:
            chips()
    with asset('Crab rose',HOLLOW,'Small flowering bramble. Lay on limestone or a grassy bank.',LIME,.059):
        for j in range(5):
            x=.51*(j-2)
            y=.196+.371*cos(.88*j-.826)**2
            z=.189*sin(j*6.129)
            pad((x,y,z),.567,y+.153,.556,holly,False,tilt=rand(-.254,.279))
            if not study:
                briars(x,y,z,j)
    with asset('Gold bracken',HOLLOW,'Autumn fern. Set in dappled light along the forest floor.',LIME,.051):
        for j in range(10):
            with at(yaw=j*2.39,pitch=-.779+.063*j,scale=rand(.651,1.154)):
                spine=[(0,-.043,.038),(0,.278,.446),(.066,.299,.806),(.093,.183,1.068)]
                chain('cca62d',spine,[.037,.028,.016,.008],5)
                if not study:
                    frond(spine)


def build(study):
    staircase(study)
    gallery(study)
    hood(study)
    rag('Watch drape',False,study)
    rag('Rail ribbon',True,study)
    bracket(study)
    mantle(study)
    oak(study)
    briar(study)
    windfalls(study)
    verge(study)


def stairwork():
    for s in (-1,1):
        # The batter and every alternate joint retreat into the bank.
        for j in range(10):
            y=.083+j*.493
            left=-16.257+(y+.404)/.55
            right=-6.099
            splits=[left]
            while right-splits[-1]>1.63:
                splits.append(min(right-.572,splits[-1]+rand(.772,1.429)))
            splits.append(right)
            for x1,x2 in zip(splits,splits[1:]):
                plank(pick(ashlar if j>1 else damp),.5*(x1+x2),y,3.16+s*rand(1.015,1.071),
                      x2-x1-.012,.494,.288,.041)
        for j in (0,7,14,21,28):
            x=-16.189+.36*j
            y=.198*j
            with finish(surface='iron'):
                plank(IRON,x,y+.31,3.16+1.112*s,.239,.088,.259,.031)
                for k in (0,.908):
                    with at(x,y+k,3.16+1.223*s,yaw=pi if s<0 else 0):
                        pin(0,0,0,.043,IRON)
        with finish(WOOD):
            for j in range(9,28):
                x=-16.28+.36*(j+.5)
                y=(j+1)*.198
                plank(pick(BOARDS),x-.146,y-.043,3.16+s*.491,.153,.083,1.129,.018)
        with finish(LIME):
            for j in (3,4,6,9,13,16,24):
                x=-16.28+.36*(j+.5)
                y=(j+1)*.198
                for i in range(3):
                    oval(pick(MOSS),x+.078*i-.072,y-.045,3.16+s*rand(.981,1.176),.179,.092,.146,5,.226)
    # A chipped step nose and pale, worn centres on the stone flight.
    for j in range(9):
        x=-16.287+.36*(j+.5)
        y=(j+1)*.198
        plank(pick(('b9946c','c39968','be9c76')),x-.107,y-.043,.116*sin(j)+3.16,
              .202,.109,rand(1.213,1.591),.032)


def trestlework():
    # The longest unknown span is over the arch. A heavier lintel and
    # opposed knee braces carry its weight down into the buttresses.
    plank('5f3721',.46,4.918,4.224,5.777,.291,.363,.04)
    for x in (-5.989,-3.831,-1.984,2.775):
        with finish(STONE):
            plank('bba183',x,1.236,4.268,.839,.223,.879,.042)
            for j in range(3):
                plank(pick(ashlar),x,.146+.386*j,4.267,.832-.056*(j%2),.38,.939,.053)
        with finish(surface='iron'):
            for y in [1.587,4.512]:
                plank('523f34',x,y,4.267,.439,.132,.468,.033)
                pin(x,y,4.51,.039,'ae7556')
        for s in (-1,1):
            if (x==2.775 and s>0) or (x==-5.989 and s<0):
                continue
            ridge((x,3.676,4.276),(x+1.18*s,4.999,4.29),.173,.308,'603c2b')
        plank('96663e',x,4.946,4.739,.305,.212,.025,.008)
        pin(x,4.946,4.747,.04,IRON)
    for x in (-5.987,-4.551,-2.318,-.164,1.864,3.443):
        for y in (deck+.837,5.266):
            pin(x,y,4.454,.037,IRON)
    for a,d in [(-2.307,-.173),(-.174,1.782),(-5.955,-4.55)]:
        ridge((a,5.562,4.272),(d,6.418,4.281),.157,.143,pick(larch))
    # A snapped rail, torn end turned toward the oak.
    with at(3.355,6.187,3.631,pitch=-.76):
        relief('83614a',[(-.093,-.521),(.107,-.513),(.077,.722),(.003,.533),
                         (-.014,.821),(-.089,.622)],0,.159)
    for j in range(5):
        x=-5.95+.49*j
        plank(pick(larch),x,.684+deck,2.089,.487,.236,.146,.016)
    for u,v in [(-3.841,4.364),(-1.171,-1.556),(.84,4.362)]:
        for i in range(4):
            with at(u+i*.133,deck+.022,v,yaw=rand(-.491,.514)):
                plank(pick(BOARDS),0,0,0,rand(.154,.379),.033,.061,.009)


def tilework():
    terra=('94351c','a44322','b84925','a4421e','bc5925','c75a25','b34319','cb622b')
    for s in (-1,1):
        for i in (-1,1):
            x=1.822*i
            ridge((x,1.951,s*1.145),(x-.684*i,2.771,s*1.135),.171,.177,pick(larch))
            with finish(surface='iron'):
                plank('4e352c',x,.207,s*1.126,.297,.169,.359,.032)
                pin(x,2.731,s*1.284,.05,'483734')
        beam('6b4028',(s*1.843,2.741,0),(s*1.84,4.149,0),.167)
        for i in (-1,1):
            beam('ac7848',(s*1.843,3.608,0),(s*1.847,2.839,.812*i),.134)
        for x in (-2.309,-.728,.593,2.316):
            beam('61331f',(x,2.487,s*1.77),(x,4.099,0),.209)
        plank('70361b',0,2.576,1.834*s,4.989,.197,.193,.038)
        with finish(STONE):
            # Two flecked patches of lichen on the damp half. Lift the
            # corners of the ridge and let the middle sag over the lintel.
            for j in range(6):
                for i in range(12):
                    x=-2.354+.431*i+.054*(j%2)
                    z=1.787-.316*j
                    y=4.391-.847*z+.074*(x/2.5)**2
                    with at(x,y,s*z,pitch=s*.68+rand(-.026,.03),
                            roll=rand(-.053,.052),yaw=rand(-.05,.05)):
                        plank(pick(terra),0,0,0,.435,.103,rand(.587,.694),.028)
                        if (i-2)**2+(j-.3)**2<2.8 or (i-8)**2+(j-4)**2<1.6:
                            with finish(LIME):
                                for _ in range(3):
                                    oval(pick(MOSS),rand(-.173,.163),.062,rand(-.113,.267)*s,
                                         .172,.056,.103,5,.17)
    with finish(STONE):
        for i in range(11):
            x=-2.513+i*.523
            rod(pick(terra),(x-.282,4.379+.08*(x/2.5)**2,.007),(x+.277,4.385+.08*(x/2.5)**2,.007),.209,.171,7)


def hems(grid,small):
    for sign in (-1,1):
        p=[V(row[0 if sign<0 else -1])+V((0,0,.006)) for row in grid[4:]]
        cable('e26427',p,.012)
        for i in range(2 if small else 3):
            start=p[-1]+V((i*.018*-sign,i*.019,0))
            cable('8c2619',[start,start+V((.018,-.054,-.031)),start+V((.037,-.065-.042*i,-.023))],.006)
    # A thin woven border takes the eye up the fold, rather than a badge.
    for j in (1,14):
        curve=[V(row[j])+V((0,0,.012)) for row in grid[5:]]
        cable('ed9f4e',curve,.012)


def ironwork():
    with finish(surface='iron'):
        for y in (-.023,-.671):
            rod('ae6b43',(0,y,.181),(0,y,.283),.047,.031,7)
        for s in (-1,1):
            with at(.016*s,-.145,.427):
                cable('3e3030',[(0,-.191,0),(0,-.063,.09),(0,.047,.021),(0,.037,-.093),
                              (0,-.081,-.134),(0,-.11,-.062),(0,-.056,-.02)],.028,6)
        with at(0,-.021,.94,roll=pi/2):
            lathe('a3542f',0,0,[(-.056,.059),(.057,.071)],8)
        for i in range(8):
            with at(0,-.126,.908,yaw=i*pi/4+.36):
                rod('784331',(0,-.879,.19),(0,-.386,.241),.018,n=5)
        for y in (-.938,-.546):
            hoop('b16a32',0,y,.908,.266,.026,.034,9)


def tendrils():
    for x,y,z,d,t in [(-.238,.11,.015,2.1,-.192),(.112,.178,.001,1.56,-.819),
                      (-.123,-.72,.113,2.931,-.281),(.516,-.023,.014,.85,-.423),
                      (-.754,-.139,.021,1.161,-.589),(.779,.002,-.033,.599,.439)]:
        pts=[(x+t*j/9+.033*cos(j*1.382),y-j*d/9,z+.112+.054*sin(.061*j)) for j in range(10)]
        cable('625529',pts,.026,5)
        for j,p in enumerate(pts):
            with at(*p,yaw=rand(-.728,.728),pitch=rand(-.54,.339),
                    roll=(-1)**j*rand(.268,.972),scale=rand(.882,1.346)):
                leaf(pick(leaflight if j<4 or j%3 else holly))
    for j in range(12):
        oval(pick(MOSS),-.851+j*.214,rand(-.193,.067),-.037,rand(.153,.387),.112,.189,7,.097)


def barkwork(trunk):
    knot(-1.106,2.519,.604,.429,-.327)
    knot(.055,5.421,.443,.277,-.012)
    root([(.286,.824,.406,.551),(-.232,1.94,.131,.291),(-.791,3.124,.152,.236),
          (-1.84,3.808,.267,.172),(-2.141,4.114,.226,.083)],8,3,.731,bark)
    for i in range(11):
        points=[]
        for j,(x,y,z,r) in enumerate(trunk[1:9]):
            a=i*tau/11+.13*cos(j*.832)+.074*j
            points.append((x+.968*r*cos(a),y,z+.931*r*sin(a),.177*r*(1-j/9)))
        root(points,6,2,.731,bark)
    with finish(LIME):
        for j in range(3):
            path=[(.229-.041*j,.144,1.879),(.129-.077*j,.613,1.243),(-.057-.12*j,.994,1.043),
                  (-.199-.211*j,1.626,.965),(-.443-.28*j,2.167,.646),(-.491-.253*j,2.633,.448)]
            cable('6c7332',path,.039)
            for i,(x,y,z) in enumerate(path):
                with at(x,y,z,roll=(-1)**i*.474,scale=1.169-j*.103):
                    leaf(pick(leafdark))


def clusters(x,y,z,w,h,d,pal):
    # Small lobes sit on the contour. A few larger overlapping leaves
    # are reserved for the underside of the tall limb, visible from below.
    for i in range(4):
        a=i*1.539+x
        t=rand(-.349,.058)
        home=V((x+w*cos(a)*.879,y+h*t,z+d*sin(a)*.872))
        hue=pick(pal)
        if i%2==0:
            with at(*home,roll=rand(-.18,.18),yaw=rand(-.36,.27)):
                oval(hue,0,0,0,w*.347,h*.404,d*.326,6,.22)
        if y>12:continue
        for j in range(5):
            p=a+j*.607-1.153
            h1=home+V((.196*sin(j),.108*cos(j*.718),.187*cos(j)))
            point=h1+V((cos(p)*.861,rand(-.718,.036),sin(p)*.858))
            blade(rgb(pick(leaflight if j==3 else pal),rand(.838,1.041)),h1,point,
                  (-.244*sin(p),.068,.244*cos(p)),(0,.154,0))


def bloom(x,y,z,w,j):
    for i in range(7):
        a=i*tau/7+j*1.78
        t=rand(-.777,.657)
        r=(1-.326*t*t)*w*.883
        with at(x+sin(a)*r,y+t*w*.648,z+cos(a)*r,yaw=a,pitch=-.838*t,roll=rand(-.976,.739)):
            if i%2:
                oval(pick(leafdark),0,0,-.026,.413,.264,.316,5,.155)
            for u in (-1,0,1):
                p=V((.617*u,.622-.496*abs(u),.436))
                blade(pick(leaflight if t>0 else leafdark),(.041*u,-.077,-.064),
                      p,(.122,.132*-u,.038),(.086*u,.036,.089))
            for k in range(2 if i%3 else 1):
                with at(-.137+.284*k,.156-.218*k,.249+.056*k,
                        yaw=rand(-.741,.713),pitch=rand(-.268,.633),
                        roll=rand(-.648,.764),scale=rand(.113,.241)):
                    flower(pick(rose))


def weave():
    for j in range(13):
        with at(yaw=tau*j/13):
            rod('92602b',(0,-.231,.302),(0,.416,.396),.022,.025,n=5)
            if j%2:
                cable('ffc575',[(0,.373,.414),(.003,.441,.437),(.019,.503,.392),(.026,.397,.328)],.009,5)
    with at(y=-.211,roll=pi*.05):
        cable('8e5126',[(-.21,0,.23),(-.098,-.161,.161),(.191,-.159,.176),(.234,0,.178)],.037,6)
    for j in range(20):
        with at(y=.436,yaw=j*tau/20):
            oval('daa75b',0,0,.389,.072,.036,.04,5,.069)


def bells(i):
    for j,(x,y,z) in enumerate([(-.021,.509,.019),(.018,.582,.068),(.044,.698,.123),(.153,.727,.198)]):
        if i%4==0:
            oval('fbdf9e',x,y,z,.049,.097,.044,5,.099)
            continue
        with at(x,y,z,yaw=rand(-1,1),pitch=-.609+j*.031,roll=(-1)**j*.251):
            tone=pick(('425cc7','9279ee','5c64c6','4a48ca','6563cc'))
            lathe(tone,0,0,[(-.127,.074),(-.074,.042),(-.014,.042),(.009,.014)],6)
            lathe('c7b5ff',0,0,[(-.134,.063),(-.121,.081)],6)
            rod('f6e1bb',(0,-.118,0),(0,-.159,.002),.016,n=4)


def chips():
    for x,z,d in [(-.437,.739,.083),(-.592,.763,.038),(.518,.651,.121),
                  (-.049,-.864,.116),(-.212,-.931,.071),(.558,.774,.064),(.911,.687,.052)]:
        flagstone(x,-.018,z,d,d*.741,.068,pick(ashlar),6)


def briars(x,y,z,j):
    for i in range(4):
        a=.237+j*4.548+i*1.61
        h=rand(.178,.879)
        with at(x+.513*sin(a),y+h*y,z+.512*cos(a),yaw=a,pitch=-h*1.18,roll=rand(-1,1)):
            for u in range(-1,2):
                blade(pick(holly),(0,0,-.137),(.309*u,.432-.201*u*u,.232),
                      (.094,.08*-u,.024),(.036*u,0,.096))
            if i==3 or j%3+i==1:continue
            with at(0,.121,.163,pitch=rand(-.183,.219),scale=rand(.092,.166)):
                flower(pick(rose))


def frond(spine):
    palette=('e6b630','de9f26','e3a739','f6b643','d39329')
    for s in (-1,1):
        tone=pick(palette)
        for j in range(1,11):
            a=1+j*.169
            p=V(spine[int(a)]).lerp(V(spine[int(a)+1]),a%1)
            w=.253-j*.018
            blade(rgb(tone,.858+j*.019),p,p+V((w*s,.079,.157)),
                  (.016*s,.016,-.041),(0,.016,.027))
