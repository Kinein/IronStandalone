"""Dry Mouth uses the elevated timber haulage line. Spring Mouth follows the water."""
from craft import (BOARDS, DARK, GOLD, HOLLOW, IRON, LIME, MOSS, SLATES, STEEL, STONE, TIMBER, V,
    asset, at, beam, cable, chain, cos, diamond, finish, flagstone, hoop, lamp, lathe, loft,
    oval, pi, pick, pin, plank, rand, ridge, rod, scallop, sin, strip, tau)
from wild import leaf_spray

SHALE=('715941','6f5749','95755b','96735f','926e4a','87634b','794f39')
ORE=('7c6350','a9754d','7e5740','997657','ba8a50')


def trestle():
    for s in (-1,1):
        for y in [-.298,-.63]:
            plank(TIMBER[1],0,y,s*1.173,6.0,.324,.337,.027)
        for t in [-1,1]:
            x=t*2.821
            beam('663c26',(x,-7.92,s*1.943),(x,-.21,s*1.114),.318)
        for i in [-1,1]:
            beam('90512c',(-i*2.865,-.588,s*1.38),(i*2.865,-6.727,s*1.877),.22)
        with finish(surface='iron'):
            plank(IRON,0,.032,s*.651,6,.061,.17,.011)
            plank(IRON,0,.094,s*.651,6,.082,.08)
            plank('857d78',0,.147,s*.651,6,.044,.138,.011)
        with at(yaw=0 if s==1 else pi):
            plank(TIMBER[1],0,-4.917,1.533,5.651,.233,.267,.023)
            for x in (-2.82,2.82):
                plank('75452d',x,-.655,1.473,.342,.763,.117,.012)
                for y in (-.439,-.873):
                    pin(x,y,1.542,.061,IRON)
                for y in (-4.976,-6.483):
                    plank(IRON,x,y,1.113-.107*y,.391,.163,.418,.016)
                    pin(x,y,1.332-.107*y,.053)
            pin(0,-3.65,1.766,.077,IRON)
    for i in range(16):
        x=(i-7.5)*.375
        plank(pick(BOARDS),x,-.092,0,.361,.184,rand(3.43,3.57),.015)
        for s in (-1,1):
            plank(IRON,x,.025,s*.79,.058,.068,.142,.008)
            rod(IRON,(x,-.033,s*1.12),(x,.011,s*1.12),.032,n=6)
    for x in [-2.814,2.814]:
        for y in [-.493,-4.921,-6.825]:
            plank('663821',x,y,0,.244,.25,2.493-.216*y,.013)


def sluice():
    for s in (-1,1):
        plank(TIMBER[1],s*1.626,1.767,.117,.369,4.145,.416,.025)
        with finish(STONE):
            for j in range(5):
                plank(pick(SLATES),s*1.635,-.365+.35*j,.108,rand(.811,.898),.345,rand(1.166,1.259),.043)
            for j in range(5):
                plank(pick(SLATES),s*1.548,-.227,.961+.591*j,.68,.772,.594,.046)
                if j%2==0:
                    flagstone(s*1.573,.163,.961+.591*j,.394,.326,.153)
        ridge((s*1.607,2.214,.184),(s*.768,3.436,.184),.221,.237,TIMBER[0])
        for y in [1.341,3.583]:
            plank(IRON,s*1.626,y,.113,.392,.198,.451,.011)
            pin(s*1.626,y,.345,.056,'c5956c')
        plank(TIMBER[3],s*1.163,1.224,.145,.215,1.61,.12,.021)
        for y in [.69,1.248,1.849]:
            pin(s*1.16,y,.22,.033)
        # An open, cantilevered roof leaves the winch readable.
        with at(y=3.63,z=.336):
            ridge((0,1.018,0),(s*2.412,-.142,0),.179,2.571,'623727')
            for j in range(7):
                with at(s*(j+.548)*.362,1.175-(j+.48)*.174,0,roll=-s*.449):
                    for k in range(5):
                        plank(pick(['55575b','685856','6c6766','65524b']),0,0,(k-2)*.538,
                              .469,.133,.532,.021)
            ridge((0,1.018,1.277),(s*2.412,-.142,1.277),.159,.162,pick(BOARDS))
            beam(TIMBER[1],(s*1.605,-1.558,-.12),(s*1.605,.16,1.084),.146)
            plank(DARK,s*1.601,.121,0,.179,.17,2.648,.012)
    plank(TIMBER[3],0,3.616,0,4.013,.387,.512,.028)
    plank(TIMBER[3],0,4.044,1.62,.147,1.266,.193,.018)
    for j in range(5):
        plank(pick(BOARDS),0,.836+j*.273,0,2.944,.267,.208,.016)
    rod(DARK,(-1.6,2.651,.091),(1.6,2.651,.091),.131,n=10)
    for s in [-1,1]:
        for i in range(5):
            with at(s*(.611+.048*i),2.651,.091,roll=pi/2):
                hoop('c69152',0,0,0,.149,.046,.048,10)
        cable('ce9250',[(s*.686,2.674,.251),(s*.686,1.753,.212),(s*.68,1.751,.096)],.024)
        scallop(s*.68,1.74,.151)
    wheel(.137,2.615,.343)
    lamp(1.126,3.878,1.432,1.207)
    rod(IRON,(1.126,3.86,1.395),(1.126,3.978,1.395),.039,n=6)


