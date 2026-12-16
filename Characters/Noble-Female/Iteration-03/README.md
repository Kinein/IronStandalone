# Noble · Female · 03

[Open in Blender](Noble-Female-03.blend) · [Front comparison in clay](FrontClay.png) · [Compare with the v8 concept](Reference.png)

The front comparison puts [Iteration 02](../Iteration-02/README.md) on the left and 03 on the right. The [three angles in clay](Clay.png) and [color comparison](Changes.png) put 02 above 03. The camera, lighting and head pose match within each pair.

## Face

The forehead runs into a shallower brow ridge. The upper lid follows a single arch, and the lower lid blends into the cheek without a second ridge. The cheek continues past the mouth to a defined jaw angle. The lips meet in a shallow curve with lighter corners. The chin sits slightly farther back in profile.

Both body meshes have the new contours. The ears and their attachment loops retain the geometry from 02. The eyes use the [shared Noble blue](../../Noble/Shared/README.md). The reference panel shows the original eye color in the drawing.

[Front, three-quarter and profile](Head.png) · [Additional angles](Turns.png) · [Expressions](Gestures.png) · [Standing portrait](Portrait.png)

## Blender

Use Material Preview or Rendered view. The file opens at frame **17** with the chin raised 3.25°. Frame **1** is the neutral T-pose and **41** is the standing portrait. The START HERE text lists the controls and cameras.

The visible body has 27,271 quads and 2,306 triangles. Extra geometry around the skull, nose and jaw brings the full visible character to 77,189 evaluated triangles, up from 63,457 in 02. The visible mesh has new vertex indices. Preserve the skin shader’s point attributes. To edit the alternate 42,766-quad sculpt, hide the visible body and enable collection **06**.

## Verification

Blender 5.3.1 checks cover both bodies, the 49-bone rig, normalized skin weights, garment clearance and self-intersection through all 121 frames. Additional checks cover the hand study, a raised arm, a stride, a seated bend and six strengths of each blink, smile and jaw control. Both eyes close fully in the frontal blink test. Export and in-engine shading remain untested.

The base mesh and rig come from [Iteration 02](../Iteration-02/README.md). The original body source was Body Male – Realistic in Human Base Meshes 1.4.1 by Blender Studio and community contributors, CC0.
