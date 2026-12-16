# Noble · Female · 09

[Open in Blender](Noble-Female-09.blend) · [Compare the torso](Anatomy.png) · [Full figure](Figure.png) · [Relaxed stance](Relaxed.png)

The comparison shows [08](../Iteration-08/README.md) above 09 at the same scale. The arms are cropped for this study only. The full figure shows the T-pose from the front, side and back.

## Body

The rib cage and waist have more depth. The shoulder blades, spinal groove, abdominal wall and pelvis follow longer curves. The bust has a rounder profile, and the glutes sit higher with a smoother transition into the upper thighs. The visible mesh has additional loops through the torso and hips. The head and hands retain their positions and expression controls from 08.

## Clothing and gear

Use **Material Preview** or **Rendered** view. Each body has a packed 3840 × 1536 RGBA texture on its second UV set, **Silk**. The first UV set, **UVMap**, remains active. The **Court silk** material node mixes the plum and gold color into the skin using the texture alpha. The straps, bodice and briefs add no geometry, thickness, displacement or bump.

Fit gear directly to the body. Preserve the Silk UV set and alpha mask when transferring the design to a game material. The separate clothing meshes remain available in 08.

## Blender checks

Frame **1** is the neutral T-pose, **17** is the raised-head T-pose and **41** is the relaxed stance. The alternate quad sculpt is in collection **06**.

Both bodies passed self-intersection checks through all 121 frames. Additional checks covered the hand pose, blinks, smiles and jaw motion. The visible body has 32,552 quads and 3,374 triangles. The full visible character evaluates to 74,150 triangles, including the eyes, brows and lashes. The alternate body retains 42,766 quads. Gear fitting, export and in-game shading remain untested.

The original body source was Body Male – Realistic in Human Base Meshes 1.4.1 by Blender Studio and community contributors, CC0.
