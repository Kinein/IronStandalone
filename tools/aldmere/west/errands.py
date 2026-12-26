"""Recognisable door marks and movable quest objects for Brackenford."""
from craft import (BARK, BOARDS, CREAM, DARK, GOLD, HOLLOW, IRON, LIME, STONE, TIMBER, asset,
    at, cable, chain, cos, finish, hoop, loft, oval, pick, pin, plank, rand, relief,
    ridge, rod, sin, tau)


def plaque(tint):
    # Back of the ten-sided shield is flush to the wall. The two bands
    # stand proud so the crests still read from the side of the lane.
    edge=[(-.495,-.143),(-.356,-.369),(0,-.51),(.356,-.369),(.495,-.143),(.495,.258),
          (.367,.415),(0,.506),(-.367,.415),(-.495,.258)]
    for s,c,z,d in [(1,DARK,.058,.116),(.942,'d7a35a',.121,.043),(.872,tint,.145,.041)]:
        relief(c,[(x*s,y*s) for x,y in edge],z,d)
    for x,y in [(-.385,.145),(.385,.145),(-.311,-.194),(.311,-.194)]:
        pin(x,y,.173,.027,'f3b657')


def quill():
    plaque('244669')
    with at(roll=-.646):
        relief(CREAM,[(-.007,-.231),(-.106,-.13),(-.149,.056),(-.116,.216),
                      (-.054,.332),(.035,.419),(.12,.212),(.136,.134),(.071,.077),
                      (.139,.093),(.114,-.033),(.051,-.076),(.097,-.078),(.053,-.165)],
               .178,.051)
        relief('d0a978',[(0,-.197),(-.103,-.129),(-.136,.045),(-.028,.002),(.011,.313)],.211,.022)
        rod(GOLD,(-.041,-.396,.222),(.021,.321,.222),.024,.008,6)
    with at(.15,-.196,.177):
        plank('161b23',0,0,0,.148,.111,.044,.015)
        plank('f9d179',0,.067,.002,.107,.041,.046,.006)


def axe():
    plaque('813825')
    with at(roll=-.586):
        chain('bd7841',[(0,-.385,.203),(.037,-.172,.204),(0,.284,.205)],[.051,.032,.048])
        rod('ffd693',(-.014,-.361,.231),(.012,.205,.241),.017,n=5)
        relief('e9d8b8',[(-.284,.001),(-.131,.066),(.154,.091),(.154,.239),
               (-.123,.246),(-.274,.298),(-.315,.138)],.213,.093)
        relief('fff5cc',[(-.294,-.001),(-.239,.017),(-.265,.135),(-.237,.284),
               (-.284,.306),(-.325,.136)],.252,.054)
        pin(.015,.17,.266,.036,IRON)


def sheaf():
    plaque('3e5b3e')
    for s in [-1,0,1]:
        with at(y=-.101,z=.204,roll=-s*.421,scale=.831 if s else 1):
            rod('f4be5c',(0,-.229,0),(0,.434,0),.026,.018,n=5)
            for i in range(3):
                for j in [-1,1]:
                    y=i*.088+.145
                    with at(j*.048,y,.006,roll=-j*.669):
                        oval('ffcc57',0,0,0,.042,.076,.033,n=6,noise=0)
            oval('ffe194',0,.411,0,.039,.084,.03,n=6)
    for y in [-.139,-.104]:
        plank('ef8352',0,y,.251,.21,.038,.045,.009)


def apple():
    plaque('472c35')
    for s in [-1,1]:
        oval('d95432',s*.082,-.064,.183,.171,.221,.069,n=9)
    rod('da9c5d',(0,.083,.194),(-.043,.3,.189),.023,n=6)
    relief('98ba3c',[(0,.156),(.077,.304),(.242,.303),(.156,.196)],.208,.058)
    with at(-.137,.029,.246,roll=-.45):
        oval('ffb24c',0,0,0,.027,.063,.017,n=6)


