"""Dry Mouth charcoal camp. A single opening at +Z, fire bed at Z 1.74,
chimney lip at Y 3.702. The awning legs allow a 2.2 m clear approach.
"""
from math import cos, sin, tau, pi, asin, sqrt
from craft import (b, V, at, asset, HOLLOW, pick, rand, finish, rgb, plank, hoop,
                   beam, rod, strip, chain, cable, loft, lathe, oval, pin, relief,
                   TIMBER, LIME, STONE, MOSS, BARK, IRON, DARK, BRONZE, CREAM)
axes={'Charcoal kiln':(-14.18,13.859,.02),'Ash awning':(-10.729,12.338,.025),
      'Charcoal basket':(-11.165,11.66,.038),'Cleaved billets':(-16.628,10.951,.026)}
slate=('665a57','827364','786e64','9a9181','8c8074','978471','685d50','777178','846f5c','70676c')
rust=('b45836','b2502c','97412b','d47d47','b35a34','92412c','d0663c')
wicker=('a16532','cb9b55','e3ac5b','d49245','b07838','c48e48')
soot=('343542','2e2836','1f1b22','383745','292833','42434f','251f25')
# Heights and radii at mortar beds. The lower courses have a firebox.
profile=[(-.324,2.117),(.052,2.143),(.364,2.158),(.661,2.106),(.957,2.05),
         (1.233,1.98),(1.54,1.892),(1.846,1.786),(2.087,1.641),(2.34,1.469),
         (2.585,1.276),(2.8,1.051),(3.001,.812),(3.156,.485),(3.207,.314)]


def oven(study):
    with asset('Charcoal kiln',HOLLOW,'Hot coals at (0, .28, 1.74). Chimney at (0, 3.702, 0).',STONE,.137):
        # A closed stone cylinder clipped across the front. The opening
        # and its vault are built proud of this blackened rear wall.
        b.lookup.clear()
        for i,(y,r) in enumerate(profile):
            a=asin(min(.989,1.25/r))
            row=[((r-.071)*cos(a-(pi+2*a)*j/21),y,(r-.071)*sin(a-(pi+2*a)*j/21)) for j in range(22)]
            if i:b.join('45332d' if i<7 else '5d544d',prev,row,cap=False)
            else:b.polygon('322723',*reversed(row))
            prev=row
        b.polygon('776452',*row)
        plank('534137',0,1.357,1.433,1.942,.752,.384,.047)
        plank('22171d',0,.587,1.209,1.59,1.432,.174,.047)
        for side in (-1,1):
            plank('75331f',.713*side,.289,1.748,.211,.824,.943,.017)
        # Recessed vault, tapered firebricks and a deep stone chimney.
        for j in range(13):
            with at(0,.691,0,roll=j*pi/13+pi/26):
                b.lookup.clear()
                def frame(z,bevel):
                    a=.12-bevel
                    return [(r*cos(t),r*sin(t),z) for r,t in
                            [(.635+bevel,-a),(.907-bevel,-a),(.929-bevel,a),(.628+bevel,a)]]
                b.join(pick(rust),frame(1.256,0),frame(2.237,0))
        for side in [-1,1]:
            for i in range(4):
                plank(pick(rust),side*.764,-.032+.21*i,2.004,.279,.209,.509,.014)
        lathe('524847',0,0,[(3.028,.413),(3.197,.367),(3.261,.286),(3.709,.252)],12)
        hoop('423530',0,3.664,0,.298,.06,.098,13)
        courses(study)
        with finish(LIME,'glow'):
            oval('f86814',0,.18,1.722,.618,.201,.514,9)
        if not study:
            stoke()


def courses(study):
    for i,((y,r),(t,q)) in enumerate(zip(profile,profile[1:])):
        gap=(.853,.853,.853,.854,.791,.614,.229)[i] if i<7 else 0
        start=asin(gap/r) if gap else ((i*.697)%1)*(tau/13)
        n=max(6,round((tau-2*start if gap else tau)*r/(1.037 if study else .589)))
        def phi(j):
            return start+(tau-(2*start if gap else 0))*j/n
        for j in range(n):
            a,d=phi(j)+.0023,phi(j+1)-.0023
            k=rand(.986,1.026)
            def slab(rad,h,w):
                return [(sin(l)*(rad*k-w0),h,cos(l)*(rad*k-w0)) for l,w0 in
                         [(a+w,w),(d-w,w),(d-w,.232),(a+w,.232)]]
            b.lookup.clear()
            c=pick(slate)
            if study:b.join(c,slab(r,y,.001),slab(q,t,.002))
            else:stone(i,y,r,t,q,a,d,k,c)


