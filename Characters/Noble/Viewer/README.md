# Aldmere model viewer

Open [index.html](index.html) directly in a browser with WebGL 2 and gzip decompression support. Keep the files in this folder together. Everything runs locally.

Browse the [race concept gallery](../../Concepts/index.html) to compare drawings across all six races, or use the [version tables](../../Concepts/README.md) to open individual sheets on GitHub.

The viewer opens with Noble Female 15 and 16 side by side. **Noble Male** loads B12 and B13. Use the menu above either model to compare any pair. The arrows step through versions in the same series. The middle button swaps the two panes.

[Compare F10 and F11 in the relaxed pose](index.html#halfling-female-relaxed). Use **Front** to see the broader waist and shorter legs. Choose **Face** and **¾** to see how the cheeks lift with the smile. F11 opens smiling in Blender at frame 41. Her hair, earrings and field daisy are separate from the body. [T-pose mode](index.html#halfling-female) still includes the historical drawing for earlier versions. Try **Torso**, **Hips** and **Legs** with **Clay** to inspect the contours. Earlier versions remain available in either menu.

For the overhead view of the arms, choose **T-pose**, **Arm** and **Top**, then **Hand** to inspect the thumb and fingers. The drawing has no overhead view, so Auto keeps the front reference at this angle.

Choose **Halfling Male** or [open M02 and M03 in T-pose](index.html#halfling). Turn on **Concept art** and choose **Face** to compare the eyes and smile with the drawing. Select **M01** from either menu to see the first version. Use **Chest** for the pectorals and shoulders, then **Legs** and **Side** for the seat, knees and ankles. All fourteen halflings use the same provisional 1.88 m comparison scale.

Choose **Face** to compare the new nose and chin contours on [Female 16](../../Noble-Female/Iteration-16/) and [Male B13](../../Noble-Male/Iteration-B13/). Turn on **Clay** to see how the silhouettes change in profile.

[Female 15](../../Noble-Female/Iteration-15/) matches Female 10's chin-to-shoulder gap while keeping Female 14's head and shoulder shapes. Choose **Chest** and switch between **Relaxed** and **T-pose** to see how the neck length changes. **Clay** hides the angled highlights. Select Female 12 and 13 for a comparison of the original shading pass on identical geometry.

- Drag to rotate, scroll to zoom, and Shift-drag or right-drag to pan. Double-click to fit. On touchscreens, use two fingers to pan and pinch.
- **Linked** moves both cameras together. Turn it off to move one camera at a time. The angle and framing controls then apply to the last model you touched.
- Choose **T-pose** for comparison with the drawing. **Concept art** opens the reference alongside both models. Auto follows the active camera. You can also pin a front, side or back drawing, inspect the whole sheet or view the female portrait. Drag or zoom the drawing separately to adjust alignment.
- Choose a region from **Full body** for a close-up. **Chest** frames the collarbones and shoulders. Use the expand button in a model pane for a single model beside its reference. **Clay** simplifies the materials to help compare shape.

Keyboard shortcuts include **C** for concept art, **L** for camera linking, **S** to swap models, **G** for clay and **R** to reset the cameras. When a model has focus, use the arrow keys to rotate and Shift with the arrow keys to pan.

## Source and regeneration

The 45 models are snapshots of the visible Blender geometry in two poses. Lighting and painted surfaces are approximated in WebGL. Noble B8 through B13 use baked skin color from Blender. The halflings share an iris map. The female and male series each have their own painting, freckles, plaid and embroidery. F05 through F11 also export the mouth's **Expression tint** vertex colors. F07 through F11 use the optional projection buffer for a second UV set so the painted clothing and skin move together in both poses. Use **Clay** to compare the shapes separately from the paint. Use the original Blender files for rig controls, animations and material editing.

| Series | Source |
| --- | --- |
| Female 01–16 | [Female iterations](../../Noble-Female/) |
| Male 01 | [Original sculpt](../../Noble-Male/Iteration-01/Noble-Male-01.blend) |
| Male 02 | [Second sculpt](../../Noble-Male/Noble-Male.blend) |
| Male B and B2–B13 | [Male iterations](../../Noble-Male/) |
| Halfling female 01–11 | [First model](../../Halfling-Female/Iteration-01/) · [Second pass](../../Halfling-Female/Iteration-02/) · [Third pass](../../Halfling-Female/Iteration-03/) · [Fourth pass](../../Halfling-Female/Iteration-04/) · [Fifth pass](../../Halfling-Female/Iteration-05/) · [Sixth pass](../../Halfling-Female/Iteration-06/) · [Seventh pass](../../Halfling-Female/Iteration-07/) · [Eighth pass](../../Halfling-Female/Iteration-08/) · [Ninth pass](../../Halfling-Female/Iteration-09/) · [Tenth pass](../../Halfling-Female/Iteration-10/) · [Eleventh pass](../../Halfling-Female/Iteration-11/) |
| Halfling male 01–03 | [First model](../../Halfling-Male/Iteration-01/) · [Second pass](../../Halfling-Male/Iteration-02/) · [Third pass](../../Halfling-Male/Iteration-03/) |

The concept sheets and female portrait are packed in the latest Blender files. The B series and female models derive from *Body Male – Realistic* in *Human Base Meshes 1.4.1* by Blender Studio and community contributors, CC0.

Run these commands from the repository root to regenerate selected assets and then build a portable HTML copy. Omit the IDs after `--` to export everything, including the original male version. Exporting reads the Blender files without saving changes to them.

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --disable-autoexec -t 3 --python-exit-code 6 -P Characters/Noble/Viewer/export.py -- hf11
mkdir -p local-specs
python3 Characters/Noble/Viewer/pack.py local-specs/noble-model-viewer.html
```

Use `h02 h03` for the male halflings or `f15 f16` and `mB12 mB13` for the latest Noble pairs. The portable copy embeds all assets. Rebuild it after changing the viewer or exporting new geometry. Keep the portable copy and still renders in `local-specs/` so Git stores only the working viewer and its assets.
