# Changelog — recoverable and repeatable FIFO skill queue

**Date:** 2026-12-20  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine:** RPG Maker MZ 1.8.0  
**Core:** `CC_Prototype.js` v0.9.9.83  
**Actor executor:** `CC_ActorSkillExecution.js` v0.4.2  
**Validation:** Source syntax and focused harness checks passed; actual MZ Playtest pending

## Queue targeting

- Each offensive queue entry records whether its target came from automatic acquisition or an explicit manual focus order.
- Automatic commands keep their current target while it remains valid. When it is defeated or removed, the command acquires the nearest valid enemy in the Actor's strike range.
- If no replacement is in range, the command remains queued in TARGET state until one appears.
- Manual-focus commands retain their exact assigned target. If that target is defeated / removed, the command is cancelled instead of being silently redirected.
- Manually assigning a target while that Actor has queued offensive commands updates those commands to the explicit manual target.
- An existing manual focus is recognized as explicit even if it is currently outside strike range; the command locks it and waits in RANGE rather than falling back to an automatic target.

## Repeated commands and removal

- Repeated presses of the same Actor / slot always enqueue another command; duplicates are no longer treated as toggles.
- The six-command FIFO limit remains unchanged.
- Clicking an occupied segment of the queue strip removes that exact command. A small × marker makes the removal affordance visible.
- Removing the head promotes the next command and synchronizes pending target selection. Removing a later entry leaves the other queue positions intact.
- Escape continues to cancel only the head command.

## Activation readiness fix

- Fixed a validation mismatch where a queued command's locked target was first accepted against the full legal range, then rejected because the Actor's current manual-focus list contained a different enemy.
- Moving-Warrior skill validation now uses the same canonical queued-target validity result.
- A command that is READY but receives a transient false activation result is retained for up to six more frame attempts. The retry is bounded; permanently invalid or unsupported definitions do not remain in the queue forever.
- Movement, action-animation, ally-overlap, cooldown, Mana, and target-range gates continue to be checked every frame.

## Preserved behavior

- Strict FIFO; only the head executes.
- Manual queued commands suppress Auto Skill.
- No Mana or cooldown is consumed while waiting.
- Slot meanings, Actor-owned Skill IDs, skill definitions, animation mapping, native skill presentation, and plugin order #1–#18 remain unchanged.
- Only core plugin #1 is updated. Actor Skill Execution #18 remains v0.4.2.

## Source validation

- Core JavaScript syntax passes.
- Focused regression harness: 12/12 queue checks passed, with additional source-level tests for explicit manual-target retention while out of range, queue segment hit-testing, head-removal resynchronization, retry reset after wait gates, and the actual activateSkill() locked-target validation path.
- Actual RPG Maker MZ 1.8.0 Playtest remains required.
