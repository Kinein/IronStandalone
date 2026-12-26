"""Blender background build. Metres, Z up, fronts towards -Y, local ground pivot."""
import bpy
import json
import random
from math import sin, cos, pi, tau
from mathutils import Vector
from pathlib import Path

HERE = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.view_settings.view_transform = 'Standard'
mats, kit = {}, {}
rng = random.Random(396)
dark, wood, honey, gold = '442e2a', '885338', 'c38950', 'f6b94b'
slate, stone, chalk, milk, ink = '455063', '968878', 'd4c2a0', 'ffe4b2', '253345'
red, clay, teal, blue = 'a44228', 'd66a36', '277576', '356c9d'
leaf, moss, sun = '699438', '95b935', 'c2d64a'
vertices, faces, tints = [], [], []


def solid(layers, color):
    """Cap a sequence of counter-clockwise cross sections."""
    count = len(layers[0])
    last = len(vertices)
    faces.append(tuple(reversed(range(last, last+count))))
    tints.append(color)
    for i, layer in enumerate(layers):
        vertices.extend(layer)
        if i:
            for j in range(count):
                u, v = last+j, last+(j+1) % count
                faces.append((u, v, v+count, u+count))
                tints.append(color)
            last += count
    faces.append(tuple(range(last, last+count)))
    tints.append(color)


def loft(x, y, rings, color, n=8, phase=0):
    layers = []
    for z, r, *offset in rings:
        dx, dy = offset or (0, 0)
        rx, ry = r if isinstance(r, tuple) else (r, r)
        layers.append([(x+dx+rx*cos(tau*j/n+phase), y+dy+ry*sin(tau*j/n+phase), z) for j in range(n)])
    solid(layers, color)


def beam(a, b, w, color=wood, depth=None):
    a, b = Vector(a), Vector(b)
    axis = (b-a).normalized()
    x = Vector((0, 0, 1)).cross(axis)
    if x.length < .001:
        x = Vector((1, 0, 0))
    x.normalize()
    y = axis.cross(x) * ((depth or w)/2)
    x *= w/2
    solid([[tuple(p+u*x+v*y) for u, v in ((-1,-1),(1,-1),(1,1),(-1,1))] for p in (a, b)], color)


def box(x, y, z, w, d, h, color=wood):
    beam((x,y,z-h/2), (x,y,z+h/2), w, color, d)


