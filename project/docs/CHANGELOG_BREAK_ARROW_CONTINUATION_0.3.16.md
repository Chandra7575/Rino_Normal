# Changelog — Break Arrow Conditional Straight-Line Continuation

**Plugin:** `CC_ArrowProjectile.js` v0.3.16  
**Engine:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Status:** PASS — user confirmed all 29 v0.3.16 playtest checks in RPG Maker MZ 1.8.0 on 2026-12-22.

## Request

When Break Arrow's assigned enemy dies while the projectile is travelling, the arrow should continue along the same straight path and hit the next enemy in that line. It should not turn toward another target.

## Bug found

The shared projectile updater removed any projectile immediately when its assigned target became invalid. Break Arrow did not use the Arrow Rain target-loss persistence option, so a target killed during flight caused its arrow to disappear before the arrow could continue.

## Changes

- Break Arrow (Actor 1 / Skill ID 161 / Slot 1) now opts into a dedicated target-death continuation policy.
- The projectile stores its normalized launch-time direction. Its direction, straight trajectory, speed, size and rotation remain unchanged after the original target dies.
- Continuation begins only when the original target's `alive` flag is explicitly `false`. Targets that are merely entering, escaped, removed while still alive, or otherwise invalid still use the prior removal behavior.
- After the death transition, each movement segment is tested against valid enemies with a swept segment-versus-circle check. The first circle-entry point is selected, so the enemy whose near edge is encountered first is hit even when the projectile moves farther than the enemy's hit radius in one update.
- On collision, the projectile is assigned to that enemy and resolved through the existing deferred projectile impact path. This preserves the normal Break Arrow damage, skill popup, critical attacker context and captured Skill Chain multiplier / step. The projectile is then removed after that one hit.
- If no living, non-entering enemy intersects the continuation path, the arrow keeps moving until its full enlarged sprite clears the actual battlefield rectangle. The existing five-second projectile age limit remains a fallback cleanup.
- The scan runs only while a Break Arrow is continuing after target death. It enumerates `scene._enemies` only; allied units in `scene._players` are not collision candidates and therefore cannot block or remove the arrow. Existing live-target Break Arrow behavior, ordinary homing Archer arrows and Arrow Rain are unchanged.

## Preserved behavior

- Slot 1 release remains after Skill animation frame 15.
- Break Arrow remains a single-target skill with its existing configured / progression-resolved damage.
- The projectile remains 1.30x scale and uses the same straight-line launch direction.
- Mana cost and Slot 1 cooldown are committed once on activation.
- No piercing occurs while the original target remains alive. No homing, retarget steering, area damage or additional damage events are added.
- Skill IDs, JSON definitions, Actor animation frames, plugin positions #1–#18 and plugins #1–#9 / #11–#18 remain unchanged.

## Optimization and source checks

- The continuation path uses one linear scan over the current enemy list per update only after the original target dies. Normal projectile updates do not pay this cost.
- Collision first uses squared perpendicular-distance comparisons; it calculates a circle-entry square root only for candidates whose hit radius intersects the line. It retains the earliest entry point along the segment, not the closest enemy centre.
- JavaScript parse: **PASS**.
- Focused collision / geometry tests: **10/10 PASS** — fast swept collision, first physical contact ordering with different enemy sizes, off-path filtering, dead-target filtering, entering-target filtering, diagonal path, behind-projectile filtering, immediate contact at segment start, empty path, and full-sprite battlefield-edge cleanup.
- Actual RPG Maker MZ 1.8.0 runtime playtest: **PASS — all 29 checklist items user-confirmed 2026-12-22**, including original-target hit behavior, conditional continuation, first physical enemy contact, ally pass-through, no-target cleanup, and combat / skill regressions.

## Installation

Replace only `project/js/plugins/CC_ArrowProjectile.js` with v0.3.16. Keep the existing `img/projectiles/arrow_steel_blue.png` asset unchanged.

Do not change plugin order, Skill JSON, or any other plugin.

## Source

Pinned raw source:  
https://raw.githubusercontent.com/Chandra7575/Rino_Normal/a735e000953a191c9b58a355eb1ae419f9e76e0b/project/js/plugins/CC_ArrowProjectile.js
