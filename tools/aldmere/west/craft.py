"""Shared workshop for the West route. Author in metres, +Y up, +Z at the front."""
from contextlib import contextmanager
from math import atan2, cos, sin, sqrt, pi, tau, radians, hypot
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V

# Use Field Walks' transforms, palette painting, contact shading and grain atlas.
import build as b
from build import (at, plank, beam, loft, rod, oval, chain, diamond, polygon,
                   relief, pick, rand, rgb, variation)
import studies
from studies import WOOD, STONE, LIME, BARK

HERE = Path(__file__).resolve().parent
PROJECT = HERE.parents[2]
REVIEWS = PROJECT / 'local-specs' / 'west-route'
TIMBER = ('764025','84462a','874629','64371f','904f2d','9a5831')
BOARDS = ('bc6b35','bb763f','a25b33','ae6339','c78149','a96031')
SLATES = ('706766','79726f','81796e','8a806e','887c70','6a6569')
CHALK = ('eacd97','f6e2b9','ffebb8','e9c79e','f2ce9b')
CLAY = ('a63c23','cb542a','d95b2a','bb4426','cc4c21','e77037','bf4726')
BLUE = ('24676a','337878','388588','3f888d','508d83','206468','28656e')
INDIGO = ('3d5eb1','324790','455eb7','5787ce','2f4d94')
MOSS = ('6e902c','84a432','98b538','9fb634','759227','526e25')
GOLD, CREAM, DARK, BRONZE = 'edb252','fff1c8','44251e','905028'
IRON, STEEL, INK = '413b40','777471','1e202b'
SILVER = 'c7f7ee'
assets = {}
mats = {}
groups = {}
offsets = {}
surfaces = []
treatments = []
HOLLOW = 'Greenhollow'
SILK = 'Silkwood'
DEEP = 'Deepwood'
SHARED = 'Wayside'
zones = [HOLLOW, SILK, DEEP, SHARED]


def prepare(gallery):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    b.material = bpy.data.materials.new('West | Corner paint')
    b.material.use_nodes = True
    tree = b.material.node_tree
    paint = tree.nodes.new('ShaderNodeVertexColor')
    paint.layer_name = 'Paint'
    paint.location = (-430,144)
    bsdf = next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED')
    bsdf.inputs['Roughness'].default_value = .86
    tree.links.new(paint.outputs[0],bsdf.inputs['Base Color'])
    b.material = studies.painted_material()
    mats['paint'] = b.material
    for name,metal,rough,light in [('iron',.56,.42,0),('copper',.67,.31,0),('glow',0,.28,2.5),('linen',0,.87,0),
                                    ('silk',.04,.45,0),('thread',.12,.34,.54),('water',.27,.23,.09)]:
        m = b.material.copy()
        m.name = 'West | '+name.title()
        tree = m.node_tree
        bs = next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED')
        bs.inputs['Metallic'].default_value = metal
        bs.inputs['Roughness'].default_value = rough
        if name == 'silk':
            bs.inputs['Sheen Weight'].default_value = .26
        if light:
            vc = next(n for n in tree.nodes if n.type=='VERTEX_COLOR')
            tree.links.new(vc.outputs[0],bs.inputs['Emission Color'])
            bs.inputs['Emission Strength'].default_value = light
        mats[name] = m
    sc = bpy.context.scene
    sc.name = gallery
    sc.unit_settings.system = 'METRIC'
    for i,zone in enumerate(zones):
        groups[zone]=bpy.data.collections.new(f'{i+1:02} · {zone}')
        sc.collection.children.link(groups[zone])
        offsets[zone]=0
    return sc


@contextmanager
def finish(kind=None, surface=None):
    start = len(b.faces)
    yield
    if kind is not None:
        surfaces.append((start,len(b.faces),kind))
    if surface:
        treatments.append((start,len(b.faces),surface))


