"""Solid, faceted foliage and swept heartwood. The root and arch openings are real."""
from craft import (BARK, DEEP, HOLLOW, LIME, MOSS, SHARED, SILK, STONE, V, asset, at, b, chain,
    cos, finish, flagstone, loft, oval, pi, pick, pin, polygon, rand, rgb, rod, sin, strip,
    studies, tau)

BARKS=('5d3c2b','765039','805035','5e4433','6d4029','694631','553b2e')
LEAF=('587522','7b9b29','8db833','a9c134','afbf42','6d9731')
DUSK=('163e2e','224a33','306343','285739','375b37','367155')
SILVERLEAF=('518745','7bab4e','9cbc48','96ba59','abc95b','7baf5a')


def root(knots,n=13,steps=3,rough=1,colors=BARKS):
    pts=list(studies.path(knots,steps))
    side=None
    base=[rand(.9,1.13) for _ in range(n)]
    tints=[rgb(pick(colors),.8+(r-.9)*1.24) for r in base]
    last=None
    b.lookup.clear()
    for i,node in enumerate(pts):
        tangent=(pts[min(i+1,len(pts)-1)].xyz-pts[max(i-1,0)].xyz).normalized()
        if side is None:
            side=tangent.orthogonal().normalized()
        normal=tangent.cross(side).normalized()
        side=normal.cross(tangent).normalized()
        run=i/(len(pts)-1)
        ring=[]
        for j in range(n):
            angle=tau*j/n+rough*(.23*sin(run*4.29)+.055*sin(run*11.3+j*2))
            r=node.w*(1+(base[j]-1)*rough+.057*rough*cos(i*.823+j*2.7))
            ring.append(node.xyz+(side*cos(angle)+normal*sin(angle))*r)
        if last:
            for j in range(n):
                shade=rgb(tints[j],rand(.93,1.066))
                polygon(shade,last[j-1],last[j],ring[j])
                polygon(rgb(shade,rand(.904,1.087)),last[j-1],ring[j],ring[j-1])
        else:
            polygon(tints[0],*reversed(ring))
        last=ring
    polygon(tints[-1],*last)


def blade(c,a,end,side,bend=(0,.021,0)):
    # Diamond section with a raised midrib and two tinted faces.
    a,d=V(a),V(end)
    w=V(side)
    pt=a.lerp(d,.406)
    mid=pt+V(bend)
    other=pt-V(bend)*.24
    b.lookup.clear()
    for j in (-1,1):
        ax,dx=(a,d) if j==1 else (d,a)
        p=pt+w*j
        polygon(rgb(c,1+.091*j),ax,p,mid)
        polygon(rgb(c,.936+.096*j),mid,p,dx)
        polygon(rgb(c,.846),ax,other,p)
        polygon(rgb(c,.85),other,dx,p)
    # The two diamond fans meet at the base and at the tip, with opposite windings.


def leaf_spray(x,y,z,scale,palette,count=6):
    for i in range(count):
        a=i*2.39
        base=V((x,y,z))
        direction=V((cos(a),rand(-.73,.46),sin(a)))
        side=V((-sin(a),0,cos(a)))
        blade(pick(palette),base,base+direction*scale*rand(.74,1.27),
              side*scale*.284,(0,.158*scale,0))


def crown(x,y,z,r,palette,abundant=False):
    # Overlapping, planar leaf masses. Bright leaf sprays break up the perimeter.
    for i in range(6 if abundant else 4):
        angle=i*2.37
        px,pz=x+.56*r*cos(angle),z+.53*r*sin(angle)
        py=y+r*rand(-.14,.36)
        w=r*rand(.51,.884)
        c=pick(palette)
        loft(c,[(px,py-w*.611,pz,w*.461,w*.455),
            (px,py-w*.22,pz,w*.96,w*.85),(px+w*.135,py+w*.399,pz,w,w*.87),
            (px,py+w*.736,pz,w*.546,w*.532),(px,py+w*.81,pz,w*.216,w*.225)],7,.131,angle,.132)
        for k in range(6 if abundant else 3):
            a=angle+k*2.34
            leaf_spray(px+cos(a)*w*.774,py+rand(-.321,.283)*w,pz+sin(a)*w*.801,
                       w*rand(.291,.441),palette,4)


