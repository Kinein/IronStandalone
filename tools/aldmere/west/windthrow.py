"""Limestone shelves, the fallen pine and a missing watchman's kit.
Metres, Y up. Face +Z. The clear span is centred on the path.
"""
from math import cos, sin, tau, pi, atan2
from craft import (b, V, LIME, STONE, BARK, HOLLOW, MOSS, IRON, STEEL, GOLD, DARK, BRONZE,
                   asset, at, finish, chain, loft, lathe, hoop, pin, plank, cable, beam, variation,
                   oval, strip, rod, relief, ridge, rgb, pick, rand, polygon)
from wild import root, blade
from field_trees import knot, pad, stool

axes={'Windthrow':(.18,11.44,.05),'Lost pennon':(.18,11.44,.05),
      'High shelf':(10.73,7.91,.37),'Shield and pack':(9.172,4.876,.05),
      'Brake':(11.04,4.733,.05),'Cliff pine':(11.387,-.46,.06)}
bark=('684329','593422','774326','483026','70432c','653e28','593327','674329')
limestone=('79726a','8d847a','948874','766d62','8a837f','746c63')
moss=('6f8429','466137','799331','99a539','789131','69782b')
resin=('dd9e55','c98447','e3a65b','edb572','ac622f','d0904e')


def cut(x,y,z,w,h,d,pitch,roll,c=None,top=None):
    """Eight irregular corners, two fracture planes and a broken sun rim."""
    with at(x,y,z,pitch=pitch,roll=roll),finish(STONE):
        k=c or pick(limestone)
        b.lookup.clear()
        points=[(-.973,.376),(-.477,.892),(.451,.987),(.919,.628),(1.05,-.341),
                (.714,-.89),(-.263,-.994),(-.937,-.688)]
        rim=[rand(.91,1.108) for p in points]
        for j,(f,t) in enumerate([(-1.22,.854),(-.398,1.033),(.664,.98),(.938,.842),(1,.574)]):
            row=[]
            for (a,e),r in zip(points,rim):
                r*=t*rand(.932,1.062)
                row.append(((a*r+.031*f)*w,h*(f+rand(-.071,.054)),(e*r-.04*f)*d))
            if not j:polygon(rgb(k,.44),*reversed(row))
            else:
                for i in range(len(row)):
                    color=top if top and j>=4 else k
                    value=(.68,.78,.96,1.049)[j-1]*rand(.866,1.137)
                    polygon(rgb(color,value),prev[i-1],prev[i],row[i])
                    polygon(rgb(color,value*rand(.903,1.07)),prev[i-1],row[i],row[i-1])
            prev=row
        polygon(rgb(top or k,1.138),*row)


def marl():
    # Keep the original bed profile and low steps. Deep joints run around
    # the long sides. Only a portion of the crown retains the moss cap.
    cut(0,-.496,0,1.749,.898,1.134,.05,-.064,'756960')
    cut(-.031,.561,.018,1.749,.306,1.184,-.031,.076,'978878')
    cut(.03,.971,-.06,1.585,.241,1.049,-.037,.091,'ac9780')
    cut(-1.018,.483,.279,.682,.663,.789,-.12,-.109,'918572')
    cut(-.773,1.115,-.152,.894,.12,.799,.005,.037,'827744','788933')
    cut(-.098,1.197,.319,.614,.069,.549,.103,.08,'8b893b','909c3d')
    for j in range(7):
        a=rand(-1.385,-.17)
        with finish(LIME):
            oval(pick(moss),a,1.207+rand(-.02,.024),.681+.127*cos(j*2.35),
                 rand(.136,.214),rand(.037,.112),rand(.12,.267),6,.149)


