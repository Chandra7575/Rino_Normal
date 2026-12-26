# Changelog — Rino Concentration Buff Aura and Stat Icons

**Date:** 2026-12-26  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Plugin:** #8 — `CC_BuffDebuff.js` v0.9.3.4  
**Skill:** Actor 1 / Rino / Skill ID 162 / Slot 2 — Concentration  
**Status:** JavaScript syntax and state-driven visual harness PASS; actual MZ visual playtest pending.

## Request

Make Concentration's active buffs obvious during battle with a visible aura, an ATK icon and a Crit Rate icon.

## Implementation

- Added a restrained golden / cyan elliptical aura around Rino while either Concentration buff remains active.
- Added a sword badge labelled **ATK** for the `atk_up` effect.
- Added a precision-reticle badge labelled **CRIT** for the `crit_rate_up` effect.
- Both badges are positioned beside Rino's upper body and follow the live Actor Animation art coordinates.
- The visuals read the existing `_ccBuffDebuffs` records each update; they do not use a hard-coded visual timer or the skill animation's duration.
- Each icon is independently visible only while its matching buff is active. At the current skill values, the ATK icon lasts 12 seconds and the Crit Rate icon lasts 99 seconds.
- The aura remains while either buff is active and fades from view when both have expired.
- The existing battlefield ATK / CRIT timer chips remain available as before.

## Preserved behavior / scope

- No change to Concentration's +12% ATK / 12-second effect or +3 percentage-point Crit Rate / 99-second effect.
- No change to skill targeting, Mana, cooldown, buff stacking / refresh rules, damage formula, variance, Critical or Skill Chain.
- No screen dim, full-screen flash, camera shake, screen pulse or new image assets.
- Other Actors and their existing buff / debuff indicators are unchanged.
- The feature is restricted to database Actor ID 1 and the actual `atk_up` / `crit_rate_up` state records.
- Plugin order remains unchanged; replace plugin #8 only.

## Source validation

- JavaScript syntax compilation: **PASS**.
- State-driven visual harness: **PASS** — both icons show together; the ATK badge hides when only Crit Rate remains; the aura and badges hide when both effects expire.
- Actual RPG Maker MZ 1.8.0 visual / movement / expiration playtest: **PENDING**.

## Installation

Replace only:

`project/js/plugins/CC_BuffDebuff.js`

Keep it enabled at its existing plugin position #8. Restart the MZ playtest to load v0.9.3.4.

See [the v0.9.3.4 playtest checklist](PLAYTEST_RINO_CONCENTRATION_BUFF_VFX_0.9.3.4.md).
