"""Roofs use individual lapped tiles on a slightly swept common rafter profile."""
from craft import (BLUE, BOARDS, BRONZE, CLAY, DARK, DEEP, GOLD, HOLLOW, IRON, LIME, MOSS,
    SHARED, SILK, SLATES, STEEL, STONE, TIMBER, asset, at, beam, cable, cedar, chain, cos,
    diamond, finish, hoop, lamp, lathe, loft, oval, pi, pick, pin, plank, rand, relief, ridge,
    rod, sin, strip, tau)


def eave(height,width,u):
    return height+width*(.79*max(0,1-u)**1.39+.019*sin(u*tau))


def roof(height,width,length,palette,rows=9,cols=12):
    l=length/2
    for side in (-1,1):
        def p(t,z,dy=0):
            return (side*t*width,eave(height,width,t)+dy,z)
        for i in range(rows):
            t=i/rows
            v=(i+1)/rows
            ridge(p(t,0),p(v,0),.128,length,'6a3826')
            for z in (-l,l):
                ridge(p(t,z,-.038),p(v,z,-.038),.212,.188,pick(TIMBER))
                ridge(p(t,z*1.029,.018),p(v,z*1.029,.018),.05,.026,'bd713c')
            # Offset alternate rows by half a tile. Lower edge projects past
            # the underlying row. Each tile has clipped corners and a shallow cup.
            cuts=[-l]+[-l+(q+.5*(i%2))*length/cols for q in range(1-i%2,cols)]+[l]
            for a,d in zip(cuts,cuts[1:]):
                u=t-.012 if i else t
                end=v+rand(.017,.039)
                dz=min((d-a)*.16,.071)
                grid=[]
                for j,q in enumerate([u,(u+end)*.5,end-.014,end]):
                    low=dz if j==3 else .004
                    h=(.072,.125,.184,.174)[j]+rand(-.006,.006)
                    grid.append([p(q,z,h+.016*abs(k-1)+.022*(z/l)**4)
                                 for k,z in enumerate([a+low,(a+d)*.5,d-low])])
                strip(pick(palette),grid,(0,-.076,0),.028)
        for z in [-l+.18,l-.18]:
            for i in range(6):
                ridge(p(i/6,z,-.15),p((i+1)/6,z,-.15),.17,.155,DARK)
        for j in range(1,cols,2):
            z=-l+j*length/cols
            ridge(p(.715,z,-.141),p(1.025,z,-.141),.188,.141,pick(TIMBER))
        plank('703923',side*(width-.16),height-.14,0,.176,.175,length+.14,.023)
    y=eave(height,width,0)
    plank('5e301f',0,y+.045,0,.236,.253,length+.4,.035)
    for i in range(cols):
        z=-l+(i+.5)*length/cols
        rod(pick(palette),(0,y+.124,z-length/cols*.51),(0,y+.124,z+length/cols*.51),.21,.198,8)
    for side in (-1,1):
        with at(z=side*(l+.12),yaw=0 if side>0 else pi):
            rod(BOARDS[3],(0,y+.115,-.145),(0,y+.115,.21),.205,n=8)
            pin(0,y+.115,.21,.076,BRONZE)


def gable(z,h,width,top,plaster=True):
    reach=width/top
    if plaster:
        outline=[(width,h-.25)]+[(s*width/5,eave(h,top,abs(s)*reach/5)) for s in range(5,-6,-1)]+[(-width,h-.25)]
        with finish(LIME):
            relief('ffdfa6',outline,z,.121)
    high=eave(h,top,0)
    plank('5e3222',0,h-.05,z+.073,2*width+.281,.215,.205,.018)
    plank(pick(TIMBER),0,(h+high)/2,z+.076,.199,high-h,.181,.019)
    for s in [-1,1]:
        ridge((s*.08,h+.03,z+.076),(s*1.59,h+1.55,z+.076),.137,.16,'713b23')
        for i in range(5):
            def end(j):
                return (s*width*j/5,eave(h,top,j*reach/5)-.103,z+.052)
            ridge(end(i),end(i+1),.206,.193,pick(TIMBER))
        for x in [.32,1.42,2.77]:
            pin(x*s,h-.05,z+.176,.035,STEEL)


