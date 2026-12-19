# Changelog — Party-Docked Skill Queue + Execution Priority v0.9.9.87

**Branch:** `feature/rpgmaker-class-role-integration`  
**Core plugin:** `CC_Prototype.js`  
**Target:** RPG Maker MZ 1.8.0, 1280×720

## Queue layout
- Moved the queue from the battlefield top band into the reserved header row of the bottom Ally Party panel.
- Queue sprite: `x=280`, `y=panelTop+1`, `height=21`, width fills to a 12px right margin.
- Kept the five party cards, portraits and skill buttons at their existing coordinates; the queue row ends before the cards start.
- Shortened the panel descriptor to `5 POSITIONS · 3 SKILLS` to create a clean left header zone.
- Retained six command cards, the live `QUEUE n/6` count, active-head emphasis, state badges and visible × remove affordance.
- Updated pointer hit-testing to match the new six-card layout.

## Queued-skill execution priority
- Queue processing now occurs immediately after skill cooldown timers update and before Auto Battle movement, Auto Skill selection and basic-attack updates.
- The queue gets the first action opportunity on the scene update after an attack / skill one-shot animation has finished.
- This avoids the previous ordering where Auto Battle could restart movement before the queue was checked, leaving an otherwise valid command waiting in MOVE.
- Existing validation remains active: target validity / range, movement, action lock, ally overlap / position, cooldown and Mana.
- FIFO order, queue capacity, manual / auto target behavior, retry behavior and exact-entry click removal are unchanged.

## Source validation
- JavaScript syntax: passed.
- Queue-before-AI / queue-before-basic-attack order assertions: passed.
- 1280×720 panel-header bounds and six card/hit-area mappings: passed.
- Existing FIFO, six-entry capacity and exact-entry removal invariants: passed.
- Actual RPG Maker MZ 1.8.0 visual / touch / action-priority Playtest: pending.
