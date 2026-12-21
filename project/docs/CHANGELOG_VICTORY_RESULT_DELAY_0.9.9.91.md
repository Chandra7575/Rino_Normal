# Changelog — Final-hit popup before victory result

**Date:** 2026-12-21  
**Plugin:** `CC_Prototype.js`  
**Version:** v0.9.9.91  
**RPG Maker target:** MZ 1.8.0

## Change

When the final living enemy is defeated, the battle no longer displays the VICTORY panel immediately. Instead, the final hit's damage popup is allowed to appear on the battlefield first. The default wait is **1.20 seconds**, slightly longer than the default 0.90-second damage-popup lifetime.

The delay is configurable in the Plugin Manager:

- Parameter: `VictoryResultDelay` / **Victory Result Delay (seconds)**
- Default: `1.2`
- Range: `0` to `5` seconds
- Set to `0` to restore immediate victory results.

During the delay, the battle simulation and pointer-driven commands are paused, pending skill commands are cleared, and no new attacks or skills begin. Scene child updates and the damage-popup update wrapper continue, allowing the popup to rise and fade before the result panel appears.

## Coverage

The delay is attached to the central `checkBattleResult()` flow, so it applies to a final kill caused by a basic attack, a skill, a projectile impact, or damage-over-time. Defeat conditions are unchanged and remain immediate.

`CC_DamagePopup.js` v0.7.3 remains installed as a fallback: if the popup lifetime is configured longer than the victory delay, the newest still-visible popup can remain above the result panel. With default settings, the popup normally fades before VICTORY is shown.

## Installation

Replace only `project/js/plugins/CC_Prototype.js` in plugin position **#1** with v0.9.9.91. Keep plugin positions #2–#18 unchanged. No other runtime plugin needs replacement for this change.

## Validation

- V8 / JavaScript syntax parse: **PASS**.
- Source checks for pending-result state, configured delay, combat pause, immediate defeat and central result scheduling: **PASS**.
- Actual RPG Maker MZ 1.8.0 playtest: **PENDING**.

Use the updated `PLAYTEST_BREAK_ARROW_SKILL_PROJECTILE_0.2.0.md` checklist to verify the final-hit popup-first sequence, pause behavior, zero-delay option, and immediate defeat.
