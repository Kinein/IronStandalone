"""Silkwood's wet yard, the open seam and the Greenward clue."""
from craft import (BOARDS, GOLD, INDIGO, IRON, LIME, SILK, SLATES, STONE, TIMBER, V, asset, at,
    beam, cable, cedar, cos, finish, hoop, lathe, oval, pi, pick, pin, plank, posts, quilt, rand,
    rgb, rod, sin, strip, tau)


def silk_panel(color,index,tension=False):
    # A single fabric shell goes from the front hem, over the rail, and down
    # the back. A taut white strip leans away from its two pegs.
    n=10
    front,back=[],[]
    height=1.48+.38*(.5+.5*sin(index*3.79+.15))
    profile=[('near',1-j/9) for j in range(10)]
    profile += [('arc',k/6) for k in range(1,7)]
    profile += [('far',k/6) for k in range(1,7)]
    for kind,u in profile:
        frow,brow=[],[]
        for j in range(n+1):
            t=j/n
            x=(t-.5)*.695
            bend=.037*cos(4*pi*t+index)+.019*sin(9*pi*t)
            if kind=='arc':
                y=2.581+.088*sin(pi*u)
                z=.088*cos(pi*u)
                shift=V((0,-.013*sin(pi*u),-.013*cos(pi*u)))
            else:
                face=1 if kind=='near' else -1
                hang=height if face==1 else 1.13+.113*cos(index)
                fold=bend*(.72+u)+.035*sin(11*t+index+4.12*u)
                x+=(.407 if tension else .09*sin(index+u*1.72))*u
                y=2.581-hang*u+(.064*sin(t*5+index)+.025*sin(t*14))*u**2
                z=face*(.088+u*(.154+fold)+.116*sin(u*pi+t*.61))
                if tension:
                    y+=u*.34
                    z+=.192*u
                shift=V((0,0,-face*.013))
            p=V((x,y,z))
            frow.append(p)
            brow.append(p+shift)
        front.append(frow)
        back.append(brow)
    def tint(i,j):
        if i in [0,20] or j in [0,n-1]:
            return 'c8a562' if tension else rgb(color,1.31)
        return rgb(color,.99+.064*sin(j*2.114))
    with finish(LIME,'silk'):
        quilt(tint,front,back)
    for x in (-.232,.244):
        with at(x,2.638,.066,pitch=-.142,roll=.1 if tension else 0):
            plank('b87c45',0,0,0,.048,.221,.062,.007)
            plank('d19754',0,.038,-.049,.051,.157,.073,.006)
            pin(0,.026,.03,.014,IRON)
    if tension:
        with finish(LIME,'thread'):
            for j in (3,7):
                start=front[0][j]
                cable('ffebbf',[start,start+V((.042,-.13,.025)),start+V((.07,-.39,.049))],.006,4)


def rack(tension=True):
    for s in (-1,1):
        plank(pick(TIMBER),s*2.135,1.47,0,.19,3.11,.204,.019)
    rod(BOARDS[1],(-2.39,2.581,0),(2.39,2.581,0),.062,n=10)
    for s in (-1,1):
        x=s*2.135
        plank(TIMBER[1],x,.093,0,.311,.183,1.375,.034)
        plank(BOARDS[2],x,2.951,0,.255,.114,.281,.02)
        for t in [-1,1]:
            beam('8d522c',(x,.281,.51*t),(x,.91,.041*t),.105)
            plank(IRON,x,.147,t*.542,.327,.137,.098,.009)
        for y in (.16,2.573):
            plank('52362c',x,y,0,.224,.128,.233,.018)
            pin(x,y,.111,.032,'eaa953')
        with at(x,2.583,0,roll=pi/2):
            for i in range(4):
                hoop('dbad69',0,(i-1.5)*.044-s*.188,0,.075,.028,.034,9)
    for i,c in enumerate([INDIGO[1],INDIGO[2],INDIGO[0],INDIGO[3],'fff0d6' if tension else INDIGO[1]]):
        with at((i-2)*.793-.116,0,0):
            silk_panel(c,i,i==4 and tension)
    if not tension:
        return
    with finish(LIME,'thread'):
        cable('fff5cc',[(-2.135,1.944,.145),(-1.971,1.944,.303),(-.86,1.941,.341),
                        (.51,1.955,.364),(1.916,1.962,.398),(2.135,1.986,.142)],.008,5)
    for x in (-2.135,2.135):
        for j in range(3):
            hoop('d0a259',x,1.947+j*.021,0,.142,.019,.016,8)


