"""The Hollow Way. +X from the old lime tree points downhill to the road.

Plant the wall bed 1.722 m below the seat of the main trunk.
The stonework, bindweed, climbing rose and both pieces of the stile can
also be taken apart and used in a different orchard.
"""
from math import sin,cos,tau,pi
from craft import (b, V, at, asset, finish, variation, pick, rand, plank, cable, beam,
                   pin, chain, loft, rod, hoop, quilt, rgb, lathe, oval,
                   HOLLOW, LIME, WOOD, STONE, BARK, IRON, MOSS)
from wild import root,blade
from field_trees import knot,pad
from aqueduct import ashlar,leaf
from orchard import petals,flower
from bramble import larch,holly,red

chair=(-8.031,-4.355,2.036)
axes={'Summer lime':chair,'Lime ivy':chair,'Boundary wall':(chair[0]+3.149,chair[1],.314),
      'Lane stile':(5.411,-4.022,.177),'Ditch rag':(6.045,-4.022,1.31),
      'White ramble':(10.361,-3.926,.21),'Flax border':(5.483,-7.911,.12),
      'Rook ward':(9.371,1.778,.21),'Field ribbon':(9.386,1.744,2.357)}
timber=('53342b','715239','56402f','6c4830','79573b','51362e','94603e')
shade=('467732','61812a','728c29','567426','68892c','366035')
light=('acc736','95b62d','99be39','c0ce3a','d9d443','b4c42c')
blues=('7b9cee','729ae0','9cbbff','adbdda','709ff0','87b6f3')
gold=('f5c955','d69627','dba33a','eeb73b','c68834')

