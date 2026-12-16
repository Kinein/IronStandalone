# Noble · Female · 02

[Open in Blender](Noble-Female-02.blend) · [Compare 01 and 02](Changes.png) · [Portrait](Portrait.png)

The comparison shows [Iteration 01](../Iteration-01/README.md) above 02. Each column uses the same camera angle, lighting and head pose for both versions.

## What to inspect

- [Ear close-up](EarDetail.png) and [rear views](Back.png). Each ear joins the skull through one continuous loop. The raised outer rim tapers toward the point. A smaller fold, a recessed bowl and a rounded lobe give the base depth. Both ears follow the head bone.
- [Front, three-quarter and profile](Head.png) and [additional angles](Turns.png). The cheek turns under the outer eye. The forehead, sockets, bridge of the nose, lips and jaw have new depth. The eye pivots moved with the sockets. The [Noble eye colors](../../Noble/Shared/README.md) are unchanged.
- [Expressions](Gestures.png). The study shows a level gaze, a slight smile, a blink and a downward glance. The upper lashes follow the lids.

The v8 design remains the reference for the character. The [Vittoria Ceretti portfolio](https://www.thesocietymanagement.com/book-portfolio/158-vittoria-ceretti.web) and [Cate Blanchett editorial photographed by Gianluca Fontana](https://www.fashiongonerogue.com/cate-blanchett-poses-armani-io-donna-shoot-gianluca-fontana/) informed the transition from the cheek to the lower eyelid and the projection of the nose and chin in profile. The photos are external references only.

## Blender

Open in Material Preview or Rendered view. The file opens on frame **17** with the chin raised 3.25°. Frame **1** is the neutral T-pose. Frame **41** is the standing portrait. The START HERE text lists the cameras and controls.

The visible body contains 21,260 quads and 596 triangles. The full visible character evaluates to 63,457 triangles. To work on the 42,766-quad alternate sculpt, hide the visible body and enable collection **06**. The ear topology changed on both bodies, so vertex indices from 01 cannot be reused directly. Keep the point attributes for the skin shader. The ear UV islands are in tile 1051.

## Verification

Blender 5.3.1 checks cover both bodies, the 49-bone rig, normalized skin weights, garment fit and self-intersection through all 121 frames. Additional tests cover the hand study, a raised arm, a stride, a seated bend and six strengths of each blink, smile and jaw control. A front visibility test checks that both lids cover the eyes at full blink. In-engine shading and export remain untested.

The base mesh and rig come from [Iteration 01](../Iteration-01/README.md), derived from [Noble B6](../../Noble-Male/Iteration-B6/README.md). The original body source was Body Male – Realistic in Human Base Meshes 1.4.1 by Blender Studio and community contributors, CC0.
