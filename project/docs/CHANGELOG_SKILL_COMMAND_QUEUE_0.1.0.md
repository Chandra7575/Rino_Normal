# Changelog — FIFO manual skill command queue

**Date:** 2026-12-20  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine:** RPG Maker MZ 1.8.0  
**Core:** `CC_Prototype.js` v0.9.9.80  
**Actor executor:** `CC_ActorSkillExecution.js` v0.4.2  
**Validation:** Source syntax and focused harness passed; actual MZ Playtest pending

## Behavior

- Manual skill presses enter a bounded six-command FIFO instead of being rejected when the Actor is moving, attacking, performing a skill, on cooldown, short of Mana, or waiting for a valid target.
- Only the head command can execute. It waits until the Actor is available and the slot cooldown / Mana requirements are satisfied.
- The queue acquires and locks the first valid target. A command does not silently retarget if the selection changes while waiting; it waits for the locked target to return to valid range or is discarded if that target is defeated / removed.
- Commands without a target wait for the first legal automatic target. Melee Actors can assign a manual focus target while the head command is waiting.
- The small queue strip appears in the unused band above the battlefield. It shows up to six commands and the head command's current wait state.
- Pressing the same Actor / slot button again removes that queued command. Escape cancels the head command; with no commands queued, Escape retains its previous battle-exit behavior.
- Manual queued commands take priority over Auto Skill while the queue is non-empty.
- A successful queued command calls the existing `activateSkill()` chain, preserving Skill Chain, critical hits, damage popups, native skill presentation, custom Actor slot animations, Mana, cooldown and battle-result handling.

## Compatibility

- No plugin was added and plugin order #1–#18 is unchanged.
- Slot 1 / 2 / 3 remain Normal Skill 1 / Normal Skill 2 / Ultimate.
- Actor sheet animation mapping remains Slot 1 → `skill0`, Slot 2 → `skill1`, Slot 3 → `skill2`.
- Native Skill IDs, Actor Note tags, legacy progression keys, skill definitions, costs, effects and cooldown values are unchanged.
- Only core plugin #1 and Actor Skill Execution plugin #18 were updated.

## Source validation

- Core v0.9.9.80 and Actor Skill Execution v0.4.2 pass JavaScript syntax parsing.
- The existing generic skill-effect harness remains 12/12.
- The FIFO queue harness passed 6/6 checks: queue insertion, movement wait, attack/action wait, cooldown wait, successful one-time execution, and target-loss cancellation.
- Actual RPG Maker MZ 1.8.0 Playtest remains required.
