# Noble horse · Iteration 01

[Blender source](Noble-01.blend) · [Game asset](Noble-01.glb) · [Faceted profile](../../../Concepts/Horses/Noble-faceted.png) · [Goldenreach studies](../../../Concepts/Horses/Noble-Goldenreach-faceted.png)

The palomino measures **1.72 m at the withers**. It uses Cinnamon 04’s limb topology and riding controls. The upright neck, head carriage, deeper chest, tapered flank, swept mane, long tail and ceremonial saddle follow the gold Noble study. The Goldenreach sheet supplies alternate views of the folds and fittings. Both sheets are packed in the Blender file.

## Inspect and pose

Open the Blender file in Material Preview for the white markings and gold embroidery. The file opens in Pose Mode on **Idle** at frame 1. Toggle Overlays to reveal the custom handles. Space plays the clip. Use the Action Editor at the bottom of Layout to change actions.

- **Study** holds the staggered stance with the head turned. Use the **Studio • faceted study** camera at 1536 × 1024 for the illustrated framing. Choose **Idle** at frame 1 to return to the symmetric stance.
- Hide collections **02** and **03** together to see the bare silhouette. Disable both for rendering to render without tack.
- Edit the negative Y side. The 21 mesh parts have live Y mirrors before armature deformation. Keep the **Pigment** corner colours and **Surface** UV layers. The coat uses Surface for the blaze and stockings. The saddlecloth uses the packed **Courser in gold thread** image.
- Use the **Noble • Riding rig** and **Noble • Model notes** texts in Blender for control details. The [Cinnamon control guide](../../Human-13/Iteration-04/README.md#pose-the-horse) also applies. Noble has its own bind pose, socket positions and motion scale.

## Game handoff

The equipped GLB contains 10,000 triangles, one skinned mesh, one material, 47 joints and at most four normalized influences per vertex. Bare anatomy with hair and hooves uses 5,166 triangles. Render with `COLOR_0`, the embedded base colour and the packed occlusion, roughness and metallic maps. Blender faces −X with Z up. The GLB faces +Z with Y up. Both use metres and the same floor.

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
| Bit.L / Bit.R | ±0.09067, 1.82400, 1.20533 |
| Footrest.L / Footrest.R | ±0.43467, 0.96533, 0.09333 |

## Rebuild

Run from the repository root in Blender 5.3. The script reuses the [riding horse bake and export functions](../../Human-13/Iteration-04/export.py) and checks the resulting skin, materials, triangle count, joints and clips before replacing the output. Append `-- path/to/preview.glb` to write a separate copy.

```sh
horse=Characters/Horses/Noble/Iteration-01
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --disable-autoexec -t 5 \
  "$horse/Noble-01.blend" --python-exit-code 7 -P "$horse/export.py"
```
