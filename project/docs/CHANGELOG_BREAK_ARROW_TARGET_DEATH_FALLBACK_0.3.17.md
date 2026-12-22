# Changelog — Break Arrow target-death fallback retarget

**Plugin:** `CC_ArrowProjectile.js` v0.3.17  
**Date:** 2026-12-22  
**Engine target:** RPG Maker MZ 1.8.0  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Status:** Source syntax and focused runtime harnesses PASS; actual MZ playtest pending.

## Reported issue

Break Arrow could consume Mana / cooldown and then produce no useful hit when another ally defeated its selected low-HP target during Reid's skill animation or while the arrow was travelling. The old frame-15 callback discarded the pending shot if the original target was no longer valid. During flight, the existing continuation only hit enemies intersecting the original straight ray; if that line was empty, the arrow left the battlefield without hitting another enemy.

## Changes

### Original target dies before frame-15 release

- The release callback first checks whether the originally selected enemy is still valid.
- If it has died, the callback reacquires the nearest currently valid enemy returned by Reid's normal in-range targeting query and launches the same Break Arrow at that enemy.
- If no replacement is currently in strike range but the original target is confirmed dead and still has finite world coordinates, the arrow is still released toward the original target's last position. The in-flight fallback can acquire another enemy after reaching that point.
- A target that is merely entering, escaped, inactive while still alive, or otherwise invalid without a confirmed death does not trigger this dead-target endpoint fallback.

### Original target dies after release

- The arrow keeps the existing fixed launch direction / speed and swept first-intersection check while travelling along the original ray.
- Any living, non-entering enemy physically intersecting that straight continuation is hit first, preserving the previous v0.3.16 behavior.
- If no enemy intersects the ray by the time the arrow reaches the original target's launch-time position, it redirects once toward the nearest valid enemy in front of the arrow. If no forward candidate exists, it uses the nearest remaining valid enemy.
- The redirected segment is another fixed straight shot, not continuous homing. A second fallback redirect is blocked; no unrestricted piercing or repeated target chasing is introduced.
- If no living enemies remain, the existing full-sprite battlefield-edge cleanup remains active.

## Preserved behavior

- Break Arrow remains Actor 1 / Skill ID 161 / Slot 1, released after skill animation frame 15.
- Original target survives: same larger 1.30x projectile, straight trajectory, one hit, and no piercing / redirect.
- The first valid enemy physically intersected by the original post-death continuation line still takes the hit before any fallback redirect.
- Damage remains impact-deferred and progression-resolved. Skill popup, critical attacker context, captured Skill Chain multiplier / step, one-time Mana spend, and one-time Slot 1 cooldown remain on the existing pipeline.
- Arrow Rain, normal Archer arrows, Concentration, other Actors, skill IDs, definitions JSON, animation frames, plugin load order #1–#18, and all other plugins are unchanged.

## Validation

- Full plugin JavaScript syntax parse: PASS.
- Exact-source helper harness: 12 assertions PASS, covering release target reacquisition, first physical line intersection, off-path filtering, nearest-forward fallback selection, retarget state / endpoint / rotation, one-redirect limit and empty-target handling.
- Exact-source release-callback / continuation-branch harness: 5 assertions PASS, covering frame-15 reacquisition, fallback release to a dead target's retained position when no legal replacement is currently in range, one-time in-flight redirect at the original endpoint, original-line interception priority, and the redirect limit.
- Actual RPG Maker MZ 1.8.0 playtest: pending. Use the dedicated checklist before accepting the update.

## Installation

Replace only optional plugin **#10 `CC_ArrowProjectile.js`** with v0.3.17. Keep the existing arrow asset unchanged. Preserve plugin order #1–#18 and all other plugin files, parameters, definitions JSON, animation profiles, database records and assets.

See [the MZ playtest checklist](PLAYTEST_BREAK_ARROW_TARGET_DEATH_FALLBACK_0.3.17.md).
