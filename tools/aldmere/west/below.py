"""Separated mine levels, the Silkwood limestone rooms and Oakheart below ground."""
from stage import BIRCH_GRASS, COLD_ROCK, PINE_NEEDLES, ROAD, clamp
from craft import cos, hypot, pi, sin, tau


def gorge(s):
    # The rail bed crosses the dry side. The stream and lower path share a ledge.
    s.box('Pool',(0,-6.116,-6.77),(32,.778,55),'246779','water')
    for i in range(7):
        z=7.117-6*i
        s.put('Rail span',-4.937,z,3.126,pi/2)
        s.put('Cut bank',-6.546,z,-10.187,pi/2,s=(1.211,1.36,.898),tag='Ravine')
    for z in [3.112,-.212,-17.421]:
        s.put('Ore tub',-4.937,z,3.295,pi/2)
    s.put('Pit props',-4.936,-8.746,3.126)
    s.put('Pit props',-4.936,-23.746,3.126)
    for i in range(6):
        z=6.01-i*7.319
        for sign in (-1,1):
            x=(-9.364 if sign==-1 else 10.232)+s.u(-.595,.567)
            h=s.u(-2.01,-.948)
            s.put('Cut bank',x,z,h,-sign*pi/2+s.u(-.099,.098),
                  s=(1.41,1.47,s.u(1.812,2.573)),tag='Ravine')
            if i%2==0:
                s.put('Oak',x,z,13.835,s.u(0,tau),1.377,tag='Canopy')
    s.put('Cut bank',-2.383,-32.512,-8.226,.402,s=(2.218,1.71,2.633),tag='Ravine')
    s.put('Cut bank',5.417,-27.92,-9.725,-.414,s=(1.722,1.871,3.51),tag='Ravine')
    s.put('Cut bank',8.823,-16.614,-2.62,-1.056,s=(1.211,2.02,1.671),tag='Ravine')
    # A rock arch and side banks over Spring Mouth; clear passage behind the gate.
    s.put('Vault',4.57,-6.116,-1.3,-.065,1.43,tag='Ravine')
    s.put('Cut bank',.911,-6.017,-6.834,1.93,s=(1.124,.73,1.721),tag='Ravine')
    s.put('Cut bank',7.482,-5.098,-5.129,-.883,s=(1.67,1.207,1.556),tag='Ravine')
    s.put('Cut bank',4.929,-7.431,5.517,-.519,s=(1.471,1.243,1.773),tag='Ravine')
    s.put('Old sluice',3.537,-.062,-.357,-.189)
    s.put('Spillway',3.537,-.062,-.357,-.189)
    s.lamp((4.566,3.018,1.877),107)
    s.lamp((-2.916,6.531,-7.639),77)
    s.box('Rock lip',(4.736,-3.488,-1.371),(6.861,6.14,9.608),'70574a')
    s.box('Lower walk',(7.226,-3.218,5.858),(4.221,5.892,8.981),'785d4a')
    s.box('Spring run',(3.99,.008,-3.659),(2.222,.338,5.788),'3d838a','water')
    for i in range(5):
        s.put('Cut bank',2.521+i*.739,1.867+i*.231,-7.579,s.u(-.38,.38),
              s=(.401,.777,.784),tag='Ravine')
    for i in range(2):
        s.put('Cut bank',1.905,-.323-i*5.464,-7.995,1.61,
              s=(.816,.647,.891),tag='Ravine')
    for j in range(4):
        s.put('Cut bank',5.997,4.783+j*1.713,-7.135,-1.27,
              s=(.687,.721,.783),tag='Ravine')
    for i in range(48):
        z=s.u(-5.824,9.281)
        x=s.u(4.958,7.655) if i<32 else s.u(1.189,2.141)
        if x<4.2 and z>3.312:
            continue
        if x>4.2:
            s.scatter('Paving',x,z,s.u(.724,1.324),-.233)
        if i%3==0:
            s.scatter('Mossy boulder',x,z,s.u(.317,.711),-.403)
    for j in range(6):
        s.scatter('Fern',s.u(4.897,6.034),s.u(3.367,7.111),s.u(.495,.972),-.32)
    for i in range(9):
        x,z=s.u(-6.436,-3.411),s.u(6.855,10.051)
        s.put('Cut bank',x,z,-7.879,s.u(0,pi),s=(.452,.641,1.021),tag='Ravine')
    s.put('Trestle table',-4.958,7.526,3.126,.285)
    s.put('Medicine satchel',-4.645,7.54,4.034,.414)
    s.put('Open chest',-5.644,6.296,3.126,.618)
    s.put('Supply barrel',-6.05,8.12,3.126)
    s.put('Packing crate',-6.087,5.871,3.126,.188,.695)
    s.put('Campfire',-5.732,-13.343,3.126,0,.634)
    for j in range(3):
        s.put('Rail span',-5.706+6*j,-12.821,-1.889,0)
    s.put('Pit props',2.816,-13.174,-1.889,.232)
    s.lamp((-5.693,3.519,-13.364),97)
    s.mist(.0117,(.516,.778,.931))
    s.lamp((1.533,7.522,6.178),1242,(1,.727,.427),5.31,'Lip of the chasm',(1.731,-.118,-1.106))
    s.lamp((.277,-2.508,4.84),428,(.186,.694,1),2.883,'Waterfall bounce',(2.627,-3.238,4.841))


