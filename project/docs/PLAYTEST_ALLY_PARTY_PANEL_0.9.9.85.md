# Playtest — Five-position bottom Ally Party panel v0.9.9.85

**Plugin:** `CC_Prototype.js`  
**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Install:** Replace plugin #1 only. Keep plugin order #1–#18 and all other plugin files / parameters unchanged.  
**Status:** Source checks passed; actual MZ Playtest pending.

## 1. Bottom panel layout

- Confirm exactly five card positions are visible from left to right.
- Confirm the cards are wider than the previous six-card layout and use the available panel width evenly.
- Confirm the caption says `5 POSITIONS · 3 SKILL SLOTS PER ALLY`.
- Confirm there are exactly three skill buttons within each card (15 positions total).
- Confirm empty positions remain deliberate placeholders rather than disappearing.
- Confirm character names, portraits, HP bars, status / buff indicators and skill labels do not clip.

## 2. Interaction

- Tap each deployed Actor portrait and confirm the correct character information panel opens.
- Tap each of the three skill slots on deployed Actors and confirm the correct slot remains selected.
- Confirm the larger cards and buttons still receive pointer / touch input at their new coordinates.
- Confirm selected card highlighting and status updates refresh correctly.
- Confirm a fifth card remains available as a placeholder for future configured Actors.

## 3. Regression

- Confirm the active RPG Maker battle party still controls which configured Actors deploy; this update does not change the MZ party-member limit.
- Confirm the tactical ally formation remains 3×3 and drag destinations are unchanged.
- Confirm the six-entry FIFO skill command queue still accepts up to six commands and retains y=84 / full opacity.
- Confirm the three universal skill slots, slot-based actor animation, targeting, Mana / cooldown, Auto Battle, Auto Skill, buffs, status effects and damage popups remain unchanged.
- Confirm the top HUD, battlefield grid, boss HUD and incoming-group labels remain as previously tested.

## Acceptance

Do not mark v0.9.9.85 MZ-confirmed until the user reports the actual in-editor results.
