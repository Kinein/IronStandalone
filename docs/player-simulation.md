# Aldmere field tests

Press **M** to open the map. The two test controls sit below the chart.

## God mode

Turn on **God mode** to make the active Hand invincible and multiply running and riding speeds by five. Click either map to teleport, including during combat, in fog or over water. Use the scroll wheel to change the map scale. At home the toggle applies when you take control of a Hand.

The toggle lasts until you turn it off or reload. **The Hand is still live.** Travel, discoveries and rewards save as usual.

## Player simulation

Open **Player simulation** to pause field play. Watch one player in 3D or run one to three headless players. Each has a separate world, a separate Web Worker, starter equipment and the usual skill budget. The browser schedules workers across available cores. The target speed is ten simulated seconds per real second. Background tabs and busy devices can run slower.

Choose a class and starting camp for each player. Camps start at level 1. In the field, **Current location** starts a fresh player at the Hand’s position and level, up to level 59. This lets you compare three classes at the same spot. Simulation never imports God mode or writes to the family save.

Choose **Easy**, **Medium**, or **Hard** for each bot. Hard bots use available class abilities at the first opportunity. Medium bots check for them every 0.3 simulated seconds and Easy bots every 0.8 seconds. The strategy selector uses short codes. **Standard (STD)** uses the existing combat plan and talent order for each class.

The player seeks nearby creatures worth XP, fights attackers, loots reachable corpses, eats available food when hurt and buys class skills. Combat, drops, skill costs and exploration XP use the game’s rules. The player knows where packs spawn. It can step through blocked terrain after three seconds without progress. The test world uses terrain and prop collisions and omits building interiors, quests and town services. A full bag can leave items behind.

- **Leveling test** keeps the bot at 1 HP when it takes lethal damage. After the fight, it stays put and recovers to full health using normal regeneration and any food it eats while low on health. It starts the next fight once it is fully healed.
- **Difficulty test** ends the run when the bot dies.

Runs also stop at level 60 or after 15 simulated minutes without XP.

## Reading the results

Select a player to view their path. Select a milestone to zoom to a death, level gain or region change. **Full route** resets the view. **Pause** and **Stop** apply to all players. Leaving the dialog stops active runs. The latest results remain available until the next run or page reload.

**Export JSON** saves every player’s configuration, current stats, path and event log. Time is in simulated seconds. Coordinates are rounded world metres, with X increasing eastward and Z southward.

- A **Level** event records the level reached and kills since the previous level. Discovery XP can reduce that count. `levelKills` counts kills toward the next level.
- **Kill** events include the creature, enemy level and XP. **Loot** events list each item or copper amount taken. **Bag full** records incomplete transfers.
- **Died** records the cause and coordinates. **Recovering** and **Recovered** mark the start of a rest and the return to full health. **Assisted crossing** identifies movement through an obstruction.
