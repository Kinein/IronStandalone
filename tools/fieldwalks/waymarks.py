"""The old post road. Metres, +Y up, +Z frontage, pivots at the walking surface.

The structural openings, yard clearances and stair landings have matching
collision in the field builder. Keep the hanging bells separate from the yokes.
"""
from math import atan2, cos, sin, tau, pi, hypot, sqrt
from contextlib import contextmanager

import build as b
import studies as art
from build import (at, plank, loft, rod, beam, chain, polygon, join, relief, oval,
                   leafblade, rand, pick, rgb, V, diamond)
from studies import WOOD, STONE, LIME, BARK, study, arc, pin, crest
from horizons import asset, hewn
from embellish import shelf_cap

MOSS = ('adb537','778826','c2bf35','8d9821','bfbd39','b3be45')
BARKS = ('684330','604130','523824','895430','764433')
OAK = ('ad6c38','915328','a05c31','c67d40','9e6537')
DARK = '532f22'
FIR = '633724'
GOLD = 'eeac36'
LIGHT = 'ffdc72'
BRASS = 'ae662b'
IRON = '483c3b'
BLUE = '203360'
SAND = ('d1b28d','e4c69d','d1b596','c7a687','dfc9aa','b89b7b')
ASH = ('847883','736677','a08c8b','877582','98848e','a99288')
SLATE = ('344563','384363','424f79','414c6e','576487','2b3a5b')


def leaf_litter(origin, size, colors=MOSS, n=4):
    x,y,z = origin
    with at(x,y,z,scale=size):
        for i in range(n):
            a=2.39*i
            u,w=sin(a),cos(a)
            leafblade(pick(colors),(0,0,0),(u*.73,rand(-.24,.84),w*.73),.22,
                      (w,.26,-u),(0,.22,0))


def clinker(p,r):
    # Small lobes spring out of a damp joint. The tips are pale and sunlit,
    # the hanging skirt occludes the underside of the stone.
    x,y,z=p
    with at(x,y,z,scale=r):
        loft(pick(MOSS),[(0,-.52,0,.68,.52),(0,.08,0,1.08,.91),(-.11,.39,0,.64,.65)],
             7,.22)
        for k in range(3):
            a=2.39*k
            v=V((sin(a)*.56,.227,cos(a)*.562))
            leafblade(pick(MOSS),v,v*1.72+V((.15,rand(-.59,.05),0)),.36,
                      (cos(a),.21,-sin(a)),(0,.162,0))


