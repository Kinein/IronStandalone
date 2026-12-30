"""The Water Stair. Local +Z is the face seen on the road to Spring Mouth.

The two archways and rear walk are a single piece. The channel, sun,
ladder and ivy are independent. Axes in the catalogue are Blender XYZ.
"""
from math import sin, cos, pi, tau, sqrt
from craft import (b, at, V, rgb, pick, rand, asset, finish, HOLLOW, STONE, LIME, BRONZE,
                   MOSS, WOOD, BOARDS, IRON, DARK, TIMBER, chain, lathe, oval, rod,
                   beam, pin, plank, relief, cable)

origin=(-3.647,21.884,.036)
axes={'Sun arch':origin,'High race':origin,'Carved sun':(origin[0],origin[1]-1.717,5.575+origin[2]),
      'Race ladder':(origin[0]+4.563,origin[1]-1.846,origin[2]),
      'Spill ivy':(origin[0]-3.386,origin[1]-1.47,5.956+origin[2])}
# Dimensions shared with the walk-over collision model in land.js.
left,right,walk=-9.44,15.46,6.137
arches=[(0,1.93,3.18,4.07,15),(8.34,1.76,2.32,2.951,11)]
ashlar=('a28464','b49a7b','b69b76','99785e','aa896c','b7a284','ab9e85','af946d')
damp=('767561','8c8a77','7d755f','91846d','7b695a','7e715b','8b7b68')
ring=('d6b17e','ddb783','dbbd8a','d9b786','ccab7b','cbab89','d5b689')
ivy=('506727','75922c','74933d','8aa239','a4ba41','64803a')
iron=('8b513d','8c4f36','734832','7b4031','9e5742')


def wall(study):
    with asset('Sun arch',HOLLOW,'Clock road centre at origin. Walking surface 6.137 m. Add High race.',STONE,.14):
        # The spandrels are a continuance of the circular cut, leaving
        # open air and a clear sky below the ring on both sides.
        for x,y,r,R,n in arches:
            with at(x,y,0):
                for i in range(n):
                    t=i*pi/n
                    a=t+.0002
                    d=t+pi/n-.0002
                    if study:
                        relief(pick(ring),[(r*cos(a),r*sin(a)),(R*cos(a),R*sin(a)),
                            (R*cos(d),R*sin(d)),(r*cos(d),r*sin(d))],0,3.218)
                    else:
                        voussoir(r,R,i,n)
                    relief('8b745a',[(R*.951*cos(a),R*.951*sin(a)),(R*.951*cos(d),R*.951*sin(d)),
                        (R*.951*cos(d),walk-y-.089),(R*.951*cos(a),walk-y-.089)],0,2.706)
        for start,end,h in [(left,-3.18,1.93),(3.18,6.02,1.93),(10.66,right,1.76)]:
            core=(start+end)/2
            plank('857161',core,(h-1.6)/2,0,end-start-.016,h+1.6,2.821)
        # Battered feet, keyed mid-pier and the abutments buried in the banks.
        for start,end in [(left,-4.025),(4.025,5.431),(11.243,right)]:
            plank('93765c',(start+end)*.5,3.42,0,end-start,5.116,2.741)
        plank('9f7e5d',8.34,5.289,0,6.494,1.421,2.771)
        plank('9a7958',3.626,1.878,0,1.011,.23,2.79)
        for start,end in [(left,-3.18),(3.18,6.02),(10.66,right)]:
            plank('a38c71',(start+end)/2,.135,0,end-start+.24,.504,3.315,.058)
            plank('887560',(start+end)/2,-.626,0,end-start+.411,1.309,3.442,.052)
        if not study:
            dressed_faces()
        # A rear walkway, wide enough for a pack pony.
        plank('9c7d63',(left+right)*.5,5.99,0,right-left,.204,3.186,.042)
        n=20
        for i in range(n):
            x=left+(i+.5)*(right-left)/n
            plank(pick(ashlar),x,walk-.11,-.66,(right-left)/n-.017,.218,1.989,.038)
        if not study:
            ties()


