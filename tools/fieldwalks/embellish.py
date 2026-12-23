"""Stone arches, guild woodwork and riverbank planting. Local +Y is up."""
from math import sin, cos, pi, tau, atan
import build as b
from build import (at, plank, beam, loft, rod, relief, leafblade, chain,
                   polygon, rand, pick, rgb, diamond, V, ring, oval)
import studies as art
from studies import STONE, WOOD, LIME, BARK, GOLD, OAK, pin, arc, study
from horizons import asset, hewn

CHALK=('c2a282','c9b396','c6b099','dec5a4','c8ac89','b69e89','d5b79b')
BUCKLE=('8d5427','c47931','c39855')
LARCH=('41303a','704031','583224','884932','a66036')
FOLIAGE=('4c661d','859424','a0a72f','65872c','98ad43')


def crossing():
    # A shallow segmental arch. The large radius buys headroom at the
    # springing line, while the path and coping share a single grade.
    def top(x):
        return 1.81*(1-(x/6)**2)
    with study('Span',.34,STONE) as surface:
        for i in range(-12,12):
            x=i*.5+.25
            with at(x,top(x),0,roll=atan(-3.62*x/36)):
                plank('997d68',0,-.106,0,.557,.208,3.106)
                n=4+i%2
                for k in range(n):
                    plank(pick(CHALK),0,-.031,2.77*((k+.5)/n-.5),.501,.106,2.76/n-.009,.017)
        # Individually cut voussoirs. The underside continues through the barrel.
        for j in range(19):
            start=.584+(pi-1.168)*j/19
            end=.584+(pi-1.168)*(j+1)/19
            k=1 if j==9 else 0
            rad=4.46-k*.093
            def tip(r,t):
                return (r*cos(t),r*sin(t)-3.309)
            hewn(pick(CHALK) if not k else 'edcf95',
                 [tip(rad,start+.002),tip(rad+.505+k*.24,start+.002),
                  tip(rad+.505+k*.24,end-.002),tip(rad,end-.002)],1.661+.058*k+rand(-.009,.013),.032)
            (x,y),(u,v)=tip(4.914,start),tip(4.914,end)
            relief(pick(CHALK),[(x,y),(u,v),(u,top(u)-.042),(x,top(x)-.042)],0,3.174)
        for k in (0,pi):
            with at(yaw=k):
                for i in range(3):
                    plank(pick(CHALK),4.377,-.973+.51*i,0,1.576,.514,3.236,.041)
                for i in range(-7,7):
                    x=(i+.5)*.84
                    with at(x,top(x),1.534,roll=atan(-3.62*x/36)):
                        for j in range(2):
                            plank(pick(CHALK),0,.154+j*.288,0,.874,.291,.344,.024)
                        plank('efe0b6',0,.634,0,.88,.133,.454,.022)
                for x in [-5.64,-3.417,0,3.417,5.64]:
                    h=top(x)
                    with at(x,h,1.543):
                        for i in range(3):
                            plank(pick(CHALK),0,.164+i*.309,0,.526,.308,.507,.031)
                        plank('877664',0,.951,0,.611,.104,.607,.011)
                        plank('ead8b1',0,1.079,0,.696,.161,.668,.026)
                        plank('c7ad82',0,.724,.249,.373,.316,.044,.017)
                        diamond('977249',0,.724,.28,.112)
                        diamond('f4d492',0,.736,.295,.073)
                with surface(LIME):
                    for x in (-5.14,-4.88,-4.63,2.64,2.98,3.87):
                        b.vine(x,top(x)+.44,1.767,rand(.65,1.48),1.077)
                diamond('96623a',0,1.404,1.748,.151)
                diamond('f4d591',0,1.404,1.764,.095)


