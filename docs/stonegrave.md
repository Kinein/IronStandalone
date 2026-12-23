# Stonegrave Arena

[Open the arena](../combat-trial.html) in a desktop browser or press **M** in Aldmere and choose **Combat arena ↗**. For offline play, keep the `arena` folder next to `combat-trial.html`. The arena has its own page, does not open the family save, and forgets its scores when you reload. Leave your live Hand somewhere safe if you launch from the game.

## Semi-Duelist

The arena opens in **Semi-Duelist** with auto-swing on. Start the Pack with **Enter** and let the first enemies come to you. Drag or use **← →** to aim. The arc turns blue when your sword can reach a foe. The Warrior swings at the reachable enemy closest to the middle of the arc. Turn away and the next swing waits. You control the camera and every step.

Press **1** to toggle auto-swing. The setting lasts through retries and mode changes until you reload. Left-click to try a single cut, even in empty space. A click and an automatic cut share the same weapon timer, including on a miss.

Landed attacks and taking damage build rage. Aim before pressing **2** or **3**. The gold arc shows the direction you committed to and the hit lands at weapon contact. You can queue one attack during an automatic cut. Rolling cancels that queue and leaves the rage unspent.

| Input | Rage | Effect |
|---|---:|---|
| **2** Sweep | 20 | Hit everyone in a wide forward arc. |
| **3** Thrust | 30 | Strike one enemy straight ahead, beyond normal sword reach. |
| **Q** Shield wall | 25 | Reduce damage by 70% for 3.2 seconds. Raise it early to cover several blows. |
| **Shift** Roll | 0 | Escape a blow or reposition while saving rage. |

This kit has no stamina costs, combos, parries or counterattacks. Compare runs tracks rage spent.

## A quick comparison

Start with **II · Gate**. The first wolf arrives at 3.5 seconds, just before the Warden's first sweep. A blue link means the Warden takes 65% less damage. Hit **Tab** or click the wolf's name to switch. Watch for the sweep while you break the link.

Try the same moment with each kit. **V** goes to the next mode and keeps the selected wave and difficulty. **Enter** starts the fight.

| Mode | What you control | What to try when the wolf arrives |
|---|---|---|
| Semi-Duelist | Facing, positioning and spending rage. The sword swings on its own. | Turn to catch the wolf and Warden in **2** Sweep together, or aim **3** Thrust at the wolf before it reaches you. |
| Duelist | Each swing's direction, timing and stamina cost. | Face the wolf and land **1**, **1**. Choose **2** if both enemies are inside your arc, or **1** to regain stamina for a roll. |
| Vanguard | The moment of defense. The camera helps you aim. | Face the Warden, guard with **Q** just before impact and counter with **3**. Next run, roll clear with **Shift** and use **3** to rush back. |
| Classic | The rage budget. Attacks and facing are automatic once you start. | Save 25 rage for **Q** Shield wall before the sweep, or spend 20 on **2** Cleave to kill the wolf faster. |
| Tactician | The target and order of actions. | Keep the Warden selected. Hold **Space**, press **2** then **3**, and release. Interrupt cancels the sweep. Punish splashes nearby enemies, including the wolf. |
| Original field kit | The field Warrior's core actions against the arena opponents. | Use **1** to swing, **2** for Cleave, and **3** after a passive parry. Roll to avoid the sweep. Select your next target after a kill. |

## Three waves

| Wave | Opposition | Decision |
|---|---|---|
| I · Pack | A Redmask and a wolf start together. Another Redmask arrives at 4 seconds and a wolf at 7. | Group the pack for a wide attack or finish each attacker before the next arrives. |
| II · Gate | The Brass Warden summons wolves at 3.5 and 9 seconds. Each living wolf maintains the ward. | Switch targets or catch the wolves in area attacks. The Warden sweeps every second swing. |
| III · Brute | A Redmask arrives at 6 seconds and a wolf at 13. The Brute alternates ordinary swings with a circular sweep and then a directional smash. | A circle reaches behind the boss. The orange wedge follows you until it turns red. Step out after it commits. A failed smash leaves the maul stuck for two seconds. |

Gold rings mark incoming enemies. Click a nameplate to face a foe, including a direction marker at the edge of the screen. In Semi-Duelist this turns you once and leaves the camera free. Other modes lock on. The count includes reinforcements still on the way. After a clear, press **Enter** for the next wave. You can start at any wave, retry it, or change mode at any time.

## Timing and costs

- **Classic** earns a free Retaliation on **3** for every three landed hits. A counter does not count towards the next one. Shield wall lasts 3.2 seconds and reduces damage by 70%.
- **Vanguard** gets a 0.48-second frontal guard. A successful guard refreshes **3** and guarantees the earned counter in reach. Dodging a boss sweep or smash gives 2.25 seconds to rush from up to nine metres away.
- **Duelist** attacks with left-click or **1**. Two connected cuts within 1.65 seconds unlock a free thrust that restores 22 stamina on hit, or a stronger sweep for 22 stamina. A regular sweep costs 31. Rolling costs 22. Deflect within 0.32 seconds of contact to refill stamina and unlock **3** Riposte.
- **Tactician** slows time to 15% while holding **Space**. Use **Backspace** to undo an order. Switching targets cancels pending orders. **2** waits for a regular enemy's windup or a boss's sweep or smash, grants 30 rage and exposes the target for three seconds. **3** spends 30 rage or a parry. Try **Q → 3** to brace the next hit and turn it into rage while Interrupt recharges.

## Controls

| Input | Action |
|---|---|
| **1** | Toggle auto-attacks. In Duelist, make a single cut. |
| **WASD** · drag · wheel | Move, turn the camera, zoom |
| **Tab** or click a nameplate | Select or cycle targets. Right-click a foe to face it in Semi-Duelist or lock on in Duelist. |
| **Shift** | Roll in the movement direction. Without input, roll back from a target in front. Original keeps the field forward roll. |
| **Esc** · **Enter** | Pause or resume, confirm a choice or advance a wave |
| **R** · **V** | Restart the current wave, switch to the next mode |
| **C** in setup · **M** | Compare results, toggle sound |

## What stays equal

Each wave starts with a level 15 Warrior at full health and stamina, with a sword, shield, starter gear and 20 rage. Duelist spends stamina. The spawn schedule, enemy stats, boss tells and starting positions stay the same between modes. Each fighter gets a repeatable sequence of combat rolls. Timing, movement and changing which attacks connect can change how those rolls are used. The arena uses the packaged balance and fixed abilities. Custom trees and saved balance overrides stay in the main game.

**Veteran** increases enemy HP by 18% and damage by 36%. **Compare runs** shows the latest attempt for each mode and wave at the selected difficulty. Wins show combat time and remaining Warrior HP. Losses show remaining enemy HP, including scheduled reinforcements. Hover a result for the biggest hit and elapsed play time. Tactician's planning advances the combat clock at 15%. Each mode counts its own signature action, so compare those counts within the mode.

## Updating the arena

The page loads local scripts directly. [combat.js](../arena/combat.js) owns the rules, [play.js](../arena/play.js) runs the interface and game loop, and [court.js](../arena/court.js) draws the arena and handles sound. The main game retains a map link and a redirect for older `?duel` bookmarks.

[tools/arena.cjs](../tools/arena.cjs) extracts the field renderer, actors and relevant rules from `index.html` into the offline snapshot `arena/field.js`. After changing those shared sections, run `node tools/arena.cjs` to refresh it. Verify with `node tools/arena.cjs --check` and `node --test tests/stonegrave.test.cjs`.
