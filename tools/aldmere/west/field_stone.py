"""Layered field stone. The metal-bearing surface has its own removable mesh."""
from craft import (DEEP, HOLLOW, LIME, SHARED, STONE, V, asset, at, b, chain,
                   cos, finish, loft, oval, pick, polygon, rand, rgb, rod, sin, tau, variation)
from wild import blade

OCHRE = ('ad835a','a87d54','ba956a','b49672','a78b6e','bd9364','a57950')
SHALE = ('555362','63606d','666577','716b70','68616a','74717f','817b82')
GNEISS = ('605b58','72746b','595c58','716e60','84816e','817969','686760')
MOSS = ('628336','788d38','7e9632','798f2c','93ad44','93a73e')


def seam(w,d,h,palette,dip=.12,skew=0,detail=True,vein=False,turf=False):
    """Split faces and an inclined bedding plane. All strata share the same break."""
    outline=[(-1,-.28),(-.83,.56),(-.38,.93),(.27,.97),(.81,.69),
             (1,.07),(.81,-.74),(.22,-.93),(-.66,-.81)]
    n=len(outline)
    offsets=[rand(-.073,.08)*h for _ in outline]
    colours=[pick(palette) for _ in outline]
    b.lookup.clear()
    rows=[(-.38,.79,.63),(.092,1,.76),(.53,.98,.89)]
    if detail:
        rows.extend([(.594,.972,.77),(.628,.94,1.04),(.682,.93,.91)])
    rows.extend([(.866,.906,1),(.962,.78,1.125),(1,.49,1.1)])
    for i,(y,r,light) in enumerate(rows):
        ring=[]
        for j,(u,v) in enumerate(outline):
            x=w*(u*r+skew*y)
            z=d*(v*r+.076*y)
            displacement=rand(-.028,.028) if y<.58 else .013*sin(i+j)
            ring.append((x+w*displacement, y*h+dip*x+offsets[j]+.09*z+displacement*h,z))
        if i:
            for j in range(n):
                c=colours[j] if y<.91 else colours[(j+1)%n]
                if vein and y==.628 and j not in (0,5):
                    c='d2c2a8'
                a,q,t,f=last[j-1],last[j],ring[j],ring[j-1]
                polygon(rgb(c,light),a,q,t)
                polygon(rgb(c,light*.948),a,t,f)
        else:
            polygon(rgb(palette[0],.46),*reversed(ring))
        last=ring
    centre=V((w*skew,1.013*h+w*dip*skew,.076*d))
    for j in range(n):
        polygon(rgb(palette[3],rand(1.09,1.23)),last[j-1],last[j],centre)
    if turf:
        with variation('stone moss '+str(w)),finish(LIME):
            # The mat follows the top ring. A few fingers of moss hang down
            # over the chipped rim on the shaded side.
            b.lookup.clear()
            foot=[V(a).lerp(centre,-.17)-V((0,h*.21,0)) for a in last]
            mid=[V(a).lerp(centre,rand(-.708,-.297))+V((0,.026*h,0)) for a in last]
            crown=[V(a).lerp(centre,.14)+V((0,h*.089,0)) for a in last]
            polygon('425727',*reversed(foot))
            b.join('5d762b',foot,mid,.13,False)
            b.join('7f982e',mid,crown,.12,False)
            for j in range(n):
                polygon(pick(MOSS),crown[j-1],crown[j],centre+V((0,h*.154,0)))
            if detail:
                for j in (0,1,2,3,7):
                    v=mid[j]
                    end=V((w*(outline[j][0]*.968+skew*.52),h*.539+v.x*dip,
                           d*(outline[j][1]*1.005+.043)))
                    elbow=v.lerp(end,.39)+V((w*outline[j][0]*.107,.018,d*outline[j][1]*.134))
                    width=min(.114,h*.109)
                    chain(pick(MOSS),[crown[j],v,elbow,end],[width*.24,width,width*.79,width*.06],6)
                    for t in range(6):
                        start=v.lerp(elbow,t/5) if t<4 else elbow.lerp(end,(t-3)/3)
                        side=V((-outline[j][1],0,outline[j][0]))
                        tip=start+side*width*rand(.84,1.71)*(-1)**t+V((0,-width*1.53,0))
                        blade(pick(MOSS),start,tip,side*width*.82,(outline[j][0]*width*.42,0,outline[j][1]*width*.42))


def chip(x,y,z,scale,palette):
    with at(x,y,z,yaw=rand(-1.3,1.3),roll=rand(-.22,.19),scale=scale):
        loft(pick(palette),[(0,-.39,0,.82,.59),(0,.22,0,1,.76),(.21,.57,.07,.63,.461),
             (.32,.72,.07,.36,.33)],6,.12,.43,.112)


def ledge(detail):
    with at(-.33,0,-.14,yaw=-.14):
        seam(1.76,1.141,1.42,OCHRE,.17,.13,detail,turf=True)
    with at(1.25,0,.08,yaw=.44):
        seam(.93,.862,1.76,OCHRE,.27,.15,detail)
    with at(-1.19,-.046,.76,yaw=-.49):
        seam(1.08,.67,.67,OCHRE,.13,-.06,detail)
    if detail:
        chip(.38,0,1.09,.523,OCHRE)
        chip(.89,.01,1.14,.28,OCHRE)
        chip(-1.56,0,1.26,.36,OCHRE)


