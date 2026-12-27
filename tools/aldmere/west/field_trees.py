"""Trees for meadow landmarks, the dyers' woods and sheltered forest clearings."""
from craft import (assets, BARK, DEEP, HOLLOW, LIME, SILK, V, asset, at, b, chain, cos,
                   finish, loft, oval, pi, pick, polygon, rand, rgb, rod, sin, strip, tau, variation)
from wild import blade, bracket, root

OAK = ('55372a','71452e','76422d','854e33','643f2a','54382c')
WHITE = ('dfd7c9','d2c9bb','eae4cf','e1ddc2','f6edda','efe5cb')
RED = ('563329','542f23','6a3b2d','773d2c','8d4a2d','673c29')
OAK_LEAF = ('798f29','94ac36','8fb232','afc841','91b13a','719333')
BIRCH_LEAF = ('76a94d','abcb58','89ba57','589651','84a641','9cba46')
NEEDLE = ('256458','255d49','357157','326446','215949','307760')
MOSS = ('6b8326','849a31','5e7723','809027','729828')


def pad(pos,width,height,depth,palette,detail,tilt=0,needles=False):
    """A broken dome. Fold the skirt under, catch warm light on the upper planes."""
    n = 9 if needles else 8
    phase = rand(0,tau)
    tone = pick(palette)
    with at(*pos,roll=tilt),finish(LIME):
        b.lookup.clear()
        rim = [rand(.76,1.18) for j in range(n)]
        base = [rand(-.14,.12) for j in range(n)]
        for i,(y,r,value) in enumerate([(-.96,.29,.59),(-.42,.9,.76),(.15,1,.95),(.71,.74,1.04),(.96,.35,1.13)]):
            ring=[]
            for j in range(n):
                theta=phase-tau*j/n+i*.075
                rad=r*rim[j]*rand(.91,1.086)
                ring.append((width*(rad*cos(theta)+.075*y),height*(y+base[j]+.06*cos(theta*3-i)),
                             depth*(rad*sin(theta)+.061*y)))
            if i:
                for j in range(n):
                    c=rgb(tone,rand(.92,1.074)*value)
                    polygon(c,last[j-1],last[j],ring[j])
                    polygon(rgb(c,1.034),last[j-1],ring[j],ring[j-1])
            else:
                polygon(rgb(tone,.53),*reversed(ring))
            last=ring
        polygon(rgb(tone,1.164),*last)
        if not detail:
            return
        with variation('tips '+str(tuple(pos))):
            for j in range(6):
                a=phase-j*tau/n
                tip=V((width*rim[j]*cos(a)*.96,base[j]*height,depth*rim[j]*sin(a)*.96))
                for k in range(4):
                    theta=a+rand(-1.06,1.06)
                    size=rand(.18,.39)*min(1.75,width)
                    point=tip+V((cos(theta),rand(-.68,.37),sin(theta)))*size
                    blade(rgb(pick(palette),rand(.85,1.04)),tip,point,
                          V((-sin(theta),0,cos(theta)))*size*(.17 if needles else .36),
                          (0,.145*size,0))


def stool(r,d,colors,detail):
    """Long buttresses flow into the trunk with a shallow ridge of living moss."""
    for i in range(7):
        a=i*tau/7+.13*cos(i*3)
        with at(yaw=a):
            length=d*rand(.63,1.26)
            side=rand(-.45,.42)
            foot=[(0,r*2.7,.3*r,.21*r),(.08,r*1.14,r*.92,r*.46),
                  (-.12,r*.39,length*.54,.36*r),(side,.023,length*.83,.192*r),
                  (side*.72,-.21,length,.067*r)]
            root(foot,9,2,.81,colors)
            if detail and i in (0,1,3,6):
                with variation('moss'+str(i)),finish(LIME):
                    chain(pick(MOSS),[(.08,.94*r,r*1.18),(-.12,.70*r,length*.54),
                          (side*.6,.29*r,length*.72),(side,.17*r,length*.83)],
                          [.045,.137,.107,.026],6)