def vat():
    with finish(STONE):
        lathe('665449',0,0,[(.007,1.01),(.208,1.021)],14)
        for i in range(14):
            with at(yaw=i*tau/14):
                plank(pick(SLATES),0,.133,.889,.405,.28,.412,.044)
    with finish(STONE,'copper'):
        # Spun bowl with inner wall rather than a flat lid. Raised riveted bands.
        lathe('db7340',0,0,[(.195,.745),(.299,.819),(.633,.898),(.974,.918),
             (1.113,.913),(1.148,.867),(1.116,.835),(.357,.767),(.252,.723)],24)
        for y,r,t,col in [(.33,.835,.068,'81442d'),(.414,.856,.025,'f69e56'),(.923,.919,.077,'8f4227'),
                          (.984,.927,.037,'f8a35a'),(1.11,.926,.075,'e88444'),(1.145,.912,.029,'ffc175')]:
            hoop(col,0,y,0,r,.039,t,24)
        for i in range(24):
            with at(yaw=i*tau/24):
                pin(0,.921,.941,.025,'f8ad5a')
                pin(0,.332,.858,.021,'d58a48')
        for s in (-1,1):
            with at(yaw=s*pi/2,z=0):
                plank('783d28',0,.799,.915,.341,.239,.052,.025)
                cable('7b3f2a',[(-.121,.844,.91),(-.147,.804,1.038),(-.106,.726,1.091),
                                 (.106,.726,1.091),(.147,.804,1.038),(.121,.844,.91)],.03,7)
                for x in [-.129,.129]:
                    pin(x,.86,.95,.023,'efac66')
    with finish(surface='water'):
        lathe('1d397f',0,0,[(.831,.841),(.999,.834)],24)
        for j in range(4):
            with at(.18,1,0,yaw=j*.6):
                a=.61+j*.082
                cable('568ccd',[(.31*cos(a+.19*i),0,.31*sin(a+.19*i)) for i in range(7)],.007,4)
    with finish(LIME,'silk'):
        fabric=[]
        for i,(y,z) in enumerate([(1,.341),(1.052,.664),(1.162,.844),(1.179,.939),(1.067,.991),
                                   (.86,1.016),(.588,.971),(.561,.983)]):
            fabric.append([(-.24+j*.052+.057*sin(i*.671),y+.025*cos(2.31*j),z+.025*sin(2.34*j+i*.245))
                           for j in range(10)])
        strip(lambda i,j:'779bbe' if i==7 else INDIGO[1],fabric,(0,-.013,-.012))
    rod('9e6335',(-.374,.893,.151),(-.816,1.866,-.134),.041,.039,8)
    for j in range(4):
        t=j*.039
        rod('dbaa5e',(-.721-.44*t,1.65+t,-.07-.278*t),(-.73-.44*t,1.681+t,-.078-.278*t),.047,n=8)


def basket():
    lathe('74401e',0,0,[(.008,.282),(.14,.343),(.454,.386),(.491,.359),(.061,.281)],18)
    for i in range(18):
        with at(yaw=i*tau/18):
            rod('ac6834',(0,.023,.278),(0,.471,.381),.019,.021,5)
    for j in range(9):
        r=.291+min(.047,j*.021)+j*.007
        hoop(pick(['d39c5c','a56533','cb873d']),0,.044+j*.047,0,r,.028,.034,18)
    hoop('eeb466',0,.474,0,.382,.051,.041,18)
    for z in (-.014,.014):
        cable('a8662c',[(.378*cos(i*pi/14),.451+.453*sin(i*pi/14),z) for i in range(15)],.022)


def bolt(x,y,z,c):
    with at(x,y,z):
        rod(c,(0,0,-.466),(0,0,.423),.135,n=14)
        rod('89472a',(0,0,-.506),(0,0,.468),.051,n=8)
        with at(pitch=pi/2):
            for r in [.061,.097,.128]:
                hoop(rgb(c,1.35),0,.426,0,r,.009,.009,14)
            hoop('b38542',0,.21,0,.137,.011,.061,14)