def shelf(study):
    with asset('High shelf',HOLLOW,'Eroded cliff face towards +Z. Set back the talus and overlap the next shoulder.',STONE,.169):
        cut(-.024,.02,0,3.456,1.937,2.489,.174,-.17,'615d60')
        cut(.521,1.159,.611,2.933,.851,2.121,-.104,-.125,'786d65')
        cut(-.373,1.873,-.029,2.939,.524,2.164,.02,.074,'827772')
        cut(.929,2.522,-.147,2.182,.499,1.947,-.151,-.123,'a39784')
        cut(-1.09,2.681,-.111,1.878,.659,1.872,-.091,.118,'938976')
        cut(-1.38,3.273,-.204,1.564,.225,1.481,-.055,.047,'93864e','708330')
        cut(1.09,2.962,.481,1.133,.163,1.341,-.027,-.123,'8d854e','7b9037')
        cut(-2.237,1.769,1.089,.998,.919,.88,.155,.248,'7a776e')
        cut(-1.343,.537,2.177,1.889,.457,1.071,.25,.229,'837c68','60732b')
        cut(1.578,.451,2.73,1.367,.271,.638,.059,-.207,'878370')
        if not study:
            for i in range(12):
                x=-1.873+i*.284
                v=1.766-.11*abs(x)
                h=3.193-.161*x+.127*cos(2*x)
                with finish(LIME):
                    oval(pick(moss),x,h-.074,v-.35,rand(.192,.569),rand(.092,.216),.46,n=7,noise=.198)
            for x,y,z in [(-1.756,1.104,2.313),(-1.792,1.076,2.374),
                          (1.721,2.913,1.289),(-1.071,3.289,1.17)]:
                with at(x,y,z,yaw=rand(-.5,.4),scale=rand(.71,1.091)):fern(5,6)


def snag(study):
    with asset('Windthrow',HOLLOW,'A high arch spanning two outcrops. Root plate on the right, resting on a 3.2 m bank.',BARK,.148):
        tree=[(-7.529,1.527,.419,.501),(-6.144,1.905,-.145,.618),
              (-4.248,2.659,-.293,.726),(-2.764,3.276,-.366,.708),
              (-.165,3.971,-.059,.827),(2.163,4.326,.296,.832),
              (3.883,4.311,.088,.973),(5.157,4.906,-.236,1.056),(6.173,5.096,-.563,1.312)]
        root(tree,17,3,.987,bark)
        for sprig in [
          [(-3.793,2.61,.111,.251),(-3.549,1.738,.391,.226),(-4.451,.893,.609,.173),(-5.3,.304,.447,.059)],
          [(-1.689,3.59,.131,.379),(-1.861,4.386,.509,.269),(-2.516,4.927,1.171,.184),
              (-3.471,5.296,1.119,.092),(-3.893,5.634,1.171,.027)],
          [(-3.161,5.24,1.071,.102),(-3.726,5.109,1.059,.036)],
          [(-.195,3.94,-.157,.421),(.193,4.741,-.031,.347),(-.45,5.387,.121,.146),(-1.274,5.789,.241,.021)],
          [(3.126,4.401,-.19,.364),(3.623,5.566,-.247,.271),(4.415,6.42,-.33,.163),(4.557,6.987,-.489,.041)],
          [(5.571,5.339,-.094,.517),(5.594,5.267,.761,.483),(4.43,4.478,1.569,.447),
              (4.132,3.261,1.971,.272),(3.233,2.699,2.826,.173),(2.998,1.12,2.901,.042)],
          [(5.771,5.384,.024,.432),(6.46,4.58,1.321,.411),(6.219,3.284,1.966,.289),
              (6.912,2.941,2.467,.259),(8.092,2.791,2.896,.091)],
          [(6.029,5.211,-.598,.578),(7.164,4.958,-.861,.507),(8.583,4.311,-.741,.379),
              (8.717,3.14,-.592,.257),(9.833,2.226,-.564,.028)],
          [(6.153,5.042,-1.136,.43),(5.831,4.561,-2.974,.35),(5.399,3.486,-3.517,.191),(5.782,2.441,-4.081,.047)],
          [(7.132,4.81,-.728,.355),(7.297,4.12,.674,.208),(7.834,3.496,1.575,.107),(8.9,3.21,1.718,.041)]]:
            root(sprig,9,3,1,bark)
        if not study:
            knot(1.537,4.077,1.058,.306,.129)
            # A lightning scar. Several narrow curling strips meet at a V.
            for j in range(7):
                path=[(.934+.281*j,4.411+.041*j,.934-.03*j,.031),
                    (2.31+.075*j,4.643+.071*j,1.039-.049*j,.077),
                    (3.871,4.463+.104*j,.961-.043*j,.124),
                    (4.731,4.935+.132*j,.84-.059*j,.103),
                    (5.66+.188*j,5.043+.185*j,.603-.069*j,.033)]
                root(path,6,2,.741,resin)
            for j in range(12):
                a=j*tau/12
                path=[(x,y+.945*k*cos(a),z+.954*k*sin(a),.056+.063*k)
                      for x,y,z,k in tree[1:6]]
                root(path,6,2,.639,bark)
            for i in range(14):
                x,y,z,k=tree[i%5+1]
                with at(x+rand(-.91,.864),y+k*.913,z+rand(-.329,.327),roll=.306):
                    pad((0,0,0),rand(.76,1.385),rand(.156,.296),.692,moss,False)
            for i in range(12):
                a=i*.532
                with at(6.063,4.341,-.561,yaw=a):
                    root([(0,.64,.859,.172),(.03,.318,1.342,.183),(.174,-.667,1.979,.128),
                         (.013,-1.121,2.804,.053),(-.291,-1.39,3.109,.011)],6,2,.889,bark)
    with asset('Lost pennon',HOLLOW,'Snap to the windthrow origin. Torn red field and a copper lightning stripe.',LIME,.086):
        with at(-2.994,5.125,1.236,yaw=-.127,roll=.1):
            with finish(LIME,'linen'):
                front=[]
                for j in range(6):
                    row=[]
                    for i in range(11):
                        hem=(.817,1.062,.689,1.316,1.207,.742,.901,.559,1.123,.847,.684)[i]
                        row.append((-.463+.087*i-.021*j+.03*sin(i*.27+j),.098-hem*j/5-.17*sin(i*.32),
                                    .041*j+.048*cos(1.36*i+.7*j)+.033*sin(2.21*j+i)))
                    front.append(row)
                strip(lambda j,i:'ef9c49' if j==2 else pick(('982925','b83421','a43225','be432f')),
                      front,(0,0,.026),.089)
            for x in (-.351,.249):
                hoop('a36525',x,-.029,0,.041,.013,.012,8)
                cable('be864a',[(x,.0,.013),(x,.192,-.094),(x,.043,-.208)],.016)

