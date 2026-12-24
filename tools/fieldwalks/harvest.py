"""Plants you can pick in the three walks. Heights include the flower spikes.
Use the base of each main stem as the gathering point, with roots below zero.
"""
from math import sin, cos, tau, pi

import build as b
from build import (V, at, rand, pick, polygon, rgb, rod, oval, loft, leafblade, chain)
from studies import BARK, LIME, trunk
from horizons import asset
from waymarks import BARKS, clinker
from groves import scallop

HERB=('6a861d','91a021','97a228','9fae29','598228','829822')
SHADE=('365b22','3e6725','42662a','315731','41551e','5a6e17')
FLOWER=('f5e3b2','fff0c8','fffedc','fff7d7','ffefbe')


def ribbon(c,span,rise,width,fall):
    """Fold a strap leaf along its pale midrib, then bring the tip down."""
    b.lookup.clear()
    rows=[]
    for i,(t,s) in enumerate(((0,.118),(.17,.398),(.436,.89),(.677,1),(.871,.56))):
        y=rise*sin(t*1.72)-fall*t**4
        x=width*.37*sin(t*3.47)
        z=span*t*t
        rows.append([V((x+width*s*k,y-(.015+.37*k)*s*width,z)) for k in (-1,0,1)])
        rows[-1][1].y+=s*width*.281
        if not i:
            continue
        a,d=rows[-2:]
        for j in (0,1):
            polygon(rgb(c,(.613+.155*i)*(.81+.24*j)),a[j],a[j+1],d[j+1],d[j])
        lift=V((0,.002,0))
        v=V((width*.072,.0,.003))
        polygon(rgb(c,1.46),a[1]+lift,a[1]+lift+v,d[1]+lift+v,d[1]+lift)
    p=V((-.35*width,rise*.968-fall,span))
    polygon(c,p,rows[-1][0],rows[-1][1])
    polygon(rgb(c,1.27),p,rows[-1][1],rows[-1][2])


def star():
    for k in range(5):
        with at(yaw=tau*k/5,pitch=rand(-.11,.07)):
            c=pick(FLOWER)
            # Facets around the lip catch highlights above the orange centre.
            a=V((0,0,.009))
            m=V((0,.012,.074))
            edge=[(-.023,.008,.021),(-.045,.031,.072),(-.037,.041,.117),
                  (-.011,.029,.138),(.028,.033,.127),(.045,.037,.079),(.022,.02,.034)]
            for j,q in enumerate(edge):
                polygon(rgb(c,rand(.91,1.136)),m,q,edge[j+1] if j<6 else a)
            polygon(rgb(c,.79),m,a,edge[0])
            polygon('eec178',(-.005,.014,.078),(.007,.015,.082),(.001,.036,.13))
    oval('ec9221',0,.015,0,.039,.028,.039,8)
    for i in range(9):
        x,z=cos(i*2.39)*.028,sin(i*2.39)*.029
        rod('e49711',(x,.013,z),(x*1.046,.043,z*1.046),.004,.003,4)
        oval('ffd547',x*1.046,.044,z*1.046,.007,.01,.007,4)