def knot(x,y,z,r,turn=0):
    """Rings of raised bark around a branch scar, opening toward +Z."""
    with at(x,y,z,yaw=turn,scale=r):
        b.lookup.clear()
        for i,(size,depth,tint) in enumerate([(1,-.38,'573629'),(.87,.093,'7d5034'),(.65,.27,'98623c'),
                                            (.46,.264,'663c2a'),(.4,.046,'42271e'),(.22,-.019,'352420')]):
            row=[(size*.72*cos(tau*j/10),size*sin(tau*j/10)+.1*size*cos(tau*j/5),
                  depth+.032*sin(tau*j/10)) for j in range(10)]
            if i:
                b.join(tint,prev,row,.1,False)
            else:
                polygon(tint,*reversed(row))
            prev=row
        polygon('281e19',*prev)


def meadow_oak(detail):
    stool(.81,3.07,OAK,detail)
    # A short, heavy bole forks in two before the long pasture limbs head out.
    root([(0,-.55,0,1.12),(0,.12,0,.92),(.12,1.28,-.15,.66),(-.08,2.4,-.17,.77),
          (-.74,3.65,-.27,.59),(-.93,4.35,-.65,.53),(-.64,5.64,-.99,.352),
          (-1.35,6.8,-1.2,.19),(-1.02,8.15,-.82,.063)],17,3,1,OAK)
    root([(.06,1.83,-.18,.49),(.61,2.79,-.08,.51),(1.2,3.63,.37,.45),
          (1.3,4.57,.72,.408),(1.02,5.66,.47,.29),(2.07,6.87,.35,.184),
          (2.31,7.83,.56,.052)],13,3,1,OAK)
    arms=[
        [(-.55,3.42,-.34,.44),(-1.94,3.58,.32,.368),(-3.04,3.29,.58,.251),(-4.51,3.98,.49,.158),(-5.43,5.05,.46,.046)],
        [(-.75,4.49,-.69,.314),(-2.01,5.6,-.87,.27),(-2.73,5.85,-1.65,.191),(-3.55,7,-1.94,.043)],
        [(-.34,2.78,-.16,.33),(-.28,3.95,1.21,.27),(-.92,4.4,2.33,.16),(-1.54,5.12,3.42,.059)],
        [(.67,3.04,.13,.42),(1.86,3.63,-.26,.317),(3.46,3.45,-1.22,.299),(4.1,4.04,-1.63,.176),(4.58,5.35,-1.77,.052)],
        [(1.26,4.27,.56,.31),(2.64,4.43,1.25,.25),(3.72,5.04,1.69,.17),(4.27,5.32,2.74,.058)],
        [(-.29,3.14,-.27,.346),(-1.21,3.54,-1.92,.277),(-1.13,4.47,-2.61,.213),(-1.86,5.14,-3.93,.042)],
        [(1.07,5.46,.63,.24),(.48,6.34,1.7,.183),(.78,7.24,2.38,.09),(1.66,7.63,3.17,.031)],
        [(-.77,5.45,-.99,.319),(-.32,5.97,-2.01,.227),(1.1,6.34,-2.8,.18),(1.79,7.09,-3.32,.063)],
        [(-.86,4.62,-.65,.26),(-1.76,5.17,.36,.19),(-2.56,6.25,1.21,.16),(-2.42,7.21,1.77,.04)],
        [(.86,5.45,.39,.247),(.46,6.71,.12,.199),(-.51,7.54,-.24,.138),(-.41,8.68,.02,.042)]
    ]
    for i,arm in enumerate(arms):
        root(arm,9,2,.72,OAK)
        p=V(arm[-2][:3])
        tip=V(arm[-1][:3])
        s=1 if i%2 else -1
        limb=V((.68*s,-.41,1.46 if i%4<2 else -1.32))
        end=tip+limb
        root([(*p,.135),(*p.lerp(end,.47),.117),(*end,.037)],7,2,.64,OAK)
        pad(tip,2.189,1.437,1.925,OAK_LEAF,detail,tilt=rand(-.2,.21))
        pad(end,1.647,1.067,1.452,OAK_LEAF,detail,tilt=-.124*s)
        pad(tip-limb*.76+V((-.21,.17,0)),1.44,.96,1.39,OAK_LEAF,detail)
        if detail:
            with variation('oak fork '+str(i)):
                q=p.lerp(tip,.64)
                root([(*q,.068),(*(q-limb*.75),.04),(*(tip-limb*.86),.018)],5,2,.46,OAK)
                pad(end+V((s*.48,-.53,.81)),.81,.68,.78,OAK_LEAF,True)
    if detail:
        knot(.14,1.61,.481,.376,.14)
        knot(-1.96,3.64,.635,.224,-.15)
        root([(-.15,2.27,-.11,.34),(-.79,2.29,.49,.221),(-1.03,2.57,.78,.151)],9,2,1,OAK)
        rod('c69156',(-1,2.53,.74),(-1.041,2.587,.802),.149,.124,9)
        for i in range(3):
            with at(-.43-.12*i,.68+i*.197,.42, yaw=-.84):
                bracket(.168-i*.023)


