# Aldmere environment

Open [world.html](../../world.html) directly in a modern WebGL 2 browser. The game map’s **Explore Draft 7** link and the planner’s **3D** button open this environment. It uses no RPG population, combat logic, quest state or save slots. The existing game and planner remain playable separately.

## Explore

Drag to look around. Scroll to change the orbit distance. Use **WASD** or the touch arrows to move, **Shift** to run, **F** to switch between ground and aerial movement and **M** to travel. Pick a named site in the atlas, click the land for a free position or start with a URL fragment such as `#greenhollow`, `#saltwind`, `#winterlock`, `#silkwood`, `#bellhaven` or `#bridge1`.

At Dry Mouth, Spring Mouth or the spider den, click the entrance prompt or press **E**. The first two lead to separate levels of the same gorge. Walk the high trestle east to the cache, or operate the sluice from the lower walk and head west to the rockfall. The spider den has five linked chambers at one level. Interior travel uses its own local scale. The two interactive quest previews are still in [the planner](../../poi-constructor.html#caves).

## Move a piece

Choose **Place** and click a placed outdoor object. Click open land to move it. **[** and **]** rotate by 15 degrees. **Undo** reverts the most recent edit. **Restore** returns the selected piece to its authored location. Changes persist in this browser under `aldmere.environment.placements.1` when local storage is available. Export saves a JSON list of the changed transforms including mesh, site, piece index and world coordinates. Use the list as reference for permanent changes to [places.js](places.js). A site's own pivot moves its cluster together. Update linked roads in the survey when relocating a settlement.

The editor covers authored exterior pieces. Procedural vegetation, terrain, roads, bridge spans and cave sets are generated separately. The survey’s original cells set district boundaries. Elevations, layouts within sites, materials, vegetation and local approaches are design interpretations. Walking uses a height field and simple footprint collisions. Buildings are exterior shells. This is a first environment pass, with further work possible on traversal, individual interiors and distant scenery.

## Rebuild

- [Concepts](concepts/README.md) contains the two environment boards.
- [The western route](west/README.md) contains a separate Blender scenery library, 13 story views and a placement survey of Greenhollow, Silkwood and Deepwood. The playable draft still uses the original blockout.
- [Aldmere.blend](Aldmere.blend) is a gallery of 53 individual objects at metre scale, Z up, fronts towards −Y. Use Blender’s Append command to reuse individual objects. Gallery spacing has no effect on placement in the world.
- [kit.py](kit.py) generates that gallery and [kit.json](kit.json), the matching indexed geometry with face pigments. Edit the generator for reproducible changes. Running it overwrites both generated files. Save manual Blender changes separately.
- [build.cjs](build.cjs) reads the planner’s resolved Draft 7 through the same survey entry point as the planner tests. It packages Three.js 0.170.0, the survey, geometry and runtime into the offline HTML. The existing HTML supplies the pinned engine on an offline rebuild. For a fresh build without the HTML, install the pinned dependency with `npm install --prefix tools/aldmere --ignore-scripts`.
- [land.js](land.js) interpolates survey coordinates in metres, X east and Z south, on a 10 m terrain grid. Y is elevation. [places.js](places.js) uses site pivots, local offsets and rotations in degrees. [view.js](view.js) streams scenery, draws the atlas, places the cave interiors and handles travel and selection.

From the repository root with Node 22 or newer and Blender 5.3 installed, run the following. Skip the first command for geography or placement changes.

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --disable-autoexec -t 4 --python-exit-code 1 --python tools/aldmere/kit.py
node tools/aldmere/build.cjs
node --test tests/aldmere.test.cjs tests/world-plan.test.cjs tests/poi-constructor.test.cjs
```

[Three.js licence](THREE-LICENSE.txt)
