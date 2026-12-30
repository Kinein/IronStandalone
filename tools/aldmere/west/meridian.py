"""Missing Hour. A split pear stone, the missing piece and its pendants.
Face towards the approach (+Z). The two knots are fixed to the high notch.
"""
from math import cos, sin, tau, pi
from craft import (b, at, V, rgb, pick, rand, asset, finish, HOLLOW, STONE, LIME, BRONZE,
                   MOSS, GOLD, chain, lathe, oval, rod, hoop, pin, strip, loft, relief, quilt)
axes={'Sun wheel':(-16.937,1.951,0),'Wayward silk':(-16.937,1.951,0),
      'Lost hour':(-15.879,.838,.036),'Heartsease':(-17.841,.956,.052)}
sand=('ccad84','caaa8b','cabe9d','ddbd90','d6b187','d9b795','d5ba95','c8ac89')
violet=('6551c1','5947be','7753de','633ebc','9976e7')
center=2.315


def voussoir(i,study):
    # The joint opens a little on either side of the notch.
    angle=pi/2-i*tau/16
    a=tau/32-.006
    dusk=pick(sand)
    z=rand(.221,.254)
    r=rand(1.824,1.91)
    def frame(t,p):
        u=(a-.048*p)
        def point(rad,da):
            return (rad*cos(da),rad*sin(da),t)
        outer=r-p*.068
        inner=1.156+p*.047
        return [point(inner,-u+.013),point(inner+.071,-u),point(outer-.113,-u),
                point(outer,-u+.036),point(outer,u-.012),point(outer-.097,u),
                point(inner+.068,u),point(inner,u-.027)]
    with at(roll=angle):
        b.lookup.clear()
        if study:
            b.join(dusk,frame(-z,0),frame(z,0))
            return
        hewn(i,frame,z,dusk,r)
        if i!=2:
            for side in (-1,1):
                gild(i,z,side)


def base(study):
    with finish(STONE):
        loft('aa8e73',[(-.062,-.667,0,1.322,.981),(-.076,.276,0,1.19,.727),
             (.03,.614,.022,.911,.603),(.04,.649,-.009,.751,.497)],9,.096,phase=-.195)
        loft('8b7769',[(-.345,-.458,.213,.99,.804),(-.307,.188,.31,.842,.673),
             (-.45,.274,.261,.731,.567)],8,.107,phase=.179)
        if not study:
            lichen()


def wheel(study):
    with asset('Sun wheel',HOLLOW,'Sight the far pear through the lower opening. Face +Z. Tie the silk on the top right.',STONE,.167):
        base(study)
        with at(0,center,0):
            for i in range(16):
                if i!=2: voussoir(i,study)
            with finish(surface='iron'):
                rod('cd923e',(-1.154,.392,0),(1.154,.392,0),.033,.036,10)
                rod(BRONZE,(0,1.226,0),(0,.661,0),.032,n=8)
                rod('9e5925',(0,.392,-.085),(0,.392,.085),.348,n=16)
                if not study:
                    sun()
    with asset('Lost hour',HOLLOW,'The wedge that fell from the wheel. The broken gilding faces the road.',STONE,.11):
        with at(.016,.226,.103,roll=-.34,pitch=-.596):
            with at(-1.528,0,0,roll=-pi/4):
                voussoir(2,study)
            if not study: shard()


def thread(study):
    with asset('Wayward silk',HOLLOW,'The knot shares its pivot with the wheel. Far end lifts freely.',LIME,.034):
        pts=[(1.413,3.126,.21),(1.506,3.246,.151),(1.912,3.165,.167),(2.457,2.994,.237),
             (2.862,3.017,.358),(3.418,3.123,.191),(3.964,3.221,-.08),(4.437,2.935,-.383)]
        with finish(LIME,'silk'):
            if study:
                chain('fffbdf',pts,[.046]*len(pts),6)
            else:
                silk(pts)