def stone(i,y,r,t,q,a,d,k,c):
    # Break the sharp front corners, crown each course, keep a narrow
    # shadow between stones. Three radial faces follow the curve.
    h=rand(.027,.058)
    x=rand(-.032,.04)
    y1,t1=y+.007+x,t-.004+x*.71
    def rim(rad,v,bevel):
        s=.044*bevel/(1.32*rad)
        l,m=a+s,d-s
        l0,m0=l+h/rad,m-h/rad
        line=[(l+.16*s,.254),(l,.061+h),(l0,.016),(l0+.477*(m0-l0),-.006),
              (m0,.019),(m,.058+h),(m-.16*s,.244)]
        return [(sin(z)*(rad*k-w-.032*bevel),v+rand(-.009,.008),cos(z)*(rad*k-w-.032*bevel)) for z,w in line]
    b.lookup.clear()
    rows=[rim(r,y1,1),rim(.81*r+.19*q,y1+.045,0),rim(.204*r+.796*q,t1-.054,0),rim(q,t1,1)]
    b.polygon(rgb(c,.719),*reversed(rows[0]))
    for j in range(3):b.join(rgb(c,[.747,.967,1.121][j]),rows[j],rows[j+1],.066,False)
    b.polygon(rgb(c,1.09),*rows[-1])


def stoke():
    # Dark backing and a run of broken clinker along the warm inner arch.
    for side in (-1,1):
        with at(.806*side,1.196,1.682,roll=side*.368):
            plank('815244',0,0,0,.461,.667,.681,.046)
        plank('654c43',.94*side,.193,1.792,.215,.956,.405,.036)
        for j in range(3):
            plank('893723',.588*side,.181+j*.198,1.685,.103,.188,.763,.019)
    relief('a84725',[(-.106,1.373),(.102,1.373),(.166,1.667),(-.188,1.667)],2.172,.23)
    plank('5f5146',0,1.703,1.675,.96,.296,.459,.067)
    for i in range(-3,4):
        with at(.28*i,.052,2.214-.021*i*i,yaw=.133*i):
            plank(pick(slate),0,0,0,.279,.219,.537,.033)
    for i in range(11):
        a,b0=(rand(-.47,.461),rand(1.47,2.019))
        with at(a,.264,b0,yaw=rand(-1.6,1.68),roll=rand(-.24,.281)):
            rod('521e16',(-.269,0,0),(.235,0,0),.087,.067,7)
            with finish(LIME,'glow'):
                rod('eb5017',(-.273,0,0),(-.238,0,0),.062,n=7)
    for i in range(23):
        x,z=rand(-.516,.513),rand(1.38,2.069)
        y=.383-.246*x*x
        c=pick(('ff8b0d','fb4d0e','fdaf23','e73308','f65707'))
        with finish(LIME,'glow'):
            oval(c,x,y,z,rand(.041,.114),rand(.071,.168),.092,6,.189)
    for i in range(31):
        x,z=rand(-.609,.62),rand(1.52,2.408)
        r=rand(.056,.132)
        oval(pick(soot),x,.45-.287*x*x-.677*max(0,z-2.013),z,r,.65*r,.89*r,5,.218)
    # Settled lime and a light growth of moss on the colder shoulders.
    with finish(LIME):
        for level,a in [(6,-.886),(7,-.964),(8,-1.12),(11,-.39),(12,-.147),(5,1.51),
                        (6,1.722),(9,2.39),(10,2.467),(4,2.983),(5,3.126),(10,4.619)]:
            y,r=profile[level]
            for j in range(7):
                with at(yaw=a+j*.063),at(0,y+.021*rand(-2,3),r-.033,pitch=.319):
                    oval(pick(MOSS),0,0,.038,rand(.069,.183),rand(.037,.135),.078,6,.157)
    for h in (3.316,3.577):
        with finish(STONE,'iron'):hoop('3d3437',0,h,0,.286,.054,.064,14)
    lathe('19171e',0,0,[(3.702,.203),(3.711,.195)],13)
    for j in range(6):
        with at(yaw=j*tau/6),finish(STONE,'iron'):
            plank('645454',0,3.486,.258,.047,.326,.047,.013)
            pin(0,3.573,.277,.024)
            pin(0,3.321,.291,.022)



def canvas(study):
    with asset('Ash awning',HOLLOW,'Shelter beside the kiln. The front and rear of the rack are open.'):
        for s in (-1,1):
            for t in (-1,1):
                a=(1.143*s+.041*t,-.267,.915*t)
                d=(1.246*s,2.749+.131*s+.17*t,1.017*t)
                rod(pick(TIMBER),a,d,.068,.046,8)
            beam('87522c',(s*1.243,2.478+.131*s,-1.126),(s*1.243,2.814+.131*s,1.128),.076)
        def cloth(i,j):
            x=(i/14-.5)*2.534
            z=(j/8-.5)*2.184
            y=2.365+.106*x+.145*z+.216*x*x-.085*(1-z*z)+.039*cos(x*8.116+z*.657)
            return x,y,z
        with finish(LIME,'linen'):
            strip(lambda i,j:'375a7a' if j in (1,14) else 'e6d1a3' if j==3 else '437fba',[[cloth(i,j) for i in range(15)] for j in range(9)],(0,-.024,0))
        if not study:lash(cloth)