def shelf():
    for s in (-1,1):
        for z in [-.42,.42]:
            plank(TIMBER[1],1.181*s,.953,z,.117,1.906,.105,.015)
            pin(s*1.181,1.38,z+.057,.028)
        beam(pick(TIMBER),(s*1.136,.186,-.429),(-s*.236,1.732,-.429),.106)
    for i in range(4):
        plank(pick(BOARDS),0,.197+.482*i,0,2.638,.121,1.07,.017)
        if i>=3:
            continue
        for j in range(6-i):
            bolt(-.891+j*.347+.063*i,.39+i*.482,rand(-.09,.161),pick(INDIGO+('e6cca1',)))
    for i in range(3):
        x=.856-i*.207
        rod('ab6331',(x,1.716,.217),(x,2.026,.217),.052,n=8)
        for j in range(3):
            hoop(INDIGO[i],x,1.775+.065*j,.217,.061,.041,.067,10)
    oval('be7843',-.827,1.915,.043,.245,.242,.219,n=11)
    hoop('593321',-.827,2.121,.043,.11,.053,.085,11)


def cut_cloth():
    with finish(LIME,'thread'):
        cable('f2dfbc',[(-1.85,3.376,0),(-1.11,3.264,.015),(.064,3.21,.096),
                         (1.13,3.291,.021),(1.85,3.341,0)],.017)
    with finish(LIME,'silk'):
        # The window is a gap through four separate draped hems.
        def p(t,v):
            x=-1.396+2.792*t+.105*sin(v*4+t*1.51)
            y=3.217+.131*abs(2*t-1)-v*2.813+.068*v*sin(t*11)
            return (x,y,.081+.135*sin(t*15.22-.216*v)+.046*v*cos(37*t)+.21*v*v)
        for x0,x1,y0,y1 in [(0,.325,0,1),(.67,1,0,1),(.325,.67,0,.346),(.325,.67,.734,1)]:
            grid=[[p(x0+(x1-x0)*j/7,y0+(y1-y0)*k/9) for j in range(8)] for k in range(10)]
            strip('f0d7b4',grid,(0,0,-.014))
        for t in (.325,.67):
            cable('c9a870',[p(t,.35+j*.024) for j in range(17)],.011,5)
        for j in range(8):
            v=.348+j*.02
            cable('fff6df',[p(.318,v),(0,3.21-v*2.92,.261),p(.678,v+.011)],.012,4)
        for u in [.333,.436,.547,.656]:
            top=V(p(u,.744))
            cable('eee5ce',[top,top+V((.03,.102,.017)),top+V((-.08,.21,.03))],.011,4)
    for s in (-1,1):
        rod('816041',(s*1.79,-.08,0),(s*1.803,3.57,0),.059,.038)


def web():
    # Each radius runs to a pillar, the stone above or the cave floor.
    anchors=[(3.488,2.127),(3.573,3.669),(3.487,4.598),(1.834,5.62),
             (-.341,5.89),(-2.134,5.42),(-3.523,4.013),(-3.617,2.949),
             (-3.546,1.477),(-3.578,.326),(-2.104,-.18),(-.851,-.18),
             (.882,-.21),(2.29,-.21),(3.498,.539),(3.611,1.377)]
    n=len(anchors)
    hub=V((.377,2.421,.453))
    def p(i,r):
        x,y=anchors[i%n]
        end=V((x,y,.126*cos(i*tau*3/n)))
        return hub.lerp(end,r)
    with finish(LIME,'thread'):
        for i in range(n):
            cable('c0cfc4',[hub,p(i,1)],.014,5)
            for j in range(1,9):
                if i in (0,1,7) and j>4 or i==11 and j>6:
                    continue
                def radius(k):
                    return j*(.099+.018*sin(k*tau*3/n))
                a=p(i,radius(i))
                d=p(i+1,radius(i+1))
                m=a.lerp(d,.54)+V((0,-.017*j,.012*j))
                cable(pick(['cedbd1','d9e3eb','acbbbf']),[a,m,d],.008 if j%2 else .011,4)
                if (i+j*3)%10==0:
                    oval('e5f4ed',*m,.018,.032,.019,n=5)