def stack():
    # Recessed flue and two bands of oversailing sandstone.
    with asset("Flue",-29,57,STONE,.321):
        for i in range(6):
            with at(y=i*.293,yaw=i*pi/2):
                for s in (-1,1):
                    plank(pick(CHALK),s*.307,.143,0,.279,.298,.864,.032)
                    plank(pick(CHALK),0,.143,s*.301,.321,.297,.249,.028)
        for y,w,d in [(1.076,.947,.098),(1.721,.976,.163),(1.874,1.096,.163)]:
            for k in range(4):
                with at(yaw=k*pi/2):
                    plank('dcc4a1',-.176,y,w*.5-.176,w-.342,d,.349,.017)
        plank('392b2c',0,1.762,0,.501,.061,.501)
    with asset("WheelBay",-24,57,WOOD,.224):
        # The oak shoes grip bands in the stone flume wall.
        for s in (-1,1):
            x=2.133*s
            for y in (.976,2.69):
                plank('643a28',x,y,0,.363,.141,.403,.024)
                plank('433536',x,y,.218,.221,.111,.063,.01)
                pin(x,y,.26,.038)
            for i in range(8):
                t=.18+i*.164
                u,v=s*cos(t)*2.258,1.23+2.258*sin(t)
                pin(u,v,.213,.042)
                with at(x=u,y=v,z=.133,roll=t*s):
                    plank(pick(OAK),0,0,0,.178,.121,.121,.013)
        arc('5d3823',0,1.23,.046,2.248,.166,.237,0,pi,24)
        arc('eda65c',0,1.23,.179,2.326,.037,.036,0,pi,24)
    with asset("Trellis",-17,57,LIME,.169):
        for j in range(5):
            x=(j-2)*.173
            z=rand(.07,.17)
            length=rand(.982,2.219)
            for i in range(12):
                a=x+sin(i*.842+j)*.104
                d=-length*i/12
                rod('685221',(a,d,z),(x+sin((i+1)*.842+j)*.104,d-length/12,z),.014,n=4)
                for k in (-1,1):
                    scale=rand(.62,1.238)*(1-i*.021)
                    with at(a,d,z+rand(.031,.094),roll=k*rand(.511,1.148),scale=scale):
                        c=pick(FOLIAGE)
                        leafblade(c,(0,0,0),(0,-.245,.084),.107,bend=(0,.004,.094))
                        if i%4==0 and k==1:
                            for q in range(5):
                                with at(0,-.104,.097,roll=q*tau/5):
                                    polygon('ffe2a2',(0,0,0),(.037,.045,.024),(0,.074,.042),(-.029,.041,.018))
                            rod('f6a12c',(0,-.104,.104),(0,-.104,.149),.022,n=5)


def drape():
    # One continuous textile over the canopy spars. Convex piping,
    # intermittent gathering and a pointed, weighted hem.
    for j in range(7):
        def cloth(k,u):
            x=(j+k-3.5)*.634
            y=[3.209,3.457,3.922,3.638,3.306,3.082,2.978,2.926,2.871,2.604,2.568][u]
            z=[-1.216,-.71,-.182,.272,.729,1.168,1.423,1.571,1.61,1.669,1.68][u]
            y+=.095*x*x+.047*sin(x*3.1+u*.284)-.031*sin(k*2*pi)
            if u>=9:y+=.126*abs(2*k-1)
            y+=.037*cos(x*8.6)*(1 if u<8 else .148)
            return x,y,z+(.057*sin(k*pi) if u>6 else 0)
        for i in range(10):
            for l in range(6):
                a,c=l/6,(l+1)/6
                hue=('9a2630','c63832','862331')[j%3] if j%2==0 else 'dfbb84'
                col=rgb('f2b854' if i==9 else hue,[.791,.919,1.061,1.106,1.013,.938][l])
                polygon(col,cloth(a,i),cloth(c,i),cloth(c,i+1),cloth(a,i+1))
            p=cloth(0,i)
            q=cloth(0,i+1)
            rod('b27642',p,q,.011,n=4)
        rod('794427',cloth(0,2),cloth(1,2),.047,n=7)
        if j in (0,2,4,6):
            x,y,z=cloth(.54,10)
            ring('d18642',x,y-.025,z,.054,.013,8)
            loft('b3662a',[(x,y-.184,z,.031,.023),(x,y-.091,z,.012,.014)],6)


def goldwork():
    for s in (-1,1):
        for z in (.914,-.722):
            plank('663622',1.604*s,.582,z,.207,1.151,.227,.021)
        for j in range(4):
            plank(pick(OAK),s*1.578,.277+j*.199,-.073,.176,.201,1.93,.014)
        beam('b17135',(s*1.698,.139,-.78),(s*1.698,.982,.731),.14)
        # Faceted medallions and upholstery tacks.
        for j in range(5):
            pin((.904+.119*j)*s,.957,.973,.024)
        for j in range(4):
            pin(s*1.453,.241+j*.214,.987,.023)
    for i in range(28):
        x=.348+rand(-.203,.241)
        z=.859+rand(-.14,.178)
        y=1.145+.024*(i%3)
        rod(pick(BUCKLE),(x,y,z),(x,y+.018,z),rand(.028,.052),n=10)
    with at(-1.341,1.12,.922,yaw=-.423):
        for i in range(3):
            plank(pick(('482135','372e43','613535')),0,i*.101+.051,0,.414,.102,.382,.018)
            plank('dec598',0,i*.101+.051,.032,.373,.062,.36,.006)
            plank('a77a3b',-.182+i*.11,i*.101+.051,.203,.013,.081,.013)
    # A stitched brass clasp with a chain over the front of the runner.
    for s in (-1,1):
        for i in range(10):
            u=(.09+i*.066)*s
            h=.682+.248*(u*1.69)**2
            with at(u,h,1.246,yaw=i%2*.731):
                ring('db983e',0,0,0,.039,.009,7)


