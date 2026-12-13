# 0.9.9.30 — Actor movement / action synchronization

**Branch:** `feature/animation-standard-v1`  
**Core plugin:** `CC_Prototype.js` v0.9.9.28  
**Actor animation plugin:** `CC_ActorAnimation.js` v0.8.6 (unchanged)  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** User-confirmed working in the user's RPG Maker MZ 1.8.0 project.

## Goal

Prevent every ally from starting a basic attack or active skill while it is physically moving, and prevent a profile-backed animated actor from moving while its attack or active-skill animation is playing. This keeps battlefield movement and one-shot action playback synchronized without changing the existing target-selection, combat-damage, or formation systems.

## Behavior

### Movement to action — all allies

- Basic attacks pause while any ally is physically moving. The existing attack timer is not consumed or reset; it resumes after movement stops.
- Active skills cannot be started while any ally is moving. A manual skill command displays a message asking the player to wait until movement stops. The skill is not spent, and its mana / cooldown are not consumed.
- Auto Skill attempts use the same activation guard, so a moving actor cannot spend mana or trigger a skill animation while moving.
- Movement is detected from actual battlefield-coordinate changes after movement and ally-collision resolution, rather than from a planned destination alone.

### Action to movement — animated profile actors

- A profile-backed animated actor is movement-locked while its non-looping `attack` or `skill` animation is unfinished. At this checkpoint, the supported profiles are Rino / ARCHER and Saren / KNIGHT.
- Auto Battle formation movement and melee pursuit pause during the lock.
- Manual-target pursuit and return-to-formation movement also pause.
- Ally collision correction treats the locked actor as stationary and applies the required separation to the other actor where possible.
- Manual actor selection / dragging cannot begin during an attack or skill animation for a profile-backed animated actor.
- When the one-shot action completes, movement resumes using the existing Auto Battle destination, manual focus target, or return-to-formation order.

### Animation and combat compatibility

- The core one-shot attack cadence guard now applies to every supported animated actor, not only ARCHER / Rino.
- A new attack does not restart an unfinished attack, skill, or damage one-shot.
- Damage reactions do not create the attack / skill movement lock; actors may still move during a damage reaction.
- Rino's projectile callback and attack-frame-20 release timing are unchanged.
- Target selection, damage formulas, attack intervals, skill costs, cooldown values, formation reservations, enemy behavior, and projectile impact logic are unchanged.
- The animation manifest, atlases, `CC_ActorAnimation.js`, and optional `CC_ArrowProjectile.js` are unchanged.
- The existing plugin order is unchanged.

## Implementation

Only `project/js/plugins/CC_Prototype.js` changed for this feature.

The core stores each actor's last battlefield coordinates and updates its physical movement flag after the movement and collision passes. Shared helpers expose whether an actor is moving and whether an unfinished attack / skill clip currently locks movement. These guards are applied at the movement, collision, attack, skill, and manual-input paths.

## Regression checks

The user confirmed that the feature works in their RPG Maker MZ 1.8.0 project. The following cases describe the intended behavior and should be retained for future regression testing:

1. A melee actor pursuing an enemy stops for its attack animation, then resumes pursuit.
2. A ranged actor waits until it reaches its assigned firing position before attacking.
3. A moving actor cannot activate a skill or spend its mana / cooldown.
4. An actor cannot be manually dragged during an attack or skill animation.
5. Actors remain stationary during attack / skill playback even when ally-collision correction runs.
6. Rino's arrow still releases after attack frame 20 has remained visible for its full duration.
7. When the action finishes, the previous movement order resumes without losing its target or destination.

This user confirmation is an in-project runtime test; it does not imply that every possible edge case has been exhaustively tested.
