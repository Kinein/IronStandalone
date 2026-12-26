"""Small independent parts for the wagon track and the village."""
from craft import (BOARDS, CHALK, DARK, GOLD, HOLLOW, INK, IRON, LIME, SHARED, SLATES, STONE,
    TIMBER, V, asset, at, beam, cable, chain, cos, diamond, finish, flagstone, hoop, lamp, lathe,
    loft, oval, pi, pick, pin, plank, rand, ridge, rod, sin, strip, tau)
from road import wheel


def handcart():
    rod(DARK,(-.824,.551,0),(.824,.551,0),.084,n=7)
    for s in [-1,1]:
        with at(s*.768,.539,0,yaw=s*pi/2,scale=.768):
            wheel()
        beam('6f4027',(s*.501,.642,-.917),(s*.351,.084,2.833),.105)
        beam(DARK,(s*.494,.022,-.673),(s*.494,.644,-.658),.107)
        for i in range(3):
            y=.739+i*.159
            plank(pick(BOARDS),s*.61,y,0,.086,.152,1.995,.019)
            plank(pick(BOARDS),0,y,s*.961,1.19,.151,.086,.014)
        for t in [-1,1]:
            plank(DARK,s*.558,.908,t*.874,.1,.699,.125,.02)
            plank(IRON,s*.462,.882,t*1.013,.071,.539,.035,.01)
            pin(s*.462,.969,t*1.031,.02,GOLD)
    for i in range(6):
        plank(pick(TIMBER),(i-2.5)*.216,.638,0,.212,.115,2.091,.011)
    # A heap of straw. Keep some long straws hanging over the lip.
    with finish(LIME):
        for j in range(5):
            oval(pick(['cf9348','dfa84c','d89b37']),0,1.051,(j-2)*.319,.65,
                 .289+.106*sin(j*.921),.361,n=8,noise=.114)
        for i in range(95):
            a=rand(-1,1)
            p=V((rand(-.287,.281),rand(1.241,1.468),rand(-.746,.749)))
            d=p+V((a*.536,.04,rand(-.36,.346)))
            d.y-=.471*abs(d.x)**2
            chain(pick(('facb5e','c98c38','fbdd83','e8c260')),[p,p.lerp(d,.46)+V((0,.079,0)),d],
                  [.014,.023,.004],4)


def press():
    # Screw press over the cellar. The square operator revolves about the post.
    for s in (-1,1):
        for z in [-.401,.401]:
            ridge((s*.753,-.041,z),(s*.576,1.393,z),.14,.167,TIMBER[1])
        plank(pick(BOARDS),s*.773,1.411,0,.183,2.181,.184,.023)
        plank(IRON,s*.773,2.279,0,.208,.127,.211,.014)
        pin(s*.773,2.279,.129,.036)
        plank(pick(BOARDS),0,.546,s*.509,1.603,.164,.147,.011)
    plank('5b3624',0,.604,0,1.471,.102,1.093,.025)
    plank(TIMBER[0],0,2.321,0,1.945,.233,.173,.027)
    lathe(DARK,0,0,[(.635,.491),(1.322,.557)],18)
    for i in range(18):
        with at(yaw=i*tau/18,pitch=.059):
            plank(pick(BOARDS),0,.973,.489,.171,.672,.071,.013)
    for y in (.732,1.199):
        hoop(IRON,0,y,0,.53+y*.059,.054,.084,18)
    lathe('a36339',0,0,[(1.341,.443),(1.43,.488)],16)
    lathe(DARK,0,0,[(1.427,.104),(2.821,.101),(2.88,.153)],9)
    cord=[]
    for j in range(102):
        a=j*tau/9
        cord.append((.104*cos(a),1.512+j*.0076,.104*sin(a)))
    cable('b67241',cord,.019)
    rod('a97033',(-.819,2.642,0),(.819,2.642,0),.051,n=8)
    for s in [-1,1]:
        oval('8f5429',s*.783,2.642,0,.075,.075,.075)
    rod('e89d44',(0,.618,.534),(0,.569,.941),.067,.046,8)
    for j in range(17):
        a=rand(0,tau)
        with at(.463*cos(a),1.363,.464*sin(a)):
            oval(pick(('b94529','c2592e','cc3823','a89732')),0,0,0,.072,.062,.07,n=7)
            rod('62442a',(0,.051,0),(.013,.109,0),.009,n=4)


