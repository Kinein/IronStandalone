# Semi-Duelist · Stonegrave Arena

[Open the arena](../combat-trial.html) in a desktop browser or press **M** in Aldmere and choose **Combat arena ↗**. The arena uses its own level 15 Warrior with a sword, a shield and 20 starting rage. It never opens your family save.

The arena opens in **Semi-Duelist** with auto-swing on. Start the Pack with **Enter** and let the first enemies come to you. Drag or use **← →** to aim. The arc turns blue when your sword can reach a foe. The Warrior swings at the reachable enemy closest to the middle of the arc. Turn away and the next swing waits. You control the camera and every step.

Press **1** to toggle auto-swing. The setting lasts through retries and wave changes until you reload. Left-click to try a single cut, even in empty space. A click and an automatic cut share the same weapon timer, including on a miss.

Landed attacks and taking damage build rage. Aim before pressing **2** or **3**. The gold arc shows the direction you committed to and the hit lands at weapon contact. You can queue one attack during an automatic cut. Rolling cancels that queue and leaves the rage unspent.

| Input | Rage | Effect |
|---|---:|---|
| **2** Sweep | 20 | Hit everyone in a wide forward arc. |
| **3** Thrust | 30 | Strike one enemy straight ahead, beyond normal sword reach. |
| **Q** Shield wall | 25 | Reduce damage by 70% for 3.2 seconds. Raise it early to cover several blows. |
| **Shift** Roll | 0 | Escape a blow or reposition while saving rage. |

## Three waves

| Wave | Opposition | Decision |
|---|---|---|
| I · Pack | A Redmask and a wolf start together. Another Redmask arrives at 4 seconds and a wolf at 7. | Group the pack for a wide attack or finish each attacker before the next arrives. |
| II · Gate | The Brass Warden summons wolves at 3.5 and 9 seconds. Each living wolf maintains the ward. | Switch targets or catch the wolves in area attacks. The Warden sweeps every second swing. |
| III · Brute | A Redmask arrives at 6 seconds and a wolf at 13. The Brute alternates ordinary swings with a circular sweep and then a directional smash. | A circle reaches behind the boss. The orange wedge follows you until it turns red. Step out after it commits. A failed smash leaves the maul stuck for two seconds. |

Gold rings mark incoming enemies. Click a nameplate to face a foe, including a direction marker at the edge of the screen. This turns you once and leaves the camera free. The count includes reinforcements still on the way. After a clear, press **Enter** for the next wave. You can start at any wave, retry it, or change mode at any time.

You recover fully at the start of each wave. **Veteran** increases enemy HP by 18% and damage by 36%. Each wave button shows your latest attempt at the selected difficulty. Wins show time and surviving HP. Losses show remaining enemy HP, including pending reinforcements. Reloading clears these results.

## Controls

| Input | Action |
|---|---|
| **WASD** · drag or **← →** · wheel | Move, aim, zoom |
| **Tab** | Turn to the next enemy |
| Click a nameplate or right-click a foe | Turn toward that enemy |
| **1** · left-click | Toggle auto-swing, make a single cut |
| **2** · **3** · **Q** | Sweep, Thrust, Shield wall |
| **Shift** | Roll in the movement direction. Without input, roll back from a foe in front. |
| **Esc** · **Enter** | Pause or resume, confirm a choice or advance a wave |
| **R** · **M** | Retry the wave, toggle sound |

## Offline play

Keep the `arena` folder next to `combat-trial.html`, or export a single portable file from the repository root. Open the exported HTML in a browser. It contains the renderer, styles, sound and combat scripts.

```sh
node tools/arena.cjs --standalone > Semi-Duelist.html
```

## Updating the arena

[combat.js](../arena/combat.js) owns the rules, [play.js](../arena/play.js) runs the interface and game loop, and [court.js](../arena/court.js) draws the arena and handles sound.

[tools/arena.cjs](../tools/arena.cjs) extracts the shared renderer and actors from `index.html` into `arena/field.js`. After changing those shared sections, run `node tools/arena.cjs`. Verify with `node tools/arena.cjs --check` and `node --test tests/stonegrave.test.cjs`. The standalone export embeds the packaged files exactly as they are.
