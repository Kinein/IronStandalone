# Aldmere · The Operator and the Hands

The player starts as the Operator in the Window Hall. Choosing a window gives the player control of one Hand to explore, fight, gather, and bring things home. The Hands share one world. Clearing a dangerous road with one Hand can make it safe for another. Losing the Hand who cleared it can make the road dangerous again.

## Where a Hand arrives

Choose Human, Dwarf or Elf independently of class and backstory. The backstory places a new Hand at one of the three stars on the world map. When you return to that Hand, you resume at their saved position.

| Backstory | First camp | Early routes |
|---|---|---|
| Orchard keeper | Hollowbrook Camp in Greenhollow (1–10) | Follow the salt road to Brinehook (10–18). Continue along Longstrand (18–30) or turn back through the orchards for Goldenreach (19–26) and Gullcrag (26–34). The small Vesper temple grounds inside Longstrand are much more dangerous (45–48). |
| Lost courier | Snowline Camp on Frostpeak (1–10) | Take the pass to Russet Fell (10–14) or head south into Pinehollow (14–20). The golden forest of Amberleaf (20–30) lies beyond the passes. |
| Shipwreck survivor | Castaway Camp on Saltwind (0–6) | Head north into Mayfield (6–12). Follow the meadow around the capital to Brightwater (13–19). Return to Bellhaven (19–22) before heading west to Mirefen (22–35). |

Millbrook and Hrimstead offer local quests. Their enemies adapt to the active Hand while idle. Bellhaven has fixed districts. Talk to residents in the Low Ward and watch for bandits between the gardens, foundry and barracks.

The highest routes converge on Rainveil, Ashfall and the crater of Mount Emberfang. The level cap is 60. Each equal-level kill awards a quarter of the XP needed for that level. Weaker enemies give less XP and grey enemies give none.

**Existing families.** The first load keeps a copy of the previous island's family save in local storage under `aldmere.family.v1.old-island`. Existing Hands default to Human orchard keepers at Hollowbrook. They keep levels, gear, supplies and quest credit. Matching landmarks and visited mailboxes transfer by name. The old travel trails and harvested resource locations reset because the coastline and roads have moved.

## The three starting classes

Every Hand can fight, gather any resource, talk to people, and earn XP from discovery and gathering as well as combat and quests. A player can adventure with a single Hand or develop several for different jobs.

| Class | Combat and movement | Work in the world |
|---|---|---|
| Warrior | A direct, primarily melee fighter. Armor and weapon upgrades give him the strongest returns, with no class-imposed ceiling on gear growth. He can throw or shoot to pull an enemy. | Carries larger loads, mines ore and chops wood faster, and can repair gear. His early contribution is largely the work he does himself. |
| Ranger | Fast, stealthy, and weak in a sustained fight. Stealing, escaping, and finding another route can make an expedition worthwhile. Climbing, gliding, and potentially a double jump are candidates for unlocks and upgrades. | Identifies herbs and traps, gathers herbs especially well, and earns **3× personal discovery XP**. Improved skinning is a candidate. |
| Mage | Controls distance, kites, and combines spells. Can conjure personal armor, food, and other temporary supplies. Conjuration can sustain a lightly equipped build up to a ceiling. Gear still helps, with smaller returns than the Warrior receives. | Finds more scrolls and identifies scrolls and dropped armor for the family. Conjurations stay with their caster and cannot be traded. |

**Warrior combat.** Start from regular weapon swings and a few strikes such as Cleave. Talents can improve the auto-attack itself. Charge closes distance and Whirlwind gives the Warrior a way to fight surrounding enemies. His usual approach requires no preparation. Dodge and parry are basic combat outcomes. Retaliation, described below, gives the player something to do after a parry.

**Ranger combat.** Stealth, theft, and movement let the Ranger approach a guarded resource and leave with it. Preparations such as traps can help when he chooses to fight. Discovery and gathering should pay enough XP for a player to spend a session leveling through exploration. Early access to stealth is a proposal. Traversal unlocks can then change which routes the player can reach.

