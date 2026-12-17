# Noble eyes

[Blender asset](Noble-Eyes.blend) · [Open the viewer](../Viewer/index.html)

All Nobles share deep blue pupils, brighter sapphire irises, dark blue outer rings and white sclerae. Keep the white visible on either side of the iris in the neutral gaze. This color choice supersedes the earlier concept paintings for male and female Nobles.

## Fit to a new character

1. In Blender, choose **File → Append**, open **Noble-Eyes.blend**, then choose **Collection → Noble • Sapphire eyes**. The two meshes share one material. The preview lights and camera stay in the library.
2. Position **Eye.L** and **Eye.R** at the character’s gaze pivots. Each object rotates about its own center. The pair faces −Y with +Z up. Its initial spacing comes from the male B6 model. Adjust the spacing and uniform scale to fit the new sockets.
3. Attach each globe to the matching gaze control. Check a full blink on each side and inspect the iris from the front and at an angle.
4. Keep the **Color** and **Cornea** point attributes and **Meridian** UV map. The material uses all three. View the result in Material Preview or Rendered mode.

The standalone asset contains independent copies of the [B6 eyes](../../Noble-Male/Iteration-B6/README.md). Changes to one file stay in that file. Verified by appending the pair into an empty Blender 5.3.1 scene. The material has not been tested in the game engine.
