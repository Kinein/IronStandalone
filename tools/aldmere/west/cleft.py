"""The huntsman's crossing. A sawn face sets the local walking surface
at Y 0, the tapered end points towards the cache along -Z. The whole
assembly can tilt to meet both banks without changing the walking line.
"""
from math import cos, sin, tau, pi
from craft import (b, V, at, asset, HOLLOW, pick, rand, finish, rgb, plank, hoop,
                   beam, rod, strip, chain, cable, loft, lathe, oval, pin, relief,
                   TIMBER, LIME, STONE, MOSS, BARK, IRON, DARK, BRONZE, CREAM)
from wild import root
from windthrow import moss, resin, bark, fern

axes={'Pine crossing':(-22.135,-2.613,.531),'Climbing rope':(-22.135,-2.613,.531),
      'Shelf caps':(-20.781,-6.431,.827)}
skin=('534129','493127','6f402a','613624','57331e','633e22','7b4a32','64402e')
yellow=('f4b545','dc7b26','dd8e1e','ffb837','fb9e28')
cord=('966234','c88846','d4a967','cdb275','b18b5d','ad6d36')
# Z, core width, lateral shift and twist. Enough purchase for a horse.
sections=[(-8.963,.781,-.011,.032),(-7.117,.842,-.061,.014),(-5.177,.851,-.12,.037),
          (-3.546,.884,-.108,.039),(-1.478,.931,-.013,.018),(.721,.977,.089,-.007),
          (2.647,1.027,.149,-.038),(4.713,1.052,.101,-.019),(6.988,1.068,.022,.018),
          (8.963,1.127,-.048,.043)]


def rim():
    return [(-.901,-.026),(-1.043,-.313),(-1.08,-.602),(-.873,-.989),
            (-.551,-1.286),(.115,-1.361),(.556,-1.277),(.836,-1.02),
            (1.043,-.731),(1.051,-.321),(.942,-.032)]


def cross(study):
    with asset('Pine crossing',HOLLOW,'Top at Y 0. Travel between Z ±8.96. Ropes share this origin.',BARK,.137):
        b.lookup.clear()
        for i,(z,r,x,a) in enumerate(sections):
            row=[]
            for j,(u,v) in enumerate(rim()):
                w=(rand(-.037,.044) if 0<j<10 else 0)
                row.append((x+(u+w)*r,v*r+w,z))
            if i:b.join(pick(skin),prev,row,.097,False)
            else:b.polygon('ac6734',*reversed(row))
            prev=row
        b.polygon('b4713e',*row)
        # One wet, split limb on the outside. Its swept tip points down
        # along the route at the foot of the gorge.
        root([(-.667,-.44,-.047,.491),(-1.409,-.61,-.763,.39),
              (-1.953,-1.381,-1.329,.318),(-2.427,-1.594,-2.35,.157),
              (-2.873,-2.414,-3.024,.059)],10,2,.75,bark)
        root([(-1.797,-1.2,-1.137,.192),(-2.271,-1.53,-.557,.116),
              (-2.563,-1.644,.031,.083),(-2.821,-1.447,.263,.031)],7,2,.67,bark)
        root([(.74,-.617,3.319,.365),(1.437,-.341,3.725,.217),
              (1.717,-.216,3.894,.191)],9,3,.78,bark)
        if not study:
            bark_face()
            steps()


def bark_face():
    for j in range(10):
        coords=[]
        for i,(z,r,x,a) in enumerate(sections):
            u,v=rim()[j]
            coords.append((x+(u+a)*r,v*r-.029,z,.057+r*.032))
        root(coords,6,2,.81,skin)
    for i in range(15):
        j=pick([1,2,7,8])
        s=rand(.15,.83)
        coords=[]
        for z,r,x,a in sections:
            lo,hi=rim()[j:j+2]
            u=lo[0]*(1-s)+hi[0]*s
            v=lo[1]*(1-s)+hi[1]*s
            coords.append((x+(u+a)*r,v*r,z,rand(.026,.078)))
        j=pick([0,2,4,5])
        root(coords[j:j+4],6,2,.95,bark)
    for x,y,z in [(-1.093,-.772,1.336),(-1.036,-.567,-1.774),(-1.067,-.71,-4.021),
                  (.916,-.731,-2.631),(1.134,-.694,3.713),(.969,-.517,6.771)]:
        with at(x,y,z,yaw=pi/2 if x>0 else -pi/2,scale=rand(.831,1.143)):
            fungi_patch()
    rod('da9457',(1.581,-.26,3.841),(1.733,-.211,3.909),.176,.153,9)
    rod('875034',(1.721,-.21,3.901),(1.739,-.194,3.916),.088,n=9)
    for i in [-1,1]:
        for j in range(14):
            z=rand(-7.3,7.3)
            x=(.904+.013*z)*i+.08*sin(.66*z)
            with at(x,-.151,z):
                oval(pick(moss),0,.052,.044,rand(.102,.216),rand(.131,.202),rand(.22,.74),7,.073)
        for z in [-6.142,3.861,6.29]:
            with at(.974*i+.068*sin(z),-.056,z,yaw=rand(-1,1),scale=.539):
                fern(4,5)


