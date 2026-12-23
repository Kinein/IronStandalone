"""Aldmere · stepped limestone, torchlit battlements and the old river.

Assets are authored in game metres with Y up, Z forward. Each prop has
a local seed. Its pivot is the ground or the attachment point of its host.
"""
from math import sin, cos, pi, tau

import build as b
from build import (at, chain, loft, plank, beam, rod, relief, leafblade,
                   polygon, rand, pick, rgb, V)
import studies as art
from studies import STONE, LIME, BARK, WOOD
from horizons import asset, lancet, GRANITE

SUN=('e6c939','bfc336','d1cc45','aeba3e','f4da4c')
GREEN=('83952e','a1a737','657d32','8fa52c')
SHADE=('354e3a','435938','244e43','4a692d')
SLATE=('454773','3d5074','385078','484972','35436c','394163')


def ledge():
    # Column joints split a thick rock shelf. The talus at the base is
    # buried deep enough that a shelf can turn with the contour of a hill.
    with asset('Scarp',-18,40,STONE,.45):
        for j in range(7):
            x=(j-3)*1.307
            y=.18*cos(j*1.1)+rand(-.127,.137)
            z=rand(-.32,.414)
            with at(x,y,z,yaw=rand(-.31,.31)):
                tilt=rand(-.734,.732)
                c=pick(('79788b','777680','808190','787481','6c7085','827a83'))
                loft(c,[(tilt,-7.4,.651,1.377,2.1),(tilt*.61,-3.56,.428,1.164,1.676),
                        (tilt*.21,-1,.075,1.098,1.491),(0,-.331,.087,.94,1.282),
                        (.101,0,0,.849,1.128)],7,.133,shade=.173)
                for k in range(3):
                    h=rand(-4,-.92)
                    u=rand(-.814,.602)
                    loft(rgb(c,rand(.82,1.14)),[(u+tilt,-7.3,1.25,.78,.994),
                         (u+tilt*.59,h-1.6,1.276,.61,.725),
                         (u,h,1.31,.39,.39),(u+.15,h+.21,1.2,.187,.241)],6,.138,shade=.157)
                loft(pick(GREEN),[(.08,-.282,0,.968,1.253),(.056,.097,.012,.949,1.263),
                                   (-.117,.18,0,.63,1.03)],7,.132)
                for k in range(7):
                    u=rand(-.844,.892)
                    polygon(pick(GREEN),(u-.13,.069,1.),(u+.1,.134,1.1),
                            (u+.12,rand(-.9,-.18),1.37))
                    polygon(pick(SUN),(u,.129,1.12),(u+.121,.145,1.1),(u+.182,.34,1.23))


def spray(size,mid,high,count):
    # Broad masses in shade, small folded groups only on the light-facing edge.
    with at(scale=size):
        loft(pick(mid),[(0,-.64,0,.47,.438),(.05,-.21,0,.99,.89),(-.143,.314,0,.888,.789),
                         (-.151,.511,0,.517,.381)],7,.187,shade=.183)
        for k in range(count):
            t=k*2.39
            r=rand(.38,1.01)
            y=.647-r*.47+rand(-.137,.129)
            with at(cos(t)*r,y,sin(t)*r,yaw=-t,roll=rand(-.5,.161)):
                col=pick(high if y>.247 else mid)
                polygon(col,(-.34,.04,0),(.07,.184,-.346),(.433,.04,.055),(.091,.157,.296))
                polygon(rgb(col,.77),(.091,.157,.296),(.433,.04,.055),(.231,-.184,.34))
                for j in range(3):
                    w=.31*(j-1)
                    polygon(rgb(col,rand(.911,1.236)),(.17,.138,w*.45),
                            (.49,.12,w-.111),(.616,-.051,w+.062),(.317,.116,w+.129))