def lash(cloth):
    for s in (-1,1):
        for t in (-1,1):
            # Two close turns over the spar, two under. The tail hangs
            # from a single small loop on the inside of the shelter.
            with at(1.245*s,2.623+.131*s+.17*t,1.016*t):
                for i in range(4):hoop('daae6c',0,i*.032,0,.069,.018,.024,9)
                with at(0,.026,0,pitch=pi/2):
                    for i in range(3):hoop('bb894b',0,(i-1)*.025,0,.076,.016,.024,9)
                cable('d1a568',[(-s*.076,.108,0),(-s*.133,-.025,.046),(-s*.12,-.26,.084),
                                 (-s*.182,-.419,.061)],.012)
        for i in range(2):
            beam('85442a',(.026+s*1.16,.632+i*.546,-.981),(.026+s*1.19,.632+i*.546- .012,-.982+1.94),.082)
        beam('70412a',(s*1.16,.65,-.923),(s*1.193,1.19,-.38),.068)
    for j in [0,8]:
        cable('dda357',[V(cloth(i,j))+V((0,.001,0)) for i in range(15)],.019)
    with finish(LIME,'linen'):
        rows=[[cloth(i,j) for i in range(3,5)] for j in range(2,5)]
        strip('3a6891',[[V(p)+V((.129,.032,.042)) for p in row] for row in rows],(0,-.021,0))


def hamper(study):
    with asset('Charcoal basket',HOLLOW,'Piled high with broken charcoal. Place by the open work face.'):
        lathe('8d5729',0,0,[(-.037,.349),(.062,.36),(.678,.502)],18)
        hoop('c78137',0,.695,0,.505,.042,.063)
        oval('22202a',.017,.652,.04,.429,.173,.427,9)
        if not study:weave()


def weave():
    # The individual withes reverse at each stave. Thin ovals close the
    # rib ends under the rim where lifted baskets tend to fray.
    for j in range(14):
        y=.033+j*.047
        r=.359+.218*y
        hoop(pick(wicker),0,y,0,r,.032,.032,20)
    for j in range(18):
        with at(yaw=tau*(j+.5)/18):
            cord=pick(wicker)
            chain(cord,[(0,.045*i,.351+.00984*i+.019*((i+j)%2)) for i in range(16)],[.016]*16,5)
    for s in (-1,1):
        cable('c38242',[(s*.49,.589,-.189),(s*.555,.644,-.149),(s*.56,.731,-.044),
                          (s*.553,.723,.091),(s*.531,.671,.146),(s*.49,.602,.158)],.027,6)
    for j in range(25):
        a=j*2.39
        d=.403*sqrt(j/24)
        with at(d*sin(a),.83-d*d*.661,d*cos(a),yaw=a*.78,roll=rand(-.8,.78)):
            loft(pick(soot),[(.023,-.113,0,.086,.055),(-.009,.052,.026,.148,.096),
                 (.027,.102,.016,.105,.046)],5,.293,phase=.28)


def stack(study):
    with asset('Cleaved billets',HOLLOW,'Split stack. Cut ends towards +Z, bottom row 1.86 m wide.',BARK,.107):
        for j,n in enumerate([5,4,3]):
            for i in range(n):
                x=(i-.5*(n-1))*.367
                y=.167+j*.307
                z=rand(.63,.783)
                r=rand(.166,.197)
                rod(pick(TIMBER),(x,y,-.721),(x,y,z),r,r*.957,10)
                rod(pick(wicker),(x,y,z-.012),(x,y,z+.013),r*.839,n=10)
                if not study:endgrain(x,y,z,r)


def endgrain(x,y,z,r):
    with at(x,y,z,roll=rand(-pi,pi)):
        for end in (-1,1):
            q=.016 if end>0 else -.724-z
            rod('cd9651',(0,0,q-.008),(0,0,q+.003),r*.698,n=9)
            rod('a76236',(.013,0,q-.01),(.013,0,q+.007),r*.391,n=8)
        relief('65352a',[(-.047,.136),(.012,-.041),(-.006,.061),(-.016,.134)],.031,.016)
        if rand(0,1)>.55:
            relief('65352a',[(-.107,-.079),(.015,.007),(-.119,-.051)],.026,.018)


def build(study):
    oven(study)
    canvas(study)
    hamper(study)
    stack(study)
