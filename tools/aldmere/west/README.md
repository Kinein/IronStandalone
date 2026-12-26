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