def slate(detail):
    for x,z,w,d,h,dip,turn in [(-.86,-.47,.84,.59,1.92,.31,.343),(.32,-.6,.851,.626,2.51,.263,-.231),
           (1.17,-.23,.638,.628,1.844,.34,-.53),(-.22,.14,1.27,.824,1.34,.213,.019),
           (-1.11,.41,.83,.66,.649,.18,.27)]:
        with at(x,0,z,yaw=turn):
            seam(w,d,h,SHALE,dip,.287,detail,True)
    if detail:
        chip(1.203,0,.56,.58,SHALE)
        chip(.99,0,.79,.339,SHALE)
        chip(-.704,.031,1.04,.28,SHALE)


def deposit(detail):
    # Cast into the actual slate. The deposit follows each fracture and
    # sits partly inside the rock even where two individual slabs meet.
    from craft import assets
    from mathutils.bvhtree import BVHTree
    m=assets['Field · Split slate'].data
    wall=BVHTree.FromPolygons([v.co for v in m.vertices],[list(f.vertices) for f in m.polygons])

    def surface(x,y):
        hit=wall.ray_cast((x,-4,y),(0,1,0),6)[0]
        if hit is None:
            raise ValueError(f'No host rock at {x},{y}')
        return -hit.y

    def ribbon(line,thickness):
        b.lookup.clear()
        for i,(x,y,r) in enumerate(line):
            # Two seams of warm copper separated by a dark oxide edge.
            row=[]
            for lift,bump in [(-1,-.027),(-.83,.019),(-.61,.045),(-.36,.083),
                              (.09,.106),(.42,.091),(.67,.113),(.82,.049),(1,-.026)]:
                h=y+lift*r
                row.append((x,h,surface(x,h)+bump*thickness*rand(.88,1.12)))
            row.extend([(x,y+.77*r,surface(x,y+.77*r)-.197),
                        (x,y-.78*r,surface(x,y-.78*r)-.197)])
            if i:
                for j,col in enumerate(('414141','2b5b54','43836d','9b4925','c56830','ef9351',
                                        'b45b2a','f6b765','439281','26493e','3a3b3c')):
                    with finish(surface='copper' if 3<=j<=7 else None):
                        polygon(rgb(col,rand(.82,1.13)),last[j-1],last[j],row[j])
                        polygon(rgb(col,rand(.91,1.09)),last[j-1],row[j],row[j-1])
            else:
                polygon('4a4534',*reversed(row))
            last=row
        polygon('4a4534',*last)

    ribbon([(-1.07,.29,.022),(-.85,.414,.056),(-.757,.482,.149),(-.57,.486,.143),
            (-.41,.551,.11),(-.242,.587,.207),(-.122,.681,.172),(.03,.694,.184),(.16,.71,.113),
            (.323,.872,.158),(.47,.878,.193),(.62,.943,.086),(.738,1.056,.138),(.85,1.113,.036),
            (1.006,1.233,.024)],1)
    ribbon([(-.606,.526,.025),(-.463,.745,.075),(-.41,.845,.064),(-.31,.898,.021),
            (-.128,1.057,.011)],.51)
    ribbon([(.256,.804,.025),(.431,.593,.076),(.489,.429,.113),(.61,.371,.038),(.821,.28,.013)],.62)
    if detail:
        for i in range(32):
            x=rand(-.858,.81)
            y=.696+.371*x+rand(-.191,.191)
            z=surface(x,y)
            r=rand(.029,.121)
            with at(x,y,z,roll=rand(-.35,.8),pitch=rand(.68,1.52),scale=r):
                with finish(surface='copper'):
                    loft(pick(['e18f43','a24e25','bd6425','feb552']),
                         [(0,-.8,0,.853,.662),(0,.64,0,1.14,.91),(.128,.91,0,.79,.611)],5,.195,i,.17)


def tor(detail):
    with at(-.533,0,-.18,yaw=.24):
        seam(1.023,.967,3.54,GNEISS,-.122,-.241,detail,turf=True)
    with at(.784,0,.046,yaw=-.21):
        seam(.681,.74,2.591,GNEISS,.214,.143,detail,True,True)
    with at(-.91,0,.721,yaw=-.61):
        seam(.74,.579,1.621,GNEISS,.21,-.217,detail,turf=True)
    if detail:
        chip(-.45,0,1.08,.57,GNEISS)
        chip(.45,.018,.81,.39,GNEISS)
        with finish(LIME):
            for i in range(3):
                x=-1.24+i*.286
                c=pick(MOSS)
                def point(t):
                    return V((x-.193*cos(t*5),3.22-1.42*t-i*.226,.63+.19*sin(t*3+i)))
                chain(c,[point(j/8) for j in range(9)],[.034-j*.002 for j in range(9)],5)
                for k in range(8):
                    p=point(k*.125)
                    blade(pick(MOSS),p,p+V((.207*(-1)**k,-.324,.11)),(.112,.072,0),(0,0,.08))