def planter():
    plank('573222',0,-.756,.196,1.592,.284,.464,.033)
    for y in (-.653,-.794):
        plank(pick(BOARDS),0,y,.433,1.651,.11,.054,.009)
        for s in [-1,1]:
            pin(.656*s,y,.464,.017,'c7a773')
    for s in [-1,1]:
        plank(DARK,.582*s,-.921,.149,.106,.131,.524,.014)
        beam(DARK,(.584*s,-1.2,.012),(.584*s,-.92,.351),.088)
    for j in range(11):
        x=j*.127-.63
        h=rand(-.561,-.394)
        with at(x,h,.28+rand(-.121,.132),roll=rand(-.3,.3)):
            rod('548737',(0,-.22,0),(0,.047,0),.022,.013,5)
            loft(pick(MOSS),[(0,-.168,0,.104,.09),(.027,-.085,.054,.169,.145),
                              (.062,.009,.038,.044,.054)],5,.19)
            with at(0,.044,.11,roll=rand(0,1),pitch=-rand(.22,.91)):
                c=pick(['ffd145','fff7da','eb8573','f9c2a8','f9efce'])
                for i in range(5):
                    a=i*tau/5
                    rod(c,(.022*cos(a),.022*sin(a),0),(.077*cos(a),.077*sin(a),0),.035,.051,5)
                pin(0,0,.028,.032,'e99f22')


def window(x,y,z,flowers=True,shutters=False):
    with at(x,y,z):
        plank('512e20',0,0,0,1.359,1.41,.148,.037)
        plank('202c32',0,0,.08,1.162,1.22,.049)
        for s in (-1,1):
            for j in range(-1,2):
                k=.615-abs(j)*.351
                a=(j*.35-k,-k*s+j*-.35*s,.139)
                d=(j*.35+k,k*s+j*-.35*s,.139)
                beam('c79255',a,d,.033)
            plank(pick(BOARDS),s*.61,0,.111,.079,1.346,.08,.008)
            plank(TIMBER[1],0,s*.701,.096,1.559,.116,.216,.017)
            if shutters:
                with at(s*.7,0,.15,yaw=-s*.18):
                    for i in range(3):
                        plank(BOARDS[i],s*(i+.5)*.177,0,0,.174,1.288,.081,.013)
                    for h in [-.44,.44]:
                        plank(IRON,.262*s,h,.047,.551,.078,.038)
                        pin(.406*s,h,.076,.023,'cc9359')
        plank('9e592e',0,0,.182,.059,1.292,.067,.009)
        if flowers:
            planter()


def doorway(x,z,open_door=False):
    with at(x,0,z):
        for s in (-1,1):
            plank(TIMBER[0],s*.787,1.4,.129,.229,2.63,.233,.026)
            with finish(STONE):
                plank(pick(SLATES),s*.782,.404,.119,.32,.447,.331,.033)
        plank(DARK,0,2.609,.11,1.947,.218,.221,.028)
        plank('864930',0,2.732,.148,2.1,.084,.368,.017)
        with at(-.682,0,-.183 if open_door else 0,yaw=2.15 if open_door else 0),at(x=.682):
            plank('482921',0,1.356,.006,1.387,2.274,.101,.017)
            for i in range(7):
                plank(pick(BOARDS),(i-3)*.196,1.356,.098,.191,2.243,.094,.012)
            for y in [.591,2.124]:
                plank(IRON,-.27,y,.166,.896,.104,.052,.013)
                diamond(IRON,.183,y,.17,.11)
                for x1 in (-.651,-.446,.153):
                    pin(x1,y,.199,.018,'c89453')
            diamond(IRON,.436,1.252,.182,.168)
            pin(.433,1.288,.234,.052,'c98b46')
            with at(.435,1.215,.27,pitch=pi/2):
                hoop('cd9141',0,0,0,.076,.019,.018,10)
        with finish(STONE):
            plank('857770',0,.068,.524,2.065,.169,.907,.052)
            plank('b19779',0,.182,.351,1.892,.203,.579,.043)