def bracket(size):
    # One continuous contour across the rolled lip and fan of gills. Keep the
    # same vertex count on the radial bands so no midpoints form T junctions.
    n=24
    ripple=[rand(.923,1.076) for j in range(n)]
    colors=('ab5930','f2af66','e88b42','8b3c23','c6572b','e78d43','a63d22')
    with at(scale=size):
        b.lookup.clear()
        for i,(r,h) in enumerate([(.164,-.201),(.535,-.133),(.932,-.044),
                                   (1,.038),(.959,.091),(.792,.153),(.644,.184),(.181,.267)]):
            row=[]
            for j in range(n):
                a=-j*tau/n
                v=r*ripple[j]
                y=h+.04*r*sin(a*3)-(.046 if i in (1,2) and j%2 else 0)
                row.append((v*cos(a),y,v*sin(a)*.821+.214))
            if not i:
                polygon('a76938',*reversed(row))
            else:
                for j in range(n):
                    c=colors[i-1]
                    polygon(rgb(c,(.67 if i<3 and j%2 else 1)*rand(.91,1.11)),
                            last[j-1],last[j],row[j],row[j-1])
            last=row
        polygon('8a3922',*last)


def arch_oak():
    # The split starts 3.6 m above the track. Both sides feed major buttresses.
    root([(-.18,3.54,0,1.018),(-.367,4.632,.061,1.83),(-.739,6.359,-.22,1.64),
          (.134,8.5,.436,1.368),(-.142,10.36,.018,.927),(-1.98,12.67,-.427,.601),
          (-2.687,14.611,-.394,.138)],22,4)
    for s in (-1,1):
        root([(s*2.103,-.646,.035,1.366),(s*2.05,.412,.101,1.267),
              (s*1.963,2.309,.145,1.01),(s*1.184,3.693,.277,.994),
              (s*.411-.316,4.779,.288,1.321),(-.611,6.019,-.088,.878)],17,4)
        # Exposed, ridged cambium follows the opening rather than sealing it.
        for j in range(3):
            z=.867+j*.284
            root([(s*2.42,-.238,z+.612,.341),(s*2.22,1.3,z+.141,.312),
                  (s*2.004,2.52,z,.236),(s*1.291,3.681,z*.83,.192),
                  (s*.43-.274,4.604,z*1.17,.145),(-.184,6.26,z*.88,.085)],8,3)
        for side in (-1,1):
            with at(x=s*2.17,yaw=.217*s if side==1 else pi-.151*s):
                for i in range(3):
                    a=i*.643*s*side
                    with at(yaw=a):
                        d=rand(-.444,.48)
                        L=rand(3.79,5.951)
                        root([(.07,2.4+i*.22,.036,.637),(.185,1.592,.718,.858),
                              (.2+d,.413,2.205,.62),(-.415+d,.294,L*.781,.311),
                              (d+.167,-.13,L,.038)],10,3)
                        root([(.2+d,.582,1.99,.336),(.521+d,.25,2.739,.263),
                              (.854,.041,3.07,.098),(.942,-.072,3.5,.024)],7,2)
                        # The moss follows the root crest rather than the ground plane.
                        moss=[(.06,2.184,.71,.208),(.141+d*.38,1.624,1.594,.278),
                              (.19+d,1.033,2.203,.251),(-.415+d,.563,L*.781,.166),
                              (d+.087,-.068,L*.981,.039)]
                        root(moss,8,2,.81,MOSS)
                        for t in (1,2,3):
                            x,y,z,r=moss[t]
                            leaf_spray(x,y+r*.49,z,.219,MOSS,4)
        with at(yaw=.14*s):
            for j in range(2):
                start=-.1+.534*j
                root([(0,5.39+2*j,0,1.09),(s*2.698,7.286+j*2,start,.838),
                      (s*4.972,7.686+j*2,1.276-4*j,.548),(s*6.168,9.582+j*2,1.609-4*j,.264),
                      (s*7.417,10.655+j*2,1.32-4*j,.041)],12,4)
                root([(s*3.942,7.574+j*2,.87-3*j,.442),(s*4.71,8.662+j*2,-.25-2*j,.325),
                      (s*4.694,10.114+j*2,-1.099-2*j,.139),(s*5.96,11.284+j*2,-1.511-2*j,.043)],8,3)
                for k in range(4):
                    x=s*(2.88+k*.551)
                    oval(pick(MOSS),x,8.038+.104*k+j*2,.25+.29*k-3.98*j,.72,.24,.46,n=7,noise=.221)
                for k in range(2):
                    x=s*(3.74+.84*k)
                    pts=[(x,7.697+j*2,1.263-j*4),(x+s*.083,7.24+j*2,1.41-j*4),
                         (x+.092,6.612+j*2,1.317-j*4),(x-.041,5.664+j*2+k*.29,1.207-j*4)]
                    chain('647828',pts,[.094,.067,.039,.011],6)
                    for q in range(4):
                        leaf_spray(x,7.39+j*2-q*.399,1.337-j*4,.292,MOSS,4)
    for j in range(7):
        a=j*2.397
        root([(-.81+1.26*cos(a),4.961,1.411*sin(a),.31),
              (-.866+1.433*cos(a+.204),6.43,1.446*sin(a+.204),.26),
              (-.396+1.366*cos(a+.418),7.28,1.429*sin(a+.418),.196),
              (.019+1.137*cos(a+.336),8.797,.31+1.1*sin(a+.34),.117),
              (.07+1.088*cos(a+.13),9.52,.19+1.1*sin(a+.13),.04)],7,3)
    with finish(LIME):
        for i in range(9):
            a=i*2.394
            crown(5.374*cos(a),10.616+i*.446,3.519*sin(a),2.846,DUSK,True)
        crown(-1,14.671,0,4.21,DUSK,True)
        for x,y,z,r in [(-2.01,1.52,1.49,.477),(-2.27,1.806,1.45,.367),
                (-2.03,1.988,1.45,.315),(-1.841,2.373,1.234,.52),
                (1.922,2.616,1.316,.432),(1.691,2.766,1.251,.262),(1.349,3.376,1.12,.351)]:
            with at(x,y,z,yaw=.29*sin(y*5),roll=.133*sin(x*2)):
                bracket(r)


