# Gale as the sole Saren-animated actor — v0.9.9.67

**Branch:** `checkpoint/0.9.9.35`  
**Parent checkpoint:** `42c37a6bd59ebf5f11d3e81d30f1da5bbe851b98` (v0.9.9.66)  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Status:** Source candidate; MZ Playtest required.

## User request

Simplify the animation setup so Gale is the only character using Saren's `actor_02` animation. Saren's KNIGHT slot must not display a second copy of the Saren animation.

## Changes

- Removed the `KNIGHT -> saren` entry from `CC_AnimationProfiles.json`. The only Saren profile mapping is now `WARRIOR -> saren`.
- Updated `CC_ActorAnimation.js` to resolve animation by the unit's configured battle role first, then verify its database Actor ID. A KNIGHT cannot inherit the WARRIOR animation even if both roles accidentally use the same Actor ID.
- Documented Gale / WARRIOR as the sole Saren-animation owner. Rino / ARCHER remains unchanged.
- Left `CC_Prototype.js` v0.9.9.66 untouched. Saren / KNIGHT keeps the improved obstacle-aware melee pathfinding, moving basic attacks, and AoE evasion, plus the existing Knight Guard skill. Only her animated Saren artwork is removed.

## Configuration

- Set `WarriorActorId` in `CC_DatabaseBridge` to Gale's actual RPG Maker database Actor ID.
- `KnightActorId` can remain set to Saren's Actor ID for her database name / face / character graphic. That Actor ID no longer grants the Saren animated profile.
- Keep `CC_DatabaseBridge` before `CC_ActorAnimation` in the established plugin order.

## Validation performed

- JSON parse and JavaScript V8 syntax checks passed.
- Static checks confirm the manifest has exactly one Saren mapping and it is WARRIOR.
- Ownership simulations passed for Gale / WARRIOR, Saren / KNIGHT with a distinct Actor ID, a Knight accidentally sharing Gale's Actor ID, mismatched Warrior Actor ID, and Rino / ARCHER regression.
- These are source-level checks, not a live RPG Maker MZ integration test.

## RPG Maker MZ playtest

1. Install the updated `CC_ActorAnimation.js` and `data/CC_AnimationProfiles.json`; no core battle plugin update is needed for this change.
2. Keep `WarriorActorId` set to Gale's actual Actor ID. `KnightActorId` may remain assigned to Saren.
3. Start a battle and confirm Gale displays the `actor_02` Saren animations for idle, running, attack, skills, damage, death, and victory.
4. Confirm Saren / KNIGHT does not load or display a second `actor_02` animated sprite; she should use her configured database character graphic instead.
5. Confirm Saren still has the v0.9.9.66 Knight pathfinding, moving attacks, AoE route replanning, and Knight Guard behavior.
6. Confirm Rino's `actor_01` animations and Gale's Warrior AI remain unchanged.

## Restore points

- `project/backups/CC_ActorAnimation_v0.9.1.3.js`: exact pre-change animation plugin.
- `project/backups/CC_AnimationProfiles_v0.9.9.66.json`: exact pre-change animation profile manifest.