**Mage combat.** Fireball applies a burn. Frostbolt applies a slow. On the same target, the last of these spells to land replaces the previous spell's condition. A Mage can let the burn deal damage until the enemy gets close, then sacrifice the remaining burn for a slow. Frost Nova, Blink, prepared ground runes, and creature summons are candidates for the graph. A stationary-casting passive could increase casting speed, with higher mana cost as a possible tradeoff. Later, the Mage could place portals to travel between chosen locations.

**Specialization previews.** Select a destination above the tree to trace its prerequisites. Each step opens the corresponding skill. Completing the path lights the destination and leaves the Hand's class unchanged. The prototype uses these routes to try out the layout. Class abilities and final routes are still open.

| Starting class | Preview destinations |
|---|---|
| Warrior | Berserker, Death Knight, Paladin |
| Ranger | Assassin, Hoarder, Explorer |
| Mage | Elementalist, Necromancer, Conjurer |

**Later specializations.** Other possible Warrior paths include Rogue or Hunter variants. Mage directions include Priest, Warlock, Shaman, or a more gear-focused build. A Ranger could become an Assassin for stronger combat, an Explorer for speed and chest detection, or a slower Hoarder who sees hidden resources and additional items nearby.

## Talents, skills, and money

A talent purchase is how a Hand learns a skill. A level 1 Hand starts with **three talent points**. Each level above the first adds **two points**, including for recruits starting above level 1. Points carry across levels. Press **T** to inspect and learn talents in the field. Each purchase spends its full point cost and its money price together.

Each class has two starting skills at opposite ends of its tree. A Hand can learn both in either order. The paths share a budget. Each path advances only through its own connections.

| Class | Left start | Right start |
|---|---|---|
| Warrior | Cleave | Retaliation |
| Ranger | Stealth | Trail runner |
| Mage | Fireball | Polymorph |

Arrows point from a prerequisite to the skill it opens. Normally, learning **any one** incoming skill is enough. For example, either Whirlwind or Honed edge opens Charge. A padlock requires **all** incoming skills. Exchange needs Deep enchantment, Mage Armor and Conjure provisions. The inspector shows which skills are missing. One rank counts as learning a prerequisite, and extra ranks never count as additional connections.

Drag anywhere on the talent map with the left mouse button to pan, including over a node. Scroll to zoom around the pointer. The percentage button resets the view. Hover over a talent to see its effect, price and unmet requirements. Clicking an available talent asks for confirmation. Escape cancels the purchase and keeps the tree open. Learning a talent preserves the current zoom and position.

| Node | What a purchase grants | Talent-point cost |
|---|---|---|
| Diamond | An active ability the player can use | Three points, plus money. |
| Small circle | A passive effect or one specific improvement to a learned ability | One point per rank, plus money. Trail runner has three ranks. Other passives have one. |

Small circles branch from the abilities they modify. A connecting line shows the prerequisite. The bottom right of the tooltip lists the requirements, with each unmet requirement in gray. Unavailable nodes have gray icons, labels and frames. Learned connections turn red. Dashed lines lead to specialization previews.

| Example branch | Diamond | Connected one-point nodes |
|---|---|---|
| Mage · Polymorph | Spend three points and money to polymorph a target for 20 seconds. | One duration node extends it to 30 seconds. A further connected node extends it to 40 seconds. |
| Warrior · Retaliation | After the Warrior parries an attack, the player can press Retaliation to strike back. | One branch shortens the cooldown. Another temporarily raises parry chance after using Retaliation, with a 10% increase proposed. |

For testing, new and existing families receive a one-time grant of 100,000 copper in the Operator's purse. A new family also has its original 18 copper. Automatic pricing charges six copper per point plus two copper per point already spent by this Hand. A fixed price replaces this calculation for that skill.

**Two balances.** The skill panel always shows the Hand's unspent talent points, the money the Hand carries, and the Operator's available money. Selecting a node shows its point and money price and its prerequisite. Payment automatically uses the Hand's money first and draws the remainder from the Operator, even in the field. For example, a Hand carrying 7 coins with 20 in the Operator's purse can buy a 12-coin skill. The Hand then has 0 and the Operator has 15. If either the points or the combined money are insufficient, both balances and the build stay as they were.