def flagstone(index):
    # Top datum 0. The water normally meets the undercut at -0.5.
    # Work from snapped, non-symmetric footprints rather than a regular cylinder.
    outlines=[
        [(-.68,-.3),(-.66,.25),(-.42,.68),(.07,.711),(.61,.47),(.73,.09),
         (.582,-.55),(.39,-.68),(-.324,-.72)],
        [(-.52,-.582),(-.71,.067),(-.58,.454),(-.18,.659),(.281,.612),
         (.676,.488),(.699,-.356),(.463,-.685),(-.2,-.773)],
        [(-.714,-.47),(-.742,.236),(-.61,.695),(-.12,.617),(.31,.741),(.63,.431),
         (.684,-.257),(.321,-.585),(-.319,-.713)],
        [(-.68,-.19),(-.66,.263),(-.48,.61),(.006,.662),(.417,.527),(.687,.143),
         (.621,-.611),(.281,-.672),(-.39,-.582)]]
    edge=outlines[index]
    outline=[]
    # Little wedges break off the lip along the vein direction.
    for i,(x,z) in enumerate(edge):
        u,w=edge[i-1]
        if (i+index)%3==0:
            f=rand(.31,.677)
            for t,k in [(f-.076,1),(f,.912),(f+.112,.979)]:
                outline.append(((u+(x-u)*t)*k,(w+(z-w)*t)*k))
        outline.append((x,z))
    rings=[]
    b.lookup.clear()
    hue=('ceb79a','d9c09f','cbb699','d4bda6')[index]
    strata=[(-1.32,.97,'324440'),(-.611,1.073,'354546'),(-.478,1.042,'4a5554'),
            (-.315,.979,'716a62'),(-.281,.916,'575156'),(-.239,.996,'7c7266'),
            (-.109,.944,'998574'),(-.031,.821,'bba58c'),(-.009,.72,hue)]
    veining=[rand(-.073,.081) for _ in outline]
    for j,(h,scale,col) in enumerate(strata):
        ring=[]
        for i,(x,z) in enumerate(outline):
            f=scale*rand(.981,1.018)
            g=(.51+.322*sin(index+i*.71)) if j in (3,4,5) else .21
            y=h+g*veining[i]+(.018*z if j>6 else .041*x)
            ring.append(V((x*f+(h+.1)*.067,y,z*f)))
        rings.append(ring)
        if not j:
            polygon(col,*reversed(ring))
            continue
        low=rings[-2]
        for i,n in enumerate(ring):
            c=rgb(col,rand(.878,1.088))
            a,d=low[i-1],low[i]
            k=ring[i-1]
            if j in (2,3,6,7,8):
                polygon(c,a,d,n)
                polygon(rgb(c,rand(.871,1.143)),a,n,k)
            else:
                polygon(c,a,d,n,k)
    root=V((.091*cos(index*2),.004,.154*sin(index*3)))
    for i,v in enumerate(ring):
        polygon(rgb(hue,rand(.949,1.074)),ring[i-1],v,root)
    for k in range(3):
        i=(k*5+index*3+1)%len(ring)
        p=ring[i]
        # This vein continues down the side under the wet line.
        line=[rings[j][i].lerp(rings[j][i-1],w) for j,w in zip((4,5,6,7,8),(.23,.18,.1,.041,0))]+[p.lerp(root,.242)+V((.02,0,.012)),p.lerp(root,.53)]
        chain('665342',line,[.008,.016,.018,.016,.012,.008,.001],4)
        chain('b69e73',[line[-3],line[-2],line[-2].lerp(ring[i-2],.47)],[.006,.008,.001],4)
    for i in (3+index*2,11-index):
        for j in range(5):
            n=(i+j//2)%len(ring)
            f=(j%2+.35)/2
            p=rings[7][n-1].lerp(rings[7][n],f)
            r=rand(.079,.132)
            clinker(p,r)
            if j%2==0:
                q=rings[6][n-1].lerp(rings[6][n],f)
                clinker(q,r*.787)
                p=rings[5][n-1].lerp(rings[5][n],f)
                chain('818131',[q,p,p+V((.01,-r*.89,.027))],[r*.67,r*.44,.008],5)
            if j==3:
                leaf_litter(p,.14)


def stones():
    with study("Step",.114,STONE):
        flagstone(0)
    for i,name in enumerate(("Skerry","FordSlab","PillowRock")):
        with asset(name,101+i*2,-25,STONE,.114):
            flagstone(i+1)


FOREST=('2a5844','3f6b3f','527646','5a7528','487a44','2d5a39')
PIPPIN=('71952a','acb333','91a523','abc532','97aa27','628f29')


def panicle(p,r,c,blades=10):
    # Faceted, scalloped foliage with dark skirting. Small folded leaves
    # at the outer edge hold the silhouette when viewed from underneath.
    with at(*p,scale=r):
        b.lookup.clear()
        offset=[rand(.749,1.175) for _ in range(9)]
        for j,(h,w) in enumerate(((-.48,.152),(-.273,.682),(.013,1),(.247,.791),(.434,.337))):
            a=rand(-.11,.129)
            row=[V((sin(i*tau/9+a)*k*w+.083*j, h+rand(-.126,.1),
                    cos(i*tau/9+a)*k*w*.829-.021*j)) for i,k in enumerate(offset)]
            if not j:polygon(rgb(c,.71),*reversed(row))
            else:
                for i,u in enumerate(row):
                    tint=rgb(c,rand(.841,1.19)*(.511+.173*j))
                    polygon(tint,last[i-1],last[i],u)
                    polygon(rgb(tint,1.12),u,row[i-1],last[i-1])
            last=row
            if j==2:outer=row
        polygon(rgb(c,1.25),*row)
        for i in range(blades):
            a=outer[i%9]
            u=V((a.z,rand(-.61,.62),-a.x+.16)).normalized()
            carry=V((a.x-.126,rand(-.75,.39),a.z))
            for s in (-1,1):
                leafblade(rgb(c,rand(.72,1.21)),a-carry*.211,
                          a+carry*rand(.191,.579)+u*(.24*s),.173,u,(0,.082,.021))


def crown():
    # Tiered limbs on the old column. Its placement adds hanging side sprays.
    panicle((.691,21.176,.248),3.774,'4e723c',14)
    for j in range(7):
        a=j*2.39
        y=9.95+1.671*j
        x=1.51-.103*abs(y-15.31)
        with at(x,y,-.132,yaw=a,scale=rand(.862,1.13)):
            reach=5.41-j*.231+sin(a)
            branch=[(0,-1.47,0,.687),(-.26,.146,.66,.54),(.06,1.411,1.76,.483),
                    (.918,1.87,reach*.811,.244),(.526,3.271,reach,.067)]
            art.trunk(branch,8,2)
            for k in (-1,1):
                tip=(k*1.717+1.12,2.117+k*.243,reach*.892)
                chain('59412d',[(.13,1.19,1.594),(.45+k*.92,1.714,reach*.722),tip],
                      [.289,.164,.044],6)
                panicle(tip,rand(1.448,2.18),pick(FOREST),5)
            panicle(branch[-1][:3],2.791,pick(FOREST),7)
            panicle((.71,2.139,reach*.48),2.453,pick(FOREST),6)


def cedar():
    # Asymmetric fork over the relay. The near roots fold around the back of
    # the desk. Hanging shelves and moss pick out the lit side of the trunk.
    with asset("MotherCedar",126,-48,BARK,.39):
        art.trunk([(0,-2.324,0,3.215),(-.28,1.72,-.163,2.57),(.484,4.582,.41,2.068),
          (.264,9.69,.184,1.874),(-1.438,15.201,-1.027,1.596),(-.573,21.927,-1.494,1.24),
          (2.116,28.481,-.639,.669),(1.714,33.15,.608,.381)],31,4)
        for j in range(11):
            a=tau*(j+.16*sin(j*3.189))/11
            length=rand(5.899,8.084)
            if j in (0,1,10):length*=.627
            with at(yaw=a):
                # Raised flutes taper up into peel, with a second low toe
                # where the roots dive under the valley floor.
                end=rand(9.642,15.393)
                knots=[(.027,-2.262,length,.143),(.267,.12,length*.8,.461),(.718,.765,length*.682,.737),
                       (-.163,2.127,3.221,.891),(.084,4.814,2.02,.737),
                       (-.314,8.712,1.622,.411),(-1.033,end,1.01,.066)]
                art.trunk(knots,14,3)
                art.trunk([(.284,.912,length*.622,.348),(1.564,.761,length*.704,.331),
                           (2.122,.182,length*.757,.22),(3.074,-1.159,length*.829,.119)],8,2)
                if j%3!=1:
                    art.moss([(.201,.39,length*.854,.111),(.557,1.364,length*.682,.37),
                              (.116,2.438,3.864,.472),(-.17,4.117,2.915,.433),
                              (.001,5.864,2.414,.182),(-.142,7.88,2.006,.032)],j%2==0,steps=4)
                for k in range(3):
                    leaf_litter((.213*k-.112,1.475-k*.29,length*(.637+.061*k)),.517)
                if j in (1,4,7,9):
                    for i in range(5):
                        with at(.482*sin(i*2.348),3.7+.472*i,2.802-.164*i,roll=.186*sin(2.94*i)):
                            shelf_cap(.717-.076*i)
        for j in range(11):
            a=2.39*j
            with at(-.622+1.352*sin(j*.611+1.7),6.471+j*2.271,-.44,yaw=a):
                reach=8.734+1.592*sin(a)
                art.trunk([(0,-.331,0,.92),(-1.59,2.62,2.556,.712),
                           (-1.132,3.337,5.41,.532),(-1.18,4.863,reach,.354),
                           (.362,7.493,reach+.97,.081)],11,3)
                for k in (-1,1):
                    end=(k*3.312-1.071,5.261+k,reach-.248*k)
                    chain('593824',[(-1.37,3.39,5.462),(k*1.591-1.121,4.208,6.45),end],
                          [.379,.194,.073],7)
                    panicle(end,rand(2.812,3.693),pick(FOREST))
                panicle((.362,7.391,reach+.97),3.671,pick(FOREST))
                if j<4:
                    art.moss([(-1.091,3.81,4.859,.182),(-1.291,4.332,6.37,.431),
                              (-1.261,5.133,reach,.398),(-.24,6.736,reach+.829,.041)],True)
        panicle((1.397,33.773,.481),4.791,'507437')

    # A forked understory between the massive cedars. Woven roots and crown
    # planes use broader strokes than the trees within arm's reach.
    with asset("ForkedElm",108,-49,BARK,.18):
        art.trunk([(0,-2,0,1.71),(.09,.754,-.27,1.24),(-.761,5.19,.171,.864),
            (.222,9.646,.519,.778),(1.147,15.085,-.196,.636),(.074,20.268,.372,.493),
            (1.132,24.49,1.053,.194)],13,3)
        for j in range(5):
            with at(yaw=2.39*j):
                chain(pick(BARKS),[(0,3.662,.46),(.31,1.131,1.114),(.074,.41,2.347),(.382,-.671,3.726)],
                      [.493,.569,.426,.094],6)
                if j%2==0:
                    art.moss([(.274,.17,3.211,.064),(.082,.911,2.246,.239),
                              (.287,1.541,1.414,.236),(.074,2.96,1.131,.045)],steps=2)
            with at(.678,6.947+3.377*j,.271,yaw=j*2.39):
                art.trunk([(-.74,-.811,0,.606),(-.68,1.531,1.824,.427),
                           (-.36,2.439,4.719,.25),(1.422,4.7,6.179,.107)],7,2)
                for k in (-1,1):
                    end=(k*2.36,3.737+k*.533,5.719)
                    chain('593824',[(-.64,1.873,2.222),(k*1.583,2.45,3.784),end],
                          [.25,.103,.062],5)
                    panicle(end,rand(1.891,2.261),pick(FOREST),5)
                panicle((1.414,4.687,6.166),3.196,pick(FOREST),7)
        panicle((1.132,24.87,1.129),4.696,'47703e',5)



def spooled_post(x,y,z,foot=.16):
    with at(x,y,z):
        plank(pick(OAK),0,.491-foot/2,0,.197,.982+foot,.204,.023)
        plank('ca9558',0,1.04,0,.235,.12,.246,.022)
        for h in (.151,.781):
            plank('784321',0,h,0,.23,.167,.235)
            for i in range(3):
                loft(('d3a75d','b18448','dca458')[i],
                     [(0,h-.065+.045*i,0,.158,.158),(0,h-.018+.045*i,0,.16,.16)],8)
        pin(0,.35,.1,.036,False)


def guard_rope(a,d,sag=.17,r=.039):
    pts=[V(a).lerp(V(d),i/8)+V((0,-sag*sin(i*pi/8),0)) for i in range(9)]
    chain('c39555',pts,[r]*9,7)
    chain('ffcb72',[p+V((r*.47*sin(4*i),r*.81,.003)) for i,p in enumerate(pts)],[r*.24]*9,4)


def timbers():
    # 10.4 m, three structural bays, camber repeated in the collision strip.
    with asset("PackBridge",103,-67,WOOD,.184):
        def rise(t):
            return 1.651*t+2.72*t*(1-t)
        for j in range(32):
            u,v=j/32,(j+1)/32
            h,H=rise(u),rise(v)
            with at((u+v)*5.2,(h+H)*.5,0,roll=atan2(H-h,.325)):
                plank(pick(OAK),0,-.077,0,.327,.154,rand(2.518,2.638),.018)
                for side in (-1,1):
                    rod(IRON,(0,-.016,side*.848),(0,.009,side*.848),.028,n=5)
                if j%7==6:
                    leaf_litter((0,.037,1.14),.181)
        for side in (-1,1):
            with at(0,0,side*1.126):
                for i in range(5):
                    p=i/4
                    h=rise(p)
                    spooled_post(10.4*p,h,0,.506)
                    if i:
                        g=rise(p-.25)
                        guard_rope((10.4*p-2.6,.797+g,0),(10.4*p,.797+h,0),.309)
                        beam('73462d',(10.4*p-2.6,g+.191,0),(10.4*p,h+.191,0),.112)
                for j in range(12):
                    t,T=j/12,(j+1)/12
                    x,X=10.4*t,10.4*T
                    h,H=rise(t),rise(T)
                    arch=lambda q:rise(q)-.62-7.72*(q-.5)**2
                    beam(FIR,(x,h-.304,0),(X,H-.304,0),.27)
                    beam('935332',(x,arch(t),0),(X,arch(T),0),.322)
                    beam('b67541',(x,arch(t)+.218,0),(X,arch(T)+.218,0),.108)
                    if j%2==0:
                        beam('80512d',(x,h-.189,0),(x,arch(t),0),.18)
                    if j%3!=2:
                        clinker((x+.164,h-.042,.045),.146)
                for t in (0,1):
                    x=t*10.4
                    plank(DARK,x,rise(t)-1.44,0,.352,2.68,.321)
                    beam('93592f',(x,rise(t)-1.97,0),(x+(1-2*t)*1.87,rise(t)-.214,0),.218)

    # A handrail on both sides, a nearly level top threshold, then 14
    # overlapping treads. Put the landing at Z=0, staircase runs towards +Z.
    with asset("CedarStair",120,-67,WOOD,.194):
        for j in range(14):
            plank(pick(OAK),0,-.12*j-.102,.191+j*.36,2.119,.174,.395,.024)
            for s in (-1,1):
                rod(IRON,(s*.75,-.12*j-.077,.21+j*.36),(s*.75,-.12*j,.21+j*.36),.029,n=5)
        for s in (-1,1):
            beam(FIR,(s*.754,-.177,-.15),(s*.754,-1.944,5.173),.234)
            for i in range(4):
                z=i*1.68
                spooled_post(.969*s,-z/3,z,.43)
                if i:guard_rope((.969*s,.79-z/3,z),(.969*s,.79-(z-1.68)/3,z-1.68),.16)


def parcel(x,y,z,scale=1,angle=0):
    with at(x,y,z,angle,scale=scale):
        plank(pick(['b18453','d6a572','efd395']),0,.157,0,.477,.316,.329,.024)
        for k in (-1,1):
            plank('e8d095',k*.147,.161,0,.021,.329,.339)
        plank('573327',0,.17,0,.491,.029,.337)
        rod('aa2918',(.063,.161,.163),(.063,.161,.185),.05,n=7)
        diamond('f6c264',.063,.161,.191,.021)


def letters():
    with asset("Pigeonholes",126,-68,WOOD,.162):
        plank(FIR,0,1.186,-.332,2.841,2.41,.148)
        for s in (-1,1):
            plank(pick(OAK),1.414*s,1.218,0,.158,2.492,.827,.015)
            plank('cf8d51',1.398*s,1.244,.407,.072,2.483,.052)
        for j in range(5):
            y=.119+j*.544
            plank(pick(OAK),0,y,.034,2.848,.11,.73)
            if j==4:continue
            for i in range(5):
                x=(i-2)*.533
                if i!=4:plank('9c6137',x+.266,y+.254,0,.048,.55,.721)
                if (i+j*3)%5==2:continue
                if (i+j*3)%4==0:
                    for k in range(3):
                        with at(x+(k-1)*.119,y+.13,.231,roll=(1-k)*.147):
                            h=rand(.181,.267)
                            rod('f1d499',(0,-.063,-.133),(0,h,.276),.068,n=7)
                            rod('c04824',(0,h*.36,.071),(0,h*.491,.106),.073,n=7)
                else:
                    parcel(x,y+.046,.19,rand(.71,.95),rand(-.18,.19))
        plank('cc8840',0,2.415,.033,3.126,.21,.94,.037)
        for j in range(4):
            plank(pick(OAK),0,.212+j*.171,1.278,2.589,.173,.748)
        for k in (-1,1):
            plank(FIR,1.227*k,.418,1.278,.145,.836,.897,.023)
        plank('ca8e50',0,.921,1.278,2.826,.191,1.047,.031)
        parcel(.926,1.021,1.286,1.2)
        with at(-.26,1.03,1.395,yaw=.199):
            plank('532f25',0,0,0,.953,.074,.609,.013)
            for s in (-1,1):
                with at(.227*s,.055,0,roll=.11*s):
                    plank('ecd398',0,0,0,.411,.068,.554,.011)
                    for j in range(5):
                        plank('ae8146',0,.037,-.158+j*.055,rand(.156,.329),.007,.016)
            rod('ac3823',(.27,.071,.151),(.27,.123,.151),.082,n=9)
            diamond('ffd171',.27,.125,.151,.019)
        for j in range(3):
            with at(-.972,1.277,1.313,roll=.22*(j-1)):
                rod('78482d',(0,-.23,0),(0,.67,.242),.014,n=4)
                leafblade('f4deb2',(0,.114,.068),(.051,.763,.291),.088,bend=(0,.018,.063))
        loft('424b5e',[(x,y,1.313,r,r) for x,y,r in [(-.972,1.01,.116),
             (-.972,1.129,.151),(-.972,1.216,.066),(-.972,1.266,.091)]],9)

    with asset("MailScrip",131,-68,WOOD,.085):
        # The same worn blue leather and wax seal turn up at each stop.
        art.tendril('593023',[(-.344,.097,.022,.035),(-.309,.53,0,.04),
            (.017,.821,0,.039),(.325,.522,0,.04),(.342,.13,.022,.033)],7,4)
        plank('493528',0,0,0,.82,.59,.274,.068)
        plank('293963',0,.046,.069,.783,.48,.262,.064)
        flap=[(-.39,.287),(-.388,.031),(-.19,-.091),(0,-.122),(.271,-.042),(.389,.033),(.39,.289)]
        relief('d0a04b',flap,.201,.039)
        relief('344470',[(x*.966,y*.943+.018) for x,y in flap],.224,.037)
        for x in (-.299,.299):
            plank('ab6831',x,-.011,.227,.072,.605,.057,.011)
            plank('edab3d',x,-.112,.264,.098,.064,.03,.008)
        rod(BRASS,(0,-.057,.225),(0,-.057,.254),.086,n=12)
        rod('af3824',(0,-.057,.257),(0,-.057,.269),.069,n=10)
        diamond(LIGHT,0,-.057,.274,.036)
        for j in range(2):
            art.feather(.014,.073+j*.051,.249,-1,.144+.065*j,.05+.034*j,.04)

    with asset("QuillArm",134,-68,WOOD,.12):
        # Bracket extends towards -X. Hanging ring for scrip at -1.84.
        beam(DARK,(0,0,0),(-2.844,.131,0),.162)
        art.tendril('895332',[(0,-1.127,0,.107),(-.315,-.486,0,.111),
            (-.839,-.111,0,.085),(-1.681,.071,0,.047)])
        for k in (-1,1):
            with at(-1.13,.061,.084*k,yaw=pi if k<0 else 0):
                for i in range(4):
                    art.feather(-k*.084*i,i*.167,0,-k,.734+.414*i,.234+.159*i,.136)
                diamond(GOLD,-k*.084,.157,.046,.177)
                diamond(LIGHT,-k*.084,.157,.081,.093)
        for x in (-1.84,-.779):
            arc(IRON,x,-.081,0,.106,.037,.058,1.683,tau+1.462,12)
        rod(BRASS,(-1.84,-.146,0),(-1.84,-.53,0),.022,n=6)
        rod(BRASS,(-.779,-.146,0),(-.779,-.42,0),.022,n=6)




def roof_course(a,d,e,f,c,thickness=.053):
    # Overlapping shakes. Blunt corners, a sunlit lip and a dark soffit.
    b.lookup.clear()
    cut=rand(.062,.177)
    rim=[a,d,d.lerp(e,.92),e.lerp(f,cut),f.lerp(e,.086),a.lerp(f,.89)]
    under=[q-V((0,thickness,0)) for q in rim]
    polygon(rgb(c,.67),*reversed(under))
    polygon(rgb(c,rand(.88,1.08)),*rim)
    for i in range(2,6):
        polygon(rgb(c,1.17 if i==4 else .776),rim[i-1],under[i-1],under[i],rim[i])


def high_shed():
    with asset("CedarPost",142,-72,WOOD,.218):
        # Open platform, side entry from the bridge and downstream stair.
        for j in range(22):
            plank(pick(OAK),0,-.091,(j-10.5)*.259,9.44,.182,.256,.017)
        for x in (-4.41,-1.527,1.527,4.41):
            plank(FIR,x,-.32,0,.316,.291,5.723)
            for s in (-1,1):
                with at(x,-.34,s*2.554):
                    plank('6a3b22',0,-1.771,0,.352,3.55,.411,.036)
                    for k in (-1,1):
                        if abs(x+k)<4.41:beam('8a552e',(0,-1.362,0),(k*1.151,0,0),.217)
                    plank('b3733b',0,-.412,0,.384,.273,.44,.03)
                    pin(0,-.336,.24,.048)
                    if s>0:
                        art.moss([(.031,-1.147,.189,.036),(.051,-.582,.27,.11),
                                  (.099,-.152,.213,.146)],True,3)
        for s in (-1,1):
            plank(pick(OAK),0,-.167,s*2.794,9.54,.268,.181,.024)

        def fence(a,c,n):
            for i in range(n+1):
                t=i/n
                p=V(a).lerp(V(c),t)
                spooled_post(*p)
                if i:
                    d=p-u
                    for y in (.22,.829):
                        lift=V((0,y,0))
                        beam('ae6e3a',u+lift,p+lift,.122)
                    for j in (1,2,3):
                        plank(pick(OAK),*(u+d*j/4+V((0,.54,0))),.065,.597,.086)
                u=p
        fence((-4.55,0,2.737),(1.749,0,2.737),3)
        fence((3.987,0,2.737),(4.568,0,2.737),1)
        fence((4.568,0,2.737),(4.568,0,-2.712),3)
        fence((-4.57,0,-2.711),(-4.57,0,-.181),1)
        fence((-4.52,0,-2.722),(4.532,0,-2.722),4)

        # Axe-hewn principals, braced high above the two walking lines.
        for z in (-2.511,-.418):
            for x,h in [(-3.777,4.049),(1.144,3.651),(4.297,2.795)]:
                plank(FIR,x,h/2,z,.353,h,.354,.047)
                plank('bd8a46',x,h-.276,z,.439,.357,.437,.035)
                pin(x,h-.272,z+.231,.067)
                plank('ae7139',x,.242,z,.436,.417,.439,.037)
        for x,y in ((-3.727,4.218),(1.184,3.722),(4.287,2.846)):
            beam(DARK,(x,y-.054,-2.747),(x,y+.158,1.751),.31)
            beam('a96232',(x,y-1.071,-.456),(x,y+.046,.793),.217)
        for z in (-2.526,-.422,1.247):
            art.tendril('744126',[(-3.804,2.209,z,.168),(-3.306,3.788,z,.197),
               (-1.819,4.672,z,.181),(.36,4.011,z,.191),(1.192,2.436,z,.117)],8,4)
            x=-1.944
            plank('85522e',x,4.977,z,.163,1.292,.181)
        for k in (-1,1):
            beam('c17b3b',(-1.921,5.212,1.38),(-1.913+k*1.699,4.331,1.38),.117)
        # Rear boards and a battered, framed triangular amber window.
        for i in range(18):
            x=-3.711+i*.456
            h=3.442-.081*x
            plank(pick(OAK),x,h*.5,-2.666,.443,h,.159)
        for k in (-1,1):
            beam('5a3024',(2.969,2.726,-2.521),(2.969+k*.721,1.765,-2.52),.151)
            plank('633422',2.969+k*.594,1.173,-2.524,.13,1.313,.186)
        relief('ffc053',[(2.423,.626),(3.511,.626),(3.511,1.783),(2.969,2.479),
                          (2.423,1.783)],-2.527,.051)
        plank('5f341e',2.969,1.438,-2.47,.085,1.92,.166)
        plank('714229',2.969,1.28,-2.469,1.164,.093,.173)
        plank('c38046',2.969,.503,-2.457,1.529,.176,.413,.023)

        # A long swept eave following two low rises and an asymmetric ridge.
        def roof(x,z):
            r=abs(x+1.929)
            return 5.283-(.47 if x< -1.929 else .493)*r+.024*r*r+.089*z+.041*z*z
        colors=('718634','84922c','7a7437','62662b','967433','8e9130','8b9b37','adb345')
        for s in (-1,1):
            extent=2.849 if s<0 else 6.93
            rows=6 if s<0 else 14
            for j in range(rows):
                x=-1.929+s*extent*j/rows
                u=x+s*extent/rows
                for z in (-3.228,1.883):
                    p=(x,roof(x,z)-.13,z)
                    q=(u,roof(u,z)-.13,z)
                    beam('8c5021',p,q,.226)
                    if z>0:pin(p[0],p[1],p[2]+.114,.038)
                    if j%2==0:
                        clinker((p[0],p[1]+.184,p[2]),rand(.184,.281))
                if j%3==0:
                    beam('6b4028',(x,roof(x,-3.22)-.176,-3.221),(x,roof(x,1.931)-.176,1.931),.234)
                def point(f,z,y=0):
                    w=x+(u-x)*f
                    return V((w,roof(w,z)+y,z))
                polygon('4a411c',point(-.1,-3.283,-.044),point(-.1,2.033,-.044),
                        point(1.05,2.033,-.044),point(1.05,-3.283,-.044))
                for i in range(13):
                    z=-3.246+.401*i+.053*(j%2)
                    a,w=z+.416,z+rand(.0,.034)
                    r=rand(1.18,1.329)
                    roof_course(point(0,w,.034),point(0,a,.037),point(r,a,.147),point(r,w,.126),pick(colors),.084)
                    if (i+j*3)%8==2:
                        clinker(point(1.39,z+.116,.164),.187)
                    if i==12 and j%2:leaf_litter(point(1,z+.41,.243),.281)
        for j in range(12):
            z=-3.204+j*.462
            rod('798327',(-1.929,roof(-1.929,z),z),(-1.929,roof(-1.929,z+.5),z+.517),.189,.216,7)
        for i in range(7):
            b.vine(.887+.18*i,1.067,2.864,rand(.927,2.162),.911)
        for i in range(6):
            b.vine(rand(-4.243,-2.72),.884,2.781,rand(.717,1.593),.776)



def build():
    b.group("14 · The cedar ford")
    stones()
    cedar()

    timbers()
    high_shed()
    b.group("15 · Wing post")
    letters()
    import posthouse
    posthouse.build()
    import horology
    horology.build()
    import pigeonry
    pigeonry.build()
    import groves
    groves.build()
