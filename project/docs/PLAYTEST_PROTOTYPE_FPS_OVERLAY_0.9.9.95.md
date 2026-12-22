# Playtest — optional prototype battle FPS display

**Plugin:** `CC_Prototype.js` v0.9.9.95  
**Engine:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Source checks:** JavaScript syntax PASS; ConfigManager / Options / FPS overlay harness PASS.  
**Actual MZ status:** Pending.

## Installation

Replace only stable plugin #1:

| Position | File | Version |
|---:|---|---:|
| #1 | `CC_Prototype.js` | 0.9.9.95 |

Keep plugins #2–#18 unchanged and preserve the existing load order. No database, JSON, profile, image, or Plugin Manager parameter edits are required.

## Options and persistence

- [ ] Open Options. Confirm **Show FPS** appears near **Battle Grid** and its status is OFF on a fresh / legacy config.
- [ ] Toggle Show FPS with OK / touch. Confirm the status changes between ON and OFF.
- [ ] Toggle Show FPS with left / right input. Confirm both directions set the correct value.
- [ ] Close and reopen Options. Confirm the selected value remains.
- [ ] Save / close the game and relaunch (or test a config reload). Confirm the setting persists.
- [ ] Confirm the existing Battle Grid option still toggles and persists independently.
- [ ] Confirm existing Options entries (volume, movement, etc.) still respond normally.

## FPS overlay display

- [ ] With Show FPS OFF, start a prototype battle. No FPS badge should appear.
- [ ] Turn Show FPS ON, then start a prototype battle. A small `FPS nn` badge should appear in the upper-right corner just below the top HUD.
- [ ] Confirm the badge does not cover EXIT, Auto Mode, Auto Battle, Auto Skill, or the boss HUD.
- [ ] Confirm the displayed integer changes as the battle load changes; it should not remain fixed at 60 during a heavy scene.
- [ ] Confirm the number is readable at 1280×720 and scales with the normal MZ viewport.
- [ ] Confirm the badge does not block taps, ally selection / dragging, enemy selection, or skill buttons.
- [ ] Turn Show FPS OFF in Options and return to a later prototype battle. Confirm the badge is hidden again.
- [ ] Confirm the native F2 FPS / milliseconds meter still works independently.

## Scene isolation and regression

- [ ] Confirm no FPS badge appears on maps, the title screen, the normal menu, or native MZ battles.
- [ ] Confirm the badge remains present during the prototype battle's victory / defeat presentation when enabled.
- [ ] Leave the prototype battle and return to the map. Confirm no overlay sprite remains on the map.
- [ ] Run a crowded battle and confirm the readout updates without visible flicker, combat timing changes, or console exceptions.

## Completion record

- MZ version:
- Test date:
- Result:
- Failed item(s) / notes:
