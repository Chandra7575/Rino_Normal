# Playtest — enemy artwork-aware selection hitbox

**Plugin:** `CC_Prototype.js` v0.9.9.99  
**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Actual MZ status:** Partial PASS — user confirmed normal enemy and boss artwork selection on 2026-12-24. Full edge-case / regression checklist remains pending.

## Installation

Replace only plugin #1 `CC_Prototype.js` with v0.9.9.99. Keep the existing plugin order #1–#20 and all other plugins, parameters, database records and assets unchanged.

## Pointer / touch selection

- [x] User-confirmed: normal enemy artwork can be selected in the running RPG Maker project (2026-12-24).
- [ ] Tap the uppermost visible portion of a normal enemy's battler artwork.
- [ ] Tap the lowermost visible portion of a normal enemy's battler artwork.
- [ ] Tap the visible left and right edges of the artwork.
- [ ] Repeat with a tall / narrow battler image and a wide / short battler image.
- [x] User-confirmed: boss artwork can be selected in the running RPG Maker project (2026-12-24).
- [ ] Confirm the full art rectangle becomes selectable after the database bitmap finishes loading.
- [ ] Confirm the tactical anchor remains selectable when database enemy graphics are disabled or unavailable.
- [ ] Confirm rapid taps on overlapping enemies preserve the existing reverse enemy-order selection rule.
- [ ] Confirm tapping an ally whose artwork overlaps an enemy still selects the ally first.
- [ ] Confirm selecting an enemy still supports the existing melee manual-focus flow and skill-target assignment behavior.
- [ ] Repeat the edge taps using Android touch input, if available.

## Regression

- [ ] Enemy movement and enemy-versus-enemy separation are unchanged.
- [ ] Enemy-versus-ally physical collision is unchanged.
- [ ] Spawn entry, wave timing and boss scheduling are unchanged.
- [ ] Attack reach, damage, popups, skills and victory timing are unchanged.
- [ ] No console errors occur during a complete encounter.

## Completion record

- MZ version: RPG Maker MZ 1.8.0 (project baseline; exact runtime version not separately reported in this confirmation).
- Test date: 2026-12-24.
- Result: PARTIAL PASS — user confirmed that normal enemy and boss artwork can be selected in the running game.
- Notes: Top / bottom / side edge coverage, narrow / wide asset variants, overlap ordering, ally priority, skill targeting, Android touch and full-encounter regression are not individually confirmed yet.

Do not mark this checklist fully complete until the remaining edge-case and regression checks are performed in RPG Maker MZ.
