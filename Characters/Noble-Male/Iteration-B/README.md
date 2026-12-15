# Male Noble · Iteration B

[Open B in Blender](Noble-Male-B.blend) · [A and B](A-vs-B.png) · [Face comparison](Faces.png) · [Human to Noble](Human-to-Noble.png)

B uses Blender Studio's male human mesh at its first multiresolution level. All 42,340 quads deform on the rig. The sculpt keeps the original loops around the eyes, mouth, hands and joints. The longer legs, narrower waist, raised cheekbones and swept ears follow the [approved concept](../../../local-specs/race-t-poses-v8/Noble-Male.png).

## Reviewing the two scenes

Use the scene selector at the top right of Blender. Each scene has its own timeline.

| Frame | 01 · Noble · B | 02 · Human to Noble |
| --- | --- | --- |
| 1 | [Neutral T-pose](Turnaround.png) | Human proportions |
| 41 | [Standing](Stance.png) with chin raised 4° and gaze lowered 2° | Halfway |
| 81 | Standing with a level head and eyes | Noble proportions |
| 121 | Return to the neutral T-pose | Ended at frame 81 |

The file opens on frame 41 of scene 01. Press **F12** for the [portrait](Portrait.png). The **START HERE** text in Blender lists the other cameras.

In scene 02, scrub frames 1–81 to isolate changes in shape. Both figures share a working height of 1.88 m and the original relaxed arm position. The human starting point includes slight toe clearance adjustments and wears the same colors, brows and clothing. The **Noble** shape key drives the eyes, brows and briefs. This scene is a separate reference. Edits here stay in this scene.

## Editing the character

In scene 01, return to frame 1 for modeling. The body retains the UV map and sculpt face sets. The skin shader uses vertex colors and a chest detail attribute. The pattern for the separate briefs is packed in the file.

- Enable viewport overlays and enter Pose Mode on **Noble / pose** in the skeleton collection. Duplicate or unlink the demonstration action before animating.
- The rig has 17 core bones, 30 finger segments and two eye bones. Shoulder shape keys follow the upper arm rotations. Check them again when introducing new poses.
- Open **Object Data Properties → Shape Keys** on the body for independent blinks. Select **Brow and features** to raise either brow.

Blender intersection checks covered the body and briefs on all 121 pose frames and 81 comparison frames. The scale is provisional. The model still needs game animation retargeting, movement tests and equipment fitting. It has no speech controls or simplified meshes for distance rendering.

## Source

**Body Male – Realistic** from [Human Base Meshes 1.4.1](https://mirror.blender.org/demo/asset-bundles/human-base-meshes/human-base-meshes-bundle-v1.4.1.zip), Blender Studio and community contributors, CC0. The sculpt, rig, materials and comparisons were made in Blender 5.3.1. [Iteration A](../Noble-Male.blend) remains available separately.
