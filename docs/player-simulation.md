# Aldmere field tests

Press **M** to open the map. The two test controls sit below the chart.

## God mode

Turn on **God mode** to make the active Hand invincible and multiply running and riding speeds by five. Click either map to teleport, including during combat, in fog or over water. Use the scroll wheel to change the map scale. At home the toggle applies when you take control of a Hand.

The toggle lasts until you turn it off or reload. **The Hand is still live.** Travel, discoveries and rewards save as usual.

## Player simulation

Open **Player simulation** to pause field play. Watch one player in 3D or run one to three headless players. Each has a separate world, a separate Web Worker, starter equipment and the usual skill budget. The browser schedules workers across available cores. The target speed is ten simulated seconds per real second. Background tabs and busy devices can run slower.

Choose a class and starting camp for each player. Camps start at level 1. In the field, **Current location** starts a fresh player at the Hand’s position and level, up to level 59. This lets you compare three classes at the same spot. Simulation never imports God mode or writes to the family save.

The player seeks nearby creatures worth XP, fights attackers, loots reachable corpses, eats available food when hurt and buys class skills. Combat, drops, skill costs and exploration XP use the game’s rules. The player knows where packs spawn. It can step through blocked terrain after three seconds without progress. The test world uses terrain and prop collisions and omits building interiors, quests and town services. A full bag can leave items behind.

By default a run ends at the first death. **Continue after death** records each death, waits five simulated seconds and revives the player at the last safe spot with progress intact. Runs also stop at level 60 or after 15 simulated minutes without XP.

## Reading the results

Select a player to view their path. Select a milestone to zoom to a death, level gain or region change. **Full route** resets the view. **Pause** and **Stop** apply to all players. Leaving the dialog stops active runs. The latest results remain available until the next run or page reload.

**Export JSON** saves every player’s configuration, current stats, path and event log. Time is in simulated seconds. Coordinates are rounded world metres, with X increasing eastward and Z southward.

- A **Level** event records the level reached and kills since the previous level. Discovery XP can reduce that count. `levelKills` counts kills toward the next level.
- **Kill** events include the creature, enemy level and XP. **Loot** events list each item or copper amount taken. **Bag full** records incomplete transfers.
- **Died** records the cause and coordinates. **Recovered** marks a restart. **Assisted crossing** identifies movement through an obstruction.
