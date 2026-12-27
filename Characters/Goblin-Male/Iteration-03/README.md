# Aldmere · Male Goblin 03

[Open in Blender](Goblin-Male-03.blend) · [Iteration 02](../Iteration-02/README.md) · [Turnaround](../../Concepts/Poses/v6/Goblin-Male.png) · [Portrait study](../../Concepts/Poses/v6/Goblin-Male-Face.png)

The file opens in Material Preview at **frame 17**. The goblin faces −Y, stands on Z = 0 and uses the project's provisional comparison height of 1.88 m. The **START HERE** text in Blender covers the views, rig and paint.

## Compare the model with the drawings

Use the **Portrait** camera for the three-quarter expression and **Nose and chin** for the profile. The lower lids follow the cheekbones, the two lips meet in a continuous smile, and the folds of both ears join the skull. The **Painted briefs** camera faces the spiral on his left hip.

At frame 17, turn on viewport overlays and enable one reference collection in the Outliner. Use **06 Drawing overlays** for orthographic Front, Right and Back views or **07 Portrait overlays** for Front and Right. Both v6 drawings are packed in the file. The model uses a common centerline for the two sides of the face and the tips of the ears. Small differences between the drawn sides remain visible in the overlays.

## Edit with symmetry

The bind pose has **4,927 mirrored vertex pairs** and **145 centerline vertices**. X Mirror is enabled for mesh and armature editing. Sculpting uses X symmetry. All 21 bone pairs use Blender's `.L` and `.R` endings for mirrored poses and weight painting. The skin weights, triangle diagonals and **Blink** shape key also mirror across X.

The **Glaze** UV map reuses the same texels for the two sides of the head, face, torso and limbs. The hips have their own continuous island so you can paint each side independently. Keep X symmetry off in Texture Paint. Edit **Sun ochre**, the packed 4096 × 4096 color texture. It includes the red briefs, bound edges, gold discs and a single spiral. There is no separate garment mesh.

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

The head, ears, lips, torso, hands and feet form one connected surface. Separate meshes keep the brows, eyes, lids and fangs editable. The five meshes total **9,999 vertices, 10,318 faces and 19,962 triangles**. They share one opaque material. The rig has 47 deform bones and uses at most three weights per vertex.

1. Work in a disposable copy at frame 17. To retain Iteration 02's runtime joint names, run these two lines in Blender's Python Console before joining. The twelve arm and leg bones carry the original names in `game_joint`.

   ```python
   rig = next(o for o in bpy.context.scene.objects if o.type == 'ARMATURE')
   for b in list(rig.data.bones): b.name = b.get('game_joint', b.name)
   ```

2. Select all five meshes in Object Mode. Make **05 Lids** active and join to retain its animated shape key. Select the joined mesh and armature together.
3. Export glTF Binary with **Selected Objects**, **Active Actions** and the playback range. Sample every frame, slide the clip to zero and include skinning, normals, UVs, materials, shape keys and morph normals. Use **Stand at ease** as the merged clip name.

The test GLB uses one skin, one mesh primitive, one material and one embedded image. The joint names, order, parents and inverse bind matrices match Iteration 02. Blender reimport and Three.js r170's standard GLTFLoader reproduced all 65 frames within 0.024 mm of the editable model.
