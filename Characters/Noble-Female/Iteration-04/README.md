# Noble · Female · 04

[Open in Blender](Noble-Female-04.blend) · [Compare with the v8 drawing](Reference.png) · [Compare 03 and 04](Changes.png) · [Compare in clay](Clay.png)

The top row shows the front and the bottom row shows the profile. The right column is always 04. On the left, the reference sheet shows the original drawing and the comparison sheets show [Iteration 03](../Iteration-03/README.md). Both models use the same head pose, cameras and lighting.

## What changed

- The eyes sit deeper under the brow. The lower lids wrap around the eyes, and the cheekbones catch light higher on the face. The eye bones moved with the globes. The lash line follows the new lid shape through a blink.
- The bridge flows into a rounder tip. The wings of the nose turn back into the cheeks. The lips meet in a gentler curve, with the corners slightly raised.
- The jaw runs in a longer line from the chin toward the earlobe. The ear geometry and attachment loops are unchanged.
- The eye material in this file keeps the [Noble blue palette](../../Noble/Shared/README.md) and adjusts the apparent pupil shape at oblique viewing angles. The shared library is unchanged. The drawing shows its original brown eyes.

[Front, three-quarter and profile](Head.png) · [Expressions](Gestures.png) · [Standing portrait](Portrait.png)

## Blender

The file opens at frame **17** with the chin raised 3.25°. Frame **1** is the neutral T-pose and **41** is the portrait. Use Material Preview or Rendered view. The START HERE text lists the controls and cameras.

The visible body keeps the 27,271 quads and 2,306 triangles from 03. The complete visible character evaluates to 77,189 triangles. To work on the alternate 42,766-quad sculpt, hide the visible body and enable collection **06**. Both meshes have the revised facial contours.

## Verification

Blender 5.3.1 checks cover mesh integrity, the 49-bone rig, normalized skin weights, garment clearance and self-intersection across the 121-frame pose sequence. Both meshes were tested at six strengths of each blink, smile and jaw control. A front visibility test confirmed that both eyes close fully. Export and in-engine shading remain untested.

The base mesh and rig come from [Iteration 03](../Iteration-03/README.md). The original body source was Body Male – Realistic in Human Base Meshes 1.4.1 by Blender Studio and community contributors, CC0.
