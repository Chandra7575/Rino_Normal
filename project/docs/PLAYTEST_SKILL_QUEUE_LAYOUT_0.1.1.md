# Visual Playtest — skill queue display refinement

**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine:** RPG Maker MZ 1.8.0  
**Core:** `CC_Prototype.js` v0.9.9.81  
**Queue executor:** `CC_ActorSkillExecution.js` v0.4.2  
**Status:** Source checked; visual MZ recheck pending

## Install

Replace only plugin #1, `CC_Prototype.js`, with v0.9.9.81. Keep plugin #18 at `CC_ActorSkillExecution.js` v0.4.2 and keep plugin positions #2–#17, parameters, database records, and animation assets unchanged.

## Visual checks

- Start a prototype battle and queue one skill. Confirm the strip appears at y=84, slightly higher than the previous y=94 position.
- Confirm the strip does not overlap the top HUD, target indicators, or other fixed battle UI.
- Confirm the dark backing is solid and the battlefield artwork does not show through the 22 px queue strip.
- Confirm text and dividers remain readable with one command and with all six queue positions populated.
- Check the display at the 1280×720 baseline and, if available, a different supported game-window size.

## Queue regression checks

- Queue a skill while its Actor is moving; confirm it waits and then executes as before.
- Queue multiple skills; confirm FIFO order and NEXT labels remain correct.
- Confirm the same Actor / slot toggles its queued command off.
- Confirm Escape cancels the head command.
- Confirm target locking, Mana, cooldown, damage, popup, and animation behavior remain unchanged.

Do not mark the display refinement MZ-confirmed until the visual checks pass in the actual RPG Maker MZ 1.8.0 project.
