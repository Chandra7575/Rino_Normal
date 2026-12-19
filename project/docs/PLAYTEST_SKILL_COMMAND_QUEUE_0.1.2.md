# Playtest — recoverable and repeatable FIFO skill queue

**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine:** RPG Maker MZ 1.8.0  
**Core:** `CC_Prototype.js` v0.9.9.83  
**Actor executor:** `CC_ActorSkillExecution.js` v0.4.2  
**Actor animation:** `CC_ActorAnimation.js` v0.9.1.9 for the skill-hit continuity regression  
**Status:** Source / harness checked; actual MZ Playtest pending

## Install

Replace only plugin #1, `CC_Prototype.js`, with v0.9.9.83. Keep plugin #18 at v0.4.2 and all other plugin positions, plugin parameters, database records, and animation assets unchanged. For the added active-skill damage-interruption check, also install plugin #9 `CC_ActorAnimation.js` v0.9.1.9 as specified in the [dedicated checklist](PLAYTEST_SKILL_ANIMATION_PRIORITY_0.9.1.9.md); all other plugin positions and settings remain unchanged.

## Automatic and manual targets

- Queue an automatic single-target skill against an enemy, then defeat that enemy before execution. Confirm the command remains queued and locks the nearest valid enemy in range.
- Defeat the replacement target while the command still waits. Confirm it acquires the next valid enemy.
- Remove all valid targets temporarily. Confirm the command remains in TARGET state and acquires a later enemy when one becomes valid.
- Set a melee Actor's manual focus before queueing a skill. Defeat that exact target. Confirm the command is cancelled rather than redirected.
- Set a manual focus target before queueing while that enemy is outside strike range. Confirm the queue locks that enemy and displays RANGE instead of acquiring a different automatic target; when the manual target dies, confirm cancellation.
- Queue a command with an automatic target, then explicitly assign a manual focus target to that Actor. Confirm the queued offensive commands use that manually assigned target.
- Move a living locked target temporarily out of range and back. Confirm the queue waits for the same target rather than changing targets.

## Repeated queue entries and click removal

- Click the same Actor / skill slot three times. Confirm three distinct FIFO entries appear.
- Fill all six entries and try to add a seventh. Confirm the queue remains unchanged and reports full.
- Click a later occupied queue segment. Confirm only that specific entry is removed.
- Click the first queue segment. Confirm the next command becomes the head and retains correct targeting.
- Queue two commands for one Actor and the same slot. Confirm the second waits through the first skill's cooldown and then executes.
- Confirm Escape removes only the head command.

## Movement / animation completion and activation retry

- Queue a skill while the Actor is moving. Confirm it waits and executes after movement stops.
- Queue during a basic attack. Confirm it waits through the full attack animation and executes after the action lock clears.
- Queue during a skill animation or damage reaction. Confirm it waits for the full lock to clear.
- Change manual focus while a command retains a still-valid automatically locked target. Confirm the queued target still executes instead of being rejected by the new manual-focus candidate filter.
- Confirm a transient activation rejection does not immediately delete the command; it retries and either executes or reports a bounded failure.
- Confirm Mana and cooldown are consumed exactly once per successful execution and never while waiting.

## Combat regressions

- Confirm Reid's Break Arrow / Concentration / Arrow Rain retain their existing effects and slot animations.
- Confirm popup, critical, Skill Chain, native MZ skill presentation, battle result and enemy defeat behavior remain unchanged.
- While an Actor's active skill clip is playing, let an enemy hit it. Confirm the skill clip continues without restarting, HP still decreases, the incoming damage popup appears above the queue strip, and any normal hit-stun timer still expires on schedule. See the dedicated [skill-animation priority checklist](PLAYTEST_SKILL_ANIMATION_PRIORITY_0.9.1.9.md).
- Confirm the queue remains above the battlefield at y=84 with opaque backing and the × marker is visible at each occupied entry.