def lime(study):
    with asset('Summer lime',HOLLOW,'Grown through a dry stone bank. The low bough reaches right over a lane.',BARK,.151):
        leader=[(0,-1.137,0,1.417),(.187,.076,.083,1.697),(.423,1.153,-.033,1.334),
                (.655,1.884,-.26,1.251),(.422,2.549,-.377,1.092),
                (.552,3.535,-.063,1.193),(1.353,4.627,.048,1.053),
                (2.681,5.86,.159,1.011),(3.511,6.894,-.284,.872),
                (3.397,8.088,-.403,.657),(3.748,9.613,-1.121,.475),
                (4.608,11.353,-.817,.357),(6.641,12.925,-.232,.105)]
        root(leader,15,2 if study else 3,.943,timber)
        arms=[
          # Wren's foot. Two limbs in a broad arch above the cart road.
          [(1.076,4.48,.139,.936),(2.724,5.206,.201,.91),(4.541,5.594,.327,.764),
           (5.616,5.723,.201,.692),(7.014,6.232,-.114,.563),(8.478,6.782,.133,.507),
           (9.803,6.875,.344,.402),(11.041,6.752,.308,.32),(12.195,7.043,.577,.223),
           (13.587,7.82,.991,.107),(14.472,7.735,.881,.049)],
          [(7.832,6.533,.017,.399),(8.594,7.37,-.464,.344),(9.113,8.419,.066,.247),
           (10.118,9.263,.568,.16),(10.534,10.07,1.576,.051)],
          [(4.462,5.566,.209,.509),(5.817,5.857,1.483,.442),(7.143,5.664,2.717,.315),
           (8.433,5.71,2.918,.247),(9.631,6.743,3.358,.123),(10.07,7.24,4.166,.051)],
          [(2.442,5.511,.117,.468),(3.816,7.401,1.248,.379),
           (5.421,7.98,2.304,.241),(6.347,9.012,2.139,.11)],
          [(3.488,6.736,-.365,.638),(4.615,7.712,-.707,.548),(5.563,8.337,-1.977,.45),
           (6.623,8.531,-3.419,.335),(7.24,9.573,-3.79,.188),(8.473,10.178,-3.965,.059)],
          [(5.548,5.732,.212,.352),(6.875,5.643,-.851,.324),(7.743,6.371,-1.661,.282),
           (9.196,6.581,-2.323,.201),(9.838,7.319,-3.61,.083)],
          [(3.664,9.099,-.833,.341),(4.725,10.272,-.687,.31),(6.311,10.814,-2.043,.184),
           (7.817,11.473,-1.531,.067)],
          [(.472,3.386,.014,.742),(-.832,5.082,.355,.628),(-1.183,6.788,-.381,.487),
           (-2.761,7.844,-.318,.411),(-4.187,8.132,.446,.338),(-5.663,9.13,-.06,.153),
           (-6.726,9.762,-.767,.089)],
          [(-1.071,6.294,-.103,.491),(-.327,7.583,.575,.412),(1.108,8.51,.954,.313),
           (.908,10.373,1.317,.225),(.125,11.773,2.037,.101)],
          [(1.394,4.55,-.288,.662),(.438,5.881,-2.04,.454),(-.277,6.884,-3.497,.333),
           (.147,7.362,-4.432,.263),(-.932,8.553,-5.362,.139)],
          [(3.127,7.23,-.264,.432),(2.717,8.187,-2.126,.336),(3.182,9.384,-3.576,.217),
           (3.745,10.283,-4.067,.135)],
          [(.691,3.693,.049,.671),(1.147,5.362,2.143,.494),(.457,6.34,3.897,.391),
           (.819,7.454,4.742,.267),(.183,7.772,6.293,.138),(-.544,8.844,6.143,.045)],
          [(1.106,5.352,2.153,.427),(2.091,6.31,3.56,.337),(3.627,6.823,3.788,.284),
           (4.744,7.245,4.207,.188),(5.347,8.811,4.93,.112)],
          [(.594,2.167,-.195,.296),(1.493,2.839,-.737,.252),(1.823,3.106,-1.254,.149)],
          [(9.403,6.92,.441,.288),(10.71,6.466,-.757,.22),(11.588,6.746,-1.273,.161),
           (12.437,7.776,-2.181,.097)]]
        for j,arm in enumerate(arms):
            root(arm,13 if not j else 9,2,.92,timber)
        buttress=[
          [(.58,2.42,.373,.734),(.79,1.792,.822,.682),(1.387,1.193,1.141,.51),(1.541,.376,1.446,.454),
           (2.613,.138,1.874,.34),(3.379,.049,1.786,.277),(3.59,-.583,1.644,.238),
           (3.68,-1.192,2.011,.168),(4.085,-1.608,2.196,.107),(4.613,-2.181,2.317,.034)],
          [(1.057,1.221,.296,.736),(1.557,.883,.171,.642),(2.439,.242,.487,.453),
           (2.916,.132,.224,.348),(3.547,.23,-.111,.288),(3.784,-.228,-.644,.263),
           (3.684,-.989,-.544,.215),(3.863,-1.355,-.309,.157),(4.525,-1.927,-.514,.071)],
          [(.267,1.852,1.069,.533),(.065,.911,1.467,.492),(-.451,.282,2.125,.392),
           (-.432,.05,2.857,.227),(.662,-.194,3.766,.132),(.892,-.48,4.329,.052)],
          [(.144,2.273,-.994,.591),(.974,1.284,-1.307,.614),(1.841,.459,-1.681,.557),
           (2.145,.165,-2.337,.349),(3.371,.17,-2.841,.218),(3.757,-.782,-2.71,.143),
           (4.37,-1.37,-3.27,.064)],
          [(-.463,1.336,.561,.64),(-1.331,.53,.178,.641),(-2.127,.074,.57,.45),
           (-3.937,-.17,.668,.184),(-4.429,-.519,1.176,.062)],
          [(-.441,1.223,-.848,.567),(-.863,.531,-1.542,.516),(-1.067,.083,-2.796,.331),
           (-1.71,-.336,-3.687,.162),(-2.447,-.49,-4.163,.075)]]
        for arm in buttress:
            root(arm,9,2,1.072,timber)
        if not study:
            cambium(leader,arms[0],buttress)
        crown=[
          (-4.948,9.488,.127,3.507,2.217,3.567),(-3.33,9.141,-2.519,3.42,1.978,3.47),
          (-1.421,11.123,.883,4.074,2.632,3.591),(-1.327,8.614,-4.843,3.78,1.786,2.761),
          (2.37,11.472,-3.35,3.568,2.036,3.731),(4.779,12.737,-.163,4.116,2.852,3.16),
          (1.947,11.428,2.43,3.922,2.867,3.711),(6.117,10.18,2.092,3.421,2.563,3.199),
          (7.785,11.336,-1.27,3.24,2.741,3.227),(8.447,9.991,-3.657,3.314,1.737,2.908),
          (9.852,9.658,1.088,3.831,2.114,3.027),(12.586,8.075,-2.001,2.809,1.687,2.46),
          (13.965,7.969,1.09,3.097,1.598,2.403),(9.698,7.439,-3.671,2.609,1.713,2.521),
          (9.76,7.182,3.786,2.753,1.83,2.443),(6.773,6.562,3.181,2.434,1.196,2.018),
          (4.92,8.401,4.626,2.627,1.628,2.781),(-.183,8.641,5.457,3.76,1.893,2.687),
          (-2.497,7.797,3.124,3.421,1.841,3.058),(2.21,7.06,-4.912,2.448,1.371,2.38),
          (7.731,6.944,-1.892,2.435,1.594,1.943),(4.063,6.733,1.731,1.924,.969,1.793)]
        for i,(x,y,z,w,h,d) in enumerate(crown):
            pal=light if y>8.2 else shade
            pad((x,y,z),w,h,d,pal,False,tilt=rand(-.247,.324))
            if not study:
                with variation('fruit '+str(i)),finish(LIME):
                    bracts(x,y,z,w,h,d,pal)
    with asset('Lime ivy',HOLLOW,'Clasp on the front and along the low root. Origin matches Summer lime.',LIME,.09):
        path=[(3.692,-1.343,.737),(3.797,-.806,.938),(3.686,-.19,1.231),
              (3.316,.171,1.619),(2.719,.319,1.68),(2.187,.394,1.606),
              (1.536,.645,1.738),(.946,1.084,1.44),(.586,1.507,1.336),
              (.299,1.962,.923),(.247,2.581,.761),(.164,3.074,.744),
              (.537,3.68,1.148),(1.401,4.463,1.19),(2.114,4.92,1.01),
              (2.982,5.273,1.117),(4.09,5.682,1.066)]
        cable('73642f',path,.051)
        for i,(x,y,z) in enumerate(path):
            if study:oval('54732b',x,y,z,.299,.274,.197,5)
            else:ivySpray(x,y,z,i)


