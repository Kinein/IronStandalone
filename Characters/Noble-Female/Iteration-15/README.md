# Noble · Female · 15

[Open in Blender](Noble-Female-15.blend) · [Neck comparison](Neck.png) · [T-pose](T-Pose.png) · [Side view](Side.png) · [Full body](Changes.png) · [Open the viewer](../../Noble/Viewer/index.html)

Female 15 matches the visible neck length of [Female 10](../Iteration-10/) while keeping [Female 14](../Iteration-14/)'s neck width, head shape, head angle, gaze, shoulders and chest. The two four-column renders show 10, 11, 14 and 15 at the same scale. The side and full-body renders compare 14 and 15.

## What changed between poses

The shoulder line sits lower in 11 and 14 when the arms come down. The difference is much smaller in the T-pose. To compare the shapes independently of the collarbone paint, the measurements below use the vertical gap from the bottom of the chin to the inner shoulder silhouette in a straight front view, averaged at four points about 78–103 mm from the centerline.

| Version | Concept T-pose, frame 17 | Relaxed, frame 41 |
| --- | ---: | ---: |
| 10 | 80 mm | 67 mm |
| 11 | 82 mm | 89 mm |
| 14 | 83 mm | 91 mm |
| 15 | 80 mm | 67 mm |

The rest mesh and head and eye joints sit about 3 mm lower at the top of the neck. The **Noble woman / pose checks** action lowers the head another 21 mm in the relaxed stance. The head bone remains parented to the neck with translation enabled. The **Neck settle** shape key on each body follows the head translation and distributes the change through the neck. For other animations, carry over the head translation to reproduce the relaxed fit. Arm motion alone leaves the neck length unchanged.

## Shading and checks

The packed **angular planes** map now adds highlights only. It leaves shadows to the base material and scene lighting. Use **Plane strength** in Blender to adjust the highlights or **Clay** in the viewer to inspect the silhouette.

Both meshes passed the 121-frame pose sequence, hand pose and expression checks. Only the vertical coordinates changed on the rest meshes. The blue eyes, baked clothing and shoulder controls carry over from 14.