def wheel(x,y,z):
    with at(x,y,z):
        rod(IRON,(0,0,-.32),(0,0,.294),.119,n=10)
        with finish(surface='iron'):
            with at(z=.19,pitch=pi/2):
                hoop('8a4524',0,0,0,.472,.076,.085,18)
                hoop('d9863d',0,.047,0,.472,.032,.015,18)
            for j in range(6):
                with at(roll=j*tau/6):
                    rod('99512b',(0,.058,.15),(0,.449,.199),.036,n=6)
            pin(0,0,.292,.081,GOLD)
            rod(IRON,(0,-.47,.176),(0,-.47,.52),.029,n=7)
            rod(TIMBER[0],(0,-.47,.353),(0,-.47,.526),.047,.062,9)


def minecart():
    for x in (-.682,.682):
        rod(IRON,(x,.274,-.85),(x,.274,.85),.081,n=8)
        for s in [-1,1]:
            with at(x,.282,0,yaw=0 if s==1 else pi),finish(surface='iron'):
                rod(IRON,(0,0,.574),(0,0,.748),.281,n=18)
                rod('756e6e',(0,0,.548),(0,0,.589),.321,n=18)
                with at(z=.742,pitch=pi/2):
                    hoop('99816b',0,0,0,.225,.038,.033,14)
                pin(0,0,.856,.087,GOLD)
                for i in range(5):
                    pin(.161*cos(i*tau/5),.161*sin(i*tau/5),.749,.019,STEEL)
    plank('5f3826',0,.538,0,2.06,.124,1.408,.027)
    for i in range(5):
        for s in (-1,1):
            plank(pick(BOARDS),0,.665+i*.179,s*(.694+i*.035),2.021+i*.068,.171,.118,.016)
            plank(pick(BOARDS),s*(.95+i*.034),.665+i*.179,0,.104,.171,1.304+i*.068,.014)
    for s in [-1,1]:
        with at(yaw=0 if s==1 else pi):
            plank(DARK,0,1.51,.828,2.381,.099,.173,.016)
            plank(DARK,1.116,1.51,0,.139,.099,1.583,.016)
            with finish(surface='iron'):
                for v in [-1,1]:
                    plank(IRON,.753*v,.398,0,.19,.346,1.239,.034)
                    with at(.911*v,1.039,.829,pitch=.193,roll=-v*.167):
                        plank(IRON,0,0,0,.122,.999,.064,.012)
                        for k in [-.364,0,.349]:
                            pin(0,k,.032,.028,'c69970')
                plank(IRON,0,.584,.794,2.151,.097,.139,.012)
            rod(IRON,(1.013,.521,0),(1.33,.521,0),.043,n=6)
            with at(1.367,.521,0,yaw=pi/2):
                wheel_r=.086
                hoop(IRON,0,0,0,wheel_r,.045,.056,8)
    with finish(STONE):
        for j in range(19):
            x,z=rand(-.845,.845),rand(-.482,.482)
            oval(pick(ORE),x,1.321-.114*(x*x+z*z),z,rand(.19,.328),rand(.161,.355),.247,n=5,noise=.23)


