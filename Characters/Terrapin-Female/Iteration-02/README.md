# Terrapin · Female · 02

[Open in Blender](Terrapin-Female-02.blend) · [v5 turnaround](../../Concepts/Poses/v5/Terrapin-Female.png) · [Iteration 01](../Iteration-01/README.md)

The file opens at **frame 41** with her left hand on her hip. Press **F12** for the **Standing** camera. Use **Face**, **Profile** and **Three-quarter** to inspect the brow, rolled lids and closed smile. **Shell** shows the seven dorsal shields and the scalloped rim.

## Proportions

The waist and sides of the plastron taper more sharply below the ribs. The forearms are fuller at the elbows, the knees sit closer together, and the feet have staggered claws. The portrait study guided the crown, brow, jaw and two stripes along each cheek.

These measurements use the front drawing at its original scale of 692 pixels from crown to ground. Forearm and wrist positions are distances from the body's centerline. Row numbers start at the top of the full sheet. Both models use the same orthographic scale at frame 17.

| Front measurement in pixels | 01 | 02 | Drawing |
| --- | ---: | ---: | ---: |
| Forearm thickness, 190 px out | 49.6 | 59.4 | 59.5 |
| Wrist thickness, 275 px out | 37.4 | 39.2 | 39.5 |
| Space between knees, row 518 | 55.9 | 43.9 | 43.0 |
| Width across both calves, row 570 | 205.9 | 204.1 | 205.0 |

The shell is rigid. At row 258 the front drawing gives a width of 232 px and the rear drawing gives 278 px. This version favors the front silhouette at 247 px and keeps the lower rim flared over the hips.

## Compare and pose

At **frame 17**, turn on viewport overlays and enable the monitor icon for **07 Body drawing** in the Outliner. Use **Numpad 1**, **Numpad 3** and **Ctrl Numpad 1** to compare the front, right and back. For the portrait study, disable **07** and enable **08 Face drawing**. Both drawings are packed in the file.

Show **Terrapin / pose** in **05 Pose** and enter Pose Mode. Each hand has three fingers and a thumb with three joints per digit. The shell follows the chest. The lower front plates blend between the spine and pelvis. The eyes and eyelids share a synchronized **Blink** animation.

| Frame | Pose |
| --- | --- |
| 17 | T-pose aligned to the drawings |
| 30 | Arms relaxed |
| 41 | Hand on hip |
| 48–49 | Eyes closed |
| 62–66 | Relaxed hold |
| 81 | Return to the T-pose |

## Paint and export

The linen shorts, waistband, weave and patterned hems are painted directly on **01 Skin**. They add no garment geometry. To edit the paint, use the **Basewear** material, **Painting** UV map and **03 Basewear** image. The skin is a single connected surface of 8,458 vertices from the crown through the shoulders, fingers and toes.

The character stands 1.88 m high in the T-pose, faces −Y and rests on Z = 0. Its 13 meshes total **15,094 vertices, 24,540 polygons and 29,892 triangles**. There are 11 materials, eight packed paint maps and 43 deform joints. The studio floor, cameras and lights stay out of the export.

See **START HERE** in Blender for the glTF settings. A GLB reimport preserved the triangle count, joints and paint maps. The exported mesh was checked against the source over all 81 frames at 24 fps.
