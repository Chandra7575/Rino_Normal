# Saren attack animation trigger and Knight sprite diagnostics — v0.9.9.69

**Branch:** `checkpoint/0.9.9.35`  
**Parent checkpoint:** `29aab772e61bd52f1f5ee97032596ffd56e470f3` (v0.9.9.68)  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Status:** Source candidate; RPG Maker MZ Playtest required.

## User reports

1. Saren's basic attack animation was not playing.
2. Rook (KNIGHT) had no visible sprite.
3. Audit for another related defect while addressing both reports.

## Findings

- The animation plugin inferred a successful attack from an `attackTimer` transition after `updatePlayerAttacks`. That transition can be altered by attack-speed buffs / debuffs or timer normalization, so it is not a reliable event signal.
- The core already exposes `performPlayerBasicAttack` as the resolver for a basic attack. Its current implementation returns `true` only when the target accepted the damage. The animation plugin can therefore start the `attack` clip from that confirmed event.
- The v0.9.9.67 role change intentionally removed `KNIGHT -> saren`. Only WARRIOR / Gale owns the Saren `actor_02` animation. A KNIGHT must use its normal RPG Maker database Character Image instead; re-enabling the Knight animation would undo the earlier role-separation requirement.
- The local `Actors.json` and `plugins.js` are not tracked in this repository, so the actual local `KnightActorId` and Actor Character Image cannot be inspected here. The bridge previously failed silently when the Knight Actor ID was zero / invalid, the Character Image field was empty, or its PNG could not load.

## Changes

### `CC_ActorAnimation.js` — v0.9.1.5

- Added a direct wrapper around `performPlayerBasicAttack`.
- Start the actor's `attack` animation only after the core resolver returns `true`.
- Retain the previous attack-timer transition hook as a compatibility fallback for integrations that bypass the core resolver.
- Keep WARRIOR-only ownership of the Saren profile. KNIGHT remains on the normal database sprite path.

### `CC_DatabaseBridge.js` — v0.8.15

- Warn when `KnightActorId` does not resolve to a valid database Actor.
- Warn when the selected Knight Actor has an empty Character Image field.
- Warn when actor graphics are disabled or the configured character PNG cannot be loaded.
- No Actor ID is guessed or hardcoded; local database identity remains a project setting.

## Related audit

- Reviewed `CC_ArrowProjectile`, `CC_BuffDebuff`, `CC_StatusEffects`, `CC_SkillChain`, `CC_DamagePopup`, `CC_Critical`, and `CC_CharacterInfo` for competing basic-attack hooks or a conflicting animation state writer.
- `CC_ArrowProjectile` forwards non-Archer attacks to the original basic-attack resolver, so the new wrapper preserves Archer projectile flow and lets non-Archer attacks pass through normally.
- The attack timer is also changed by the buff / debuff speed recalculation path. The direct resolver hook removes that timer dependency for successful animation playback.
- No other confirmed regression was found in this source-only audit.

## Validation performed

- JavaScript source syntax compilation passed for both changed plugins.
- Static contract checks confirm the new wrapper calls the previous resolver once, triggers only on `result === true`, and returns the original result unchanged.
- The old timer fallback remains in place.
- Knight profile exclusion remains unchanged; the bridge now logs an unassigned Actor ID, empty Character Image, disabled actor graphics, or a failed character PNG load.
- Backup source blob SHAs are recorded in the backup README.
- These checks do not replace a live RPG Maker MZ Playtest.

## RPG Maker MZ Playtest

1. Update `CC_ActorAnimation.js` and `CC_DatabaseBridge.js`; keep the existing plugin order.
2. Test Gale / WARRIOR basic attacks with normal speed and with attack-speed buffs / debuffs. The `actor_02_attack` clip should play whenever a basic attack resolves.
3. Confirm Saren / KNIGHT does not load the Saren animated profile and instead shows the configured database Character Image.
4. Check the console for a `[CC_DatabaseBridge]` Rook / KNIGHT warning. If `KnightActorId` is zero / invalid, assign Rook's actual Actor database ID in Plugin Manager. If the Character Image field is empty, assign a valid MZ character sheet from `img/characters/`.
5. If the console reports a missing PNG, correct the Character Image filename / file location. Do not change the Knight animation ownership to solve a database asset-mapping issue.
6. Confirm Rino / ARCHER projectile attacks still release on their animation frame callback.
7. Confirm skills, damage flinch, death and victory animations still play for Gale and Rino.

## Restore points

- `project/backups/CC_ActorAnimation_v0.9.1.4.js`: exact animation plugin before v0.9.1.5.
- `project/backups/CC_DatabaseBridge_v0.8.14.js`: exact bridge before v0.8.15.