def timberfront():
    with asset("Oriel",-9,58,WOOD,.32):
        # A projecting guild window with corbels, lancets and a copper hood.
        for s in (-1,1):
            beam('43262b',(1.085*s,-.688,.061),(1.085*s,.081,.793),.175)
            plank('704025',s*1.369,1.192,.651,.152,2.477,.229,.011)
            plank('af7443',s*1.369,.342,.668,.222,.253,.251,.015)
        for y,w in [(.031,3.12),(.204,2.946),(2.21,3.034)]:
            plank('66332a',0,y,.416,w,.17,.912,.022)
        for j in range(3):
            with at((j-1)*.84,.368,.719):
                plank('3e2531',0,.842,0,.862,1.78,.149,.018)
                for i in range(2):
                    x=(i-.5)*.312
                    plank(pick(('ffad40','ffc566','ff8c35')),x,.818,.092,.271,1.306,.058)
                    relief('ffc66e',[(x-.133,1.433),(x+.133,1.433),(x,1.649)],.101,.054)
                for i in range(5):
                    plank('723024',0,.211+.28*i,.141,.664,.042,.063)
                plank('8b4e23',0,.863,.133,.061,1.513,.071)
        for i in range(5):
            y=2.326+.139*i
            for j in range(7):
                plank(pick(('383549','3c405d','5b516d','4e5069')),(j-3)*.469,y,1-.207*i,.465,.156,.336,.014)
            plank('bf773e',0,y+.021,1.15-.207*i,3.347,.042,.043)
    with asset('LanternArm',-4,58,WOOD,.171):
        plank('4e3130',0,0,.114,.238,.823,.21,.019)
        beam('82452a',(0,-.31,.1),(0,.328,.731),.099)
        plank('764124',0,.334,.593,.157,.153,1.264,.018)
        plank('8b4324',0,.361,1.167,.191,.261,.181,.019)
        for j in range(4):
            with at(y=.244-.071*j,z=1.034,yaw=(j%2)*1.57):
                ring('4d3540',0,0,0,.045,.012,8)
        for i in range(3):
            pin(0,-.28+i*.243,.228,.029,False)
        for s in (-1,1):
            plank('be7636',0,.356,.42+s*.279,.182,.176,.062)
    with asset("Brocade",0,58,LIME,.133):
        for i in range(32):
            def panel(t,v):
                x=t-.5
                d=.892-.239*abs(x*2)**1.421
                return x*1.51,-v*d,.076*sin(t*16.236)+.141*v
            for lo,hi in [(0,.728),(.728,.804),(.804,.936),(.936,1)]:
                color='efa33b' if lo in (.728,.936) or i in [0,31] else '762439'
                polygon(rgb(color,.91+.19*cos(i*.52)),panel(i/32,lo),panel(i/32,hi),panel((i+1)/32,hi),panel((i+1)/32,lo))
        art.crest(0,-.354,.134,.39)
        for i in range(12):
            x,y,z=panel((i+.5)/12,1)
            rod(GOLD,(x,y,z),(x,y-.086,z+.019),.012,.02,6)


def shelf_cap(radius):
    # A thin cream lip and folded gills below each lacquered bracket.
    n=15
    with at(scale=radius):
        b.lookup.clear()
        for level,(r,h,c) in enumerate(((.184,-.126,'633729'),(.831,-.127,'dda771'),
                    (1,-.027,'ffcf83'),(.97,.034,'af4929'),(.743,.166,'bf532c'),
                    (.349,.196,'933c28'),(.081,.284,'763220'))):
            row=[]
            for j in range(n):
                theta=tau*j/n
                v=r*(1+.066*sin(theta*5))
                row.append((v*sin(theta),h+.049*r*cos(theta*3),.219+v*.693*cos(theta)))
            if level:
                for j in range(n):
                    polygon(rgb(c,rand(.82,1.093)),last[j-1],last[j],row[j],row[j-1])
            else:polygon(c,*row)
            last=row
        polygon('943925',*reversed(last))
        for j in range(-5,6):
            a=.294*j
            rod('b3744c',(.18*sin(a),-.13,.14+.139*cos(a)),(.8*sin(a),-.115,.21+.56*cos(a)),.011,n=4)