def deciduous(silver=False,shadow=False):
    colors=DUSK if shadow else SILVERLEAF if silver else LEAF
    r=.173 if silver else .415
    H=8.91 if silver else 9.223
    bark=['bcb6a5','eee2ca','e3dac2','f5ebd6','fff8da','d8d1c6'] if silver else BARKS
    def trunk(t):
        return V((t**2*.868-.132*sin(t*9),H*t,.674*sin(t*5)*t))
    def radius(t):
        return r*(1.17-.942*t+.41*(1-t)**16)
    root([(*trunk(j/8),radius(j/8)) for j in range(9)],10,3,.52,bark)
    if silver:
        # Bark lenticels wrap different fractions of the trunk.
        for j in range(41):
            t=rand(.036,.837)
            R=radius(t)
            p=trunk(t)
            with at(*p,yaw=rand(0,tau),roll=rand(-.16,.183)):
                w=rand(.244,.83)*R
                surface=[[(w*u,v*R*(1.18-abs(u)),R*(1.129-.38*u*u)) for u in (-1,-.39,.33,1)]
                         for v in [-.066,rand(.114,.334)]]
                strip(pick(['67565a','41353a','403434','988778']),surface,(0,0,-.061))
    else:
        for i in range(6):
            with at(yaw=i*tau/6):
                root([(0,1.56,0,.189),(0,.39,.39,.27),(-.118,.133,.694,.178),(.02,-.058,1.684,.041)],7,2)
    for i in range(8):
        t=.324+i*.068
        angle=2.394*i
        reach=rand(1.194,1.864) if silver else rand(2.168,3.271)
        a=trunk(t)
        d=a+V((reach*cos(angle),1.978+rand(-.26,.812),reach*sin(angle)))
        mid=a.lerp(d,.526)+V((.097,.205,-.105))
        root([(*a,r*.58),(*mid,r*.443),(*d,r*.142)],7,2,.61,bark)
        extra=d+V((.486*cos(angle+1.126),.236,.564*sin(angle+1.32)))
        root([(*mid,r*.286),(*extra,r*.104)],6,2,.71,bark)
        with finish(LIME):
            crown(*d,(1.187 if silver else 1.947)*rand(.89,1.226),colors,i%3==0)
            if silver:
                for j in range(3):
                    a=d+V((.521*j-.659,0,.373))
                    end=a+V((.06,-rand(.792,1.632),.256))
                    bough=a.lerp(end,.36)+V((.149,0,.037))
                    chain('78713b',[a,bough,end],[.027,.018,.006],5)
                    for k in range(3):
                        leaf_spray(*bough.lerp(end,k/2),.192,colors,4)
    with finish(LIME):
        crown(*trunk(.979),1.677 if silver else 2.441,colors,True)


def cedar_tree():
    root([(0,-.35,0,.453),(.182,2,0,.291),(.021,4.52,.092,.218),
          (-.052,7.2,0,.084),(.018,9.472,.093,.017)],10,2)
    with finish(LIME):
        for i in range(6):
            y=1.531+1.217*i
            r=2.09-i*.279
            loft(DUSK[i],[(0,y,0,r*.392,r*.428),(0,y+.397,0,r,r*.936),
                          (.151,y+1.976,.021,r*.486,r*.44),(.074,y+3.156,.116,.064,.053)],9,.146,i)
            for k in range(8):
                with at(yaw=k*tau/8+i*.452):
                    loft(rgb(pick(DUSK),rand(1.07,1.24)),[(r*.981,y+.21,0,r*.256,r*.266),
                         (.747*r,y+.71,0,r*.382,r*.329),(.235*r,y+1.623,0,.114,.099)],6,.154)
                    leaf_spray(r,y+.446,0,.362,DUSK,3)


