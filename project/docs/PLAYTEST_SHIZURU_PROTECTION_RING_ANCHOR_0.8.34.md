# Shizuru Protection stable ring-anchor playtest — v0.8.34

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Plugin:** optional #20 `CC_BattleVFX.js` v0.8.34  
**Required data:** existing `data/CC_BattleVFXPresets.json` and `data/CC_BattleSkillDefinitions.json`  
**Gameplay changes:** none

## Installation

Replace only `js/plugins/CC_BattleVFX.js` with v0.8.34. Keep it enabled at plugin position #20 after `CC_LeaderSkill.js`. No preset JSON, skill definition, actor profile, database or other plugin replacement is required.

Restart the MZ playtest and run:

```js
CC_BattleVFX.diagnostics(SceneManager._scene)
```

Confirm `version: "0.8.34"`, `presetState: "ready"`, and `shizuru_protection` in `presetIds`.

## Visual and movement checks

- [ ] Cast Protection with Shizuru stationary. The foot ring is centered beneath her floor pivot, not floating behind or outside her feet.
- [ ] Confirm the rings align beneath Rino, Saren and Shizuru. This covers the different actor-profile horizontal / bottom offsets.
- [ ] Watch the shell through skill-to-idle, idle-to-walk, facing flips, attacks and hit reactions. The foot ring must not jump when the trimmed animation frame changes.
- [ ] Reposition each protected ally while the barrier remains active. The shell and foot ring must follow continuously without remaining at the original cast position.
- [ ] Confirm the four short-lived golden motes rise from the same ground point and track the ally without appearing detached.
- [ ] Check an ally while selected / moved manually and while Auto Battle repositions the party. The ring remains aligned to the visible actor's battlefield floor pivot.
- [ ] Confirm the shell remains translucent and does not obscure the character.

## Lifecycle regression

- [ ] An intact barrier keeps its shell visible.
- [ ] A barrier depleted by physical direct damage fades using the existing fade-out.
- [ ] A barrier that expires or is replaced by reapplication fades from the old exact barrier object.
- [ ] A barrier consumed during the casting animation still gets its brief broken-shell presentation.
- [ ] A cast whose animation ends before frame 25 still uses the existing animation-end fallback.
- [ ] Saint Heal receiver positioning / opacity and Rino / Saren skill VFX are unchanged.
- [ ] No JavaScript runtime error, orphaned shell or stuck particle remains after battle termination.

**Acceptance:** pending until these checks are completed in RPG Maker MZ 1.8.0. Source-level validation is not an in-game visual pass.
