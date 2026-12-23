"""Pack Blender's evaluated triangle corners as a vertex-painted GLB, also usable from file://."""
import base64
import gzip
import json
import struct
from math import floor
from pathlib import Path
import bpy

ROOT = Path(__file__).resolve().parents[2]


def pack_glb():
    data = bytearray()
    doc = dict(asset=dict(version="2.0", generator="Aldmere • field walks / Blender"),
               scene=0, scenes=[dict(nodes=[])], nodes=[], meshes=[], accessors=[], bufferViews=[],
               materials=[dict(name="Paint", doubleSided=True, pbrMetallicRoughness=dict(metallicFactor=0))])

    def attribute(rows, fmt, component, shape, **extra):
        data.extend(b'\0' * (-len(data) % 4))
        start = len(data)
        pack = struct.Struct('<' + fmt).pack
        for row in rows:
            data.extend(pack(*row))
        doc['accessors'].append(dict(bufferView=len(doc['bufferViews']), componentType=component,
                                     count=len(rows), type=shape, **extra))
        doc['bufferViews'].append(dict(buffer=0, byteLength=len(data)-start, byteOffset=start))
        return len(doc['accessors'])-1

    graph = bpy.context.evaluated_depsgraph_get()
    for obj in sorted(bpy.context.scene.objects, key=lambda o: o.name):
        if obj.type != 'MESH' or obj.hide_render:
            continue
        ev = obj.evaluated_get(graph)
        mesh = ev.data
        paint = mesh.color_attributes['Paint']
        coords = []
        colors = []
        indices = []
        known = {}
        for face in mesh.loop_triangles:
            if face.area < 1e-10:
                raise ValueError(f"Zero area in {obj.name} face {face.polygon_index}")
            for idx, loop in zip(face.vertices, face.loops):
                color = tuple(floor(min(1, max(0, v))*65535+.5) for v in paint.data[loop].color)
                key = (idx, color)
                if key not in known:
                    known[key] = len(coords)
                    x,y,z = ev.matrix_world.to_3x3() @ mesh.vertices[idx].co
                    coords.append(tuple(round(v,5) for v in (x,z,-y)))
                    colors.append(color)
                indices.append((known[key],))
        assert len(coords) < 65536
        pos = attribute(coords, '3f', 5126, 'VEC3', min=list(map(min,zip(*coords))), max=list(map(max,zip(*coords))))
        col = attribute(colors, '4H', 5123, 'VEC4', normalized=True)
        tri = attribute(indices, 'H', 5123, 'SCALAR')
        prim = dict(attributes=dict(POSITION=pos, COLOR_0=col), indices=tri, material=0)
        x,y,z = ev.matrix_world.translation
        doc['scenes'][0]['nodes'].append(len(doc['nodes']))
        doc['nodes'].append(dict(name=obj.name, translation=[x,z,-y], mesh=len(doc['meshes'])))
        doc['meshes'].append(dict(name=obj.name,primitives=[prim]))
        print(obj.name,len(indices)//3,len(coords))
    data.extend(b'\0' * (-len(data)%4))
    doc['buffers']=[dict(byteLength=len(data))]
    header=json.dumps(doc,separators=(',',':')).encode()
    header+=b' ' * (-len(header)%4)
    return (struct.pack('<4s4I',b'glTF',2,28+len(header)+len(data),len(header),0x4E4F534A)+header+
            struct.pack('<2I',len(data),0x004E4942)+data)


def publish():
    glb=pack_glb()
    (ROOT/'assets/field-walks.glb').write_bytes(glb)
    payload=base64.b64encode(gzip.compress(glb,compresslevel=7,mtime=0)).decode()
    page=ROOT/'index.html'
    text=page.read_text()
    tag='<script id="field-walks" type="application/octet-stream">'
    if tag not in text:
        text=text.replace('<script type="module">',tag+'</script>\n<script type="module">',1)
    start=text.index(tag)+len(tag)
    page.write_text(text[:start]+payload+text[text.index('</script>',start):])
    print("Published",len(glb),"bytes,",len(payload),"inline")


if __name__ == "__main__":
    publish()