def oak():
    # The river oak and the hillside grove share their branching language.
    # Only the close tree has articulated roots and detailed subsidiary twigs.
    with b.variation("HillOak retrofit"),art.study("HillOak",.327,BARK) as surface:
        chain('62412f',[(0,-1.288,0),(-.08,.426,0),(.293,1.58,.009),
              (.075,2.29,-.081),(-.381,3.54,.12),(-.496,4.116,.13)],
              [.619,.44,.342,.312,.194,.079],7)
        for i in range(8):
            with at(yaw=i*2.39996):
                a=1.392+.245*i
                l=rand(1.569,2.42)*(1 if i<6 else .588)
                chain('684332',[(.034,a,0),(.418,a+.711,.018),(l*.72,a+.916,.12),(l,a+1.489,-.034)],
                      [.185,.163,.093,.027],5)
                with surface(LIME),at(l,a+1.625,0):
                    spray(rand(.976,1.429),SHADE if i<4 else GREEN,GREEN if i<3 else SUN,8)
    with asset("WindOak",-33,38,BARK,.327):
        art.trunk([(0,-.91,0,.756),(-.169,.43,0,.61),(.242,1.71,.057,.453),
                   (.932,2.47,-.137,.373),(1.57,3.417,.054,.217),(2.32,4.136,0,.093)],13,3)
        for i in range(7):
            with at(yaw=i*2.391):
                chain('63432c',[(0,1.423,0),(.467,.324,.114),(1.447,-.33,0)],
                      [.246,.278,.043],6)
                d=rand(1.792,3.368)
                a=1.76+.177*i
                with at(.691*cos(i*2.391),a,.691*sin(i*2.391)):
                    chain('593a2c',[(0,0,0),(.718,.331,.038),(1.423,.411,.016),
                          (.79*d,.638,-.118),(d,1.311,.123)],[.237,.227,.188,.115,.039],8)
                    for k in [-1,1]:
                        chain('593e33',[(1.28,.431,.04),(1.738,.976,k*.754),
                               (.71*d,1.344,k*1.229)],[.121,.072,.036],6)
                        with at(.736*d,1.412,k*1.11):
                            spray(.841,GREEN if i>2 else SHADE,SUN if i>1 else GREEN,14)
                    with at(d,1.492,.071):
                        spray(rand(1.134,1.638),GREEN if i>2 else SHADE,SUN,21)
        with at(.254,4.786,0):
            spray(1.977,GREEN,SUN,32)


def wildflowers():
    for name,x,wood in [('Meadow',-6,False),('Hemlock',-3,True)]:
        with asset(name,x,40,ao=0):
            for i in range(24):
                u=rand(-.847,.789)
                z=rand(-.424,.436)
                with at(u,0,z,yaw=i*2.39,scale=rand(.427,1.21)):
                    for j in range(4):
                        s=(-1)**j
                        h=rand(.12,.34)
                        c=pick(GREEN if wood else SUN)
                        polygon(rgb(c,.838),(-.068,-.143,0),(.031,-.108,.019),
                                (s*.137,h*.76,.029),(s*.232,h,.163))
                    if i%2:continue
                    y=rand(.186,.394)
                    polygon('71882d',(-.024,-.061,.012),(.021,-.08,.02),(.037,y,0))
                    with at(.037,y,0,pitch=rand(.129,1.267),roll=rand(-.6,.6)):
                        col='fff5d5' if wood or i%8 else 'ffd245'
                        for j in range(5):
                            with at(yaw=j*tau/5):
                                polygon(col,(-.012,0,0),(.018,0,0),(.026,.028,.065),(-.022,.03,.068))
                        polygon('e38815',(-.03,.024,-.027),(0,.021,.036),(.031,.024,-.017))
    with asset('Hedgerow',2,40,ao=.124):
        for j in range(5):
            with at(.527*(j-2),.247+.18*sin(j),rand(-.26,.162)):
                spray(rand(.548,.816),SHADE,GREEN,11)


def chapel_roof(r,h):
    # Steep, tiled eight sided roof. Each row hangs over the one below.
    for j in range(8):
        top=(j+1)/8
        w=r*(1-j/8)
        loft(pick(SLATE),[(0,j*h/8-.11,0,w+.178,w+.178),
            (0,j*h/8,0,w+.174,w+.174),(0,top*h,0,w-.114*r,w-.114*r)],8,phase=pi/8)
    rod('c6842e',(0,h-.19,0),(0,h+.89,0),.087,.041)
    b.oval('ffcb54',0,h+.436,0,.187,.245,.187)


def palace():
    # The upper ward has a tall square donjon flanked by four stair turrets.
    # It shares the gatehouse heraldry, with longer bays and doubled corbels.
    with asset('Donjon',17,39,STONE,.484):
        plank('897887',0,6.2,0,9.82,24.4,9.82,.118)
        for h,w in [(.41,10.48),(4.873,10.16),(11.931,10.17),(17.36,10.42),(18.28,10.88)]:
            plank('b19a95',0,h,0,w,.317,w,.053)
        for j in range(4):
            with at(yaw=j*pi/2):
                for i in range(9):
                    u=(i-4)*1.162
                    plank('8b7882',u,17.834,5.028,.511,.71,.63,.039)
                    plank('9e8d92',u,18.851,5.11,.79,1.052,.604,.042)
                    plank('bfaa96',u,19.37,5.119,.853,.152,.714,.031)
                    for k in range(2):
                        plank(pick(GRANITE),u,3.98+k*.41,4.916,1.151,.387,.146)
                for k in (-1,1):
                    for x in [1.761,3.917]:
                        u=k*x
                        plank('867584',u,5.361,5.035,.518,13.451,.581,.057)
                        plank('998586',u,4.24,5.47,.621,10.627,.778,.086)
                        with at(u,9.887,5.478,pitch=.662):
                            plank('bca698',0,0,0,.741,1.22,.64,.041)
                        for y in [1.05,4.906,9.36,11.86]:
                            plank('bca397',u,y,5.364,.742,.213,1.153,.016)
                    for y in [2.335,7.14,10.346,14.964]:
                        lancet(k*2.852,y,4.931,1.414)
                for u in [-1.238,0,1.238]:
                    lancet(u,14.947,4.955,1.493)
                for u in [-1.289,1.289]:
                    plank('ac8f84',u,8.339,4.982,.133,6.663,.32)
                with at(0,11.373,5.265,scale=1.521):
                    relief('892335',[(-.815,0),(.815,0),(.815,-3.837),(0,-4.547),(-.815,-3.837)],0,.084)
                    art.crest(0,-1.774,.087,1.218)
                    rod('986120',(-.973,0,.045),(.973,0,.045),.068)
                    for k in [-1,1]:
                        beam('ffb748',(.809*k,-3.837,.036),(0,-4.548,.036),.081)
                # Five-sided corner shafts project beyond both wall faces.
                with at(4.777,0,4.781):
                    loft('8b7989',[(0,-4,0,1.036,1.036),(0,10,0,.903,.903),
                         (0,15.148,0,.994,.994),(0,16.016,0,1.217,1.217)],8,phase=pi/8)
                    for k in range(4):
                        with at(yaw=k*pi/2):
                            lancet(0,13.272,.929,.71)
                    with at(y=16.072):chapel_roof(1.387,5.87)
        # Lantern above the battlements. The staircase roofs at its
        # corners stay narrow, so the clerestory reads across the valley.
        with at(y=18.329):
            loft('827083',[(0,0,0,4.157,4.157),(0,1.93,0,3.789,3.789),
                           (0,3.52,0,3.819,3.819)],8,phase=pi/8)
            for i in range(8):
                with at(yaw=i*pi/4):
                    for k in (-1,1):
                        lancet(k*.653,2.127,3.517,1.32,i%3!=1 or k>0)
                    plank('b8a396',1.486,1.814,3.552,.346,3.411,.326,.043)
                    plank('5d5060',1.486,3.248,3.652,.447,.174,.47,.031)
                    plank('b9a499',0,3.619,3.519,3.384,.386,.682,.041)
                    # A dormer with a copper cap rises out of each alternate pitch.
                    if i%2==0:
                        relief('8b7681',[(-.85,3.68),(.85,3.68),(.85,4.99),(0,6.193),
                                         (-.85,4.99)],3.334,.951)
                        lancet(0,4.793,3.811,1.04)
                        for k in (-1,1):
                            beam('d0964e',(0,6.211,3.917),(.976*k,4.865,3.917),.147)
            with at(y=3.88):
                chapel_roof(4.082,7.236)
                for j in range(8):
                    with at(yaw=j*pi/4+pi/8):
                        rod('bc8443',(0,0,4.204),(0,7.25,.148),.073,.028,n=5)
                for j in (0,1,2):
                    h=5.822+j*.612
                    w=(7.61-h)*.621
                    loft('d69846',[(0,h,0,w,w),(0,h+.128,0,w*.946,w*.946)],8,phase=pi/8)
        with at(y=29.782,scale=1.69):
            rod('603b25',(0,0,0),(0,3.236,0),.067)
            for i in range(12):
                def flag(t,v):
                    return 2.71*t-.461*v*sin(pi*t),3.207-.813*v+.134*sin(t*7),.284*sin(t*8)
                polygon('b33043',flag(i/12,0),flag((i+1)/12,0),flag((i+1)/12,1),flag(i/12,1))
    with asset('BellSpire',28,40,STONE,.262):
        loft('7e7082',[(0,-4.9,0,2.1,2.1),(0,.251,0,1.96,1.96),(0,7.41,0,1.65,1.65),
             (0,8.168,0,2.057,2.057),(0,11.581,0,2.05,2.05)],8,phase=pi/8)
        for h,r in [(1.394,2.05),(7.643,1.98),(8.163,2.156),(11.016,2.254),(11.721,2.36)]:
            loft('b59986',[(0,h-.18,0,r-.121,r-.121),(0,h,0,r,r),(0,h+.087,0,r,r)],8,phase=pi/8)
        for k in range(8):
            with at(yaw=k*pi/4):
                lancet(0,9.522,1.907,1.226,k!=2)
                plank('978292',-.661,9.586,1.936,.199,2.804,.241)
                plank('403449',0,4.853,1.713,.167,.791,.061)
        with at(y=11.757):chapel_roof(2.346,5.336)
    with asset('Mantlet',37,41,STONE,.321):
        # A long sloped exterior buttress with iron braziers and gilt brackets.
        for s in [-1,1]:
            with at(s*1.418,0,1.886):
                plank('85707b',0,1.264,0,.519,6.392,.83,.053)
                for j in range(7):
                    plank(pick(GRANITE),0,.559*j,.485,.512,.55,.215,.026)
                for y in [.151,1.166,3.689]:
                    plank('af9684',0,y,.128,.666,.184,1.146,.036)
                with at(0,4.149,.148,pitch=.784):
                    plank('ba9f86',0,0,0,.596,1.255,.428,.071)
                beam('42303b',(0,.43,.524),(0,1.113,1.154),.103)
                loft('45303a',[(0,.91,1.09,.117,.117),(0,1.236,1.09,.36,.36),
                                 (0,1.315,1.09,.342,.342)],8)
                for j in range(5):
                    with at(sin(j*2.4)*.154,1.284,1.09+cos(j*2.4)*.156):
                        loft('ffb533',[(0,0,0,.145,.145),(.037,.193,0,.107,.101),
                             (.107,rand(.351,.669),0,.014,.017)],5,.202)
    with asset('SlateDormer',43,40,WOOD,.199):
        relief('9e7251',[(-.741,-.77),(.741,-.77),(.741,.211),(0,1.02),(-.741,.211)],-.524,1.107)
        for s in (-1,1):
            with at(.428*s,.661,-.547,roll=-s*.817):
                for j in range(4):
                    plank(pick(SLATE),s*(j-1.5)*.321,.036,0,.359,.104,1.653)
                plank('815038',0,0,.834,1.386,.163,.167,.021)
            plank('51343a',s*.586,-.19,.112,.121,1.051,.131)
        lancet(0,-.074,.042,.955)
        plank('5f3c35',0,-.714,.131,1.693,.163,.316,.022)


