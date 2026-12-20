# Aldmere · Male Halfling 03

[Open in Blender](Halfling-Male-03.blend) · [Compare 02 and 03](../../Noble/Viewer/index.html#halfling) · [Original drawing](../../Concepts/Poses/v6/Halfling-Male.png)

Choose **Face** in the viewer. **Relaxed** shows his resting expression and **T-pose** shows the smile from the drawing. Turn on **Concept art** to compare them. The larger eyes use [01](../Iteration-01/) as their starting point.

Turn on **Clay** and rotate from **¾** to **Side** to see how the rounded nose, cheek folds and lower lip blend into the face. The visible mesh and the hidden sculpt share the revised contours.

Use **Chest** to compare the higher, broader pectorals and the transition from shoulder to upper arm. Switch from **T-pose** to **Relaxed** to see how the shoulders settle and the fingers curl. Choose **Legs** and **Side** to check the seat, knees, ankle bones and heel profile. The shorts have a shaped front panel, a fold beneath the seat and separate seams.

The file opens at frame **41** in the relaxed stance. Frames **17** and **81** show the original T-pose. Both the visible body and the hidden sculpt use the same 47-bone rig and shoulder correctives. See **START HERE** in Blender for the sculpt and drawing overlays.

## Facial animation

In Blender, jump to **97**, switch to camera view and press **Space**. The camera cuts to **Expression** for a ten-second performance at 24 fps. Set the preview range to **97–336** to loop it. The web viewer shows the two still poses.

| Frame | Expression |
| --- | --- |
| 97 | Rest |
| 133 | Curious glance |
| 148 | One-sided smile |
| 185 | Concern |
| 220 | Determination |
| 243 | Recognition |
| 276 | Delight |
| 284 | Eyes closed |
| 302 | Warm smile |
| 333 | Rest |

Select **Face / controls** under **02 Expression** and open **Object Properties → Custom Properties**. Zero is neutral for all nine controls. **Smile** runs from −1 for a downturn to +1 for the reference smile. **Wry** lifts one corner at a time. **Brow.L**, **Brow.R** and **Inner brow** shape the brows. **Blink.L** and **Blink.R** close the lids independently. **Look across** and **Look up** move both irises. Use Material Preview or Rendered mode to see the gaze. The mouth stays closed.

Duplicate the **Facial performance** action before editing it. The face sliders are keyed on the control object. The head turns are keyed on the **head** bone. For free posing, unlink the action from the control object and reset its custom properties to their defaults.

## Posing notes

The upper arms use both rotation and translation to settle the shoulders. When editing the stance, keep the **Shoulder.L** and **Shoulder.R** shape keys on both bodies in sync with the arm movement. The forearms turn the palms toward the thighs, and the fingers curl progressively from index to little finger.

The feet stay planted throughout the body study at frames 1–81 and the facial animation. The knee pivots and skin weights were checked separately with single-leg steps, knee bends through 90° and ankle flexion. These tests are separate from the saved action.
