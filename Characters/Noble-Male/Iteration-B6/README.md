# Male Noble · B6

[Open the rigged character](Noble-Male-B6.blend) · [B5 and B6 from three angles](Changes.png) · [Front drawing comparison](Frontal.png) · [Standing portrait](Portrait.png)

The [new head](Head.png) keeps the high cheekbones and adds volume beneath them. The chin sits slightly behind the lower lip in profile. The jaw tapers from broad corners into a rounded chin with a flatter base. The pose, hands and clothing carry over from [B5](../Iteration-B5/README.md).

The new [Noble eye color](../../Noble/Shared/README.md) applies to every Noble. Both eyes in this file share one material. The character is self-contained and does not require the separate eye library. The earlier drawings still show the original eye color.

## Inspect in Blender

The file opens on frame **17** with the chin raised 3.25° and gaze angled down 1.625°. Frame **1** shows the level T-pose. Frame **41** shows the relaxed stance. **81** levels the head in that stance and **121** returns to the level T-pose.

Use Material Preview or Rendered view. The cameras **Head front**, **Head turn**, **Chin profile** and **Noble eyes** frame the revised areas. The **START HERE** text in Blender describes the rig and actions. To edit the 42,426-quad sculpt, hide the visible body and enable collection **06**. The two bodies share the skeleton and store their own edits.

## Checks

Both bodies passed self-intersection and clothing checks on all 121 frames and in the hand study. Both eyelids closed in the frontal visibility test. Each blink was checked at six strengths. The rig has 49 bones and the visible character totals 49,380 triangles. Eight images are packed into the file.

The front head outline overlaps the original drawing by 98.06% on frame 17, using the same intersection-over-union measurement as B5. This measures the silhouette only. The profile views show the change in depth. In-engine lighting, materials and animation retargeting remain untested.

The two photos guided anatomy and are excluded from the files. The character builds on the project’s v8 front drawing and the B5 sculpt. The underlying body is **Body Male – Realistic** from [Human Base Meshes 1.4.1](https://mirror.blender.org/demo/asset-bundles/human-base-meshes/human-base-meshes-bundle-v1.4.1.zip), Blender Studio and community contributors, CC0. Modeled and rendered in Blender 5.3.1.