def hatch():
    for j in range(8):
        plank(pick(TIMBER),(j-3.5)*.185,.031,0,.181,.108,1.524,.009)
    for s in (-1,1):
        plank(IRON,.432*s,.096,0,.144,.043,1.585,.009)
        for z in [-.658,-.431,.433,.672]:
            rod('b3845a',(.433*s,.115,z),(.433*s,.139,z),.027,n=6)
        rod(IRON,(.342*s,.096,-.769),(.532*s,.096,-.769),.058,n=9)
    with at(0,.122,.507,pitch=-.29):
        hoop(IRON,0,0,0,.115,.029,.039,12)
        plank('885d38',0,.014,-.122,.132,.093,.113,.01)
    with at(x=.096,y=.153,z=.508,pitch=pi/2):
        hoop('b3833a',0,0,0,.061,.022,.021,9)
        plank('88622f',0,-.076,0,.171,.123,.082,.021)
        pin(0,-.072,.053,.024,INK)


def flour():
    # The child's sketch in flour. Four pitched houses around the well.
    with finish(LIME):
        for j in range(14):
            a=j*2.39
            oval(pick(CHALK),.434*cos(a),.008,.243*sin(a),.404,.013,.302,n=8,noise=.16)
        oval('f6e1bb',0,.012,0,.638,.019,.423,n=12)
        for j in range(88):
            a=rand(0,tau)
            oval(pick(CHALK),rand(.754,1.061)*cos(a),.007,rand(.451,.696)*sin(a),
                 rand(.007,.036),.008,rand(.009,.036),n=5)
        for s in (-1,1):
            for t in (-1,1):
                with at(.294*s,.032,.201*t,yaw=rand(-.147,.151)):
                    pts=[(-.103,.091),(-.097,-.037),(-.131,-.036),(.011,-.145),(.134,-.036),
                          (.1,-.036),(.108,.083),(-.103,.091)]
                    cable('88613f',[(x,0,z) for x,z in pts],.012,5)
                    rod('995032',(-.042,0,.081),(-.043,0,.01),.014,n=6)
        hoop('8e674a',0,.033,0,.097,.022,.018,10)
        cable('a1794e',[(-.602,.036,.346),(-.122,.036,.171),(.0,.036,.13),(.15,.036,.159)],.01)
        with at(.793,.098,.106,roll=-1.24):
            loft('be9765',[(0,-.212,0,.084,.162),(0,-.142,0,.138,.187),(.018,.138,0,.132,.162),
                             (0,.302,0,.078,.073),(0,.367,0,.125,.102)],9,.13)
            hoop('cd9a58',0,.277,0,.087,.015,.029,9)


def standard():
    rod(TIMBER[2],(0,-.111,0),(0,3.669,0),.067,.042,n=7)
    for s in [-1,1]:
        beam('61412c',(.518*s,0,0),(0,.762,0),.082)
    rod('864f28',(-.666,3.133,0),(.666,3.133,0),.048,n=7)
    diamond(GOLD,0,3.626,0,.131)
    with finish(LIME,'linen'):
        def p(i,j):
            u,v=(j-5)/5,i/14
            return (.556*u+.044*sin(i*.431),3.16-v*(1.894-.25*abs(u)),.15+.057*sin(j*1.43+i*.332))
        strip(lambda i,j:'c7964f' if i in (1,14) or j in (1,10) else '206474',
              [[p(i,j) for j in range(11)] for i in range(15)],(0,0,-.018))
        for x in [-.453,-.113,.113,.453]:
            with at(x,3.144,.034,roll=pi/2):
                hoop('dbac61',0,0,0,.115,.028,.041,10)
        diamond('ecc46a',0,2.363,.208,.34)
        diamond('276675',0,2.363,.244,.248)
        diamond('f6be57',0,2.363,.269,.126)


