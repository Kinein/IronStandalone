"""Orchard post house, its cart, and the trees on the west bank."""
from math import sin, cos, pi, tau, atan2, hypot, sqrt

import build as b
import studies as art
from build import (at, V, rgb, plank, beam, loft, rod, relief, chain, diamond,
                   join, polygon, leafblade, rand, pick)
from horizons import hewn, asset
from studies import WOOD, STONE, BARK, LIME, arc, crest, pin
from waymarks import (MOSS, BARKS, OAK, DARK, FIR, GOLD, LIGHT, BRASS, IRON, BLUE,
                       SAND, PIPPIN, panicle, leaf_litter, clinker, parcel, roof_course)

POMES=('ed8a24','d54821','c42d1a','ffaf29','e83412','f16d27')
BRICK=('bf4426','c45025','ca4521','d76631','b74321','eb743a','c04b25')


def apple(x,y,z,r,leaf=True):
    # Flush on one cheek, a dimple by the stem and a glint of skin.
    with at(x,y,z,yaw=rand(-1,1),roll=rand(-.4,.4),scale=r):
        b.lookup.clear()
        c=pick(POMES)
        for i,(h,w) in enumerate(((-.946,.414),(-.632,.789),(.029,1),(.547,.934),(.871,.638),(.928,.452),(.711,.185))):
            row=[V((sin(tau*j/9)*w,h,cos(tau*j/9)*w)) for j in range(9)]
            if not i:polygon(rgb(c,.764),*reversed(row))
            else:
                for j,q in enumerate(row):
                    tint=rgb('f89121' if j in (2,3) and i>2 else c,.689+.094*i+.08*sin(j*2.311))
                    polygon(tint,last[j-1],last[j],q,row[j-1])
            last=row
        polygon('843922',*row)
        if leaf:
            rod('613628',(0,.786,0),(.089,1.71,0),.114,.061,4)
            leafblade(pick(PIPPIN),(.039,1.14,0),(.967,1.481,.526),.262,(.13,.377,-1),(.018,.169,0))
            polygon('ffd680',(-.396,.351,.839),(-.11,.396,.962),(-.203,.603,.889))


def pippin_spray(origin,size):
    # Outer sprays of smaller, folded leaves break up the underside of
    # the main crown. Use a final pass to keep the scaffold and fruit.
    with at(*origin,scale=size):
        for i in range(7):
            a=2.39*i+.137
            u,w=sin(a),cos(a)
            c=pick(('466719','9da721','a3b421','65731e','a8a029','819d27'))
            p=V((u*.619,-.088,w*.531))
            d=V((u*rand(.88,1.109),rand(-.414,.316),w*.923))
            q=V((w,.247,-u))
            for j in (-1,0,1):
                e=p.lerp(d,rand(.74,1.106))+q*(.196*j)+V((.031,rand(-.086,.072),0))
                leafblade(rgb(c,1+.176*j),p,e,.127,q,
                          (.049,.091,.044))
        for i in range(4):
            t=tau*i/4+.077
            c=pick(('899623','536d22','4f621e','65862a','afbb33'))
            p=V((.491*sin(t),-.271,.447*cos(t)))
            for k in (-1,1):
                v=V((cos(t),.1,-sin(t)))
                d=p+V((.241*sin(t),rand(-.389,-.158),.219*cos(t)))+v*(.14*k)
                leafblade(c,p,d,.14,v,(.027,.058,.039))



