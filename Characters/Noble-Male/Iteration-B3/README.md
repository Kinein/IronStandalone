# Male Noble · B3

[Open B3 in Blender](Noble-Male-B3.blend) · [Approved drawing and B3](Comparison.png) · [Front, profile and back](Turnaround.png)

B3 starts from the editable quad sculpt in [B2](../Iteration-B2/Noble-Male-B2.blend). It opens on frame **17**, a T-pose with the Noble's chin raised 3.25° and gaze angled down 1.625°. Frame **1** keeps the head and eyes level for modeling and rigging.

## What changed

- [Hands](Hands.png) have fuller thumb pads, a gentler arc across the four knuckles, individual nail beds, finger joints and palm creases.
- [Face and chest](Upper.png) show the broader ear roots, firmer cheek and jaw planes, lowered upper lids, reshaped chin and revised pectorals.
- [Back and shoulders](Shoulders.png) show the fuller neck base, trapezius, shoulder blades and spinal groove. Broad areas of warm light and shadow extend around the arms and legs.
- [Briefs](Tailoring.png) follow the curved leg openings. The redrawn pattern includes paired gold stems, a violet diamond and flowers around the hips.

## Silhouette check

| Model and pose | Front | Profile | Back |
| --- | ---: | ---: | ---: |
| B2, level head | 97.19% | 96.56% | 96.41% |
| B3, level head | 98.28% | 98.64% | 98.27% |
| B3, chin raised | 98.25% | 98.25% | 98.13% |

These are approximate silhouette intersections divided by the combined areas. Each orthographic projection includes the visible body, eyes, brows and briefs at the scale of the 2061 × 763 v8 sheet. Color thresholds identify the figure in the drawing. Soft edges and small differences between the front and back drawings limit precision. The measurements cover only the outline.

To compare in Blender, use front orthographic view with overlays on. Enable the monitor icon for **07 · Approved sheet** in the Outliner and toggle the figure's visibility. The reference and material maps are packed in the file. The **START HERE** text lists the controls and cameras.

## Geometry and posing

The visible body follows the original anatomical loops with **20,022 quads and 752 triangles**. More loops remain around the eyes, lips, ears, fingers and toes. The complete visible figure evaluates to 48,388 triangles, up from 28,592 in B2. The angular look combines modeled planes, corner colors and painted details that move with the skin.

For the 42,340-quad sculpt, hide the visible body and enable **06 · B3 quad sculpt**. Both versions use the same 49-bone rig. Edits stay on the selected mesh. The final surface materials are on the visible body.

Frame **41** shows the [standing portrait](Portrait.png). Frame **81** levels the head in that stance. Frame **121** returns to the neutral T-pose. Checks cover body and garment intersections on the demonstration action and six blink settings per eye. The working height is about 1.88 m. In-game animation, equipment fit and material export still need testing.

The underlying human mesh is **Body Male – Realistic** from [Human Base Meshes 1.4.1](https://mirror.blender.org/demo/asset-bundles/human-base-meshes/human-base-meshes-bundle-v1.4.1.zip), Blender Studio and community contributors, CC0. The character design and palette come from the project's male Noble v8 concept. B3 was modeled and rendered in Blender 5.3.1.