def rockbank():
    for i in range(5):
        x=(i-2)*1.491
        h=rand(6.7,9.3)
        loft(pick(SHALE),[(x,-.88,0,1.431,1.848),
             (x+.136,1.691,.181,1.06,1.42),(x-.276,h*.65,-.159,1.13,1.45),
             (x-.394,h*.941,-.27,1.04,1.14),(x-.21,h,-.33,.764,.914)],7,.128,i*.214)
        for j in range(4):
            y=h*(.046+.227*j)+rand(-.641,.189)
            x0=x+rand(-.648,.411)
            d=rand(1.171,1.624)-.142*j
            k=h*rand(.153,.327)
            c=pick(SHALE)
            a=rand(.531,1.226)
            loft(c,[(x0,y,d-.3,.593,.494),(x0-.137,y+.361,d,a,.731),
                    (x0-.374,y+k,d-.116,a*.81,.656),(x0-.29,y+k+.217,d-.167,a*.565,.496)],
                 6,.137,rand(0,1),.115)
            if (i+j*3)%4==0:
                leaf_spray(x0-.184,y+k+.168,d+.159,.516,MOSS)
                chain('69712f',[(x0,y+k+.151,d+.214),(x0-.281,y+k+.031,d+.624),
                      (x0-.366,y+k-.282,d+.697),(x0-.278,y+k-1.159,d+.666)],[.028,.028,.022,.011],5)
                for m in range(4):
                    leaf_spray(x0-.317,y+k-.178*m,d+.725,.237-.022*m,MOSS,4)


def build():
    with asset('Hollowbank · Rail span',HOLLOW,'Deck centre. Link along X every 6 m. Rail heads at 0.169 m.'):
        trestle()
    with asset('Hollowbank · Ore tub',HOLLOW,'Wheel contact. Place on the rail heads.'):
        minecart()
    with asset('Hollowbank · Old sluice',HOLLOW,'Spillway lip. Outflow to −Y.'):
        sluice()
    with asset('Hollowbank · Cut bank',HOLLOW,'At base of outcrop, ledges facing −Y.',STONE):
        rockbank()


    with asset('Hollowbank · Spillway',HOLLOW,'Fit to Old sluice. Drop to pool at −5.4 m.',LIME,0):
        spillway()
    with asset('Hollowbank · Medicine satchel',HOLLOW,'Base of satchel. Loose pickup for the cache.',LIME,.06):
        satchel()
    with asset('Hollowbank · Pit props',HOLLOW,'Place across a tunnel entrance at deck level. Clear opening 3.8 m.'):
        pitprops()
    with asset('Hollowbank · Haul track',HOLLOW,'Centre of a 6 m section along Y. Rail heads at 0.169 m.'):
        for i in range(10):
            plank(pick(TIMBER),0,-.013,(i-4.5)*.6,rand(1.996,2.184),.124,.222,.016)
        with finish(surface='iron'):
            for x in [-.651,.651]:
                plank(IRON,x,.054,0,.172,.037,6)
                plank(IRON,x,.099,0,.092,.093,6)
                plank('857d78',x,.147,0,.14,.044,6,.007)
                for i in range(10):
                    rod(IRON,(x*1.234,.038,(i-4.5)*.6),(x*1.234,.087,(i-4.5)*.6),.028,n=6)
    with asset('Hollowbank · Spring run',HOLLOW,'Fit to Old sluice at the lower cave entrance. Water runs forward.',LIME,.04):
        with finish(surface='water'):
            grid=[]
            for j,(z,y,r) in enumerate([(-1.183,.44,1.31),(-.081,.455,1.29),(.389,.322,1.21),
                    (.686,.154,1.21),(.961,.113,1.228),(2.756,.081,1.246),(3.561,.042,1.222),
                    (4.363,.045,1.681),(5.118,.041,1.329),(5.861,.013,.721),(6.328,-.009,.23)]):
                grid.append([(r*u/6+.126*sin(.91*j),y+.011*cos(2.211*u+j),z+.069*sin(u+.53*j))
                             for u in range(-6,7)])
            strip(lambda i,j:pick(('79acb7','5190a6','619db3')),grid,(0,-.078,-.042))
            for i in range(19):
                oval('c6e8ed',rand(-1.06,1.014),.113,rand(.804,1.251),.106,.054,.152,n=6)
        for s in [-1,1]:
            for j in range(7):
                x=s*(1.744-.162*max(0,j-2))
                flagstone(x,rand(.071,.231),3.7+.389*j,rand(.246,.459),.379,.378)


