# Noble · Female · 01

[Open the rigged character](Noble-Female-01.blend) · [Compare to the front drawing](Comparison.png) · [Turnaround](Turnaround.png) · [Standing pose](Stance.png) · [Portrait](Portrait.png)

The [three head views](Head.png) show the same sculpt with the chin raised. The eyelids, brow arches, cheek planes, jaw and ears follow the v8 portrait. The eyes use the [shared Noble palette](../../Noble/Shared/README.md). The fitted plum top, twin straps and briefs are separate pieces. Their gold motifs were drawn for this model.

## Review in Blender

The file opens on frame **17**. Use Material Preview or Rendered view. The camera named Plate frames the full character. The START HERE text lists the other cameras.

| Frame | Pose |
| --- | --- |
| 1 | Level head and gaze in the neutral T-pose |
| 17 | Concept T-pose with chin up 3.25° and gaze down 1.625° |
| 41 | Relaxed arms and fingers with chin up 4° and gaze down 2° |
| 81 | Same stance with the head level |
| 121 | Return to the neutral T-pose |

The [expression study](Gestures.png) shows the neutral face, a slight smile, a blink and a downward glance. Use the body shape keys for blinks, mouth corners and the small jaw opening. The brows have their own lift controls. The lash strips follow the eyelids. Hip, knee and reach corrections respond to the rig. The hand study is a separate action.

To edit the alternate 42,426-quad sculpt, hide the visible body and enable collection **06**. The two bodies retain independent edits. Collection **07** holds the full reference sheet. The sheet, portrait and embroidery texture are packed.

## Checks and scope

The 49-bone rig drives a visible model of 62,529 triangles. Both body meshes passed self-intersection and garment fit checks on all 121 frames. Additional pose tests covered a raised arm, a stride and a seated bend. The blink, smile and jaw controls were tested at six strengths. Front visibility checks found no exposed eye surface at full blink.

The pose and shaders were tested in Blender 5.3.1. The height is provisionally 1.88 m. The materials use rest-space attributes, projected artwork and view-dependent shading. In-engine materials, retargeting and export remain untested.

The topology and rig derive from [Noble B6](../../Noble-Male/Iteration-B6/README.md). The original body source was Body Male – Realistic in Blender Studio and community contributors’ Human Base Meshes 1.4.1, CC0.
