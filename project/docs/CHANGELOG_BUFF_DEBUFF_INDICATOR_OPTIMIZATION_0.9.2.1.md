# Changelog — Buff / Debuff indicator performance

**Plugin:** `CC_BuffDebuff.js` v0.9.2.1  
**Date:** 2026-12-22  
**Engine target:** RPG Maker MZ 1.8.0  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Status:** User-confirmed RPG Maker MZ 1.8.0 playtest PASS on 2026-12-22; source / differential checks also PASS.

## Summary

This update reduces repeated work in timed buff / debuff updates and the battlefield indicator renderer. It changes only stable plugin **#8 `CC_BuffDebuff.js`**. No combat balance values, effect semantics, skill definitions, or plugin dependencies were changed.

## Changes

- The per-frame indicator path no longer builds filtered / mapped copies of every active effect, sorts the copied records, or creates a candidate-position array for Character Info panel avoidance.
- Indicators read the seven supported effect keys in a fixed alphabetical order. This matches the previous `localeCompare()` order and retains the same chip order, labels, colors, duration text, chip sizing, and display signature.
- Badge placement caches its input anchors: unit sprite identity / coordinates / vertical scale, Database Bridge plate identity / coordinates / height, badge dimensions, viewport dimensions, and the visible Character Info panel rectangle. The expensive anchor / overlap placement logic runs again only when one of those inputs changes.
- The position cache also remembers whether the last placement was visible or blocked by the Character Info panel. An effect can expire and be reapplied without the badge remaining hidden.
- Movement and `refreshUnitSprite()` hooks remain installed. The per-frame update remains as a safety net for countdown refreshes and the sliding Character Info panel.
- Player and enemy rosters are traversed separately. No concatenated roster array or per-frame helper closure is created by the timer or indicator update paths.
- Timed effects still decrement at the existing 1/60-second update step. Expiration still recalculates the affected unit, refreshes its sprite / Database Bridge plate, and updates the selected Character Info panel.

## Behavior deliberately unchanged

- ATK / DEF / SPD buffs and debuffs, plus Physical Crit Rate UP.
- Same-type refresh behavior: duration refreshes and the stronger rate is retained; repeated effects do not stack.
- Opposing buff and debuff coexistence and their existing linear cancellation.
- Damage, defense, attack cadence, enemy movement speed, critical chance, Mana, cooldowns, Skill Chain, status effects, and skill execution.
- Indicator layer position relative to the battlefield, dimmer, Character Info panel, and damage popups.
- Badge positioning priority around the Character Info panel (left, right, above, then below), screen-boundary checks, and unit movement tracking.
- Plugin order #1–#18 and all other plugin files / parameters / data.

## Validation

- JavaScript syntax parse: PASS.
- Differential checks: 10,000 randomized cases matched the previous indicator ordering, signature, visible duration text, and badge height calculations.
- Timer checks: 10,000 randomized cases matched the previous duration decrement, expiry, and effect-map cleanup behavior.
- Layout checks: 10,000 randomized cases matched the previous panel-avoidance candidate order, visibility result, and screen bounds.
- Hot-path source inspection: no `.filter()`, `.map()`, `.sort()`, roster spread, or per-call update helper closure remains in the timed-effect / battlefield-indicator update paths.
- Actual RPG Maker MZ 1.8.0 playtest: PASS — user confirmed on 2026-12-22 that the v0.9.2.1 build works great in the live project. No specific regression was reported.

## Installation

Replace only stable plugin **#8 `CC_BuffDebuff.js`** with v0.9.2.1. Keep plugin positions #1–#18 in their established order and leave every other plugin, parameter, database record, skill definition, animation profile, and asset unchanged.

See [the MZ playtest checklist](PLAYTEST_BUFF_DEBUFF_INDICATOR_OPTIMIZATION_0.9.2.1.md).
