# Aldmere

## Play the campaign

[Play from the wagon](../../index.html#wagon) or choose **Play from wagon** in Window Hall. Choose a living Hand or create a recruit with the expedition backstory. Walk up to the captain and provisioner and press **F**. Use **J** for the expedition journal, objectives and travel. **M** opens the atlas. This game uses your saved family.

Follow the wagon track into Brackenford. The lane beside the well leads to the mill and river bridge. Continue south to Silkwood and the dyers, then follow the clues into Deepwood. The trail from Greenward Lodge passes the root arch, Cedar Post and the spring above the falls on its way to Oakheart. The ten destinations above the game are still available. You can reach Wing Hill in Gullcrag through **J**. Prison escapees start in Winterlock. Button 10 takes you south to Snowline Camp in Frostpeak.

[Campaign sources and rebuild instructions](live/README.md) cover the merged terrain, quest logic, character saves and verification.

## Scenery preview

Choose **Scenery preview** in Window Hall or the game map, or [explore with your character](../../index.html#walk). The map starts with your active Hand. From the hall, choose a living Hand from your roster. If you haven't recruited one yet, you can explore as the Operator. The walk uses the character and equipment from the game in this browser. The campaign pauses until you choose **Return**. Exploring leaves your save and campaign position alone. There are no NPCs, creatures, combat or active quests on this route.

[Start at the wagon](../../world.html#wagon) also works on its own, including offline in a modern WebGL 2 browser. The standalone island starts in first person. **Run as Hand** opens the game at the wagon. The planner’s **3D** links use the same island. Greenhollow, Silkwood and Deepwood use the [western Blender scenery](west/README.md). The other 35 regions retain their blockouts.

## Preview controls

The gold line on the map runs about 7.8 km. Follow the wagon track east to [Brackenford](../../world.html#brackenford). Turn south past the well and cross the West road bridge. Look for the copper vats and indigo cloth at the [dyers’ yard](../../world.html#silkwood), then follow the forest path to Birch Walk, the webbed den and Moth Glade. The Cedar road leads into [Deepwood](../../world.html#deepwood). Head west from Greenward Lodge to [Oakheart](../../world.html#oakheart).

| Control | Action |
| --- | --- |
| **WASD** or touch arrows | Move on foot. Hold **Shift** or **Run** to go faster. |
| Drag or arrow keys | Look around. |
| **V** or the character menu | In the game, toggle first person or choose a saved character. Scroll to adjust the chase camera. |
| **R** or **Follow** | Walk along the route to the next stop. Press again to pause or continue. Steering with WASD immediately takes over. When away from the route, follow the pointer back to the road. |
| **M** | View the route, dashed side trails and your heading. Pick a destination or click a point on the map to travel. **Whole island** shows all 38 regions. |
| **E** or the action prompt | Gather, mine, open a coffer, inspect tracks, enter a cave, operate the sluice, descend between the roots or return outside. |
| **H** | Hide or show controls. Double click the view to bring them back. |
| **F** | Switch between walking and flying. Scroll to change the orbit distance. |
| **Esc** | Close the map, restore a hidden interface, stop following, leave the editor or return to the game. |

You can walk the whole outdoor route without travelling through the atlas. Cave entrances connect to separate interiors. [Dry Mouth](../../world.html#dry) leads past the ore cart along the high trestle to the medicine cache. From [Spring Mouth](../../world.html#spring), drain the sluice and follow the descending steps to the rockfall in the same gorge. The [spider den](../../world.html#spiders) has five linked chambers on one level and an optional exit to Moth Glade. At Oakheart turn left around the stones to find the Root Room. Quest previews remain in [the planner](../../poi-constructor.html#caves).

## Finds along the trail

There are 50 small sites. From the wagon, take the uphill fork to the [mill store](../../world.html#field-miller-store) or follow the cart track east to Brackenford. The main route has 32 sites and the seven longer branches hold another 17. Watch for these three along the cart track.

| Distance along the track | What to look for |
| --- | --- |
| 67 m, left | [Sunlace](../../world.html#field-first-oak) at the foot of the wide oak by a split rail |
| 256 m, right | [Copper](../../world.html#field-cart-cut) breaking through grey stone |
| 483 m, left | A basket in the grass and a narrow turn into the [orchard cache](../../world.html#field-orchard-stash) |

Pause **Follow** or steer off the track. Walk up to the find and press **E** or click the prompt. Flowers, mushrooms and exposed ore disappear when gathered. A searched coffer stays open. Prints in the soil and silk on the birches mark empty encounter clearings. You can examine these signs. No creatures appear.

Press **M** to see the items collected during this walk. Leaving the walk or reloading resets them. They never enter your campaign inventory. Field sites stay hidden on the map until you choose a layer. Each layer has clickable diamonds and a list ordered by your distance from each site. A muted diamond or a check mark means you have already used it. **Visit site** puts you a few steps outside its entrance.

## Arrange scenery

1. Switch to **Fly** with **F** and choose **Place**. Drag to orbit and scroll to zoom. Click a model to select it or choose **Add scenery** for ten field sets and thirteen individual trees, stumps and rock formations.
2. **Move** or **Copy** previews a field set on the ground. The arrow shows the front. The small gold ring marks the interaction, and mint rings show the space reserved for future spawns. A red outline explains why a site cannot go there. Click the ground to place it. **[** and **]** turn it by 15 degrees. **Esc** cancels a preview or clears the selection.
3. **Try another arrangement** keeps the location and changes the composition. **Restore** returns a surveyed model or set to its original placement. **Remove** takes a field set or an added piece out of the layout. To bring back a removed original, choose it under **Restore removed sets** in the scenery list. **Undo** also reverses an import.
4. Edits save in this browser under `aldmere.environment.placements.1`. **Export** downloads `aldmere-placements.json`. **Import** replaces the current layout with a saved one. **Sockets** downloads the current interaction and spawn positions for game development. That second file is a report.

Clicking any part of a field set selects the whole composition. The plants, worn soil, tracks, collision, entrance and gameplay positions move together. Surrounding undergrowth returns when a set moves away. A building carries its linked furnishings and collision footprint. You can also move an existing model by selecting it and clicking open land.

The procedural ground cover, terrain, roads, bridge spans and cave sets stay fixed. New field sets leave the roads clear. Manually relocated buildings can block the guide’s path. To relocate a complete story location in the source, update its survey pivot, planner position and approach paths together.

## Rebuild

- [Concepts](concepts/README.md) contains the two environment boards.
- [The western route](west/README.md) contains 84 source models, 13 story views and the placement survey. The [field kit](west/Field-Kit.blend) adds 20 reusable models. [export.py](west/export.py) reads both files, keeps the local pivots, samples collision at traveller height and generates simpler versions of distant vegetation and rock. The brush texture, vertex pigments, UVs and finish classes are packed with the geometry.
- [Aldmere.blend](Aldmere.blend) is a gallery of 53 individual objects at metre scale, Z up, fronts towards −Y. Use Blender’s Append command to reuse individual objects. Gallery spacing has no effect on placement in the world.
- [kit.py](kit.py) generates that gallery and [kit.json](kit.json), the matching indexed geometry with face pigments. Edit the generator for reproducible changes. Running it overwrites both generated files. Save manual Blender changes separately.
- [build.cjs](build.cjs) reads the planner’s resolved Draft 7 through the same survey entry point as the planner tests. It packages Three.js 0.170.0, the survey, geometry and runtime into the offline HTML, along with the existing Field Walks ground and sky studies. The existing HTML supplies the pinned engine and western geometry on an offline rebuild. For a fresh build without the HTML, install the pinned dependency with `npm install --prefix tools/aldmere --ignore-scripts` and run the Blender export below.
- [land.js](land.js) interpolates survey coordinates in metres, X east and Z south, on a 10 m terrain grid. Y is elevation. [places.js](places.js) supplies the original pivots. [terrain.js](west/terrain.js) aligns the western placements, masks and thresholds. [path.js](west/path.js) defines the route, side trails and stops. [walk.js](west/walk.js) follows them using the same collision checks as free movement.
- [field-layout.js](west/field-layout.js) places each field set along a named trail. [field-sites.js](west/field-sites.js) describes the arrangements, clearances and interactions. [placement.js](west/placement.js) manages editor previews, local changes and import.
- [greenhollow.js](west/greenhollow.js) places the farms, trees, gates and paths around the wagon and Brackenford. [pasture-paint.js](west/pasture-paint.js) paints the tracks, field edges and shadows on the ground. Both pages use these sources. See the [Greenhollow kit](west/README.md#greenhollow) to move a farm or change a model.
- [roadside.js](west/roadside.js) fills gaps between the surveyed trees with small groves, mossy outcrops, brush and occasional split rails. The spacing allows for a three-second run of about 42 m on open ground. [meadow.js](west/meadow.js) streams grass around the walking camera. Grass and terrain share the same colour bands so you can see the fields from a distance.
- [paint.js](west/paint.js) and [scenery.js](west/scenery.js) handle the road surfaces, meshes and detail levels. [foliage.js](west/foliage.js) adds leaves to the authored tree crowns. [underground.js](west/underground.js) connects the interior sets. [traveller.js](west/traveller.js) renders the selected character and handles the chase camera. [view.js](view.js) handles streaming terrain, lighting, the first-person camera, atlas, controls and placement.

For changes to the runtime or planner, rebuild and test from the repository root with Node 22 or newer.

```sh
node tools/aldmere/build.cjs
node --test tests/aldmere.test.cjs tests/western-walk.test.cjs tests/world-plan.test.cjs tests/poi-constructor.test.cjs
```

After editing the western models or exporter, run the following with Blender 5.3, then run the tests above. The intermediate `local-specs/aldmere-game/Western-Route.bin` stays local. The builder checks the embedded source hashes against the western route, field kit, Greenhollow and Field Walks Blender files.

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --disable-autoexec -t 5 tools/aldmere/west/Western-Route.blend --python-exit-code 1 --python tools/aldmere/west/export.py
node tools/aldmere/build.cjs --west
```

To regenerate the separate island blockout, run Blender with `-b --factory-startup --disable-autoexec --python-exit-code 1 --python tools/aldmere/kit.py` before rebuilding the HTML.

[Three.js licence](THREE-LICENSE.txt)
