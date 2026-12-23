"""Bake the concept sheet's four painted surfaces into a shared detail map."""
from pathlib import Path
import bpy

# Run separately from the geometry generator. Save the neutral modulation in
# sRGB so GLB base color, Blender and the game can multiply the same tint.
directory = Path(__file__).parent / "concepts"
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 1
bpy.ops.mesh.primitive_plane_add()
mat = bpy.data.materials.new("Paint · bake")
mat.use_nodes = True
bpy.context.object.data.materials.append(mat)
nodes = mat.node_tree.nodes
link = mat.node_tree.links.new
art = nodes.new("ShaderNodeTexImage")
art.image = bpy.data.images.load(str(directory / 'materials.png'))
art.image.colorspace_settings.name = 'Non-Color'
uv = nodes.new("ShaderNodeTexCoord")
split = nodes.new("ShaderNodeSeparateXYZ")
link(uv.outputs["UV"], split.inputs[0])
gray = nodes.new("ShaderNodeRGBToBW")
link(art.outputs[0], gray.inputs[0])

def calc(op, a, b):
    node = nodes.new('ShaderNodeMath')
    node.operation = op
    for socket, val in zip(node.inputs, (a, b)):
        if isinstance(val, float):
            socket.default_value = val
        else:
            link(val, socket)
    return node.outputs[0]

right = calc("GREATER_THAN", split.outputs[0], .5)
top = calc("GREATER_THAN", split.outputs[1], .5)
lower = calc("ADD", .50, calc("MULTIPLY", right, -.184))
upper = calc("ADD", .434, calc("MULTIPLY", right, .414))
average = calc("ADD", lower, calc("MULTIPLY", top, calc("SUBTRACT", upper, lower)))
gain = calc("MULTIPLY", calc("SUBTRACT", gray.outputs[0], average), 1.64)
level = calc("MAXIMUM", .24, calc("ADD", gain, .73))
emit = nodes.new("ShaderNodeEmission")
link(level, emit.inputs[0])
link(emit.outputs[0], nodes.get("Material Output").inputs[0])
target = nodes.new("ShaderNodeTexImage")
target.image = bpy.data.images.new("Aldmere · brushwork", 1254, 1254, alpha=False)
nodes.active = target
bpy.ops.object.bake(type="EMIT", margin=0)
target.image.file_format = "JPEG"
target.image.filepath_raw = str(directory / "brushwork.jpg")
target.image.save(quality=94)
