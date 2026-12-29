# The live Aldmere campaign

[Play from the wagon](../../../index.html#wagon) with a saved Hand. Start the expedition at the wagon by speaking to both members of the crew. In the field, **F** acts on the highlighted target, **J** opens the expedition journal and **M** opens the map. The original top buttons keep their order and arrival cameras. [The scenery preview](../../../world.html#wagon) remains a separate walk without encounters.

## Editable sources

- [survey.cjs](survey.cjs) reads the published survey and the western kit from `world.html`, and the nineteen chapters and seven village errands from `poi-constructor.html`. Coordinates are metres, with positive X east and positive Z south. The ten views and Wing Hill have independent origins. Moving one frame translates its terrain, camera, props and local paths together. Keep the two-metre sampling lattice aligned with the old scene.
- [ground.js](ground.js) supplies the same region grid, height, water, crossings and local terrain to the player, workers and simulations. The original terrain function supplies the ground inside each framed walk. [art.js](art.js) adds the connecting paths and the two other arrival sets.
- [landscape.js](landscape.js) places the [shared western scenery](../west/README.md), creates collision and streams detail. Brackenford moves the houses with their contents and yards. The mill district starts east of the well. Wing Hill and its original switchbacks are in Gullcrag. Greenward Lodge and Oakheart flank the original Deepwood crossing.
- [Greenhollow](../west/README.md#greenhollow) shares the position of each farm and lane with the scenery walk. The windmill overlooks the wagon. The old watermill remains by the bridge in Brackenford. The live game calls `pasture.reflect` with saved quest flags to restore the colours, shelter, meal, satchel and laundry. No extra save fields are needed.
- [objectives.js](objectives.js) binds actions to stable IDs and local sockets. Move a village interaction with its entry in `villageSockets`. A successful action persists its ID. [story.js](story.js) rebuilds the active set from that record, including the town score, optional cave jobs, single bell drill and nonlethal rescue. [guide.js](guide.js), [caves.js](caves.js) and [interface.css](interface.css) drive the field markers, journal and cave maps.
- [encounters.js](encounters.js) uses the campaign's combat and rigs. [spider.cjs](spider.cjs) reads the existing [Scree Spider](../../../CreatureLODs/Understone/Scree-Spider/Scree-Spider-Nearby.glb) for [hunter.js](hunter.js).
- [save.js](save.js) upgrades island saves once. It stores a copy of the pre-migration version-two family with Hands in `aldmere.family.v1.before-continent`. Positions use scene offsets or nearby landmarks. Defeated packs, mailbox visits, trail discoveries and gathering timers follow their new sites. Expedition progress belongs to the family. Interior saves return the Hand to the entrance with objectives intact.

## Rebuild

Use Node 22 or newer at the repository root. After changing planner geography or western models, [refresh the scenery preview](../README.md) first. The live builder reads that self-contained page, so an unchanged kit requires no Blender export. Keep the game integration in `index.html` outside the named `ALDMERE` sections. The builder replaces only those sections and the embedded western scene payload.

```sh
node tools/aldmere/live/build.cjs
node tools/trail-sites.cjs
node tools/balance.cjs
```

The last two commands refresh exploration sites and the balance catalogue after geography or spawn changes. For an edit limited to quest text or interface styling, only the first command is needed.

```sh
node tools/aldmere/live/build.cjs --check
node tools/trail-sites.cjs --check
node tools/balance.cjs --check
node --test --test-concurrency=1 tests/live-expedition.test.cjs tests/western-walk.test.cjs tests/field-walks.test.cjs tests/hand-family.test.cjs
```

For a manual check, take a fresh recruit to the scout tent and back, check the old mill bridge from both sides, then enter Hollowbank from the two doors. Open the journal in Silkwood, pin the active lead and cross the webbed den. In Deepwood, follow the silk under the root arch and climb past Cedar Post. Check the Wing Hill switchbacks, the three new starts and all ten camera arrivals. Use a separate browser profile to exercise save migration.
