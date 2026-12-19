# Playtest — Party-Docked Queue + Post-Attack Priority v0.9.9.87

**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Plugin:** `CC_Prototype.js v0.9.9.87`  
**Status:** Source validation passed; actual MZ Playtest required.

## Install
Replace only `project/js/plugins/CC_Prototype.js`. Keep all other plugin files and plugin order (#1–#18) unchanged.

## Visual checks
1. Confirm the queue is in the Ally Party panel's header row, to the right of the `ALLY PARTY` / `5 POSITIONS · 3 SKILLS` labels.
2. Confirm the queue is entirely below the battlefield and does not cover actor or enemy heads / sprites.
3. Confirm the five Ally cards, portraits and three skill buttons per card have not moved.
4. Confirm all six queue cards, the live count, state badges and × marks are readable.
5. Test exact removal by clicking both an × mark and the body of a queued card.
6. Click an empty card and confirm the existing empty-slot message appears without selecting / dragging a battlefield unit.

## Execution-priority checks
1. Start a normal basic attack with an Actor, then queue one of that Actor's valid skills while its attack animation is playing.
2. Ensure the skill is not on cooldown, Mana is sufficient, and its target is valid / in range.
3. Confirm the current attack animation finishes fully.
4. On the first scene update after the animation returns to idle, confirm the queued skill starts before the Actor resumes Auto Battle movement or begins another basic attack.
5. Confirm the skill animation / action lock begins normally and the next FIFO command remains queued.
6. Repeat with a skill animation already in progress, then confirm the next queued command gets priority after that animation completes.
7. Confirm cooldown, Mana, target / range, MOVE and POSITION waits still prevent activation when their conditions genuinely apply.
8. Confirm an unavailable Actor, changed skill slot or lost manual target still cancels under the existing rules.
9. Confirm Auto Skill does not steal the queued Actor's action opportunity.

No actual MZ result is claimed until these checks are run in the user's project.