def stones(study):
    with asset('Boundary wall',HOLLOW,'Fieldstone behind the long roots. Runs along Z, top 1.64.',STONE,.188):
        # The courses step down toward each end, where the loading changes.
        # Scars either side of the largest roots leave space for the wood.
        levels=[(-.613,.038,[-3.518,-2.047,-.533,.412,1.947,3.396]),
                (.001,.426,[-3.621,-2.917,-1.257,-.087,.833,2.194,3.521]),
                (.398,.837,[-3.488,-2.59,-1.787,-.254,1.257,2.881,3.469]),
                (.793,1.218,[-3.462,-2.871,-1.302,-.511,.627,1.938,2.397,3.267]),
                (1.192,1.573,[-3.181,-2.184,-1.478,-.122,.832,1.671,2.856,3.443])]
        for j,(low,high,course) in enumerate(levels):
            for i,(l,r) in enumerate(zip(course,course[1:])):
                u=(r+l)/2
                top=high+rand(-.03,.026)-.069*max(abs(u)-1.9,0)
                recess=.154 if j>1 and (abs(u+.547)<.481 or abs(u-1.837)<.38) else 0
                x=.04+rand(-.084,.097)-recess-.021*j
                with at(x,(low+top)*.5,u,yaw=rand(-.033,.048),pitch=rand(-.059,.063)):
                    if study:plank(pick(ashlar),0,0,0,.967,top-low,r-l-.006,.048)
                    else:block(top-low,r-l-.004,j)
        if not study:
            stonecaps()


def wicket(study):
    with asset('Lane stile',HOLLOW,'Two oak treads lead through the left side. Hinge on right.',WOOD,.159):
        for x,h,a in [(-1.512,1.365,.044),(-.303,1.343,-.024),(1.593,1.455,-.047)]:
            with at(x,0,0,roll=a):
                plank(pick(larch),0,h*.5-.214,0,.212,h+.428,.236,.028)
                if not study:post(h)
        for j in range(3):
            with at(.653,.315+j*.401,.037,roll=.037):
                plank(pick(larch),0,0,0,1.798,.175,.094,.024)
                if not study:checks(1.798,.175,.094)
        with at(.659,.735,-.056,roll=.505):
            plank('855635',0,0,0,1.859,.166,.094,.016)
            if not study:checks(1.859,.166,.094)
        for i in (-1,1):
            x=-.924+i*.363
            beam('875638',(x,-.372,.557),(x,.309,.557),.169)
            beam('614129',(x,-.266,-.612),(x,.302,-.612),.152)
            beam('6f4731',(x,.233,.553),(x,.558,.107),.129)
            beam('92613b',(x,.566,-.094),(x,.226,-.584),.12)
        plank('825432',-.924,.269,0,.877,.678,.161,.019)
        for j,(y,z) in enumerate([(.356,.529),(.677,.018),(.375,-.56)]):
            with at(-.922,y,z,yaw=.032*j):
                plank('ba8449' if j==1 else 'a37146',0,0,0,1.069,.124,.449,.023)
                if not study:tread()
        if not study:braces()

    with asset('Ditch rag',HOLLOW,'Fold the strip of red cloth over the top spar. Seat at (.634,1.133,0).',LIME,.066):
        with finish(surface='linen'):
            if study:plank('b1271c',0,-.339,.137,.317,.847,.069)
            else:rag()