def river_birch(detail):
    # A light pair of leaders leaning apart, with the tips hanging in veils.
    root([(0,-.37,0,.49),(0,.2,0,.373),(.03,.94,.037,.274),(.1,1.63,.02,.201)],11,2,.66,WHITE)
    for k in range(5):
        with at(yaw=k*tau/5):
            root([(0,.79,0,.12),(.02,.19,.33,.151),(-.08,.04,.62,.066),
                  (.12,-.12,.92,.026)],6,2,.58,('9b8c76','695a4c','84725c'))
    for i,(side,h,reach,radius) in enumerate([(1,11.44,1.69,.216),(-1,8.48,1.96,.171)]):
        def spine(t):
            return V((side*(reach*t**1.25+.146*sin(t*9)),.58+h*t,
                      .246*sin(7*t)+side*.446*t))
        def girth(t):
            return radius*(1.164-t)
        root([(*spine(j/12),girth(j/12)) for j in range(13)],10,2,.45,WHITE)
        if detail:
            with variation('birch bark'+str(i)):
                for j in range(41):
                    t=rand(.027,.79)
                    p=spine(t)
                    r=girth(t)
                    u=spine(t+.012)-spine(t)
                    with at(*p,pitch=u.z/u.y,roll=-u.x/u.y):
                        with at(yaw=j*2.39+rand(-.53,.61),roll=rand(-.11,.16)):
                            col=pick(['68645c','443c3a','403936','8e8573'])
                            width=rand(.36,.88)
                            top=rand(.095,.33)
                            strip(col,[[(r*v*width,r*y*(1.2-.81*abs(v)),r*(1.075-.41*(v*width)**2))
                                   for v in [-1,-.51,0,.46,1]] for y in [-.04,top]],(0,0,-r*.227))
        for j in range(7):
            t=.364+j*.088
            a=side*(j*2.394+.37)
            spread=rand(1.55,2.42)*(1.26-.47*t)
            offset=V((cos(a),0,sin(a)))*spread
            p=spine(t)
            q=p+offset*.53+V((.042,.7,-.08))
            v=p+offset+V((-.126,1.476,.131))
            s=v+offset*.285+V((0,-.237,0))
            root([(*p,girth(t)*.67),(*q,.068),(*v,.033),(*s,.012)],7,2,.49,WHITE)
            pad(v,1.147,1.004,1.109,BIRCH_LEAF,detail,tilt=.25*sin(a))
            pad(s+offset*.23,.898,.92,.886,BIRCH_LEAF,detail,tilt=-.39*cos(a))
            if detail:
                with variation('tassels '+str(i*7+j)):
                    for k in [-1,0,1]:
                        end=s+V((.78*k*sin(a),-.13,-.78*k*cos(a)))+offset*.517
                        tip=end+V((.09,-rand(1.16,2.17),-.17))
                        chain('69653f',[v,end,end.lerp(tip,.42),tip],[.024,.018,.009,.004],5)
                        for m in range(8):
                            node=end.lerp(tip,m/8)
                            w=.323-.02*m
                            for turn in [-1,1]:
                                leaf=V((cos(m*2.39)*turn,-1.23,sin(m*2.39)*turn))*w
                                blade(pick(BIRCH_LEAF),node,node+leaf,
                                      V((-sin(m*2.39),0,cos(m*2.39)))*w*.385,(0,w*.241,0))
        pad(spine(.985),1.091,1.38,1.01,BIRCH_LEAF,detail,tilt=side*-.22)