def merchants():
    with asset('PosyBox',49,40,WOOD,.115):
        plank('553929',0,.055,0,1.25,.214,.328,.016)
        for s in [-1,1]:
            plank('a9713e',0,.171,s*.166,1.312,.064,.043)
            plank('93613a',0,.033,s*.166,1.28,.116,.032)
            plank('533436',s*.472,.032,.188,.052,.283,.061)
        for j in range(21):
            x=rand(-.61,.61)
            with at(x,.181,rand(-.128,.128),yaw=j*2.4):
                for i in [-1,1]:
                    leafblade(pick(GREEN),(0,0,0),(.133*i,rand(.075,.301),.144),.084,bend=(0,.08,0))
                col=pick(('fdc22e','fff7e2','db5457','ef99b2'))
                y=rand(.104,.23)
                for i in range(5):
                    with at(yaw=tau*i/5,pitch=.317):
                        polygon(col,(-.031,y,.022),(.031,y,.021),(.046,y+.026,.092),(-.041,y+.028,.098))
        for x in [-.534,-.339,.413]:
            b.vine(x,.14,.192,rand(.31,.761),.639)
    with asset('Festival',54,40,ao=.143):
        # Draped gold ribbon, hand-folded birds and tassels on a pole.
        for s in [-1,1]:
            chain('ebad42',[(0,0,0),(s*.325,-.343,.131),(s*.661,-.412,.231),(s*.916,-.191,0)],
                [.023,.033,.031,.013],6)
            rod('b98336',(s*.678,-.401,.228),(s*.678,-.671,.221),.013,n=5)
            loft('eea333',[(s*.678,-.753,.221,.021,.021),(s*.678,-.667,.221,.082,.088),
                 (s*.678,-.579,.221,.024,.021)],5)
            with at(s*.43,-.338,.186,yaw=.44*s):
                for k in [-1,1]:
                    polygon('ffcf63',(0,0,0),(-.103,.155,.037*k),(.081,.128,.173*k))
                    polygon('ffde69',(.081,.128,.173*k),(-.103,.155,.037*k),(.17,.067,.028*k))
                    polygon('ffaf35',(-.103,.155,.037*k),(-.026,.071,.044*k),(-.184,.121,0))
                    polygon('ffcb37',(0,0,0),(.17,.067,.028*k),(.248,-.043,.079*k))
    with asset('Cartouche',59,40,STONE,.097):
        # Carved radiating keystone for the market gate.
        relief('b59c82',[(-.398,.417),(.398,.417),(.242,-.41),(.041,-.529),(-.273,-.398)],0,.662)
        art.crest(0,-.019,.359,.381)


