"""Furniture of the West road, the Brackenford bridge and orchard edge."""
from craft import (BARK, BOARDS, DARK, GOLD, HOLLOW, IRON, LIME, SHARED, SLATES, STONE, TIMBER,
    WOOD, asset, at, beam, chain, cos, finish, hoop, lamp, loft, oval, pi, pick, pin, plank,
    posts, rand, ridge, rod, sin)
from wild import leaf_spray, root, crown


def span():
    step=8.15
    for s in (-1,1):
        for t in (2.062,3.951):
            plank('683821',0,-.483,s*t,step,.581,.348,.024)
        plank('523328',0,-.461,s*4.517,step,.445,.381,.023)
        plank('80442a',0,.118,s*4.551,step,.265,.345,.027)
        plank('965022',0,1.116,s*4.451,step,.174,.273,.026)
        plank('f3b359',0,1.207,s*4.451,step,.048,.253,.011)
        plank(DARK,0,.51,s*4.45,step,.123,.14,.012)
        for j in range(4):
            x=(j-1.5)*step/4
            plank(pick(TIMBER),x,.496,s*4.46,.255,1.516,.264,.021)
            plank(IRON,x,1.117,s*4.451,.307,.157,.296,.012)
            plank(pick(BOARDS),x,1.303,s*4.452,.346,.113,.351,.022)
            plank(IRON,x,.196,s*4.443,.318,.156,.319,.018)
            for y in (.16,1.111):
                pin(x,y,4.611,.029,'c98a42')
            for d in (-1,1):
                ridge((x+.056*d,.602,s*4.453),(x+d*step/8,1.083,s*4.453),
                      .079,.118,pick(BOARDS))
        for d in [-1,1]:
            ridge((d*.181,-2.947,3.92*s),(d*3.949,-.517,3.92*s),.277,.388,pick(TIMBER))
            ridge((d*.156,-2.577,3.49*s),(d*2.39,-.519,3.49*s),.223,.188,pick(TIMBER))
        with finish(STONE):
            # Foundation extends into the riverbed. The top course takes both knee braces.
            loft('746658',[(0,-13.7,s*3.622,1.241,1.464),(0,-5.491,s*3.622,.981,1.135),
                          (0,-3.681,s*3.622,.737,1.027)],8,.043,pi/8)
            for i in range(7):
                plank(pick(SLATES),0,-3.533+.39*i,3.64*s,1.482,.386,1.771,.05)
            plank('948877',0,-.907,3.617*s,1.812,.342,2.104,.061)
    plank('5f3425',0,-.634,0,.617,.342,9.49,.051)
    for i in range(24):
        x=(i-11.5)*step/24
        plank(pick(BOARDS),x,-.099,0,step/24-.007,.197,9.363,.017)
        for s in [-1,1]:
            rod(IRON,(x,-.012,s*3.936),(x,.016,s*3.936),.031,n=6)


def lantern():
    with finish(STONE):
        plank('9e8a73',0,.114,0,.631,.324,.636,.056)
        plank('867869',0,.352,0,.478,.203,.479,.054)
    posts('703b24',(0,.363,0),(0,3.187,0),.15,.087,8)
    plank(DARK,0,3.128,.293,.156,.174,1.476,.023)
    beam('805334',(0,2.423,0),(0,3.11,.576),.085)
    for y,r in [(.569,.167),(2.414,.093),(3.269,.107)]:
        hoop(IRON,0,y,0,r,.051,.093,8)
    oval(GOLD,0,3.401,0,.117,n=8)
    lamp(0,3.064,.842,1.496)


def boots():
    def boot():
        loft('392625',[(0,.012,.046,.069,.168),(0,.047,.052,.082,.177),
             (0,.067,.047,.082,.168)],9,.028)
        loft('633823',[(0,.05,.058,.081,.162),(0,.097,.076,.084,.162),
             (.002,.133,.034,.077,.131),(.003,.166,-.019,.063,.071),
             (.005,.245,-.027,.073,.082),(.02,.354,-.033,.087,.096),
             (.019,.368,-.038,.073,.073),(.015,.227,-.035,.059,.059)],10,.071)
        hoop('864828',.022,.32,-.038,.089,.027,.059,10)
        hoop('352325',.006,.18,-.019,.072,.018,.036,10)
        for i in range(5):
            beam('c69a66',(-.036,.189+i*.021,.036+i*.006),
                 (.044,.196+i*.021,.044+i*.006),.008)
        plank('a87e3d',.051,.183,.034,.041,.045,.02,.004)
    for s in [-1,1]:
        with at(.111*s,.0,.029*s,yaw=.135*s):
            boot()


def orchard():
    root([(-.14,-.27,0,.411),(-.203,.656,.137,.312),(.093,1.452,0,.214),
          (.004,2.681,-.419,.092),(.238,3.856,-.376,.034)],10,3)
    for i in range(5):
        a=i*2.396
        x,z=1.453*cos(a),1.318*sin(a)
        h=2.372+.274*i
        root([(-.156,.835,.082,.151),(x*.441,1.18,z*.581,.129),
              (x,2.211,z,.084),(x-.113,h+.355,z-.191,.026)],8,3)
        with finish(LIME):
            crown(x,h,z,1.077,('548124','668d2a','779f25','98a940','899c26'))
        for j in range(6):
            angle=.842*j
            with at(x+.515*cos(angle),h-.471+.121*sin(3.193*j),z+.526*sin(angle)):
                rod('493024',(0,.015,0),(0,.483,0),.014,n=5)
                oval(pick(('b93921','c54a28','d27b32')),0,0,0,.091,.092,.093,n=7)
                leaf_spray(0,.097,.018,.105,('577632','66862f'),3)
    with finish(LIME):
        crown(-.193,3.916,0,1.61,('618320','97a92a','719b22','879d31','96a036'))


def wheat():
    for j in range(31):
        x,z=rand(-1.166,1.166),rand(-.541,.541)
        h=rand(.568,1.159)
        with at(x,-.027,z,roll=rand(-.23,.23),yaw=rand(-pi,pi)):
            rod('bda03a',(0,0,0),(0,h,0),.013,.009,5)
            for s in (-1,1):
                chain('b4a434',[(0,h*.311,0),(.113*s,h*.517,0),(.189*s,h*.719,-.019)],
                      [.021,.028,.004],4)
            loft(pick(['dba638','facd65','e9b64e']),[(0,h-.069,0,.016,.018),
                  (.003,h+.076,0,.036,.034),(.032,h+.218,0,.022,.021),
                  (.053,h+.345,0,.004,.004)],5,.146)


def build():
    with asset('West road · Bridge span',HOLLOW,'Top of deck. Modules meet every 8.15 m along X. Piers sink into the bed.'):
        span()
    with asset('West road · Lantern',SHARED,'Bottom of plinth. Light hangs 0.84 m in front of post.'):
        lantern()
    with asset('Wolf den · Paired boots',HOLLOW,'At ground, heels together. Walkers left barefoot.',WOOD,.04):
        boots()
    with asset('Orchard · Apple tree',HOLLOW,'At base of trunk. Low fruiting branches.',BARK,.139):
        orchard()
    with asset('Brackenford · Wheat bed',HOLLOW,'At ground, centre of a 2.4 by 1.1 m planting.',LIME,.02):
        wheat()
