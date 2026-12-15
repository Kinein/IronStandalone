# Male Noble · B2

[Open B2 in Blender](Noble-Male-B2.blend) · [Concept and model](Comparison.png) · [Three views](Turnaround.png) · [Head and torso](Upper.png) · [Standing portrait](Portrait.png)

B2 starts from [Iteration B](../Iteration-B/Noble-Male-B.blend). The first pass fitted the T-pose to the approved v8 drawing, especially the ear tips, shoulder line, chest depth, forearms, calves and feet. The second pass defined the brow, cheekbones, collarbones, ribs and knees with angular surfaces and warm color changes. The fitted briefs carry a plum and gold woven pattern.

## Reviewing the shape

The file opens on frame **1** in front orthographic view with the head and eyes level. Press **F12** for the front render. To check the outline, enable overlays and turn on the monitor icon for **07 · Approved sheet** in the Outliner. The front figure in the packed drawing aligns with the model. Toggle the figure's visibility to compare the two.

| Silhouette overlap with v8 | B | B2 |
| --- | ---: | ---: |
| Front | 91.7% | 97.2% |
| Profile | 89.3% | 96.6% |
| Back | 91.9% | 96.4% |

These are approximate intersection-over-union values. Each orthographic projection of the visible character was compared with the corresponding silhouette extracted by color from the 2061 × 763 drawing. The score divides the shared area by the area covered by either silhouette. Edge softness affects the result. Interior details and expression require visual review.

## Editing and posing

- **01 · Figure** contains the visible 21,000-triangle body. The entire visible character has 28,592 triangles after modifiers. Skin uses face-corner colors and a packed mask for fine accents.
- **06 · B2 quad sculpt** retains the reshaped 42,340-quad body, UVs and sculpt face sets. Hide the visible body before enabling this collection. The two meshes share the rig. Edits stay on the selected mesh, and the final color work lives on the triangular body.
- **04 · Skeleton** holds the rig with 17 core bones, 30 finger segments and two eye bones. Enable overlays and use Pose Mode. Shoulder corrections follow the upper arms. The body and brow objects have separate blink and brow controls.
- **Frame 41** shows the standing pose with the chin raised 4° and the gaze lowered 2°. Frame 81 levels the head and eyes. Frame 121 returns to the T-pose. The **START HERE** text in Blender lists the cameras and controls.

Blender checks found no self-intersections or body-to-briefs intersections across the 121 demonstration frames on either body. Each eyelid was checked at four blink strengths. The working height is about 1.88 m. In-game animation retargeting and gear fitting remain untested. The rig has no speech controls.

## Source

The original human mesh is **Body Male – Realistic** from [Human Base Meshes 1.4.1](https://mirror.blender.org/demo/asset-bundles/human-base-meshes/human-base-meshes-bundle-v1.4.1.zip) by Blender Studio and community contributors, CC0. The character design and palette come from the project's male Noble v8 concept. B2 was modeled and rendered in Blender 5.3.1.