def hedges(study):
    with asset('White ramble',HOLLOW,'A high climbing spray with long tails. Place against the face of a low wall.',LIME,.124):
        for i,(x,y,z,s) in enumerate([(-.519,.213,-.087,.281),(-.402,.741,-.115,.42),
           (-.79,1.018,-.003,.329),(-.037,.847,.048,.563),(.413,1.323,.056,.473),
           (.763,1.403,-.094,.308),(1.079,1.518,-.293,.256),(.502,.759,.057,.288),
           (.633,.428,.12,.19),(-1.083,.886,.024,.191),(-.247,1.158,-.223,.281)]):
            oval(pick(holly),x,y,z,s,s*.849,s*.769,7,.166)
            if not study:rose(x,y,z,s,i)
        if not study:canes()
    with asset('Flax border',HOLLOW,'A wandering drift. Run in broken strips along the grain.',LIME,.061):
        for x,y,z in [(0,.641,.04),(.459,.547,-.179),(-.511,.709,.207),(-.867,.473,-.128),(.846,.476,.016)]:
            if study:
                oval(pick(holly),x,y*.4,z,.324,y*.537,.317,6)
                oval(pick(blues),x,y*.852,z,.288,.137,.241,6)
            else:flax(x,y,z)


def ward(study):
    with asset('Rook ward',HOLLOW,'Two staves, cut thatch and a flour sack. A perch above the ears of wheat.',WOOD,.118):
        # Let the whole cross lean. The pin for the free ribbon sits near the right shoulder.
        rod('804d2b',(-.117,-.643,-.04),(.061,2.491,.061),.089,.066,8)
        rod('955f38',(-1.121,1.794,0),(1.149,2.281,.049),.062,.054,8)
        with finish(LIME):
            with at(.047,2.371,.034,roll=-.166):
                loft('c68832',[(0,-.269,0,.091,.092),(.024,-.199,.017,.154,.133),
                     (0,.021,0,.174,.167),(0,.169,0,.112,.106)],10,.104)
                lathe('f4be56',0,0,[(.06,.542),(.104,.579),(.172,.329),(.206,.229),
                      (.331,.174),(.431,.092),(.449,.046)],15)
                if not study:thatch()
        with finish(LIME,'linen'):
            if study:
                loft('d6ac68',[(-.066,1.107,0,.351,.193),(-.027,1.415,0,.267,.154),
                    (.017,2.048,.043,.384,.219),(.05,2.15,.048,.121,.113)],8,.074)
                rod('dcc392',(-.704,1.878,.02),(.121,2.047,.041),.181,.217,9)
            else:sack()
    with asset('Field ribbon',HOLLOW,'Knotted streamers pin on the right shoulder of a field cross.',LIME,.091):
        with finish(surface='linen'):
            if study:rod('a3241b',(.239,0,.002),(1.037,-.561,.213),.143,.107,7)
            else:streamer()


def build(study):
    lime(study)
    stones(study)
    wicket(study)
    hedges(study)
    ward(study)