def sun(study):
    with asset('Carved sun',HOLLOW,'Bolt plate for the key at height 5.575, depth 1.717. Face +Z.',STONE,.098):
        # A flared key, with the same missing hour as the orchard dial.
        outline=[(-.546,-.576),(.546,-.576),(.826,.627),(-.826,.627)]
        relief('d9af72',outline,-.098,.348)
        relief('e6bd83',[(x*.93,y*.91) for x,y in outline],.054,.129)
        for j in range(12):
            if j==2:continue
            with at(roll=-j*pi/6):
                relief('a06b39',[(-.059,.208),(.063,.21),(.007,.485)],.138,.108)
        rod('c68a41',(0,0,.107),(0,0,.188),.213,.202,20)
        if not study:carving()


def flume(study):
    with asset('High race',HOLLOW,'Water at y 6.52 between z .39 and 1.187. Leak at x 8.44.',STONE,.12):
        # The rear curb has a service board laid across it at the ladder.
        plank('84715b',3,6.041,.749,24.917,.32,1.291,.047)
        for z,start,end in [(.276,left,right),(1.282,left,4.016),(1.282,12.312,right)]:
            n=round((end-start)/1.512)
            for i in range(n):
                x=start+(i+.5)*(end-start)/n
                plank(pick(ashlar),x,6.341,z,(end-start)/n-.012,.587,.292,.039)
                plank(pick(ring),x,6.609,z,(end-start)/n-.026,.165,.357,.037)
        with finish(WOOD):
            for i,y in enumerate([5.235,5.63,6.027,6.421]):
                for a,d in ([(3.834,7.912),(8.927,12.694)] if i==3 else [(3.834,12.694)]):
                    plank(pick(BOARDS),(a+d)/2,y,1.477,d-a,.38,.247,.037)
            # The break is above the small arch. Leave room for the spill.
            for x in [4.027,6.152,9.79,12.424]:
                plank(pick(iron),x,5.856,1.626,.213,1.863,.099,.018)
            plank('89553a',8.437,6.204,1.704,1.081,.132,.694,.029)
            for j in range(4):
                plank(pick(BOARDS),4.565,6.751,1.622-.514*j,1.391,.158,.494,.032)
        if not study:repair()


def ladder(study):
    with asset('Race ladder',HOLLOW,'Anchor at deck edge. Base 1.912 m in front. Rungs .342 m apart.',WOOD,.092):
        for sign in (-1,1):
            beam('895434',(sign*.594,-.226,2.03),(sign*.483,7.378,-.164),.147)
        for j in range(19):
            y=.289+.342*j
            z=1.927-.2885*y
            r=.6-.01478*y
            beam(pick(BOARDS),(-r,y,z),(r,y,z),.133)
        if not study:lash()


def sprig(study):
    with asset('Spill ivy',HOLLOW,'Attach to the upper lip of damp masonry, trailing towards ground.',LIME,.09):
        if study:
            for x,length in [(-.291,.813),(-.18,1.112),(.177,.421),(.424,.704)]:
                oval(pick(ivy),x,-length*.42,0,.212,.53*length,.127,7)
        else:
            creeping()


def build(study):
    wall(study)
    sun(study)
    flume(study)
    ladder(study)
    sprig(study)


