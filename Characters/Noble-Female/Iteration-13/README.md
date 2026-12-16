# Noble · Female · 13

[Open in Blender](Noble-Female-13.blend) · [Full body](Changes.png) · [Three-quarter view](Upper.png) · [Face from three angles](Head.png) · [Open the viewer](../../Noble/Viewer/index.html)

Female 13 uses [Female 12](../Iteration-12/Noble-Female-12.blend) with a new shading layer. Broad, angled highlights follow the temples, cheekbones, collarbones, shoulders and limbs. Narrow shadows define the jaw and the planes of the torso. Both versions have identical geometry, expression controls, rig weights, blue eyes and baked clothing. [Female 11](../Iteration-11/Noble-Female-11.blend) remains available separately.

In Blender, use **Material Preview** or **Rendered**. In the body's Shader Editor, find **Plane strength** in the **Noble / cut planes** frame. Set its factor to 0 for the original colors, 1 for the full treatment, or any value in between. The alternate quad sculpt has its own material with the same control. The packed map stores front, back and profile shading in its red, green and blue channels. Coordinates and weights on the mesh keep the planes attached as the character moves.

Frame 1 is the neutral T-pose, frame 17 shows the concept T-pose and frame 41 shows the relaxed stance. Both meshes passed the 121-frame pose checks. In the viewer, compare 12 and 13 with **Linked** enabled and toggle **Clay** to inspect the shared shape.