def shrooms():
    with study('Shelves',.18,LIME):
        for x,y,z,r in [(-.288,.521,-.143,.413),(.057,.723,-.107,.306),
                        (.379,.377,-.037,.361),(-.082,.054,-.082,.524),(.131,-.096,-.071,.254)]:
            with at(x,y,z,roll=-.163*x,pitch=rand(-.137,.043),yaw=x*.372):
                shelf_cap(r)


def riverbank():
    with asset('RootFan',6,58,BARK,.454):
        # Buttresses interlock above ground. Roots taper to threadlike ends.
        for j in range(7):
            with at(yaw=(j-3)*.417,scale=rand(.791,1.11)):
                d=rand(2.16,3.718)
                art.trunk([(-.18,3.229,0,.248),(.293,1.67,.337,.421),
                          (.074,.946,1.123,.421),(.085,.493,1.462,.331),(.062,.203,2.104,.219),
                          (-.334,.026,d-.13,.091),(-.528,-.217,d,.022)],9,3)
                art.moss([(.042,.037,d,.056),(.045,.362,2.001,.208),(.068,.84,1.478,.268),
                          (.13,1.282,1.021,.239),(.218,1.76,.598,.03)],steps=3)
    with asset('Haircap',14,58,LIME,.314):
        for j in range(23):
            a=j*2.39
            r=.141*(j+1)**.5
            x,z=r*cos(a),r*sin(a)
            y=.137-r*.181
            c=pick(FOLIAGE)
            loft(c,[(x,y-.216,z,.174,.196),(x,y+.027,z,.218,.204),(x,y+rand(.062,.137),z,.084,.093)],6,.17)
            for i in range(3):
                with at(x,y+.051,z,yaw=a+i*2.184):
                    leafblade(pick(FOLIAGE),(0,0,0),(.117,rand(.079,.192),.129),.047)
            if j%3==2:
                for u,v in ((-.09,.147),(.079,.234)):
                    rod('a68432',(x,y+.079,z),(x+u,y+v,z),.009,n=4)
                    oval('e5bc59',x+u,y+v,z,.021,.036,.023,4)
    with asset('MercyBell',18,58,LIME,.101):
        for k in range(4):
            with at(yaw=k*2.4,scale=rand(.69,1.12)):
                x=.251
                chain('7e973d',[(0,0,0),(x,.497,0),(x+.063,.842,0),
                             (x+.014,1.148,0),(x-.058,1.224,0)],[.016,.016,.013,.008,.003],5)
                for j in range(13):
                    with at(x+.047-.019*j*.286,.514+j*.051,0,yaw=j*2.42,scale=1-j*.038):
                        c=pick(('b74377','9b54a3','e283aa','a05094'))
                        loft(c,[(.142,0,0,.049,.051),(.111,.073,0,.057,.061),
                                (.068,.112,0,.032,.031),(.013,.113,0,.016,.016)],7,.04)
                        oval('ffb2b4',.142,.002,0,.034,.02,.039,5)
                        rod('ffc678',(.142,.013,0),(.151,-.034,0),.011,n=4)
                for j in range(5):
                    with at(x,.139+j*.072,0,yaw=j*2.4):
                        leafblade('759635',(0,0,0),(0,.169,.284),.073,bend=(0,.061,0))
    with asset('Scree',23,58,STONE,.306):
        for j in range(12):
            with at(rand(-1.06,1.06),rand(-.036,.041),rand(-.383,.362),
                    yaw=rand(0,6.281),scale=rand(.081,.351)):
                c=pick(('706764','766966','48494c','6f7169','8f8577'))
                loft(c,[(0,-.619,0,.946,.725),(-.04,.02,.1,1.042,.726),
                        (.166,.394,.071,.726,.508),(.132,.421,.083,.417,.312)],6,.156,shade=.164)


def build():
    b.group('12 · Wheelhouse and guild')
    crossing()
    stack()
    timberfront()
    b.group('13 · The banks')
    shrooms()
    riverbank()
