# Aldmere field walks

Open [the standalone game](../../index.html), recruit a Hand if needed, then hold Ctrl and release over a portrait. Pick a numbered stop in the travel bar at the top. Move the pointer there to reveal the bar again.

| Stop | In the world | Traveller |
| --- | --- | --- |
| [01 Brackenford](../../screenshots/aldmere-gameplay/01-brackenford.png) | Watermill, bridge, cottages and winged postbox | Courier |
| [02 Bellhaven](../../screenshots/aldmere-gameplay/02-bellhaven.png) | Lanterns, market stalls and a jeweller tossing a coin | Rook |
| [03 Deepwood](../../screenshots/aldmere-gameplay/03-deepwood.png) | Roots, stream crossing, woodland plants and Fiddlehead Elk | Scout |

The links above show the original concepts. Each travel button sets the camera and holds a pose with a compact HUD. The compass and action symbols are decorative during this view. Moving resumes the ordinary camera, controls and HUD. The travel costume follows the Hand's skeleton until you press Escape, leave the area or enter combat. Saved appearance and equipment stay unchanged.

## Editing the models

[Field-Walks.blend](Field-Walks.blend) contains the meshes laid out for inspection. Use vertex colors or Material Preview to see the paint. Keep the mesh names, local origins and face-corner color attribute `Paint`. The game places the named meshes independently and uses the origins as pivots. Moving a whole object in the Blender gallery leaves its placement in the game unchanged. Blender coordinates `(x, y, z)` export as `(x, z, -y)`. The exporter applies rotation and scale, triangulates the evaluated geometry and packs the paint into `COLOR_0`.

Run these commands from the repository root with Blender 5.3.1. On macOS, set the executable path once.

```sh
BLENDER=/Applications/Blender.app/Contents/MacOS/Blender
```

To publish edits saved in the Blender file, run

```sh
"$BLENDER" -b --factory-startup --disable-autoexec tools/fieldwalks/Field-Walks.blend \
  --python-exit-code 1 --python tools/fieldwalks/publish.py
```

To regenerate everything from [build.py](build.py), run the command below **only if you want to overwrite the Blender file**, including any manual edits. This uses the raised-head pose from the [existing Fiddlehead Elk](../../Deepwood/Fiddlehead-Elk/Fiddlehead-Elk.blend).

```sh
"$BLENDER" -b --factory-startup --disable-autoexec \
  --python-exit-code 1 --python tools/fieldwalks/build.py
```

Both commands write [the GLB](../../assets/field-walks.glb) and embed a compressed copy in `index.html` for offline play. The game builds the surrounding terrain, water and lighting at runtime. Run the following check to verify the two copies match, load the meshes and exercise traveller movement and restoration.

```sh
node --test tests/field-walks.test.cjs
```