def chimney(x,y,z):
    with finish(STONE):
        plank('c9b297',x,y,z,.731,2.225,.758,.051)
        for j in range(5):
            s=(-1)**j
            plank(pick(['b17c5a','b9956c','a65f3f']),x+s*.201,y-.621+j*.343,z+.263,.359,.161,.253,.019)
            plank('b48761',x-s*.231,y+.224+j*.179,z-.305,.292,.143,.17,.016)
        for i,(w,h) in enumerate([(.944,.174),(.853,.135),(1.014,.12)]):
            plank(['927462','ded0b8','95654b'][i],x,y+1.076+i*.132,z,w,h,w,.026)
        plank('3e3537',x,y+1.405,z,.59,.049,.595,.01)


def cottage(translator=False,open_front=False):
    open_front=open_front or translator
    if open_front:
        # A continuous opening from the low step into a furnished room.
        with finish(LIME):
            for s in (-1,1):
                plank('f5deb8',s*1.911,1.618,2.528,2.306,3.126,.196)
                plank('ffebb8',s*2.965,1.618,0,.196,3.126,5.25)
            plank('f5deb8',0,2.853,2.528,1.663,.673,.196)
            plank('feebbc',0,1.618,-2.523,6.14,3.126,.204)
        for i in range(15):
            plank(pick(BOARDS),0,.159,(i-7)*.352,6.098,.159,.35,.013)
        for z in (-2.315,0,2.315):
            plank(TIMBER[1],0,3.038,z,5.915,.227,.232,.021)
            for s in (-1,1):
                plank(TIMBER[1],s*2.739,1.572,z,.201,3.061,.218,.019)
        if translator:
            for s in (-1,1):
                for j in range(14):
                    plank(pick(TIMBER),s*2.321,.314+j*.184,-2.292,.809,.179,.216,.02)
                plank(DARK,s*2.308,1.632,-2.181,.71,2.349,.109,.021)
                for j in range(6):
                    y=.511+.361*j
                    plank(BOARDS[1],s*2.308,y,-2.087,.767,.065,.383,.017)
                    for i in range(6):
                        plank(pick(['6e3526','5f3d37','32564e','876836','925034']),
                              s*2.308+(i-2.5)*.084,y+.154,-2.043,.08,rand(.213,.29),.21,.009)
        window(0,1.71,-2.418,False,True)
        for x in (-1.401,1.401):
            plank(IRON,x,2.956,-2.106,.054,.184,.539)
            lamp(x,2.904,-1.882,1.116)
    else:
        with finish(LIME):
            plank('f5deb8',0,1.63,0,6.14,3.12,5.25)
    with finish(LIME):
        plank('f2dcbc',0,3.291,0,6.133,.388,5.23)
    plank('625142',0,.062 if open_front else .23,0,6.33,.204 if open_front else .58,5.483,.052)
    for i in range(4):
        with at(yaw=i*pi/2):
            end=(i%2==0)
            z=2.649 if end else 3.073
            w=3.03 if end else 2.61
            if end:
                gable(z,3.21,w,3.86)
            with finish(STONE):
                for row in range(2):
                    for j in range(8):
                        x=w*((j+.5)/4-1)
                        if i==0 and abs(x)<.87:
                            continue
                        plank(pick(SLATES),x,.106+row*.303,z+.051,w/4-.016,.304,rand(.244,.319),.043)
            for x in [-w,w,0] if not end else [-w,w,-.847,.847]:
                plank(pick(TIMBER),x,1.911,z+.035,.185,2.829,.19,.023)
                if abs(x)>.88:
                    ridge((x,2.174,z+.037),(x*.71,3.117,z+.037),.128,.134,TIMBER[1])
            plank(TIMBER[1],0,2.937,z,2*w+.2,.121,.155,.018)
            if i:
                plank('75442b',0,.618,z,2*w,.116,.176,.02)
                for s in (-1,1):
                    window(s*w*.576,1.782,z+.037,i==1,i==3)
            else:
                doorway(0,z,open_front)
                for s in (-1,1):
                    window(s*1.939,1.816,z+.032)
                    plank(pick(TIMBER),1.964*s,.632,z+.058,2.14,.135,.186,.018)
                rod(IRON,(1.084,2.766,z),(1.084,2.766,z+.568),.042)
                lamp(1.084,2.764,z+.517,1.012)
    chimney(1.878,5.217,-.868)
    roof(3.21,3.86,6.64,['254979','285181','32588d','39669a','4270a2'] if translator else CLAY)


