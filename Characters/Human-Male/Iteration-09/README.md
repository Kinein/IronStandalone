# Human · Male · 09

[Open in Blender](Human-Male-09.blend) · [Compare 08 and 09 at rest](../../Noble/Viewer/index.html#human-relaxed) · [Compare with the T-pose drawing](../../Noble/Viewer/index.html#human) · [Concept sheet](../../Concepts/Poses/v6/Human-Male.png)

In **Front**, compare the width of the shoulders to the head, waist and hips. The collarbones slope into smaller shoulder caps and the arms hang nearer the ribs. In **Side**, the chest is shallower and the curve from the sternum to the abdomen is smoother. Use **Clay** to see the contours without the painted shadows.

| Measurement on the model | [08](../Iteration-08/) | 09 |
| --- | ---: | ---: |
| Across the outer shoulders at rest | 72.3 cm | 59.1 cm |
| Chest depth at rest | 33.1 cm | 28.0 cm |
| Shoulder pivot to elbow | 27.3 cm | 27.3 cm |
| Elbow to wrist | 26.5 cm | 26.5 cm |
| Fingertip span in T-pose | 200.9 cm | 191.5 cm |

The [standing reference by artofphoto](https://depositphotos.com/photo/four-views-muscular-shirtless-young-man-back-front-profile-shots-636442014.html) informed the neck slope, chest profile and arm placement. Shoulder width follows the [outer deltoid measurement](https://personal.cityu.edu.hk/meachan/online%20anthropometry/chapter2/Ch2-17.htm). The shoulders remain broad to retain the character’s athletic build. Moving each arm inward by 4.7 cm brings the fingertips inside the outline of the v6 drawing.

## Rig and checks

Frame **17** shows the T-pose. Frames **41–57** hold the relaxed stance. Frame **81** returns to the T-pose. Use the 09 bind pose for export and check any animation authored with the wider shoulder spacing.

The eight closed meshes retain **29,898 triangles**. The 47 bones retain their lengths and hierarchy. Skin weights, UVs, vertex colors, packed images, facial geometry, hand shapes and lower body are unchanged. The arm roots, standing pose and shoulder corrections follow the revised upper body.

All 65 frames from 17 through 81 and 48 half-frame samples passed body self-intersection and foot contact checks. Separate tests covered elbow flexion through 120°, wrist bends through ±30°, finger curls through 60° and knee bends through 110°. The [deep step limitation](../Iteration-06/) remains.