def terrace_cedar(detail):
    stool(.68,2.6,RED,detail)
    def axis(t):
        return V((.136*sin(.87*t)+.0027*t*t,t,.08*cos(.61*t)+.032*t))
    root([(*axis(t),r) for t,r in [(-.59,1.08),(.1,.76),(.94,.57),(2.14,.496),(4,.462),
          (6,.413),(8.64,.282),(10.36,.196),(11.74,.148),(13.07,.041)]],15,3,.74,RED)
    for i in range(16):
        t=2.99+i*.561+.416*sin(i*1.93)
        a=i*2.398+.274*sin(i)
        r=(5.57-.257*t)*rand(.85,1.177)*(.7 if i in (3,7,9) else 1)
        side=V((-sin(a),0,cos(a)))
        arm=V((cos(a),0,sin(a)))
        p=axis(t)
        q=p+arm*r*.41+V((0,.375,0))+side*.146
        v=q+arm*r*.49+V((0,.09,0))
        tip=v+arm*r*.156+V((0,.44,0))
        root([(*p,.249-.008*t),(*q,.172-.006*t),(*v,.094),(*tip,.026)],8,2,.87,RED)
        width=.57+r*.31
        with at(*tip,yaw=-a):
            pad((-.63,.24,0),width*1.216,.617,width,NEEDLE,detail,tilt=-.061,needles=True)
        for k in [-1,1]:
            end=q+arm*(r*.225)+side*width*.75*k+V((0,.34+.14*k,0))
            chain(RED[i%6],[q,q.lerp(end,.7)-V((0,.2,0)),end],[.107,.069,.021],6)
            with at(*end,yaw=-a):
                pad((0,.067,0),width*.838,.467,width*.645,NEEDLE,detail,tilt=-.12,needles=True)
        if detail and i%3==0:
            with variation('cedar fans '+str(i)):
                for j in range(4):
                    s=tip+side*((j-1.6)*.52)-arm*.13
                    chain('593a2c',[v,s,s+arm*1.13],[.04,.027,.009],5)
                    for k in range(6):
                        start=s+arm*(k*.21)
                        for sign in (-1,1):
                            end=start+(arm*.481+side*.343*sign+V((0,-.13,0)))
                            blade(pick(NEEDLE),start,end,side*.143,(0,.054,0))
    pad(axis(12.46),2.52,1.186,2.63,NEEDLE,detail,needles=True)
    pad(axis(13.04),1.82,.964,1.85,NEEDLE,detail,needles=True)
    if detail:
        knot(.06,1.914,.523,.281,-.18)
        for i in range(3):
            with at(yaw=1.69+1.314*i):
                chain(RED[i],[(0,1.93+.37*i,0),(.11,2.03+.37*i,.61),(.16,2.22+.37*i,.84)],
                      [.173,.13,.057],7)