def shed():
    for x in (-2.82,2.82):
        for z in (-2.25,0,2.25):
            plank(TIMBER[0],x,1.538,z,.252,3.2,.252,.023)
    for z in (-2.25,2.25):
        plank(pick(TIMBER),0,3.06,z,6.47,.25,.24,.021)
    for s in (-1,1):
        with at(yaw=0 if s==1 else pi):
            gable(2.251,3.155,2.826,3.82,True)
            for x in (-2.82,2.82):
                ridge((x,2.03,2.255),(x*.691,3.05,2.255),.191,.177,'944c28')
                pin(x,3.03,2.39,.062)
                for z in (2.25,0):
                    with finish(STONE):
                        plank(pick(SLATES),x,.074,z,.65,.201,.698,.06)
                        plank('a39583',x,.26,z,.483,.232,.478,.045)
                beam('774229',(x,2.345,2.21),(x,3.149,1.45),.161)
            plank(TIMBER[2],2.855,3,0,.25,.234,5,.02)
            for j in range(6):
                plank(pick(BOARDS),2.82,.474+.166*j,-1.123,.133,.16,2.188,.013)
    with finish(STONE):
        plank('72645e',0,.013,0,5.721,.157,4.637,.044)
        for i in range(7):
            plank(pick(SLATES),(i-3)*.769,.071,2.354,.756,.207,.623,.033)
    for s in [-1,1]:
        rod(IRON,(2.81*s,2.703,2.286),(2.81*s,2.703,2.725),.034)
        lamp(2.819*s,2.703,2.693,1.145)
    for i in range(16):
        plank(pick(TIMBER),0,.164+.177*i,-2.262,5.635,.171,.112,.019)
    for x in [-2.121,0,2.121]:
        plank(DARK,x,1.561,-2.184,.149,2.884,.176,.017)
    roof(3.164,3.82,6.1,BLUE)