def timber_stack():
    # A straight dressed beam is accessible above the bark-on timber.
    for s in [-1,1]:
        plank(TIMBER[1],1.062*s,.072,0,.173,.16,1.963,.019)
        for t in [-1,1]:
            plank(DARK,1.12*s,.412,.81*t,.107,.887,.111,.019)
    for row in range(3):
        for j in range(4-row):
            y=.328+row*.324
            z=(j-(3-row)*.5)*.371
            l,r=rand(1.678,1.874),rand(.17,.198)
            with at(0,y,z,yaw=rand(-.019,.02)):
                with finish(BARK):
                    rod(pick(TIMBER),(-l,0,0),(l,0,0),r,r*.982,n=11)
                    for i in range(9):
                        a=tau*i/9
                        length=rand(.24,1.556)
                        rod(pick(('593d2e','68412c','81452c')),(-length,r*.928*cos(a),r*.928*sin(a)),
                            (length,r*.925*cos(a+.106),r*.925*sin(a+.106)),.021,.009,5)
                for side in (-1,1):
                    for k,u in enumerate([.859,.62,.516,.17]):
                        h=l+.003*k
                        rod(('db9c58','bc8045','d99249','915630')[k],
                            ((h-.006)*side,0,0),((h+.003)*side,0,0),r*u,n=9)
    plank('b96d35',0,1.259,.031,3.737,.223,.326,.032)
    plank('73412a',0,1.264,.011,.1,.246,.343,.023)
    for x in [-1.22,-1.181,1.181,1.22]:
        cable('dfab67',[(x,.102,.049),(x,.136,.728),(x,.426,.76),(x,.917,.459),
                        (x,1.395,.153),(x,1.399,-.128),(x,.94,-.44),
                        (x,.429,-.761),(x,.124,-.721),(x,.102,.039)],.022)


def stump():
    with finish(BARK):
        loft('654230',[(.037,-.089,.02,.511,.459),(-.022,.219,0,.392,.383),
                       (0,.596,.02,.356,.365)],11,.094)
        for i in range(10):
            with at(yaw=tau*i/10):
                chain(pick(('6d4424','855237','533426')),
                      [(0,-.016,.537),(-.033,.168,.388),(0,.55,.336)],[.087,.053,.019],5)
    for j,c in enumerate(('cc8f50','a96739','dba054','b3753e','ce8d49')):
        r=.331-j*.065
        rod(c,(0,.582,.012),(0,.599+.002*j,.012),r,n=12)
    # A wedge in the cutting surface and a steam-bent, wrapped handle.
    with at(-.061,.594,-.017,yaw=-.282,roll=.241):
        with finish(surface='iron'):
            relief('55515a',[(-.212,-.062),(.199,-.058),(.103,.14),(.084,.316),
                             (-.086,.321),(-.109,.112)],0,.111)
            relief('c3b9a2',[(-.204,-.043),(.193,-.039),(.162,.027),(-.174,.045)],0,.128)
        chain('b57139',[(-.164,.242,0),(.169,.267,0),(.61,.348,.005),(.981,.341,.015)],
              [.043,.038,.041,.056],8)
        for i in range(6):
            rod('874631',(.734+.037*i,.344,.014),(.765+.037*i,.344,.014),.055,n=8)
        pin(0,.224,.066,.028,GOLD)
    for i in range(16):
        a=rand(0,tau)
        with at(rand(.472,.711)*cos(a),.019,rand(.492,.742)*sin(a),yaw=rand(0,tau)):
            plank(pick(BOARDS),0,0,0,.168,.034,.057,.006)


def sack():
    with finish(LIME,'linen'):
        loft('ddbc89',[(0,0,0,.261,.227),(.017,.077,0,.323,.318),(-.012,.227,.022,.365,.329),
                       (.021,.624,0,.294,.31),(.051,.782,-.045,.128,.121),
                       (.058,.848,-.054,.103,.109),(.101,.96,-.061,.193,.165),
                       (.097,.932,-.054,.136,.107),(.046,.848,-.049,.067,.067)],12,.11,.136)
        for i in range(10):
            a=i*tau/10
            chain('ba9666',[(.037+.274*cos(a),.592,.276*sin(a)),
                            (.041+.141*cos(a),.773,-.04+.135*sin(a)),
                            (.062+.092*cos(a),.811,-.041+.099*sin(a))],[.008,.026,.008],5)
    for i in range(3):
        hoop('81572e',.058,.806+i*.019,-.047,.118,.016,.018,10)
    cable('9d6330',[(.172,.846,-.039),(.209,.867,-.009),(.25,.79,.026),(.301,.584,.081)],.012)
    with at(.016,.413,.321,scale=.419):
        sheaf()


