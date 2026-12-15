# Male Noble

[Open in Blender](Noble-Male.blend) · [Turnaround](Turnaround.png) · [Standing pose](Stance.png) · [Portrait](Portrait.png)

The file opens on frame 41 in the Noble's standing pose. Switch to frame 1 for the neutral modeling pose. Compare frames 41 and 81 to see how much the head angle and gaze contribute to his expression.

| Frame | Pose |
| --- | --- |
| 1 | Level head, forward gaze and arms extended |
| 41 | Relaxed arms and fingers, chin raised 4°, gaze 2° below level |
| 81 | Same stance with the head and eyes level |
| 121 | Return to the neutral T-pose |

## Editing the model

Use Material Preview to see the skin colors and the plum and gold fabric. The fabric pattern is packed into the file. **F12** renders the portrait. The **START HERE** text in Blender lists the other cameras.

The file contains two independently editable bodies on the same skeleton.

| Body | Use |
| --- | --- |
| **01 Noble / body** | The visible, faceted body has 12,195 vertices. Use it to review the silhouette, pose and facial controls. |
| **06 Original sculpt** | The hidden source has 42,342 vertices, UVs and sculpt face sets. Use it to refine the anatomy and edge loops. |

To work on the source, hide just **01 Noble / body** and enable collection **06** with its monitor icon in the Outliner. The eyes, brows, chest details and briefs are separate pieces shared by both bodies. Edits to one body stay on that copy.

- Turn on overlays in the viewport toolbar, then select **Noble / pose** in the skeleton collection and enter Pose Mode. Duplicate or unlink the pose study action before recording another performance.
- Open **Object Data Properties → Shape Keys** on the visible body to blink each eye independently. Select **Brow and features** to raise either brow.
- Use the **Body**, **Look** and **Hands** bone collections to isolate the 17 body joints, the eyes or the finger segments.

## Scope

The 17 core bones follow the game's naming and hierarchy. Their positions match the character's proportions at a provisional height of 1.88 m. The 121-frame pose study covers lowering the arms, curling the fingers, changing the gaze and returning to the T-pose. The mouth is closed and has no speech controls. The game's arms-down animations still need retargeting. Locomotion and equipment fitting remain untested.

The anatomical starting point was **Body Male – Realistic** from Blender Studio and community contributors' [Human Base Meshes 1.4.1](https://mirror.blender.org/demo/asset-bundles/human-base-meshes/human-base-meshes-bundle-v1.4.1.zip) (CC0). The sculpt, proportions, pointed ears, facial features, materials, clothing and rig were adapted or created for the Noble in Blender 5.3.1.
