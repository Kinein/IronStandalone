"""Silkwood's level limestone rooms, anchors for webbing and the pit winch."""
from craft import (BOARDS, DARK, HOLLOW, IRON, LIME, SILK, STONE, TIMBER, V, WOOD, asset, at, beam,
    cable, cos, finish, hoop, loft, pi, pick, pin, plank, quilt, rand, rod, sin, tau)
from wild import root

CHERT=('4c5051','4f4754','655b61','71706e','5a6565','655c64','45474d')
SILKS=('b3c9ce','bbd3d6','e4e9e3','cecfc9','b6c1bd','d7ded6')


def pillar(web=True):
    for j in range(6):
        a=j*2.39
        x,z=cos(a)*.452,sin(a)*.418
        r=rand(.337,.587)
        loft(pick(CHERT),[(x*1.7,-.234,z*1.36,r*1.44,r*1.62),(x,.956,z,r*1.121,r*1.29),
                 (x+.213,2.284,z+.079,r,r*.767),(x+.37,3.407,z,r*.82,r*.726),
                 (x+.214,4.939,z,r*1.216,r*1.175),(x+.228,5.541,z,r*1.39,r*1.172)],6,.118,a)
    for i in range(13):
        with at(yaw=i*2.39):
            r=rand(.151,.35)
            h=rand(.431,1.51)
            loft(pick(CHERT),[(.94,-.069,0,r,r),(1.04,h*.239,0,r*.93,r*.861),(.951,h,0,.052,.045)],6,.11)
            loft(pick(CHERT),[(.92,5.4-h,0,.016,.018),(.93,5.256-h*.31,0,r*.829,r),
                                 (.884,5.573,0,r*1.06,r*1.017)],6,.096)
    if not web:
        return
    with finish(LIME,'thread'):
        for i in range(7):
            p=[]
            for j in range(24):
                a=j*tau/20
                p.append((.296+cos(a)*.859,2.871+i*.087+.302*sin(a+.7*i),sin(a)*.904))
            cable(pick(SILKS),p,rand(.009,.021),5)


def vault():
    for i in range(8):
        x=i*.966-3.348
        y=rand(4.829,5.681)-.07*x*x
        loft(pick(CHERT),[(x,y,0,.416,.879),(x+.119,y+.322,0,.828,1.539),
             (x,y+1.266,.128,.912,1.781),(x-.014,y+2.104,0,.723,1.603)],6,.169,i)
        for j in range(3):
            u,v=x+rand(-.535,.416),rand(-.949,.935)
            h=rand(.145,1.317)
            loft(pick(CHERT),[(u,y-h,v,.03,.044),(u-.122,y+.153,v,.192,.192),
                 (u-.031,y+.811,v,.344,.364)],6,.152)
    root([(-4.3,1.17,-.37,.37),(-3.55,3.611,.314,.392),(-2.87,4.413,.928,.223),
         (-.938,5.264,1.017,.257),(1.431,5.523,.066,.132)],8,3)


def winch():
    for x in [-.804,.804]:
        plank(TIMBER[1],x,.093,0,.226,.221,1.519,.027)
        plank(TIMBER[0],x,.784,0,.187,1.52,.213,.019)
        plank(IRON,x,1.329,0,.251,.254,.344,.02)
        for s in [-1,1]:
            beam(pick(BOARDS),(x,.161,s*.638),(x,.997,0),.124)
            pin(x,.123,s*.769,.042)
    rod(TIMBER[1],(-1.266,1.291,0),(1.059,1.291,0),.117,n=8)
    for x in [-.501,.501]:
        rod(DARK,(x,1.291,0),(x+.086,1.291,0),.371,n=12)
    with at(0,1.291,0,roll=pi/2):
        for j in range(26):
            hoop('b88e54',0,(j-12.5)*.032,0,.261+.011*sin(1.678*j),.057,.042,12)
        hoop('603826',0,1.19,0,.561,.073,.081,14)
    for i in range(6):
        a=i*tau/6
        rod('864325',(-1.19,1.292,0),(-1.19,1.292+.718*cos(a),.718*sin(a)),.044,.039,6)
    cable('c1a06b',[(0,1.468,.173),(0,1.298,.287),(.121,.191,.503),(.123,-.93,.986)],.019)


def build():
    with asset('Web trail · Column',SILK,'Limestone foot. Reaches the vaulted ceiling at 5.4 m.',STONE,.142):
        pillar()
    with asset('Hollowbank · Bare column',HOLLOW,'Limestone foot. Dry rock at an excavation.',STONE,.143):
        pillar(False)
    with asset('Web trail · Vault',SILK,'Floor below arch. Place the columns 3.5 m either side.',STONE,.117):
        vault()
    with asset('Web trail · Pit winch',SILK,'On the near lip with the rope over the drop.',WOOD,.159):
        winch()
    with asset('Web trail · Empty cocoon',SILK,'Bottom of the split casing. Tie to the vault 3.9 m above the pivot.',LIME,.018):
        cocoon()
    with asset('Web trail · Broken basket',SILK,'On the footpath. Split wicker points toward −Y.'):
        torn_wicker()
    with asset('Web trail · Side web',SILK,'At ground midway between columns 7 m apart. Slack strands at left.',LIME,0):
        dragline()


