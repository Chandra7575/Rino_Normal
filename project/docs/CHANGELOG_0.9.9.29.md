# 0.9.9.29 — Actor 2 / Saren animation candidate

**Branch:** `feature/actor2-sword-melee`  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** User-confirmed working in the user's RPG Maker MZ 1.8.0 project.

## Included integration

- Adds Saren / Database Actor 2 as the animated KNIGHT profile.
- Keeps Rino / Database Actor 1 as the animated ARCHER profile.
- Uses separate actor_01 and actor_02 atlas folders and independent display-scale baselines.
- Keeps the eight-plugin core order unchanged. `CC_ActorAnimation.js` is optional plugin 9; `CC_ArrowProjectile.js` is optional plugin 10.
- Keeps the projectile add-on restricted to Rino / ARCHER normal attacks. Saren / KNIGHT continues to use the core's direct melee damage path.

## Saren sword-attack alignment

`CC_ActorAnimation.js` v0.7.0 calculates an attack-specific vertical baseline from the median bottom anchor of Saren's first four grounded attack frames (zero-based frames 0–3). That one baseline is applied to all 30 attack frames.

This makes the sword sequence use its own grounded reference instead of inheriting the idle sheet's crop offset. It also means vertical displacement encoded only by transparent padding is normalized for every attack frame. The frame artwork still changes as the animation plays, but an airborne lift is **not** automatically retained by this baseline. To add deliberate lift or drop, add per-frame values to `frameArtOffsetYByState` in the KNIGHT profile inside `CC_ActorAnimation.js`. This is a code-level setting, not a Plugin Manager parameter; the current KNIGHT profile has no attack-frame offsets configured.

Saren's idle remains unchanged. Run, skill, damage, death and victory continue to use the first visible idle frame as their vertical reference. Rino retains his explicit visual offsets and original per-frame bottom-anchor compensation.

## Plugin versions

- `CC_Prototype.js` v0.9.9.27
- `CC_CharacterInfo.js` v0.4.26
- `CC_SkillChain.js` v0.5.1
- `CC_DamagePopup.js` v0.7.2
- `CC_Critical.js` v0.6.0
- `CC_StatusEffects.js` v0.7.1
- `CC_DatabaseBridge.js` v0.8.12
- `CC_BuffDebuff.js` v0.9.1.3
- `CC_ActorAnimation.js` v0.7.0
- `CC_ArrowProjectile.js` v0.1.3

## Validation still required

Candidate 0.9.9.29 is now the latest user-confirmed RPG Maker MZ 1.8.0 checkpoint; the user reports that it works in their MZ project. Keep the listed scenarios as a regression checklist for future changes. This confirmation does not claim that every possible edge case has been exhaustively tested.