def russet():
    with asset("Russet",106,-88,BARK,.26) as surface:
        art.trunk([(0,-.911,0,.728),(.011,.423,0,.549),(.379,1.184,.149,.46),
              (.783,1.952,.061,.428),(.622,2.638,-.213,.327),(.935,3.396,-.418,.207),
              (1.846,4.379,-.264,.087)],17,3)
        for j in range(6):
            with at(yaw=j*2.39):
                art.trunk([(.037,1.267,.128,.21),(.119,.342,.478,.197),(-.06,.062,.784,.168),
                           (.149,-.147,1.631,.044)],7,2)
                if j%2==0:
                    art.moss([(.071,.061,1.048,.043),(.074,.224,.848,.173),
                              (.138,.434,.623,.132),(.318,1.343,.388,.031)],steps=3)
        # Trained, spreading branches cast shade over the wall. Fruit hangs
        # from short under-sprays, never scattered on a sphere.
        tips=[]
        for j in range(6):
            with at(.691,1.646+.189*j,-.071,yaw=j*2.39+.646):
                d=rand(2.897,4.038)
                h=1.214+rand(-.139,.711)
                art.trunk([(0,0,0,.284),(-.176,.701,.733,.225),(.238,.957,d*.531,.174),
                           (-.159,h,d*.846,.129),(.135,h+.623,d,.049)],9,3)
                for k in (-1,1):
                    end=(k*1.193,h+rand(.49,.914),d*.839)
                    chain(pick(BARKS),[(.204,.932,d*.527),(k*.64,h,d*.624),end],[.133,.088,.027],7)
                    with surface(LIME):
                        r=rand(1.082,1.493)
                        panicle(end,r,pick(PIPPIN),11)
                        tips.append((j,end,r))
                with surface(LIME):
                    panicle((.118,h+.654,d),1.288,pick(PIPPIN),10)
                    panicle((-.26,h+.796,d*.557),1.366,pick(PIPPIN),12)
                for k in (-1,0,1):
                    z=d*(1 if not k else .86)
                    p=V((k*1.193,h+.613,z))
                    a=p+V((.129,-.651,.63))
                    chain('593820',[p,p.lerp(a,.51)+V((.15,.023,.12)),a],[.043,.037,.021],4)
                    leaf_litter(a,.482,PIPPIN,6)
                    for i in range(2 if (j+k)%3 else 3):
                        x,y,z=a+V((.245*(i-1),-.137-.058*i,.234*sin(2.23*i)))
                        apple(x,y,z,rand(.118,.182))
        panicle((1.197,4.927,.146),2.059,'b9c534',19)
        panicle((-.487,4.464,-.261),1.693,'95b127',14)
        panicle((.261,5.231,-.184),1.42,'afbc2e',13)
        with surface(LIME):
            for j,end,r in tips:
                with at(.691,1.646+.189*j,-.071,yaw=j*2.39+.646):
                    pippin_spray(end,r)


def basket(detail=True):
    loft('a8662d',[(0,0,0,.32,.32),(0,.369,0,.411,.411),(0,.556,0,.401,.401)],12,.047)
    for i in range(11):
        a=tau*i/11
        rod('80401d',(.319*sin(a),.024,.319*cos(a)),(.407*sin(a),.567,.407*cos(a)),.023,n=4)
    for i in range(8):
        r=.359+.0091*i
        loft('da9c48' if i%2 else 'b47737',[(0,.066*i+.037,0,r,r),(0,.066*i+.079,0,r,r)],12)
    loft('543221',[(0,.528,0,.42,.42),(0,.542,0,.398,.398)],13)
    for i in range(12):
        t=i*2.39
        d=.313*sqrt((i+.3)/12)
        apple(d*sin(t),.633-.234*d,d*cos(t),rand(.092,.123),i%4==0 and detail)
    for i in range(3):
        a=i*tau/3
        apple(.131*sin(a),.764,.12*cos(a),.104,detail)


def wheel():
    # Open hub, 12 spokes, segmented felloes and narrow steel tyre.
    for j in range(12):
        a=j*tau/12
        u=a+tau/12
        arc(pick(OAK),0,0,0,.751,.134,.176,a+.003,u-.003,3)
        arc(IRON,0,0,0,.827,.052,.223,a+.001,u-.001,3)
        with at(roll=a):
            rod('ab6d3e',(0,.081,0),(0,.718,0),.054,.043,5)
            pin(0,.775,.096,.026,False)
    rod('683416',(0,0,-.187),(0,0,.186),.187,.19,11)
    rod('504036',(0,0,.136),(0,0,.193),.181,.194,11)
    rod('a96837',(0,0,.191),(0,0,.229),.134,.115,9)
    pin(0,0,.246,.063,False)