def spillway():
    # Keep the whole tongue of the waterfall continuous over both rocky lips.
    profile=[(-1.6,.529),(-.035,.492),(.447,.401),(.61,.241),(.714,.099),
             (.901,.06),(1.6,.085),(2.766,.054),(3.637,.07),(3.881,.048),
             (4.132,-.016),(4.315,-.228),(4.446,-.61),(4.651,-1.38),
             (4.838,-2.62),(4.906,-3.747),(5.16,-5.409),(5.38,-5.546)]
    def flow(i,u):
        z,y=profile[i]
        t=max(0,(i-10)/6)
        return (u*(1.231-.183*t)+.135*sin(t*4.83),
                y+sin(u*14+i*1.333)*.035+cos(u*5.61)*.012,
                z+.032*sin(15*u)+.123*t*sin(11*u+1.79))
    with finish(surface='water'):
        strip(lambda i,j:pick(('286e81','3e8196','389da5','5ca0ae')) if i<10
              else pick(('72cad7','a4e0ea','65b5c5','74b6bf','4da6b6')),
              [[flow(i,j/13) for j in range(-13,14)] for i in range(len(profile))],
              (0,-.116,-.134),.065)
        for k in range(24):
            u=(k-12)/12
            a=pick([5,7,9,10,11,12])
            length=pick([4,5,6])
            pts=[V(flow(i,u))+V((0,.026,.031)) for i in range(a,min(a+length,18))]
            chain(pick(('b3e1df','f2fdf6','ebfbf6','79c6d3')),pts,[.005]+
                  [rand(.011,.033) for q in pts[2:]]+[.004],5)
        for j in range(34):
            x=rand(-1.26,1.26)
            oval('a8d7dc',x,-5.296+rand(-.068,.14),rand(4.973,5.627),rand(.157,.369),
                 rand(.089,.243),rand(.152,.377),n=6,noise=.11)
        for j in range(27):
            oval(pick(['b3e6ee','dfefed']),rand(-1.16,1.16),.081,rand(.85,1.138),
                 rand(.061,.191),rand(.02,.105),rand(.139,.336),n=6)
        for j in range(32):
            oval('d0f0f3',rand(-1.397,1.381),rand(-5.112,-4.731),rand(5.016,5.577),.023,.053,.027,n=5)


def pitprops():
    for s in [-1,1]:
        ridge((s*2.176,-.091,0),(s*1.956,3.994,0),.326,.416,'7d412b')
        ridge((s*1.997,2.788,0),(s*1.156,3.753,0),.259,.251,'af6733')
        for h in (.48,3.836):
            x=s*(2.176-.055*h)
            plank(IRON,x,h,0,.371,.21,.458,.013)
            pin(x,h,.232,.061,'ae8359')
        with finish(STONE):
            plank(pick(SLATES),s*2.162,.109,0,.624,.486,.666,.068)
    plank(TIMBER[1],0,3.811,0,4.987,.387,.314,.048)
    rod(IRON,(1.927,3.91,.198),(1.927,3.91,.814),.056,n=7)
    lamp(1.927,3.907,.733,1.779)


def satchel():
    with finish(surface='linen'):
        loft('214286',[(0,0,0,.304,.191),(0,.068,0,.417,.218),
             (0,.336,0,.386,.216),(0,.473,0,.361,.159),(0,.502,0,.308,.095)],10,.054)
        strip(lambda i,j:'a05a2b' if j in (1,10) or i==6 else '3f74c6',
            [[((j-5)*.069,h+.041*(abs(j-5)/5)**2,z-.048*(abs(j-5)/5)**2) for j in range(11)]
             for h,z in ((.369,-.147),(.503,-.133),(.53,.047),(.483,.181),(.36,.245),
                         (.245,.261),(.222,.254))],(0,-.013,-.009))
    cable('784529',[(-.344,.32,.034),(-.477,.229,.062),(-.51,.059,.139),(-.547,.025,.288),
          (-.423,.023,.404),(-.239,.022,.416),(-.111,.021,.389)],.033,7)
    for s in [-1,1]:
        plank('754431',.229*s,.216,.219,.066,.379,.041,.012)
        for u in (-1,1):
            plank(GOLD,.229*s+.048*u,.195,.251,.019,.115,.026,.004)
            plank(GOLD,.229*s,.195+.055*u,.251,.119,.021,.027,.004)
        pin(.229*s,.121,.254,.013,GOLD)
    diamond('e6d49d',0,.334,.249,.077)
    diamond('367c5a',0,.334,.265,.051)
    lathe('427a61',.344,-.104,[(.139,.083),(.368,.083),(.422,.046),(.506,.046),(.519,.062)],9)
    lathe('b98b51',.344,-.104,[(.512,.041),(.569,.05)],9)
