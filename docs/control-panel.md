# Aldmere control panel

Open [control-panel.html](../control-panel.html) directly in a browser. Use **Overview** to compare base health, damage, regeneration and XP across all 60 levels. The class selector and level slider change the preview only.

## Editing and playtesting

1. Edit a number and press Enter or leave the field. Gold marks a change from the bundled defaults. The panel saves valid edits in this browser when local storage is available. Undo and redo last for the current editing session.
2. Use **Simulation** to test a zone. Set the Hand’s level first, then the XP already earned toward the next level. **Edit counts** lets you try different populations without changing the map. Counts belong to this scenario and reset on zone change or reload.
3. Choose **Export JSON** to keep a portable copy. Use **Import** to reopen a file in the panel. **Reset** restores all bundled values in the panel.
4. Open [the game](../index.html) and return to the Operator. Choose **Settings → Balance → Load balance JSON**. The game validates the file, stores it separately from the family and reloads. **Use defaults** in the same section removes the override. Normal save changes from playtesting persist when you change rules, so use a separate browser profile for a disposable family.

Use the [map and skill constructor](../poi-constructor.html) for layout, names, descriptions and connections. A separately imported ability tree supplies its own point costs and fixed prices. Automatic prices and built-in combat effects still follow the balance file. Descriptive text can contain old numbers after tuning.

## Setting time per level

In **Experience → Level pacing**, set the target minutes, average seconds to find a mob and sustained Hand DPS for each level from 1 through 59. The example inputs start at one minute, five seconds and 10 DPS. Each level adds half a minute and 2 DPS. Replace these estimates with playtest measurements. Leave HP blank to use the standard enemy health curve or enter the average HP of the mobs you expect.

Every kill includes a search, including the first. Divide the target seconds by the sum of search seconds and HP ÷ DPS. Round up to reach the target with whole kills. For example, 100 HP at 20 DPS takes five seconds. With another five seconds to find each mob, two minutes takes 12 kills. The count assumes a fresh level and no other XP sources.

**Apply** writes the count times the existing same-level mob reward into that level’s XP threshold. **Apply all levels** writes all 59 thresholds in one undoable edit. This leaves kill rewards, penalties and the level 60 quest basis unchanged. Reapply after editing inputs or rewards. The plan and applied thresholds travel together in the balance JSON. **Simulation** uses the applied thresholds and accounts for mixed enemy sizes and leftover XP.

## Reading the numbers

- Hand and enemy base stats start at level 1 and gain one increment per subsequent level. Spell and ward formulas use the actual level. A multiplier of 1 leaves the original amount unchanged. Gear at each wear step retains 75%, 50%, 25% or 0% of each stat, rounded before class bonuses.
- **Experience** generates each column independently as the rounded sum of a constant, a linear term and a quadratic term. Enter an exact value in a level cell to override it. Clear that cell to resume using the formula. The level 60 threshold is available for scaled quest rewards. Progression stops at 60.
- Default level cost is 80 × level + 40 × level². Minions, mobs and elites start at one eighth, one quarter and one half of that curve respectively. A level 10 mob pays 1,200 XP to a level 1 or level 10 Hand. A level 11 Hand receives 1,080. The percentages for enemies one through four levels below the Hand start at 90%, 75%, 50% and 25%, then 0%. All 59 gaps are editable.
- Young wolves, moss frogs, vampire bats and sprites start as minions. Special enemies start as elites. Other types start as mobs. Change the assignment in **Enemies**. A promoted champion always uses the elite column.
- Item values are starting estimates in copper. They appear in game tooltips and in crafting comparisons. There is no merchant transaction system. Recipes consume materials, repairs consume copper and sometimes essence, and learning spends talent points and copper.

## What a clear measures

The panel uses the same starting roster as the game, including wildlife near camps and solitary creatures near trails. Visiting regions in a different order leaves the roster unchanged. Saved souls and champion promotions can change the encounters in a particular family. The Ash Warden is optional because the relic gates that encounter.

Kills are ordered from lowest level to highest, then minion, mob, elite. Enemies that scale with the Hand use the current Hand level at each step. Each kill uses its enemy level, applies the current gap percentage, rounds once, and carries surplus XP across as many thresholds as necessary. The log shows XP credited up to the cap. This assumes every encounter is won and excludes quests, discoveries, gathering, deaths and respawns.

## Updating the shipped defaults

[balance.json](../balance.json) contains the numeric project. [balance-rules.js](../balance-rules.js) contains the shared formulas and import checks. To ship a tested export, replace the JSON file with it and run `node tools/balance.cjs`. Run the same command after changing the game catalog or spawn layout. The tool embeds the rules and defaults into both standalone pages and refreshes the panel’s read-only catalog. Neither page needs a server.

Run `node tools/balance.cjs --check` to check the snapshots and `node --test tests/*.test.cjs` to run the regression suite.
