# Cinnamon 04 · Human riding horse

Open [Human-13-04.blend](Human-13-04.blend) to animate or [Human-13-04.glb](Human-13-04.glb) to load the saddled mount in the game. The [comparison viewer](../../Viewer/index.html) shows the original illustration poses.

## Pose the horse

The Blender file opens in Pose Mode on **Idle**, frame 1. Press Space to play. Choose another action in the Action Editor at the bottom of Layout. The Text Editor contains **Cinnamon • Riding rig** and the separate modeling notes.

For a new pose, stop at Idle frame 1 and unlink the action with the X beside its name. The six actions have fake users. Show controls with the viewport's Overlays toggle. Use the eye icons in **Armature Data → Bone Collections** to reveal secondary controls.

| Control | Use |
| --- | --- |
| Root | Move the large ground outline to place the whole horse. |
| Body | Move the handle beneath the belly to shift weight while the feet stay planted. |
| IK.Fore.L, IK.Hind.L and their .R counterparts | Drag a horseshoe to place the foot. Rotate it to roll the hoof. Lift it to fold the limb. The legs have fixed length. |
| Leg fine controls | Move Pole to steer the elbow or stifle. Rotate Flex and Heel about local Z to adjust the cannon and pastern. |
| Leg FK | On the hoof control, set the **IK** custom property to 0 for manual rotation or 1 for foot placement. Match the pose before switching. **Auto fold** adjusts the bend on lift. |
| Head and tail | Turn the head and neck, open the lower jaw, flick either ear, or pose the forelock and three tail sections. |
| Tack | Move Rein to change the drape. Rotate Leather to swing the strap and Stirrup to turn the iron. |

Blender uses metres, −X forward and +Z up. The 19 mesh objects each retain a live Y mirror. Edit the −Y half, the horse's left. The modifier stack mirrors the weights, applies any drawing stance, then deforms with the armature. Keep **Cinnamon • anatomy → Relaxed stance** at 0 during animation and export. To check the artwork, use the [reference pose settings](../../Viewer/README.md#edit-in-blender).

## Use the GLB

The equipped horse has **10,000 triangles**, one skinned mesh, one material and 47 game joints. Blender keeps the additional controls and solver bones. The GLB uses metres, **+Z forward and +Y up**. In the rest pose all four soles sit at Y = 0. Enable `COLOR_0` and the embedded base colour, occlusion and metallic-roughness maps. Weights are normalized with up to four influences per vertex.

The game should translate and steer the mount's scene, then update the animation and world matrices before reading the sockets. These are joint names in the GLB. Some loaders change punctuation in node names. In Three.js the original name is available as `bone.userData.name`.

| Socket | Rest position in GLB metres (X, Y, Z) | Use |
| --- | --- | --- |
| Seat | 0, 1.5256, 0.012 | Centre of the seat surface. Offset the rider's pelvis by its seated height. |
| Footrest.L / Footrest.R | ±0.384, 0.868, 0.048 | Targets at the two stirrup treads. |
| Bit.L / Bit.R | ±0.080, 1.384, 1.232 | Head-side anchors for rein placement. |

Left is positive X in the GLB. The sockets' local +Y points forward and local +Z points up. For a rider authored with +Z forward and +Y up, apply the change from the socket's bind rotation to its animated rotation. The reins follow the horse. A rider's hands require separate alignment.

## Motion

All six clips are in place. Apply travel and jump height in the game. To match a looping gait to ground speed, multiply its playback rate by the ratio of desired speed to the speed in this table. For example, a 2.525 m/s trot uses a rate of 1.

| Action | Blender keys at 30 fps | Seconds | Metres per cycle | Speed at 1× |
| --- | --- | ---: | ---: | ---: |
| Idle | 1–151 | 5.0 | 0 | 0 |
| Walk | 1–37 | 1.2 | 1.32 | 1.100 m/s |
| Trot | 1–25 | 0.8 | 2.02 | 2.525 m/s |
| Canter | 1–22 | 0.7 | 2.71 | 3.871 m/s |
| Gallop | 1–19 | 0.6 | 3.55 | 5.917 m/s |
| Jump | 1–37 | 1.2 | Game controlled | Play once |

For Blender loop playback, stop one frame before the closing key. Canter and Gallop lead with the left forefoot. For Jump, the last takeoff contact is at frame 8 and the first landing contact is at frame 28. The game supplies the flight arc between them. The exporter samples the solved joints at 120 Hz to reduce foot drift between authored frames.

## Rebuild the game file

Run [export.py](export.py) in background Blender 5.3 from the repository root. It uses Blender's bundled NumPy, Cycles and glTF exporter. The source stays unchanged. The script checks the skin, textures, sockets, clips and triangle count before replacing the GLB.

```sh
horse=Characters/Horses/Human-13/Iteration-04
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --disable-autoexec -t 5 \
  "$horse/Human-13-04.blend" --python-exit-code 7 -P "$horse/export.py"
```

Append `-- path/to/preview.glb` to write a separate copy. The game asset and the illustration comparison have independent export paths.