def equipment(study):
    with asset('Shield and pack',HOLLOW,'Red and white watch shield. Set against a bank facing the road.'):
        with at(-.237,.508,0,roll=-.177,pitch=-.335):
            rod('613628',(0,0,-.045),(0,0,.043),.533,n=16)
            for i in range(-4,5):
                x=i*.108
                h=(.503**2-x*x)**.5
                color=pick(('a83324','ad3423','923127')) if (i<-1 or i>1) else 'e6d0a4'
                plank(color,x,0,.041,.105,h*2,.031,.009)
            with finish(STONE,'iron'):
                with at(pitch=pi/2):
                    hoop('696977',0,.038,0,.514,.064,.092,20)
                    hoop('a09d8f',0,.07,0,.511,.054,.03,20)
                    lathe('53515a',0,0,[(.076,.204),(.106,.207),(.116,.153),(.198,.14),(.239,.083)],12)
                for i in range(14):
                    a=i*tau/14
                    pin(.512*cos(a),.512*sin(a),.091,.02,'735238')
                for i in range(6):
                    a=i*tau/6
                    pin(.176*cos(a),.176*sin(a),.111,.014,'ecc16f')
            if not study:
                for i in range(14):
                    with at(rand(-.281,.325),rand(-.289,.333),.063,roll=rand(-1.223,.43)):
                        plank('724733',0,0,0,.009,rand(.06,.172),.013)
        with at(.471,.306,.283,roll=.14,pitch=-.086,yaw=.211):
            plank('6a3523',0,0,0,.723,.591,.372,.088)
            for x in (-.309,.309):
                plank('4e271b',x,.019,0,.134,.491,.422,.031)
            with finish(LIME,'linen'):
                strip('a7572f',[[(-.339,.031,.201),(-.109,.011,.233),(.124,.043,.254),(.342,.041,.197)],
                      [(-.334,.227,.211),(-.113,.316,.25),(.142,.288,.228),(.331,.213,.221)],
                      [(-.351,.289,-.071),(-.094,.33,-.107),(.139,.332,-.119),(.323,.297,-.04)]],(0,-.026,-.036))
            for s in (-1,1):
                with at(.193*s,0,0):
                    plank('46251f',0,.011,.228,.076,.386,.037,.01)
                    plank('d89446',0,.022,.253,.122,.133,.035,.01)
                    plank('62311a',0,.041,.273,.075,.069,.028,.007)
                    pin(0,.01,.287,.014,'f7c469')
                    pin(0,-.146,.246,.013,GOLD)
            cable('733620',[(-.123,.281,-.042),(-.087,.408,-.031),
                  (.094,.386,-.04),(.139,.281,-.027)],.026)
        with at(-.572,-.1,-.143,roll=.243):
            rod('8d4a22',(0,-.11,0),(0,2.38,0),.049,.034,9)
            rod('5e3926',(0,1.694,0),(0,2.037,0),.049,.048,9)
            for j in range(6):hoop('c78244',0,1.718+j*.053,0,.05,.021,.022,9)
            with finish(STONE,'iron'):
                rod('464553',(0,2.102,0),(0,2.331,0),.069,.055,7)
                loft('a6afb4',[(0,2.249,0,.046,.048),(0,2.391,0,.132,.061),
                     (0,2.811,0,.008,.01)],4)
                ridge((0,2.281,.034),(0,2.648,.022),.019,.025,'f4eecc')
        if not study:
            with at(-.877,.026,.354,scale=.889):
                lathe('47332d',0,0,[(0,.152),(.041,.177),(.088,.134)],8)
                with finish(LIME,'glow'):
                    lathe('ffcb66',0,0,[(.066,.136),(.187,.161),(.401,.107)],8)
                lathe('553c31',0,0,[(.392,.156),(.413,.173),(.477,.098),(.501,.073)],8)
                for i in range(4):
                    with at(yaw=i*pi/2):
                        rod(IRON,(.126,.04,.119),(.112,.423,.089),.018,n=5)
                        rod(IRON,(-.119,.05,.139),(.117,.433,.12),.009,n=5)
                with at(0,.549,0,pitch=pi/2):
                    hoop(BRONZE,0,0,0,.086,.02,.018,10)


