"""Paired harvest pieces and a fitted coffer, with shared origins for state changes."""
from craft import (DEEP, HOLLOW, LIME, SILK, SHARED, V, asset, at, b, chain, cos,
                   finish, loft, oval, pick, pin, plank, polygon, rand, rgb, rod, sin, tau, variation)
from wild import blade

CEDAR = ('a44d29','974321','8f3c1f','af5831','9e4929')
LEAF = ('67842b','86a637','668c32','4e772d','86a431')
COOL = ('206355','287155','347250','5d943c','50862b')
BAND,EDGE,DARK='51413d','cb913f','3c2621'


def lid():
    # An arched cap built of five staves running between the two iron straps.
    for i in range(5):
        a=(i-2)*.34
        with at(0,-.214,0,pitch=a):
            plank(CEDAR[i],0,.416,0,1.204,.082,.145,.012)
    for s in [-1,1]:
        with at(.57*s,0,0,yaw=1.570796):
            b.relief('79371b',[(-.361,-.011),(-.303,.098),(-.113,.206),
                (.113,.206),(.303,.098),(.361,-.011)],0,.064)
    with finish(surface='iron'):
        plank(BAND,0,-.016,0,1.24,.076,.785,.017)
        for x in [-.484,0,.484]:
            for i in range(7):
                a=(i-3)*.286
                with at(x,-.214,0,pitch=a):
                    plank(EDGE if not x else BAND,0,.473,0,.083 if not x else .111,.036,.146,.008)
                    if i%2==0:
                        rod('f1c270',(0,.465,0),(0,.506,0),.026,.018,7)
        plank(EDGE,0,-.057,.409,.15,.248,.041,.018)
        with at(y=-.129,z=.428,roll=.785):
            plank('fabf5f',0,0,0,.168,.168,.046,.022)
        pin(0,-.113,.457,.032,'47342b')
        plank('49332b',0,-.149,.459,.028,.061,.014,.006)


def coffer(opened,detail):
    plank('512d22',0,.102,0,1.184,.157,.695,.038)
    for s in [-1,1]:
        for j in range(3):
            y=.223+j*.132
            plank(CEDAR[1+j],0,y,s*.337,1.144,.13,.062,.014)
            plank(CEDAR[2-j],s*.562,y,0,.055,.128,.689,.008)
        with finish(surface='iron'):
            for y in [.126,.558]:
                plank(BAND,0,y,.371*s,1.223,.092,.04,.008)
                plank(BAND,.599*s,y,0,.05,.092,.741,.008)
                plank(EDGE,0,y+.024,s*.395,1.2,.012,.014)
            for x in [-.484,.484]:
                plank('474043',x,.313,s*.375,.111,.514,.047,.01)
                for y in (.145,.321,.494):
                    rod('e8b158',(x,y,.38*s),(x,y,.418*s),.024,.019,7)
                plank('613420',x,.062,.286*s,.181,.137,.177,.024)
            rod(BAND,(s*.253,.591,-.364),(s*.514,.591,-.364),.044,n=8)
            chain(EDGE,[(s*.617,.396,-.135),(s*.67,.301,-.124),(s*.676,.287,.124),
                   (s*.617,.396,.135)],[.019,.024,.024,.019],7)
        if detail:
            for j in range(3):
                plank('bf6a39',0,.254+.13*j,.369*s,.791,.011,.007)
    with at(0,.613,-.351,pitch=-1.876 if opened else 0):
        with at(z=.351):
            lid()


