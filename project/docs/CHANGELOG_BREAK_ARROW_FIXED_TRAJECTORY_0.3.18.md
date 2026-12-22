# Changelog — Break Arrow fixed-trajectory target-death handling

**Plugin:** `CC_ArrowProjectile.js` v0.3.18  
**Date:** 2026-12-22  
**Engine target:** RPG Maker MZ 1.8.0  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Status:** JavaScript syntax, 9 source-structure assertions and 9 exact-source update-method harness assertions PASS; actual MZ playtest pending.

## Reason for the adjustment

The v0.3.17 candidate could redirect a released arrow toward an enemy in another lane after it passed the original target's position. Although the replacement segment was straight, changing direction in mid-flight looked unnatural. The selected behavior is now physically consistent: a released arrow never steers toward a new target.

## Behavior

### Original target dies before frame-15 release

- The frame-15 callback still uses the original target if it remains valid.
- If another ally defeats the selected target during Reid's skill animation, the callback reacquires the nearest valid enemy from Reid's normal in-range target list.
- If no replacement is in range but the original target is confirmed dead and retains finite coordinates, the already-committed shot is still launched toward that last position. From release onward, its path is fixed.

### Original target dies after release

- The arrow preserves its original launch direction, rotation, speed and straight trajectory.
- Each movement step checks the swept segment against valid enemy footprints. If an enemy physically intersects the segment, the first such enemy is hit and the projectile is removed.
- Enemies above, below, or otherwise outside the original line are ignored. The arrow does not turn toward a nearby enemy, including one in another lane.
- If no enemy intersects the path, the arrow keeps flying in the same direction until its full enlarged sprite clears the battlefield edge. The existing maximum-age cleanup remains a secondary safeguard.
- The original target, if still alive, is hit normally once. No piercing is introduced.

## Preserved behavior

- Break Arrow remains Reid / Actor 1 / Skill ID 161 / Slot 1, with its frame-15 release and 1.30x projectile scale.
- Pre-release fallback, one-time Mana spend, one-time Slot 1 cooldown, impact-deferred progression damage, popup, Critical context, and captured Skill Chain multiplier / step remain on their existing pipelines.
- The first physically intersected living enemy on the original ray still takes the hit. Allies do not participate in projectile collision.
- Normal Archer attacks remain homing. Arrow Rain arcs / scatter / ground impacts and Concentration are unchanged.
- Plugin order #1–#18, asset paths, skill IDs, definitions, actor animation frames and all other plugin files are unchanged.

## Validation

- Full plugin JavaScript syntax parse: PASS.
- Focused source-structure checks: 9 assertions PASS. These verify removal of all in-flight fallback / redirect helpers and state, retention of pre-release reacquisition, retention of swept first-intersection collision, same-direction continuation, battlefield-edge cleanup, and the v0.3.18 public diagnostics.
- Exact-source update-method harness: 9 assertions PASS. The harness runs the production frame-15 fallback selector, swept collision helper, battlefield-edge check and extracted projectile update method. It confirms that an off-path enemy does not change trajectory, the arrow stays active until its full sprite clears the edge, and the nearest physical line intersection is hit once regardless of enemy-array order. Damage resolution / removal are isolated test stubs; actual MZ playtesting remains pending.
- Actual RPG Maker MZ 1.8.0 playtest: pending. Use the dedicated checklist before accepting the update.

## Installation

Replace only optional plugin **#10 `CC_ArrowProjectile.js`** with v0.3.18. Keep the existing arrow asset unchanged and preserve plugin order #1–#18.

See [the MZ playtest checklist](PLAYTEST_BREAK_ARROW_FIXED_TRAJECTORY_0.3.18.md).
