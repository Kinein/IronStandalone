# Noble horse · Iteration 02

[Blender source](Noble-02.blend) · [Game asset](Noble-02.glb) · [Faceted profile](../../../Concepts/Horses/Noble-faceted.png) · [Goldenreach studies](../../../Concepts/Horses/Noble-Goldenreach-faceted.png)

Noble stands **1.72 m at the withers** in the square pose. The gold faceted profile sets the proportions and the direction of the folds. In [Iteration 01](../Iteration-01/README.md) the hair broke into many small planes. Here the mane folds back along the neck in one surface. The tail repeats that rhythm in a separate, continuous mesh with three moving sections. The two concept sheets are packed in the Blender file.

## Inspect and pose

The file opens in Material Preview, in Pose Mode on **Idle** at frame 1. Toggle Overlays to reveal the custom handles. Space plays the clip. Use the Action Editor at the bottom of Layout to change actions.

- Choose **Study** and the **Studio • faceted study** camera at 1536 × 1024 to match the staggered stance and head turn in the drawing. Return to **Idle** at frame 1 to restore the square stance.
- Hide collections **02** and **03** together for the bare silhouette. Disable both for rendering to render without tack.
- Edit the negative Y side. The 24 meshes use live Y mirrors before armature deformation. Keep the custom normals, **Pigment** corner colours and **Surface** UVs. The packed textures supply the embossed leather, lapis, gold trim and embroidered courser.
- See **Noble • Riding rig** and **Noble • Model notes** in Blender for the controls. The [Cinnamon control guide](../../Human-13/Iteration-04/README.md#pose-the-horse) also applies. Noble has its own bind pose, motion scale and attachment points. The bit sockets have moved with the new muzzle.

## Game handoff

The equipped GLB contains **10,000 triangles**, one skinned mesh, one material, 47 joints and at most four normalized influences per vertex. The bare horse with hair and hooves uses 4,778 triangles. Multiply `COLOR_0` by the embedded 2048 × 2048 base colour. Use the 1024 × 1024 packed map for occlusion (R), roughness (G) and metallic (B). Left and right reuse the same texture space. Blender faces −X with Z up. The GLB faces +Z with Y up. Both use metres with the floor at zero.

The game moves the mount and supplies the jump arc. All six clips are in place, authored at 30 fps and sampled at 120 Hz. Play Jump once. The last takeoff contact is frame 8 and the first landing contact is frame 28. Study is for Blender only.

| Action | Blender frames | Length | Metres per cycle | Speed at 1× |
| --- | --- | ---: | ---: | ---: |
| Idle | 1–151 | 5.0 s | 0 | 0 |
| Walk | 1–37 | 1.2 s | 1.452 | 1.210 m/s |
| Trot | 1–25 | 0.8 s | 2.222 | 2.778 m/s |
| Canter | 1–22 | 0.7 s | 2.981 | 4.259 m/s |
| Gallop | 1–19 | 0.6 s | 3.905 | 6.508 m/s |
| Jump | 1–37 | 1.2 s | Game controlled | Play once |

After advancing the animation, update world matrices before reading the sockets. In GLB space left is +X. The socket axes are local +Y forward and +Z up. Adjust the rider for its seated hip height and align its hands to the reins.

| Joint | GLB rest position in metres (X, Y, Z) |
| --- | --- |
| Seat | 0, 1.71467, −0.01333 |
| Bit.L / Bit.R | ±0.09867, 1.84000, 1.23867 |
| Footrest.L / Footrest.R | ±0.43467, 0.96533, 0.09333 |

## Rebuild

Run from the repository root in Blender 5.3. The script reuses the [riding horse bake and export functions](../../Human-13/Iteration-04/export.py) and separates overlapping UVs before mirroring. It checks the resulting skin, materials, triangle count, joints and clips before replacing the output. Append `-- path/to/preview.glb` to write a separate copy.

```sh
horse=Characters/Horses/Noble/Iteration-02
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --disable-autoexec -t 5 \
  "$horse/Noble-02.blend" --python-exit-code 7 -P "$horse/export.py"
```
