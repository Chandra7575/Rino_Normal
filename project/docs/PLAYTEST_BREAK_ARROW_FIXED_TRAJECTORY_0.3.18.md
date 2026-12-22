# Playtest — Break Arrow fixed-trajectory target-death handling

**Plugin:** `CC_ArrowProjectile.js` v0.3.18  
**Engine:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Source checks:** JavaScript syntax PASS; 9 source-structure assertions PASS; 9 exact-source update-method harness assertions PASS.  
**Actual MZ status:** Pending.

## Installation

Replace only optional plugin #10:

| Position | File | Version |
|---:|---|---:|
| #10 | `CC_ArrowProjectile.js` | 0.3.18 |

Keep `img/projectiles/arrow_steel_blue.png` unchanged. Preserve plugin positions #1–#18 and all other plugins, parameters, Skill definitions, actor profiles, database records and assets.

## Automated source-harness coverage

The exact-source harness extracts the production frame-15 fallback selector, swept collision helper, battlefield-edge check and projectile update method. It passes these focused assertions:

- [x] Frame-15 fallback selects a valid in-range replacement.
- [x] An enemy above / outside the original ray does not attract the arrow.
- [x] Off-path enemies do not change the projectile direction or rotation.
- [x] The arrow stays active while its full sprite has not cleared the battlefield boundary.
- [x] The projectile is cleaned up after the full sprite clears the boundary.
- [x] The first physical intersection wins even when a farther enemy appears earlier in the enemy array.
- [x] A successful line collision resolves one impact and removes the projectile.
- [x] Collision does not alter the original launch vector.
- [x] The off-path enemy receives no hit.

These are source-level harness results, not a substitute for the RPG Maker MZ 1.8.0 checks below. Damage resolution and removal are stubbed in the harness.

## Target dies before frame-15 release

- [ ] Start Break Arrow on a low-HP enemy and have another ally defeat it before Reid completes frame 15.
- [ ] Confirm the projectile still releases at frame 15 rather than dropping the pending shot.
- [ ] With another valid enemy in Reid's normal strike range, confirm the release selects the nearest valid in-range enemy and aims directly at it.
- [ ] With no replacement in Reid's strike range, confirm a confirmed-dead original target with retained coordinates still causes the shot to release toward that last position.
- [ ] Confirm Mana is spent once and Slot 1 cooldown is committed once.

## Target dies after the arrow is released

- [ ] Launch Break Arrow at a low-HP target and have another ally defeat it while the arrow is travelling.
- [ ] Put a living enemy directly on the original trajectory. Confirm the arrow continues on the same line and hits the first valid enemy physically intersected.
- [ ] Put a living enemy clearly above or below the original trajectory, with no enemy on the line. Confirm the arrow does not bend toward or hit the off-path enemy.
- [ ] Use an enemy in a different lane as the only remaining enemy. Confirm the arrow ignores it and continues along the original straight trajectory.
- [ ] With no valid enemy intersecting the original trajectory, confirm the arrow remains visible while travelling and disappears only after its full sprite clears the battlefield edge (or the existing maximum-age cleanup applies).
- [ ] Confirm there is no pause, snap, lane change, homing movement, or second trajectory after the original target dies.
- [ ] Confirm allies are ignored by projectile collision.

## Original-target and combat regression

- [ ] When the original target survives, confirm it is hit once and the arrow does not pierce.
- [ ] Confirm the first valid enemy physically intersected on the original ray receives the impact when the original target dies.
- [ ] Confirm the normal Break Arrow popup, progression-resolved damage, Critical context and captured Skill Chain behavior remain correct.
- [ ] Confirm Mana and cooldown are each committed exactly once, including when the pre-release fallback is used.
- [ ] Confirm normal Archer arrows, Arrow Rain, Concentration, interrupted skill clips, and scene-termination cleanup are unchanged.
- [ ] Confirm no console errors, stuck projectiles, unexpected visual snapping or animation timing changes.

## Completion record

- MZ version:
- Test date:
- Result:
- Failed item(s) / notes:
