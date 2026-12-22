# Changelog — projectile boss HP HUD refresh

**Plugin:** `CC_ArrowProjectile.js` v0.3.19  
**Date:** 2026-12-22  
**Engine target:** RPG Maker MZ 1.8.0  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Status:** User-confirmed RPG Maker MZ 1.8.0 playtest PASS on 2026-12-22; all checklist items passed. JavaScript syntax, 4 source-structure assertions and 8 exact-source impact-resolution harness assertions also PASS.

## Reported issue

After Arrow Rain's delayed impacts, a boss could be defeated while its boss HP bar continued to show a non-zero value during the victory presentation delay.

## Cause

- Arrow Rain resolves damage later, when each individual arrow impacts.
- A successful projectile impact called `checkBattleResult()` after damage but did not immediately refresh the boss HP HUD.
- When the final enemy dies, the core sets `_pendingBattleResult`. During that presentation delay, `Scene_CCPrototype.update()` intentionally returns early before its normal `refreshBossHud()` call.
- The bar could therefore retain the last value rendered before the lethal impact even though the boss object's HP had reached zero and `alive` was false.

## Fix

- After one or more projectile impact targets are successfully damaged, `resolveProjectileImpact()` now calls `scene.refreshBossHud()` when available.
- The HUD refresh runs immediately before `scene.checkBattleResult()`.
- A surviving boss shows its latest HP after each successful projectile impact. A defeated boss is removed from the boss HUD before victory presentation starts.
- Missed arrows do not refresh the HUD or trigger another battle-result check.

## Preserved behavior

- Arrow Rain remains ten projectiles released in waves at frames 11 / 12 / 13, with its existing scatter, arc, impact radius, damage, and ground-miss visuals.
- Arrow Rain still deals the existing 34 base damage per arrow impact. No boss HP or damage values were changed.
- Critical attacker context, captured Skill Chain multiplier / step, impact popups, and one-time Mana / cooldown remain unchanged.
- Break Arrow v0.3.18's fixed original trajectory, first physical line intersection, edge cleanup and frame-15 pre-release fallback are preserved.
- Normal Archer arrows, Concentration, other Actors, plugin order #1–#18, and all other plugins / assets / data are unchanged.

## Validation

- JavaScript syntax parse: PASS.
- Source-structure assertions: 4 PASS.
- Exact-source `resolveProjectileImpact()` harness: 8 assertions PASS. It verifies that a lethal impact refreshes / hides the boss HP HUD before the battle-result check; a surviving boss gets its current HP displayed before the result check; and a miss still lands and lingers without triggering HUD / result refresh.
- Actual RPG Maker MZ 1.8.0 playtest: PASS — user-confirmed on 2026-12-22. The user reported that all behavior works; all manual items in the dedicated checklist are marked passed.

## User-confirmed runtime result

On 2026-12-22, the user confirmed that v0.3.19 works in the actual RPG Maker MZ 1.8.0 project. The boss-death case no longer leaves stale HP in the boss bar, and all listed HUD synchronization and combat regression checks are recorded as passed in the playtest checklist.

## Installation

Replace only optional plugin **#10 `CC_ArrowProjectile.js`** with v0.3.19. Keep the existing arrow asset unchanged and preserve plugin order #1–#18.

See [the MZ playtest checklist](PLAYTEST_ARROW_RAIN_BOSS_HUD_REFRESH_0.3.19.md).
