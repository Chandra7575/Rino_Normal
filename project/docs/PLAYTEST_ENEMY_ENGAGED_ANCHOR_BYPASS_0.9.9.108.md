# Playtest — enemy engaged-anchor bypass v0.9.9.108

**Plugin:** `CC_Prototype.js` v0.9.9.108  
**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Actual MZ status:** Pending.

## Installation

Replace only plugin #1, `CC_Prototype.js`, with v0.9.9.108 from the active development branch. Keep plugin positions #2–#20, Plugin Manager parameters, database records, assets and existing save data unchanged.

## Primary reproduction — follower behind an engaged enemy

- [ ] Use two melee enemies in the same lane and one melee Actor.
- [ ] Let the front enemy reach the Actor and begin its basic attack.
- [ ] Confirm the rear enemy detects the engaged enemy before physical contact and starts moving toward an upper or lower passing route.
- [ ] Confirm the rear enemy first clears the stationary enemy's ground footprint vertically, then continues forward alongside / past it.
- [ ] Confirm the front enemy stays at its combat position throughout the follower bypass.
- [ ] Confirm the follower does not attack the Actor through the front enemy.
- [ ] Confirm the follower returns toward its own marching lane after fully passing the anchor.
- [ ] Confirm neither enemy moves backward during the sequence.

## Existing route replaced by a new anchor

- [ ] Start with a three-enemy crowd where a follower already has a persistent bypass around a moving enemy.
- [ ] Let the enemy ahead become engaged with a melee Actor while the follower is still routing.
- [ ] Confirm the follower updates its route to clear the newly stationary anchor instead of continuing into the blocked path.
- [ ] Confirm the anchor does not receive a bypass route itself.

## Difficult formations

- [ ] Repeat with the engaged enemy in the top lane.
- [ ] Repeat with the engaged enemy in the bottom lane.
- [ ] Repeat with the follower a few pixels above the anchor's ground-contact center.
- [ ] Repeat with the follower a few pixels below the anchor's ground-contact center.
- [ ] Confirm a follower already offset above / below the anchor keeps that side rather than trying to cross the anchor centerline.
- [ ] Test two followers approaching one stationary anchor. Confirm they use stable available sides / slots and do not swap direction every frame.
- [ ] Test a large-footprint enemy or boss as the stationary anchor.
- [ ] Test a front enemy during a pending telegraph; followers should route around it without moving the telegraphing enemy.

## Release and recovery

- [ ] Defeat the Actor targeted by the anchor. Confirm the anchor releases and resumes marching.
- [ ] Move the Actor out of attack range. Confirm the anchor releases and resumes marching.
- [ ] Confirm followers already bypassing the former anchor finish their current route, pass safely and return toward their marching lanes.
- [ ] Confirm the route is eventually cleared and not retained indefinitely.

## Regression checks

- [ ] Archer / Mage basic attacks still require the enemy to occupy their firing row.
- [ ] Explicit ranged skills retain existing targeting and AoE behavior.
- [ ] Melee / ranged enemy attacks still require a clear enemy-body path.
- [ ] Enemy-only collision, forward-only movement, persistent crowd routing and the spawn queue remain stable.
- [ ] Enemy attack cadence, telegraphs, damage, status effects and base-breach behavior are unchanged.
- [ ] Auto Battle, manual Actor movement, Saren pursuit and Actor collision remain unchanged.
- [ ] No console errors during a complete mixed encounter.

## Performance checks

- [ ] Compare the same encounter against v0.9.9.107 using identical enemy count, party and settings.
- [ ] Observe FPS / frame time during proactive lookahead and crowded anchor bypass.
- [ ] Stress-test two, three and four enemies behind one anchor.
- [ ] Confirm no repeated route recomputation, side switching or visible frame-time spikes.

## Completion record

- MZ version:
- Test date:
- Enemy count / encounter:
- Two-enemy anchor bypass:
- Existing-route replacement:
- Top / bottom lane:
- Multiple followers:
- Large anchor:
- FPS / frame-time observation:
- Result:
- Notes:

Do not mark this checklist complete from source inspection alone. Confirm behavior in RPG Maker MZ 1.8.0.
