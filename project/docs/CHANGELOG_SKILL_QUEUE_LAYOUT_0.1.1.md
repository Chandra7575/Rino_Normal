# Changelog — skill queue display refinement

**Date:** 2026-12-20  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine:** RPG Maker MZ 1.8.0  
**Core:** `CC_Prototype.js` v0.9.9.81  
**Queue executor:** `CC_ActorSkillExecution.js` v0.4.2  
**Validation:** JavaScript syntax and static layout assertions passed; visual MZ recheck pending

## Changes

- Move the compact `SKILL QUEUE` strip upward from y=94 to y=84 (10 px).
- Explicitly set the queue bitmap's `paintOpacity` to 255 and the queue sprite's `opacity` to 255.
- Retain a solid dark background, with no alpha channel in the fill color, to make the queue strip easier to distinguish from the battlefield.

## Preserved behavior

- FIFO ordering, six-command capacity, target locking, wait gates, duplicate-command toggle, Escape cancellation, and Auto Skill priority are unchanged.
- Skill activation still uses the existing `activateSkill()` call chain.
- Slot meanings, Actor-owned Skill IDs, skill tuning, animation mapping, and plugin order #1–#18 are unchanged.
- Only core plugin #1 is updated for this display refinement. Actor Skill Execution #18 remains v0.4.2.

## Validation

- `CC_Prototype.js` v0.9.9.81 passes JavaScript syntax parsing.
- Static assertions confirm y=84, bitmap paint opacity 255, sprite opacity 255, and the opaque backing fill.
- The user confirmed the underlying FIFO queue behavior in actual RPG Maker MZ 1.8.0 on 2026-12-20 using v0.9.9.80 / v0.4.2.
- The v0.9.9.81 layout adjustment still requires a brief visual check in the actual MZ project.