def fern():
    for i in range(8):
        with at(yaw=i*2.39,scale=rand(.74,1.089)):
            rise=1.56+i*.149
            def p(t):
                return V((t,.019+t*(rise-t*(rise-.168-.078*i)),.119*sin(4*t)))
            chain('91ad32',[p(j/10) for j in range(11)],[.016-j*.0014 for j in range(11)],5)
            for j in range(10):
                t=.182+.078*j
                w=.031+.151*sin(pi*t)**.678
                for s in (-1,1):
                    blade(rgb(pick(MOSS),.716+t*.479),p(t),p(t+.151)+V((.042,-.059,w*s)),
                          (p(t+.017)-p(t)).normalized()*w*.333,(0,.032,0))
            blade('bfcf4a',p(.914),p(1.097),(0,0,.041))
    for j in range(2):
        pts=[(0,.01,0),(.13,.41,.13),(.214,.875,.102)]
        for k in range(18):
            r=.215-k*.0096
            a=pi-k*.441
            pts.append((.432+r*cos(a),1.039+r*sin(a),.105))
        with at(yaw=pi*j,scale=1-j*.25):
            chain('afbc3a',pts,[.024]*len(pts),5)


def grass():
    for i in range(26):
        a,beta=rand(0,tau),rand(0,tau)
        r=rand(.018,.63)
        with at(cos(a)*r,-.025,sin(a)*r,yaw=beta,scale=rand(.574,1.21)):
            h=rand(.136,.432)
            blade(pick(LEAF),(0,0,0),(h*.434,h,0),(0,0,.032),(-.016,.021,0))
            blade(pick(LEAF),(0,0,0),(-h*.582,h*.778,.02),(0,0,.026),(.024,.024,0))


def flowers(color):
    for i in range(8):
        a=i*2.393
        with at(x=.47*cos(a)*sin(i*.779),z=.53*sin(a),roll=rand(-.359,.351)):
            h=rand(.177,.488)
            rod('718327',(0,-.079,0),(0,h,0),.014,.009,4)
            for s in [-1,1]:
                blade(pick(LEAF),(0,h*.29,0),(.142*s,h*.87,.045),(0,0,.054))
            with at(y=h,pitch=rand(-1.25,-.61),yaw=rand(-1.21,1.21),scale=rand(.689,1.171)):
                for j in range(5):
                    a=tau*j/5
                    rod(color,(cos(a)*.021,sin(a)*.021,0),(cos(a)*.074,sin(a)*.074,.039),.021,.036,5)
                pin(0,0,.044,.033,'e6a438')


def rock():
    flagstone(0,.31,0,1.007,.724,.69,None,8)
    flagstone(-.335,.541,.102,.612,.516,.521,None,7)
    for i in range(4):
        oval(pick(MOSS),rand(-.8,.021),.567,rand(-.19,.309),.294,.096,.217,7,.16)


def build():
    with asset('Oakheart · Elder',DEEP,'Root crown. Leave both sides open for the descent.',BARK,.26):
        arch_oak()
    with asset('Orchard · Oak',HOLLOW,'Under trunk. Turn to vary canopy.',BARK,.088):
        deciduous()
    with asset('Birch Walk · Silver birch',SILK,'Under trunk. Black bark stripes and hanging leaves.',BARK,.093):
        deciduous(silver=True)
    with asset('Greenward · Woodland oak',DEEP,'Under trunk. Shade tree for the woodland edge.',BARK,.104):
        deciduous(shadow=True)
    with asset('Greenward · Cedar',DEEP,'One of the lodge’s paired trees. Place at ground.',BARK,.093):
        cedar_tree()
    with asset('Wayside · Fern',SHARED,'Crown of the root at ground.',LIME,.06):
        fern()
    with asset('Wayside · Tuft',SHARED,'Ground scatter. Narrow blades lean outwards.',LIME,0):
        grass()
    with asset('Wayside · Daisies',SHARED,'At ground. Four-sided stems.',LIME,.02):
        flowers('fff5c3')
    with asset('Wayside · Rose campion',SHARED,'At ground. Warm pink accents.',LIME,.02):
        flowers('ef9282')
    with asset('Wayside · Mossy boulder',SHARED,'At ground on a bank or at the foot of a tree.',STONE,.14):
        rock()
    with asset('Wayside · Paving',SHARED,'Top face at path level.',STONE,.078):
        flagstone(0,.017,0,.552,.398,.141,None,8)
