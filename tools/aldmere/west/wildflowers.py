"""Flowers beside the working tracks, at actual size. The origin is at soil level."""
from math import sin, cos, tau
from craft import (b, at, asset, chain, loft, rod, lathe, rand, pick, rgb,
                   polygon, HOLLOW, LIME)

axes={'Scarlet poppies':(-8.76,-12.52,0),'Oxeyes':(-7.98,-12.52,0),
      'Bell spire':(-7.14,-12.52,0),'Field scabious':(-6.19,-12.52,0)}
greens=('537b29','668b2b','719631','86a637','58742f')


def blade(c, length, width, lift, petal=False):
    """Fold a closed blade around a raised midrib. Curl the tip back."""
    b.lookup.clear()
    if petal:
        rim=[(0,.01,0),(.38,.31,.76),(.77,.85,1),(1,1.04,.55),
             (1.01,1,.04),(.94,1.09,-.63),(.7,.74,-1),(.29,.23,-.59)]
    else:
        rim=[(0,0,0),(.38,.64,.91),(.67,.87,.82),(1,1,0),(.57,.84,-1),(.29,.49,-.69)]
    edge=[(x*length,y*lift,z*width) for x,y,z in rim]
    y=lift*(.29 if petal else .83)
    high=(length*.52,y+.0025,0)
    low=(length*.52,y-.0038,0)
    for i,p in enumerate(edge):
        shade=(.73 if i in (0,1) else 1.07 if i<5 else .99) if petal else (1.13 if i<=3 else .88)
        polygon(rgb(c,shade),edge[i-1],p,high)
        polygon(rgb(c,.82*shade),p,edge[i-1],low)


def rosette(n,w):
    for i in range(n):
        with at(0,.026+rand(-.006,.014),0,yaw=i*2.39):
            blade(pick(greens),w*rand(.52,1.12),w*rand(.108,.243),w*rand(.28,.92))


def corolla(c, count, radius, width, rise, eye, study):
    for j in range(count):
        with at(yaw=tau*(j+rand(-.063,.063))/count,pitch=rand(-.14,.14)):
            blade(pick(c),rand(.94,1.09)*radius,width,rise*rand(.81,1.21),True)
    # Pollen and the seed button stay distinct seen from the side.
    lathe(eye,0,0,[(-.007,radius*.14),(.01,radius*.321),(.022,radius*.186)],8)
    if not study and radius>.073:
        for i in range(7):
            a=tau*i/7
            x,z=.328*radius*cos(a),.328*radius*sin(a)
            rod('ffbc31',(x,.008,z),(x*1.12,.021,z*1.12),.0038,.0051,4)


def heads(study):
    types=[
        ('Scarlet poppies',(.62,.468,.535),.251,.089,5,.059,.044,'4e231e',
         ('ed301b','ff4322','fe3925','ef2614')),
        ('Oxeyes',(.391,.247,.321,.206),.198,.062,9,.019,.016,'ffb515',
         ('fffee0','fffbed','fffdf3')),
        ('Field scabious',(.538,.31,.448),.31,.071,7,.037,.036,'f6bd35',
         ('ab74e3','d58bee','a367ce','d394f3'))]
    for name,stems,span,radius,n,width,rise,eye,palette in types:
        with asset(name,HOLLOW,'A single flowering plant for a sunny bank. Keep the centre on the soil.',LIME,.044):
            rosette(9,span*.811)
            for i,h in enumerate(stems):
                a=.931+i*2.399
                x,z=span*cos(a),span*sin(a)
                with at(x*.024,0,z*.024,yaw=-a):
                    chain(pick(greens),[(0,-.071,0),(.35*span,.43*h,.023),
                          (.69*span,.78*h,.021),(.74*span,h,0)],[.011,.0081,.0069,.0061],5)
                    with at(.35*span,.43*h,.023,yaw=1.62+i*2.66):
                        blade(pick(greens),span*.336,span*.086,.084)
                    with at(.74*span,h,0,yaw=(.99,.62,-.42,.19)[i],
                            pitch=(.83,.32,.72,.44)[i],roll=-.24,scale=1.09-.058*i):
                        corolla(palette,n,radius,width,rise,eye,study)


def bells(study):
    with asset('Bell spire',HOLLOW,'A curved stem of foxglove bells. Face the long lip towards the lane.',LIME,.053):
        rosette(11,.294)
        chain('728736',[(0,-.071,0),(.019,.37,.017),(.016,.81,.032),
              (-.011,1.071,.068),(-.057,1.164,.082)],[.019,.016,.013,.01,.004],6)
        for i in range(5):
            with at(.016,.16+i*.063,.017,yaw=2.39*i):
                blade(pick(greens),.184-i*.023,.045-i*.004,.132)
        # A bell has a pale lip rolling over a shaded throat. The bells
        # alternate, then close up towards the tip of the spike.
        for j in range(13):
            h=.463+.054*j
            with at(.018-.043*(j/13)**3,h,.022+.048*(j/13)**2,
                    yaw=.54+2.39*j,pitch=2.22-.037*j,scale=1.136-.045*j):
                b.lookup.clear()
                prev=None
                colour=pick(('be4194','dc589b','ba439f','cc4595'))
                for y,r,tint in [(0,.011,'6f9138'),(.029,.023,colour),(.097,.036,colour),
                                 (.119,.041,'fa9dc4'),(.117,.032,'ffcedf'),(.063,.014,'941454')]:
                    row=[]
                    for k in range(7):
                        a=k*tau/7
                        lip=max(0,cos(a))**4 if y>.11 else 0
                        row.append((r*sin(a),y+.033*lip,r*cos(a)+.008*lip))
                    if prev is None: polygon(tint,*row)
                    else: b.join(tint,prev,row,.036,False)
                    prev=row
                polygon('692048',*reversed(prev))
        for i in range(6):
            with at(-.012-i*.007,1.1+i*.012,.076,yaw=i*2.39,pitch=.99):
                lathe('f78eab',0,0,[(0,.009),(.032,.016),(.049,.005)],5)


def build(study):
    heads(study)
    bells(study)
