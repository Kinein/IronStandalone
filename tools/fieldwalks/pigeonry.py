"""North road. One bay of the pigeon loft repeats eight times around
an accessible room. The sign and its vane use the same feather as the gate.
"""
from math import sin, cos, tan, pi, tau, sqrt
import build as b
import studies as art
from build import (at, V, rgb, plank, beam, loft, rod, relief, chain, diamond,
                   join, polygon, leafblade, rand, pick)
from horizons import hewn, asset
from studies import WOOD, STONE, LIME, BARK, arc, crest, pin, study
from waymarks import (OAK, DARK, FIR, GOLD, LIGHT, BRASS, IRON, BLUE, SAND, PIPPIN,
                       panicle, parcel, roof_course)
from posthouse import arch_stones, BRICK


def arrow_post():
    with asset("HighRoad",180,-114,WOOD,.142) as surface:
        with surface(STONE):
            plank('857668',0,-.116,0,.531,.991,.521,.063)
            plank('baa280',0,.323,0,.608,.174,.548,.019)
        plank('663921',0,1.793,0,.279,3.376,.249,.023)
        plank('b3753f',-.028,1.778,.131,.126,3.15,.016)
        for h in (.501,1.046,2.526,3.261,3.427):
            plank(BRASS,0,h,0,.349,.144,.329,.017)
            plank(GOLD,0,h+.062,0,.373,.027,.341,.007)
            for s in (-1,1):
                pin(s*.087,h,.177,.019)
        for k in (-1,1):
            with at(y=2.791 if k>0 else 3.147,yaw=.187*k):
                shape=[(.082*k,-.172),(1.142*k,-.172),(1.42*k,0),(1.142*k,.172),(.082*k,.172)]
                relief(FIR,shape,.157,.128)
                relief('c78939',[(x,y*.931) for x,y in shape],.228,.04)
                relief('754128',[(x*.958,y*.838) for x,y in shape],.248,.064)
                for i in [0,1,2]:
                    for s in [-1,1]:
                        x0=k*(.43+.207*i)
                        shape=[(x0,0),(x0-.072*k,.102*s),(x0+.011*k,.097*s),(x0+.115*k,0)]
                        relief(GOLD,shape,.289,.016)
                plank(GOLD,k*.762,0,.302,.741,.021,.022)
                diamond(LIGHT,1.134*k,0,.304,.047)
        plank(DARK,-.381,2.846,0,.817,.139,.111,.019)
        arc(IRON,-.73,2.704,0,.101,.023,.047,1.618,tau+1.493,10)
        beam(BRASS,(.114,2.526,0),(.936,2.526,0),.064)
        b.oval(GOLD,.943,2.526,0,.087,.07,.07)
        with at(.564,2.481,0):
            cloth=[(-.292,.014),(-.292,-.812),(0,-1.053),(.292,-.812),(.292,.014)]
            relief(GOLD,cloth,0,.048)
            relief('143772',[(x*.917,y*.929) for x,y in cloth],.003,.064)
            crest(0,-.417,.058,.263)
            for k in (-1,1):
                for i in range(3):
                    diamond(GOLD,k*(.074+i*.049),-.736+i*.069,.053,.027)
        crest(0,3.639,.047,.481)
        b.oval(GOLD,0,3.579,.051,.157,.161,.141,9)


