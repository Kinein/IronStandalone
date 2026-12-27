# Aldmere · Male Goblin 02

[Open in Blender](Goblin-Male-02.blend) · [Iteration 01](../Iteration-01/README.md) · [Turnaround](../../Concepts/Poses/v6/Goblin-Male.png) · [Portrait study](../../Concepts/Poses/v6/Goblin-Male-Face.png)

The file opens on **frame 17** in Material Preview. The goblin faces −Y with both soles on Z = 0. His 1.88 m height follows the project's provisional comparison scale.

## Inspect the model

The cheekbone flows into the temple and the jaw turns under the chin. Both ears connect directly to the head. Orbit the **Portrait** view toward **Nose and chin** to inspect the fold behind the cheek, the ear roots and the smiling profile. **Front**, **Profile** and **Back** frame the full T-pose.

The red briefs, bound leg openings, gold waistband discs and single spiral on his left hip are painted directly on the body. Use the **Painted briefs** camera or orbit the hips in Material Preview. Edit the packed **Sun ochre** image with the **Glaze** UV map. There is no separate garment mesh.

Both drawings are packed in the file. To compare silhouettes at frame 17, enable **06 Drawing overlays** in the Outliner and turn on viewport overlays. Use orthographic front, right or back view.

## Posing

Play the timeline at 24 fps. For a full view with the arms down, choose the **Standing** camera at frame 41.

| Frame | Pose |
| --- | --- |
| 17 | T-pose and bind pose |
| 41 | Relaxed stance with curled fingers |
| 49–50 | Closed eyelids |
| 54–59 | Relaxed stance with eyes open |
| 81 | Return to the T-pose |

Reveal **Goblin / pose** in **04 Skeleton**, enable overlays and enter Pose Mode. Each finger has three joints. The **Blink** shape key is on **05 Lids**. The gaze and smile are fixed. Duplicate the active action before changing the stance.

## Mesh and export

The body is one connected surface from the crown and ear tips to the fingers and toes. Five smaller meshes keep the brows, eyes, lids, smile and fangs editable. Together they have **9,990 vertices, 10,300 faces and 19,940 triangles**. They share one opaque material and a packed 4096 × 4096 color texture. The 47 deform bones use at most three weights per vertex.

For a single skinned GLB, work in a disposable copy at frame 17. Select the six meshes, make **05 Lids** active to keep its animated shape key and join them. Select the result and the armature. In the glTF exporter, use **Selected Objects**, **Active Actions** and the playback range with one sample per frame. Include skinning and shape keys and slide the clip to start at zero. Keep the studio and reference drawings out of the selection.

The test GLB has one skinned mesh with one primitive, one material, one embedded image and the **Stand at ease** clip. Blender reimport and Three.js skinning checks covered all 65 frames. The maximum position difference from the six source meshes was under 0.02 mm.