def bloom(study):
    with asset('Heartsease',HOLLOW,'One sheltered tuft of field pansies, brightest on the upper side.',LIME,.048):
        for j in range(5):
            with at(yaw=j*2.39):
                oval('65772d',.127,.106,.019,.157,.041,.086,6,.053)
                if study:
                    oval('7958d4',.162,.223,.022,.089,.092,.057,6)
                else:
                    heart(j)


def build(study):
    wheel(study)
    thread(study)
    bloom(study)


def hewn(i,frame,z,c,r):
    # Bevelled joints, one chipped arris, dark matrix, light chips on
    # either face. A continuous row around each block keeps it solid.
    rows=[]
    for depth,bevel in ((-z,1),(-z+.064,0),(z-.054,0),(z,1)):
        line=frame(depth,bevel)
        pts=[]
        for j,(x,y,d) in enumerate(line):
            dx=(-.163 if i==3 and j==4 else -.127 if i==1 and j==3 else 0)
            dy=(-.087 if i==3 and j==5 else .088 if i==1 and j==2 else 0)
            pts.append((x+dx+rand(-.012,.013),y+dy+rand(-.005,.005),d))
        rows.append(pts)
    for j in range(len(rows)-1):
        b.join(rgb(c,(.91,.73,1.053)[j]),rows[j],rows[j+1],.083,False)
    b.polygon(rgb(c,.957),*rows[0][::-1])
    b.polygon(c,*rows[-1])
    for side in (-1,1):
        if i in (0,1,3,7,8,9,13):
            x=rand(1.528,1.694)
            y=rand(.097,.168)*(-1 if i%2 else 1)
            for _ in range(3+i%3):
                with at(x,y,side*z,roll=rand(0,tau)):
                    r=rand(.014,.064)
                    oval(pick(('ede4c9','d1c5a1','918e69','ede1bc')),0,0,0,r,.63*r,.007,6,.121)
                x+=rand(-.062,.081)
                y+=rand(-.046,.029)


def gild(i,z,s):
    # The long rays mark the axes. Their split faces catch the sun at
    # different times during a walk past either side of the wheel.
    with finish(surface='iron'):
        length=(.697,.297,.447,.321)[i%4]
        with at(1.149,0,s*z,yaw=0 if s==1 else pi,roll=0 if s==1 else pi):
            relief('a66726',[(0,-.074),(length,0),(0,.074)],.013,.043)
            for sign in (-1,1):
                c='ffc453' if sign==1 else 'd38d36'
                b.lookup.clear()
                face=[(.006,sign*.066,.034),(length-.016,0,.033),(.008,0,.077)]
                b.join(c,[(x,y,h-.018) for x,y,h in face],face)
        if i%2==0:
            pin(1.346,.128,s*z,.031,'b17435')


def sun():
    # The inner bronze band ends in the broken block, doubled over and
    # riveted on either face. Each arc is an open C in cross section.
    for side in (-1,1):
        for j,(r,w,d,z,c) in enumerate(((1.183,.071,.061,.254,'9b6127'),
                    (1.121,.056,.067,.256,'d99334'),(1.148,.015,.021,.291,'ffd576'))):
            b.lookup.clear()
            last=None
            for k in range(51):
                a=pi*.316+k*tau*.928/50
                pts=[((r+u)*cos(a),(r+u)*sin(a),side*(z+v))
                     for u,v in ((-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2))]
                if last is None:
                    b.polygon(c,*pts[::-1])
                else:
                    b.join(c,last,pts,.038,False)
                last=pts
            b.polygon(c,*last)
    for i in range(16):
        if i!=2:
            with at(roll=pi/2-i*tau/16):
                rod('8d5923',(1.145,0,-.298),(1.145,0,.281),.027,n=7)
                pin(1.145,0,.289,.034,'fde174')
    for s in (-1,1):
        for i in (0,1):
            x=s*(.366+i*.631)
            rod('603b25',(x,.392,0),(x+s*.094,.392,0),.051,n=8)
            rod('d89234',(x,.392,0),(x+s*.064,.392,0),.056,n=8)
        rod('ad652b',(0,.392,.079*s),(0,.392,.117*s),.335,.317,20)
        with at(0,.392,.117*s,yaw=0 if s>0 else pi):
            with at(pitch=pi/2):
                hoop('edaa3e',0,.006,0,.293,.029,.037,20)
            for n in range(8):
                with at(roll=n*tau/8):
                    length=.266 if n%2==0 else .19
                    relief('ffc761',[(.071,-.059),(length,0),(.071,.064)],.016,.031)
                    relief('e59839',[(.068,-.062),(length,0),(.083,.013)],.032,.013)
            rod('f5b345',(0,0,.011),(0,0,.062),.138,.108,10)
            rod('ffda6f',(0,0,.055),(0,0,.103),.116,.046,10)
    with at(0,.842,0,pitch=pi/2):
        hoop('be7b29',0,0,0,.114,.032,.039,12)
        hoop('fea840',0,.012,0,.117,.016,.027,12)
    rod(BRONZE,(0,1.082,0),(0,.951,0),.061,.043,9)