def save(name):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    assert not mesh.validate(), name
    colors = list(dict.fromkeys(tints))
    for c in colors:
        if c not in mats:
            m = bpy.data.materials.new('Pigment ' + c)
            m.diffuse_color = [((int(c[i:i+2],16)/255+.055)/1.055)**2.4 for i in [0,2,4]] + [1]
            m.use_nodes = True
            m.node_tree.nodes.get("Principled BSDF").inputs["Base Color"].default_value = m.diffuse_color
            mats[c] = m
        mesh.materials.append(mats[c])
    for p, c in zip(mesh.polygons, tints):
        p.material_index = colors.index(c)
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    i = len(kit)
    obj.location = ((i%8-3.5)*17, (i//8)*16, 0)
    mesh.calc_loop_triangles()
    kit[name] = {
        'p':[round(c,3) for x,y,z in vertices for c in (x,z,-y)],
        'c':colors,
        'f':[i for tri in mesh.loop_triangles for i in (*tri.vertices,tri.material_index)]
    }
    vertices.clear()
    faces.clear()
    tints.clear()


def roof(height, width, length, pigment, light):
    for s in (-1, 1):
        for j in range(5):
            def slope(t):
                return (s*width*t, 0, height+width*max(0,1-t)**1.28*.85)
            a, b = Vector(slope(j/5)), Vector(slope((j+1)/5+.025))
            beam(a,b,length,pigment if j%2 else light,.23)
            for k in (-1,1):
                off = Vector((0,k*length*.5,-.06))
                beam(a+off,b+off,.19,dark,.31)
            for k in range(4):
                off = Vector((0,(rng.random()-.5)*(length-.85),.12))
                beam(a.lerp(b,.52)+off,b+off,.45,light if j%2 else pigment,.06)
    box(0,0,height+width*.85+.1,.32,length+.6,.3,dark)


def house(name, pigment, light, wall, h=3.5):
    box(0,0,-.24,6.8,6.4,1.3,slate)
    box(0,0,.32,6.97,6.57,.26,stone)
    box(0,0,(h+.2)/2,6.5,6.1,h-.2,wall)
    solid([[(x,y,z) for x,z in [(-3.23,h-.23),(3.23,h-.23),(0,h+2.94)]] for y in (3.05,-3.05)],wall)
    for s in (-1,1):
        for x in (-3.22,-.86,.86,3.22):
            box(x,3.06*s,h/2,.22,.21,h,dark)
        for z in (.6,2.77,h-.2):
            box(0,3.09*s,z,6.73,.19,.2,wood)
            box(3.24*s,0,z,.21,6.25,.2,wood)
        box(0,3.09*s,h+1,.18,.18,2.7,dark)
        for j in (-1,1):
            beam((j*.1,3.11*s,h-.09),(j*1.57,3.11*s,h+1.25),.16,wood)
            box(3.26*s,j*1.21,1.78,.13,1.46,1.77,dark)
            box(3.33*s,j*1.21,1.78,.1,1.1,1.44,gold)
            box(3.39*s,j*1.21,1.78,.13,.09,1.6,dark)
        x = 2*s
        box(x,-3.11,1.84,1.53,.2,1.67,dark)
        box(x,-3.22,1.84,1.19,.06,1.27,ink)
        for d in (-1,1):
            beam((x-.58*d,-3.29,1.22),(x+.58*d,-3.29,2.45),.09,honey)
        box(x,-3.37,1,1.66,.52,.33,wood)
        for j in range(5):
            loft(x+.31*(j-2),-3.43,[(1.13,.14),(1.3,.22),(1.4,.11)],moss,5)
            loft(x+.31*(j-2),-3.55,[(1.3,.08),(1.39,.12),(1.48,.055)],milk if j%2 else gold,5)
    box(0,-3.16,1.33,1.5,.2,2.55,dark)
    for j in range(5):
        box((j-2)*.247,-3.29,1.28,.225,.1,2.22,wood)
    for z in (.53,2.07):
        box(0,-3.35,z,1.27,.1,.11,honey)
    box(.41,-3.41,1.22,.13,.13,.13,gold)
    box(0,-3.6,.09,2.1,1,.25,stone)
    box(-2.04,1.52,h+1.23,.84,.86,3.48,chalk)
    box(-2.04,1.52,h+2.92,1.11,1.15,.36,slate)
    roof(h-.35,4,7.61,pigment,light)
    save(name)


house('Cottage',red,clay,milk)
house('Lodge','334957','527277',honey)
house('Manor','3b5870','527999',chalk,5.3)
for y in (-2.35,2.35):
    for x in (-2.85,2.85):
        box(x,y,1.79,.31,.31,4.25,dark)
        for axis in (0,1):
            beam((x,y,2.35),(x if axis else .51*x, y if not axis else .51*y,3.61),.18,wood)
    box(0,y,3.72,6.55,.29,.45,honey)
roof(3.7,3.94,6.44,teal,'42989a')
save('DyeHouse')
for s in (-1,1):
    box(2.9*s,0,1.84,.18,.19,4.17,wood)
box(0,0,3.51,6.24,.15,.16,dark)
for j in range(6):
    box((j-2.5)*.88,0,2.36+.2*sin(j),.82,.13,2.39-.4*sin(j),['394785','536cbe','7593df'][j%3])
    box((j-2.5)*.88,-.08,1.29+.4*sin(j),.82,.034,.09,milk)
save('Indigo')
loft(0,0,[(-.3,.96),(.2,1.12),(1.34,1.29),(1.45,1.37),(1.53,1.21)],'b45932',12)
for h in (.28,1.36):
    loft(0,0,[(h,1.16+h*.17),(h+.1,1.16+h*.17)],dark,12)
loft(0,0,[(1.5,1.11),(1.55,1.12)],'384d94',12)
save('Vat')
loft(0,0,[(-.44,1.48),(.34,1.38),(.62,1.16)],stone)
loft(0,0,[(.57,1.31),(.84,1.33)],chalk)
for x in (-.94,.94):
    box(x,0,1.88,.21,.23,3.01,dark)
    beam((x,0,2.36),(x*.4,0,3.02),.15,wood)
box(0,0,3.04,2.71,.32,.25,wood)
loft(0,0,[(1.77,.61),(1.91,.56),(2.12,.36),(2.53,.32),(2.63,.16),(2.92,.1)],gold)
loft(0,0,[(1.62,.08),(1.71,.12),(1.94,.06)],dark)
for j in range(3):
    loft(0,0,[(3.11+j*.44,1.99-j*.59),(3.57+j*.44,1.27-j*.6)],clay if j%2 else red,4,pi/4)
save('Bell')
for name in ['Keep','Prison','SunTower']:
    royal, ruin = name=='Keep', name=='SunTower'
    wall = chalk if royal else '433944' if ruin else '687186'
    edge = milk if royal else slate if ruin else 'a2acbb'
    loft(0,0,[(-2,4.83),(1.1,4.83),(2,4.25),(11.3,4.14),(12.52,4.8)],wall,4,pi/4)
    for z,r in [(1.15,4.8),(8.64,4.31),(11.6,4.69),(12.54,4.91)]:
        loft(0,0,[(z,r),(z+.38,r)],edge,4,pi/4)
    for s in (-1,1):
        for j in (-2,0,2):
            box(j,s*2.99,9.96,.68,.28,1.82,ink)
            box(s*2.99,j,9.96,.28,.68,1.82,ink)
            if not royal:
                box(j*1.44,s*3,13.43,1.48,1.1,1.58,wall)
                if j==0:
                    box(s*3,0,13.43,1.1,1.45,1.58,wall)
        box(0,3.12*s,5.72,1.98,.2,5.33,gold if royal else red if ruin else ink)
        box(0,3.23*s,5.72,.23,.09,4.79,edge)
    if royal or ruin:
        loft(0,0,[(12.86,5.01),(14,3.87),(19.75,1.28),(24,.09)],'354e6d' if royal else '2b2538',8,pi/8)
        loft(0,0,[(18,2.31),(18.45,2.06)],gold if royal else clay,8,pi/8)
        loft(0,0,[(23,.18),(24.16,.52),(25.65,.05)],gold if royal else red,6)
    save(name)
for name, color in [('Curtain',chalk),('Rampart','687186')]:
    box(0,0,3.3,10,1.7,10,color)
    for z in (1,7.81):
        box(0,0,z,10.05,2,.61,stone if color==chalk else slate)
    for j in range(5):
        box(2*j-4,0,8.69,1.07,1.55,1.12,color)
    save(name)
for s in (-1,1):
    for j in range(4):
        beam((s*(.55+j*.76),0,1.34-abs(j-1)*.52),(s*(1.71+j*.51),0,7.87),.25,ink)
    beam((s*3.48,0,3.77),(s*.9,0,4.31),.4,slate)
box(0,0,8.21,8.5,1.56,1.4,slate)
save('BrokenGate')
for x in (-2.1,2.1):
    loft(x,0,[(-.67,1.21),(.68,1.15),(4.97,.83,-.12*x,.18),(5.4,.96,-.11*x,.16)],'7b7f70',6)
box(0,.1,5.78,6.93,2.04,.95,stone)
loft(.4,0,[(6.2,(3.36,1.21)),(6.6,(2.81,.94))],leaf)
save('Henge')


# Canopy and ground cover
def crown(x, y, z, r, color):
    loft(x,y,[(z-r*.68,r*.41),(z-r*.15,r,.05*r,.1*r),(z+r*.48,r*.78,-.2*r,0),(z+r*.81,r*.32)],color,6,rng.random())


for name, bark, colors, radius in [
        ('Oak',wood,[leaf,moss,sun,'81a332'],.47),
        ('Birch','f5ebd7',['65965b','7fb756','afcf66','86bd6c'],.24),
        ('Copper',dark,['b84f1e','e88727','ffbf39','bd562b'],.43),
        ('Elder','514032',['254e45','3a6950','518046','2e5a44'],1.34)]:
    loft(0,0,[(-1,radius*1.63),(1,radius),(4,radius*.79,.28,-.05),(7.7,radius*.45,-.21,.12),(10,radius*.12,.07,0)],bark,7)
    for i in range(5):
        a = i*2.41
        x,y = cos(a),sin(a)
        r = 1.45 if name=='Birch' else 3.18 if name=='Elder' else 2.4
        if name=='Elder':
            loft(x,y,[(-1,1.08,x*1.77,y*1.77),(.48,.82,x,y),(2.6,.51,-x*.36,-y*.36)],bark,6)
        if name=='Birch':
            loft(.052*i,0,[(i+.42,(.28,.25)),(i+.55,(.28,.25))],slate,5)
        beam((.16,0,3.8+.6*i),(x*r,y*r,6.6+i*.69),max(.15,radius*.56),bark)
        crown(x*r,y*r,6.92+i*.7,r*(.77+.34*rng.random()),colors[i%4])
    crown(0,0,10.66,r*1.14,colors[2])
    save(name)
for name in ['Fir','FrostFir','Cypress']:
    loft(0,0,[(-.86,.52),(1.2,.36),(11,.08)],wood,7)
    for j in range(4):
        z,r = 2+j*2.2,(3.06-j*.51)*(.43 if name=='Cypress' else 1)
        loft(0,0,[(z,r*.7),(z+.38,r),(z+4.71,.08)],['234544','2c5e50','31705c','42825b'][j],7,j)
        if name=='FrostFir':
            loft(0,0,[(z+.84,r*.91),(z+1.23,r*.91),(z+4.91,.07)],'ddeafb',7,j)
    save(name)
loft(0,0,[(-1,.54),(1.4,.41), (4.7,.32,.71,.22),(8.2,.23,1.3,1)],'8e6034',8)
for i in range(11):
    a = 2.4*i
    x,y = cos(a),sin(a)
    k = (i%3)*.65
    def frond(d,w,z):
        return [(1.3+d*x-t*y,1+d*y+t*x,z+h) for t,h in [(-w,0),(0,-w*.44),(w,0),(0,.1)]]
    solid([frond(0,.14,8),frond(2,.74,8.35+k),frond(4.29,.04,5.75+k*2)], [leaf,moss,sun][i%3])
save('Palm')
for name,color in [('Boulder','8d8474'),('Basalt','3f404e'),('Ice','8cdde9'),('Sandstone','b85c38')]:
    loft(0,0,[(-.91,1.53),(.47,(1.81,1.58)),(1.81,1.37,.28,-.1),(2.61,.71,.43,-.16)],color,7)
    save(name)
for i in range(3):
    x,y,h=[(-1,0,3),(.2,1.2,5.5),(1.3,-1,1.7)][i]
    loft(x,y,[(-.6,.51),(h*.5,.34),(h,.67)],milk,6)
    loft(x,y,[(h-.4,h*.3),(h,h*.5),(h+.74,h*.42),(h+1.28,h*.13)],['b44831','db6a4e','d99841'][i],9)
    for j in range(5):
        t = 1.27*j
        loft(x+cos(t)*h*.34,y+sin(t)*h*.34,[(h+.65,.28),(h+.99,.13)],milk,6)
save('Mushroom')
for model in ['Fern','Wheat','Flowers']:
    for i in range(9):
        x,y = cos(i*2.4),sin(i*2.4)
        h = rng.uniform(.26,.65) if model!='Wheat' else rng.uniform(.67,1.24)
        w = .34 if model=='Fern' else .12
        loft(x*.4,y*.4,[(-.24,.037),(h*.53,w*.38,x*w,y*w),(h,.009,x*w*2,y*w*2)],
             'd59b37' if model=='Wheat' else [moss,leaf,sun][i%3],3)
        if model!='Fern':
            loft(x*.62,y*.62,[(h*.83,.072),(h,.12),(h*(1.34 if model=='Wheat' else 1.14),.026)],
                 'f8cf56' if model=='Wheat' else [gold,milk,'ec8b64'][i%3],4)
    save(model)

# Travel, trade and work
for x in (-2,2):
    box(x,0,.62,.2,.24,1.88,dark)
for z in (.52,1.18):
    box(0,0,z,4.12,.15,.19,honey)
save('Fence')
for z in (-.03,.22,1.02,1.29):
    loft(0,0,[(z,.55),(z+.11,.55)],slate)
loft(0,0,[(-.14,.49),(.75,.59),(1.41,.48)],wood,10)
save('Barrel')
box(0,0,.59,1.24,1.22,1.21,honey)
for s in (-1,1):
    for d in (-1,1):
        box(.57*s,d*.59,.6,.16,.17,1.31,wood)
    beam((-.58,s*.64,.05),(.58,s*.64,1.18),.13,wood)
    for z in (.04,1.17):
        box(0,.62*s,z,1.36,.13,.13,wood)
save('Crate')
for name in ['Cart','Wagon','Minecart']:
    box(0,0,.68,2,3.24,.28,dark)
    for s in (-1,1):
        for j in range(4):
            box(s*(.87+.04*j),0,.89+j*.19,.12,3.2,.17,honey if j%2 else wood)
            box(0,s*1.53,.89+j*.19,1.86+.09*j,.14,.17,wood)
        if name!='Minecart':
            beam((.63*s,.47,.71),(.8*s,-3.84,.42),.16,wood)
        for y in (-1,1):
            for j in range(10):
                a,b = j*tau/10,(j+1)*tau/10
                v = Vector((s*1.12,y,.59))
                p = v+Vector((0,.62*cos(a),.62*sin(a)))
                beam(v,p,.065,honey)
                beam(p,v+Vector((0,.62*cos(b),.62*sin(b))),.13,slate if name=='Minecart' else dark)
            box(1.14*s,y,.59,.22,.21,.21,gold)
    if name=='Wagon':
        for j in range(8):
            a,b = j*pi/8,(j+1)*pi/8
            beam((1.12*cos(a),0,1.57+1.27*sin(a)),(1.12*cos(b),0,1.57+1.27*sin(b)),3.53,milk if j%3 else chalk,.1)
    save(name)
for s in (-1,1):
    beam((s*2,0,0),(0,0,3),4.4,'ca8742' if s>0 else 'dfac59',.17)
    beam((s*2,-2.27,-.11),(0,-2.27,3),.16,dark)
box(0,0,3,.19,5,.18,dark)
save('Tent')
for s in (-1,1):
    for i in range(7):
        y = (i-3)*1.51
        k = 1-abs(i-3)*.14
        beam((0,y,0),(s*2.34*k,y,1.28),.3,dark)
        beam((s*2.34*k,y,1.28),(s*3.39*k,y,3.76+sin(i)),.31,wood)
        if i<6:
            for j in range((i*3+int(s))%7+2):
                k2 = 1-abs(i-2)*.14
                beam((s*(2.1+j*.16)*k,y,.86+j*.34),(s*(2.1+j*.16)*k2,y+1.51,.86+j*.34),.2,honey if j%3 else wood,.33)
beam((0,0,-.8),(2.14,-1,9.73),.41,dark)
beam((-2.32,-1,7.53),(6,-1,6.63),.21,wood)
for j in range(6):
    box(-1.51+j*.54,-1,6.43-.13*j,.55,.09,1.77+sin(2*j),milk)
save('Wreck')
loft(0,0,[(-.6,2.85),(7.5,1.78),(8.68,2.01)],milk,10)
loft(0,0,[(8.52,2.67),(11,.18)],red,10)
beam((0,-2,5.92),(0,-3.21,5.92),.5,dark)
for j in range(4):
    a = j*pi/2+.49
    x,z = sin(a),cos(a)
    beam((0,-3,5.92),(x*5,-3,5.92+z*5),.2,dark)
    for t in (2,2.65,3.3,3.95,4.6):
        beam((x*t,-3,5.92+z*t),(x*t+z*1.3,-3,5.92+z*t-x*1.3),.12,honey,.56)
save('Mill')
for s in (-1,1):
    box(2.26*s,0,1.77,.44,.49,5.12,dark)
    beam((s*2.22,0,2.7),(s*1.14,0,4.07),.3,wood)
    box(2.33*s,0,.13,.84,.83,1.35,stone)
box(0,0,4.16,5.65,1.16,.55,honey)
box(1.84,-.64,3.35,.17,.22,1.66,dark)
box(1.84,-.67,2.78,.44,.46,.58,gold)
save('Frame')
for s in (-1,1):
    for y in (-1.94,1.94):
        box(s*1.68,y,-4.21,.32,.31,8.39,dark)
        beam((s*1.68,y,-.55),(s*1.68,-y,-6.66),.29,wood)
    box(s*1.68,0,-.32,.42,4.1,.38,dark)
    box(s*.81,0,.05,.12,4,.13,slate)
for j in range(10):
    box(0,j*.4-1.8,-.11,4,.38,.2,honey if j%3 else wood)
save('Trestle')
for i in range(10):
    a,b = tau*i/10,tau*(i+1)/10
    for t in (1,2,3,4):
        beam((t*sin(a),0,4+t*cos(a)),(t*sin(b),0,4+t*cos(b)),.052,'e5e6db')
    beam((0,0,4),(sin(a)*4.56,0,4+cos(a)*4.56),.073,'d6d6dc')
save('Web')


# Waterfront, public spaces and isolated landmarks
for j in range(10):
    box(0,.52*j-2.34,-.1,5.11,.5,.18,honey if j%3 else wood)
for s in (-1,1):
    for y in (-1.9,1.9):
        loft(s*2.35,y,[(-5,.26),(.76,.19)],dark,7)
        loft(s*2.35,y,[(.5,.23),(.62,.23)],chalk,7)
    box(s*2,0,-.33,.25,5.21,.38,dark)
save('Pier')
for z0,z1,a,b,c in [(-2,1.4,3.8,3.4,slate),(1.4,6,3.46,2.77,milk),(6,9,2.79,2.36,clay),
                     (9,13,2.37,2.08,milk),(13,14,2.15,3.05,slate),(14,14.4,3.04,3.04,dark),
                     (14.4,16.9,1.73,1.75,'ffd356'),(16.9,17.41,2.31,2.42,slate),(17.41,19.5,2.47,.1,red)]:
    loft(0,0,[(z0,a),(z1,b)],c,10)
for j in range(10):
    x,y=cos(j*tau/10),sin(j*tau/10)
    box(x*1.78,y*1.78,15.65,.21,.21,2.62,dark)
    box(x*2.84,y*2.84,14.86,.13,.13,1.11,slate)
    beam((x*2.84,y*2.84,15.33),(cos((j+1)*tau/10)*2.84,sin((j+1)*tau/10)*2.84,15.33),.13,dark)
save('Beacon')
box(0,0,1.48,.21,.22,3.67,dark)
beam((0,0,2.41),(.84,0,3.19),.13,honey)
box(.45,0,3.2,1.48,.18,.19,wood)
box(.89,0,2.65,.34,.34,.62,'ffcb4b')
loft(.89,0,[(2.94,.39),(3.16,.19)],slate,4,pi/4)
box(.89,0,2.34,.44,.44,.12,dark)
save('Lantern')
for j in range(6):
    x,y=cos(j*2.4),sin(j*2.4)
    crown(x,y,.37,.87,[leaf,moss,'4e7939'][j%3])
save('Hedge')
for s in (-1,1):
    box(1.7*s,0,1.53,.16,.17,3.52,dark)
    box(1.7*s,-.94,1.29,.16,.16,2.94,dark)
box(0,-.41,.46,3.48,1.23,.99,wood)
for j in range(8):
    beam((.51*j-1.785,.55,3.49),(.51*j-1.785,-1.59,2.47),.51,red if j%2 else milk,.14)
    box(.51*j-1.785,-1.59,2.32,.51,.14,.33,clay if j%2 else chalk)
    for k in range(3):
        crown(.41*j-1.48,-k*.32,1.08,.24,[clay,gold,moss][j%3])
save('Market')
for j in range(8):
    x=cos(j*pi/4)*1.75
    y=sin(j*pi/4)*1.75
    loft(x,y,[(-.33,.77),(.49,.74),(.63,.65)],stone,6)
    box(x*.88,y*.88,.82,.22,.21,.37,slate)
loft(0,0,[(.13,1.55),(.41,1.55)],'52b5bc')
save('Well')
for color,name in [('30283c','Fissure'),('9e8e60','Vent')]:
    loft(0,0,[(-2,4.7),(.38,4.4),(.66,3.4)],color,9)
    loft(0,0,[(.66,3.34),(.74,3.32)],'ff6419' if name=='Fissure' else '68d8c3',10)
    for j in range(9):
        x,y=cos(j*tau/9),sin(j*tau/9)
        loft(4*x,4*y,[(-1,1.48),(.82,1.14),(.95+sin(j)*.42+.59,.92)],color,5)
    if name=='Vent':
        for j in range(5):
            x,y=cos(j*2.42),sin(j*2.42)
            loft(.3*x,.3*y,[(.64,.42),(1.56,.31),(3.4+sin(j)*1.4,.15,x*.78,y*.78)],'a6e7dc',6)
    save(name)
for j in range(4):
    x,y=cos(j*2.4)*1.4,sin(j*2.4)*1.4
    h=[9.4,5.32,7.23,3.5][j]
    loft(x,y,[(-2,1.43),(1,1.22),(h-.68,.89,x*.51,y*.51),(h,.59,x*.51,y*.51)],'403949' if j%2 else '363443',6)
    loft(x,y,[(h-.1,.65,x*.51,y*.51),(h+.26,.57,x*.51,y*.51)],'65505a',6)
save('Crag')
for j in range(6):
    for k in range([4,3,2,1,1,2][j]):
        box((j-2.5)*1.29+(k%2)*.53,0,k*.73+.29,1.24,1.12,.71,[stone,slate,'787261'][j%3])
    crown(j-2.5,-.51,.22,.43,moss)
save('Rubble')
for s in (-1,1):
    beam((s*2.11,-.8,-.4),(s*2.11,-.8,3.4),.27,dark)
    beam((s*2.11,.8,-.4),(s*2.11,.8,3.4),.27,dark)
    box(s*2.11,0,3.18,.32,2.63,.37,wood)
    beam((s*2.05,0,1.21),(s*.43,0,3.2),.23,wood)
beam((-2.54,0,3.54),(2.54,0,3.54),.53,wood)
for j in range(6):
    box(0,0,.39+j*.4,3.96,.28,.36,honey if j%2 else wood)
for x in (-1.48,1.48):
    box(x,-.25,1.49,.21,.14,2.56,slate)
save('Sluice')

scene['scale_note'] = 'Metres. Move any object by its base. Gallery spacing is ignored by the island.'
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'Aldmere.blend'),compress=True)
(HERE/'kit.json').write_text(json.dumps(kit,separators=(',',':'))+'\n')
print('Aldmere', len(kit), 'ground-pivot meshes')