def herb(indigo,detail):
    for i in range(14):
        with at(yaw=i*2.39):
            blade(pick(COOL if indigo else LEAF),(0,-.054,0),(.05,rand(.26,.65),rand(.35,.68)),
                  (.143,.021,-.021),(0,.186,-.017))
    for j in range(5):
        a=2.39*j
        p=V((.311*cos(a),1.25-j*.094,.324*sin(a)))
        mid=p*.57+V((sin(a)*.09,0,cos(a)*.09))
        chain('617830',[(0,-.067,0),mid,p],[.036,.022,.011],6)
        for k in range(4):
            q=mid*(.46+.25*k)
            blade(pick(COOL if indigo else LEAF),q,q+V((.276*cos(k+a),.181,.27*sin(k+a))),
                  (-.091*sin(a+k),.01,.094*cos(a+k)),(0,.073,0))
        if indigo:
            for k in range(11 if detail else 5):
                t=k*2.39
                anchor=p.lerp(mid,k*.053)
                with at(*anchor,yaw=t,scale=.65+k*.059):
                    loft(pick(['4b47af','7669db','8184f6','5f61c1']),[(0,-.064,.139,.068,.071),
                         (0,-.035,.112,.077,.081),(0,.046,.087,.054,.067),(0,.074,.021,.027,.039)],7,.088)
                    if detail:
                        rod('ffffae',(0,-.027,.149),(0,-.102,.182),.013,.018,5)
            oval('beb4ff',p.x,p.y+.043,p.z,.051,.097,.063,6)
        else:
            for i in range(5 if detail else 3):
                s=V((.148*cos(2.4*i),.07+.044*cos(i+1),.138*sin(2.4*i)))
                tip=p+s
                rod('8d952d',p-V((0,.091,0)),tip,.012,.006,5)
                with at(*tip):
                    loft('ffb435',[(0,-.049,0,.047,.043),(0,.011,0,.093,.081),(0,.053,0,.064,.061)],7,.123)
                    if detail:
                        for k in range(5):
                            with at(yaw=k*tau/5):
                                blade('fff598',(0,.012,0),(0,.102,.136),(.071,.009,.012),(0,.041,0))


def mushrooms(detail):
    for x,z,h,r in [(-.185,-.126,.641,.281),(.247,-.033,.344,.212),(-.118,.224,.266,.181),(.097,.35,.167,.093)]:
        with at(x,0,z,roll=.241*sin(x*12)):
            chain('ebcb97',[(0,-.082,0),(-.05,h*.414,0),(0,h,0)],[r*.35,r*.232,r*.24],8)
            loft('ffcb85',[(0,h-.134*r,0,r*.194,r*.248),(0,h+.191*r,0,.876*r,.862*r)],10,.031)
            with finish(surface='thread'):
                loft('68dabc',[(0,h,0,r*.869,r*.857),(0,h+.147*r,0,r,r),
                     (-.041,h+.67*r,0,r*.672,r*.727),(-.027,h+.892*r,0,r*.284,r*.368)],11,.057)
            if detail:
                for j in range(6):
                    a=tau*j/6
                    oval('fff4c9',-.04+.656*r*cos(a),h+r*.646,.677*r*sin(a),.105*r,.109*r,.091*r,5)


def windfalls(detail):
    """A low spill of cider apples with a few stems still attached."""
    for i,(x,z,k,color) in enumerate([
        (-.376,-.119,1.042,'d05924'),(-.162,-.042,1.071,'bd3921'),(-.023,-.226,.88,'c84117'),
        (.183,-.122,1.107,'b53519'),(-.327,.147,.893,'e88126'),(.144,.163,1.041,'cb4721'),
        (.455,.212,.956,'bf3820'),(.072,.539,.92,'df6821')
    ]):
        with at(x,k*.071,z,yaw=i*2.39,scale=k):
            with at(roll=.83*cos(i+.53)):
                loft(color,[(0,-.09,0,.049,.043),(0,-.048,0,.09,.088),
                     (0,.021,0,.115,.118),(0,.078,0,.096,.092),
                     (0,.1,0,.044,.049),(0,.086,0,.022,.018)],9,.058)
                if detail:
                    rod('5e3926',(0,.083,0),(.031,.158,.016),.011,.007,6)
                    if i%2==0:
                        with finish(LIME):
                            blade('80a136',(.02,.136,.016),(.113,.149,.112),(-.044,0,.032),(0,.031,0))
                    oval('ed8e44',-.048,.063,.078,.018,.024,.016,5)


def build(detail):
    with asset('Field · Sunlace',HOLLOW,'Root centre at ground. A clump of gold umbels.',LIME,.054):
        herb(False,detail)
    with asset('Field · Dyer bells',SILK,'Root centre at ground. Indigo dye flowers.',LIME,.041):
        herb(True,detail)
    with asset('Field · Mooncaps',DEEP,'Ground beneath four caps. Place beside decaying wood.',LIME,.048):
        mushrooms(detail)
    with asset('Field · Windfalls',HOLLOW,'Scattered cider apples. Centre the spill beside a basket.',LIME,.034):
        windfalls(detail)
    for opened in [False,True]:
        key='Empty coffer' if opened else 'Trail coffer'
        with asset('Field · '+key,SHARED,'Floor centre. Hinge at back, lock facing forward. Co-locate both states.'):
            coffer(opened,detail)
