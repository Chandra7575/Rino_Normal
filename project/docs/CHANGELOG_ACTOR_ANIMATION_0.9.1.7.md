# Saren normal-attack lunge and frame-12 hit sync — CC_ActorAnimation.js v0.9.1.7

**Branch:** `checkpoint/0.9.9.35`  
**Parent checkpoint:** `166c49c12f50bc6b517d975d37b8bd5fb05dc2ee`  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Status:** User-confirmed in RPG Maker MZ 1.8.0 on 2026-12-18.

## User-reported issue

Saren's sword did not visually reach the enemy during her normal sword-attack animation. The user also requested that her damage popup be synchronized with the 12th attack frame.

## Changes

### `CC_AnimationProfiles.json`

- Saren / WARRIOR now declares `attackAdvanceX = 18` pixels.
- The animation renderer shifts only Saren's attack artwork 18px toward the current target during the normal attack clip.
- The attack visual advance is direction-aware and follows the target's side. It is applied to the animated artwork and matching Ground Pivot Guide, not the logical battlefield root.
- Saren declares `attackHitFrame = 12` (one-based frame number).
- Her normal attack is queued at the normal attack resolver. HP damage is applied when the 12th attack frame becomes active.
- `CC_DamagePopup` creates the ordinary / critical popup from that actual HP change in the same update, so the number appears on the sword-contact beat.
- The queued hit is discarded if the attack is interrupted before frame 12 or the target is no longer active, alive, and non-entering at impact.

### `CC_ActorAnimation.js` — v0.9.1.7

- Adds validated per-profile `attackHitFrame` and `attackAdvanceX` options (defaults preserve existing profiles).
- Applies a target-side screen-space visual advance only during the configured profile's attack clip.
- Resolves the queued basic attack when the configured one-based frame becomes active.
- Cancels an unlanded queued hit when leaving an unfinished attack state.
- Preserves existing attack playback duration, normal attack interval, critical-damage path, DamagePopup HP-delta accounting, and Rino's independent frame-20 arrow release.

## Explicit non-changes

- No modification to `CC_Prototype.js` or its v0.9.9.72 core checkpoint.
- No changes to Saren's logical X/Y, collision footprint, pursuit offsets, enemy positioning, front-side requirements, 42px basic strike range, attack interval, damage formula, or skill behavior.
- No change to Rino / ARCHER or the optional arrow projectile path.
- No atlas image was edited; the existing 30-frame `actor_02_attack.png` is retained.
- Plugin load order is unchanged.

## Validation

- Full JavaScript syntax parse passed.
- Manifest JSON parsing and profile-option bounds validation passed.
- Targeted timing simulation confirmed the hit callback fires exactly as one-based frame 12 becomes active (after frames 1–11 finish), not at attack start or after frame 12 ends.
- Target-side offset sign check passed for Saren attacking an enemy to her left (`-18px`).
- Interruption / invalid-target guards were checked in the deferred-hit path.
- User installed v0.9.1.7 in the actual RPG Maker MZ 1.8.0 project and confirmed on 2026-12-18: “yes that works!” The confirmation covers both the 18px target-side sword-art advance and the normal-hit / damage-popup timing on attack frame 12.

## Restore points

- `project/backups/CC_ActorAnimation_v0.9.1.6.js`: exact v0.9.1.6 `CC_ActorAnimation.js`.
- `project/backups/CC_AnimationProfiles_pre_v0.9.1.7.json`: exact pre-v0.9.1.7 `CC_AnimationProfiles.json`.

## Runtime confirmation scope

- The user verified that Saren's sword now visually reaches the enemy and that the damage popup appears at the configured 12th attack frame in the actual MZ 1.8.0 project.
- This confirms the two requested behaviors. It is not a claim that every actor, animation state, device, skill, enemy type, or long-duration encounter has undergone a complete regression pass.
- The full investigation and repeatable troubleshooting method are recorded in `docs/BUG_NOTE_SAREN_ATTACK_REACH_AND_FRAME12_DAMAGE.md`.
- The direct Playtest record is `docs/PLAYTEST_CONFIRMATION_ACTOR_ANIMATION_0.9.1.7.md`.