def bell():
    # Keep a readable opening under the canopy around the flared bell.
    with finish(STONE):
        lathe('817567',0,0,[(-.037,1.04),(.13,1.068),(.21,.875),(.445,.862)],10,pi/10)
        for i in range(10):
            with at(yaw=i*tau/10):
                plank(pick(SLATES),0,.231,.806,.503,.296,.274,.035)
        lathe('b29e88',0,0,[(.363,1.006),(.482,1.009),(.553,.902)],10,pi/10)
    for x in (-.762,.762):
        plank(TIMBER[1],x,1.553,0,.179,2.182,.219,.023)
        ridge((x,1.937,0),(x*.519,2.526,0),.128,.126,'995733')
        for h in (.654,2.563):
            plank(IRON,x,h,0,.211,.14,.245,.018)
            pin(x,h,.134,.03,'ce984b')
    plank('643622',0,2.575,0,2.167,.219,.238,.027)
    with finish(surface='copper'):
        lathe('c48737',0,0,[(1.154,.501),(1.2,.539),(1.29,.441),(1.432,.338),
               (1.821,.256),(1.931,.218),(2.004,.095),(2.089,.066)],20)
        for y,r,t in [(1.226,.484,.063),(1.349,.391,.021),(1.794,.27,.021),(1.853,.249,.031)]:
            hoop('f1b650',0,y,0,r,t,t,20)
        lathe('764525',0,0,[(1.145,.43),(1.155,.444)],18)
        rod('442b20',(0,1.021,0),(0,1.236,0),.038)
        oval('8d5528',0,1.018,0,.094,.104,.096,9)
        with at(y=2.153,pitch=pi/2):
            hoop('7e502c',0,0,0,.121,.039,.045)
    plank('744027',0,2.35,0,1.486,.231,.2,.031)
    for j in range(3):
        hoop(IRON,0,2.199+j*.041,0,.124,.046,.033,10)
    cable('dbac61',[(.41,2.256,.063),(.571,1.839,.203),(.549,1.332,.218),(.574,.877,.231)],.017)
    oval('ce9756',.574,.899,.225,.052,.082,.051)
    for q in range(4):
        with at(yaw=q*pi/2):
            beam('532d1d',(0,3.814,0),(1.166,2.697,1.166),.173)
            plank(TIMBER[1],0,2.708,1.082,2.42,.151,.152,.018)
            for j in range(4):
                lo=j*.248+.05
                hi=(j+1)*.248+.079
                for m in range(2+j):
                    a=m/(2+j)*2-1
                    d=(m+1)/(2+j)*2-1
                    strip(pick(CLAY),[[(a*lo,3.907-lo,lo),(d*lo,3.907-lo,lo)],
                          [(a*hi,3.978-hi,hi),(d*hi,3.978-hi,hi)]],(0,-.082,0))
    lathe('603321',0,0,[(3.766,.167),(3.931,.147),(4.008,.076),(4.173,.042)],8)
    oval(GOLD,0,4.14,0,.096,n=8)


def well():
    with finish(STONE):
        lathe('304853',0,0,[(.012,.806),(.271,.816)],16)
        for j in range(4):
            for i in range(12):
                with at(yaw=(i+.5*(j%2))*tau/12):
                    plank(pick(SLATES if j<3 else ['b5a493','c2af8e','97897a']),0,.108+.222*j,.902,
                          .481 if j<3 else .506,.217,.324 if j<3 else .461,.034)
    for s in (-1,1):
        plank(TIMBER[3],s*.914,1.343,0,.16,1.491,.177,.024)
        plank('a46436',s*.914,1.943,0,.218,.14,.231,.02)
        pin(.914*s,1.74,.094,.057)
    rod(TIMBER[1],(-1.11,1.74,0),(1.22,1.74,0),.099,n=9)
    with at(0,1.74,0,roll=pi/2):
        for i in range(13):
            hoop('cea462',0,(i-6)*.031,0,.109,.032,.03,10)
    beam('724527',(1.164,1.74,0),(1.164,1.476,.191),.077)
    rod(BOARDS[0],(1.164,1.476,.191),(1.401,1.476,.191),.048)
    rod('c79351',(0,.238,.112),(0,1.74,.112),.019)


def fence(clue=True):
    for x in (-1.84,0,1.84):
        with at(x,.001,0,roll=x*.019):
            plank(TIMBER[2],0,.604,0,.153,1.338,.193,.018)
            plank('ad7147',0,1.268,0,.141,.02,.168)
    for j in range(2):
        with at(y=.433+.486*j,roll=.008 if j==0 else -.022):
            plank(pick(BOARDS),0,0,.117,3.941,.193,.097,.022)
            for x in (-1.824,0,1.84):
                pin(x,0,.171,.019,IRON)
    if not clue:
        return
    for i in range(4):
        sx=rand(-1.33,1.33)
        chain('65402a',[(sx,-.02,.191),(sx+.11,.433,.28),(sx-.16,1.004,.182),(sx-.24,1.37,.135)],
              [.02,.031,.024,.009],5)
        for j in range(4):
            a=sx-.111-.044*j
            rod('49301e',(a,.93+.094*j,.179),(a-.123,.988+.094*j,.192),.027,.007,4)
    with finish(LIME,'thread'):
        cable('fff3c9',[(-.613,1.089,.166),(-.459,.96,.201),(-.202,.889,.188),(.293,1.091,.173),
               (.598,1.014,.196),(.668,.79,.193),(.73,.673,.219)],.009,4)