def fern(branches,leaves):
    with finish(LIME):
        for j in range(branches):
            with at(yaw=j*2.39,scale=rand(.621,1.043)):
                h=rand(.352,.928)
                end=rand(.638,.967)
                tone=pick(('5b842b','5b8329','819e36','74953a','537f35','7fa140'))
                def point(t):
                    return V((.046*t*t,h*(1.9*t-1.206*t*t),end*(.23*t+.771*t*t)))
                chain('7e8827',[point(i/4) for i in range(5)],[.018,.016,.011,.009,.005],5)
                for i in range(leaves):
                    t=.226+.719*i/leaves
                    pt=point(t)
                    for s in (-1,1):
                        edge=point(t+.166)+V((s*(.084+.116*sin(pi*t))*(1.1-.477*t),-.065,.031))
                        blade(rgb(tone,rand(.898,1.142)),pt,edge,(0,.018,.059),(.013,.029,-.011))
                blade(rgb(tone,1.138),point(.864),point(1.05),(.043,0,0),(0,.018,-.015))


def evergreen(study):
    with asset('Brake',HOLLOW,'A fan of woodland bracken on a single stool.',LIME,.086):
        fern(8,7)
    with asset('Cliff pine',HOLLOW,'A storm-trimmed pine, layered boughs, clear understory.',BARK,.139):
        stool(.569,2.186,bark,not study)
        def x(y):return -.472*sin(.561*y)+.069*y
        def z(y):return .282*sin(.511*y+.344)
        root([(x(y),y,z(y),w) for y,w in [(-.684,.649),(.54,.527),(2.766,.427),(4.018,.371),
              (6.767,.314),(8.851,.233),(11.106,.151),(13.738,.055)]],11,3,1,bark)
        for i in range(6):
            with at(x(i*.641+1.619),i*.641+1.619,z(i*.641+1.619),yaw=i*2.27):
                h=rand(.241,.73)
                root([(0,0,0,.142),(.069,.231,.436,.116),(.013,h,rand(.481,1.311),.071)],7,2,1,bark)
        low=('143d32','224735','244932','215642','345339')
        high=('34714c','377849','4f884d','437d48','598d48')
        for i in range(18):
            y=4.872+i*.486+rand(-.162,.159)
            w=(1-i*.034)*rand(1.318,1.844)
            with at(x(y),y,z(y),yaw=i*2.435+.328):
                bend=rand(-.901,-.23)*w
                chain('4e3121',[(0,0,0),(-.216,bend*.873,.638*w),(.185,bend*.977,1.14*w),(.26,bend*.76,1.738*w)],
                      [.17*w*.59,.136*w*.58,.078*w*.637,.033],7)
                palette=low if i<9 else high
                with at(0,bend,.873*w,pitch=.038):
                    pad((0,.236*w,0),1.107*w,.638*w,1.256*w,palette,False,tilt=rand(-.211,.162),needles=True)
                    pad((.311*w,.061*w,.792*w),.707*w,.377*w,.813*w,
                        palette,not study and i%3==0,tilt=-.175,needles=True)
        for i in range(3):
            pad((x(13),13.3+.607*i,z(13)),1.111-.349*i,.83,.94-.327*i,high,False,needles=True)


def build(study):
    shelf(study)
    snag(study)
    equipment(study)
    evergreen(study)
