# Saren normal-attack reach and frame-12 damage — investigation record

**Status:** Resolved and user-confirmed  
**Date:** 2026-12-18  
**Engine:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720 (16:9)  
**Branch:** `checkpoint/0.9.9.35`  
**Implementation:** `CC_ActorAnimation.js` v0.9.1.7  
**Implementation commit:** `6570fad6c6811b51556ea5b95a20bc876184a558`  
**Documentation confirmation commit:** pending in this commit

## 1. User report and requested result

The user reported that Saren's sword did not visually reach the enemy during her normal sword-attack animation. The user also requested that Saren's damage popup occur on the 12th attacking frame.

The two requirements were treated as linked presentation timing, but as separate responsibilities:

1. Move only the rendered sword/character artwork closer to the target during the attack.
2. Apply the real hit on the configured animation frame so the existing damage-popup system naturally displays the number on that same strike beat.

The work was intentionally limited to Saren / WARRIOR's normal basic attack. It was not a request to change Power Slash or other active skills.

## 2. Starting checkpoint and source audit

Before editing, the live branch was checked. The starting branch HEAD was:

`ebd8e92ed9ed29fcc387ba5196e6540c5c8306fe`

The immediately preceding implementation commit was:

`6570fad6c6811b51556ea5b95a20bc876184a558`

The code baseline was:

- `CC_Prototype.js` v0.9.9.72 — already user-confirmed and left untouched.
- `CC_ActorAnimation.js` v0.9.1.6 — animation add-on being extended.
- `CC_AnimationProfiles.json` schema v2 — role-to-profile and per-actor visual configuration.
- `CC_DamagePopup.js` v0.7.2 — owns damage-number creation from actual HP lost.
- `CC_Critical.js` v0.6.0 — critical roll / multiplier runs through the enemy damage pipeline.
- `CC_ArrowProjectile.js` v0.1.3 — optional Rino / ARCHER projectile timing.

The existing plug-in load order was inspected and preserved. There was no need to update the core plug-in, damage-popup plug-in, critical plug-in, or arrow-projectile plug-in.

## 3. Inspect the actual source atlas before changing coordinates

The live asset was inspected:

`project/img/actor-animations/actor_02/actor_02_attack.png`

Atlas layout:

- 3240×3200 source image.
- 6 columns × 5 rows.
- 540×640 pixels per cell.
- 30 attack frames.
- Saren's profile plays the attack clip at 30 FPS, one-shot.
- Frame numbers in the profile / documentation are one-based for human use; the runtime frame array is zero-based.

This matters because changing a root coordinate or a ground pivot just to make the sword appear longer can break idle placement, movement alignment, selection, collision, or every other animation state. The atlas and the existing trimming / pivot logic were therefore inspected before choosing a narrowly scoped artwork adjustment.

## 4. Trace the existing gameplay-to-animation call path

The relevant call path was identified in source:

1. `Scene_CCPrototype.updatePlayerAttacks()` selects a valid focused target and calls `performPlayerBasicAttack(player, target, amount)`.
2. The core basic-attack method normally calls `damageEnemy(enemy, amount)`.
3. `CC_DamagePopup.js` wraps `damageEnemy()`, records HP before and after, and creates the popup using the actual HP lost.
4. `CC_Critical.js` wraps `damageEnemy()` in the existing load order and may apply its critical multiplier / type context.
5. `CC_ActorAnimation.js` already wraps the successful basic-attack hook to start the non-looping attack clip.
6. `stepAnimation()` advances the clip and applies the next atlas frame.
7. `CC_ArrowProjectile.js` has its own separate frame-20 callback for Rino.

This showed that popup placement / display did not need a new popup API. The popup already follows the real damage event. The missing capability was to defer Saren's actual damage event until the correct animation frame.

## 5. Why the adjustment belongs in the animation layer

The following values and rules were deliberately not changed:

- Saren's logical battlefield `unit.x` / `unit.y`.
- Her collision footprint and ally-collision resolution.
- Her pursuit target and approach point.
- The enemy's position or footprint.
- The front-side attack rule.
- The 42px normal strike range.
- Her attack interval / cadence.
- Her damage formula.
- Her fixed source-cell ground pivot: normalized (0.5, 0.59375), or (270, 380) in a 540×640 cell.
- Her established art offsets: X = -20px and bottom = 30px.

Changing any of these could make the attack appear to connect by altering actual combat geometry, but that would mix presentation with gameplay and risk reviving earlier movement / collision issues.

Instead, the fix uses a profile-scoped visual-only offset, applied only while `animation.state === "attack"`.

## 6. Implementation: target-side artwork advance

The Saren entry in `CC_AnimationProfiles.json` declares:

```json
"attackHitFrame": 12,
"attackAdvanceX": 18
```

The animation plug-in validates these optional settings when it creates an actor profile:

- `attackHitFrame` must be an integer between 0 and the atlas frame count. A value of 0 leaves the profile on the previous immediate-hit behavior.
- `attackAdvanceX` must be finite and between 0px and 80px.
- Profiles that omit the settings retain the previous behavior.

During the attack state, the renderer calculates the direction from the actor to the current target and applies the 18px advance with the correct sign. It is added to the artwork's displayed X coordinate, not to the logical unit/card coordinate. The Ground Pivot Guide receives the same visual offset so the guide continues to describe the artwork's displayed pivot.

When the animation returns to idle, walk, skill, damage, death, or result, the attack-only offset becomes zero. Position synchronization tracks this value so it redraws when the offset changes even if the logical actor position does not.

Result: the sword art moves toward the enemy during the normal attack without moving Saren's battlefield root or changing combat reach.

## 7. Implementation: resolve damage and popup on frame 12

The profile setting `attackHitFrame = 12` is one-based.

The implementation works as follows:

1. The successful normal-attack hook identifies a profile with a configured hit frame.
2. Instead of immediately applying HP damage, it stores the target and damage amount in `animation.pendingBasicAttack`.
3. It records the target-facing direction and starts / restarts the normal attack clip.
4. The animation's normal frame-step loop continues to control playback. No timer, wall-clock timeout, or separate damage-popup animation is introduced.
5. When the frame-step increments the zero-based animation index to 11, the configured one-based frame 12 is about to be applied to the sprite.
6. At that same update, the code validates the stored target and calls the original core `performPlayerBasicAttack()` method with the stored target and amount.
7. The original core damage pipeline runs. `CC_Critical.js` still gets its normal chance to classify / scale the hit; `CC_DamagePopup.js` still computes the actual HP delta and creates the existing normal or critical popup.
8. The animation then applies the frame-12 atlas crop. The HP change and popup therefore occur on the same update in which the 12th frame becomes visible.

The deferred hit is cleared when an attack is interrupted before its hit frame. At impact, the stored target must still be active, alive, and not entering. An invalid target is discarded instead of receiving delayed damage.

The core still owns the attack timer / cadence. The animation plug-in only queues and releases the already-approved basic hit; it does not invent a second attack or change damage amount.

## 8. Why Rino's attack timing remains safe

Rino / ARCHER is not configured with `attackHitFrame` or `attackAdvanceX`. Her profile therefore retains the old immediate resolver behavior in `CC_ActorAnimation.js`.

The optional `CC_ArrowProjectile.js` continues to queue Rino's arrow and release it after attack frame 20 has remained visible for its full duration. The Saren-specific deferred-hit branch does not apply to ARCHER, and the frame-20 arrow callback was not modified.

This is why the implementation was kept in the profile-driven animation add-on instead of changing the shared core attack resolver or the projectile plug-in.

## 9. Validation performed before user Playtest

The source candidate was checked for:

- Full JavaScript parse of `CC_ActorAnimation.js`.
- Valid JSON parse of `CC_AnimationProfiles.json`.
- Profile setting values: Saren hit frame = 12; visual advance = 18px.
- Runtime version metadata consistency: plug-in header and public API both report v0.9.1.7.
- Frame-index logic: one-based frame 12 maps to zero-based array index 11; the trigger occurs on the update that selects that frame.
- Target-side offset sign for an enemy positioned to Saren's left: `-18px`.
- Attack-only state scope and zero offset in other animation states.
- Clearing the pending hit on interruption and validating target life / active / entering state before impact.
- Exact restore copies:
  - `project/backups/CC_ActorAnimation_v0.9.1.6.js`
  - `project/backups/CC_AnimationProfiles_pre_v0.9.1.7.json`
- No modification to `CC_Prototype.js`, existing atlas PNGs, or plug-in load order.

These checks are source-level validation; they do not replace an actual MZ Playtest.

## 10. Actual RPG Maker MZ Playtest confirmation

The user installed the v0.9.1.7 files and then reported on 2026-12-18:

> yes that works!

The confirmation applies to the two requested results:

- Saren's sword now visually reaches the enemy.
- Saren's damage popup / actual hit now occurs on attack frame 12.

The repository therefore records v0.9.1.7 as user-confirmed for these behaviors. This is not a claim that all animation states, all actors, every enemy type, all Android devices, or every long-duration battle condition have undergone full regression testing.

## 11. Repeatable workflow for the next animation / hit-timing issue

Use this sequence rather than immediately editing actor coordinates or combat range:

### A. Freeze the starting point

1. Fetch the live branch head and compare it with the last known checkpoint.
2. Read the exact current plug-in header and public version. Never infer the version from old documentation.
3. Fetch the active profile manifest and the relevant actor's asset README.
4. Identify the exact actor role and Actor ID mapping. Do not allow another role to inherit Saren's profile accidentally.
5. Preserve exact source backups before changing code or profile data.

### B. Inspect the visual asset and frame mapping