def broken_trunk(detail):
    # A hollow with a torn rim. The inside has its own dark heartwood surface.
    stool(.823,2.94,OAK,detail)
    n=21
    rim=[2.92,2.5,2.11,2.45,2.78,2.25,2.93,3.54,3.37,3.62,3.64,
         3.25,3.91,3.86,3.29,3.24,2.83,2.99,2.52,2.31,2.58]
    radii=[rand(.91,1.11) for _ in range(n)]
    b.lookup.clear()
    rows=[(-.5,1.08),(.27,.871),(1.24,.704),(1.88,.631),(None,.61),
          (None,.51),(None,.421),(1.715,.422),(.422,.381)]
    for k,(h,r) in enumerate(rows):
        ring=[]
        for j in range(n):
            angle=-tau*j/n
            y=h if h is not None else rim[j]-.084*max(0,k-4)
            radius=r*radii[j]
            ring.append((cos(angle)*radius-.058*y,y,sin(angle)*radius+.079*y))
        if k:
            for j in range(n):
                shade=OAK[j%6] if k<5 else 'c68449' if k==5 else '965533' if k==6 else '3b251f'
                polygon(rgb(shade,rand(.91,1.08)),prev[j-1],prev[j],ring[j],ring[j-1])
        else:
            polygon('4a3229',*reversed(ring))
        prev=ring
    polygon('2b201d',*prev)
    root([(-.24,1.54,.166,.298),(-.932,1.99,.059,.213),(-1.41,2.48,-.148,.127),
          (-1.73,2.584,-.215,.063)],9,2,1.04,OAK)
    if detail:
        for i,(x,y,z,turn,sz) in enumerate([(-.34,1.32,.68,-.46,.38),(-.18,1.54,.73,-.12,.284),
                (.29,.91,.62,.51,.46),(.36,1.13,.53,.74,.18),(-.68,1.82,.38,-1.15,.236)]):
            with at(x,y,z,yaw=turn,roll=.1*sin(i)):
                bracket(sz)
        with finish(LIME):
            for i in range(9):
                with at(-.14,0,.21,yaw=2.77+i*.309):
                    top=rand(1.96,2.66)
                    chain(pick(MOSS),[(0,top,.465),(.09,top-.24,.61),(.17,top-.56,.6),
                          (.09,top-1.052,.58)],[.061,.12,.064,.013],7)
        knot(.42,1.78,.44,.227,1.02)


def windthrow(detail):
    """The log spans local X. The hollow end opens toward the path."""
    n=17
    ripples=[rand(.93,1.08) for i in range(n)]
    splinters=[rand(-.31,.27) for i in range(n)]
    b.lookup.clear()
    rows=[(-2.817,.391,.101,.368),(-1.96,.367,-.023,.436),(-.678,.483,-.16,.452),
          (.164,.473,-.125,.502),(1.376,.476,.064,.56),(2.14,.55,.548,.657),
          (2.144,.55,.553,.526),(2.103,.55,.551,.406),(1.493,.51,.28,.293),(.928,.48,.112,.209)]
    for i,(x,y,z,r) in enumerate(rows):
        row=[]
        for j in range(n):
            a=tau*j/n
            q=r*ripples[j]
            dx=splinters[j] if 5<=i<=7 else .11*sin(3*a+i*.68)
            row.append((x+dx-.64*q*sin(a)*max(0,min(1,(x-1.11)*1.6)),y+q*cos(a),z+q*sin(a)))
        if i:
            for j in range(n):
                tint=OAK[j%len(OAK)] if i<6 else 'b96e3e' if i==6 else 'd9905a' if i==7 else '37271d'
                polygon(rgb(tint,rand(.94,1.054)),prev[j-1],prev[j],row[j],row[j-1])
        else:
            polygon('a2653f',*reversed(row))
        prev=row
    polygon('241c18',*prev)
    root([(-1.29,.43,-.16,.212),(-1.09,.87,-.66,.15),(-1.31,1.39,-1.16,.064)],8,2,.75,OAK)
    root([(.27,.43,-.06,.233),(.72,.79,-.56,.156),(1.05,1.389,-.51,.092),
          (1.36,1.632,-.58,.036)],8,2,.75,OAK)
    if detail:
        with finish(LIME):
            for i in range(10):
                x=-2.552+i*.428
                h=.797+i*.041
                z=.26*sin(2*x)+.13
                with at(x,h-.16,z,roll=.1):
                    oval(pick(MOSS),0,0,0,.521,.183,.256,7,.13)
                    if i%2==0:
                        chain(pick(MOSS),[(0,.11,0),(.08,.034,.189),(.11,-.26,.369),(.214,-.465,.34)],
                              [.127,.146,.094,.014],6)
        for x,y,z,r in [(-1.73,.497,.306,.193),(-1.42,.376,.323,.224),
                          (-1.121,.288,.31,.16),(1.115,.74,.545,.207)]:
            with at(x,y,z):
                bracket(r)
        knot(.164,.47,.377,.241)