**Rebuilding a Hand.** Face a mailbox, press **F** and choose **Reset skills**. This option is available only at mailboxes. It clears all purchased abilities, passives and improvements for the current Hand. Basic actions such as auto-attack and gathering remain available. All spent talent points return, and all copper spent stays spent. The reset is free. Learning skills again costs the normal price.

### Editing class abilities

1. Open [the constructor](../poi-constructor.html), choose **Class abilities** and pick a class. The map and abilities have separate local drafts, undo histories and JSON files.
2. Select a skill to change its name, description, point cost and copper pricing. Drag to move it. **Add skill** creates a skill connected to the selection. New skills can be learned and unlock other skills. Only the built-in abilities have scripted combat or movement effects.
3. Use **Connect** and select a destination, or edit the lists under **Requires** and **Unlocks**. The lock checkbox requires every incoming skill. Marking a starting point clears its incoming arrows. Each class needs exactly two starts and a path to every other skill. The editor prevents loops.
4. Choose **Test tree** to try purchases with an unlimited budget. **Restart** clears the test. **Export** saves all three classes. You can reopen an unfinished draft in the constructor.
5. At the Operator, press **Esc** in the game and choose **Settings → Class abilities → Load abilities JSON**. The trees apply to this family and its simulations. **Use defaults** restores the original trees. Previously learned ranks stay learned. The current tree determines point costs. Custom skills absent from the current tree remain dormant until you load them again or reset skills.

Both HTML files run offline. After editing the shared ability definitions in `index.html`, run `node tools/ability-trees.cjs` to refresh the constructor. Use `--check` to verify the two copies match.

## Discovery and personal maps

Press **M** to open or close the map. A Hand starts on the map of their current location. The Operator starts on the world map. Right-click, scroll out or select **World map** to see Aldmere's 38 locations. Right-click the world map to close it. Hover for a biome and level range, then click or scroll in to inspect that location. **My location** returns to the active Hand's chart. You can keep running, rolling, jumping and riding with the map open. Your own chart follows you across borders. A different location you chose to inspect stays open.

On a location map, hover over the faded land across a border to see its name and level range. Click that land to pan to its map. The shoreline stays visible through the mist, and clicking water leaves the chart in place. In God mode, clicks still teleport the active Hand.

The location map and minimap reveal a soft trail as the Hand travels. The reveal radius is 212.8 metres for most Hands and 265.6 metres for Rangers, up 33% and 66% from the original 160 metres. Saved trails use the radius of the Hand who walked them. Where trails overlap, the wider view remains on the family chart.

Dark mist hides unexplored ground, grey shows routes explored by another Hand, and colour shows this Hand's own travels. Icons and hover details appear only on ground this Hand has uncovered. A black-and-white drawing with a question mark means the landmark is in sight. Discovering it adds colour and reveals its name. For large landmarks the drawing sits on the explored part until the centre is visible. The Operator sees the combined family chart.

**Landmarks.** Clearing fog alone grants no XP. A Hand earns 12 XP plus 3 per level on the first approach to each named tower, keep, temple, shrine, monolith, stone circle, cave, mine, ruin, lake, peak or volcano. Rangers earn triple. Every class discovers a site upon entering its area or coming within 10 metres of its edge. Structures use their circular terrain footprint, lakes use the shoreline, and mountain sites cover the upper 45% of the radius around the summit.

XP appears above the Hand, or above the player marker on the map. A small label such as **Discover**, **Kill**, **Herb** or **Cutting** identifies the source above the purple XP amount.

**Gathering.** Look for the leaf and tree symbols on the minimap. Wayleaf has pale flowers and harvestable alders have two bands of light bark. Both grow just north of each starting camp, near settlements and along roads in greener biomes. Stop, face the plant within 3.5 metres and press **F**. A successful harvest gives 10 XP plus 2 per level and the material. Interrupted attempts and full bags give no XP.

