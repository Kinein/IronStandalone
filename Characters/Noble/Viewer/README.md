# Aldmere model viewer

Open [index.html](index.html) directly in a browser with WebGL 2 and gzip decompression support. Keep the files in this folder together. Everything runs locally.

Browse the [race concept gallery](../../Concepts/index.html) to compare drawings across all six races, or use the [version tables](../../Concepts/README.md) to open individual sheets on GitHub.

The viewer opens with Noble Female 15 and 16 side by side. **Noble Male** loads B12 and B13. Use the menu above either model to compare any pair. The arrows step through versions in the same series. The middle button swaps the two panes.

[Compare Human Female 07 and 08 beside the v3 drawing](index.html#human-female-face). Use **Front** to compare the smile and jaw width. Choose **Side** to check the nose, lips and chin. In the [T-pose](index.html#human-female), choose **Hand** and **Top** for the fingers, or **Feet** and **¾** for the toes. [Switch to the relaxed pose](index.html#human-female-relaxed) to check the shoulders and curled fingers. All eight versions use 30,000 triangles.

[Compare Human Male 12 and 13 with the v6 drawing](index.html#human-curve). In **Front** and **Back**, follow the arc from the base of the neck over the shoulder into the upper arm. Turn to **Top** to check the depth of the shoulder. [Switch to the relaxed pose](index.html#human-relaxed) to see the matching arm positions.

[Inspect the relaxed shoulders of 11 and 12 in clay](index.html#human-shoulders). Turn to **¾** to follow the chest into the front fold of the armpit. The drawing is hidden here because it shows the T-pose.

For the earlier studies, compare [10 and 11 in clay](index.html#human-10-11), [09 and 10](index.html#human-09-10) or [08 and 10](index.html#human-08-10). Choose **Legs** to check knee height and calf shape.

[Compare the upper arms in clay with the v6 drawing](index.html#human-arm). Use **Front** and **Top** to compare the shoulder caps and arm thickness. Choose **Full body** and **Front** to check fingertip span. For the arm length and hand study, select **Human M07** and **Human M08**. Toggle **Clay** off to check the shading.

[Open the Human Male face comparison](index.html#human-face). Turn from **Front** toward **Side** to check the skin at the temple and in front of the ear. For the smile and chin study, choose **Human M04** on the left and **Human M05** in the middle.

[Open the full Human Male T-pose](index.html#human). With **Hand** selected, drag upward from the front view to see the palm. Use **Legs** and **Feet** for the knees, calves, arches and toes. All thirteen versions use 29,898 triangles with charcoal shorts painted on the body.

[Compare F12 and F13 with the v5 drawing](index.html#halfling-female). F13 reduces the visible character from 95,936 to **30,000 triangles**. Choose **Face** and rotate from **Front** to **¾** to compare the eyes, smile and ears. [Switch to the relaxed pose](index.html#halfling-female-relaxed) for the shoulders and shorts. Use **Clay** to inspect the contours separately from the paint.

For the overhead view of the arms, choose **T-pose**, **Arm** and **Top**, then **Hand** to inspect the thumb and fingers. The drawing has no overhead view, so Auto keeps the front reference at this angle.

Choose **Halfling Male** or [open M02 and M03 in T-pose](index.html#halfling). Turn on **Concept art** and choose **Face** to compare the eyes and smile with the drawing. Select **M01** from either menu to see the first version. Use **Chest** for the pectorals and shoulders, then **Legs** and **Side** for the seat, knees and ankles. All fifteen halflings use the same provisional 1.88 m comparison scale.

Choose **Face** to compare the new nose and chin contours on [Female 16](../../Noble-Female/Iteration-16/) and [Male B13](../../Noble-Male/Iteration-B13/). Turn on **Clay** to see how the silhouettes change in profile.

[Female 15](../../Noble-Female/Iteration-15/) matches Female 10's chin-to-shoulder gap while keeping Female 14's head and shoulder shapes. Choose **Chest** and switch between **Relaxed** and **T-pose** to see how the neck length changes. **Clay** hides the angled highlights. Select Female 12 and 13 for a comparison of the original shading pass on identical geometry.

- Drag to rotate, scroll to zoom, and Shift-drag or right-drag to pan. Double-click to fit. On touchscreens, use two fingers to pan and pinch.
- **Linked** moves both cameras together. Turn it off to move one camera at a time. The angle and framing controls then apply to the last model you touched.
- Choose **T-pose** for comparison with the drawing. **Concept art** opens the reference alongside both models. Auto follows the active camera. You can also pin a front, side or back drawing, inspect the whole sheet or view the female portrait. Drag or zoom the drawing separately to adjust alignment.
- Choose a region from **Full body** for a close-up. **Chest** frames the collarbones and shoulders. Use the expand button in a model pane for a single model beside its reference. **Clay** simplifies the materials to help compare shape.

Keyboard shortcuts include **C** for concept art, **L** for camera linking, **S** to swap models, **G** for clay and **R** to reset the cameras. When a model has focus, use the arrow keys to rotate and Shift with the arrow keys to pan.

## Source and regeneration

The 67 models are snapshots of the visible Blender geometry in two poses. Lighting and painted surfaces are approximated in WebGL. Noble B8 through B13 use baked skin color from Blender. The halflings share an iris map. The female and male series each have their own painting, freckles, plaid and embroidery. F05–F10 and F12–F13 also export the mouth's **Expression tint** vertex colors. F07–F10 and F12–F13 use the optional projection buffer for a second UV set so the painted clothing and skin move together in both poses. Human Female 01 through 08 use the same buffer for the charcoal top and briefs. Human Male 02 through 13 use that buffer for the shorts and the separate skin accents on the face, ears, hands and feet. Use **Clay** to compare the shapes separately from the paint. Use the original Blender files for rig controls, animations and material editing.

| Series | Source |
| --- | --- |
| Female 01–16 | [Female iterations](../../Noble-Female/) |
| Male 01 | [Original sculpt](../../Noble-Male/Iteration-01/Noble-Male-01.blend) |
| Male 02 | [Second sculpt](../../Noble-Male/Noble-Male.blend) |
| Male B and B2–B13 | [Male iterations](../../Noble-Male/) |
| Halfling female 01–10, 12–13 | [First model](../../Halfling-Female/Iteration-01/) · [Second pass](../../Halfling-Female/Iteration-02/) · [Third pass](../../Halfling-Female/Iteration-03/) · [Fourth pass](../../Halfling-Female/Iteration-04/) · [Fifth pass](../../Halfling-Female/Iteration-05/) · [Sixth pass](../../Halfling-Female/Iteration-06/) · [Seventh pass](../../Halfling-Female/Iteration-07/) · [Eighth pass](../../Halfling-Female/Iteration-08/) · [Ninth pass](../../Halfling-Female/Iteration-09/) · [Tenth pass](../../Halfling-Female/Iteration-10/) · [Twelfth pass](../../Halfling-Female/Iteration-12/) · [30k version](../../Halfling-Female/Iteration-13/) |
| Human female 01–08 | [First model](../../Human-Female/Iteration-01/) · [Face, shoulders and relaxed stance](../../Human-Female/Iteration-02/) · [Body contours, expression and stance](../../Human-Female/Iteration-03/) · [Head and expression study](../../Human-Female/Iteration-04/) · [Chin, lips, nose and ears](../../Human-Female/Iteration-05/) · [Head, body, hands and feet](../../Human-Female/Iteration-06/) · [Expression, jaw, ears, arms and hands](../../Human-Female/Iteration-07/) · [Lips, nose, jaw and chin](../../Human-Female/Iteration-08/) |
| Human male 01–13 | [First model](../../Human-Male/Iteration-01/) · [Second pass](../../Human-Male/Iteration-02/) · [Head study](../../Human-Male/Iteration-03/) · [Limb and torso study](../../Human-Male/Iteration-04/) · [Smile and chin](../../Human-Male/Iteration-05/) · [Arms, rib cage and temples](../../Human-Male/Iteration-06/) · [Relaxed pose and biceps](../../Human-Male/Iteration-07/) · [Arm and hand proportions](../../Human-Male/Iteration-08/) · [Shoulders and chest](../../Human-Male/Iteration-09/) · [Athletic proportions](../../Human-Male/Iteration-10/) · [Relaxed shoulders and arms](../../Human-Male/Iteration-11/) · [Shoulder folds and reach](../../Human-Male/Iteration-12/) · [T-pose shoulder arc](../../Human-Male/Iteration-13/) |
| Halfling male 01–03 | [First model](../../Halfling-Male/Iteration-01/) · [Second pass](../../Halfling-Male/Iteration-02/) · [Third pass](../../Halfling-Male/Iteration-03/) |

The concept sheets and female portrait are packed in the latest Blender files. The B series and female models derive from *Body Male – Realistic* in *Human Base Meshes 1.4.1* by Blender Studio and community contributors, CC0.

Run these commands from the repository root to regenerate selected assets and then build a portable HTML copy. Omit the IDs after `--` to export everything, including the original male version. Exporting reads the Blender files without saving changes to them.

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --disable-autoexec -t 3 --python-exit-code 6 -P Characters/Noble/Viewer/export.py -- hf13
mkdir -p local-specs
python3 Characters/Noble/Viewer/pack.py local-specs/noble-model-viewer.html
```

Use `huf07 huf08` for the latest female human pair, `hu12 hu13` for the latest male human pair, `h02 h03` for the male halflings or `f15 f16` and `mB12 mB13` for the latest Noble pairs. The portable copy embeds all assets. Rebuild it after changing the viewer or exporting new geometry. Keep the portable copy and still renders in `local-specs/` so Git stores only the working viewer and its assets.