@contextmanager
def asset(name, zone, description, kind=WOOD, occlusion=.22):
    """The same physical origin is used in the library and every scene."""
    if name in assets:
        raise ValueError('Duplicate asset '+name)
    surfaces.clear()
    treatments.clear()
    b.collection = groups[zone]
    with variation('Western route · '+name), b.model(name,ao=occlusion):
        yield
    obj = bpy.data.objects[name]
    mesh = obj.data
    swatches = [kind]*len(mesh.polygons)
    for start,end,k in surfaces:
        swatches[start:end]=[k]*(end-start)
    studies.unwrap(obj,swatches)
    indexes = {}
    for start,end,m in treatments:
        if m not in indexes:
            indexes[m] = len(mesh.materials)
            mesh.materials.append(mats[m])
        for i in range(start,end):
            mesh.polygons[i].material_index = indexes[m]
            if m in ('linen','silk','glow','thread','water'):
                # Thin folded surfaces occlude their own centre samples.
                # Keep the painted folds, let the renderer cast their shadows.
                paint=mesh.color_attributes['Paint'].data
                for j in mesh.polygons[i].loop_indices:
                    paint[j].color_srgb=(*b.colors[i],1)
    # Materials use corner colours. The viewport defaults to that same layer.
    obj['region']=zone
    obj['socket']=description
    obj['dimensions_in']='metres'
    # A radial profile can sweep in either direction. Orient separate
    # closed parts consistently without losing corner paint or UV seams.
    bm=bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    obj.asset_mark()
    obj.asset_data.description=description
    for tag in ('Aldmere',zone,'Scenery'):
        obj.asset_data.tags.new(tag)
    i = offsets[zone]
    obj.location = ((i%6-2.5)*14, zones.index(zone)*72+(i//6)*17, 0)
    offsets[zone]+=1
    assets[name]=obj


def lathe(c,x,z,rings,n=12,phase=0):
    loft(c,[(x,y,z,r,r) for y,r in rings],n,phase=phase)


def hoop(c,x,y,z,r,d,h=None,n=20):
    """Closed swept rectangular section, in the horizontal plane."""
    h=h or d
    b.lookup.clear()
    def row(u):
        return [(x+cos(u)*(r+s),y+t,z+sin(u)*(r+s))
                for s,t in ((-d/2,-h/2),(d/2,-h/2),(d/2,h/2),(-d/2,h/2))]
    first=last=row(0)
    for i in range(n):
        nxt=row((i+1)*tau/n) if i+1<n else first
        b.join(c,last,nxt,.055,False)
        last=nxt


def strip(c,grid,depth,shade=.04):
    """Shell with stitched boundary. Row cross column winding faces away from depth."""
    b.lookup.clear()
    h,w=len(grid),len(grid[0])
    shift=V(depth)
    layers=[[[V(p) for p in row] for row in grid],
            [[V(p)+shift for p in row] for row in grid]]
    # Reverse the grids together when the requested depth is on the other side.
    a=layers[0]
    if (a[0][1]-a[0][0]).cross(a[1][0]-a[0][0]).dot(shift)>0:
        for layer in layers:
            for row in layer:
                row.reverse()
    for i in range(1,h):
        for j in range(1,w):
            for side,L in enumerate(layers):
                quad=(L[i-1][j-1],L[i-1][j],L[i][j],L[i][j-1])
                col=c(i,j) if callable(c) else c
                polygon(rgb(col,rand(1-shade,1+shade)*(.87 if side else 1)),*(quad[::-1] if side else quad))
    def border(L):
        return L[0]+[L[i][-1] for i in range(1,h-1)]+L[-1][::-1]+[L[i][0] for i in range(h-2,0,-1)]
    b.join(rgb(c(1,1) if callable(c) else c,.8),border(layers[1]),border(layers[0]),cap=False)


def pin(x,y,z,r=.028,c=STEEL):
    rod(c,(x,y,z-.007),(x,y,z+.016),r,r*.83,6)


def flagstone(x,y,z,r,d,h,c=None,n=7):
    with finish(STONE):
        loft(c or pick(SLATES),[(x,y-h*.85,z,r*.86,d*.87),(x,y-h*.33,z,r,d),
             (x,y,z,r*.92,d*.91),(x,y+.035,z,r*.78,d*.81)],n,.104,rand(-1,1))


def ridge(p,q,h,k,c):
    """Straight sloping plank in the XY plane with an explicit run and depth."""
    a,d=V(p),V(q)
    m=a.lerp(d,.5)
    with at(*m,roll=atan2(d.y-a.y,d.x-a.x)):
        plank(c,0,0,0,(a-d).length,h,k,min(.024,h*.14))


def quilt(colors,front,back):
    """Stitch a curved shell with varying thickness. Rows run from hem to ridge."""
    b.lookup.clear()
    height,width=len(front),len(front[0])
    for i in range(height-1):
        for j in range(width-1):
            c=colors(i,j) if callable(colors) else colors
            for elem,row in enumerate((front,back)):
                quad=(row[i][j],row[i][j+1],row[i+1][j+1],row[i+1][j])
                polygon(rgb(c,rand(.972,1.025)*(.85 if elem else 1)),*(quad[::-1] if elem else quad))
    def border(L):
        return L[0]+[L[i][-1] for i in range(1,height-1)]+L[-1][::-1]+[L[i][0] for i in range(height-2,0,-1)]
    b.join(rgb(colors(0,0) if callable(colors) else colors,.72),border(back),border(front),cap=False)


def cable(c,pts,r=.012,n=5):
    chain(c,pts,[r]*len(pts),n)


def posts(c,a,d,start,end=None,n=7):
    """Slightly flared foot and head on a long timber."""
    a,d=V(a),V(d)
    end=end or start
    chain(c,[a,a.lerp(d,.13),a.lerp(d,.82),d],[start*1.1,start,end,end*1.08],n)


def cedar(x,y,z,scale=1,c='365837'):
    with at(x,y,z,scale=scale):
        plank(c,0,.196,0,.03,.365,.017)
        for j in range(3):
            r=.141-.025*j
            v=.094+.101*j
            relief(c,[(-r,v),(0,v+.046),(r,v),(0,v+.19)],0,.019)


def lamp(x,y,z,scale=1):
    """Top loop locates the suspension point."""
    with at(x,y,z,scale=scale):
        with finish(surface='iron'):
            with at(y=-.053,pitch=pi/2):
                hoop(IRON,0,0,0,.057,.014,.017,9)
            lathe(IRON,0,0,[(-.527,.044),(-.49,.14),(-.452,.155),(-.42,.12)],8)
            lathe('603726',0,0,[(-.211,.172),(-.186,.18),(-.108,.06),(-.1,.017)],8)
            for i in range(0,8,2):
                with at(yaw=i*pi/4+.36):
                    rod(DARK,(0,-.466,.125),(0,-.205,.143),.014,n=5)
            hoop('cc7831',0,-.2,0,.16,.031,.023,8)
        with finish(surface='glow'):
            lathe('ffbf4a',0,0,[(-.45,.107),(-.37,.124),(-.25,.134),(-.208,.12)],8)


def scallop(x,y,z,s=1,c='efca73'):
    """Iron corner fitting with hammered tacks on the +Z side."""
    with at(x,y,z,scale=s):
        with finish(surface='iron'):
            relief(IRON,[(-.071,-.1),(.071,-.1),(.091,.077),(.05,.13),(-.044,.13),(-.08,.078)],0,.028)
            pin(0,.067,.017,.024,c)
            pin(0,-.045,.017,.02,c)


def rope_coil(x,y,z,scale=1):
    with at(x,y,z,scale=scale):
        path=[]
        for j in range(69):
            a=j*tau/15
            r=.178+j*.0024
            path.append((r*cos(a),.019+.019*sin(a*.33)+j*.00076,.68*r*sin(a)))
        path += [(-.39,.024,-.084),(-.49,.021,.063),(-.518,.019,.232)]
        cable('d6a05c',path,.024)