The minimap shows the nearest charted mailbox as an envelope. When it lies beyond the minimap, an arrow next to the envelope points toward it. Hover for its name or click to open its location map. Toggle **Mailboxes** on the world map to see [mailboxes](mailboxes.md) on uncovered ground, including those nobody has opened. The overlay leaves exploration and escape destinations unchanged.

Choose **Tombstones** on the world or location map to see family graves, even in unexplored areas. The minimap always marks nearby graves. Hover over a marker to see who died there and what killed them. A number groups nearby graves. Click a minimap marker to open its location map.

## What survives a death

When a Hand falls, choose **Leave body as a spirit**. Use **WASD** to move around the death site, drag to look around, and press **Space** for a single jump. Spirits cannot use abilities, jump again in midair, or deploy a glider. Hold **Ctrl** to choose a living Hand or the Operator. Leaving the spirit ends control of that Hand permanently. Reloading starts in the Window Hall.

The body stays visible until you return to the Operator or take control of another Hand. At that point a tombstone replaces it at the death site. The stone shows the Hand’s name, level, creation date, death date, active playtime and cause of death when known. A fatal landing reads “Died from a fall” on the stone and on both maps. For older saves, unknown dates stay unknown and recorded time begins when tracking starts.

Stand within five metres and press **G** to watch the last ten seconds of this life, or the available portion of that time. A fatal fall keeps the whole descent from takeoff to impact, even when it lasts longer than ten seconds. A living Hand can also watch while on foot and out of combat. Use **Next grave** if several stones are nearby. The live world pauses. The third-person camera follows the recorded Hand. Drag to orbit and scroll to zoom while their recorded actions play. Press **G** or **Esc** to stop early.

Playback builds a separate scene using the local landscape. New recordings sample movement, velocity, rotations, poses, equipment, mounts, gliders, combat effects, health and conditions up to 20 times per second. Nearby creatures, residents, bodies, resource nodes and earlier graves reflect what was present at the time. Replaying a fight preserves its outcome and cannot deal damage, collect loot, spend resources or change spawns. The original two-actor recordings still play with the information they contain.

Recordings stay in this browser’s IndexedDB. If storage is unavailable, the replay lasts for this session. Earlier deaths have no recording. Clearing family saves also clears death recordings.

| Record | Who owns it | When a Hand dies |
|---|---|---|
| Life, level, skills, equipment, and carried loot | The individual Hand | The death is permanent. Equipment and bag contents are lost. |
| A slain monster's world spawn | The Hand who killed that individual monster | That killer's death releases the spawn. Other Hands' kills stay dead. |
| Kill credit on an unfinished quest | Each contributing Hand, counted toward one family objective | Remove only the dead Hand's contribution, including when the objective was ready to turn in. |
| A delivered quest | The family | The quest stays complete, even if its monsters return. |
| A transferred item | Its current carrier, or the Operator's stores | An item in stores survives. An item carried by a Hand is at risk when that carrier dies. |
| A level milestone reached for a relic | The family, with each qualifying Hand counted once | The achievement survives. Both qualifying Hands may be dead when the relic is used. |

## Possession, combat, and waking up

**Running.** Every class runs at 7.7 m/s. Press **Shift** once to roll in your movement direction. Running costs no stamina. Rangers can learn **Trail runner** immediately. Each of its three ranks adds 5% movement speed on foot. Rank one opens **Long stride**, which builds up to another 30% over eight seconds of running outside combat. A pause of one second or entering combat resets the buildup. With both passives fully active the Ranger runs at 11.51 m/s.

**Riding.** Hold **W** to reach 20.8 m/s, then keep holding to reach 28.6 m/s over another eight seconds. Release **W** to coast to rest in five seconds at cruising speed or six seconds at full gallop. Press **S** to brake. Steer with **A/D** or hold the right mouse button and turn the camera. The horse turns toward that heading at its normal turning speed.

