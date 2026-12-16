# Male Noble · B5

[Open B5 in Blender](Noble-Male-B5.blend) · [Front drawing, B4 and B5](Frontal.png) · [Full T-pose comparison](Comparison.png)

This revision uses the front figure of the approved v8 drawing for the character design. The three hand photographs guided anatomy and finger movement. The photographs are excluded from the project. The edits are confined to the head, hands and wrist transitions. The rest of the body and clothing carry over from [B4](../Iteration-B4/README.md).

## Inspect the model

The file opens on frame **17** with the chin raised 3.25° and gaze angled down 1.625°. Frame **1** is the level modeling T-pose. Frame **41** shows the relaxed stance, frame **81** levels the head and frame **121** returns to the T-pose.

- [Head from three angles](Head.png) shows the more hooded eyes, softer light across the nose, longer cheek planes, wider jaw corners and reshaped ear attachments. The eye controls and blink shapes follow the revised sockets.
- [Back of the hand and palm](Hands.png) shows the tapered finger pads, thumb webbing and knuckles. The nail beds and beveled rims form part of the continuous hand mesh.
- [Curled fingers from three angles](Gesture.png) shows how the fingers bend by different amounts. At frame **17**, select the armature and choose **Noble / hand study** in the Action Editor. Switch back to **Noble man / pose checks** for the main timeline.

Use Material Preview for the painted colors. The cameras **Head front**, **Head turn**, **Hands front**, **Palm** and **Inside** give closer views. To inspect the front drawing, enable collection **07** in front orthographic view with overlays on. The **START HERE** text in Blender lists the controls.

## Front silhouette

| Frame 17 | Head with ears | Both hands | Whole figure |
| --- | ---: | ---: | ---: |
| B4 | 95.86% | 96.04% | 98.39% |
| B5 | 98.09% | 95.94% | 98.53% |

The percentages measure the intersection of the model and drawing silhouettes divided by their union. The comparison uses the front 864 × 763 pixels of the drawing at its original scale. The head sample ends at row 88. The hand sample covers the outer 140 pixels on each side above row 200. These small regions are sensitive to a few pixels at the edges.

The drawing gives the fingertips slightly different reaches. B5 keeps matching proportions on the two sides for posing. The hand outlines differ from B4 by four additional mismatched pixels in total. The outline measurement cannot capture the new nail beds, expressions or how the fingers bend.

## Editing and verification

The visible character totals **49,380 triangles**. The body contains 20,748 quads and 692 transition triangles. The editable 42,426-quad sculpt in collection **06** shares the 49-bone rig. Hide the visible body before enabling the sculpt. Each mesh stores its own edits.

The finger UVs use tile 1040. The body and hands have separate material assignments and share coordinate attributes. Keep both assignments across the wrists. All eight images are packed into the file.

After reopening the file in Blender, both bodies passed mesh and skin weight checks. Tests covered self-intersection and clothing clearance on both meshes through all 121 frames and in the separate hand pose. The two blink shapes were tested at six strengths each. The model still needs in-engine tests for materials, equipment fit and animation retargeting.

The underlying body is **Body Male – Realistic** from [Human Base Meshes 1.4.1](https://mirror.blender.org/demo/asset-bundles/human-base-meshes/human-base-meshes-bundle-v1.4.1.zip), Blender Studio and community contributors, CC0. Modeled and rendered in Blender 5.3.1.