def bank_willow(detail):
    """Old pollard by the crossing, a shallow dome with hanging switches."""
    bark=('554135','665042','65503b','614b33','796144','503b2a')
    leaf=('6e8f39','93ac54','799f4d','7c9941','adbd50','a4b561')
    stool(.77,2.38,bark,detail)
    root([(0,-.55,0,.98),(-.07,.31,.06,.75),(.04,1.19,.13,.61),
          (.38,2.08,.16,.686),(.26,2.83,-.15,.85),(.31,3.54,.06,.45)],15,4,1.32,bark)
    if detail:
        knot(.36,2.132,.79,.42,.21)
        with at(yaw=-1.24):
            knot(.21,1.08,.49,.263,-.24)
    for i in range(9):
        a=i*2.39
        step=V((cos(a),0,sin(a)))
        breadth=V((-sin(a),0,cos(a)))
        extent=rand(2.94,4.14)
        y=rand(4.28,5.51)
        p=V((.28,2.57,.087))
        q=p+step*1.416+V((.04,.98,0))+breadth*.35
        tip=step*extent+V((.46,y,.06))
        crest=q.lerp(tip,.66)+V((0,1.31,0))
        root([(*p,.354),(*q,.221),(*crest,.132),(*tip,.053)],9,3,.74,bark)
        pad(crest,1.97,1.122,1.82,leaf,detail,tilt=-.08*cos(a))
        pad(tip,1.348,1.227,1.281,leaf,detail,tilt=-.55*cos(a))
        # Keep a window under each second limb. Switches are narrow closed
        # blades with a central crease and a few separated leaflets.
        with variation('willow veil '+str(i)):
            for j in range(5):
                start=tip+breadth*((j-2)*.538)+step*(.67-.146*abs(j-2))
                rise=rand(.2,.72)
                length=rand(1.47,2.94)+(0 if i%2 else .93)
                def point(t):
                    return start+step*(.557*sin(t*3.71)+.334*t)+breadth*(.15*sin(t*5.2+j)) + \
                           V((.284*t,rise-length*t,0))
                color=pick(leaf)
                with finish(LIME):
                    spine=[point(k/6) for k in range(7)]
                    chain(rgb(color,.86),spine,[.15,.215,.183,.156,.118,.053,.011],5)
                    if detail:
                        for k in range(8):
                            u=point((k+.41)/8.6)
                            v=u+breadth*(.214*(-1)**k)+step*.165+V((.04,-.517,0))
                            blade(rgb(pick(leaf),rand(.827,1.14)),u,v,breadth*.103,step*.086)
        if i%3==0:
            end=step*1.67+V((.48,6.83,.21))
            root([(*p,.293),(*q,.201),(*end,.043)],8,3,1,bark)
            pad(end,2.09,1.32,2.16,leaf,detail)
    pad((.14,6.53,0),2.492,1.69,2.245,leaf,detail)