def build():
    with asset('Expedition · Stolen colours',HOLLOW,'Base of post. Diamond matches the wagon canvas.'):
        standard()
    with asset('Brackenford · Hay cart',HOLLOW,'Ground under axle. Handles point forward.'):
        handcart()
    with asset('Brackenford · Cider press',HOLLOW,'At base of frame. Spout faces forward.'):
        press()
    with asset('Brackenford · Cellar doors',HOLLOW,'At ground beside the press. Hinged at rear.'):
        hatch()
    with asset('Brackenford · Flour drawing',HOLLOW,'Rest on translator’s kitchen floor.',LIME,.018):
        flour()

    with asset('Field · Scout tent',HOLLOW,'Behind the stolen pennant. Opening faces forward.'):
        with finish(LIME,'linen'):
            for i in range(10):
                a=(i+.5)*tau/10
                if i==2:
                    continue
                def corner(j,h,k):
                    u=(i+j)*tau/10
                    r=k-.036*cos(j*tau)+.038*sin(j*pi)
                    return (r*cos(u),h+.021*sin(j*pi),r*sin(u))
                row=[[corner(j/6,h,k) for j in range(7)] for h,k in
                     [(.029,2.067),(.463,1.937),(1.598,1.772),(1.737,1.882),
                      (1.891,1.694),(2.55,.877),(3.274,.101)]]
                strip(lambda j,k:'cb903e' if j in (1,3) else ('993229' if i%2 else '743433'),
                      row,(-.024*cos(a),-.021,-.024*sin(a)))
        for i in range(10):
            a=i*tau/10
            x,z=cos(a),sin(a)
            rod(pick(TIMBER),(x*2.013,-.012,z*2.013),(x*1.831,1.764,z*1.831),.059,n=8)
            rod('603b27',(x*1.831,1.711,z*1.831),(0,3.291,0),.059,n=7)
            if i%2==0:
                rod(TIMBER[1],(x*2.6,-.086,z*2.6),(x*2.689,.224,z*2.689),.059,n=6)
                cable('ce9e5e',[(x*1.833,1.68,z*1.833),(x*2.636,.124,z*2.636)],.012)
        for i in [2,3]:
            a=i*tau/10
            with finish(LIME,'linen'):
                strip('9d3e2d',[[(cos(a)*(2.067*t+1.828*(1-t))*(1-u*(.093+.828*(1-t)**1.781)),
                       1.754-1.719*t+.187*sin(u*pi)*t,.02+sin(a)*(2.065*t+1.815*(1-t))+.027*sin(u*13+t))
                      for u in [j/7 for j in range(8)]] for t in [i/10 for i in range(11)]],(0,0,-.013))
        lathe(TIMBER[1],0,0,[(0,.089),(3.297,.068),(3.647,.062)],9)
        lathe(GOLD,0,0,[(3.157,.195),(3.219,.212),(3.348,.083),(3.527,.056)],9)
        oval(GOLD,0,3.641,0,.098,n=7)
        lamp(.578,1.677,1.761,.817)
    with asset('Field · Packing crate',SHARED,'Bottom of the slats. One metre wide. Top at 0.878 m.'):
        for i in range(4):
            with at(yaw=i*pi/2):
                for j in range(5):
                    plank(pick(BOARDS),0,.09+.163*j,.427,.864,.16,.069,.009)
                plank(TIMBER[0],.38,.438,.454,.108,.863,.086,.009)
                for y in [.081,.789]:
                    plank(TIMBER[1],-.019,y,.447,.94,.13,.099,.009)
                    pin(.366,y,.501,.024)
                ridge((-.349,.134,.463),(.328,.709,.463),.101,.061,TIMBER[2])
        for j in range(5):
            plank(pick(BOARDS),0,.835,(j-2)*.154,.837,.086,.149,.01)
    with asset('Wayside · Road stone',SHARED,'At footpath level. Weathered sandstone.',STONE,.026):
        flagstone(0,-.006,0,.521,.391,.114,'bba487',7)
    with asset('Wayside · Rock chips',SHARED,'Five loose pieces at the base of a wall.',STONE,.033):
        for i in range(7):
            x,z=rand(-.548,.53),rand(-.343,.334)
            r=rand(.052,.198)
            loft(pick(SLATES),[(x,-.037,z,r,r*.79),(x,.078,z,r*.717,r*.604),
                 (x-.012,.15*r+.09,z,r*.316,r*.37)],5,.18,rand(0,tau))
