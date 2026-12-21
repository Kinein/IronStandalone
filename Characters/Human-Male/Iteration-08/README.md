# Human · Male · 08

[Open in Blender](Human-Male-08.blend) · [Compare relaxed poses](../../Noble/Viewer/index.html#human-relaxed) · [Compare arms in clay](../../Noble/Viewer/index.html#human-arm) · [Concept sheet](../../Concepts/Poses/v6/Human-Male.png)

Select **Human M07** on the left and **Human M08** on the right to view this change.

In [07](../Iteration-07/) the elbows sat high and the forearms were longer than the upper arms. In **08** the elbow crease falls near the navel. The forearm tapers to a lower wrist, and the shorter hand hangs alongside the thigh. Turn to **¾** to see how the rounded shoulder meets the outside of the arm. The fold from the chest now ends near the armpit.

| Measurement on the character | 07 | 08 |
| --- | ---: | ---: |
| Shoulder pivot to elbow | 21.1 cm | 27.3 cm |
| Elbow to wrist | 28.6 cm | 26.5 cm |
| Elbow height at rest | 125.3 cm | 119.0 cm |
| Wrist height at rest | 98.1 cm | 93.5 cm |
| Fingertip span in T-pose | 200.9 cm | 200.9 cm |

The segment lengths are distances between rig pivots. The heights are measured from the floor at frame 41. The v6 drawing sets the overall reach. [Four views of one standing man by artofphoto](https://depositphotos.com/photo/four-views-muscular-shirtless-young-man-back-front-profile-shots-636442014.html) informed the joint heights, hand placement and elbow bend. [Mak Freeman’s athlete portraits](https://www.makfreemanphotography.com/male-fitness-portfolio) helped with the shoulder and triceps contours. [Proko’s figure proportion lesson](https://www.proko.com/course-lesson/human-proportions-average-figure) provided a second check on the spacing of the shoulder, elbow and knuckles.

## Rig and movement

Frame **17** shows the T-pose. Frames **41–57** hold the relaxed stance and frame **81** returns to the T-pose. The arm and hand bones have new rest positions. Use the 08 bind pose when exporting the mesh and check any animation authored on 07 before reusing it.

The eight closed meshes retain **29,898 triangles**. The 47 bone names and hierarchy, weights, UVs and packed maps carry over from 07. The shoulder correction shapes and local vertex colors changed with the arm sculpt. The face, rib cage and legs keep their previous shapes.

All 65 frames from 17 through 81 and 48 intermediate half frames passed body self-intersection and foot contact checks. Separate tests covered elbow flexion through 120°, wrist bends through ±30°, finger curls through 60° and knee bends through 110°. The [deep step limitation](../Iteration-06/) remains.
