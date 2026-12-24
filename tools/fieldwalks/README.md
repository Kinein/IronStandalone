# Aldmere field walks

Open [the standalone game](../../index.html), recruit a Hand if needed, then hold Ctrl and release over a portrait. Pick a numbered stop in the travel bar at the top. Move the pointer there to reveal the bar again.

| Stop | In the world | Traveller |
| --- | --- | --- |
| [01 Brackenford](../../screenshots/aldmere-gameplay/01-brackenford.png) | Watermill, bridge, cottages and winged postbox | Courier |
| [02 Bellhaven](../../screenshots/aldmere-gameplay/02-bellhaven.png) | Lanterns, market stalls and a jeweller tossing a coin | Rook |
| [03 Deepwood](../../screenshots/aldmere-gameplay/03-deepwood.png) | Roots, stream crossing, woodland plants and Fiddlehead Elk | Scout |

The links above show the original concepts. Each travel button sets the camera and holds a pose with a compact HUD. The compass and action symbols are decorative during this view. Moving resumes the ordinary camera, controls and HUD. The travel costume follows the Hand's skeleton until you press Escape, leave the area or enter combat. Saved appearance and equipment stay unchanged.

## From asset sheets to the game

The [mill](concepts/01-brackenford.png), [goldsmith](concepts/02-bellhaven.png) and [root arch](concepts/03-deepwood.png) sheets show the intended materials, proportions and details. [Generation notes](concepts/README.md) include the prompts and references.

[studies.py](studies.py) runs after the original kit has been built. It replaces the featured scenery at the existing object origins, then adds a shared painted surface to selected props. Building the base kit first preserves its deterministic random sequence, including the character paint. The wheel rotates independently of the mill. The flow over the wheel and its spray are generated in the game.

[embellish.py](embellish.py) builds the stone bridge, mill fittings, draped canopy, brocade, shop windows, lantern brackets and plants for the riverbanks. The placement code in the game keeps the arc of the walkable bridge aligned with the Blender model. The mill wheel, flume, spray and masonry share a local frame.

The four tiles in [causeway.jpg](concepts/causeway.jpg) supply the two roads, woodland soil and grass. The material uses local metres so the brushwork stays in place under a moving camera. At Bellhaven the shader projects nearby stall and street lights across the paving. [leafwork.png](concepts/leafwork.png) supplies the leaf tips, ferns and wildflowers. The game bends a small mesh for each spray and anchors it to a branch or the ground. Each asset keeps its orientation when the camera turns.

## Following the routes

The [landscape sheet](concepts/04-horizons.png) guides the scenery built by [horizons.py](horizons.py) after the first three studies. The roads and the models share the overworld height field. Each road uses local coordinates in metres.

- At Brackenford, follow the path between the cottages, take the right fork and follow the switchbacks up Wing Hill. The path leads between the two piers.
- At Bellhaven, pass under the market arch and bear left towards the lit gatehouse. The street to the left below the gatehouse leads across the viaduct. The lower lane crosses beneath it. The houses are exterior models.
- At Deepwood, cross the stream and turn upstream on the far bank. Each old tree combines an `Ancient` trunk with seven or eight `CrownBough` branches. The trail threads between the roots.

[vistas.py](vistas.py) builds the additional scenery after [horizons.py](horizons.py). The [Brackenford](concepts/01-brackenford-study.jpg), [Bellhaven](concepts/02-bellhaven-study.jpg) and [Deepwood](concepts/03-deepwood-study.jpg) studies show the main silhouettes, close details and plant shapes. Only the [day and dusk clouds](concepts/clouds-study.jpg) go on the sky dome. The far peaks behind Wing Hill use the same height field as the roads.

| Landmark | In the world | Where to edit |
| --- | --- | --- |
| Wing Hill | Four courses of stone feathers span 136 m. Six ledges rise to the gap between the wings. | The Wing Hill feature, `summitRoad` and `millHill` in the game, and `Monument` in the Blender kit |
| Bellhaven | The inner keep rises 93 m above its pivot including the pennant. The nine viaduct arches span 90 m. | `crownFrame`, `crownRoad`, `viaduct` and the `Donjon` and `KingRoad` meshes |
| Deepwood | A 30 m root arch spans the cascades. The old trees vary individually around a base scale of 2.24. | `groveRoad`, `treeScale`, the root assembly and the stream profile |

In `index.html`, `WalkBuilder.at` accepts a final uniform scale for an assembly. It scales child transforms, collision shapes and light positions together, and returns sampled ground heights in local units. The landmark dimensions above are measured after placement. Several meshes extend well below their pivots to meet sloping ground.

Keep bridge collision, terrain and building placement together when editing the routes. The upper streets use `crownFrame` units. Convert endpoints and widths to site metres before calling `deck`. Street lamps, barrels and crates use the inverse scale to stay at human scale beside the buildings. The arch openings leave the lower lane clear.

## Beyond the first three views

