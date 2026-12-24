# Playtest — ranged lane discipline and enemy engagement anchors v0.9.9.107

**Plugin:** `CC_Prototype.js` v0.9.9.107  
**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Actual MZ status:** Pending.

## Installation

Replace only plugin #1, `CC_Prototype.js`, with v0.9.9.107 from the active development branch. Keep plugin positions #2–#20, Plugin Manager parameters, database records, assets and existing save data unchanged. No new Plugin Manager parameters are required.

## Archer / Mage lane behavior

- [ ] Put an enemy in a different row from the Archer. With Auto Battle ON, confirm the Archer chooses an available firing cell in the enemy's occupied row instead of staying in a row where it cannot perform a basic attack.
- [ ] Confirm the Archer does not basic-attack an enemy that occupies only another row.
- [ ] Confirm basic attacks resume after the Archer reaches the valid firing row.
- [ ] Confirm the Archer retains its firing cell when the same-row target remains valid; no repeated row switching.
- [ ] Confirm Mage follows the same lane rule.
- [ ] Confirm two ranged allies still reserve distinct cells and do not claim the same destination.
- [ ] With Auto Battle OFF, confirm the ranged unit does not automatically reposition, and its basic attack remains lane-restricted.
- [ ] Confirm a large enemy / multi-row boss can be attacked from each row its physical footprint actually occupies.
- [ ] Confirm explicit skills retain their existing configured targeting and AoE rules, including Arrow Rain. Test manual Break Arrow targeting separately.

## Enemy attack-path obstruction

- [ ] Put two melee enemies in the same lane, with one directly between the other and a melee Actor.
- [ ] Confirm the rear enemy does not acquire or attack the Actor through the front enemy's body.
- [ ] Confirm the rear enemy continues forward until it reaches a real collision / bypass decision.
- [ ] Confirm an enemy whose attack path is clear can still acquire and attack the same Actor when within valid range.
- [ ] Confirm a side-by-side enemy is not incorrectly treated as a blocker when its body does not intersect the attack segment.
- [ ] Confirm ranged line-of-fire obstruction still works.
- [ ] Confirm dead enemies immediately stop blocking attack paths.

## Stationary combat anchors and crowd bypass

- [ ] Confirm an enemy already attacking a melee Actor remains at its combat position while other enemies approach.
- [ ] Confirm a follower routes around the engaged enemy instead of stopping behind it or attacking through it.
- [ ] Confirm the engaged enemy does not receive a newly assigned upper / lower bypass route.
- [ ] Confirm the follower keeps its selected bypass direction and returns toward its original marching lane after passing the anchor.
- [ ] Repeat with two, three and four enemies in a crowded group.
- [ ] Repeat when the front enemy is preparing a telegraphed attack. The telegraphing enemy must remain a stationary obstacle.
- [ ] Defeat the engaged Actor's target / move the Actor out of valid range. Confirm the enemy releases its anchor state and resumes marching.
- [ ] Confirm a target defeated earlier in the same update does not leave a follower permanently targeting a dead Actor.
- [ ] Confirm an enemy can still reach the base and trigger normal base-breach behavior if it is not intercepted.

## Regression checks

- [ ] Enemy marching lanes, forward-only movement, persistent enemy bypass and spawn queue remain stable.
- [ ] No Actor becomes an enemy movement obstacle.
- [ ] Melee enemy attack range and damage remain unchanged when the path is clear.
- [ ] Ranged enemy attack range / vertical reach remain unchanged when the path is clear and lane rules are satisfied.
- [ ] Attack timers, telegraph timing, damage popups, status effects and battle results remain unchanged.
- [ ] Auto Battle formation, manual placement, Saren pursuit and Actor collision remain unchanged.
- [ ] No console errors during a complete mixed melee / ranged encounter.

## Performance checks

- [ ] Compare the same encounter against v0.9.9.106 with identical enemy count, party and settings.
- [ ] Watch frame-time / FPS during two-, three- and four-enemy crowd contact.
- [ ] Test a large multi-cell boss with regular enemies following behind.
- [ ] Confirm target selection does not create visible stutter or repeated garbage-collection pauses.
- [ ] Confirm no repeated target switches or bypass side changes occur during stationary engagements.

## Completion record

- MZ version:
- Test date:
- Enemy count / encounter:
- Archer lane test:
- Melee attack-path test:
- Engaged-anchor / crowd-routing test:
- FPS / frame-time observation:
- Result:
- Notes:

Do not mark this checklist complete from source inspection alone. Confirm the behavior in RPG Maker MZ 1.8.0.