# Finishing -------------------------------------------------------------
def voussoir(r,R,i,n):
    t=(i+.5)*pi/n
    w=.5*pi/n-.0014
    z=rand(1.528,1.622)
    hue=pick(ring)
    broken=i in [2,3,11]
    color=rgb(hue,.915 if i in (0,1,n-1) else 1)
    def end(d,trim):
        s=w-.0115*trim
        outline=[(r+.053*trim,-s+.017),(r+.084+.046*trim,-s),
                 (R-.12,-s+.003),(R-.079*trim,-s+.041*(1+broken)),
                 (R-.052*trim,s-.012),(R-.091-.037*trim,s),
                 (r+.066+.054*trim,s),(r+.047*trim,s-.018)]
        return [(rad*cos(a+t)+rand(-.006,.009),rad*sin(a+t)+rand(-.008,.009),d)
                for rad,a in outline]
    b.lookup.clear()
    rows=[end(-z,1),end(-z+.064,0),end(z-.063,0),end(z,1)]
    for j in range(3):b.join(rgb(color,[1.09,.859,1.026][j]),rows[j],rows[j+1],.083,False)
    b.polygon(color,*rows[0][::-1])
    b.polygon(rgb(color,rand(.946,1.073)),*rows[-1])
    if i in [1,2,4,8,n-2]:
        with at((r+.314)*cos(t),(r+.314)*sin(t),z,roll=t):
            for j in range(4):
                x,y=rand(-.104,.326),rand(-.208,.197)
                s=rand(.018,.056)
                oval(pick(('b0a467','998762','b7a256','c5b367')),x,y,0,s,s*.612,.008,6,.264)


def block(hue,base,top,y,h,z,width):
    # Seven visible planes plus an inset chamfer. The first pair follows
    # a sloped line at the edges of a course beside either arch.
    def face(l,r,a,d,e):
        return [(l+e,a+.054,d),(l+.056+e,a,d),(r-.042-e,a,d),(r-e,a+.054,d),
                (r-e,a+h-.082,d),(r-.084-e,a+h,d),(l+.043+e,a+h,d),(l+e,a+h-.053,d)]
    def ring_at(d,trim):
        low=face(*base,y,d,trim)
        high=face(*top,y,d,trim)
        return [(x+rand(-.011,.011),t+rand(-.017,.017),v+rand(-.006,.006))
                for x,t,v in low[:4]+high[4:]]
    b.lookup.clear()
    rows=[ring_at(z-width,.041),ring_at(z-.054,0),ring_at(z,.051)]
    b.polygon(rgb(hue,.64),*rows[0][::-1])
    b.join(rgb(hue,.871),rows[0],rows[1],.071,False)
    b.join(rgb(hue,.943),rows[1],rows[2],.109,False)
    b.polygon(rgb(hue,rand(.952,1.062)),*rows[2])


def dressed_faces():
    # Up the two sides from the damp plinth, following the extrados.
    heights=[.353,.821,1.42,1.934,2.394,2.875,3.396,3.819,4.274,4.684,5.121,5.59,5.94]
    def edge(y,idx):
        x,h,r,R,_=arches[idx]
        return r if y<=h+.015 else sqrt(max(.045,(R-.073)**2-(y-h)**2))
    def segments(y,i):
        main=edge(y,0)
        if i>=9:return [(left,-main),(main,right)]
        side=edge(y,1)
        return [(left,-main),(main,8.34-side),(8.34+side,right)]
    for side in (-1,1):
        with at(yaw=0 if side==1 else pi):
            for i,(y,t) in enumerate(zip(heights,heights[1:])):
                # Switch over to the full outside radius above the skewback.
                l=segments(y+.018,i)
                h=segments(t-.019,i)
                for (a,e),(c,d) in zip(l,h):
                    if side<0:a,e,c,d=-e,-a,-d,-c
                    n=max(1,round(min(e-a,d-c)/rand(.949,1.47)))
                    lengths=[rand(.71,1.347) for j in range(n)]
                    x=a;u=c
                    for length in lengths:
                        r=x+(e-a)*length/sum(lengths)
                        v=u+(d-c)*length/sum(lengths)
                        z=rand(1.415,1.521)
                        col=pick(damp if i<=1 or i<4 and rand(0,1)<.23 else ashlar)
                        block(col,(x+.009,r-.008),(u+.009,v-.008),y+.009,t-y-.02,z,.319)
                        x,u=r,v
            # A band which actually returns around the end of each buttress.
            for x,width in [(-4.336,1.56),(4.483,1.351),(11.536,1.477)]:
                with at(x*side,0,1.511):
                    plank('8e795c',0,1.755,0,width+.087,.233,.394,.033)
                    plank('c3a273',0,1.917,0,width+.152,.157,.427,.031)
                    plank('ad8a65',0,1.54,0,width,.19,.25,.033)
    # Large bond stones on the inside of the tunnel. Deeply sunken
    # vertical joins at the foot of the arch, softened on the top edge.
    for x,sign in [(-3.18,1),(3.18,-1),(6.02,1),(10.66,-1)]:
        for i in range(3):
            h=(1.926 if x<5 else 1.761)-.351
            count=3 if i==1 else 2
            for j in range(count):
                d=2.963/count
                plank(pick(damp if i==0 else ashlar),x-.082*sign,.355+(i+.5)*h/3,
                      -1.482+(j+.5)*d,.274,h/3-.013,d-.016,.043)