def river():
    with asset('LicoriceFern',66,41,LIME,.124):
        # Epiphytes hug the upper root. Hanging stems break the underside.
        for j in range(10):
            with at(rand(-1.082,.989),rand(-.134,.129),rand(-.173,.157),yaw=rand(-.71,.64)):
                b.oval(pick(GREEN),0,0,-.074,.391,.174,.314,7,.237)
                for k in range(6):
                    with at(yaw=k*2.39):
                        leafblade(pick(GREEN),(0,.064,0),(.253,rand(.084,.372),.036),.063,(0,0,1),(0,.112,0))
                if j%2==0:
                    with at(0,.044,.187):
                        b.vine(0,0,0,rand(.444,1.421),.716)
    with asset('Linden',70,42,ao=.103):
        # Open silhouettes and a visible midrib in the scatter of the canopy.
        chain('514332',[(0,0,0),(.427,.147,.068),(.907,.232,.073),(1.493,.059,.15)],
              [.076,.049,.028,.007],6)
        for i in range(8):
            s=(-1)**i
            x=.339+i*.138
            z=s*.411
            y=.16+.045*cos(i*2.34)
            chain('75812f',[(x,y,.089),(x+.173,y+.025,z*.44),(x+.248,y-.041,z)],
                  [.024,.017,.007],5)
            for j in [-1,1,0]:
                with at(x+.183,y-.017,z*(1 if not j else .61),yaw=pi/2-s*1.52+j*.94,
                        roll=rand(-.56,.51),pitch=rand(.066,.89),scale=rand(.724,1.26)):
                    c=pick(('a6bc30','65862f','87ab21','b3bb37','b5c442','7d9825'))
                    mid=(0,.061,.159)
                    tip=(0,-.116,.467)
                    for k in [-1,1]:
                        a=(k*.108,.028,.056)
                        m=(k*.147,.021,.184)
                        n=(k*.089,-.041,.318)
                        polygon(rgb(c,1+.126*k),(0,0,0),a,m,mid)
                        polygon(rgb(c,.93+.084*k),mid,m,n,tip)
                        polygon(rgb(c,.67),(0,0,0),mid,(k*.007,.061,.156))
                        polygon(rgb(c,.74),mid,(k*.007,.061,.156),tip)
    with asset('Cascade',76,40,ao=0):
        # Rock lip at y=0. Layer separate water tongues over a continuous
        # convex sheet. A current runs down these vertices in the game.
        for j in range(41):
            x=(j-20)*.076
            z=.047*sin(j*4)+.097*sin(j*.44)
            w=rand(.047,.094)
            c=pick(('388891','5ba7b6','31758c','327c8d','c1dfeb','498c9f'))
            def point(u,t):
                return (x+w*u*(1+t*.49),.022-.43*t*t,z+.728*t-.078*t*t)
            for k in range(6):
                color='dae8e7' if k>=4 and j%4 else c
                polygon(color,point(-1,k/6),point(1,k/6),point(1,(k+1)/6),point(-1,(k+1)/6))
            for i in range(2):
                u=rand(-.054,.054)
                b.oval('d9f6fc',x+u,rand(-.339,-.264),z+.612+i*.194,.137,.057,.159,5,.294)
    with asset('Ripple',81,40,ao=0):
        for j in range(9):
            u=rand(-1.35,1.35)
            a=rand(.219,.612)
            for k in range(5):
                def edge(t,r):
                    return (r*cos(t),.007*sin(t*34)+.009*j,r*sin(t))
                t=u+k*a/5
                r=.777+.049*j
                polygon('c0e8e4',edge(t,r),edge(t+a/5,r),edge(t+a/5,r+.037),edge(t,r+.014))