def veil():
    # Split the last shroud at the hem. Needle, folded corners and running
    # stitches stay on this rack. The small embroidered fragment travels onward.
    for s in [-1,1]:
        posts('714a31',(s*1.872,-.092,0),(s*1.86,3.321,0),.089,.053)
        beam('6f4027',(s*1.842,.064,.536),(s*1.858,.986,0),.077)
        for j in range(6):
            hoop('c09052',s*1.86,2.993+.031*j,0,.101,.031,.042,10)
    rod('76402a',(-2.036,3.092,0),(2.041,3.092,0),.047,n=9)
    hems={}
    for s in [-1,1]:
        def q(i,j):
            u,v=i/21,j/12
            curtain=(max(0,u-.419)/.581)**1.169
            x=s*(v*1.472+.487*curtain*(1-v)+.057*u*sin(v*4+u*5))
            y=3.184-2.782*u+.081*sin(v*8.331)*u*u+.176*curtain*(1-v)
            z=.077+.152*sin(v*12.438+.472*u)*(.351+u)+.122*curtain+.046*s
            return V((x,y,z))
        with finish(LIME,'silk'):
            hems[s]=[q(i,0) for i in range(22)]
            strip(lambda i,j:'c7964f' if i in (19,21) or j==12 else 'ffefd3',
                  [[q(i,j) for j in range(13)] for i in range(22)],(0,0,-.018))
            cable('c29a6f',hems[s],.014,5)
        for x in [.167,.748,1.366]:
            plank(TIMBER[1],s*x,3.149,.068,.071,.223,.171,.021)
            pin(s*x,3.142,.177,.019,GOLD)
    with finish(surface='thread'):
        for i in range(5):
            left,right=hems[-1][10+i],hems[1][10+i]
            cable('f2e7cd',[left,left.lerp(right,.531)+V((0,-.021,.067)),right],.012,6)
        cable('fff6ce',[hems[-1][16],(.002,1.323,.417),(.398,1.367,.369),
             (.523,1.091,.739),(.481,.432,.828),(.374,.016,.982),(.288,.013,1.413)],.009,5)
    with at(.091,1.306,.369,roll=-1.372),finish(surface='iron'):
        rod('caa05a',(0,-.362,0),(0,.278,0),.004,.022,8)
        with at(y=.312,pitch=pi/2):
            hoop(GOLD,0,0,0,.036,.014,.017,10)


def hem():
    with finish(LIME,'silk'):
        grid=[]
        for i in range(9):
            grid.append([(-.47+.094*j,.028+.016*sin(j*1.5+i*.38),-.21+.057*i+.026*sin(j*1.86))
                         for j in range(11)])
        strip(lambda i,j:'c99043' if j in (1,10) else 'f5ecd0',grid,(0,-.017,0))
    with at(0,.068,.181,pitch=-pi/2):
        for x in [-.125,.125]:
            cedar(x,0,0,.78,'306a45')
    for j in range(6):
        x=.051*j-.231
        cable('e8d2b7',[(x,.031,.196),(x+.013,.018,.309),(x+.056,.015,.395)],.006,4)


def build():
    with asset('Yard · Copper vat',SILK,'Middle of floor under hearth.'):
        vat()
    with asset('Yard · Drying frame',SILK,'Between uprights at floor level. White strip to the right.'):
        rack()
    with asset('Yard · Indigo rack',SILK,'Between uprights, plain blue rolls without the thread clue.'):
        rack(False)
    with asset('Yard · Bolt shelf',SILK,'Under rack against rear wall. Bolt ends toward −Y.'):
        shelf()
    with asset('Birch Walk · Cut window',SILK,'Centre of the two stakes at ground.'):
        cut_cloth()
    with asset('Birch Walk · Lost basket',SILK,'Basket base.'):
        basket()
    with asset('Web trail · Torn sheet',SILK,'Under centre of the web. Tie to trees beside the path.',LIME,0):
        web()
    with asset('Moth Glade · Last shroud',SILK,'Set the hanging cloth behind the loose hem. Stand at ground level.',LIME,.044):
        veil()
    with asset('Moth Glade · Twin cedars',SILK,'Loose shroud fragment. Lay flat on the worktop or supper table.',LIME,.015):
        hem()