def pail():
    # The inside descends to the bottom. The iron bail has a separate wood grip.
    loft('66402c',[(0,0,0,.22,.22),(0,.514,0,.277,.277),(0,.515,0,.231,.231),
                   (0,.049,0,.192,.192)],12)
    for i in range(12):
        with at(yaw=(i+.5)*tau/12):
            with at(0,.255,.241,pitch=.112):
                plank(pick(BOARDS),0,0,0,.12,.513,.046,.006)
    for y,r in [(.071,.249),(.389,.283),(.469,.292)]:
        hoop(IRON,0,y,0,r,.024,.044,12)
    for s in (-1,1):
        cable(IRON,[(s*.295,.421,0),(s*.306,.558,0),(s*.228,.73,0),(s*.106,.806,0)],.017,6)
        rod('c79342',(.276*s,.425,0),(.329*s,.425,0),.043,n=6)
    rod('a96837',(-.137,.805,0),(.137,.805,0),.042,n=7)


def garden_gate():
    # Only the latch is broken. The two hinge pins still rest on the left post.
    for s in [-1,1]:
        plank(TIMBER[1],1.064*s,.765,0,.203,1.63,.213,.023)
        plank(BOARDS[0],1.064*s,1.543,0,.265,.123,.241,.021)
        with finish(STONE):
            plank('92806b',1.064*s,.113,0,.334,.397,.318,.041)
    with at(x=-.954,yaw=.319):
        for j in range(9):
            y=1.054+.102*cos(tau*j/8)
            x=.111+j*.207
            plank(pick(BOARDS),x,y*.5+.105,0,.17,y,.077,.011)
            relief('b06b39',[(x-.085,y+.094),(x+.085,y+.094),(x,y+.201)],0,.078)
        for y in [.342,.946]:
            plank(TIMBER[0],.947,y,.07,1.877,.132,.093,.019)
            plank(IRON,.17,y,.134,.523,.091,.042,.013)
            rod(IRON,(0,y-.139,.15),(0,y+.141,.15),.049,n=8)
            for x in [.081,.241,.369]:
                pin(x,y,.158,.021,GOLD)
        ridge((.08,.379,-.075),(1.796,.954,-.075),.14,.093,'7d4429')
        with at(1.702,.942,.141,roll=-.903):
            plank('563021',.162,0,0,.476,.089,.057,.007)
            pin(0,0,.041,.032,'b9934e')


def prints():
    # A pair of rounded, pressed-earth marks. Each outline has an inset
    # heel, asymmetric instep and five separated toes, mirrored left to right.
    for s in [-1,1]:
        with at(s*.096,0,s*.279,yaw=s*.086):
            loft('76492d',[(.008*s,-.043,.004,.061,.126),(.005*s,.002,.006,.057,.104)],9,.044)
            oval('6d452c',.001,.002,-.071,.048,.009,.052,n=9)
            oval('70412a',0,.003,.055,.062,.009,.049,n=9)
            oval('97623f',-.041*s,.007,-.008,.024,.006,.046,n=7)
            for i in range(5):
                x=s*(i*.024-.054)
                z=.116-.036*(i/4)**2
                r=.018-.0025*i
                oval('71482d',x,.006,z,r*.864,.008,r*1.193,n=7)


def build():
    for name,fn in [('Quill',quill),('Axe',axe),('Apple',apple),('Sheaf',sheaf)]:
        with asset('Carving · '+name,HOLLOW,'Flat back to the wall. Mark faces −Y. Centre over a door or scale down for the gate.'):
            fn()
    with asset('Workshop · Log pile',HOLLOW,'Ground under timber stack. A straight beam rests across the top.'):
        timber_stack()
    with asset('Workshop · Chopping block',HOLLOW,'Centre of stump on the ground. Leave working space on the right.'):
        stump()
    with asset('Farm · Flour sack',HOLLOW,'Base of sack. Also used for the grain at the pen.',LIME,.09):
        sack()
    with asset('Farm · Pail',HOLLOW,'Under bucket, midway between the bail pins.'):
        pail()
    with asset('Farm · Garden gate',HOLLOW,'Between posts at ground level. Latch opens toward the garden.'):
        garden_gate()
    with asset('Orchard · Footprints',HOLLOW,'Set flush with the path. Pair of prints leads toward −Y.',STONE,0):
        prints()
