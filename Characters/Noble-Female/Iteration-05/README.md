# Noble · Female · 05

[Open in Blender](Noble-Female-05.blend) · [Concept outline over the sculpt](Outline.png) · [Original drawing and 05](Reference.png)

The forehead now slopes into a rounder crown. The back of the skull reaches its fullest point higher up, then curves inward to meet the neck. Both the visible body and the alternate sculpt have the new shape. The eyebrows follow the new forehead in depth, including when raised. The eyes, lower face and ears retain their positions from [04](../Iteration-04/README.md).

## Review

The comparisons place 04 on the left and 05 on the right, with matching cameras, lighting and head pose.

- [Front and profile](Changes.png) show the new curve above the brows and behind the ears.
- [Rear and rear three-quarter views](Rear.png) show the transition into the nape.
- [Overhead view in clay](Apex.png) shows the width and depth of the skull.
- [Three angles](Head.png) and [expressions](Gestures.png) show 05 on its own.

The cyan line in the [outline comparison](Outline.png) traces the visible skull edges in the v8 drawing. It breaks where the ear obscures the contour. At the drawing’s original resolution of 1,902 × 827, the mean absolute horizontal distance from the sampled edges fell from 22.5 pixels in 04 to 1.3 pixels in 05. The comparison uses 783 measurements across the front and profile at the same scale and alignment. The views from behind and above are interpretations of those two drawings.

## Blender

Use Material Preview or Rendered view. The file opens at frame **17** with the head lifted 3.25°. Frame **1** is the neutral T-pose. The START HERE text lists the controls and cameras.

Extra geometry on the visible skull brings the visible body to 28,193 quads and 2,732 triangles. The full visible character evaluates to 79,459 triangles, up from 77,189. The visible mesh has new vertex indices. The alternate sculpt keeps its 42,766 quads. Hide the visible body and enable collection **06** to work on it.

Blender 5.3.1 checks cover both bodies, the 49-bone rig, normalized skin weights, garment clearance and self-intersection over 121 frames. Additional checks cover brow fit, full eye closure, smiles, jaw motion and the hand study. Export and in-engine shading remain untested.

The base mesh and rig come from [Iteration 04](../Iteration-04/README.md). The original body source was Body Male – Realistic in Human Base Meshes 1.4.1 by Blender Studio and community contributors, CC0.