def shelf(detail):
    seam(1.201,.84,.687,GNEISS,.063,-.17,detail,False,True)
    chip(.903,0,.226,.416,GNEISS)
    chip(.562,-.03,.638,.29,GNEISS)


def shelter(detail):
    # An undercut ledge with a deep, open centre. The cap weighs down on
    # broad shoulders, leaving headroom at the front for the traveller.
    with at(-1.831,-.21,.06,yaw=.09):
        seam(1.13,1.42,3.586,GNEISS,.079,.13,detail,True)
    with at(1.973,-.223,.028,yaw=-.28):
        seam(.958,1.36,3.281,GNEISS,-.14,-.28,detail,False,True)
    with at(.08,-.167,-1.233,yaw=.031):
        seam(2.41,.816,3.29,GNEISS,-.107,-.01,detail,True)
    with at(-.176,2.964,.318,yaw=-.024):
        seam(3.043,1.762,1.133,GNEISS,-.081,-.107,detail,False,True)
    with at(-2.39,-.06,.954,yaw=-.523):
        seam(.723,.91,1.454,GNEISS,.24,-.064,detail,False,True)
    chip(1.928,.021,1.22,.782,GNEISS)
    if detail:
        with finish(LIME):
            for j in range(7):
                x=-1.85+rand(-.414,.86) if j<4 else 1.603+rand(-.317,.669)
                z=1.896-.155*abs(x)
                h=rand(.79,1.68)
                def point(t):
                    return V((x-.17*sin(5*t),3.929-h*t,z+.235*sin(t*4.51)+.12))
                chain('5c6829',[point(k/9) for k in range(10)],[.032-.002*k for k in range(10)],5)
                for k in range(11):
                    p=point((k+.24)/11)
                    sign=(-1)**k
                    blade(pick(MOSS),p,p+V((.237*sign,-.389,.168)),(.137,.069*sign,.02),(.02,0,.09))


def river_stones(detail):
    """Three water-worn stones with a milky vein and a darker tide line."""
    def rounded(w,h,d,slope,vein):
        b.lookup.clear()
        n=13
        profile=[(-.54,.675,.54),(-.093,.912,.57),(.153,1,.62),(.226,1,.92),
                 (.412,.981,1.02),(.524,.942,1),(.561,.93,1.074),(.786,.73,1.1),
                 (.963,.371,1.14)]
        rim=[rand(.905,1.073) for j in range(n)]
        tones=['5c6564','808679','656f72','96927e','757e7e','666966']
        for i,(y,r,value) in enumerate(profile):
            ring=[]
            for j in range(n):
                a=tau*j/n
                x=r*w*cos(a)*rim[j]
                z=r*d*sin(a)*rim[j]
                dy=(.014*sin(a*3+.07*i) if i<4 else slope*x+.048*sin(a*4+.131*i))
                ring.append((x+.145*y,h*(y+dy),z+.155*y))
            if i:
                for j in range(n):
                    col=tones[j%len(tones)]
                    if i==6 and vein and j not in (2,4):col='d6cfb2'
                    polygon(rgb(col,value),last[j-1],last[j],ring[j])
                    polygon(rgb(col,value*1.061),last[j-1],ring[j],ring[j-1])
            else:polygon('484743',*reversed(ring))
            last=ring
        for j in range(n):
            polygon(rgb('898b7d',rand(.971,1.12)),last[j-1],last[j],(.145,1.052*h,.155))
    with at(-.291,0,-.116,yaw=-.312):rounded(1.184,1.186,.891,.097,True)
    with at(.786,0,.36,yaw=-.72):rounded(.633,.614,.517,-.14,False)
    with at(-.816,0,.666,yaw=.82):rounded(.468,.42,.487,.13,False)
    if detail:
        for i,(x,z) in enumerate([(-1.32,.56),(-1.23,.83),(-.159,.933),(.164,.727),(1.376,.153)]):
            with at(x,0,z,yaw=i*2.39):
                loft('6b6864',[(0,-.093,0,.095,.105),(0,.047,0,.186,.134),
                     (.031,.137,.03,.107,.099),(.036,.16,0,.057,.034)],7,.076)


def build(detail):
    for name,zone,note,make in [
        ('Sun shelf',HOLLOW,'Low sandstone. The step faces the path.',ledge),
        ('Split slate',SHARED,'Layered rock. Match the Copper vein pivot to add a working seam.',slate),
        ('Copper vein',SHARED,'Socket shared with Split slate. Remove the vein to leave bare rock.',deposit),
        ('Lichen tor',DEEP,'Tall split marker. The mantle of moss hangs down the front.',tor),
        ('Rock shelter',SHARED,'Coffer recess. Front opens along +Z in the game. Keep the centre clear.',shelter),
        ('River stones',SHARED,'Rounded and banded. At the high water line, with small stones at the front.',river_stones),
        ('Moss slab',SHARED,'Low slab for the toes of larger stone formations.',shelf)
    ]:
        with asset('Field · '+name,zone,note,STONE,.136):
            make(detail)