def lichen():
    for j in range(9):
        x=-.97+j*.127
        y=.41+.197*sin(.713+j*.187)
        final=-.036+rand(-.141,.036)
        with finish(LIME):
            oval(pick(MOSS),x,y,.263,.164,.091,.171,7,.13)
            if j<6:
                chain(pick(MOSS),[(x,y+.028,.267),(x-.093,y,.387),(x-.118,y-.092,.531),
                     (x-.129,y-.176+final,.627)],[.101,.113,.053,.008],6)
    for _ in range(21):
        x=rand(-1,.451)
        h=.177+rand(-.054,.021)
        oval(pick(('b3ae72','908f52','d6ceaa')),x,h,.931-.24*(x+.4)**2,.043,.039,.037,6,.11)


def shard():
    with finish(surface='iron'):
        rod('965a2b',(-.269,.014,.226),(.321,0,.234),.047,.013,6)
        rod('e4a048',(-.248,.021,.256),(.171,.009,.246),.032,.015,6)
    oval('798c29',-.196,.115,.126,.107,.099,.111,7,.13)


def silk(pts):
    for i in range(3):
        with at(1.427+.029*i,3.127+.023*i,0,roll=-.946):
            hoop('fbedd5',0,0,0,.298,.019,.036,10)
    # Interpolate a folded band along the line. The narrow, swinging
    # edge catches the light, then shows the shaded underside.
    grid=[]
    for j,p in enumerate(pts):
        prev=V(pts[max(0,j-1)])
        q=V(pts[min(j+1,len(pts)-1)])
        after=V(pts[min(j+2,len(pts)-1)])
        for k in range(4 if j<len(pts)-1 else 1):
            u=k/4
            a=V(p).lerp(q,3*u*u-2*u**3)+(q-prev)*(.5*u*(1-u)**2)-(after-V(p))*(.5*u*u*(1-u))
            t=(j+u)/(len(pts)-1)
            tilt=.72*sin(t*16)
            size=.074-t*t*.049
            grid.append([a+V((.011*cos(t*6)*v, v*size*cos(tilt), v*size*sin(tilt)-.026*v*v))
                         for v in (-1,-.38,.42,1)])
    strip(lambda i,j:'fff8e9' if j==1 else 'f2eee5',grid,(.0005,-.0012,-.009),.021)


def heart(j):
    h=.236+.07*cos(3.721*j)
    with at(.161,h,.026,roll=.41*sin(2.72*j),yaw=.283,pitch=-.348):
        rod('5e742e',(-.082,-h,-.045),(0,.023,0),.009,.006,6)
        for k in range(5):
            with at(roll=2*k*pi/5+pi/2):
                oval(pick(violet),.04,0,0,.048,.036,.016,6,.081)
                rod('9471de',(.003,0,.012),(.053,0,.016),.009,.006,5)
        oval('ffd074',0,0,.016,.023,.022,.017,6,.011)