def facades():
    # A miller's hanging sign. Grain is carved on both faces so the cart
    # track and the river path have the same silhouette.
    with asset('Grist',-23,50,WOOD,.103):
        plank('52362c',0,.02,-.512,.129,.19,1.49,.018)
        beam('6f4432',(0,-.496,-1.105),(0,.061,-.344),.086)
        for k in (-1,1):
            rod('493129',(0,.126,.31*k),(0,-.487,.31*k),.023)
        with at(0,-.756,0,yaw=pi/2):
            for j in [-1,0,1]:
                plank(pick(b.wood),0,.193*j,0,1.109,.192,.117,.017)
            for s in [-1,1]:
                with at(yaw=pi if s<0 else 0):
                    rod('efbb53',(-.077,-.231,.083),(.021,.116,.083),.019,.011)
                    for i in range(3):
                        for k in [-1,1]:
                            with at(.016*i+.071*k-.031,.106*i-.091,.089,roll=-k*.82):
                                b.oval('ffc957',0,0,0,.041,.09,.019,7)
                    for k in [-1,1]:
                        plank('443339',.459*k,0,.081,.066,.619,.061,.012)
                        for y in [-.185,.187]:
                            art.pin(.459*k,y,.111,.023)
    with asset('Apothecary',-19,50,ao=.071):
        for j in range(5):
            with at((j-2)*.409,0,0,scale=rand(.671,1.057)):
                chain('ae773b',[(0,0,0),(.016,-.14,.017),(.016,-.266,.037)],[.016,.013,.024],6)
                for k in range(12):
                    with at(.016,-.237,.037,yaw=k*2.391):
                        c=pick(GREEN if j%2 else SUN)
                        leafblade(c,(0,0,0),(rand(.032,.153),rand(-.516,-.293),.04),.064,
                                  (0,0,1),(.119,.025,0))
                for i in range(3):
                    rod('e1af55',(0,-.241-.023*i,.04),(0,-.264-.023*i,.04),.066,n=8)
    with asset('Parterre',-14,50,STONE,.17):
        # A low retaining wall to either side of the uphill alleys.
        for j in range(4):
            u=(j-1.5)*.796
            plank('766574',u,-.914,0,.796,2.022,.579,.043)
            for k in range(3):
                plank(pick(GRANITE),u,-.587+k*.284,.126,.788,.276,.396,.026)
            plank('bd9e87',u,.241,0,.788,.143,.777,.028)
        for j in [-1,1]:
            plank('ab8f81',1.451*j,-.516,0,.435,2.183,.812,.067)
            plank('d0ad8e',1.451*j,.564,0,.491,.143,.863,.021)
    with asset('Thistle',-9,50,ao=.074):
        for k in range(5):
            with at(rand(-.538,.592),0,rand(-.334,.321),yaw=k*2.393,scale=rand(.784,1.427)):
                for j in range(8):
                    with at(yaw=2.392*j):
                        r=rand(.196,.412)
                        leafblade(pick(GREEN),(0,-.064,0),(r,.25+.076*sin(j),.073),
                                  .078,(0,0,1),(.011,.108,0))
                rod('8d9f34',(0,-.026,0),(.044,.499,0),.018,.012,5)
                for i in range(6):
                    with at(.044,.419,0,yaw=i*pi/3):
                        leafblade('d396e4',(0,0,0),(.094,.135,.017),.051,(0,0,1))



def build():
    b.group('11 · The high terraces')
    ledge()
    oak()
    wildflowers()
    palace()
    merchants()
    river()
    facades()
    import embellish
    embellish.build()
