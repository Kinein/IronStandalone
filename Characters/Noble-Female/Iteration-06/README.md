# Noble · Female · 06

[Open in Blender](Noble-Female-06.blend) · [Open the viewer](../../Noble/Viewer/index.html)

The nose and eyes are revised from [05](../Iteration-05/README.md). The skull, ears, body proportions and rig retain their previous shapes and positions.

## Nose

Compare 05 and 06 from the front and underneath the nose.

The bridge, tip, nasal wings and nostrils have mirrored geometry. The visible mesh needed 35 faces reconnected on one side. The two sides share the average of their painted colors. Left and right expressions remain independent.

Blender’s X symmetry is enabled on both bodies. The saved base meshes have zero positional difference across the local X mirror plane for all 966 nose vertices on the visible body and 760 on the alternate sculpt. The surrounding face retains its existing asymmetries.

## Eyes

Compare the upper lids and irises at 0°, 43°, 69° and 90°. In Blender, check both sides with the eyes open and closed.

The lids follow the eye surface more closely. The lashes turn up at the tips and follow new arcs during blinks. The blue iris and pupil use a continuous viewing-angle calculation in the Blender material. The globe centers and gaze controls are unchanged.

## Blender checks

Open the file in Material Preview or Rendered view. Frame **17** shows the raised head. Frame **1** is the neutral T-pose. The START HERE text lists the controls. Hide the visible body and enable collection **06** to inspect the alternate sculpt.

- The visible body retains 28,193 quads and 2,732 triangles. One level of subdivision on the lashes brings the full visible character to 81,547 evaluated triangles. The alternate sculpt retains its 42,766 quads.
- Blender 5.3.1 checks passed for the 49-bone rig, skin weights, garment clearance and body self-intersections across 121 frames. Additional checks covered smiles, jaw motion, blinks and the hand study.
- With both blink controls at full strength and the lash mesh visible, no cornea showed in the ten sampled directions per eye on either body. Keep the lashes enabled. Isolating the skin reveals a narrow gap at the outer lid from some angles. The lash mesh passed self-intersection checks at seven blink strengths.
- A separate extreme head turn with the jaw open reproduces one small intersection at the back of the neck in both 05 and 06. Export and in-engine shading remain untested.

The original body source was Body Male – Realistic in Human Base Meshes 1.4.1 by Blender Studio and community contributors, CC0.
