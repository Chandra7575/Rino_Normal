# Playtest — Break Arrow Conditional Straight-Line Continuation

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Plugin:** #10 — `CC_ArrowProjectile.js` v0.3.16  
**Status:** Partial pass — ally pass-through user-confirmed in MZ 1.8.0 on 2026-12-22; remaining checks are pending.

## Installation

- [ ] Replace only plugin #10 with `CC_ArrowProjectile.js` v0.3.16.
- [ ] Confirm plugin positions #1–#18 remain unchanged.
- [ ] Confirm Skill IDs 161–163 and their Actor slot assignments remain unchanged.

## Original-target behavior

- [ ] Cast Break Arrow at a living enemy and confirm the larger arrow releases after Slot 1 animation frame 15.
- [ ] When the original target remains alive, confirm the arrow keeps its existing straight trajectory and hits that target once.
- [ ] Confirm it does not hit an intervening enemy or behave like a piercing projectile while the original target is alive.

## Target dies during flight

- [ ] Kill the original target with another source after the arrow launches but before it arrives.
- [ ] Confirm the arrow does not disappear when that target dies.
- [ ] Confirm its direction, rotation and speed remain constant; it does not turn or home.
- [ ] Place two living enemies on the line and confirm only the first enemy along the arrow's forward path is hit.
- [ ] Confirm the second enemy is not hit after the first valid collision removes the arrow.
- [ ] Confirm an enemy outside the path is ignored.
- [ ] Confirm an enemy behind the arrow's current position is not hit.
- [ ] Confirm dead or entering enemies are skipped.
- [ ] Confirm a fast-moving arrow does not tunnel through a small enemy between frames.

## Ally pass-through

- [x] **User-confirmed in RPG Maker MZ 1.8.0 on 2026-12-22:** Break Arrow passes through allied units; an ally in its path does not block or remove the arrow, and does not receive damage.

## No valid enemy in the path

- [ ] Kill the original target while no other living enemy intersects the line.
- [ ] Confirm the arrow continues on the same trajectory.
- [ ] Confirm it is removed after the complete enlarged sprite clears the battlefield edge.
- [ ] Confirm it does not remain stuck off-screen or continue indefinitely.

## Combat and cleanup regression

- [ ] Confirm damage equals the current progression-resolved Break Arrow damage.
- [ ] Confirm the normal skill popup appears on the enemy actually hit by the arrow.
- [ ] Confirm critical chance / critical popup behavior remains active.
- [ ] Confirm captured Skill Chain multiplier / step is applied once at impact.
- [ ] Confirm Mana is spent once and Slot 1 cooldown is committed once.
- [ ] Confirm killing the original target before frame-15 release does not create a stale projectile.
- [ ] Confirm interrupted Slot 1 animations do not release a stale queued arrow.
- [ ] Confirm Concentration (Slot 2), Arrow Rain (Slot 3), and normal Archer arrows are unchanged.
- [ ] Confirm scene termination clears all active Break Arrow projectiles.

Record any issue with the original target's death timing, the next enemy's position, and whether the arrow had already passed that point.
