# Playtest — enemy artwork-aware selection hitbox

**Plugin:** `CC_Prototype.js` v0.9.9.99  
**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Actual MZ status:** Pending.

## Installation

Replace only plugin #1 `CC_Prototype.js` with v0.9.9.99. Keep the existing plugin order #1–#20 and all other plugins, parameters, database records and assets unchanged.

## Pointer / touch selection

- [ ] Tap the center of a normal regular enemy and confirm inspection selection still works.
- [ ] Tap the uppermost visible portion of a normal enemy's battler artwork.
- [ ] Tap the lowermost visible portion of a normal enemy's battler artwork.
- [ ] Tap the visible left and right edges of the artwork.
- [ ] Repeat with a tall / narrow battler image and a wide / short battler image.
- [ ] Repeat with each supported large-footprint boss size used by the current encounter data.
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

- MZ version:
- Test date:
- Result:
- Notes:

Do not mark this checklist complete from source inspection alone. The geometry helper is source-updated, but visual and touch validation must be completed in RPG Maker MZ 1.8.0.