def produce():
    with asset("Windfalls",112,-89,WOOD,.108):
        basket()
    with asset("CiderCart",116,-89,WOOD,.161):
        plank(FIR,0,.791,0,.224,.214,2.43)
        for k in (-1,1):
            with at(0,.857,k*1.097,yaw=pi if k<0 else 0):
                wheel()
            plank(FIR,.784,.813,k*.604,5.211,.176,.143,.024)
            plank('855536',3.371,.816,k*.604,.236,.195,.184,.023)
            for i in range(4):
                plank(pick(OAK),-.121,1.23+.151*i,.882*k,3.153,.146,.119,.012)
            for a in (-1,1):
                plank('75421e',1.46*a-.111,1.484,.939*k,.127,.957,.128,.018)
                pin(1.46*a-.111,1.354,k*.997,.042,False)
            beam(DARK,(1.163,.904,.617*k),(1.386,.021,.63*k),.119)
        for i in range(8):
            plank(pick(OAK),-.121,1.032,(i-3.5)*.216,3.167,.17,.211)
        for i in range(4):
            plank(pick(OAK),-1.639,1.23+.154*i,0,.144,.146,1.823,.017)
        for k in (-1,1):
            with at(.553,1.124,k*.432,scale=1.04):
                basket(False)
            with at(-.372,1.123,.43*k,scale=.872):
                parcel(0,0,0,1.42)
                parcel(.033,.447,.127,1.33,.16)
        # Oilcloth draped over the back half of the cart, in alternating folds.
        b.lookup.clear()
        for i in range(9):
            x=-1.783+.225*i
            h=.061*cos(i*pi)
            row=[(x,y+h,z) for z,y in [(-1.04,1.22),(-.938,1.813),(-.697,2.146),
                  (-.279,2.34),(.093,2.366),(.693,2.193),(.938,1.751),(1.016,1.37)]]
            if i:
                for j in range(1,len(row)):
                    polygon(pick(('ecd099','dfba89','f1d49b')),prev[j-1],prev[j],row[j],row[j-1])
            if i in (0,4,8):
                chain('7e4c2b',row,[.029]*len(row),5)
            prev=row
        for i in range(4):
            arc('d39854',.584+i*.024,1.06,1.057+i*.028,.287+i*.023,.034,.034,.043,tau-.034,18)
        plank(BLUE,.406,1.714,.066,.829,.466,.633,.032)
        for x in (.191,.622):plank('db993f',x,1.71,.067,.039,.488,.656)
        pin(.409,1.724,.387,.063)


def bell():
    # The pivot is the yoke pin. A returning inner skin leaves an actual
    # hollow mouth, important from the arched passage under both towers.
    with asset("Peal",114,-96,STONE,.09):
        n=27
        b.lookup.clear()
        for i,(h,r,c) in enumerate(((0,.118,IRON),(-.113,.159,IRON),
                (-.148,.311,'9b6128'),(-.186,.321,LIGHT),(-.223,.294,GOLD),
                (-.298,.354,'bd7830'),(-.584,.387,'916034'),(-.722,.433,'b57832'),
                (-.774,.472,'d68a36'),(-.809,.484,'7e4920'),(-.839,.519,'e3a238'),
                (-.942,.619,'c78732'),(-.982,.666,LIGHT),(-1.041,.642,'c78939'),
                (-1.015,.549,'72401c'),(-.809,.394,'5f3422'),(-.31,.27,'542a1b'))):
            row=[V((sin(tau*j/n)*r,h,cos(tau*j/n)*r)) for j in range(n)]
            if i:
                for j,q in enumerate(row):
                    tint=rgb(c,.973+.176*sin(j*1.526)+.071*cos(j*.618))
                    polygon(tint,row[j-1],q,prev[j],prev[j-1])
            else:polygon(c,*row)
            prev=row
        polygon('48261d',*reversed(row))
        rod(IRON,(0,-.224,0),(0,-1.167,0),.052,n=8)
        b.oval('763813',0,-1.083,0,.114,.139,.114,9)
        for i in range(4):
            with at(yaw=i*pi/2):
                crest(0,-.504,.386,.283)
                diamond(LIGHT,0,-.858,.541,.041)
                for k in (-1,1):
                    diamond(GOLD,k*.127,-.723,.433,.026)


