# Changelog — Arrow Rain ten-arrow barrage

**Date:** 2026-12-21  
**Skill:** Reid / Actor 1 — Arrow Rain, Skill ID 163, Slot 3  
**Plugins:** CC_ActorAnimation.js v0.9.1.11, CC_ArrowProjectile.js v0.3.0, CC_ActorSkillExecution.js v0.4.5, CC_Prototype.js v0.9.9.92  
**Engine target:** RPG Maker MZ 1.8.0

## Design

Arrow Rain remains Reid's Slot 3 Ultimate and uses the existing `actor_01_skill2` animation. It fires one massive, ten-arrow physical barrage:

| Completed animation frame | Projectiles released | Total released |
|---:|---:|---:|
| 11 | 3 | 3 |
| 12 | 3 | 6 |
| 13 | 4 | 10 |

Every arrow travels on its own upward-then-downward arc from Reid's bow toward an eligible enemy. Arrows are distributed round-robin across the valid enemies currently within Reid's forward strike range at each release wave. When fewer targets are available, several arrows can be assigned to the same enemy.

The currently configured power remains **34 Physical damage per arrow** before existing Skill Level, ATK passive, Skill Chain and critical calculations. Every successful projectile impact resolves one damage call and one `ARROW RAIN` damage popup. If an assigned enemy is defeated, inactive, entering or otherwise invalid before impact, its projectile is removed without damage and is not retargeted. Arrows already in flight continue after the Actor's skill animation is interrupted; unreleased waves are cancelled.

Mana cost remains **2**, cooldown remains **14 seconds**, and those resources are committed once when the skill activates—not once per arrow. Skill ID 163 and the legacy progression key `archerPiercingShot` are unchanged. The native MZ Skills.json description for Skill 163 now describes the ten-arrow barrage.

## Implementation

- `CC_ActorAnimation.js` v0.9.1.11 reports Slot 3 skill frames 11, 12 and 13 after each frame has remained visible for its full duration. The existing Slot 1 / Break Arrow frame-15 event and normal attack frame-20 event remain unchanged.
- `CC_ArrowProjectile.js` v0.3.0 queues the barrage at activation, releases 3 / 3 / 4 arcing projectiles from those frame callbacks, updates each trajectory independently, and resolves separate impact damage / popup events. It captures the originating Actor, critical context, Skill Chain multiplier and chain step for delayed damage. It also checks the `CC_ActorAnimation.skillReleaseFrames` contract before accepting Break Arrow / Arrow Rain queues, so an outdated animation add-on uses the legacy immediate-damage fallback rather than leaving an action waiting for callbacks it cannot emit.
- `CC_ActorSkillExecution.js` v0.4.5 defers only the exact Actor 1 / Skill ID 163 / Slot 3 / `archerPiercingShot` damage definition. The normal targeting definition still supplies all valid enemies in front strike range. Mana and cooldown commit once on activation. If the animation/projectile integration is unavailable, the existing immediate AoE compatibility path remains available.
- `CC_Prototype.js` v0.9.9.92 corrects the Auto Skill boss exception: an in-range boss can trigger Arrow Rain even when fewer than three enemies are present. Normal-wave thresholds remain three targets for Aggressive and four for Balanced.
- Plugin order #1–#18 is unchanged. No slot mapping or skill ID changes were made.

## Source validation

- JavaScript syntax parse: **PASS** for CC_ActorAnimation.js, CC_ArrowProjectile.js, CC_ActorSkillExecution.js and CC_Prototype.js.
- JSON parse: **PASS** for CC_BattleSkillDefinitions.json and Skills.json.
- Focused animation callback harness: **PASS** — Arrow Rain frames 11 / 12 / 13, Break Arrow frame 15 and normal attack frame 20.
- Focused projectile harness: **PASS** — 3 / 3 / 4 release count, ten arcing projectiles, ten independent impacts / popups, target distribution, invalid-target discard, interrupted-wave cleanup, Break Arrow straight path and normal homing arrow regression.
- Focused Actor Skill Execution harness: **PASS** — Arrow Rain queues once, spends Mana once, commits Slot 3 cooldown once, and applies no immediate damage.
- Actual RPG Maker MZ 1.8.0 playtest: **PENDING**.

Use `PLAYTEST_ARROW_RAIN_BARRAGE_0.3.0.md` for in-engine validation.