def gate():
    for s in (-1,1):
        with at(x=1.49*s,roll=-s*.065):
            with finish(STONE):
                plank('66665c',0,.15,0,1.298,.565,1.45,.126)
                plank('868370',0,.548,0,1.104,.289,1.204,.059)
                for i in range(3):
                    y=.721+i*1.011
                    with at(y=y,yaw=rand(-.034,.037)):
                        plank(pick(['666654','787568','878371']),0,.497,0,.885,1.016,1.067,.064)
                        for j in range(3):
                            x=rand(-.332,.332)
                            rod('575849',(x,.926,.533),(x-.041,.761-j*.184,.537),.013,.003,4)
                plank('9a947a',0,3.825,0,1.221,.275,1.312,.064)
                plank('686254',0,3.992,0,1.081,.202,1.234,.053)
        with at(x=1.36*s,y=2.648,z=.574):
            diamond('394336',0,0,0,.266)
            diamond('998e72',0,0,.034,.218)
            cedar(0,-.139,.058,.63,'434b34')
    with at(y=4.16,roll=.022):
        plank('94927d',0,.23,0,4.42,.84,1.24,.088)
        plank('696954',0,-.157,0,4.598,.189,1.306,.06)
        for i in range(7):
            x=(i-3)*.65
            plank(pick(['84836a','6d6c5a','909177']),x,.645,.018,.649,.248,1.402,.071)
            for j in range(3):
                with at(x+rand(-.28,.28),.776,rand(-.39,.387)):
                    oval(pick(MOSS),0,0,0,rand(.212,.45),.126,.396,6,.112)
        for x in [-2.132,-1.92,-1.322,-.621,.062,1.207,1.559,2.053]:
            with at(x,.732,.531):
                L=rand(.3,1.23)
                cable('566323',[(0,0,0),(.04,.04,.143),(-.043,-L*.38,.237),(.086,-L,.223)],.019)
                for i in range(8):
                    y=-i*L/9
                    with at(.062*sin(i*1.37),y,.226,roll=rand(-.6,.65)):
                        relief(pick(MOSS),[(-.104,.027),(-.072,-.081),(0,-.15),(.087,-.056),(.086,.042),(0,.022)],0,.016)


def build():
    with asset('Brackenford · Cottage',HOLLOW,'At centre of foundation. Door faces −Y.'):
        cottage()
    with asset('Brackenford · Open house',HOLLOW,'Centre of foundation. Clear doorway at −Y. Room floor at 0.2385 m.'):
        cottage(open_front=True)
    with asset('Yard · Dye house',SILK,'Under ridge. Front opening faces −Y.'):
        shed()
    with asset('Oakheart · Lintel',DEEP,'Centre of the clear opening, at floor level.',STONE):
        gate()
    with asset('Brackenford · Translator',HOLLOW,'Blue tiles. Walk through the doorway. Room floor at 0.2385 m.'):
        cottage(True)
    with asset('Brackenford · Watch bell',HOLLOW,'Paving under bell. The well is separate.'):
        bell()
    with asset('Brackenford · Well',HOLLOW,'Paving under well. Crank to the right.'):
        well()
    with asset('Orchard · Thorn fence',HOLLOW,'Centre post, at ground. White thread on front thorns.'):
        fence()
    with asset('Wayside · Split rail',SHARED,'Centre post, at ground. Join at 3.68 m intervals.'):
        fence(False)
