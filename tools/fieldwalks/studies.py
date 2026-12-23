"""Concept pass. Dimensions are metres in the game's Y-up frame, front +Z.

The sheet studies replace the meshes at their original pivots. A separate seed
per object keeps this pass independent of the character and placement streams.
"""
from contextlib import contextmanager
from math import atan2, cos, sin, pi, tau, hypot
from random import Random

import bpy
import build as b
from build import (V, at, plank, beam, rod, relief, loft, polygon, join,
                   chain, diamond, leafblade, ring, rgb, pick, rand)

OAK = ('96572f','a96836','8e4f29','bb7846','88472c')
SLATE = ('706873','887968','777072','827673','968579','958369')
GOLD, LIGHT, BRONZE = 'f7aa39','ffe288','985026'
IRON, DARK = '504047','4c2b21'
WOOD, LIME, STONE, BARK = range(4)


def painted_material():
    mat = b.material.copy()
    mat.name = "Aldmere · brushwork × paint"
    tree = mat.node_tree
    tex = tree.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(str(b.HERE / 'concepts' / 'brushwork.jpg'))
    tex.image.pack()
    tex.location = (-710, -30)
    color = next(n for n in tree.nodes if n.type == 'VERTEX_COLOR')
    color.location = (-710, 165)
    blend = tree.nodes.new("ShaderNodeMixRGB")
    blend.location = (-348, 132)
    blend.blend_type = 'MULTIPLY'
    blend.inputs[0].default_value = 1
    tree.links.new(color.outputs[0], blend.inputs[1])
    tree.links.new(tex.outputs[0], blend.inputs[2])
    shader = next(n for n in tree.nodes if n.type == 'BSDF_PRINCIPLED')
    tree.links.new(blend.outputs[0], shader.inputs['Base Color'])
    return mat


