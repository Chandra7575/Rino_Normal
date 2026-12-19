# Playtest — Battlefield layout polish v0.9.9.84

**Plugin:** `CC_Prototype.js`  
**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Install:** Replace plugin #1 only. Keep plugin order #1–#18 and all other plugin files / parameters unchanged.  
**Status:** Source syntax and focused layout regression checks passed (13/13); actual MZ Playtest pending.

## 1. Visual hierarchy

- Confirm empty allied-cell grid lines are quieter and thinner than before.
- Confirm occupied melee cells show a restrained warm tint / rail and ranged cells show a restrained cool tint / rail.
- Confirm actor artwork remains clearly visible above the occupied-cell overlay.
- Select an ally. Confirm its selected cell has a translucent tint and a 4px border.
- Drag an ally across the formation. Confirm the live range preview follows the pointer and the occupied-cell accents update only after a valid cell is committed.
- Try an occupied destination and confirm the existing occupied-cell rejection / restore behavior is unchanged.

## 2. Spawn warnings

- Trigger a single-enemy incoming warning. Confirm `INCOMING` appears at the top of the outlined marker.
- Trigger a multi-enemy group warning. Confirm `GROUP xN` is readable in the top inset and does not collide with the direction arrow.
- Trigger a boss warning. Confirm `BOSS INCOMING` remains inside the upper marker area and the boss outline remains visible.
- Confirm warning markers continue to track moving enemy warning coordinates and disappear when the warning window ends.

## 3. Existing UI and preferences

- Confirm the top HUD metrics, Auto Mode / Auto Battle / Auto Skill controls and EXIT button have not moved or become clipped.
- Confirm the bottom party cards and their skill buttons have not moved.
- Confirm the skill queue remains at `y=84`, fully opaque, with its solid dark backing.
- In Options, set **Ground Pivot Guides = OFF** for normal gameplay. Confirm the cyan / amber calibration markers disappear. Toggle ON and OFF once to confirm the preference still works and persists after restarting.
- Confirm the battle remains 1280×720 and no new scroll / clipping appears.

## 4. Regression

- Select, inspect and drag allies; confirm clicks on animated artwork still select the intended ally.
- Confirm a valid drag commits to the same 3×3 cell coordinates as before.
- Confirm manual melee target assignment, Auto Battle pursuit, collision separation and enemy occupancy are unchanged.
- Confirm Break Arrow / Concentration / Arrow Rain still use Slots 1 / 2 / 3 and their original actor-sheet clips.
- Confirm Concentration still applies its 12-second self-buff; confirm damage popups, critical hits, status effects, skill queue FIFO / wait gates / target locking and Auto Skill remain unchanged.
- Confirm the boss HUD and enemy target / threat overlay remain readable.

## Acceptance

Do not mark v0.9.9.84 MZ-confirmed until the user reports the actual in-editor results. Source checks do not substitute for runtime validation.