def cocoon():
    """Open, hollow casing with two frayed lips, suspended from a stone above."""
    with finish(LIME,'silk'):
        # The opening always faces forward. Leave the seam unstitched.
        profile=[(.008,.04,.06),(.141,.239,.149),(.43,.39,.395),(.921,.487,.746),
                 (1.266,.493,.817),(1.786,.417,.609),(2.041,.286,.274),
                 (2.394,.131,.088),(2.609,.062,.015)]
        front,back=[],[]
        for i,(y,r,w) in enumerate(profile):
            edges=[]
            lining=[]
            for j in range(19):
                a=w+j*(tau-2*w)/18+.116*cos(i*.83)
                radius=r*(1+.073*sin(i*2.71+j*.83))
                h=y+.031*sin(2*a+i*.561)
                x=.091*sin(2*y)
                z=.086*cos(y)
                edges.append((x+radius*sin(a),h,z+radius*cos(a)))
                lining.append((x+(radius-.029)*sin(a),h-.004,z+(radius-.029)*cos(a)))
            front.append(edges)
            back.append(lining)
        quilt(lambda i,j:'a8b8ba' if i in (0,3,7) else 'cddcdc',front,back)
    with finish(LIME,'thread'):
        for i in range(1,len(profile)-1):
            cable(pick(SILKS),front[i],.023,5)
            a=front[i]
            b=front[i+1]
            strand=[V(u).lerp(V(v),.423+.391*sin(j*.492+i*.65)) for j,(u,v) in enumerate(zip(a,b))]
            cable(pick(SILKS),strand,.014,5)
            if i%2==0:
                for j in (0,-1):
                    end=V(a[j])
                    side=-1 if j==0 else 1
                    cable('d2dcde',[end,end+V((side*.057,-.096,.036)),
                          end+V((side*.046,-.186,.042))],.012,4)
        for j in (0,-1):
            cable('d0dae2',[row[j] for row in front],.028)
        for i in range(4):
            cable(pick(SILKS),[front[-1][i*5],(-.083,2.886,-.034),
                    ((i-1.42)*.392,3.911,.354*cos(i*3))],.015+.003*i,5)


def torn_wicker():
    """A split rim and several loose strands leave a visible gap at the front."""
    rod('76502e',(0,.003,0),(0,.061,0),.315,n=14)
    for i in range(15):
        a=(i-7)*.371+pi
        h=rand(.413,.509) if 1<i<13 else rand(.173,.337)
        rod('ad7040',(.258*sin(a),.018,.265*cos(a)),(.372*sin(a),h,.37*cos(a)),.026,.018,n=5)
    for i in range(11):
        y=.065+.035*i
        r=.276+.01*i
        first=.434+.064*i
        last=tau-first-.207*sin(i*1.74)
        p=[]
        for j in range(19):
            a=first+(last-first)*j/18
            bend=.083*sin(i*1.49) if j==0 or j==18 else 0
            p.append(((r+bend)*sin(a),y+bend,(r+bend)*cos(a)))
        cable(pick(('b57535','c58b43','87512d')),p,.019,5)
    cable('b68556',[(-.336,.41,.018),(-.324,.732,-.167),(-.129,.827,-.239),
                     (.228,.731,-.183),(.404,.481,-.064)],.028)
    cable('d09a5e',[(.124,.083,.234),(.165,.076,.371),(.136,.027,.577),(.301,.019,.715)],.018,5)


def dragline():
    """Slack wall web, stretched between the left and rear columns."""
    with finish(LIME,'thread'):
        start=V((-3.5,.008,0))
        anchors=[(-3.42,5.51,.018),(-2.086,5.93,-.117),(-.36,5.941,-.078),
                 (1.64,5.89,.018),(3.511,5.129,.028),(3.581,3.812,-.114),
                 (3.53,2.619,0),(3.63,1.614,.068),(3.671,.193,-.142)]
        hub=V((-1.756,2.062,.38))
        def strand(i,t):
            return hub.lerp(V(anchors[i]),t)+V((0,-.331*sin(pi*t),.088*sin(pi*t)))
        for i in range(len(anchors)):
            cable(pick(SILKS),[strand(i,j/8) for j in range(9)],.012+(i%3)*.008)
            if not i:
                continue
            for j in range(1,9):
                if (i+j*2)%12<2 or i==6 and j>4:
                    continue
                a=strand(i,j*.111+.029*sin(i*.671))
                b=strand(i-1,j*.111+.029*sin((i-1)*.671))
                cable(pick(SILKS),[a,a.lerp(b,.55)+V((0,-.032*j,.076)),b],.012,4)
        for i in range(8):
            target=V((-3.518,i*.668,0)) if i else start
            cable(pick(SILKS),[hub,hub.lerp(target,.42)+V((0,-.124,.141)),target],.014)
        for x in (-1.432,-.542,1.213):
            cable(pick(SILKS),[hub,(x,1.194,.327),(x+.153,-.088,.556)],.017,5)
