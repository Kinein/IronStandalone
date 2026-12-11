# Aldmere · The Operator and the Hands

The player starts as the Operator, who stays in a room with windows onto the family's Hands. Through a window, the player takes control of one Hand to explore, fight, gather, and bring things home. The Hands share one world. Clearing a dangerous road with one Hand can make it safe for another. Losing the Hand who cleared it can make the road dangerous again.

## What survives a death

| Record | Who owns it | When a Hand dies |
|---|---|---|
| Life, level, skills, equipment, and carried loot | The individual Hand | The death is permanent. A visible, unlootable body remains. Its equipment and bag contents are lost. |
| A slain monster's world spawn | The Hand who killed that individual monster | That killer's death releases the spawn. Other Hands' kills stay dead. |
| Kill credit on an unfinished quest | Each contributing Hand, counted toward one family objective | Remove only the dead Hand's contribution, including when the objective was ready to turn in. |
| A delivered quest | The family | The quest stays complete, even if its monsters return. |
| A transferred item | Its current carrier, or the Operator's stores | An item in stores survives. An item carried by a Hand is at risk when that carrier dies. |
| A level milestone reached for a relic | The family, with each qualifying Hand counted once | The achievement survives. Both qualifying Hands may be dead when the relic is used. |

## Possession, combat, and waking up

Only one Hand acts under player control at a time. The player can leave a Hand for the Operator or switch to another living Hand. The camera rises into clouds, changes location while the view is obscured, and descends onto the selected Hand. This preserves the surprise of unexplored terrain between the two locations.

**Combat follows actual enemy aggro.** A Hand enters combat while at least one hostile creature is actively pursuing or attacking it. Pets and minions count independently. Combat ends immediately when the last such creature disengages and starts waiting. Lingering damage over time can still hurt the active Hand, but it does not keep the combat flag set. Leaving the body and casting Wizard exchange both require the Hand to be out of combat.

**An inactive Hand stays where the player left it.** Its health, injuries, poison, and remaining effect durations are preserved. Enemies cannot attack it in stasis. Time spent playing another Hand or logged out grants no passive healing. A living Hand can reach the parked body and help it there. A corpse cannot be rescued.

| Event after returning to a Hand | Wake-up protection |
|---|---|
| The player regains control | Protection is already active. The eight seconds are still available. |
| The player waits, rotates the camera, opens inventory, or inspects the character | Protection holds indefinitely. The clock stays paused. |
| The first movement input, jump, or non-hostile ability | Start the eight-second countdown once. Stopping or opening a panel afterward does not pause it again. |
| The first hostile action, including one taken while still standing | End protection immediately. The action can draw aggro. |
| Eight seconds elapse after the countdown starts | Normal enemy aggro resumes. |

The grace period gives the player time to orient and move before enemies acquire the returning Hand. Existing injuries and poison are still part of the Hand's saved condition.

## Rescue, mail, and the Operator's room

The Operator keeps family stores, a cauldron, an anvil, a sewing station, and a garden. Hands bring home ingredients and equipment. The Operator can use stored materials to make supplies for future expeditions.

- **Mail.** Safe areas have physical mailboxes. Dungeons have none. A Hand carrying valuables must reach a mailbox and transfer them to the Operator to secure them. For the reverse trip, the Operator sends the item by mail and the intended Hand collects it at a mailbox. Switching to the Operator does not deposit the field Hand's bag.
- **Ranger.** A Ranger can find rare medicinal herbs and use them to heal or cure poison. Helping a parked Hand requires bringing the Ranger to its body.
- **Warrior.** A Warrior can support another Hand with buffs. Healing is outside that role.
- **Wizard.** A Wizard can shield and can cast a five-second exchange with another living Hand. The cast requires five seconds out of combat. Exchange swaps their locations, including across a dungeon entrance. Each keeps its own inventory and condition. The Wizard arrives under player control, and the displaced Hand waits in stasis.

**Dungeon extraction example.** An injured Hand with boss loot is parked inside a dungeon. A Wizard standing beside a town mailbox completes the exchange. The Wizard is now in the dungeon. The injured Hand is beside the mailbox, still injured and still carrying the loot. The player must take control of that Hand and mail the item to secure it.

## World persistence, champions, and quests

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

## Decisions still open

| Topic | What remains to decide |
|---|---|
| Living roster capacity | The local prototype opens two additional windows when a Hand reaches level 5. An earlier prototype description opened the second there and the third after the first relic victory. Choose the intended slot schedule. |
| Later progression | Set later relic thresholds and rewards, and decide whether an increased recruit floor can also raise an existing low-level Hand. |
| High-level enemies | Set the crashing damage multiplier and any level-based dodge or block modifiers. Crash chances and level colors are specified above. |
| Gray special loot | Identify the item drops that count as the special high-quality reward, so ordinary drops remain available. |
| Danger and clearance | Define what eventually threatens a Hand farming green enemies and whether the atlas shows a cleared percentage. |