def wayleaf():
    with asset("Wayleaf",181,-81,LIME,.094):
        for i in range(21):
            t=i/21
            a=i*2.39
            with at(.07*sin(a),-.048,.074*cos(a),yaw=a,roll=rand(-.176,.175)):
                ribbon(pick(HERB if i>5 else SHADE),.57-.4*t+.083*cos(i*3),
                       .397+.439*t+rand(-.076,.058),rand(.062,.127),rand(.11,.221)+.097*(1-t))
        with b.variation("Wayleaf rosette"):
            for j in range(13):
                with at(yaw=j*2.39):
                    ribbon(pick(HERB),rand(.354,.596),rand(.137,.32),rand(.034,.068),.174)
        for i in range(9):
            with at(yaw=2.39*i+.46):
                x=rand(-.039,.061)
                z=rand(.151,.37)
                h=rand(.678,1.08)
                if i==0:
                    x,z,h=.077,.174,.924
                d=V((x,h,z))
                chain('7f8e32',[(0,-.021,0),(.05,h*.517,z*.218),(x,h*.92,z*.89),d],
                      [.016,.014,.01,.009],5)
                for k in range(4):
                    with at(*d,yaw=k*pi*.5):
                        leafblade(pick(HERB),(0,-.043,0),(0,.018,.065),.016,(1,0,0),(0,.002,.013))
                if i%2==0:
                    with at(*d,pitch=.929-.241*sin(i),roll=.387*sin(i),scale=rand(.818,1.126)):
                        star()
                else:
                    with at(*d,pitch=.281):
                        oval('ffedbc',0,.047,0,.05,.101,.05,7)
                        for j in range(5):
                            with at(yaw=j*tau/5):
                                c=pick(HERB)
                                polygon(c,(-.031,0,.027),(.031,0,.027),(.0,.118,.049))
                                polygon(rgb(c,.84),(-.031,0,.027),(.017,-.034,.007),(.031,0,.027))


def serrate(c):
    # Three lobes down each side of a folded bramble leaf.
    b.lookup.clear()
    marks=[V((0,y,z)) for z,y in ((0,0),(.081,.022),(.19,.012),(.276,-.06))]
    for k in (-1,1):
        wing=(marks[0],V((.088*k,-.004,.076)),V((.071*k,-.023,.178)),marks[-1])
        for j,p in enumerate(marks[1:]):
            a=wing[j].lerp(wing[j+1],.641)+V((.029*k,-.021,.031))
            light=rgb(c,rand(.814,1.26)*(.957+.124*j))
            polygon(light,marks[j],a,p)
            if j:
                polygon(rgb(light,.839),marks[j],wing[j],a)
            if j<2:
                polygon(rgb(light,1.073),a,wing[j+1],p)
        polygon(rgb(c,1.417),marks[0],marks[1]+V((k*.005,.004,0)),marks[2]+V((0,.004,0)))


def berry_bunch():
    for i in range(6):
        x,z=cos(2.39*i)*.059,sin(2.39*i)*.061
        h=-.031*i-.024
        c=pick(('bc101e','b61226','ed231e','d61c19','90121a'))
        rod('6c501f',(0,0,0),(x,h+.007,z),.009,.006,4)
        oval(c,x,h,z,.047,.058,.052,6)
        for k in (-1,1):
            oval('ffb872',x-.013,h+.023,z+k*.042,.009,.009,.008,4)
        oval('581f19',x,h-.055,z,.014,.007,.014,4)


