# Aldmere · Female Halfling 07

[Open Female 07](Halfling-Female-07.blend) · [Compare 06 and 07](../../Noble/Viewer/index.html#halfling-female) · [T-pose drawing](../../Concepts/Poses/v5/Halfling-Female.png) · [Female 06](../Iteration-06/)

Frame **17** shows the T-pose and toothy smile. Frame **41** shows the relaxed stance. Scrub between them to see the straps and waistband move with the skin. Frame **81** returns to the drawing pose.

## Fitting gear

Fit gear to **01 Halfling / body**. The checks, straps, wheat bands and hems are painted directly on the body. Removing eight garment meshes and refining the underlying anatomy brought the visible model from 121,088 to 97,088 triangles. [Female 06](../Iteration-06/) retains the separate garments.

The original skin uses **Paint**. The **Painted layer** image node reads a second UV map called **Basewear**. Its alpha controls coverage. The visible body uses **Basewear / body** at 2048 × 2048. The hidden sculpt uses **Basewear / sculpt** at 1536 × 1536. Both images are packed. They have separate UV layouts, so edit each on the corresponding mesh.

To see the sculpt, hide **01 Halfling / body** and enable **06 Sculpt source** with the monitor icon. The face and nails are shared between the two bodies.

## Comparing the forms

- **Face** and **Side** show the turned nose tip, smile profile, cupped ears and jawline into the neck. Use **¾** to see how the ear rim meets the temple.
- **Chest** and **Side** show the new contour under the top. Switch to **Torso** to compare the hip folds and waistband.
- **Hand** and **Top** show the closer finger spacing and thumb position. Select **Feet** and **Front** to check the ankle bones, toe pads and nail color.

## Posing

The 49-bone rig retains the two collarbone pivots and automatic shoulder corrections. The finger pivots follow the revised hand shape. Use **Halfling / pose** in **04 Skeleton** for body posing. The feet stay planted in the saved study.

For the face, select **Face / controls** in **02 Expression**. At frame **17**, leave **Smile** at **1** and slide **Teeth** between **0** and **1** to close and reopen the smile. Play frames **97–336** for the facial study. See **START HERE** in Blender for the remaining controls and reference overlays.