def ties():
    # The iron catches a sunlit edge above each diagonal.
    for side in (-1,1):
        with at(yaw=0 if side==1 else pi),finish(surface='iron'):
            for x,y,dx in [(-5.011,2.696,1.742),(4.798,2.976,-1.152),(12.47,2.36,-1.811)]:
                x*=side
                plank(pick(iron),x,y+.611,1.535,.164,2.649,.163,.019)
                plank(pick(iron),x,y+.116,1.527,.857,.215,.194,.024)
                beam('8f543e',(x,y+1.876,1.548),(x+side*dx,5.844,1.548),.147)
                for s in (-.319,.311):pin(x+s,y+.126,1.633,.054,'452e2c')
                pin(x,y-.561,1.613,.049,'cd8662')
                pin(x,y+1.716,1.631,.065,'653e2c')
                for t in [.336,.761]:
                    pin(x+side*dx*t,(y+1.876)*(1-t)+5.844*t,1.626,.047,'60392b')
    for x,y,z,k in [(-5.071,5.853,1.476,1.187),(-3.331,5.882,1.521,.827),
                     (-4.037,1.911,1.694,.33),(3.796,1.908,1.657,.37),
                     (11.375,1.91,1.623,.446),(13.63,5.984,1.483,1.528)]:
        for j in range(6):
            w=rand(.087,.441)*k
            oval(pick(MOSS),x+rand(-.91,.73)*k,y+rand(-.009,.044),z,w,.071+rand(0,.1)*k,w*.479,6,.107)


def carving():
    with finish(surface='iron'):
        for j in range(12):
            with at(roll=-j*pi/6):
                if j==2:
                    # Only the shallow mortise remains of the broken spoke.
                    relief('a58a61',[(-.012,.258),(-.052,.313),(.038,.396),(.061,.296)],.112,.022)
                    continue
                a=.518-.053*(j%2)
                for side in (-1,1):
                    face=[(.019,.223,.201),(-.006,a,.186),(.063*side,.211,.192)]
                    face[0]=(0,.21,.234)
                    b.lookup.clear()
                    b.join('ebad42' if side>0 else 'fccd64',[(x,y,z-.067) for x,y,z in face],face)
        rod('e4ac45',(0,0,.175),(0,0,.246),.183,.152,18)
        rod('f7c965',(0,0,.235),(0,0,.262),.117,.089,15)
        for j in range(8):
            with at(roll=pi*j/4):pin(0,.142,.248,.019,'ffe19d')
        for s in (-1,1):
            pin(s*.647,.522,.127,.039,BRONZE)
            pin(s*.447,-.477,.127,.041,'c99645')
    for x,y,dx,dy in [(-.749,.475,.213,-.171),(.511,-.423,-.133,.102),(-.158,-.553,.027,.063)]:
        relief('9e784d',[(x,y),(x+dx,y+dy),(x+dx*.32,y+dy*.43),(x+.018,y+.006)],.129,.029)