def cambium(leader,bough,roots):
    # A short ridge to either side of the scar, then the darker checks in
    # the long elbow. Keep an uninterrupted sweep where it crosses the lane.
    with variation('Summer lime · fluting'):
        for i,(path,count,phase,dir) in enumerate([(leader[1:8],7,1.43,0),(bough[1:9],6,-.356,1),
                         (roots[0][1:8],3,.381,2),(roots[1][1:8],4,1.011,2)]):
            for j in range(count):
                a=phase-j*(tau/count)
                pts=[]
                widths=[]
                for l,(x,y,z,r) in enumerate(path):
                    t=a+.311*sin(l*.84+i*.346)+.062*sin(l*1.7)
                    dy=.97*sin(t)*r
                    dz=.98*cos(t)*r
                    if dir==0:dx,dy=dy,0
                    elif dir==1:dx=0
                    else:dx,dy,dz=.31*dy,dz,.85*dy
                    pts.append((x+dx,y+dy,z+dz))
                    widths.append(r*(.016 if l in (0,len(path)-1) else rand(.089,.145)))
                chain(pick(('593a2c','70442e','896041','523424','845032')),pts,widths,6)
        knot(1.687,2.638,-.161,.424,pi/2)
        knot(2.011,4.522,1.105,.439,.132)
        knot(-.806,1.621,.461,.361,-1.02)
        for stroke in [[(2.324,.332,-1.884),(2.432,.294,-2.158),(2.618,.342,-2.816),(3.673,-.088,-2.686)],
                       [(.721,2.151,1.116),(1.198,1.683,1.258),(1.367,1.376,1.626),(1.502,.58,1.852)],
                       [(1.116,2.321,.384),(1.409,2.441,.007),(1.731,2.934,-.368),(1.566,3.396,-.407)]]:
            chain('432620',stroke,[.023,.074,.056,.019],5)
        with finish(LIME):
            for x,y,z,k in [(1.114,1.587,1.369,.813),(1.722,.438,1.666,1.375),
                            (2.861,.493,.148,1.419),(-.918,.462,.719,.797),(-1.027,.387,-1.457,1.031)]:
                with at(x,y,z,scale=k):
                    for j in range(3):
                        oval(pick(MOSS),.179*j,-.052*j,.091*sin(j),.25,.126,.184,6,.22)


def limeleaf(tone):
    # Asymmetric cordate blade. The tips of the lobes curl towards the light.
    seam=[(-.008,-.038),(-.092,.028),(-.168,.017),(-.207,-.065),(-.178,-.15),
          (-.126,-.229),(-.065,-.251),(.046,-.386),(.074,-.298),(.166,-.191),(.185,-.103),
          (.156,-.023),(.083,.041),(.024,.014)]
    ring=[(x,y,.039-.033*cos(i*1.862)+abs(x)*.107) for i,(x,y) in enumerate(seam)]
    b.lookup.clear()
    for i,c in enumerate(ring):
        b.polygon(rgb(tone,1.123 if i>7 else .917),ring[i-1],c,(.007,-.131,.099))
        b.polygon(rgb(tone,.767),c,ring[i-1],(.008,-.128,-.017))


def bracts(x,y,z,w,h,d,pal):
    # Below eye level only the underside of a bough reads. Fold the skirt
    # around a lighter collar and let the lime flowers drop below its edge.
    low=y<9
    for i in range(8 if low else 5):
        a=i*tau/(8 if low else 5)+rand(-.264,.264)
        scale=min(w,2.31)*rand(.464,.761)
        px=x+w*.783*sin(a)
        pz=z+d*.789*cos(a)
        py=y-rand(.243,.663)*h
        with at(px,py,pz,yaw=a,scale=scale):
            oval(pick(pal),0,.017,0,.487,.281,.423,6,.211)
            for s in (-1,0,1):
                with at(s*.269,-.134,.221+.13*(s==0),yaw=s*.614,
                        pitch=-rand(.632,1.361),roll=rand(-.344,.321),scale=rand(.876,1.476)):
                    if low:
                        limeleaf(pick(pal if i%4 else light))
                    else:
                        blade(pick(pal),(0,0,0),(.016,-.518,.016),(.148,0,.002),(0,.015,.069))
            if low and i in (0,2,5) and x>0:
                rod('8d8636',(0,.017,.24),(.088,-.346,.281),.017,.009,5)
                blade('dad35d',(.054,-.218,.28),(-.132,-.426,.33),(.096,-.064,0),(0,.007,.036))
                for j in (-1,0,1):
                    end=(.094+j*.066,-.457+.052*abs(j),.296+.034*j)
                    rod('dcc151',(.088,-.343,.281),end,.011,.009,5)
                    oval('ffdf80',*end,.043,.052,.045,5,.097)


def ivySpray(x,y,z,i):
    a=1.374 if i<3 else .178
    with at(x,y,z,yaw=a):
        oval(pick(holly),.026,0,-.013,.216,.224,.141,6,.147)
        for s in (-1,0,1):
            with at(.138*s,.088-.082*abs(s),.114,yaw=s*.413,pitch=-.217,
                    roll=s*.758+rand(-.291,.314),scale=rand(1.043,1.58)):
                leaf(pick(holly))
        if i not in (4,8,12,16):return
        for sign in (-1,1):
            sprig=[(0,0,0),(.289*sign,.126,.078),(.463*sign,.126,.039),
                    (.693*sign,-.064,-.127),(.867*sign,-.332,-.171)]
            cable('64562f',sprig,.021)
            for j,p in enumerate(sprig[1:]):
                with at(*p,yaw=.155*sign,roll=sign*(-1)**j*.782,scale=1.322-j*.161):leaf(pick(holly))


