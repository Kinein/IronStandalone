# Aldmere · Male Goblin 04

[Open in Blender](Goblin-Male-04.blend) · [Iteration 03](../Iteration-03/README.md) · [Turnaround](../../Concepts/Poses/v6/Goblin-Male.png) · [Portrait study](../../Concepts/Poses/v6/Goblin-Male-Face.png)

The file opens in Material Preview at **frame 17**. The goblin faces −Y with both soles on Z = 0. His provisional comparison height is 1.88 m. See **START HERE** in Blender for the scene controls.

## What changed

- **Canines** rise from the lower lip and curve outward, changing the tooth direction in the v6 portrait. Use **Portrait** and **Nose and chin** to check the smile from two angles. The teeth have their own editable mesh. They follow the head with the closed smile. There is no separate jaw control.
- **Hands** have a cupped palm, staggered knuckles, a more opposed thumb and rounded finger pads. Compare the spread fingers at frame 17 with the curled pose at frame 41.
- **Legs and feet** have more defined kneecaps, calves, ankle bones and arches. Each toe has a shaped pad and a painted nail. Both feet still meet the ground at the heels and forefoot.

Iteration 04 keeps the topology, UV layout, joint hierarchy and skin weights from Iteration 03. The body, head, ears, lips and limbs form one connected surface. Separate meshes keep the brows, eyes, lids and lower canines editable. The five meshes total **9,999 vertices, 10,318 faces and 19,962 triangles**. They share one opaque material. The armature has 47 deform bones and uses at most three weights per vertex.

## Compare and edit

At frame 17, turn on viewport overlays and enable one reference collection in the Outliner. Choose **06 Drawing overlays** for orthographic Front, Right and Back views or **07 Portrait overlays** for Front and Right. Both drawings are packed in the file.

The bind pose has **4,927 mirrored vertex pairs** and **145 centerline vertices**. Mesh and armature editing use X Mirror. Sculpting uses X symmetry. The rig has 21 pairs with Blender's `.L` and `.R` endings. Weights, triangle diagonals and the **Blink** shape key also mirror across X.

The **Glaze** UV map reuses the same texels on both sides of the head, torso and limbs. The hips have one continuous island. Keep X symmetry off in Texture Paint to preserve the single spiral on his left hip. Edit **Sun ochre**, the packed 4096 × 4096 color texture. It includes the red briefs, hem, band, studs and spiral. Use the **Painted briefs** camera for a close view.

## Pose and inspect

Reveal **Goblin / pose** in **04 Skeleton**, enable overlays and enter Pose Mode. Each finger has three joints. Duplicate the active action before changing it. The eyelids use **Blink** on **05 Lids**. The smile and gaze are fixed.

| Frame at 24 fps | Pose |
| --- | --- |
| 17 | Symmetric T-pose and bind pose |
| 41 | Relaxed stance with a slight head tilt and curled fingers. Use the **Standing** camera. |
| 49–50 | Closed eyelids |
| 54–59 | Relaxed stance with eyes open |
| 81 | Return to the T-pose |

## Export a single skinned GLB

1. Work in a disposable copy at frame 17. To keep the existing runtime joint names, run these two lines in Blender's Python Console before joining. The twelve arm and leg bones carry the original names in `game_joint`.

   ```python
   rig = next(o for o in bpy.context.scene.objects if o.type == 'ARMATURE')
   for b in list(rig.data.bones): b.name = b.get('game_joint', b.name)
   ```

2. Select all five meshes in Object Mode. Make **05 Lids** active and join to retain its animated shape key. Select the joined mesh and armature together.
3. Export glTF Binary with **Selected Objects**, **Active Actions** and the playback range. Sample every frame, slide the clip to zero and include skinning, normals, UVs, materials, shape keys and morph normals. Use **Stand at ease** as the merged clip name.

The test GLB uses one skin, one mesh primitive, one material and one embedded image. Joint names, order, parents and inverse bind matrices match the Iteration 03 export. Blender reimport and Three.js r170's GLTFLoader reproduced all 65 frames within 0.024 mm of the editable model.