# Per-face grain direction follows the long edge of a post, tile or split root.
# Each projection stays inside its painted swatch even at the lower mip levels.
def unwrap(obj, swatches):
    mesh = obj.data
    uv = mesh.uv_layers.new(name="Brushwork")
    rng = Random(obj.name)
    for face, kind in zip(mesh.polygons, swatches, strict=True):
        points = [mesh.vertices[v].co for v in face.vertices]
        axis = max((p - points[i-1] for i,p in enumerate(points)),key=lambda a:a.length_squared).normalized()
        side = axis.cross(face.normal).normalized()
        for lane, direction in enumerate((axis, side)):
            values = [p.dot(direction) for p in points]
            start = min(values)
            span = max(values)-start
            size = ((2.65,.91),(2.,2.),(1.45,1.45),(3.75,1.57))[kind][lane]
            scale = min(.451/max(.001, span), .46/size)
            origin = (.5*(kind%2) if lane==0 else .5*(1-kind//2)) + rng.uniform(.023,.476-span*scale)
            for loop, value in zip(face.loop_indices, values):
                uv.data[loop].uv[lane] = origin + (value-start)*scale


@contextmanager
def study(name, ao, default=WOOD):
    original = bpy.data.objects[name]
    choices = []
    @contextmanager
    def surface(kind):
        start = len(b.faces)
        yield
        choices.append((start, len(b.faces), kind))

    with b.variation(name+" study"), b.model("Draft "+name, ao=ao):
        yield surface
    draft = bpy.data.objects["Draft "+name]
    old = original.data
    original.data = draft.data
    bpy.data.objects.remove(draft,do_unlink=True)
    if not old.users:
        bpy.data.meshes.remove(old)
    original.data.name = name
    original.data.materials[0] = brush
    kinds = [default]*len(original.data.polygons)
    for start, end, kind in choices:
        kinds[start:end] = [kind]*(end-start)
    unwrap(original, kinds)


def pin(x,y,z,r=.03,bright=True):
    rod(DARK,(x,y,z-.014),(x,y,z+.004),r*1.27,n=7)
    rod(GOLD if bright else '918375',(x,y,z),(x,y,z+r*.61),r,r*.71,7)


def arc(c,x,y,z,r,w,d,a,beta,n=12):
    def row(t):
        return [(x+cos(t)*(r+u),y+sin(t)*(r+u),z+v)
                for u,v in [(-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)]]
    b.lookup.clear()
    rows=[row(a+(beta-a)*i/n) for i in range(n+1)]
    for left,right in zip(rows,rows[1:]):
        join(c,left,right,.027,False)
    polygon(c,*reversed(rows[0]))
    polygon(c,*rows[-1])


def feather(x,y,z,s,length,rise,width):
    # A ridged, swept feather with a polished edge.
    low=[(x,y,z),(x+s*length*.53,y+rise*.23,z),(x+s*length*.93,y+rise*.61,z),
         (x+s*length,y+rise,z)]
    high=[(x,y+width,z),(x+s*length*.47,y+rise*.25+width,z),
          (x+s*length*.82,y+rise*.61+width*.61,z),low[-1]]
    ridge=[(a,(u+v)/2,z+.025) for (a,u,_),(_,v,_) in zip(low,high)]
    ridge[-1]=low[-1]
    for j in range(3):
        for row,c in [(low, GOLD),(high,LIGHT)]:
            p=[row[j],row[j+1],ridge[j+1],ridge[j]]
            if j==2: p.pop(2)
            polygon(c,*p)
    relief(BRONZE,[(a,h) for a,h,_ in low+high[-2::-1]],z-.022,.04)


def crest(x,y,z,size):
    with at(x,y,z,scale=size):
        for s in [-1,1]:
            for i in range(3):
                feather(s*(.19+.062*i),-.22+.158*i,0,s,.292+i*.142,.214+.109*i,.126)
        relief(GOLD,[(0,-.653),(.046,-.104),(.152,.065),(0,.32),(-.152,.065),(-.046,-.104)],0,.044)
        diamond(LIGHT,0,.079,.031,.087)


def wheel():
    with study("Wheel",.31):
        rod('764025',(0,0,-2.682),(0,0,.58),.24,n=12)
        for i in range(24):
            with at(roll=tau*i/24):
                plank(pick(OAK),0,1.896,0,.117,.354,1.026,.018)
                plank('d99350',0,2.073,0,.119,.034,1.028,.009)
        for s in (-1,1):
            with at(yaw=pi if s<0 else 0):
                for i in range(8):
                    with at(z=.486,roll=i*pi/4):
                        arc(pick(OAK),0,0,0,1.861,.333,.223,pi*.5,pi*.75-.002,6)
                        arc('d69752',0,0,.107,1.996,.043,.031,pi*.5,pi*.75-.002,6)
                        arc('774129',0,0,.103,1.718,.042,.037,pi*.5,pi*.75-.002,6)
                        relief(pick(OAK),[(-.186,.18),(.186,.18),(.12,1.12),(.201,1.731),
                                         (-.201,1.731),(-.12,1.12)],0,.174)
                        beam('d18c49',(-.156,.42,.09),(-.102,1.44,.09),.023)
                        plank(IRON,0,1.86,0,.217,.396,.281,.026)
                        for y in [1.759,1.967]:pin(0,y,.145,.041,False)
                        pin(0,.551,.097,.034,False)
                for r,z,d,c in [(.469,.31,.581,'8e4a29'),(.419,.58,.647,'583e2c'),
                        (.376,.646,.719,'c88037'),(.291,.719,.765,'f6b557'),
                        (.212,.765,.813,BRONZE),(.146,.812,.874,GOLD)]:
                    rod(c,(0,0,z),(0,0,d),r,r*.964,18)
                for j in range(8):
                    with at(roll=tau*j/8):pin(0,.33,.717,.022)


def shingles(length, width, count, cols):
    # Local +X runs down a slope. The bottom lip of each course stands proud.
    step=length/count
    plank('5f3222',length*.5,-.106,0,length,.18,width)
    for i in range(count):
        n=cols+i%2
        w=width/n
        for j in range(n):
            hue=pick(['c5512a','df6533','d8612b','e87b41','bd502b','d1683d'])
            with at((i+.53)*step,.081,(j-(n-1)*.5)*w,roll=.132+rand(-.018,.016)):
                p,q=step*.64,w*.495
                outline=[(-p,-q),(-p,q),(.76*p,q),(.94*p,.81*q),
                         (p,.36*q),(p,-.59*q),(.85*p,-q)]
                b.lookup.clear()
                lo=[(x,-.068,z) for x,z in outline]
                mid=[(x,.011,z) for x,z in outline]
                hi=[(x*.968,.029,z*.96) for x,z in outline]
                join(rgb(hue,.54),lo,mid,.031,False)
                join(rgb(hue,1.19),mid,hi,.047,False)
                polygon(hue,*hi)
                polygon('8b3923',*reversed(lo))
                if rand(0,1)<.34:
                    polygon('ffa65c',(.92*p,.031,-q*.4),(.77*p,.031,-q*.339),(.96*p,.031,-q*.269))


def roof(width,depth,y,rise,rows,cols):
    L=hypot(width*.5,rise)
    for s in (-1,1):
        with at(y=y+rise,yaw=pi if s<0 else 0,roll=-atan2(rise,width*.5)):
            shingles(L,depth,rows,cols)
            for z in (-depth/2,depth/2):
                plank('8a4826',L*.5,-.149,z,L*1.037,.246,.197,.025)
                plank('cd8149',L*.5,-.062,z,L*1.04,.061,.215,.014)
    for i in range(cols):
        rod('d46230',(0,y+rise+.09,(i/cols-.5)*depth),
            (0,y+rise+.09,((i+1)/cols-.5)*depth+.022),.163,.131,8)


def window(x,y,z,scale=1,box=True):
    with at(x,y,z,scale=scale):
        plank(DARK,0,0,0,1.085,1.381,.152,.013)
        plank('33475b',0,0,.091,.934,1.206,.073)
        for s in (-1,1):
            for i in range(-2,3):
                # Clip the lead cames at the jamb and sill.
                a=max(-.44,(-.573-i*.639)/1.47)
                t=min(.44,(.573-i*.639)/1.47)
                if a<t:
                    beam('cf9c64',(a,s*(a*1.47+i*.639),.139),(t,s*(t*1.47+i*.639),.139),.027)
            plank('ad6634',s*.523,0,.123,.114,1.307,.188,.014)
            plank('ad6634',0,s*.667,.124,1.33,.147,.297,.017)
            if box:
                for j in range(3):
                    plank(pick(OAK),s*(.65+j*.135),0,.072,.135,1.219,.125,.01)
                for h in [-.423,.428]:
                    plank('473532',s*.789,h,.157,.41,.068,.071,.009)
                    pin(s*.921,h,.198,.021,False)
                ring('42322b',s*.838,-.174,.159,.059,.014,9)
        plank('99532b',0,0,.169,.069,1.169,.086,.009)
        if box:
            plank('804328',0,-.751,.332,1.225,.293,.471,.018)
            plank('cb8546',0,-.629,.34,1.283,.072,.499,.014)
            for s in [-1,1]:
                plank(IRON,s*.496,-.738,.588,.048,.295,.042)
                pin(s*.496,-.728,.617,.022)
                b.vine(s*.291,-.601,.591,.619,.753)
            for j in range(25):
                with at(rand(-.611,.611),rand(-.647,-.307),rand(.413,.618),roll=rand(-1,1)):
                    leafblade('8c9c24',(0,-.134,0),(.143,.087,.014),.113,bend=(0,.03,.096))
                    if j%3:
                        for k in range(5):
                            with at(roll=k*tau/5):
                                polygon('fff5cf',(0,0,.076),(-.034,.061,.107),(0,.093,.092),(.038,.061,.089))
                        rod(GOLD,(0,0,.079),(0,0,.118),.028,n=5)


def wheat():
    for i in [-1,0,1]:
        with at(roll=i*.441,scale=1 if i==0 else .877):
            rod('ae6424',(0,-.196,0),(0,.816,0),.044,.021,6)
            for s in (-1,1):
                for j in range(3):
                    with at(s*.074,.381+j*.17,.037,roll=-s*.55):
                        loft(GOLD,[(0,-.134,0,.017,.024),(0,0,0,.074,.061),
                                   (0,.149,0,.006,.008)],6,shade=.182)
            diamond('ffd678',0,.921,.026,.13)
    for s in [-1,1]:
        feather(.032*s,-.067,.043,s,.474,.086,.14)
    plank(GOLD,0,-.029,.066,.461,.107,.116,.032)


def mill():
    with study("Miller",.402) as surface:
        with surface(LIME):
            plank('ffe2aa',0,1.955,0,7.828,3.669,4.466)
            with at(y=3.761,yaw=pi/2):
                relief('ffe4b3',[(-2.234,0),(2.234,0),(0,2.214)],0,7.834)
        with surface(STONE):
            plank('786958',0,-.471,0,7.96,2.108,4.521)
            for k in range(4):
                length=7.772 if k%2==0 else 4.461
                n=9 if k%2==0 else 5
                with at(yaw=k*pi/2):
                    for i in range(4):
                        for j in range(n):
                            x=((j+.5)/n-.5)*length
                            plank(pick(SLATE),x,-1.053+i*.472,(2.27 if k%2==0 else 3.981),
                                  length/n-.014,.463,rand(.285,.411),.066)
            for j in range(7):
                with at(2.412,4.372+j*.334,-.713,yaw=pi*.5*(j%2)):
                    for s in [-1,1]:
                        plank(pick(SLATE),s*.237,0,0,.467,.326,.909,.038)
            for s in [-1,1]:
                plank('af9680',2.412+.284*s,6.693,-.713,.566,.294,1.093,.044)
        for k in range(4):
            length=7.812 if k%2==0 else 4.46
            with at(yaw=k*pi/2):
                with at(z=2.241 if k%2==0 else 3.915):
                    for x in [-length/2,0,length/2]:
                        plank(pick(OAK),x,2.173,0,.243,3.201,.247,.022)
                        plank('8b512b',x,.889,.049,.364,.594,.36,.025)
                        plank('a46131',x,3.668,.14,.344,.381,.442,.032)
                        pin(x,3.666,.37,.036)
                    for h in [.649,3.657]:
                        plank('864422',0,h,0,length+.342,.24,.307,.021)
                    if k%2:
                        for s in [-1,1]:
                            beam('6f3a24',(s*2.206,3.64,.077),(0,5.808,.077),.201)
                        with at(0,4.092,.131):wheat()
                        plank('ffdca9',0,2.219,.133,1.027,2.562,.045)
                        window(0,2.176,.224)
                    else:
                        window(-1.479,2.21,.087,1.097)
                        if k==2:window(1.962,2.191,.061)
                        for i in range(13):
                            plank(pick(OAK),(i-6)*.642,3.517,.252,.161,.206,.63,.016)
                    for s in [-1,1]:
                        beam('8c502d',(s*(length/2),2.921,.058),(s*(length/2-.582),3.619,.058),.146)
                        b.vine(s*(length/2-.236),3.524,.182,rand(1.18,2.726),1.221)
        with at(yaw=pi/2):
            roof(5.58,8.769,3.664,2.477,8,14)
        # Dormer over the flower box, and the shallower pentice over the mill race.
        with at(-1.414,0,1.501):
            plank('a06637',0,4.672,0,1.516,1.305,1.716)
            relief('e3b777',[(-.761,5.139),(.761,5.139),(0,5.971)],0,1.764)
            window(0,4.821,.928,.713,False)
            roof(2.063,2.244,5.228,.963,3,5)
            plank('a96736',0,6.104,1.111,.182,.455,.196,.03)
        # Timbered cheeks and split corbels on both ends of the wheelhouse.
        for side in (-1,1):
            with at(side*3.897,0,0,yaw=side*pi/2):
                for i in (-1,1):
                    for j in range(4):
                        atx=i*(.424+.38*j)
                        plank(pick(OAK),atx,4.519-j*.191,.159,.119,1.496-j*.382,.189,.014)
                    beam('975838',(1.674*i,3.621,.227),(1.96*i,4.157,.62),.146)
                plank('c48442',0,3.794,.208,4.542,.099,.206,.014)
        for x in [-.162,4.015]:
            plank('985736',x,1.967,2.632,.249,3.925,.298,.024)
            with surface(STONE):
                for i in range(4):
                    plank(pick(SLATE),x,-1.23+i*.384,2.65,.646,.396,.689,.048)
            plank('895333',x,.418,2.632,.368,.914,.436,.027)
            beam('8e502e',(x,2.848,2.686),(x,3.559,3.546),.177)
            plank('a06336',x,3.593,3.045,.256,.291,1.68,.027)
        arc('a5693a',1.927,1.23,2.617,2.085,.202,.258,.021,pi-.021,22)
        arc('ce9057',1.927,1.23,2.751,2.17,.063,.021,.022,pi-.022,22)
        with at(1.92,4.193,1.952,yaw=-pi/2,roll=-.238):
            roof_len=2.257
            shingles(roof_len,4.851,5,9)
            plank('885032',roof_len-.046,-.158,0,.212,.263,4.89,.018)
        # Trough, with a lip above the rear side of the wheel.
        for z in [3.121,3.904]:
            plank('965129',3.878,3.245,z,2.637,.307,.124,.016)
            for x in [2.78,4.47,5.084]:
                plank(IRON,x,3.242,z,.125,.373,.168,.017)
                pin(x,3.267,z+.091,.039,False)
        plank('52342a',3.889,3.132,3.504,2.74,.092,.818)
        plank('688e97',3.884,3.222,3.504,2.696,.039,.672)
        for x in [4.085,4.982]:
            plank('78462c',x,1.177,3.504,.269,3.826,.281,.021)
            with surface(STONE):
                for j in range(4):
                    plank(pick(SLATE),x,-1.44+j*.352,3.504,.565,.368,.597,.033)
            plank('a36237',x,3,3.504,.177,.155,1.197,.02)
        b.vine(-.114,3.45,2.812,1.071,.82)
    wheel()
    with study("Wingpost",.134) as surface:
        plank('a16a38',0,.461,0,.195,1.105,.195,.017)
        for y in [.234,.801]:plank('77432a',0,y,0,.251,.129,.251,.023)
        with surface(STONE):
            plank('71645a',0,.063,0,.37,.362,.35,.059)
        plank('c53922',0,1.108,0,.529,.517,.499,.024)
        for h in [.847,1.344]:
            plank('8f2b17',0,h,0,.599,.066,.549,.009)
        loft('ee4b23',[(0,1.371,0,.472,.441),(0,1.557,0,.045,.039)],4,phase=pi/4)
        plank('8f251a',0,1.103,.258,.451,.443,.026,.008)
        plank('de4922',0,1.103,.272,.41,.408,.017,.007)
        plank('321b1c',0,1.194,.286,.336,.067,.029,.006)
        for s in [-1,1]:
            for y in [.872,.964,1.292]:pin(.174*s,y,.287,.017)
            for i in range(3):
                with at(.238*s,1.021+.102*i,.01,scale=.51):
                    feather(0,0,0,s,.574+.129*i,.251+.095*i,.191)


def lathe(x,y,z,sections,n=12):
    for (h,r,_),(u,t,c) in zip(sections,sections[1:]):
        rod(c,(x,y+h,z),(x,y+u,z),r,t,n)


def balance():
    for y,w,h,c in [(.031,.467,.062,'5a3223'),(.073,.443,.031,'f4b745'),(.135,.402,.101,'894928'),
                    (.19,.381,.033,GOLD),(.216,.331,.029,'874022')]:
        plank(c,0,y,0,w,h,w*.766,.013)
    lathe(0,.224,0,[(0,.143,None),(.067,.093,GOLD),(.086,.098,LIGHT),(.135,.057,BRONZE),
          (.222,.04,GOLD),(.242,.062,LIGHT),(.269,.042,GOLD),(.51,.026,GOLD),
          (.534,.059,BRONZE),(.579,.046,LIGHT),(.703,.036,GOLD),(.727,.049,BRONZE),
          (.802,.004,LIGHT)])
    diamond(BRONZE,0,.837,0,.108)
    diamond(LIGHT,0,.837,.026,.076)
    diamond('ae5519',0,.837,.045,.042)
    for s in (-1,1):
        relief(GOLD,[(0,.814),(.128*s,.819),(.348*s,.812),(.348*s,.859),
                     (.23*s,.856),(.181*s,.881),(0,.865)],0,.044)
        ring(GOLD,.351*s,.833,0,.048,.01)
        pin(.178*s,.851,.028,.012)
        x=.351*s
        for j in range(3):
            a=j*tau/3-.391
            top=V((x,.804,0))
            foot=V((x+.164*cos(a),.431,.164*sin(a)))
            rod('b56b1f',top,foot,.006,n=5)
            for k in range(12):
                p=top.lerp(foot,k/12)
                rod(LIGHT,p,p.lerp(foot, .38/(12-k)),.009,n=5)
        lathe(x,.34,0,[(0,.051,None),(.028,.122,BRONZE),(.079,.179,GOLD),
                      (.094,.186,LIGHT),(.097,.154,'975023')],14)


def gems():
    plank('5e2e21',0,.047,0,.836,.096,.399,.017)
    with at(y=.167,pitch=.652):
        plank('703428',0,0,0,.836,.114,.413,.023)
        plank('522035',0,.062,0,.804,.048,.356)
        for s in [-1,1]:
            plank('ae6732',s*.399,.078,0,.038,.108,.41,.009)
            plank(GOLD,s*.363,.093,.198,.087,.119,.039,.006)
            pin(s*.361,.097,.223,.022)
        plank('da9043',0,.106,.206,.814,.05,.031,.008)
        for x,c in [(-.236,'ff1445'),(0,'1654ff'),(.236,'03d882')]:
            with at(x,.136,-.008,yaw=-x*.427):
                loft('d99734',[(0,-.076,0,.125,.179),(0,-.028,0,.118,.165)],8,shade=.15)
                rings=[]
                for h,r in [(-.048,.74),(.019,1),(.086,.722),(.121,.42)]:
                    rings.append([(.09*r*cos(j*pi/4),h,.159*r*sin(j*pi/4)) for j in range(8)])
                b.lookup.clear()
                polygon(DARK,*reversed(rings[0]))
                for i,(l,u) in enumerate(zip(rings,rings[1:])):
                    for j in range(8):
                        polygon(rgb(c,rand(.82,1.44)),l[j-1],l[j],u[j])
                        color=tuple(min(1,v+.62) for v in rgb(c)) if (j+i)%4==0 else rgb(c,.94)
                        polygon(color,l[j-1],u[j],u[j-1])
                polygon(tuple(min(1,v+.28) for v in rgb(c)),*rings[-1])
                polygon('fffcf4',(-.031,.126,-.035),(-.007,.126,-.044),(-.023,.126,.024))
    with at(0,.102,.219,scale=.13):crest(0,0,0,1)


def lantern():
    with study("Lantern",.055):
        for s in (-1,1):
            plank('53332c',0,s*.269,0,.48,.068,.48,.013)
            plank('cb8534',0,s*.302,0,.474,.018,.474,.006)
            plank('d49838',0,s*.232,0,.442,.019,.442,.005)
            for k in (-1,1):
                plank('58372b',s*.187,0,k*.187,.043,.514,.043,.008)
        for j in range(4):
            with at(yaw=j*pi/2):
                plank('885225',0,.052,.194,.398,.023,.022)
                plank('96591f',0,0,.194,.022,.49,.022)
                for s in (-1,1):
                    for y in [-.27,.268]:pin(s*.194,y,.241,.015)
        lathe(0,0,0,[(.309,.336,None),(.423,.117,'79503b'),(.439,.134,GOLD),(.482,.049,'734426')],4)
        ring(GOLD,0,.524,0,.073,.017,12)
        with at(y=.612,yaw=pi/2):
            ring(BRONZE,0,0,0,.057,.014,10)


def canopy():
    from embellish import drape
    drape()
    for s in [-1,1]:
        # Side rails with bronze finials and carved ends.
        with at(s*1.928,0,0):
            plank('784025',0,3.39,.086,.222,.218,3.167,.043)
            for y,z in [(3.424,1.49),(3.424,-1.23),(4.044,-.1)]:
                plank('a15b30',0,y,z,.281,.271,.354,.047)
                pin(0,y,z+.181,.047)
            beam('704124',(0,4.049,-.119),(0,3.396,1.433),.164)
            beam('704124',(0,4.049,-.119),(0,3.396,-1.227),.164)
    lathe(0,3.79,-.116,[(0,.069,None),(.052,.109,BRONZE),(.164,.006,LIGHT)],4)


def booth():
    with study("Goldsmith",.297) as surface:
        with surface(LIME):
            canopy()
            for i in range(28):
                def curtain(j,y):
                    u=j/28
                    return ((u-.5)*3.844,y,-1.047+.05*cos(j*1.412)+.11*sin(pi*u)*sin(y*2.992))
                for y,h in [(.101,1.192),(1.192,2.33),(2.33,3.382)]:
                    polygon(rgb('682436',.846+.139*cos(i*1.412)),curtain(i,y),curtain(i+1,y),
                            curtain(i+1,h),curtain(i,h))
        for s in (-1,1):
            x=1.802*s
            plank('75412a',x,1.799,-.973,.21,3.61,.252,.024)
            for z in [-.966,1.04]:
                beam('834225',(x,2.462,z),(x*.629,3.173,z),.152)
                plank('95512e',x,3.109,z,.257,.244,.269,.023)
            beam('824627',(x,1.73,-.961),(x,3.408,1.449),.176)
            with at(x,0,1.462,pitch=-.181):
                # Splayed posts, ribbon binding and a rising palmette at the foot.
                loft('a35730',[(0,0,0,.278,.27),(0,.46,0,.222,.24),(0,2.215,0,.126,.159),
                      (0,3.487,0,.194,.196)],4,phase=pi/4)
                plank('693421',0,.131,0,.471,.231,.494,.032)
                for h,w in [(.161,.477),(1.047,.344),(2.196,.276),(3.178,.319)]:
                    plank('ac6824',0,h,0,w,.136,w+.036,.013)
                    for k in [-1,1]:pin(k*w*.344,h,w*.5+.021,.024)
                for i in range(3):
                    with at(y=2.15+i*.073,roll=.184 if i%2 else -.15):
                        plank('f8c779',0,0,0,.281,.097,.333,.019)
                for j in [-1,0,1]:
                    with at(y=.282,z=.182,roll=-j*.569):
                        relief(GOLD,[(0,0),(.057,.158),(0,.383-.117*abs(j)),(-.057,.158)],0,.026)
            beam('98522f',(x,2.09,1.088),(x,3.421,1.584),.196)
            for y in [.18,1.056]:
                plank('62301e',x,y,-.929,.281,.126,.268,.019)
        for j in range(14):
            plank(pick(OAK),(j-6.5)*.229,.537,.744,.224,.98,.131)
        for s in [-1,1]:
            plank('9a532d',s*1.469,.525,.866,.203,1.051,.19,.021)
            beam('a66339',(s*.59,.147,.862),(s*1.414,.911,.862),.113)
        for y in [.159,.908]:
            plank('915730',0,y,.843,3.206,.125,.186,.018)
            for k in [-1,1]:
                plank('bb7531',k*1.423,y,.964,.203,.157,.032,.006)
                pin(k*1.423,y,.983)
        for j in range(3):
            plank(pick(OAK),0,1.045,.464+.255*j,3.529,.154,.257,.017)
        with surface(LIME):
            # Two embroidered outer tabs flank the long central point.
            for x,w,drop,base in [(0,1.153,.791,'902239'),(-.733,.313,.541,'e49a30'),(.733,.313,.541,'e49a30')]:
                def point(t,u):
                    a=t-.5
                    depth=drop-.207*abs(t*2-1)
                    if abs(a)>.199 and not x:depth-=.112
                    return (x+a*w,1.137-depth*u,1.13+u*(.107+.041*cos(3.21*pi*t)))
                for j in range(16):
                    t,k=j/16,(j+1)/16
                    a,h=point(t,0),point(k,0)
                    polygon(base,(a[0],1.132,.448),(h[0],1.132,.448),h,a)
                    for low,high in [(0,.931),(.931,1)]:
                        c=GOLD if low or j in [0,15] else rgb(base,.94+.15*sin(t*9.41))
                        polygon(c,point(t,low),point(k,low),point(k,high),point(t,high))
        from embellish import goldwork
        goldwork()
        crest(0,.821,1.238,.442)
        with at(.966,1.125,.78,scale=.938):balance()
        with surface(LIME), at(.087,1.142,.814):gems()
        with at(-1.132,1.143,.561,yaw=.188,scale=.948):
            for y,w,c in [(.182,.36,'6a3829'),(.213,.043,'462728'),(.358,.053,BRONZE)]:
                plank(c,0,y,0,.847,w,.461,.021)
            rod('713425',(-.422,.383,0),(.422,.383,0),.234,n=14)
            for x in [-.396,-.224,.224,.396]:
                rod('ce8035',(x-.026,.383,0),(x+.026,.383,0),.251,n=14)
                plank('aa6529',x,.185,.239,.053,.379,.049)
                pin(x,.103,.267,.016)
            diamond(GOLD,0,.348,.277,.107)
            diamond('552523',0,.348,.301,.052)
        for i in range(3):
            with surface(LIME), at(-.823+.043*i,1.203+.128*i,1.002-.035*i,yaw=-.36+i*.057):
                rod('f1c497',(-.37,0,0),(.294,0,0),.068,n=10)
                rod('ae6b37',(.293,0,0),(.299,0,0),.046,n=10)
                rod('fee2b2',(.298,0,0),(.303,0,0),.033,n=10)
                rod('76422b',(.303,0,0),(.305,0,0),.019,n=10)
                rod('a52c21',(-.054,0,0),(.04,0,0),.075,n=10)
                rod('e84129',(0,0,.066),(0,0,.099),.046,n=9)
    lantern()


# Deepwood. Sweep the grain and the moss along the same spline, so that both
# follow the load-bearing roots through their bends and down to the bank.
MOSS = ('8d9c2a','9dab2a','b7ba2f','c8c536','7c8e21')
BARKS = ('70412d','875237','8d5337','664337','714434','75472e','a5633a')


def path(knots, steps=3):
    ks = list(map(V, knots))
    for j in range(len(ks)-1):
        a,b = ks[j:j+2]
        m=(b-ks[max(j-1,0)])*.5
        n=(ks[min(j+2,len(ks)-1)]-a)*.5
        for i in range(steps):
            t=i/steps
            yield a.lerp(b,t*t*(3-2*t))+t*(1-t)*((1-t)*m-t*n)
    yield ks[-1]


def tendril(c,knots,n=7,steps=3):
    pts=list(path(knots,steps))
    chain(c,[p.xyz for p in pts],[p.w for p in pts],n)


def trunk(knots,sides=19,steps=4):
    pts=list(path(knots,steps))
    depths = [rand(.86,1.083) for i in range(sides)]
    shades = [rgb(pick(BARKS),.71 if r<.91 else 1.07) for r in depths]
    rows = []
    z = V((0,0,1))
    for j,p in enumerate(pts):
        tangent=(pts[min(j+1,len(pts)-1)].xyz-pts[max(0,j-1)].xyz).normalized()
        up=z.cross(tangent).normalized()
        z=tangent.cross(up).normalized()
        run=j/(len(pts)-1)
        row=[]
        for i,r in enumerate(depths):
            a=i*tau/sides+.24*sin(run*6.92)-run*.53+.082*sin(i+j*.51)
            direction=(cos(a)*z+sin(a)*up).normalized()
            row.append(p.xyz+direction*(p.w*(r+.069*sin(i*7.9+run*14))))
        rows.append(row)
    b.lookup.clear()
    polygon('532d23',*reversed(rows[0]))
    polygon('532d23',*rows[-1])
    for j,(aa,cc) in enumerate(zip(rows,rows[1:])):
        for i,col in enumerate(shades):
            a,d=aa[i-1],aa[i]
            e,f=cc[i-1],cc[i]
            c=rgb(col,rand(.89,1.08))
            polygon(c,a,d,f)
            polygon(rgb(c,rand(.872,1.153)),a,f,e)
    # Splitting, tapering bark ridges in the broad dark channels.
    for i in range(0,sides,2):
        start=int(rand(0,len(rows)*.26))
        end=int(rand(len(rows)*.7,len(rows)))
        b.lookup.clear()
        for j in range(start,end+1):
            p=pts[j]
            a,d=rows[j][i-1],rows[j][i]
            h=.084+.858*max(0,sin(pi*(j-start)/(end-start)))**.61
            m=a.lerp(d,.44+.189*sin(i+j*.337))
            edge=m+(m-p.xyz)*(.082*h)
            left,right=m.lerp(a,h*.832),m.lerp(d,h*.749)
            if j>start:
                polygon(rgb(shades[i],1.29),l,left,edge,crown)
                polygon(rgb(shades[i],.781),crown,edge,right,r)
            l,crown,r=left,edge,right


def moss(knots,tails=False,steps=5):
    pts=list(path(knots,steps))
    b.lookup.clear()
    for i,p in enumerate(pts):
        tangent=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).xyz.normalized()
        up=V((0,0,1)).cross(tangent).normalized()
        radius=p.w*rand(.881,1.115)
        row=[p.xyz+up*(y*radius)+V((0,0,z*radius)) for y,z in
             [(-.55,-.77),(.07,-.76),(.361,-.21),(.28,.501),(-.029,.926),(-rand(.353,.863),.776),(-.36,.32)]]
        if i:
            for j in range(1,len(row)):
                col=rgb(pick(MOSS),[0,.62,.92,1.08,1.01,.881,.595][j])
                polygon(col,prev[j-1],prev[j],row[j])
                polygon(rgb(col,.91),prev[j-1],row[j],row[j-1])
        prev=row
        for j in range(5 if tails else 2):
            start=row[j%3+2]
            tip=start+(up*rand(-.58,.214)+V((rand(-.194,.266),0,rand(.26,.65))))*radius
            leafblade(pick(MOSS),start,tip,radius*.21,tangent,up*(.078*radius))
        if tails and i%7==3:
            x,y,z=row[-3]
            size=rand(.73,1.61)*radius
            chain('838d1f',[(x,y,z),(x+.072,y-size,z-.057),(x-.029,y-size*2.7,z-.09)],
                  [size*.231,size*.125,.009],5)


def shelf(size=1):
    # Gills fan out from the attachment point. Alternating growth rings
    # roll over the projecting lip and into the ochre underside.
    n=21
    contour=[rand(.928,1.046) for i in range(n)]
    def band(r,h):
        return [(size*r*cos(i*tau/n)*v,size*(1.306*h+.034*sin(i*1.14)*r+.043*r*cos(i*tau/n)),
                 size*(.071+.098*r+.881*r*sin(i*tau/n))*v) for i,v in enumerate(contour)]
    b.lookup.clear()
    prev=band(.151,-.178)
    polygon('90462b',*prev)
    for r,h,col in [(.51,-.059,None),(.949,-.013,None),(1,.015,'743320'),(.979,.045,'df7935'),
                    (.932,.063,'ffae57'),(.872,.11,'d96b32'),(.729,.158,'ca582c'),
                    (.671,.166,'f88a3c'),(.53,.21,'ad4b2b'),(.144,.262,'984126')]:
        row=band(r,h)
        for i in range(n):
            if col:
                polygon(rgb(col,rand(.864,1.138)),prev[i-1],prev[i],row[i],row[i-1])
            else:
                mid=(V(prev[i-1])+V(prev[i]))*.5-V((0,.03*size,0))
                end=(V(row[i-1])+V(row[i]))*.5-V((0,.03*size,0))
                polygon('f3b26e',prev[i-1],mid,end,row[i-1])
                polygon('a05730',mid,prev[i],row[i],end)
        prev=row
    polygon('b75830',*reversed(prev))


def understorey():
    with study("Shelves",.14,LIME):
        for x,y,z,s in [(-.315,.517,-.14,.383),(.047,.751,-.169,.264),(.288,.321,-.084,.364),(-.121,.017,-.029,.523)]:
            with at(x,y,z,yaw=rand(-.273,.512),roll=rand(-.12,.12)):
                shelf(s)
    with study("RoyalFern",.081,LIME):
        for j in range(9):
            with at(yaw=2.4*j,scale=rand(.736,1.082)):
                a=1.812+j*.146
                def rachis(t):return V((t,.024+t*(a-t*(a-.084-j*.082)),.119*sin(4*t)))
                chain('bbbe44',[rachis(i/10) for i in range(11)],[.017-.016*i/10 for i in range(11)],5)
                for i in range(12):
                    t=.139+i*.068
                    base=rachis(t)
                    w=.014+.209*sin(pi*t)**.75
                    for k in (-1,1):
                        tip=rachis(t+.048+w*.42)+V((0,-.249*w,k*w))
                        c=rgb(pick(('a5bb35','79922d','bfca3b','87a82c')),.793+t*.46)
                        leafblade(c,base,tip,.059*(w/.22)**.73,(rachis(t+.01)-base).normalized(),(0,.039,0))
                leafblade('ced247',rachis(.944),rachis(1.088),.037,(0,0,1))
        for j in range(2):
            with at(yaw=pi*j+.263,scale=1-j*.193):
                pts=[(0,0,.019),(.087,.441,.112),(.204,.901,.132)]
                for i in range(23):
                    a=pi-8.3*i/22
                    r=.207-.159*i/22
                    pts.append((.423+r*cos(a),1.158+r*sin(a),.107))
                chain('bdc93a',pts,[.036]*len(pts),7)
                for i,pt in enumerate(pts[2:-4]):
                    a=pi-8.3*(i-1)/22
                    for s in (-1,1):
                        leafblade(pick(MOSS),pt,V(pt)+V((.061*cos(a),.061*sin(a),.068*s)),.039,
                                  (-sin(a),cos(a),0),(.01,.021,0))


    with study("BankStone",.16,STONE) as surface:
        for x,y,z,w,h,ang in [(0,0,0,.819,.738,.13),(-.593,-.157,.247,.474,.549,-.398),
                (.623,-.119,-.314,.528,.49,.5),(.392,-.066,.544,.38,.35,1.05),(-.41,-.162,.699,.262,.315,1.03)]:
            with at(x,y,z,yaw=ang,roll=.187):
                n=8
                b.lookup.clear()
                angles=[j*tau/n+rand(-.14,.14) for j in range(n)]
                outline=[(w*cos(a)*rand(.89,1.162),w*sin(a)*rand(.73,.866)) for a in angles]
                for i,(r,t,k) in enumerate([(.689,-.957,-.249),(1,.055,-.192),(.728,.707,.042),(.505,.927,.117)]):
                    row=[(a*r+w*k,h*(t+rand(-.08,.078)),c*r) for a,c in outline]
                    if not i:
                        polygon('4a4145',*row)
                    else:
                        for j in range(n):
                            c=rgb(pick(('676171','616072','66636c','5a555b','777174')), .724+.13*i)
                            polygon(c,prev[j-1],prev[j],row[j])
                            polygon(rgb(c,rand(.884,1.162)),prev[j-1],row[j-1],row[j])
                    prev=row
                polygon('91877b',*reversed(row))
                with surface(LIME):
                    for i in range(2 if w>.7 else int(w>.4)):
                        with at(yaw=i*1.17+.59):
                            moss([(-.144*w,h*.961,0,.071*w),(.34*w,.941*h,0,.257*w),
                                  (.681*w,.73*h,0,.143*w),(.758*w,.557*h,0,.014*w)],steps=3)
        with surface(LIME):
            for j in range(13):
                with at(.693,.042,.354,yaw=j*2.4):
                    leafblade(pick(MOSS),(0,0,0),(.01,rand(.061,.381),rand(.12,.42)),.08)


def deepwood():
    with study("Buttress",.338,BARK) as surface:
        # Follow the buttress all the way into the upper storey.
        trunk([(.42,10.76,0,.842),(.331,11.93,0,.946),(-.45,14.4,.75,.801),
               (-.13,18.3,.55,.666),(.49,23.1,-.24,.519),(-.62,28.5,-1.76,.173)],17)
        for j in range(6):
            with at(yaw=j*2.39):
                h=11.94+j*1.67
                trunk([(0,h,0,.471),(.621,h+.79,1.4,.394),(-.41,h+1.6,3.4,.269),
                       (.713,h+2.861,5.222,.088),(.243,h+3.69,6.61,.028)],9,3)
        trunk([(0,-1.34,0,2.073),(.101,.928,-.057,1.627),(-.08,3.713,.1,1.261),
               (.17,5.08,.149,1.147),(.86,8,-.091,1.09),(.331,11.93,0,.946)],34)
        for j in range(11):
            with at(yaw=j*tau/11):
                d=rand(2.567,3.617)
                trunk([(-.011,-.691,d,.309),(-.222,.583,d*.721,.524),(.061,1.377,1.458,.494),
                       (.343,2.489,1.247,.354),(-.164,4.36,1.099,.257),(.047,6.693,.704,.204)],11,3)
                if j%3!=2:
                    with surface(LIME):
                        moss([(-.15,.011,d,.03),(-.237,.84,d*.811,.183),(.07,1.61,1.771,.19),
                              (.272,rand(1.812,2.396),1.523,.015)])
    with study("ArchingRoot",.523,BARK) as surface:
        trunk([(-5.94,-.44,-.167,.68),(-4.52,1.84,-.51,1.57),(-3.113,3.667,-.44,1.81),
               (-2.77,5.864,-.581,1.57),(-2.024,8.52,-.601,1.42),(-1.741,12,-.141,1.336),
               (-2.114,16.79,.15,1.012)],34)
        for j in range(5):
            with at(z=.062*j):
                trunk([(-6.421+j*.681,-.43,1.574,.293),(-5.132+j*.621,1.59,1.287,.547),
                      (-4.906+j*.71,3.4,.829,.459),(-4.024+j*.59,5.173,.58,.447),
                      (-3.736+j*.591,6.317,.733,.31),(-2.311+.31*j,9.664,.744,.164),
                      (-2.237+.34*j,13.139,.67,.085)],10,3)
        # Interleaving roots enclose a clear stream opening, offset to the right.
        trunk([(-3.293,.174,-.32,.511),(-2.11,2.324,-.331,.824),(-.793,3.351,-.223,.814),
              (.791,3.432,-.186,.702),(2.322,2.794,-.419,.612),
              (3.344,1.951,-.409,.69),(4.031,.699,-.591,.791),(5.327,-.36,-.164,.314)],20)
        trunk([(-3.442,.104,1.781,.38),(-2.994,1.394,1.303,.541),(-2.279,2.898,.843,.711),
               (-.811,3.979,.481,.649),(.814,3.833,.429,.534),(2.573,3.027,.763,.442),
               (3.77,2.636,.722,.372),(5.132,1.668,1.01,.39),(6.084,.32,1.64,.204)],16)
        trunk([(-3.941,6.524,.043,.461),(-2.69,5.332,.794,.78),(-.747,4.09,.962,.487),
               (.773,3.63,.812,.449),(2.308,2.89,1.067,.506),(3.029,1.965,.797,.393),
               (3.076,1.378,.912,.404),(2.574,.83,1.602,.324),(1.98,.348,2.346,.189),
               (1.333,-.16,3.318,.066)],15)
        for knots in [
            [(-4.691,.084,2.573,.275),(-4.109,1.557,1.942,.427),(-2.716,3.891,1.283,.421),
             (-2.565,5.011,.96,.512),(-1.559,7.764,.751,.283)],
            [(1.076,3.54,.034,.268),(2.651,2.306,.076,.294),(2.987,1.096,.118,.334),
             (2.341,.534,.417,.312),(2.13,-.146,.743,.144)],
            [(2.473,2.917,.42,.253),(3.776,2.217,.666,.391),(4.661,.693,.193,.303),(5.612,-.285,-.39,.104)],
            [(2.37,.371,2.731,.107),(3.334,1.267,1.93,.273),(4.357,1.356,1.416,.27),
             (4.997,.441,1.281,.336),(5.646,-.128,2.23,.131)],
            [(-5.98,.111,2.836,.222),(-5.05,1.53,2.093,.372),(-3.574,2.673,1.681,.339),
             (-2.066,3.613,1.359,.331),(-.351,3.799,1.148,.23),(.781,3.429,.865,.145)]]:
            trunk(knots,12)
        with surface(LIME):
            for knots in [
                [(-6.754,.396,1.641,.056),(-4.973,1.81,2.174,.332),(-3.381,2.948,1.702,.353),
                 (-2.003,3.911,1.404,.317),(-.769,4.24,1.324,.501),(.813,4.041,1.029,.41),
                 (2.073,3.612,.824,.293),(3.597,3.103,.711,.191),(4.446,2.581,.771,.061)],
                [(-5.735,3.132,.21,.03),(-4.512,4.286,.649,.426),(-3.819,5.627,.912,.391),
                 (-3.576,6.612,.911,.223),(-3.068,7.541,.696,.062)],
                [(-3.91,.427,1.767,.081),(-3.116,1.437,1.849,.334),(-2.697,2.651,1.564,.138)],
                [(2.124,.443,2.367,.071),(3.357,1.578,2.034,.254),(4.264,1.64,1.531,.24),(5.222,.417,1.474,.062)],
                [(2.092,3.611,.988,.074),(2.981,3.199,1.095,.272),(4.217,2.803,1.104,.331),(5.018,2.184,1.173,.156),(5.894,1.397,1.365,.037)]]:
                moss(knots,True)
            for x,y,z in [(-1.112,3.097,.419),(-.218,4.081,1.459),(2.56,2.905,1.234),(.913,2.983,-.23)]:
                for j in range(4):
                    with at(x+rand(-.12,.112),y,z+rand(-.092,.074),scale=rand(.337,1.24)):
                        tendril('687731',[(0,0,0,.051),(.05,-.34,.016,.034),(.007,-.57,.14,.019),(.08,-1.134,.179,.006)],5)
            for x,y,z in [(-3.735,5.421,1.012),(-2.714,5.69,1.148),(-3.403,6.103,1.082),
                          (2.343,3.527,.972),(2.653,3.224,1.053),(3.027,3.021,1.089)]:
                with at(x,y,z,roll=rand(-.096,.148)):
                    shelf(rand(.44,.77) if x<0 else rand(.226,.34))
            for x,y,z in [(.626,4.36,.71),(1.3,4.116,.41),(3.244,3.177,.813),(4.206,2.785,.941),
                         (-2.841,3.392,1.711),(-4.218,2.161,1.963),(4.531,1.301,1.538)]:
                for j in range(7):
                    with at(x,y,z,yaw=2.4*j):
                        leafblade(pick(b.fern),(0,0,0),(0,rand(.176,.608),rand(.224,.488)),.099)
    understorey()



def crossing():
    # Keep the centre of each stone flat at the height of the game's ford.
    with study("Step",.142,STONE):
        profile=[(-.861,-.528),(-.431,-.938),(.18,-.984),(.724,-.869),
            (1,-.402),(.911,.456),(.49,.923),(-.188,.964),(-.731,.769),(-1,.132)]
        b.lookup.clear()
        for i,(r,h) in enumerate([(.984,-1.117),(1,-.68),(.949,-.469),(.996,-.414),
                                  (.937,-.119),(.833,-.026),(.713,0)]):
            row=[(x*r+rand(-.047,.042),h+rand(-.05,.001)*(i<5),z*r) for x,z in profile]
            if i:
                for j,c in enumerate(shades):
                    col=rgb(c,[0,.494,.668,.587,.891,1.167,1.124][i])
                    polygon(col,lo[j-1],row[j-1],row[j],lo[j])
            else:
                polygon('56494b',*row)
                shades=[pick(('957669','968278','8e7871','aa9780')) for p in profile]
            lo=row
        polygon('baa287',*reversed(row))
        for x,z in [(-.602,.324),(.311,-.591),(.217,.627)]:
            with at(x,.002,z,yaw=rand(0,6)):
                polygon('947566',(-.187,0,0),(.072,0,-.012),(.053,0,.024))
                polygon('c1aa8e',(.041,0,.019),(.086,0,-.012),(.174,0,.028))
    with study("Pennon",.117,LIME):
        def hem(t,u):
            x=(t-.5)*1.681
            return (x,-(4-.61*abs(t*2-1))*u,.047+.053*sin(t*16.573)*(.392+u))
        for j in range(24):
            t,k=j/24,(j+1)/24
            for u,v in [(0,.143),(.143,.641),(.641,.963),(.963,1)]:
                c='e69a36' if j in [0,23] or v==1 else rgb('ab2635',.97+.16*cos(t*16.573))
                polygon(c,hem(t,u),hem(k,u),hem(k,v),hem(t,v))
        rod('ac6331',(-1,0,0),(1,0,0),.076,n=8)
        crest(0,-1.939,.174,.899)


def refine():
    global brush
    brush = painted_material()
    mill()
    booth()
    deepwood()
    crossing()
    for name in ("Span","RaceWall","GatePier","MillRail","Indigo"):
        obj=bpy.data.objects[name]
        obj.data.materials[0]=brush
        swatch = {"MillRail":WOOD,"Indigo":LIME}.get(name,STONE)
        unwrap(obj,[swatch]*len(obj.data.polygons))