def pigeon_loft():
    with asset("Dovecote",185,-132,WOOD,.201) as surface:
        angle=pi/8
        R=3.074
        D=R*tan(angle)
        for j in range(8):
            with at(yaw=j*tau/8):
                with surface(LIME):
                    if j:
                        plank('e8c592',0,1.576,R-.173,D*2+.01,4.071,.357)
                    else:
                        for k in [-1,1]:
                            plank('d0a774',k*1.141,1.209,R-.176,.311,3.417,.374)
                        plank('eccda2',0,3.211,R-.167,2*D,.781,.38)
                        for i in range(8):
                            x,U=(i-4)*.269,(i-3)*.269
                            h=lambda u:1.946+sqrt(max(0,1.062**2-u*u))
                            with at(z=R-.176):
                                relief('ebc498',[(x,h(x)),(U,h(U)),(U,3.331),(x,3.331)],0,.338)
                with surface(STONE):
                    if j:
                        for i in range(4):
                            p=rand(-.57,.557)
                            for a,d in [(-D,p),(p,D)]:
                                plank(pick(SAND),.5*(a+d),i*.339-.146,R-.053,d-a-.007,.337,.332,.041)
                    else:
                        with at(z=R-.069):
                            arch_stones(1.048,1.904,.311,.329,11)
                            for k in [-1,1]:
                                for i in range(6):
                                    plank(pick(SAND),1.179*k,i*.339+.019,0,.282,.338,.662,.043)
                                plank('8d5327',k*.998,1.046,-.104,.147,2.107,.561,.017)
                # Recessed pigeon holes in the lime-finished upper drum.
                plank('c9a677',0,4.318,R-.294,D*2+.027,1.548,.327)
                for k in [-1,1]:
                    for i in range(2):
                        with at(k*.543,3.942+i*.553,R-.071):
                            outline=[(-.21,-.162),(.21,-.162),(.21,.036),(.136,.194),(0,.243),(-.141,.186),(-.21,.028)]
                            relief('6a3d23',outline,0,.174)
                            relief('322122',[(u*.798,v*.837) for u,v in outline],.091,.027)
                            plank('edcca1',0,-.191,.094,.78,.081,.423,.014)
                for h in (3.611,4.997):
                    plank('8c5529',0,h,R-.094,D*2+.211,.191,.421,.024)
                for x in (-D,0):
                    plank('794427',x,4.314,R,.163,1.379,.199,.018)
                    for k in [-1,1]:
                        beam('825029',(x,4.553,R+.013),(x+.418*k,4.958,R+.04),.088)
                # Gold bunting between pins, folded hem along each swag.
                b.lookup.clear()
                for i in range(11):
                    t=i/10
                    y=3.592-.378*sin(t*pi)
                    row=[(D*(2*t-1),y-d,R+.167+.031*sin(d*39)) for d in (0,.081,.182,.266)]
                    if i:
                        for n,c in enumerate(('ffde68','dda22a','b9651b')):
                            polygon(c,prev[n],row[n],row[n+1],prev[n+1])
                    prev=row
                pin(D,3.477,R+.182,.109)
                for k in (-1,1):
                    relief(GOLD,[(D,3.427),(D+.239*k,2.842),(D+.067*k,2.879)],R+.161,.057)
                # Overhanging shingles follow the shallow, concave roof.
                for i in range(8):
                    def q(t,u):
                        r=.151+3.478*t
                        return V((r*tan(angle)*u,7.722-2.484*t-.267*sin(pi*t),r))
                    t,T=i/8,(i+1)/8
                    polygon('754421',q(t,-1),q(t,1),q(T,1),q(T,-1))
                    n=i+2
                    for k in range(n):
                        u,v=2*k/n-1,2*(k+1)/n-1
                        off=V((0,.086,0))
                        roof_course(q(t,u)+off,q(t,v)+off,q(T+.017,v)+off*1.681,q(T+.017,u)+off*1.769,
                                    pick(BRICK),.106)
                    rod('a33e1b',q(t,1)+V((0,.141,0)),q(T+.027,1)+V((0,.141,0)),.094,.12,7)
                plank('8b4e23',0,5.171,3.434,2.936,.18,.333)
                if j in (1,3,6,7):
                    for i in range(3):
                        b.vine(rand(-1.233,.401),3.347,R+.208,rand(1.278,2.462),1.17)
        loft(GOLD,[(0,7.708,0,.443,.443),(0,7.891,0,.243,.243),(0,7.937,0,.144,.144)],11)
        rod(BRASS,(0,7.667,0),(0,8.767,0),.062,n=7)
        rod(GOLD,(-.816,8.134,0),(.521,8.134,0),.047,n=6)
        diamond(GOLD,-.77,8.143,0,.112)
        for j in range(3):
            art.feather(0,8.501+.126*j,0,-1,.456+.236*j,.184+.131*j,.112)
        b.oval(GOLD,0,8.491,0,.148,.156,.162,8)
        # Inside the drum. A wall rack, dispatch docket, spare pull cord
        # and a glowing row of clerestory slits above the rafters.
        for j in range(8):
            with at(yaw=j*tau/8):
                plank('754120',D,1.814,2.714,.209,3.769,.176,.02)
                plank('815330',0,3.491,2.668,2.713,.191,.23,.012)
                for k in [-1,1]:
                    beam('754124',(k*1.117,2.809,2.717),(k*.531,3.468,2.709),.13)
                    plank('fff1a6',k*.553,4.134,2.591,.257,.584,.054)
                if j:
                    for y in (.287,1.026):
                        plank('874a26',0,y,2.621,2.389,.106,.166)
                    for k in range(8):
                        plank(pick(OAK),(k-3.5)*.281,.642,2.691,.271,.738,.071)
                if j in (2,4,6):
                    for y in (1.483,2.264):
                        plank(pick(OAK),0,y,2.537,2.177,.081,.38,.012)
                        for k in [-1,1]:
                            beam('79411f',(k*.863,y-.247,2.669),(k*.863,y-.039,2.396),.063)
                    for i in range(4):
                        x=(i-1.5)*.49
                        if j==4 and i<2:continue
                        parcel(x,1.542,2.541,.716,.21*i)
                        if i%2:parcel(x,1.775,2.522,.617,-.233)
                        for q in range(3):
                            with at(x+.105*(q-1),2.323,2.487,roll=.1*(q-1)):
                                rod('edca8d',(0,0,.091),(0,.372+.03*q,-.122),.066,n=6)
                                rod('b5341c',(0,.123,.02),(0,.176,-.007),.071,n=6)
                if j==4:
                    rod(IRON,(-.793,2.299,2.711),(-.793,2.299,2.228),.042,n=7)
                    plank(BRASS,-.793,2.329,2.237,.088,.131,.079)
                if j in [1,5,7]:
                    for i in range(4):
                        x=(i-1.5)*.467
                        rod('ba8345',(x,1.953,2.754),(x,2.041,2.496),.049,.061,6)
                        b.oval(BRASS,x,2.041,2.484,.072,.077,.081)
        # A folded map and the red wax match the letter at the mill.
        for i in range(3):
            with at(-.279,1.044+i*.018,-1.903,yaw=-.28+i*.097):
                plank('eed9a3',0,0,0,.591,.021,.41)
        for j in range(5):
            plank('946045',-.307,1.097,-1.981+.038*j,.394-.031*j,.012,.009)
        rod('b1281c',(-.107,1.097,-1.791),(-.107,1.126,-1.791),.046,n=7)
        rod(BRASS,(2.21,2.127,-.79),(2.548,2.183,-.993),.061,.049,7)
        for i in range(3):
            with at(2.323+i*.016,1.764+i*.067,-.912,yaw=-1.263):
                b.ring('c28a4b',0,0,0,.341,.029,15)

        # Work bench against the rear wall, visible through the door.
        for j in range(4):
            plank(pick(OAK),0,.926,-2.496+.241*j,2.998,.147,.238,.014)
            parcel(-1.107+j*.701,1.019,-2.154,.871+.111*j,.271*j)
        for k in (-1,1):
            plank('64351f',k*1.271,.396,-2.163,.23,1.103,.615)
        for i in range(7):
            plank(pick(OAK),(i-3)*.397,5.137,0,.37,.229,5.351)



