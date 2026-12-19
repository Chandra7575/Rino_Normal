# Playtest — FIFO Skill Queue Ribbon v0.9.9.86

**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Plugin:** `CC_Prototype.js v0.9.9.86`  
**Status:** Source checks passed; actual MZ Playtest pending.

## Install

Replace only `project/js/plugins/CC_Prototype.js` with this candidate. Keep the existing plugin order (#1–#18) and all other plugin files unchanged for this visual test.

## Visual checks

1. Confirm the queue is a 28px-high opaque strip at y=86.
2. Confirm the counter shows `0/6` when empty and updates when commands are added / removed.
3. Confirm six distinct inset cards are visible across the strip.
4. Confirm each occupied card shows its actor, skill and state; the current FIFO head has a warm accent and later entries use a subdued cool accent.
5. Confirm empty cards show their slot number and EMPTY.
6. Confirm the queue remains below the top HUD and ends above the battlefield (expected geometry: y=86..114; battlefield starts at y=118).
7. Confirm the five-card bottom Ally Party panel and all three skill buttons per card remain unchanged.

## Interaction / regression checks

1. Queue six commands and confirm the counter reaches `6/6`; a seventh command must still be rejected by the existing queue-capacity rule.
2. Click the × mark of an occupied card; confirm that exact command is removed.
3. Click the body of another occupied card; confirm that exact command is removed there as well.
4. Click an empty card; confirm the existing empty-slot status message appears and no battlefield Actor / enemy is selected or dragged.
5. Use repeated Actor / slot entries and confirm FIFO order is unchanged.
6. Exercise READY, RANGE, MOVE, ACTION, POSITION, cooldown and Mana waits; confirm their existing queue behavior is unchanged.
7. Complete the head command and confirm the next command becomes the highlighted head.
8. Confirm defeated / invalid target cancellation and manual-target retention behavior are unchanged.

No actual MZ result is claimed until these checks are run in the user's project.
