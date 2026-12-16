# Noble · Female · 07

[Open in Blender](Noble-Female-07.blend) · [Front, three-quarter and profile](Head.png) · [Compare with the v8 drawing](Reference.png)

The three new reference screenshots guide the depth and placement of the features. The v8 drawing still sets the frontal proportions and the profile. Both versions of the head keep smooth shading, the existing topology and the blue Noble eyes.

## Review the form

[Compare 06 and 07 in gray](Volumes.png) under the same lighting. Each column uses the same camera for both rows. The comparison isolates the head and caps the neck for the render only. The [color views](Study.png) show the intact character.

At frame **17**, select a camera in the **05 · Portrait studio** collection and use its Width and Height properties for the render dimensions. The three angles are estimates from the screenshots.

| Camera | What to look for |
| --- | --- |
| Study 1 · Three quarter | The brow follows the socket. The cheek rises under the outer eye and turns toward the lower ear root. |
| Study 2 · Crown | The forehead flows into a fuller curve behind the temples. The ears sweep back from a broader base. |
| Study 3 · Jaw | The line from the chin to the angle below the ear is more continuous. The lower lip, chin and underside of the nose have clearer separation. |

The default camera still frames the full figure. Frame **1** is the neutral T-pose. The START HERE text lists the controls. Hide the visible body and enable collection **06** to inspect the alternate quad sculpt.

## Checks in Blender 5.3.1

- Both meshes passed self-intersection and garment checks over the 121-frame pose sequence. All body shape keys below the neck match [06](../Iteration-06/README.md). The visible character evaluates to 81,547 triangles. The alternate body has 42,766 quads.
- A small fold at the upper neck during the open-jaw turn in 06 was corrected by blending the neck and head weights over more vertices. Each mesh passed 30 additional turns with the jaw open, including turns in both directions up to 32° combined across the neck and head.
- The nose retains exact local X symmetry on both base meshes. Blink, smile and jaw controls passed at six strengths. See the [expression study](Gestures.png).
- Keep the lashes enabled. With both eyes closed, no cornea was visible from ten sampled angles per eye on either body. The isolated skin can still show a narrow gap near the outer lid. Export and in-game shading remain untested.

The original body source was Body Male – Realistic in Human Base Meshes 1.4.1 by Blender Studio and community contributors, CC0.
