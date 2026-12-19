# Playtest — FIFO manual skill command queue

**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine:** RPG Maker MZ 1.8.0  
**Core:** `CC_Prototype.js` v0.9.9.80  
**Actor executor:** `CC_ActorSkillExecution.js` v0.4.2  
**Status:** Source checks passed; actual MZ Playtest pending

## 1. Install

Replace only:

| Plugin position | File | Version |
|---:|---|---:|
| #1 | `CC_Prototype.js` | 0.9.9.80 |
| #18 | `CC_ActorSkillExecution.js` | 0.4.2 |

Keep all plugin positions #2–#17, plugin parameters, database records, and the existing Actor animation assets unchanged. Do not change Reid's Actor Note tags or Skill database records for this feature.

## 2. Queue display and insertion

- Confirm the narrow `SKILL QUEUE` strip appears between the top HUD and battlefield.
- Click Reid's Break Arrow while Reid is moving. The queue must show one entry with `MOVE`; no Mana or cooldown is consumed and no damage is dealt yet.
- Queue Concentration and Arrow Rain while other commands are pending. Confirm commands appear in click order and only the head command has a wait state; later entries show `NEXT`.
- Click the same Actor / slot again. Confirm that queued command is removed without changing any other entry.
- Fill all six entries and attempt a seventh. Confirm `SKILL QUEUE FULL` and no command is overwritten.

## 3. Wait gates

- **Movement:** A queued command waits until the Actor stops moving / dragging.
- **Action animation:** Queue during a basic attack, skill animation, or damage reaction. Confirm the command waits until the existing action lock clears.
- **Cooldown:** Queue Break Arrow while its slot is on cooldown. Confirm the queue displays the remaining cooldown and executes once it reaches zero.
- **Mana:** Queue a skill with insufficient Mana. Confirm it waits and executes after Mana becomes sufficient.
- **Position:** Confirm offensive skills wait while the Actor overlaps an ally body.
- Confirm no wait gate spends Mana, starts cooldown, or plays a skill animation.

## 4. Target behavior

- Queue Break Arrow while one valid enemy is already in range. Confirm that target is locked when the command is created.
- Change a melee Actor's manual focus while a queued target is waiting. Confirm the queued command retains its original target.
- Queue an offensive skill when no target is currently in range. Confirm it waits for the first valid automatic target; for a melee Actor, also test assigning a manual focus target while the command is waiting.
- Once a target is locked, move it out of range and back. Confirm the command waits for that same target rather than switching.
- Defeat / remove the locked target before execution. Confirm that command is cancelled and the next FIFO entry becomes the head.
- Confirm no invalid target can trigger damage or consume Mana / cooldown.

## 5. FIFO and combat integration

- Queue commands for at least two different Actors. Confirm strict FIFO execution order.
- Queue two different slots for one Actor. Confirm the second command waits through the first skill's action animation and its own slot cooldown.
- Confirm a successful Break Arrow reduces one enemy's HP and produces exactly one damage popup.
- Confirm Concentration still applies both self-buffs and does not damage enemies.
- Confirm Arrow Rain still hits all valid enemies in front strike range.
- Confirm slot animation mapping remains Break Arrow `skill0`, Concentration `skill1`, Arrow Rain `skill2`.
- Confirm criticals, Skill Chain labels, native MZ target animations, custom Actor animations, Mana rewards, progression, enemy defeat and battle completion remain intact.

## 6. Auto Skill and cancellation

- Enable Auto Skill while no manual queue entries exist. Confirm existing Auto Skill behavior is unchanged.
- Add a manual queue entry. Confirm Auto Skill does not consume Mana or execute another automatic skill until the manual queue is empty.
- Press Escape with queued commands. Confirm only the head command is cancelled; repeat to empty the queue. With an empty queue, Escape retains the prior exit behavior.
- Confirm the queue is cleared when the battle result begins.

Do not mark the queue MZ-confirmed until these checks pass in the actual RPG Maker MZ 1.8.0 project.