def block(h,length,j):
    # Four eight-sided rings leave one bevel heavier where an old stone has spalled.
    s=.5*length
    w=rand(.447,.533)
    c=pick(ashlar)
    corners=[(.014+rand(0,.084),rand(.047,.139)) for _ in range(4)]
    rings=[(-h*.508,.047),(-h*.376,0),(h*.339,.003),(h*.511,.056)]
    b.lookup.clear()
    for i,(y,edge) in enumerate(rings):
        row=[]
        for l,(a,d) in enumerate([(-1,-1),(-1,1),(1,1),(1,-1)]):
            dx,dz=corners[l]
            x=a*(w-edge)
            z=d*(s-edge)
            py=y+rand(-.02,.022)
            curve=[(x-a*dx,py,z),(x,py+.011,z-d*dz)]
            row.extend(curve[::-1] if l%2 else curve)
        if i:b.join(rgb(c,[1,.783,1,1.161][i]),prev,row,.062,False)
        else:b.polygon(rgb(c,.793),*row[::-1])
        prev=row
    b.polygon(rgb(c,1.13),*prev)
    if j in (2,3,4) and rand(0,1)<.45:
        with finish(LIME):
            for _ in range(3):
                oval(pick(MOSS),w-.029,h*.326,rand(-s*.65,s*.736),.069,.043,.144,6,.138)


def stonecaps():
    for z,k in [(-2.01,.621),(-1.322,1.141),(.849,1.344),(2.05,.814),(2.992,1.013)]:
        with at(.326,1.552,z,yaw=pi/2,scale=k),finish(LIME):
            for j in range(5):
                oval(pick(MOSS),rand(-.376,.337),.014+rand(-.041,.019),
                     rand(-.216,.061),.244,.086,.173,6,.21)
            for s in (-1,1):
                frond=[(0,-.013,-.181),(.077*s,.064,.021),(.121*s,-.013,.216),
                       (.189*s,-.272,.229),(.159*s,-.507,.26)]
                cable('5c6e2b',frond,.013)
                for j,p in enumerate(frond[1:]):
                    with at(*p,scale=1.066-.103*j,roll=.718*(-1)**j):leaf(pick(holly))


def checks(w,h,d):
    for sign in (-1,1):
        for j in range(2):
            x=sign*(w*.5-.029)
            y=rand(-h*.288,h*.288)
            z=(d*.5-.001)*(-1)**j
            chain(pick(('583529','60402b','ab7343')),[(x,y,z),(x-sign*.109,y+.008,z),
                  (x-sign*rand(.199,.498),y-.013,z)],[.016,.009,.002],4)


def post(h):
    plank('b77e4b',0,h-.006,0,.187,.016,.202,.019)
    for j in range(4):
        with at(y=h-.03,yaw=pi*j/2,z=0):
            x=rand(-.049,.057)
            chain('503122',[(x,.031,.003),(x+.018,.025,.112),
                  (x,-.071,.121),(x+.019,-.23,.107)],[.009,.013,.012,.003],5)
    for t in range(2):lathe(('97643d','785234')[t],-.017,.018,
        [(h+.002+.004*t,.071-.037*t),(h+.006+.004*t,.068-.037*t)],7)


def tread():
    for s in (-1,1):
        for dz in (-.122,.132):
            with finish(surface='iron'):
                lathe('433637',s*.373,dz,[(.054,.027),(.072,.029),(.076,.021)],7)
        rod('654029',(s*.512,.061,.092),(s*.249,.064,.051),.015,.002,5)
    with at(.153,.061,.009,yaw=.537):
        for c,r in [('865635',.103),('b57a46',.074),('72452b',.048)]:
            h=.013-r*.111
            loft(c,[(0,-.016,0,r,.412*r),(0,h,0,r*.986,.411*r)],8,.043)


def braces():
    for x,y in [(-.268,1.088),(-.28,.302),(1.602,.36),(1.644,1.149)]:
        a=1 if x<0 else -1
        with at(x,y,.144):
            with finish(surface='iron'):
                plank(IRON,.178*a,0,-.028,.432,.067,.041,.013)
                for s in [.017,.297]:pin(s*a,0,-.003,.022,'514546')
    cable('413536',[(-.336,1.356,0),(-.246,1.353,.04),(-.219,1.281,.118),
          (-.052,1.163,.126),(.056,1.163,.076),(.071,1.159,-.005)],.026,7)
    with at(1.651,1.234,.014):
        for j in range(4):
            with at(y=j*.033,roll=.045*(-1)**j):
                hoop('b18451',0,0,0,.149,.032,.031,9)