Stand still before calling the horse with **V**, gathering, or starting a timed spell. Moving during a cast interrupts it. Instant spells still work on the move. Press **Space** to jump on foot or on horseback. After going over a ledge, you start falling immediately and can still press **Space** to jump for 0.2 seconds. After that window, or after a jump, press and hold **Space** in midair to glide. In the saddle this vaults you from the horse and carries your momentum into the glide. Release **Space** to fold the glider.

**Fall damage.** Vertical drops of up to 17 metres are safe on foot. Damage starts at 1 HP just above that threshold and rises linearly to 100% of maximum health at 38 metres. On horseback, both distances increase by 10% to 18.7 and 41.8 metres. An injured Hand can die from a shorter drop. A glider resets the drop once it slows the descent. Landing in water deep enough to swim in cushions the fall. Switching Hands in midair preserves the descent.

Only one Hand acts under player control at a time. Each occupied window shows a still view of that Hand from the front, with their equipment and the landscape at their saved location. Choosing a Hand makes the window glow as the camera moves into it and fades into the field. Returning to the Operator reverses the movement, pulling back from the same window into the hall. Switching directly between Hands in the field uses a flight through clouds to keep unexplored terrain hidden.

**Combat follows actual enemy aggro.** A Hand enters combat while at least one hostile creature is actively pursuing or attacking it. Pets and minions count independently. Combat ends immediately when the last such creature disengages and starts waiting. Lingering damage over time can still hurt the active Hand, but it does not keep the combat flag set. Leaving the body and casting Mage exchange both require the Hand to be out of combat.

**An inactive Hand stays where the player left it.** Its health, injuries, poison, and remaining effect durations are preserved. Enemies cannot attack it in stasis. Time spent playing another Hand or logged out grants no passive healing. A living Hand can reach the parked body and help it there. A corpse cannot be rescued.

| Event after returning to a Hand | Wake-up protection |
|---|---|
| The player regains control | Protection is already active. The eight seconds are still available. |
| The player waits, rotates the camera, opens inventory, or inspects the character | Protection holds indefinitely. The clock stays paused. |
| The first movement input, jump, or non-hostile ability | Start the eight-second countdown once. Stopping or opening a panel afterward does not pause it again. |
| The first hostile action, including one taken while still standing | End protection immediately. The action can draw aggro. |
| Eight seconds elapse after the countdown starts | Normal enemy aggro resumes. |

The grace period gives the player time to orient and move before enemies acquire the returning Hand. Existing injuries and poison are still part of the Hand's saved condition.

## Rescue, mail, and the Operator's base

Follow the white arrows over the passages to move between adjacent rooms. The left and right arrow keys and a horizontal drag also move the overhead camera. The bottom panel lists the room's interactions. Hover over a name or the object itself to outline it in the room. Occupied windows show the Hand's name, level and class. Click either the name or the object to use it. The selected object stays outlined and its tooltip stays hidden until the panel closes. Short interactions open beside the pointer or object. Larger panels such as the journal and the anvil open in the center. Escape closes the panel.

| Room | Interactions |
|---|---|
| Window Hall | Enter a living Hand's window, create a recruit in an open window, check relic progress or read the journal. |
| Garden | Plant and harvest brambles, use the cauldron, cut planks or sew. |
| Forge | Smith and repair gear at the anvil. Make rings at the jeweler's bench. |
| Arcanum | Write scrolls at the scribe's table. Enchant, identify or disenchant items at the runic table. |

Materials mailed to the Operator and finished goods go straight into shared storage. Stations automatically draw from it and show the available quantities. A Hand can collect supplies from home at a mailbox.

