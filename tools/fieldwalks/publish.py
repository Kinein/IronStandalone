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

    atlas = None
    graph = bpy.context.evaluated_depsgraph_get()
    for obj in sorted(bpy.context.scene.objects, key=lambda o: o.name):
        if obj.type != 'MESH' or obj.hide_render:
            continue
        ev = obj.evaluated_get(graph)
        mesh = ev.data
        paint = mesh.color_attributes['Paint']
        uv = mesh.uv_layers.get("Brushwork")
        texcoords = []
        if uv and atlas is None:
            nodes = mesh.materials[0].node_tree.nodes
            image = next(node.image for node in nodes if node.type == 'TEX_IMAGE')
            atlas = image.packed_file.data
        coords = []
        colors = []
        indices = []
        known = {}
        for face in mesh.loop_triangles:
            if face.area < 1e-10:
                raise ValueError(f"Zero area in {obj.name} face {face.polygon_index}")
            for idx, loop in zip(face.vertices, face.loops):
                color = tuple(floor(min(1, max(0, v))*65535+.5) for v in paint.data[loop].color)
                if uv:
                    u,v = uv.data[loop].uv
                    st = (round(65535*u),round(65535*(1-v)))
                key = (idx, color, st if uv else None)
                if key not in known:
                    known[key] = len(coords)
                    x,y,z = ev.matrix_world.to_3x3() @ mesh.vertices[idx].co
                    coords.append(tuple(round(v,5) for v in (x,z,-y)))
                    colors.append(color)
                    if uv: texcoords.append(st)
                indices.append((known[key],))
        wide = len(coords) >= 65536
        pos = attribute(coords, '3f', 5126, 'VEC3', min=list(map(min,zip(*coords))), max=list(map(max,zip(*coords))))
        col = attribute(colors, '4H', 5123, 'VEC4', normalized=True)
        tri = attribute(indices, 'I' if wide else 'H', 5125 if wide else 5123, 'SCALAR')
        prim = dict(attributes=dict(POSITION=pos, COLOR_0=col), indices=tri, material=0)
        if uv:
            prim["attributes"]["TEXCOORD_0"] = attribute(texcoords,"2H",5123,"VEC2",normalized=True)
            prim["material"] = 1
        x,y,z = ev.matrix_world.translation
        doc['scenes'][0]['nodes'].append(len(doc['nodes']))
        doc['nodes'].append(dict(name=obj.name, translation=[x,z,-y], mesh=len(doc['meshes'])))
        doc['meshes'].append(dict(name=obj.name,primitives=[prim]))
        print(obj.name,len(indices)//3,len(coords))
    data.extend(b'\0' * (-len(data)%4))
    if atlas is not None:
        doc["images"] = [dict(bufferView=len(doc["bufferViews"]), mimeType="image/jpeg")]
        doc["textures"] = [dict(source=0)]
        doc["bufferViews"].append(dict(buffer=0,byteOffset=len(data),byteLength=len(atlas)))
        data.extend(atlas)
        data.extend(b'\0' * (-len(data)%4))
        doc["materials"].append(dict(name="Brushwork",doubleSided=True,
            pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.84,baseColorTexture=dict(index=0))))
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
    text=text[:start]+payload+text[text.index('</script>',start):]
    for name,file,mime in [
            ("fieldCloud","clouds-study.jpg","jpeg"),
            ("fieldPaving","causeway.jpg","jpeg"),
            ("fieldFoliage","leafwork.png","png")]:
        marker=f'const {name}="data:image/{mime};base64,'
        image=(ROOT/'tools/fieldwalks/concepts'/file).read_bytes()
        offset=text.index(marker)+len(marker)
        text=text[:offset]+base64.b64encode(image).decode()+text[text.index('"',offset):]
    page.write_text(text)
    print("Published",len(glb),"bytes,",len(payload),"inline")


if __name__ == "__main__":
    publish()
