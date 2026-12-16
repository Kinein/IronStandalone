# Male Noble · B4

[Open B4 in Blender](Noble-Male-B4.blend) · [Concept, B3 and B4 faces](Expression.png) · [Full figure comparison](Comparison.png) · [Front, profile and back](Turnaround.png)

The file opens on frame **17** with the chin raised 3.25° and the gaze angled down 1.625°. Frame **1** is the level T-pose for modeling and rigging. Frame **41** shows the [standing portrait](Portrait.png), frame **81** levels the head in that stance and frame **121** returns to the level T-pose.

## Reviewing the changes

- [Face and chest](Upper.png) show the reshaped eyelids, lower brow, cheekbone break, ear folds, chin and chest planes. The eyes now have closed spherical meshes. The light reflections move with the gaze.
- [Back and shoulders](Shoulders.png) show the revised shoulder blades and trapezius. The arm correctives adjust the collarbones as the arms lower.
- [Hands](Hands.png) show both sides of the fingers, broader thumbs, knuckles and individual nail plates.
- [Court silk](Tailoring.png) shows the woven lilies, double gold curves, central violet diamond and narrower clearance at the leg openings. The pattern is an interpretation of the small motif in the drawing.

The complete visible character evaluates to **47,988 triangles** in Blender, down from 48,388 in [B3](../Iteration-B3/Noble-Male-B3.blend). The body retains 20,022 quads and 752 transition triangles. The editable 42,340-quad sculpt in collection **06** uses the same skeleton. Hide the visible body before enabling the sculpt. Each mesh stores its own edits.

Use **Material Preview** for the painted colors. The visible body is a single connected mesh with separate materials for the hands and the rest of the skin. Their coordinate layers share storage across those regions. Keep the two material assignments when editing the wrists.

Use front orthographic view with overlays enabled and toggle the monitor icon for collection **07** to see the packed v8 drawing. The **START HERE** text in Blender lists the cameras, rig and controls.

## Outline measurements

| T-pose | Front | Profile | Back |
| --- | ---: | ---: | ---: |
| B3, chin raised | 98.25% | 98.25% | 98.13% |
| B4, chin raised | 98.39% | 98.76% | 98.42% |
| B3, head level | 98.28% | 98.64% | 98.27% |
| B4, head level | 98.19% | 98.42% | 98.29% |

Each value is the area shared by the projected model and drawing divided by the combined silhouette area. Measurements use the visible geometry, including the briefs and facial features, and a color mask at the 2061 × 763 resolution of the approved drawing. Soft edges and small differences between illustrated views limit precision. The drawing favors the raised chin. The level pose trades a small amount of front and profile overlap for the revised head. These numbers measure the outer contour only.

## Blender checks

The 49-bone rig retains its 17 core joints, 30 finger segments and two gaze controls. The visible mesh and the retained sculpt were each tested with the briefs through all 121 frames of the demonstration action. Additional checks covered six blink strengths per eye, frontal visibility through the closed lids, body topology, bone weights and all eight packed images. The working height is about 1.88 m.

Most shading uses the model's rest coordinates, with painted accents and a view-dependent eye material. These Blender materials still need export and lighting tests in the game engine. Equipment fit and game animation retargeting also remain untested.

B4 builds on the project's male Noble v8 drawing and the B3 sculpt. The underlying body is **Body Male – Realistic** from [Human Base Meshes 1.4.1](https://mirror.blender.org/demo/asset-bundles/human-base-meshes/human-base-meshes-bundle-v1.4.1.zip), Blender Studio and community contributors, CC0. Modeled and rendered in Blender 5.3.1.
