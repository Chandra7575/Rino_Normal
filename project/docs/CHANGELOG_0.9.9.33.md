# 0.9.9.33 — Lock ally movement through the full damage reaction

**Branch:** `feature/animation-standard-v1`  
**Core plugin:** `CC_Prototype.js` v0.9.9.33  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** Source syntax and targeted logic checks passed; in-editor runtime validation is pending.

## Root cause found in the previous candidate

The 0.9.9.32 candidate applied a universal **0.42-second** hit-stun when HP was reduced. That did stop movement briefly, but it did not cover the complete animated damage reaction.

The optional `CC_ActorAnimation.js` profiles play a non-looping 30-frame damage clip at 20 FPS (about **1.5 seconds**). The core action-lock guard only recognized attack and skill clips, not the damage clip. Once the 0.42-second timer expired, Auto Battle / manual pursuit could move the actor anchor while the damage artwork was still playing. This could make the hit reaction look like the boss was pushing the ally while the ally slowly ran or slid away.

The core has no separate boss-contact routine that directly displaces an ally's X/Y position. The confirmed movement path was the AI / pursuit system continuing during the unfinished damage animation.

## Correction

- Added `isPlayerDamageAnimationPlaying(unit)`, which is true while a non-looping damage animation has not finished.
- Included the complete damage animation in `isPlayerActionLocked()`.
- The existing lock consumers now hold the ally still for the complete damage clip: Auto Battle movement, manual melee pursuit, return-to-formation, collision correction, manual dragging, and the formation planner's fixed-position reservation.
- Basic attacks also pause for the complete damage clip; attack cadence resumes after the reaction ends.
- The 0.42-second hit-stun remains as a fallback when no actor animation is installed or enabled.
- The damage clip is not restarted or shortened by this change. The animation add-on and all animation assets remain untouched.

## Preserved behavior

- Boss pursuit fallback from 0.9.9.32 is retained.
- One enemy per cell remains unchanged; multiple-enemies-per-cell behavior is not reintroduced.
- Enemy movement, boss footprints, enemy collision, AoE patterns, target selection, damage formulas, skill costs / cooldowns, and projectile impact timing are unchanged.
- Plugin load order and RPG Maker MZ 1.8.0 compatibility target are unchanged.
- `CC_ActorAnimation.js`, `CC_AnimationProfiles.json`, actor atlases, and `CC_ArrowProjectile.js` are unchanged.

## Later playtest confirmation

The user subsequently tested the movement lock in RPG Maker MZ 1.8.0 and confirmed that the attacked ally no longer moves during the damage reaction. This confirms the damage-reaction movement-lock behavior in the current development line. It does **not** confirm that the separate boss melee ally-collision issue is fully resolved; that remains under investigation in candidate 0.9.9.34.

## Validation

1. Whole `CC_Prototype.js` source passed JavaScript syntax parsing.
2. Source-path checks confirm that the damage-animation guard is shared by all movement / collision paths that already use `isPlayerActionLocked()`.
3. Basic-attack guard now explicitly waits for the same full damage animation.
4. These checks do not replace an in-editor RPG Maker MZ 1.8.0 playtest. Verify that a boss hit leaves Rook / Finn completely stationary throughout the visible damage animation, then resumes their previous movement order without sliding or ally overlap.

**Version status:** 0.9.9.30 remains the latest broadly confirmed overall checkpoint. In a later MZ 1.8.0 playtest, the user specifically confirmed that the 0.9.9.33 full damage-reaction movement-lock behavior works. This feature-level confirmation does not mean the whole 0.9.9.33 candidate or the separate 0.9.9.34 boss-collision behavior is fully validated.