def gutter(width,half,y,rise,tiles,tilew,colors=BRICK):
    for k in (-1,1):
        for j in range(tiles):
            def point(x,t,lift=0):
                return V((x,y+rise*(1-t)+lift-.124*sin(pi*t),k*half*t))
            a,j1=j/tiles,(j+1)/tiles
            polygon('743b2a',point(-width,a,-.117),point(width,a,-.117),
                    point(width,j1,-.117),point(-width,j1,-.117))
            n=tilew+j%2
            for i in range(n):
                w=width*2/n
                x=-width+i*w
                t=j1+rand(.031,.084)
                roof_course(point(x,a),point(x+w+.006,a),point(x+w+.006,t,.073),
                            point(x,t,.071),pick(colors),.078)
            for s in (-1,1):
                beam('8d5227',point(s*width,a,-.086),point(s*width,j1,-.086),.199)
        plank('64341e',0,y-.139,half*k,2*width,.237,.179,.012)
        plank('c48245',0,y-.062,half*k,2*width+.033,.053,.213)
        for i in range(tilew//2):
            x=-width+(i*2+1)*width*2/tilew
            beam('7d4227',(x,y+.216,(half-.583)*k),(x,y-.343,(half+.094)*k),.162)
    for i in range(tilew):
        x=-width+i*2*width/tilew
        rod(pick(colors),(x,y+rise+.108,0),(x+2*width/tilew+.02,y+rise+.108,0),.174,.137,8)


def arch_stones(r,base,depth,w,parts,colors=SAND):
    for j in range(parts):
        def p(a,h):
            t=pi*a/parts
            return cos(t)*h,base+sin(t)*h
        h=r+w+(.109 if j==parts//2 else 0)
        hewn(pick(colors),[p(j+.023,r),p(j+.036,h),p(j+.971,h),p(j+.983,r)],depth,.027)


def carriage_gate():
    with asset("PostHouse",126,-99,WOOD,.239) as surface:
        for k in (-1,1):
            # Two real stone piers and a face of alternating quoin blocks.
            with surface(STONE),at(4.24*k):
                plank('d8bc99',0,1.796,0,2.184,5.118,3.319)
                plank('99846b',0,-.193,0,2.321,1.211,3.481,.071)
                for i in range(8):
                    y=.362+i*.508
                    u=.673+(i%2)*.347
                    for a in (-1,1):
                        plank(pick(SAND),-k*(1.12-.5*u),y,1.582*a,u,.503,.479,.054)
                        plank(pick(SAND),k*(1.127-.34*u),y,1.588*a,u*.65,.504,.372,.043)
                        plank(pick(SAND),-k*1.041,y,.631*a,.192,.502,1.329,.039)
                for y,w,d in ((.121,2.403,.29),(2.766,2.37,.237),(4.208,2.458,.321)):
                    plank(pick(SAND),0,y,0,w,d,3.716,.04)
                plank('9a6332',0,4.409,0,2.683,.282,3.879,.052)
        # Repeated laminated braces, rows of exposed joists and dovetails.
        for j in range(5):
            z=-1.9+j*.95
            plank('683519',0,4.502,z,11.02,.246,.31,.021)
            for k in (-1,1):
                knots=[(k*3.166,2.561,z,.177),(k*2.85,3.281,z,.18),(k*2.19,3.914,z,.191),
                       (k*1.293,4.327,z,.167),(0,4.452,z,.154)]
                art.tendril('8b5029',knots,8,3)
                for i in range(4):
                    x=k*(1.44+.46*i)
                    y=4.324-.21*i-.055*i*i
                    plank(pick(OAK),x,(4.5+y)/2,z,.149,4.661-y,.246)
                    if j==4:pin(x,y+.122,z+.146,.043,False)
            for k in (-1,1):
                plank('834429',k*3.218,3.47,z,.243,1.91,.331,.014)
        for i in range(16):
            plank(pick(OAK),-3.114+.421*i,4.689,0,.411,.208,4.017)
        plank('f2d293',0,5.439,0,10.837,1.534,3.587)
        for k in (-1,1):
            with at(yaw=0 if k==1 else pi):
                for i in range(-4,5):
                    plank(pick(OAK),i*1.332,5.456,1.813,.162,1.912,.173,.013)
                for y in (4.693,6.21):
                    plank('734123',0,y,1.876,11.393,.216,.269,.019)
                    plank('b97a45',0,y+.056,2.021,11.347,.051,.056)
                for a in (-1,1):
                    beam('724022',(a*3.961,4.712,1.829),(a*2.621,6.099,1.829),.133)
                    art.window(a*1.674,5.482,1.881,.828,False)
                # Indigo silk front, wood reverse, wing emblem over the bell.
                plank(BLUE,0,5.443,2.019,1.716,1.443,.157,.021)
                for a in (-1,1):
                    plank(BRASS,.85*a,5.449,2.08,.079,1.511,.082)
                    plank(GOLD,0,5.448+.709*a,2.115,1.788,.047,.084)
                crest(0,5.538,2.133,.888)
                for i in range(3):
                    diamond(LIGHT,(-1+i)*.546,4.913,2.134,.034)
        for k in (-1,1):
            with at(k*5.42,0,0,yaw=k*pi/2):
                relief('e6bd88',[(-1.816,6.092),(1.816,6.092),(0,7.939)],0,.148)
                for s in (-1,1):
                    plank('8b5229',s*1.723,5.441,.061,.18,1.716,.188)
                    beam('753b1a',(0,4.793,.08),(s*1.698,6.116,.08),.177)
                art.window(0,5.531,.142,.771,False)
        gutter(5.87,2.519,6.269,1.964,7,24)
        for k in (-1,1):
            with at(k*4.116,0,1.977):
                plank('d9af7a',0,5.601,0,1.904,1.788,.874)
                relief('f5da99',[(-1.031,6.409),(1.031,6.409),(0,7.524)],.422,.144)
                for s in (-1,1):
                    beam('814221',(0,7.612,.541),(s*1.213,6.169,.547),.146)
                    plank('92532b',s*.887,5.602,.528,.141,1.792,.161,.014)
                art.window(0,5.593,.574,.858,k<0)
                with at(0,0,-.453):
                    art.roof(2.713,2.563,6.144,1.497,4,5)
                for i in range(3):
                    b.vine(k*.831+.144*i,4.724,.047,rand(1.411,2.761),.938)
        # Locking letter hatch, stone lintel and a red wax seal.
        x,z=4.084,1.847
        plank('53331f',x,1.466,z,1.117,1.131,.219,.044)
        plank('251f25',x,1.489,z+.132,.845,.87,.073)
        for i in range(3):
            plank(pick(SAND),x+(.396*i-.396),2.111,z,.391,.216,.328,.017)
        plank('cca473',x,.836,z,1.231,.162,.437,.028)
        rod(BRASS,(5.041,2.09,1.77),(5.041,2.09,2.157),.047,n=7)
        rod(BRASS,(5.041,2.07,2.143),(5.041,2.17,2.143),.048,.074,7)
        parcel(x,1.037,z+.137,1.344)
        with at(0,0,.317):
            plank(DARK,0,4.214,0,1.571,.222,.288,.019)
            for k in (-1,1):plank(IRON,k*.541,4.363,0,.086,.557,.335)
        for k in range(2):
            art.tendril('c5995d',[(.511+k*.017,4.171,.317,.037),(.632,3.46,.448,.027),
               (.582,2.861,.437,.024),(.674,2.613,.416,.024)],5,3)
        rod(BRASS,(.65,2.641,.439),(.65,2.427,.439),.069,.107,8)

    with asset("PostGable",134,-101,STONE,.196):
        # Stone bell-cote, wing vane and chimney sit across the ridge.
        with at(-2.024,7.878,0):
            for k in (-1,1):
                for i in range(3):
                    plank(pick(SAND),k*.679,.29+.419*i,0,.437,.419,.906,.039)
                plank('ad8b65',k*.679,1.212,0,.563,.175,.99,.028)
            arch_stones(.516,1.326,.409,.354,9)
            for k in (-1,1):
                beam('924f2a',(0,2.441,0),(1.112*k,1.842,0),.179)
                with at(0,2.427,0,yaw=pi if k<0 else 0,roll=-.47):
                    art.shingles(1.338,1.281,3,3)
            plank('643620',0,1.415,0,1.252,.133,.137)
        rod('534033',(2.785,8.252,0),(2.785,9.614,0),.044,.027,7)
        crest(2.785,9.112,0,.89)
        rod('875431',(2.057,8.784,0),(3.534,8.784,0),.037,n=5)
        for j in range(6):
            plank(pick(SAND),4.193,7.244+.357*j,-.973,.763,.348,.636,.034)
        plank('84563a',4.193,9.226,-.973,.934,.233,.797,.033)


def approach():
    with asset("Drystone",143,-88,STONE,.153):
        plank('756650',0,.24,0,3.911,1.386,.662)
        for j in range(3):
            n=4 if j%2 else 5
            edge=-1.988
            for i in range(n):
                end=-1.983+(i+1)*3.957/n+(rand(-.127,.106) if i+1<n else 0)
                c=pick(('a89476','b29e88','88806d','978265','8a806b','beb19c'))
                with at((edge+end)*.5,.072+j*.332,rand(-.064,.046),
                        yaw=rand(-.065,.068),roll=rand(-.067,.064)):
                    plank(c,0,0,0,end-edge-.007,rand(.322,.359),rand(.731,.913),rand(.044,.094))
                edge=end
        for i in range(6):
            with at((i-2.5)*.663,rand(.98,1.058),rand(-.063,.073),roll=rand(-.094,.083),yaw=rand(-.107,.127)):
                plank(pick(SAND),0,0,0,.665,rand(.233,.341),rand(.896,.979),.079)
                if i%2==0:
                    clinker((-.138,.144,.412),.182)
                    clinker((.073,.089,.51),.126)
                    leaf_litter((-.27,.103,.371),.224)


# The top ring of each slab is its walking surface. Clip the corners and
# pitch the exposed faces so a shallow tread still catches a highlight.
def paver(c, w, depth, h, cap=False):
    b.lookup.clear()
    r=rand(.056,.116) if cap else rand(.027,.073)
    a,d=.5*w,.5*depth
    nick=rand(-a*.6,a*.6)
    outline=[(-a+r,d),(nick-.05,d+.012),(nick+.023,d-r*.66),(nick+.09,d+.01),
             (a-r*1.163,d),(a,d-r),(a,-d+r),(a-r,-d),(-a+r,-d),(-a,-d+r),(-a,d-r)]
    fracture=[]
    for j,(f,y) in enumerate(((.875,-h),(1,-h+.069),(1.,-r*.737),(.972,-.012),(.938,0))):
        row=[]
        for i,(x,z) in enumerate(outline):
            # Keep each chipped edge continuous through the bevel.
            q=y+rand(-.009,.014) if j<4 else y
            if j in (2,3) and i==2:
                q-=r*.37
            row.append(V((x*f+rand(-.009,.011),q,z*f+rand(-.016,.016))))
        if not j:polygon(rgb(c,.492),*reversed(row))
        else:
            for i,v in enumerate(row):
                tint=rgb(c,rand(.821,1.12)*(.41+.151*j)*(1+.09*sin(i+j)))
                polygon(tint,last[i-1],last[i],v)
                polygon(rgb(tint,1.073),v,row[i-1],last[i-1])
        last=row
        fracture.append(row[2])
    centre=V((.042,0,.018))
    for j,v in enumerate(last):
        polygon(rgb(c,rand(.913,1.064)),last[j-1],v,centre)
    if not cap and rand(0,1)<.45:
        head=fracture[-1]+V((0,.003,0))
        mid=head.lerp(centre,.504)+V((.028,.002,0))
        tip=mid.lerp(centre,.79)+V((-.041,0,-.013))
        chain('766454',[fracture[2],head,mid,tip],[.007,.012,.007,.0012],4)
        chain('988062',[mid,mid+V((.067,0,-.051)),mid+V((.184,0,-.094))],[.004,.003,.001],4)


def pippin_steps():
    slabs=('aa947d','b0997e','baa38d','d0b396','bda387','b59d87')
    edging=('998065','88745d','9a8474','887567','a3927b','aa9272')
    with asset("PippinStep",151,-88,STONE,.226) as surface:
        for i in range(11):
            with at(0,-.116*i,.307+i*.598):
                plank('725845',0,-.284,0,2.77,.361,.683)
                cuts=[-1.337,rand(-.61,.632),1.337] if i%4!=3 else [
                    -1.337,rand(-.77,-.286),rand(.29,.622),1.337]
                for a,d in zip(cuts,cuts[1:]):
                    with at((a+d)/2,rand(-.012,.013),rand(-.021,.014),roll=rand(-.017,.017)):
                        paver(pick(slabs),d-a-.007,.691,.275)
                for k in (-1,1):
                    h=.181+rand(-.097,.142)
                    with at(rand(1.502,1.582)*k,h,.008,roll=k*rand(-.177,.124),
                            yaw=rand(-.117,.106),pitch=rand(-.069,.186)):
                        paver(pick(edging),rand(.464,.608),rand(.627,.759),h+.46,True)
                        with surface(LIME):
                            if (k+i)%3:
                                clinker((-.121*k,.011,.147),rand(.093,.17))
                                clinker((-.207*k,-.05,-.103),.122)
                                leaf_litter((-.27*k,-.01,-.119),.191,n=5)
                            if (i-k)%4==2:
                                clinker((-.236*k,.074,.049),.111)
                    with surface(LIME):
                        x=k*rand(.981,1.284)
                        if (i+k)%3!=0:
                            leaf_litter((x,.023,-.163),.139,('c3bd42','849819','d8a53d'),5)
                            for j in range(3):
                                tip=x+rand(-.137,.129)
                                leafblade(pick(PIPPIN),(x,0,-.172),(tip,rand(.081,.314),-.051),
                                          .024,(1,-.221,.237),(.014,.041,.018))
                        for j in range((i+k)%4):
                            with at(k*rand(.598,1.291),.024,rand(-.157,.279),yaw=rand(-2,3.8)):
                                leafblade(pick(('cf7a1a','e89e24','b87b2e','c5a51d')),
                                          (-.063,.0,0),(.086,.004,.046),.042,(0,.074,1),(0,.018,.006))



def build():
    b.group("16 · The orchard wall")
    russet()
    produce()
    bell()
    carriage_gate()
    approach()
    pippin_steps()
