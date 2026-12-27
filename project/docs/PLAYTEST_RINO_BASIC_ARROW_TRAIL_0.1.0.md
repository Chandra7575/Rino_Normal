# Playtest — Rino basic-arrow red trail 0.1.0

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Status:** V8 syntax and source-scope checks passed. In-engine visual / Options persistence confirmation pending.

## Install

- [ ] Replace only `js/plugins/CC_ArrowProjectile.js` with v0.3.25.
- [ ] Keep `CC_BattleVFX.js` v0.8.18 enabled as optional plugin #20 and retain the existing `CC_BattleVFXPresets.json` containing `rino_basic_arrow_release`.
- [ ] Keep `CC_ArrowProjectile.js` at plugin #10; no plugin-order change is required.

## Basic Attack VFX option

- [ ] Confirm `Options > Basic Attack VFX` is present and defaults to ON.
- [ ] Turn it OFF, leave and reopen Options; confirm OFF persists.
- [ ] With OFF, Rino's normal arrows still launch and deal damage; the bow flash is hidden but the red projectile trail remains visible.
- [ ] Turn it ON again and confirm it persists after reopening Options.

## Rino normal attack

- [ ] With the option ON, one pale-cyan / white release flash appears at the bow on successful frame-20 arrow release.
- [ ] The arrow carries a small, thin red trail behind it while in flight, regardless of the Basic Attack VFX option or whether CC_BattleVFX is enabled.
- [ ] The red trail fades quickly and does not linger after impact or arrow cleanup.
- [ ] Test targets to the left and right; the trail follows the arrow's actual path.
- [ ] Repeated attacks create only one trail per successfully launched arrow.

## Regression

- [ ] Normal arrow timing, speed, homing / target tracking, impact, damage and popup are unchanged.
- [ ] Break Arrow still has its existing thicker red trail and frame-15 release.
- [ ] Arrow Rain keeps its pale-cyan trail, frame-11 / 12 / 13 waves and natural arc.
- [ ] Skill VFX still play when Basic Attack VFX is OFF.
- [ ] The Rino normal-arrow red trail is still present when Basic Attack VFX is OFF and when CC_BattleVFX is disabled.
- [ ] Saren, Shizuru and other Archer profiles do not receive Rino's normal-arrow red trail.
- [ ] Busy Auto Battle shows no stuck trail graphics, accumulation or console errors.

## Result

- [ ] Basic Attack VFX OFF verified.
- [ ] Basic Attack VFX ON / red trail verified.
- [ ] Existing Break Arrow / Arrow Rain visuals and skill behavior passed regression.
- [ ] Android performance checked with several allies attacking simultaneously.
