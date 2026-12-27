# Aldmere · Male Goblin 05

[Open in Blender](Goblin-Male-05.blend) · [Iteration 04](../Iteration-04/README.md) · [Turnaround](../../Concepts/Poses/v6/Goblin-Male.png) · [Portrait study](../../Concepts/Poses/v6/Goblin-Male-Face.png)

The file opens in Material Preview at **frame 17**. The goblin faces −Y with both soles on Z = 0. His provisional comparison height is 1.88 m. See **START HERE** in Blender for the scene controls.

## Inspect the lower jaw

Use the **Lower jaw** camera at frame 17 for a close view of the lip and canines. Switch to **Nose and chin** for the profile or **Portrait** to see how the underbite reads across the whole face.

The lower lip now projects past the upper lip and curves in front of the roots of both canines. The teeth emerge inside the smile, leaving each corner visible. The lip rolls into a shallow crease above the chin. The packed texture follows the new folds and the contact between the lip and the teeth.

**06 Lower canines** is a separate editable mesh. The teeth and the closed smile follow the head. There is no separate jaw control. Through all 65 frames of the action, the two roots stay inside the lower jaw and the crowns clear the upper lip.

Iteration 05 keeps the topology, UV layout, joint hierarchy and skin weights from Iteration 04. The body, head, ears, lips and limbs form one connected surface. Separate meshes keep the brows, eyes, lids and lower canines editable. The five meshes total **9,999 vertices, 10,318 faces and 19,962 triangles**. They share one opaque material. The armature has 47 deform bones and uses at most three weights per vertex.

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

The test GLB uses one skin, one mesh primitive, one material and one embedded image. Joint names, order, parents and inverse bind matrices match the Iteration 04 export. Blender reimport and Three.js r170's GLTFLoader reproduced all 65 frames within 0.024 mm of the editable model.