| Starting point | Where to go on foot | What to look for |
| --- | --- | --- |
| Brackenford | Cross the mill bridge, then take the stairs or the cart track up to the orchard gate. The lane continues into the Cider yard. | Apple carts, a bell over the gate, an open letter hatch and a blue satchel |
| Brackenford | Stay on the road towards the wings. Branch off at the dovecote, or follow the switchbacks between the pillars to the summit. | Dry stone walls, field gates, sheaves, the loft tally and views back across the village |
| Bellhaven | Pass through the market arch and bear left into Signal Court. Bakers’ Row is a separate way through the block. | The watch ledger under the arcade, a winch opposite, moving clock hands and wet flagstones |
| Bellhaven | Climb to the keep and follow the upper street across the viaduct. The gate beside the brass dial opens onto a descending path. | The west terrace, a rotating globe and a lamp trail to the Silk Road, Mayfield Circuit and Foundry Row |
| Bellhaven | Take the lower lane beneath the viaduct and descend five flights to the quay. | A moored night boat, a freight slip and the gate reflected in the water |
| Deepwood | Cross the first ford and follow the stream past the root arch. The upper crossing, footbridge and steps form a loop. The trail continues to the spring. | A cedar shelter with a pigeonhole desk and a dry page |

### Two for home

Use **F** at a note, desk or winch. The miller, the dovecote tally, the watch ledger and the dock slip give clues in any order. Read the dry page on the far side of the Deepwood bridge, then use the winch in Signal Court. The bell swings twice and red flags appear at the tower and orchard. Visit the correspondents again for their replies. This small story lasts for the active world session. It adds no save fields.

### Placing the scenery

The nine [concept sheets](concepts/README.md#the-winged-post) guide these Blender sources.

| Source | Models and placement |
| --- | --- |
| [waymarks.py](waymarks.py) and [groves.py](groves.py) | Ford slabs, pack bridge, mail shelter, mother cedar, oak and fir variants. The bridge and stairs have separate walkable surfaces in `cedarRelay`. |
| [posthouse.py](posthouse.py) and [pigeonry.py](pigeonry.py) | Orchard gate, cart, trees, stairs, dovecote and farm buildings. Keep the two approaches beside the stairs open. |
| [horology.py](horology.py) and [bakehouse.py](bakehouse.py) | Signal Court and the two bakery fronts. The clock hands, bell, winch and flags use separate pivots. The shop fronts meet the existing kitchen. |
| [waterside.py](waterside.py) | Quay, skiff, pier foundations, landing and lock stairs. The upper road, underpass, canal and jetty have different elevations. |
| [west.py](west.py) | West dial, moving celestial globe, wind rose, quatrefoil railing, seat and Silk Gate. Keep the tilted axis and dial centre together when editing the globe. |
| [harvest.py](harvest.py) | Wayleaf, bramble and banded alder use the existing gathering interactions. |
| [silhouettes.py](silhouettes.py) | Fifteen reduced meshes for distant or small instances. The close models retain the original pivots. |

The relocated landmarks share heights and road coordinates with the terrain worker. The upper ward uses two metres per unit. `quayOrigin` and `spurOrigin` mark the transitions back to metres for the basin and west lookout. The three wet surfaces share two short-range reflection passes. Only a visible surface near the camera needs a reflected view.

After changing a road or slope, run `node tools/trail-sites.cjs` followed by `node tools/balance.cjs`. Both accept `--check` to validate the saved data. The field tests cover the two viaduct levels, the quay, a traveller-width corridor on the descent, the sky globe pivot and replies along the post route.

## Editing the models

[Field-Walks.blend](Field-Walks.blend) contains the meshes laid out for inspection. Use vertex colors or Material Preview to see the paint. Keep the mesh names, local origins and face-corner color attribute `Paint`. The game places the named meshes independently and uses the origins as pivots. Moving a whole object in the Blender gallery leaves its placement in the game unchanged. Blender coordinates `(x, y, z)` export as `(x, z, -y)`. The exporter applies rotation and scale, triangulates the evaluated geometry and packs the paint into `COLOR_0`.

Run these commands from the repository root with Blender 5.3.1. On macOS, set the executable path once.

```sh
BLENDER=/Applications/Blender.app/Contents/MacOS/Blender
```

Material Preview shows the packed texture multiplied by the corner colors. Preserve the `Brushwork` UV layer on those meshes and keep one shared packed JPEG. The four swatches in [materials.png](concepts/materials.png) are timber, plaster, stone and bark, in reading order. To update the neutral [detail map](concepts/brushwork.jpg) after changing the painting, run this optional bake before regenerating the Blender file.

```sh
"$BLENDER" -b --factory-startup --disable-autoexec \
  --python-exit-code 1 --python tools/fieldwalks/bake.py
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

Both commands write [the GLB](../../assets/field-walks.glb) and embed a compressed copy in `index.html` for offline play. Both commands also refresh the embedded sky, ground and foliage textures. The game builds the surrounding terrain, water and lighting at runtime. Run the following check to verify the two copies match, load the meshes and exercise traveller movement and restoration.

```sh
node --test tests/field-walks.test.cjs
```

## Exporting the scenery on its own

Use the saved master to make a Blender library and GLB of the 160 environment meshes. This keeps characters, the elk and the animated coin out of the selection. It leaves the master and the standalone page unchanged.

```sh
"$BLENDER" -b --factory-startup --disable-autoexec \
  --python-exit-code 1 --python tools/fieldwalks/scenery.py
```

The command writes `Aldmere-Scenery.blend` and `Aldmere-Scenery.glb` in `local-specs/aldmere-detail/`. The 26 collections group the assets by use. Object origins match the game pivots. Select both `Lantern` and `Glass` when moving the assembled lamp. The game animates `Spray` and turns the wheel in code, so these pieces are stationary in the gallery.

The detailed props use face and vertex occlusion baked into the corner colors. Use `variation()` for additional work on an existing mesh so changes to its random sequence stay local. Keep each spray droplet inside its 0.11 m column in the horizontal plane so all its vertices share one flight phase.