- **Mail and deposits.** Physical mailboxes serve as magical tables linking settled or formerly settled places to the Operator. A town or abandoned house can host one. Activating a mailbox after clearing a site is a possible reward. Dungeons have none. A Hand can mail transferable items to another Hand or the Operator for free. The recipient Hand collects mail at a mailbox. One button lets a Hand deposit its carried money with the Operator. Depositing is the player's choice. Switching Hands leaves the carried money and bag with their owner.
- **Nearby transfer.** At another living Hand's location, the active Hand can see its shadow and place an item into it. Ownership passes directly to the receiving Hand. Sending valuables onward to the Operator still requires reaching a mailbox.
- **Scroll of Escape.** A scroll made at the scribe's table takes the user to the nearest mailbox that Hand has personally touched. Discovering a mailbox with another Hand gives the family a destination to seek out.
- **Ranger.** A Ranger can find rare medicinal herbs and use them to heal or cure poison. Helping a parked Hand requires bringing the Ranger to its body.
- **Warrior.** A Warrior can support another Hand with buffs. Healing is outside that role.
- **Mage.** A Mage can shield and can cast a five-second exchange with another living Hand. The cast requires five seconds out of combat. Exchange swaps their locations, including across a dungeon entrance. Each keeps its own inventory and condition. The Mage arrives under player control, and the displaced Hand waits in stasis.

**Dungeon extraction example.** An injured Hand with boss loot is parked inside a dungeon. A Mage standing beside a town mailbox completes the exchange. The Mage is now in the dungeon. The injured Hand is beside the mailbox, still injured and still carrying the loot. The player must take control of that Hand and mail the item to secure it.

## Crafting, identification, and repairs

Crafting professions operate at the Operator's place. Simple field cooking and bandage-making are candidates for exceptions. A Mage can identify armor and scrolls, a Ranger identifies herbs and traps, and a Warrior repairs equipment. The Operator offers identification for money or reagents and can also repair equipment. Disenchanting equipment at the Operator's place is the proposed source of matching repair essence.

| Equipment quality | Repair requirement |
|---|---|
| Common | Money. |
| Uncommon (green) | A higher money price. Severe wear may also require green essence. |
| Rare (blue) | Money and blue essence for every repair. |
| Epic (purple) | Money and purple essence for every repair. |

Wear makes equipment consume finite resources. Under this schedule a player who keeps supplying the required materials can maintain a favorite item indefinitely. Permanent item exhaustion, the uncommon wear threshold, essence yields, and whether Operator-crafted gear can be disenchanted are open decisions.

## World persistence, champions, and quests

The island is populated before you take control of a Hand. Each of the 38 regions starts with at least 220 ordinary creatures. Wild boars, crag rams or shore crabs roam just beyond each starting camp. Across the open ground between packs, solitary creatures share the species and level range of the nearest ordinary pack in their region. The starting population sets no minimum for a cleared region.

The game sets each creature's home, species, level band and equipment from the map seed. Older saves keep their recorded species and levels. Creature models appear within 500 metres and idle models leave the scene beyond 550 metres. The new wilderness creatures share a distant idle pose per species. They switch to full animation and movement within 250 metres and back to the distant pose beyond 280 metres when idle. Coming back during the same session restores their position and health. Only distance controls loading, so standing still will never refill a cleared pack. Millbrook and Hrimstead still adapt to the active Hand.

Gathering sites appear within 300 metres. Harvests are shared by all Hands and use the device clock. Iron returns after three minutes and other field resources after 90 seconds. Time in the Hall or with the game closed counts toward both. Closing the game for one minute after mining leaves two minutes on that seam. The garden still takes five minutes. No server or background process is needed.

Track kills by **individual spawn and killing Hand**. A monster stays dead for the whole family while its killer lives, across switches and sessions. This applies to ordinary creatures, champions, and bosses. An area can remain completely cleared indefinitely. A surviving ordinary monster can become a champion. Farming green monsters can be a viable short-term choice, but the design calls for danger eventually to reach a cautious farmer.

Boss rewards follow the same ownership rules. For example, a Warrior kills a boss and transfers its drop to a Ranger. If the Warrior dies, the boss returns and can award loot again. If the Ranger dies first, the item is lost and the boss stays dead. If the Ranger mailed it to stores first, the stored item survives either death.

Family members can contribute to one quest and choose who delivers it. The Hand that turns it in receives the substantial quest XP and can pass its item reward on. For a ten-boar quest, five kills by each of two Hands make it ready. If either dies before delivery, its five boars return and the quest reads **5/10**. A named-target quest follows the same rule. Once delivered, the quest stays complete.