def straw():
    with asset("Hayrick",194,-117,LIME,.094):
        # Bound sheaf. The stalks fan out above the two cords.
        loft('bc7423',[(0,-.061,0,.517,.532),(0,.737,0,.188,.18),
            (0,.88,0,.226,.219),(0,1.321,0,.427,.416)],9,.089)
        for i in range(32):
            with at(yaw=i*2.39):
                c=pick(('e0a92a','efb134','e09221','af5315','f4c450'))
                h=rand(1.331,1.775)
                d=rand(.196,.487)
                chain(c,[(0,rand(-.093,.037),rand(.507,.61)),(.041,.81,.206),
                         (-.045,1.12,d*.877),(.026,h,d)],[.045,.038,.042,.016],4)
                for k in (-1,1):
                    leafblade('f5b949' if i%2 else 'ffcd5b',(-.031,h-.178,d),
                              (.047*k,h+.071,d+.054),.062,(.824,0,.491))
                if i%3==0:
                    with at(.041,h-.021,d,pitch=.368):
                        loft(c,[(0,-.039,0,.038,.034),(0,.137,0,.067,.042),(0,.292,0,.016,.006)],5)
                        rod('fadc69',(0,.216,0),(0,.427,0),.009,.003,4)
        for i in range(3):
            y=.741+i*.044
            loft('a36023' if i==0 else 'df982e',[(0,y,0,.267,.267),(0,y+.031,0,.271,.27)],12)
    with asset("Spelt",196,-117,ao=0):
        for i in range(47):
            with at(rand(-1.07,1.07),0,rand(-.641,.641),yaw=i*2.391):
                h=rand(.662,1.02)
                c=pick(('d6a11e','f4c347','cca126','ba8127','f5bc38'))
                b.lookup.clear()
                for k in (-1,1):
                    polygon(c,(k*.052,-.267,0),(0,h*.661,.132),(-.029,h,.167),(0,-.228,0))
                    polygon(c,(-.031,-.117,0),(k*.139,h*.415,.062),(k*.183,h*.872,.111),(.019,.132,.007))
                polygon('ffcf5a',(-.047,h*.852,.128),(.038,h*.942,.174),(.011,h+.196,.26),(-.067,h+.124,.216))