def bent_pine(detail):
    """Windward snags and a bow of flattened, leeward boughs."""
    bark=('834831','995436','613b31','734231','8b4e39','9c644a')
    needles=('2e593a','365e39','406733','41704d','397154','437550')
    stool(.59,2.63,bark,detail)
    knots=[(0,-.51,0,.824),(0,.164,0,.615),(.371,1.43,.083,.466),
           (.16,2.529,.161,.361),(-.642,4.46,.209,.266),(-.729,5.47,.128,.239),
           (-.27,6.57,-.026,.196),(.924,7.88,-.218,.167),(1.24,8.953,-.092,.133),
           (2.77,9.98,.136,.096),(3.731,10.06,.023,.034)]
    root(knots,14,4,.86,bark)
    for j in range(7):
        a=2.39*j+2.17
        p=V(knots[3+j][:3])
        v=V((cos(a),0,sin(a)))
        # Dry snapped stubs on the exposed flank.
        end=p+v*rand(.714,1.72)+V((-.24,.26,.081))
        root([(*p,.146),(*(end*.56+p*.44),.088),(*end,.043)],7,2,.921,bark)
        if detail:
            rod('ce9549',end,end+v*.061,.044,.032,6)
    for i in range(11):
        j=4+i//2
        p=V(knots[j][:3])
        s=(-1)**i
        length=rand(2.516,4.67)-.15*(j-4)
        if i in (0,5):
            length*=-.63
        q=p+V((length*.335,-.143,.694*s))
        elbow=p+V((length*.714,.038,1.454*s))
        tip=p+V((length,.721+.317*sin(i*1.73),1.786*s))
        root([(*p,.169-.006*i),(*q,.115),(*elbow,.093),(*tip,.037)],8,3,.87,bark)
        end=elbow+V((.132,.859,1.107*s))
        chain(bark[i%5],[q,elbow,end],[.106,.094,.046],7)
        pad(tip,1.895,.724,1.249,needles,detail,tilt=.175,needles=True)
        pad(end,1.221,.583,1.107,needles,detail,tilt=.211,needles=True)
        if detail:
            with variation('blown tips '+str(i)),finish(LIME):
                for k in range(5):
                    a=tip+V((1.014,.06,.33*(k-2)))
                    bough=a+V((1.072,.314,.117*s))
                    chain('77442c',[tip,a,bough],[.063,.041,.016],6)
                    for n in range(6):
                        start=a.lerp(bough,n/6)
                        drift=V((.381,.27,.25*(-1)**n))
                        blade(pick(needles),start,start+drift,(.053,.008,.148),(0,.078,0))
    pad((3.667,10.578,-.164),2.635,1.01,2.137,needles,detail,tilt=.175,needles=True)
    if detail:
        knot(.376,1.114,.516,.193,.18)


def build(detail):
    for name,zone,note,make,r in [
        ('Pasture oak',HOLLOW,'Flared roots on the ground. Long low arm on the left.',meadow_oak,.79),
        ('River birch',SILK,'Two white stems share a stool. Face the fork toward the path.',river_birch,.36),
        ('Terrace cedar',DEEP,'Ground at the toe of the buttresses. Broad boughs start at three metres.',terrace_cedar,.68),
        ('Bank willow',SILK,'Rooted on the bank. Draped outer sprays frame a clear underside.',bank_willow,.76),
        ('Bent pine',DEEP,'Ground at the central root. The upper branches lean toward local right.',bent_pine,.63),
        ('Nurse log',DEEP,'Ground beneath a fallen tree. Long axis across the path, hollow end to the right.',windthrow,0),
        ('Hollow snag',DEEP,'Broken crown with bracket fungi on the front face.',broken_trunk,0)
    ]:
        key=zone+' · '+name
        with asset(key,zone,note,BARK,.129):
            make(detail)
        if r:
            assets[key]['trunk_radius']=r