def rag():
    folds=[(-.119,-.432),(-.123,-.217),(-.115,.039),(-.078,.102),(-.017,.122),
           (.103,.111),(.136,.068),(.158,-.123),(.177,-.264),(.167,-.418),(.208,-.614),(.254,-.872)]
    tears=[0,.077,.016,.25,.286,.077,.194,.113,.044,.348,.124,.086,.067,.06,.148]
    skin=[]
    underside=[]
    for j,(z,y) in enumerate(folds):
        row=[]
        for i,k in enumerate(tears):
            a=i/(len(tears)-1)
            crease=sin(17.129*a+j*.345)+.426*cos(29*a)
            row.append(((a-.5)*(.363+.113*y)+.144*min(y,0),
                     y+.009*crease+(k if j==11 else 0),z+crease*(.018-.016*y)))
        delta=V((0,folds[min(j+1,11)][0]-folds[max(j-1,0)][0],
                    folds[max(j-1,0)][1]-folds[min(j+1,11)][1])).normalized()
        skin.append(row)
        underside.append([V(v)-.018*delta for v in row])
    quilt(lambda i,j:red[int(2.42+1.663*sin(.991*j-.193*i))],underside,skin)
    for i in [3,6,9,13]:
        a=V(skin[-1][i])
        chain('842015',[a,a+V((.016,-.051,.004)),a+V((.031,-.099,.028))],[.008,.005,.002],4)


def rose(x,y,z,s,i):
    for j in range(7):
        a=tau*j/7
        with at(x+s*.747*cos(a),y+s*.717*sin(a),z+s*rand(.193,.569),
                roll=a+1.348,pitch=-.582,scale=s*rand(1.746,2.351)):
            limeleaf(pick(holly if i%3 else MOSS))
    n=2 if s>.376 else (0 if i in (0,7,9) else 1)
    for j in range(n):
        k=rand(.139,.19)
        u=(-.098 if n==2 and j==0 else .094)
        v=.143 if j==0 else -.043
        with at(x+u,y+v,z+.834*s,yaw=.65*(j-.5),pitch=-rand(.096,.617),roll=2*i,scale=k):
            flower(pick(petals))
            for t in range(6):
                a=t*tau/6
                rod(pick(gold),(.198*cos(a),.198*sin(a),0),(.268*cos(a),.268*sin(a),.33),.063,.041,4)


def canes():
    for s,path in enumerate([
        [(-.612,-.357,-.059),(-.49,.121,.07),(-.369,.659,-.076),(-.164,.803,.05),(.304,1.21,.163),
         (.802,1.316,-.052),(1.205,1.536,-.198)],
        [(-.482,-.362,.002),(-.448,.292,.038),(-.09,.362,.021),(.312,.574,.192),
         (.481,.673,.136),(.631,.386,.216),(.635,.186,.234)],
        [(-.446,.534,-.013),(-.528,.883,.072),(-.735,.967,.178),(-1.037,.812,.109),(-1.411,.741,.073)]]):
        chain('51462c',path,[.041-.024*i/len(path) for i in range(len(path))],6)
        for j,(x,y,z) in enumerate(path[1:]):
            if j%2==s%2:
                with at(x,y,z,roll=-1.108+.424*j,pitch=-.231,scale=rand(.63,.918)):limeleaf(pick(holly))


def flax(x,y,z):
    # A thin, blue band reads better than a speckled scatter on the skyline.
    for i in range(7):
        a=i*2.396
        k=y*rand(.742,1.159)
        with at(x,z=z,yaw=a):
            end=(0,k,rand(.019,.367))
            blade('8a9e3b',(0,-.116,0),end,(.026,.004,0),(0,.037,-.023))
            for sign in (-1,1):
                blade(pick(('56822e','74a338','7e9727','649434')),(0,-.119,0),
                     (.244*sign,k*rand(.486,.836),.208),(.063,-.043*sign,.011),(.009,.051,-.002))
            if i>3:continue
            with at(*end,pitch=rand(-1.528,-.483),roll=i*1.012,scale=rand(.073,.124)):
                flower(pick(blues))