def steps():
    # A long pale axe scar in the dark bark. A few replaced cleats near
    # the steep end set the direction, with clear wood over the drop.
    with finish(STONE):
        grid=[[((.802*r)*a+x,.012+.006*cos(z*.77+a*2.7),z)
                for a in [-1,-.751,-.64,-.473,-.12,.032,.217,.473,.864,1]] for z,r,x,t in sections]
        shades=('784426','985831','b47a3f','ad7841','a76835','c58b54','b67843','ac6c36','875832')
        strip(lambda i,j:shades[j-1],grid,(0,-.074,0))
        for i in range(26):
            x,z=rand(-.563,.577),rand(-7.835,7.532)
            path=[(x,.019,z),(x+.017,.023,z+.376),(x+.032,.022,z+rand(.49,1.196))]
            chain(pick(('714632','dda463','92552e','81452c')),path,[.006,.013,.004],5)
    for j,z in enumerate([8.345,7.82,7.37,6.926,6.421,5.876,2.918,2.55,-4.291,-4.862,-7.114,-7.629,-8.156,-8.641]):
        w=1.526+.04*z
        with at(.022+.082*cos(z*.56),.037,z,yaw=rand(-.073,.081)):
            plank(pick(resin),0,0,0,w,.073,rand(.143,.214),.01)
            for s in (-1,1):
                with at(s*(w/2-.133),.035,0,pitch=-pi/2):
                    pin(0,0,0,.033,'625354')


def rail(study):
    with asset('Climbing rope',HOLLOW,'One rope on the +X side. Leave -X open to the lower grotto.'):
        prev=None
        for i,(z,w,h) in enumerate([(-7.621,.751,1.22),(-4.621,.73,.975),(-.134,.949,1.162),
                                    (4.163,1.143,1.137),(7.341,.996,1.356)]):
            a=V((w-.031,-.58,z))
            v=V((w+.136,h,z+.095*sin(i*7.31)))
            rod(pick(TIMBER),a,v,.089,.056,8)
            start=a.lerp(v,.89)
            if prev:
                path=[]
                for j in range(10):
                    t=j/9
                    path.append(start.lerp(prev,t)-V((.042,.174+.055*sin(i),.01))*sin(pi*t))
                cable('c3914e',path,.039,6)
            if not study:lash(a,v,start,i)
            prev=start


def lash(a,v,start,i):
    for j in range(4):
        t=(j-1.6)*.036
        hoop(pick(cord),start.x,start.y+t,start.z,.064,.029,.028,9)
        hoop(pick(cord),a.x+.049,.084+j*.041,a.z,.091,.022,.035,9)
    for side in (-1,1):
        cable('a5703d',[start+V((side*.053,.062,.07)),start+V((side*.118,.012,.021)),
                        start+V((side*.074,-.068,-.035)),start+V((side*.037,-.046,-.057))],.031,6)
    if i not in (0,3):return
    with finish(LIME,'linen'),at(*start):
        strips=['336597','396fa7','dca553','2f4f85']
        for k in range(4):
            path=[]
            for j in range(6):
                t=j*.2
                d=1.048 if k in (0,1) else .819 if k==2 else .716
                dx=.071+t*d*(.221+.287*t)
                y=.043-.339*t-.197*t*sin(pi*t)
                path.append([(dx,y-.016*cos(a*1.03+t*3),-.078+a*.055+.189*t) for a in [k,k+1]])
            strip(strips[k],path,(0,-.012,0))


def fungi(study):
    with asset('Shelf caps',HOLLOW,'Old gold along the shaded side of a damp branch. Fasten the back to a trunk.',LIME,.06):
        fungi_patch(study)


def polypore(i):
    # Ochre bracket fungus, a pale lip over a small grey frill.
    b.lookup.clear()
    rows=[]
    for r,h,z in [(.29,-.071,.013),(.81,-.031,.076),(1,-.013,.111),
                  (1.057,.011,.106),(.796,.061,.053),(.41,.084,.013)]:
        row=[]
        for j in range(12):
            a=tau*j/12
            row.append((.261*r*sin(a),h+.009*sin(3*a+i),z+.168*r*cos(a)))
        rows.append(row)
    b.polygon('cc926c',*reversed(rows[0]))
    for j,c in enumerate(['c0803b','e9b869','ffe29d','e88622',pick(yellow)]):
        b.join(c,rows[j],rows[j+1],.094,False)
    b.polygon('b05b1b',*rows[-1])


def fungi_patch(study=False):
    for i,(x,y,z,k,a) in enumerate([(-.179,.053,.026,.81,.132),(.089,.087,.033,.69,-.198),
                                   (.013,.251,.021,.994,.031),(-.317,.35,.055,.546,.166),
                                   (-.167,.497,.021,.713,.152),(.163,.378,.051,.637,-.182)]):
        with at(x,y,z,roll=a,scale=k):
            if study:oval(pick(yellow),0,0,.097,.241,.077,.171)
            else:polypore(i)


def build(study):
    cross(study)
    rail(study)
    fungi(study)