## Recruitment and relic progression

The family starts with one Hand. New Hands normally cost nothing and initially start at level 1. The player can keep adventuring with one veteran or develop another living Hand for a different job, such as gathering, dungeon fighting, or rescue. Permanent death gives that choice a cost because a replacement starts at the family's current recruit level.

The first relic illustrates how the family advances. **Two distinct Hands must each have reached level 10 at least once.** That achievement unlocks the boss summon. Defeating the relic boss raises the starting level of future Hands to **5**. Reaching level 10 twice with the same Hand cannot fill both places. The prototype calls this boss the **Ash Warden**. Additional roster slots and later relic tiers need their own progression values.

## Enemy levels, crashing blows, XP, and loot

Use the monster's level minus the **active Hand's** level. The crash chance applies to an enemy hit that lands on the Hand. A crashing blow deals increased damage, displays a prominent combat number, and cannot also be a critical hit. Neither the crash roll nor its damage bonus turns a miss into a hit.

| Monster level relative to Hand | Target frame | Crash chance per landed hit | Kill XP | Loot |
|---|---|---:|---:|---|
| 7 or more above | Skull, exact level hidden | 100% | Full | Full |
| 5 or 6 above | Red | 50% | Full | Full |
| 3 or 4 above | Orange | 0% | Full | Full |
| 2 below through 2 above | Yellow | 0% | Full | Full |
| 3 or 4 below | Green | 0% | 50% | Full, including special gear |
| 5 or more below | Gray | 0% | 0% | Ordinary loot remains. Suppress the high-quality item reward from elites, champions, bosses, and comparable special enemies. |

**The player can learn more than the active Hand can see.** A level 3 Hand targeting a level 11 monster sees a skull. A level 9 Hand sees the same named monster as yellow, level 11. Returning to the level 3 Hand restores the skull. The monster keeps its actual level throughout.

## Supplies, injuries, and field notes

Food restores health and drinking restores mana. There are no hunger, thirst, or age meters. Food and water must be obtained in play. Hands can pick berries, collect water, hunt, fish, gather herbs, mine, and skin creatures. The Operator's garden provides another food source. Meat can be cooked or eaten raw, with raw meat carrying a risk of lasting sickness. Injuries such as broken limbs and long-lived conditions make treatment and rescue worth planning.

The atlas supports pins, drawn borders, and voice notes tied to exact world coordinates. Export preserves the coordinates, border geometry, and recordings together so another person can locate the spot being described. An area-clearance percentage was suggested as a possible display.

### Reading exported messages

Press **N** in the game and choose **Export ZIP**. On macOS 26 or newer with Swift, `uv` and an installed US English speech model, run this from the repository root.

```sh
./tools/transcribe.py ~/Downloads/aldmere-messages.zip
```

The command prints the notes in order with their placement, text and timestamped speech. It also accepts a single WebM, Ogg, M4A, MP4 or WAV file. Use `--locale en-GB` to select another installed speech locale. Append `> ~/Downloads/messages.txt` to save a copy outside the repository.

On the first run, `uv` downloads the audio decoder. Recognition runs on the Mac. The ZIP stays intact and temporary audio is removed after each part. Check uncertain wording against the original. Timestamps restart at zero for each audio part. The placement is captured when the draft opens, and the activity log records where the player saved it. Neither gives the exact time the microphone started.

## Decisions still open

| Topic | What remains to decide |
|---|---|
| Living roster capacity | The prototype opens the second window at level 5 and the third after the first relic victory. The final schedule is open. |
| Later progression | Set later relic thresholds and rewards, and decide whether an increased recruit floor can also raise an existing low-level Hand. |
| High-level enemies | Set the crashing damage multiplier and any level-based dodge or block modifiers. Crash chances and level colors are specified above. |
| Gray special loot | Identify the item drops that count as the special high-quality reward, so ordinary drops remain available. |
| Danger and clearance | Define what eventually threatens a Hand farming green enemies and whether the atlas shows a cleared percentage. |