def bramble():
    with asset("Bramble",184,-81,BARK,.167) as surface:
        for i in range(8):
            with at(yaw=i*2.39+.32):
                r=rand(.686,1.137)
                line=[(0,-.236,0),(-.025,.168,r*.28),(.097,.36,r*.58),
                      (-.023,.416,r*.837),(.033,.372,r)]
                with at(scale=1.+.164*cos(2*i)):
                    chain(pick(BARKS),line,[.069,.048,.027,.02,.012],6)
                    for j,k in enumerate((-1,1,-1,1)):
                        a=V(line[j+1])
                        d=a+V((k*.173,rand(.119,.321),.144))
                        rod('79542a',a,d,.016,.009,5)
                        with surface(LIME):
                            for s in (-1,0,1):
                                c=pick(HERB if (d.y>.611 or i%2==1) else SHADE)
                                with at(*d,yaw=s*1.37+k*.381,pitch=rand(-.311,.511),
                                        roll=rand(-.321,.342),scale=rand(.672,1.017)):
                                    serrate(c)
                            if (j==3 and i%3) or j==2:
                                with at(*d.lerp(a,.333),scale=rand(.751,1.157)):
                                    berry_bunch()
                    with surface(LIME):
                        scallop((0,.283,r*.38),.421,.37,4)
                        scallop((.087,.421,r*.651),.31,.59,4)
        for i in range(5):
            with at(yaw=i*2.39):
                line=[(0,-.119,0),(.024,.225,.47),(-.138,.284,.791),(.089,.12,1.041)]
                chain('593820',line,[.048,.029,.019,.009],5)
                with surface(LIME):
                    for j in range(8):
                        p=V(line[1+j//4]).lerp(V(line[2+j//4]),j%4*.25)
                        with at(*p,yaw=(-1)**j*1.164,pitch=-.29,scale=rand(.671,1.166)):
                            serrate(pick(HERB))
                    if i%2==0:
                        with at(*line[-1],scale=.778):
                            berry_bunch()
                    scallop((-.121,.137,.466),.321,.264,7)


def alder():
    with asset("BandedAlder",191,-81,BARK,.177) as surface:
        trunk([(0,-.483,0,.37),(.002,.161,0,.32),(.133,.793,.02,.237),
               (.42,1.497,.071,.203),(.43,1.908,-.033,.172),(.781,2.441,-.069,.127),
               (.926,2.943,.044,.094),(.757,3.54,.414,.034)],14,3)
        for i in range(6):
            with at(yaw=i*tau/6):
                trunk([(.03,.566,0,.129),(-.079,.089,.37,.139),(.097,.024,.747,.078),
                       (-.083,-.169,1.054,.02)],7,2)
                with surface(LIME):
                    for j in range(6):
                        leafblade(pick(HERB),(.18,-.034,.346),
                                  (rand(.11,.496),rand(.131,.465),rand(.351,.649)),.033,
                                  (.438,-.218,.708),(.062,.04,.027))
                    clinker((0,.176,.278),.088)
        # Match the double pale cut on the older gatherable alders.
        for h in (.891,1.204):
            x=.133+(h-.793)*.411
            with at(x,h,.02+(h-.793)*.077,roll=-.33,pitch=.072):
                r=.283-(h-.791)*.051
                loft('eed09a',[(0,-.081,0,r,.964*r),(0,-.059,0,r+.011,r),
                               (0,.056,0,r-.007,r*.991),(0,.074,0,r-.016,r*.951)],17,.039)
                for i in range(5):
                    with at(yaw=i*2.39+h):
                        polygon('855637',(-.071,-.042,r+.011),(.009,-.058,r+.014),
                                (.048,-.014,r+.008),(-.031,-.032,r+.009))
        for i in range(8):
            a=2.39*i+.071
            d=rand(2.116,2.788)-.161*i+.21*sin(a)
            h=.627+.162*i+.163*sin(a*3)
            pivot=(.377+.041*i,1.54+.174*i,-.023)
            with at(*pivot,yaw=a):
                line=[(0,0,0,.141),(-.158,.315,.396,.118),(.156,.493,d*.593,.087),
                      (.083,h-.244,.86*d,.07),(-.147,h+.31,d,.031)]
                trunk(line,8,2)
                for j,k in enumerate((-1,1)):
                    x=k*rand(.493,.882)
                    e=V((x,h+.381,d*.767))
                    chain(pick(BARKS),[line[2][:3],(.23*k,h-.128,d*.696),
                                      e.lerp(V((x,0,d*.621)),.224),e],[.081,.061,.041,.016],6)
                    with surface(LIME):
                        f=.333+.071*i+.12*j
                        scallop(e,.732-.014*i,f,13)
                        scallop(e+V((.207,.201,.248)),.465,f+.143,7)
                with surface(LIME):
                    scallop(line[-1][:3],.66,.418+.072*i,14)
                    scallop((-.177,h+.451,d+.271),.478,.58+.051*i,9)


def build():
    b.group("25 · The gatherer's path")
    wayleaf()
    bramble()
    alder()