def repair():
    with finish(WOOD):
        for j in range(4):
            for i in range(7):
                x=rand(4.209,11.816);y=5.235+j*.397+rand(-.127,.134)
                if j==3 and 6.877<x<9.094:continue
                relief(pick(('a26035','dc9d58','864425','864024')),
                       [(x,y),(x+rand(.24,.56),y+.033),(x+.847,y+.013),(x+.238,y-.009)],1.602,.015)
        # Angled ends where the planks splintered, including two short
        # unmended teeth. The trough underneath gives the water its lip.
        relief('d09254',[(7.869,6.263),(8.123,6.351),(7.932,6.372),
                          (7.987,6.506),(7.826,6.549)],1.476,.214)
        relief('cc8b4e',[(8.96,6.279),(8.813,6.297),(8.901,6.356),
                          (8.717,6.537),(8.964,6.617)],1.476,.231)
        for x in (7.968,8.886):
            plank('864622',x,6.278,1.763,.071,.162,.613,.013)
    with finish(surface='iron'):
        for x in [4.027,6.152,9.79,12.424]:
            plank('9f5740',x,5.016,1.53,.237,.129,.333,.011)
            plank('965038',x,6.758,1.481,.233,.084,.421,.013)
            for i,y in enumerate([5.241,5.616,6.011,6.441,6.681]):
                pin(x,y,1.682,.041 if i%2 else .057,'432a2a')
        for x in [13.216,14.866,-8.836,-6.514,-4.233,-2.116,2.185]:
            plank('795e47',x,6.34,1.463,.269,.721,.201,.026)
            plank('b7966d',x,6.674,1.304,.37,.152,.625,.027)
            pin(x,6.337,1.562,.048,'e1ac59')
        for x in (4.013,5.117):
            for j in range(4):pin(x,6.83,1.622-.514*j,.042,'543223')


def lash():
    for s in (-1,1):
        for i in range(19):
            y=.289+i*.342
            z=1.927-.2885*y
            r=.6-.01478*y
            with at(s*r,y,z,pitch=-.281):
                if i in (0,1,7,13,17,18):
                    for step in range(3):
                        h=.027*step-.028
                        cable(pick(('9e6124','d99954','c87b35')),
                              [(-.079*s,h-.063,.086),(.08*s,h-.062,.081),
                               (.088*s,h+.082,-.078),(-.089*s,h+.089,-.081)],.015,5)
                else:pin(0,0,.066,.029,DARK)
        for y in (.072,5.71,7.179):
            with at(s*(.594-.0148*y),y,1.952-.2885*y,pitch=-.281):
                plank('654036',0,0,0,.181,.202,.171,.011)
                pin(0,.033,.081,.028,'9d8972')
        with at(s*.478,7.389,-.169,pitch=-.281):
            plank('d6ab72',0,0,0,.148,.023,.146,.011)


def leaf(tint):
    # Three lobes rising from a single folded vein, pointed down.
    outline=[(0,-.196),(.082,-.113),(.139,-.043),(.074,-.034),(.123,.041),
             (.053,.047),(0,.021),(-.106,.054),(-.072,-.013),(-.13,-.062),(-.067,-.084)]
    pts=[(x,y,.019+.009*sin(3.21*i)) for i,(x,y) in enumerate(outline)]
    b.lookup.clear()
    for i,pt in enumerate(pts):
        b.polygon(rgb(tint,1.078 if i<=5 else .924),pts[i-1],pt,(.001,-.054,.073))
        b.polygon(rgb(tint,.812),pt,pts[i-1],(0,-.054,-.017))


def creeping():
    for u,h,k,a in [(-.412,.79,.81,-.061),(-.189,1.291,.931,.074),(.013,.49,1.02,-.018),
                    (.23,.337,1.146,.053),(.42,.661,.94,.13)]:
        vine=[(u+sin(.92*j+a)*.049+a*j*.36,.055-h*j/6,.066+.053*sin(j+u)) for j in range(7)]
        cable('655d24',vine,.017,5)
        for i,(x,y,z) in enumerate(vine):
            with at(x,y,z,roll=(-1)**i*rand(.29,.904),pitch=rand(-.367,.041),
                    scale=k*rand(.76,1.29)*(1-.341*i/6)):leaf(pick(ivy))
    for j in range(8):
        oval(pick(MOSS),rand(-.487,.453),rand(-.112,.058),-.061,rand(.134,.319),.114,.189,7,.113)