def thatch():
    for j in range(32):
        with at(yaw=tau*j/32):
            h=rand(.008,.127)
            blade(pick(gold),(0,.196,.173),(0,.076-h,.591+rand(-.032,.049)),
                  (.082,0,.005),(0,.024,.002))
            if j%2==0:
                rod('cd943b',(0,.179,.251),(.046,.054-h,.636),.019,.009,5)
    for j in range(3):hoop('85522e',0,.219+j*.018,0,.223-.008*j,.032,.016,17)
    for j in range(14):
        with at(yaw=tau*j/14):
            blade(pick(('d89b3a','dba244','efb847','dda938')),(0,.032,.039),
                  (.037,-rand(.16,.308),.181),(.072,.009,0),(0,.003,.049))


def sack():
    # A flour sack has been ripped along the seam so it hangs from the staff.
    # Work all the gathers in one closed piece, including the empty sleeve.
    # At the shoulder the hem doubles back over the crossbar.
    rings=[(-.086,1.121,.064,.336,.16),(-.064,1.294,.047,.325,.207),
           (-.039,1.582,.04,.281,.178),(.036,1.896,.035,.329,.202),
           (.022,2.052,.049,.364,.194),(.024,2.149,.045,.112,.129)]
    b.lookup.clear()
    n=24
    colors=('ddbb88','eccb95','dbc387','eecd98','f5daa3','efe2ad','d9b786')
    for j,(x,y,z,w,d) in enumerate(rings):
        row=[]
        for i in range(n):
            t=tau*i/n
            length=rand(-.092,.147) if j==0 else .038*sin(3*t+j*.53)
            h=sin(8*t+.34*j)+.42*cos(6*t+.7*j)
            row.append((x+(w+.041*h)*cos(t),y+.206*w*cos(t)+length,z-(d+.049*h)*sin(t)))
        if j:
            for i in range(n):
                b.polygon(colors[(i+2)%7],last[i-1],last[i],row[i],row[i-1])
        else:
            b.polygon('725136',*reversed(row))
            bottom=row
        last=row
    b.polygon('c99f65',*last)
    for j in range(11):
        a=V(bottom[2*j])
        b0=V(bottom[2*j+1])
        blade(pick(colors),a.lerp(b0,.511)+V((0,.059,0)),
              b0+V((-.051,-rand(.063,.231),.039)),(b0-a)*.85,(0,.009,.031))
    with at(-.398,1.983,.016,roll=.213):
        rod('e3c697',(-.384,0,0),(.181,0,0),.16,.192,12)
        for j in range(15):
            with at(-.37,0,0,pitch=tau*j/15):
                blade(pick(colors),(.146,.104,0),(-rand(.048,.144),.146,.035),
                     (.021,.007,.052),(0,.034,.022))
        for t in range(4):
            with at(-.496+t*.019,roll=pi/2):
                hoop('ba8a4c',0,0,0,.079,.014,.026,10)
    for j in range(4):
        with at(.041,2.136+j*.026,.055,roll=.074*(-1)**j):
            hoop('85552c',0,0,0,.151-j*.009,.019,.027,12)
    for j in range(5):
        with at(.737+j*.023,2.188+j*.005,.037,roll=pi/2+.214):
            hoop('b18148',0,0,0,.069,.021,.024,10)
    for i in range(17):
        s=(-1)**i
        n=rand(.81,1.054)
        rod(pick(gold),(.914*s,2.001+.196*s,.048),(s*(1.231+n*.063),
            2.013+rand(.172,.32)*s,rand(-.034,.119)),.023,.008,5)


def streamer():
    with at(.174,-.013,.028,roll=.233):
        for j in range(4):
            with at(.032*j,roll=pi/2):
                hoop(pick(red),0,0,0,.122,.054,.059,11)
        oval('8e2115',.046,-.074,.133,.137,.108,.107,8,.183)
    for k,path in enumerate([[(.231,.043,.1),(.314,-.062,.193),(.468,-.174,.196),
            (.679,-.213,.236),(.838,-.341,.224),(1.016,-.567,.278),(1.224,-.592,.335)],
          [(.198,.057,.007),(.257,-.106,.094),(.364,-.217,.127),(.431,-.352,.166),
            (.541,-.554,.11),(.759,-.678,.084),(.783,-.831,.097)]]):
        rows=[]
        for i,(x,y,z) in enumerate(path):
            row=[]
            for j in range(9):
                t=j/8
                n=sin(t*12-.361*i)
                tip=.117*abs(n) if i==6 else 0
                row.append((x+(t-.5)*.136-tip,y+(t-.5)*.202+tip,z+.036*n))
            rows.append(row)
        quilt(lambda i,j:red[(j+3*k)%5],rows,[[(x,y,z-.015) for x,y,z in row] for row in rows])
