# The western route

Open [Western-Route.blend](Western-Route.blend) in Blender 5.3. It opens at the expedition wagon. Use the scene menu and **F12** to render a view. The solid viewport uses painted vertex colours. Cycles adds the packed brush texture, volume, metal, silk, light and shadows. There is a short guide in the **Start here** text block.

This is the scenery for **Greenhollow, Silkwood and Deepwood**. Choose **Walk from wagon** in [the game](../../../index.html) or [start at the wagon](../../../world.html#wagon) directly. Other regions retain the original blockout. The route contains no actors, creatures or quest logic. The [play and rebuild guide](../README.md) covers controls, collisions and exporting this file with [export.py](export.py).

## Find a place

| Scene | What to inspect |
| --- | --- |
| 00 · Western route | The 84 source models, grouped by region and shared pieces |
| 01–05 · Greenhollow | Broken wagon, scout tent, four houses around the well, the translator’s kitchen and the two heights of Hollowbank |
| 06–09 · Silkwood | Dye yard, cut cloth on Birch Walk, the webbed passage with a shaft on the side, and the final shroud in Moth Glade |
| 10–13 · Deepwood | Greenward Lodge, supper for two, the opening in the old oak and the Root Room |
| 14 · Western survey | All exterior locations together on the three zones of the Draft 7 terrain |

The 13 studies use their own lighting, local terrain and prop arrangements. The survey uses the game’s site coordinates and 10 m terrain grid. The last few metres of road bend to fit the doors and work yards. The cave entrances are on the survey. Their interiors use independent local scenes.

**Scene 14** switches cameras at timeline markers. Use the current frame field or the left and right arrow keys in the timeline.

| Frame | View | Frame | View |
| --- | --- | --- | --- |
| 1 | Whole survey | 10 | Orchard path |
| 2 | Wagon camp | 11 | Dyers’ yard |
| 3 | Scout camp | 12 | Birch Walk |
| 4 | Boar run | 13 | Spider den entrance |
| 5 | Bandit camp | 14 | Moth Glade |
| 6 | Brackenford | 15 | Greenward Lodge |
| 7 | Dry Mouth, upper rails | 16 | Oakheart |
| 8 | Spring Mouth, lower sluice | 17 | West road bridge |
| 9 | Wolf den | | |

## Greenhollow

### Trees

Open [Greenhollow-Trees.blend](Greenhollow-Trees.blend) and choose **Asset Browser → Current File**.
Each Footpath object has its own trunk origin in metres. The Meadow and Ridge scenes use the
same layout and origins. The gallery and the embedded thumbnails use the painted cutouts.
If your Blender startup settings override the saved view, use Material Preview or F12.
In solid mode the outer leaf fans show their supporting faces. The unselectable ground
belongs to the gallery only. Hazel is displayed with a typical recessed shrub transform.
Lift Barked alder 0.36 m to pair it with its separate stool.

The [original valley oak study](../../fieldwalks/concepts/valley-oaks.jpg) guides the open
forks, light crowns and long sideways reach. [arbor.js](arbor.js) holds the shapes. Each knot
is `[x,y,z,radius]` with Y up, each crown is `[x,y,z,halfWidth,halfHeight,halfDepth]`.
[sapwood.js](sapwood.js) sweeps the wood, shades overlapping leaves and builds progressively
subdivided versions of each surface. [grove.js](grove.js) combines the oak and birch sprays from
[leafwork.png](../../fieldwalks/concepts/leafwork.png) with lobed shoots, blossom sprays and
bark in one set of brushes. The lit surface and its shadow share the same transition. Fine geometry folds onto
the coarser surface before the instance batch changes. A worker prepares adjacent
resolutions in the background, then releases its memory. Fast travel and browsers
without workers can build the same buffers on the rendering thread. The movement allowance includes both
the six-metre scenery refresh and the survey camera zoom. The old western kit still supplies
the location sockets, interaction targets, companion pieces and collision radii. Greenhollow
uses a replacement crown on the original Wolf oak arch. Its root passage and quest markings
stay in the western kit. The alder sits on its separate stool. Hazel is a low understory mesh
for the recessed shrub placements.

To move a tree, move its existing placement. To change the shape for all placements, edit the
shared study, then rebuild both pages as below. The Blender file is an editable gallery built
from that same study. A direct sculpt in a copy stays local to Blender until transferred back
to the recipe. To regenerate the gallery use Python with Playwright, Chrome, Node and Blender
5.3. Set `CHROME` and `BLENDER` for installations outside the standard macOS paths. Review the
new file before replacing the checked-in gallery.

```sh
python3 tools/aldmere/west/nursery.py /tmp/Greenhollow-Trees.blend
node tools/aldmere/build.cjs
node tools/aldmere/live/build.cjs
node --test tests/western-walk.test.cjs
```

### The field kit

Open [Greenhollow.blend](Greenhollow.blend) in Blender 5.3 and choose **Asset Browser → Current File**. The gallery holds 21 reusable pieces. The grist mill and its sails have separate origins. Seat **Windshaft** at the hub when reusing the tower. **Red fold** has two open doors, so keep its aisle clear. [Hollow Rest](rest.py) adds the chapel, lychgate and two grave markers. Keep the 3.2 m opening aligned with the path. The buildings and trees in [Field Walks](../../fieldwalks/Field-Walks.blend) share the brush atlas.

[greenhollow.js](greenhollow.js) lays out both the [live game](../../../index.html#wagon) and the [scenery walk](../../../world.html#wagon). Its local offsets start at the quest sites. Use the same group for a landmark, its yard and its approaches. Reserve room around the gates before filling in trees. `west.attach` moves details with their parent when the parent is edited. Fixed roads and field boundaries are authored in source. Hollow Rest and Southgate Watch use the same positions as their map pins in [the live survey](../live/survey.cjs). Change both when moving either location. The [mill store](../../../world.html#field-miller-store) is a movable field set. Keep its saved ID when moving the mill.

[land.js](../land.js) shapes the hills and building pads. The road paint, grass clearances, collision checks and live minimap use the lane survey. After moving a farm, check the approach on foot in both directions. The [live tests](../../../tests/live-expedition.test.cjs) sample the lanes, barn and patrols and check which camp pieces appear after each quest.

### Reusable road and village sets

Three more Blender galleries can be opened individually in **Asset Browser → Current File**. Their objects use the same metre grid as Greenhollow. In the placement files local +Z faces the arriving player, +X is on their right and Y is up. Blender stores those axes as (x, −z, y). The pivots are at ground level or at the specific mounting point named in the asset description.

| Source | Pieces | Examples |
| --- | ---: | --- |
| [Hollowbrook.blend](Hollowbrook.blend) | 76 | Bridge, split rails, slate scarp, four wildflowers, orchard shelter, windpump, ore skip, wolf oak, kiln and aqueduct |
| [Bramble.blend](Bramble.blend) | 25 | Stairs, watch roof, oven, chart desk and spyglass |
| [Garth.blend](Garth.blend) | 25 | Summer lime, stile, street sign, writing desk and cider stall |

Start in [valley.js](valley.js) to pick an existing pivot, or name a sample from the appropriate road in `greenhollowWaypoints`. A `bend` follows that road when it moves. Set its clearance to protect the working area before planting trees. Use `piece` for upright objects, `edge` for slope-following ones and `west.attach` for objects that should move with a building. Numeric layout indices are part of saved edits. Preserve the order of the original pieces.

- [lanes.js](lanes.js) places the two roads leaving the wagon, the watches, the hollow way and the village. [byways.js](byways.js) covers the orchard, the boar runs and the camp approaches.
- [hollowbank.js](hollowbank.js), [uplands.js](uplands.js) and [waterway.js](waterway.js) stage the cave mouths, the high trail, the cleft and the waterworks. The multi-level surfaces, waterline and local grading are in `hollowbrook()` in [land.js](../land.js). The live and preview builds use that same function.
- [terrain.js](terrain.js) tests a moving character's feet against the height of the object at the contact point. When adding a jumpable piece, opt in to both a footprint in [export.py](export.py) and the low obstacle list in the terrain code. Check the camera, the top, both approaches and the landing.
- Place herbs, timber and iron with `herb`, `alder` and `vein`. The latter two keep their stump or slate face when depleted. Use `coffer` for an independent chest and supply an accessible approach. Test with [the live patrols](../live/README.md#playing-and-editing-greenhollow) and all six field layouts.

### Pastures and crossings

- [stockyard.py](stockyard.py) supplies a capped `Fold post` and paired `Fold bars`. A level span measures 3.8 m. Use `wall(points, side, true)` in a farm group to share posts at corners. The bars take their slope from both ends. Test a jump across the middle of a span and check the landing.
- [wildflowers.py](wildflowers.py) supplies scarlet poppies, oxeyes, a bell spire and field scabious. The `verges` map selects a flower for each planting in the valley. Keep openings in front of gates and interactive herbs.
- The wagon and scout roads take their widths from [path.js](path.js). Keep the downhill grade, brook knots, bridge scale and watch frame together in `hollowbrook()`. Use `watch.loc` for the stairs and upper floor. The arch, walking surfaces, loot, lamps and guardrails all follow this frame.
- The exposed seams at Blue Cut face the lower court. The haul road bends around the south end of the scarp to reach the foreman’s stores. The winch the player operates is farther along the route at Hollowbank.

### Rebuild a roadside set

Use a fresh name for each version. The last argument selects the gallery. Use `garth` or `bramble`, or omit the last argument on all four lines for Hollowbrook. To review a rough study first, use `study` in place of `build` with its own name. Compare silhouettes from the same camera before promoting the model.

```sh
tool=tools/aldmere/west
name=street-study-01
out=local-specs/greenhollow-brook/$name
blender=("${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}" -b --factory-startup --disable-autoexec -t 3 --python-exit-code 1)
"${blender[@]}" --python "$tool/brook.py" -- build "$name" garth
"${blender[@]}" "$out/Study.blend" --python "$tool/brook.py" -- icons "$name" garth
"${blender[@]}" "$out/Study.blend" --python "$tool/brook.py" -- finish "$name" garth
"${blender[@]}" "$out/Garth.blend" --python "$tool/brook.py" -- verify "$name" garth
```

[wolf.py](wolf.py) and [redmasks.py](redmasks.py) make the posed galleries and both game distances. Use the same Blender command with `--python "$tool/wolf.py" -- game wolf-01`, `--python "$tool/redmasks.py" -- game masks-01`, `--python "$tool/redmasks.py" -- game village-01 crew` or `--python "$tool/redmasks.py" -- game pens-01 field`. Each writes a new study directory. Check both rig distances and preserve the original joint names, attachment points and rest transforms.

After reviewing any changes, copy only the verified gallery or rig exports into the matching location here. Run the western export against `Western-Route.blend`, rebuild the preview with `node tools/aldmere/build.cjs --west` and [refresh the live game](../live/README.md#rebuild). Include `--herds` in the live build when replacing rigs.

### Rebuild the Greenhollow gallery

Run [grist.py](grist.py) from the repository root with a fresh study name. Each step reads the previous file and writes to the study folder. The existing kit stays in place.

```sh
tool=tools/aldmere/west
name=mill-study-01
out=local-specs/greenhollow-field/$name
blender=("${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}" -b --factory-startup --disable-autoexec -t 5 --python-exit-code 1)
"${blender[@]}" --python "$tool/grist.py" -- build "$name"
"${blender[@]}" "$out/Study.blend" --python "$tool/grist.py" -- icons "$name"
"${blender[@]}" "$out/Study.blend" --python "$tool/grist.py" -- finish "$name"
"${blender[@]}" "$out/Greenhollow.blend" --python "$tool/grist.py" -- verify "$name"
```

Check the study for scale, seams and open doors. Once approved, copy the verified `Greenhollow.blend` into `tools/aldmere/west`, [export the western kit](../README.md) with `export.py`, run `node tools/aldmere/build.cjs --west` and [refresh the live game](../live/README.md). Layout edits alone only need the two HTML builds and their dependent data.

## Field kit

Open [Field-Kit.blend](Field-Kit.blend) and choose **Asset Browser → Current File**. Each of the 20 objects has its own mesh, metre-scale origin, preview, region and description. **File → Append → Field-Kit.blend → Object** also works. The game places linked instances independently of the gallery display coordinates.

| Region or purpose | Pieces |
| --- | --- |
| Pasture and riverbank | Pasture oak, River birch, Bank willow |
| Woods and exposed slopes | Terrace cedar, Bent pine, Hollow snag, Nurse log |
| Outcrops | Sun shelf, Split slate, Lichen tor, Moss slab, River stones, Rock shelter |
| Gathering | Sunlace, Dyer bells, Mooncaps, Copper vein |
| Cache and orchard | Trail coffer, Empty coffer, Windfalls |

The Blender file uses Z up and −Y forward. The game uses Y up, X east and Z south. Align **Copper vein** to **Split slate** at the same origin, scale and rotation. Swap **Trail coffer** and **Empty coffer** at the same pivot to change the lid position. These parts can be reused without reconstructing the outcrop or the rest of the cache.

The [western concept](../concepts/West.png) sets the palette. Silhouette and surface studies drew on the Woodland Trust’s [English oak](https://www.woodlandtrust.org.uk/trees-woods-and-wildlife/british-trees/a-z-of-british-trees/english-oak) and [silver birch](https://www.woodlandtrust.org.uk/trees-woods-and-wildlife/british-trees/a-z-of-british-trees/silver-birch), the RHS [cedar](https://www.rhs.org.uk/plants/96662/cedrus-libani-subsp-libani/details) and the National Park Service [schist outcrop](https://home.nps.gov/places/schist.htm). Geometry and paint are built locally.

### Change a field site

- Use [field-layout.js](field-layout.js) for the survey. Each row is `[id, type, distance, offset, turn, variant]`. Distances are metres along the named walking line. The final two values are optional. Negative offsets place the set to the left when walking forward. The opening faces the trail before applying the extra turn in degrees. Keep IDs stable for map links and saved edits.
- Use [field-sites.js](field-sites.js) for the pieces inside each set. In local coordinates, positive X is right and positive Z is toward the approach. `place` adds a mesh, `wear` describes an ellipse of trodden soil, `find` sets up an interaction and `sign` reserves an empty encounter. The variant picks the arrangement. A site uses the local tree palette and riverbank treatment.
- [roadside.js](roadside.js) groups species by elevation, water and open space. A placement reserves its own footprint, clears vegetation temporarily and keeps its approach open. Field wear, prints and the remaining ground cover all follow the placement.
- The [in-game editor](../README.md#arrange-scenery) exports changed placements, including stable field IDs and variants. A removed original has `removed: true`. The same layout can be imported in another browser. The existing numbered house and prop records remain usable.
- **Sockets** exports one record per playable site with its interaction position, zone, approach, yaw in degrees, and rewards or species. The 12 empty clearings have 34 spawn positions. Each has an elevation, heading and 0.72 m clear radius. The client never spawns actors from this data.

### Rebuild the field kit

The [tree](field_trees.py), [stone](field_stone.py) and [find](field_finds.py) generators use the existing western mesh helpers and Field Walks brush atlas. [field_kit.py](field_kit.py) generates an independent gallery. Use a fresh output name for each study. Run from the repository root in Zsh or Bash with Blender 5.3.

```sh
tool=tools/aldmere/west
name=study
out=local-specs/aldmere-game/field-kit/$name
blender=("${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}" -b --factory-startup --disable-autoexec -t 5 --python-exit-code 1)
"${blender[@]}" --python "$tool/field_kit.py" -- build "$name"
"${blender[@]}" "$out/Study.blend" --python "$tool/field_kit.py" -- icons "$name"
"${blender[@]}" "$out/Study.blend" --python "$tool/field_kit.py" -- finish "$name"
"${blender[@]}" "$out/Field-Kit.blend" --python "$tool/field_kit.py" -- verify "$name"
```

The check reopens the library and validates ground origins, the fitted copper, manifold edges, normals, UVs, packed textures and previews. After reviewing the result, promote it to `tools/aldmere/west/Field-Kit.blend`. The [game export](../README.md#rebuild) reads both libraries and checks their hashes. Edits to the JavaScript placements alone need only `node tools/aldmere/build.cjs`.

## Rearrange the kit

- In the **Asset Browser**, select **Current File**. The thumbnails show the actual geometry. Each asset has a region tag, a description and a `socket` property explaining its origin. To reuse an object in another file, use **File → Append → Western-Route.blend → Object** and select the named original.
- In the survey, select the empty at the top of a **Site** collection to move the scenery and inspection camera together. Terrain, the long roads and other sites stay in place. Local lane surfaces move with the site. Realign the road approaches after moving a site.
- Move a house to carry the signs and indoor fittings with it. Move a child to change only that prop. Placement transforms are independent across scenes. Mesh edits propagate to linked copies. To make a unique variation use **Object → Relations → Make Single User → Object & Data**.
- Toggle **Survey · Woods** to hide the instanced trees and outcrops during layout work. Each vertex of a stand carries a rotation and scale. Move a vertex in Edit Mode to relocate one tree or rock. The modifier’s **Model** field selects the gallery original.
- Brackenford has one bell and one well. The quill, axe, sheaf and apple identify the translator, workshop, farmhouse and press house. The three red roofs share the open house mesh. The closed cottage is used at the edge of the dye yard.
- The fence and drying frame with white thread have separate plain versions. Use **Split rail** and **Indigo rack** when dressing another site. The embroidered hem, loose board, wheel, ore tub, winch and sluice are individual props.

## Placement measurements

Blender units are metres, Z up. Front faces usually point towards −Y. The authoring scripts use the world map’s coordinates, with X east, Y elevation and Z south. The Blender position is `(x, -z, y)`. The placement helpers take the two map coordinates before the optional elevation. Nonuniform scale triples use Blender axis order.

| Part | Local placement |
| --- | --- |
| Expedition wagon | Origin on the ground between axles. Shafts point along +X. The missing front wheel is on the −Y side. |
| House and lodge | Use the foundation centre. Brackenford floors are at 0.2385 m, the lodge floor at 0.161 m. |
| Greenward loose board | Pivot at (0.396, −0.75, 0.161) in the lodge. The floor recess is modeled. |
| Trestle table | Worktop at 0.908 m above the base. |
| Hollowbank | Repeat rail spans every 6 m along X. The ground-level haul track runs along Y in 6 m sections. Wheel contact is 0.169 m above the deck. |
| Sluice | The spillway and spring run share the sluice pivot. Use the first at the drop and the second on the entrance pad. |
| West road | Twenty spans meet at 8.15 m intervals along local X. The deck is the origin. Put the lanterns on top. |

## Regenerate and check

The file opens on its own. Regeneration needs Blender 5.3, Node 22 or later, the existing planner, and the [Field Walks](../../fieldwalks/) mesh helpers and brush atlas. The source [concept sheet](../concepts/West.png) is a visual reference only.

Run these commands from the repository root in Zsh or Bash. Set `BLENDER` to the Blender executable if needed. The scripts write to the ignored `local-specs/west-route` directory. They leave the checked-in Blender file and game untouched.

```sh
tool=tools/aldmere/west
out=local-specs/west-route
blender=("${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}" -b --factory-startup --disable-autoexec -t 5 --python-exit-code 1)
node "$tool/survey.cjs"
"${blender[@]}" --python "$tool/compose.py" -- library
"${blender[@]}" "$out/Library.blend" --python "$tool/compose.py" -- icons
"${blender[@]}" "$out/Library.blend" --python "$tool/compose.py" -- stage
"${blender[@]}" "$out/Western-Route.blend" --python "$tool/verify.py"
```

[verify.py](verify.py) opens against a saved file and checks the mesh boundaries and normals, UVs, packed resources, previews, doorway and root clearances, site anchors, forest instances and camera changes. To check the published file, run the survey command first, then use `"$tool/Western-Route.blend"` in the verification command.

To render specific views, pass a destination folder name, width, sample count and one or more view names. Omit the names for all 13 story views.

```sh
"${blender[@]}" "$out/Western-Route.blend" --python "$tool/render.py" -- stills 1440 32 wagon brackenford gorge yard oakheart
"${blender[@]}" "$out/Western-Route.blend" --python "$tool/render.py" -- survey 1040 8 atlas survey6 survey11 survey17
```

The square `atlas` view also writes the projected positions of the 16 sites and their frame numbers to `atlas.json`. All other views use an 8∶5 aspect ratio.

For reproducible changes, edit the model functions, the studies in [route.py](route.py), [rooms.py](rooms.py) and [below.py](below.py), or the survey in [survey.py](survey.py) and [landscape.py](landscape.py). Save hand edits separately before replacing any generated file. To promote a verified build, use Blender’s **Save As** with **Remap Relative** enabled. This keeps the optional unpack destination pointed at the existing brush atlas.