1. Open the exact atlas currently tracked on the branch.
2. Confirm image dimensions, columns, rows, cell size, and actual frame count.
3. Read the manifest's `frames`, `fps`, and `loop` settings.
4. Translate the user's requested one-based frame into its zero-based array index. For example, frame 12 becomes index 11.
5. Inspect whether the sword / weapon pose reaches the intended contact point at that frame. Do not assume an older atlas or an older frame map is still in use.

### C. Trace the real event path before changing visuals

1. Find the core event that actually resolves the action (for normal melee, `performPlayerBasicAttack`).
2. Find where the animation starts (the successful-action wrapper).
3. Find the animation frame-step routine that actually applies the next frame.
4. Find who applies HP damage, who modifies critical damage, and who creates the popup.
5. Check optional plug-ins loaded after the animation add-on, especially projectile callbacks.
6. Choose the narrowest hook that observes the actual action and the actual frame transition. Avoid parallel timers that can drift from frame playback.

### D. Keep visual transforms separate from combat geometry

1. Prefer profile-scoped artwork offsets for a weapon that needs to reach farther visually.
2. Apply them only in the relevant animation state.
3. Keep the logical root, collision box, target position, pursuit offsets, and range calculations untouched unless the bug is explicitly a gameplay-position bug.
4. Respect source-facing / horizontal-flip direction. Test the sign for targets on each side.
5. Update the pivot guide to match the displayed artwork so calibration remains trustworthy.
6. Ensure the offset returns to zero after the action.

### E. Synchronize damage to the frame using the existing damage pipeline

1. Queue the original target and amount at the action resolver.
2. Do not call the damage function immediately if the action is meant to land later.
3. Release the queued hit in the animation frame-step when the chosen frame becomes active.
4. Call the existing core action / damage path so criticals, actual HP-delta accounting, popup style, enemy defeat, and mana rewards still work.
5. Clear a pending hit if the animation is interrupted.
6. Revalidate target state at impact to avoid damaging a dead, removed, entering, or otherwise invalid target.
7. Confirm how the change interacts with any projectile or delayed-hit add-on. Preserve other actors' timing.

### F. Validate in layers

1. Syntax-parse every edited JavaScript file.
2. Parse and validate the JSON manifest.
3. Run targeted tests of frame indexing, hit-frame transition, left/right direction, interruption, invalid targets, and default behavior for profiles without the new settings.
4. Verify version metadata, exact backup blobs, file list, commit parent, and branch head.
5. Install the actual files and Playtest in the target MZ version.
6. Ask the user to confirm the visible behavior. Only then change documentation from candidate / pending to user-confirmed.
7. Keep the final documentation explicit about what was confirmed and what was not regression-tested.

### G. Keep commits auditable

- Keep a source-code commit separate from the later Playtest-confirmation documentation commit when runtime confirmation arrives after installation.
- For a docs-only confirmation, do not increment the plug-in version or touch JavaScript.
- Update the implementation changelog, version ledger, actor-specific README, and a dedicated investigation / Playtest record.
- Keep the exact prior source and profile backups, and verify the branch head after every commit.

## 12. Key lessons

- A sword that looks short is not automatically a strike-range bug. Diagnose whether the root / collision is wrong or only the artwork is too far away.
- A damage popup is normally a consequence of real HP damage. To move the popup to a different animation frame, move the real hit event to that frame and retain the existing damage / popup pipeline.
- Frame-index conventions must be explicit. One-based artist-facing frame numbers and zero-based JavaScript arrays are a common source of off-by-one errors.
- A frame callback is more reliable than a separate timer because it advances with the same animation state and playback cadence the player sees.
- Keep per-actor configuration in the profile manifest and keep the renderer generic. This avoids hardcoding Saren's behavior into shared combat logic.
- Preserve successful behavior in other profiles and optional add-ons. In this case, Rino's frame-20 projectile was a required non-regression.
- Runtime confirmation and source-level validation are different kinds of evidence. Record both accurately.

## 13. Related files and checkpoints

- Animation source: `project/js/plugins/CC_ActorAnimation.js` v0.9.1.7.
- Profile: `project/data/CC_AnimationProfiles.json`.
- Asset: `project/img/actor-animations/actor_02/actor_02_attack.png`.
- Actor asset notes: `project/img/actor-animations/actor_02/README.md`.
- Implementation changelog: `project/docs/CHANGELOG_ACTOR_ANIMATION_0.9.1.7.md`.
- User Playtest record: `project/docs/PLAYTEST_CONFIRMATION_ACTOR_ANIMATION_0.9.1.7.md`.
- Exact source backups: `project/backups/CC_ActorAnimation_v0.9.1.6.js` and `project/backups/CC_AnimationProfiles_pre_v0.9.1.7.json`.
- Previous confirmed core: `CC_Prototype.js` v0.9.9.72.