def birch():
    # Keep the five original crown anchors. The darker paper beneath the
    # peeling bark wraps around the shaft and into the lower joints.
    with study("SilverBirch",.128,LIME):
        line=[(0,-.74,0,.471),(.087,1.722,.017,.278),(-.211,3.571,0,.224),
              (.038,6.109,.25,.159),(-.385,8.118,-.15,.082)]
        pts=list(art.path(line,6))
        b.lookup.clear()
        for j,(x,y,z,r) in enumerate(pts):
            row=[]
            for i in range(13):
                a=tau*i/13+.096*sin(.68*j)
                d=r*(1+.018*cos(1.421*j+4.13*i))
                row.append(V((x+sin(a)*d,y+rand(-.072,.068),z+cos(a)*d)))
            if j:
                for i,q in enumerate(row):
                    tint=pick(('f3e4c9','f0dfc7','eee6cf','dfd4ba','d3c8b7'))
                    polygon(tint,prev[i-1],prev[i],q,row[i-1])
            else:polygon('7e6653',*reversed(row))
            prev=row
        polygon('c9b394',*row)
        for j in range(71):
            i=int(rand(.1,22.94))
            p=pts[i].lerp(pts[i+1],rand(.183,.791))
            x,y,z,r=p
            with at(x,y,z,yaw=rand(-pi,pi),scale=r):
                c=pick(('432f2a','553f37','887262','332932'))
                a=rand(.194,.724)
                t=rand(.04,.211)
                polygon(c,(-a,.076,.858),(-.129,t,1.091),(.642,.051,.886),(.048,-t,1.122))
                if i<9:
                    polygon('ad8d65',(-a,.073,.86),(-.129,t,1.097),(.642,.062,.882),(.03,.286,1.044))
        for j in range(8):
            p=pts[10+j*3//2]
            with at(*p.xyz,yaw=2.4*j):
                art.tendril('e6d2ac',[(0,0,0,.134),(.287,.594,1.487,.105),
                             (-.12,1.194,2.268,.065),(.279,1.792,3.33,.017)],7,3)
                for k in (-1,1):
                    q=(k*.66,1.083,2.51)
                    chain('98725c',[(.213,.734,1.719),q,(k*1.14,1.137,3.143)],[.074,.042,.011],5)
                    panicle(q,.594,pick(PIPPIN),8)
                for k in range(4):
                    x=-.419+k*.271
                    chain('7c5c37',[(0,1.317,2.413),(x,.91,2.772),(x+.14,.37,2.837)],[.019,.011,.004],4)
                    for i in range(5):
                        s=(-1)**i
                        leafblade(pick(PIPPIN),(x+.019*i,.924-i*.101,2.763),
                              (x+.171*s,.666-i*.119,2.971),.067,(.782,-s*.3,.353))
        for j in range(6):
            with at(yaw=2.39*j):
                chain('b09272',[(0,.422,.192),(.088,.063,.382),(-.16,-.201,.84)],[.142,.157,.046],7)


def cottage():
    # Keep the existing 6 by 5.1 m sill and the two entrances. Stagger the
    # tiles and vary the stone lengths to break up repeating terrace houses.
    with study("Cottage",.192,WOOD) as surface:
        with surface(LIME):
            plank('efd2a2',0,1.966,0,5.984,3.124,5.082)
            relief('e6c594',[(-2.984,3.489),(2.984,3.489),(0,6.014)],0,5.057)
        with surface(STONE):
            plank("826d59",0,-.303,0,6.033,1.773,5.162)
        for k in range(4):
            front=k%2==0
            length=6 if front else 5.1
            r=length/2
            with at(yaw=k*pi/2),at(z=2.55 if front else 3):
                with surface(STONE):
                    for j in range(3):
                        x=-r
                        for i in range(5+j%2):
                            end=-r+(i+1)*length/(5+j%2)
                            if i!=4+j%2:end+=rand(-.233,.257)
                            plank(pick(SAND),.5*(x+end),j*.311-.217,.03,end-x-.013,.313,.271,.029)
                            x=end
                for x in [-r,-2.16,-.134,1.849,r]:
                    plank(pick(OAK),x,1.945,.042,.182,2.994,.166,.019)
                    for h in (.832,3.127):
                        if k==0:pin(x,h,.128,.03,False)
                for y in (.607,3.394):
                    plank('714024',0,y,.054,length+.254,.17,.228,.012)
                for s in (-1,1):
                    beam('774826',(s*(r-.06),2.419,.08),(s*(r-1.024),3.397,.084),.16)
                    beam('7f4428',(s*(r-.022),2.877,.086),(s*(r-.052),3.532,.43),.151)
                    if front:
                        beam('5b3020',(s*2.941,3.371,.136),(s*.325,5.671,.14),.19)
                        for j in range(2):
                            x=s*(.872+.677*j)
                            h=2.45-abs(x)*.833
                            plank('8a4c2b',x,3.399+h*.5,.051,.157,h,.174)
                if front:
                    art.window(0,4.341,.143,.814,False)
                    plank('784521',0,5.396,.052,.224,.929,.181)
                    diamond(BRASS,0,5.308,.179,.124)
                art.window(-1.128,1.956,.142,.893,k==0)
                if k<2:
                    plank('472718',.898,1.261,.047,1.373,2.508,.234,.019)
                    for i in range(6):
                        plank(pick(OAK),.898+(i-2.5)*.181,1.196,.181,.18,2.321,.089,.009)
                    for j in [.517,1.935]:
                        plank('47322a',.893,j,.247,1.144,.082,.051,.01)
                        for x in [.424,.734,1.353]:pin(x,j,.279,.023)
                    for u in [-1,1]:
                        plank('733a1e',.897+u*.631,1.233,.219,.147,2.452,.162,.014)
                        beam('69391f',(.897+.583*u,2.167,.219),(.897+.583*u,2.486,.731),.107)
                    with at(.899,2.61,.457,pitch=.247):
                        plank('84432a',0,0,0,1.863,.114,.926,.012)
                        for i in range(5):
                            plank(pick(BRICK),(i-2)*.372,.073,.04,.364,.096,.982,.021)
                    b.ring(BRASS,1.233,1.14,.323,.093,.027,9)
                    with surface(STONE):
                        plank('bbb097',.882,.107,.416,1.621,.208,.864,.032)
                        plank('988372',.882,-.063,.781,1.859,.193,.618,.035)
                else:
                    art.window(.974,1.952,.144,.882,False)
                if k==3:
                    for i in range(3):
                        b.vine(r-.206*i,3.481,.207,rand(1.151,2.492),1.02)
        # A small attic window over the long side, under an overhanging verge.
        with surface(STONE):
            art.roof(6.878,6.262,3.421,2.899,9,12)
        with at(1.863,0,.319,yaw=pi/2):
            plank('e1b481',0,4.859,-.31,1.613,1.191,1.363)
            relief('e7c495',[(-.841,5.399),(.841,5.399),(0,6.214)],-.279,1.389)
            art.window(0,4.956,.434,.695,False)
            for x in [-.722,.722]:plank('81462a',x,4.942,.432,.141,1.268,.161)
            with surface(STONE):art.roof(2.094,1.827,5.387,.957,4,5)
        with surface(STONE):
            for i in range(6):
                plank(pick(SAND),-1.413,4.861+i*.331,-1.23,.719,.323,.753,.028)
            plank('caa37c',-1.413,6.673,-1.23,.926,.233,.917,.033)
            for a in [-1,1]:
                rod('8d4227',(a*.188-1.413,6.71,-1.231),(a*.188-1.413,7.028,-1.231),.164,.137,8)
                rod('603429',(a*.188-1.413,7.033,-1.231),(a*.188-1.413,7.126,-1.231),.184,n=8)



def build():
    b.group("18 · The north road")
    arrow_post()
    pigeon_loft()
    straw()
    birch()
    cottage()