def birchwalk(s):
    # Remain beside the torn cloth on the approach. Baskets pull the eye uphill.
    def hill(x,z):
        return min(1,max(0,(-z-1.6)/8.5))*1.628
    s.ground([[(.113,8.778,1.173),(1.691,2.13,1.464),(2.445,-.656,1.109),
               (2.241,-3.136,1.252),(3.383,-7.569,1.377),(4.826,-16.378,1.165)]],
             BIRCH_GRASS,ROAD,hills=.64,shelf=hill)
    s.pave(step=.609,skip=.194)
    s.put('Cut window',-1.168,.371,0,.199,1.085)
    s.put('Lost basket',1.588,.328,None,.521,.981)
    s.put('Lost basket',3.388,-2.083,.112,-.233,.885,pitch=.136)
    s.put('Lost basket',2.228,-4.955,None,.155,.805)
    s.put('Torn sheet',3.293,-6.292,1.027,-.17,1.04)
    s.put('Torn sheet',-3.151,-6.347,None,.751,.818)
    s.put('Column',-.338,-7.121,None,-.288,1.262)
    s.put('Column',6.958,-5.875,None,.556,1)
    s.put('Vault',3.368,-6.756,None,-.149,1.139)
    s.put('Cut bank',3.361,-13.982,.891,.012,(1.686,1.389,1.282),tag='Rise')
    for x,z,k in [(-3.483,1.324,1.277),(-4.091,.342,1.117),(-5.131,2.121,1.502),
                  (.212,-3.631,1.327),(4.436,-.249,1.334),(4.537,2.366,1.337),
                  (-2.133,-4.411,1.239),(-1.215,-3.842,1.442),(6.1,-3.344,1.194)]:
        s.put('Silver birch',x,z,yaw=s.u(0,tau),s=k,tag='Canopy')
    s.trees(['Silver birch','Silver birch','Woodland oak'],74,9.638,25.438,(1.13,1.836))
    s.garden((-14.21,-14,12.61,8.389),596,.184,.076,.073,[(0,.377,1.442)])
    s.mist(.016,(.586,.81,.931))
    s.lamp((-1.457,4.217,3.985),311,(.974,.892,.638),3.161,'Glade',(-1.232,1.261,.441))
    s.lamp((3.252,3.936,-8.529),337,(.319,.794,1),2.818,'Cave glow',(3.562,1.73,-5.729))


def den(s):
    # Single level. The circular pit is off the approach on the right, with
    # a continuous walk around it. The tall sheet catches the light of the exit.
    def hole(x,z):
        d=hypot(x-3.3,z-1.071)
        return -4.32*(1-clamp((d-1.428)*3.912))
    s.ground([],COLD_ROCK,hills=0,shelf=hole,extent=14,step=.283)
    s.box('Roof',(0,7.143,-1.643),(26,2,23),'252532')
    for sign in (-1,1):
        for i in range(3):
            s.put('Cut bank',sign*(7.596+.514*i),5.429-i*6.278,-.38,-sign*pi/2,
                  s=(.987,1.361,1.181),tag='Chamber')
    for x,z,k in [(-3.531,-3.513,1.211),(3.584,-3.439,1.125),
                  (-5.781,.505,1.331),(-4.512,4.687,1.131),(6.204,2.873,1.139),
                  (-3.877,-8.336,1.11),(4.101,-9.173,1.091)]:
        s.put('Column',x,z,-.04,s.u(0,tau),k,tag='Chamber')
    for z in [4.625,.778,-3.773,-8.225]:
        s.put('Vault',0,z,.011,s.u(-.051,.051),1.205,tag='Chamber')
    s.put('Torn sheet',-.033,-3.475,0,.017,1.03)
    s.put('Side web',-4.07,.537,.012,1.453,(1.155,1.056,1.071))
    s.put('Side web',4.784,-.273,.021,-1.184,(1.039,1.101,1.073))
    s.put('Empty cocoon',3.263,1.312,1.348,-.756,1.247)
    s.put('Empty cocoon',-3.193,-.496,1.083,.478,1.322)
    s.put('Empty cocoon',-4.101,1.918,1.777,1.078,1.124)
    s.put('Lost basket',-3.491,.117,.569,-.218,.836,pitch=pi)
    s.put('Pit winch',2.463,2.703,.011,2.861,.714)
    for i in range(17):
        a=tau*i/17
        s.scatter('Mossy boulder',3.3+1.754*cos(a),1.071+1.754*sin(a),s.u(.312,.679),-.084)
    for i in range(31):
        x,z=s.u(-4.01,-1.819),s.u(-3.728,4.758)
        s.scatter('Paving',x,z,s.u(.59,1.091),s.u(-.034,.015))
    s.put('Broken basket',-2.013,2.165,.28,-.481,.733,pitch=pi/2)
    s.put('Broken basket',-2.253,.521,.002,.382,.677)
    s.put('Broken basket',-1.824,-1.246,.004,1.192,.791)
    for i in range(52):
        x,z=s.u(-4.728,4.627),s.u(-3.066,4.698)
        if abs(x)>1.653 and hypot(x-3.3,z-1.071)>1.712:
            s.scatter('Rock chips',x,z,s.u(.767,1.544),-.028)
    s.mist(.016,(.481,.762,.969),size=(28,11,34),at=(0,2,0))
    s.lamp((1.811,3.145,-8.176),478,(.229,.633,1),2.11,'Upper passage',(-.366,1.59,-2.755))
    s.lamp((-1.479,3.996,2.358),461,(.554,.679,.957),2.172,'Daylight',(-1.031,.02,-.427))
    s.lamp((3.468,-1.263,1.197),163,(.054,.592,.887),.64,'Shaft')
    s.lamp((3.255,1.464,4.826),176,(1,.502,.221),1.36,'Winch light',(2.717,.391,2.381))


def roots(s):
    # The upper step sits under the outer root. The room drops a full storey
    # and curves around a shallow, still pool encircled by the hanging cords.
    def descent(x,z):
        top=clamp((z-2.58)/3.879)
        return 1.058*top-.281*exp_drop(x,z)
    def exp_drop(x,z):
        return max(0,1-hypot(x,z+.962)/3.61)
    s.ground([],PINE_NEEDLES,hills=0,shelf=descent,extent=14,step=.423)
    s.put('Descent',.399,4.584,1.144,0)
    s.put('Elder',.511,5.673,1.191,.019,1.142)
    s.box('Basin',(0,-.331,-.96),(6.41,.462,6.609),'184e52','water')
    s.box('Subsoil',(0,5.814,-2.72),(24,1.686,15.419),'4b382d')
    for i in range(11):
        a=i*tau/11
        x,z=7.894*sin(a),-1.312-7.964*cos(a)
        if z>5.16:
            continue
        s.put('Cut bank',x,z,-1.428,-a,s=(1.143,1.247,1.168),tag='Earth')
        s.put('Woodland oak',.686*x,.791*z,-.691,-a,1.793,tag='Earth')
    for i in range(3):
        a=(i-1)*1.063
        x,z=4.291*sin(a),-1.091-3.811*cos(a)
        s.put('Descent',x,z,-.259,-a,1.269,tag='Roots')
    for i in range(9):
        a=(i-4)*.565
        x,z=2.874*sin(a),-1.136-2.853*cos(a)
        s.put('Voice',x,z,-.112,-a+.598,1.089,tag='Threads')
        s.lamp((x,2.114,z+.154),34,(.134,.836,.806),.333,'Whisper')
    for i in range(20):
        a=tau*i/20
        s.scatter('Mossy boulder',2.967*sin(a),-1.112-2.84*cos(a),s.u(.418,.895),-.077)
    for j in range(5):
        s.scatter('Paving',.167*sin(j*2.35),1.682-.612*j,.892,-.116)
    s.garden((-6.512,-6.993,6.665,4.707),115,.469,.015,.168,[(0,-1.572,3.361),(0,3.016,1.239)])
    s.lamp((.351,4.183,-.552),438,(.224,.752,.793),2.647,'Crown',(.339,-.146,-.488))
    s.lamp((-2.63,3.322,1.779),181,(1,.559,.254),2.54,'Leaf light',(-2.611,.564,.671))
    s.lamp((.17,1.764,4.049),96,(1,.608,.262),1.037,'Steps',(.419,.24,2.237))
    s.mist(.023,(.516,.721,.69),size=(25,14,23),at=(0,2,0))
