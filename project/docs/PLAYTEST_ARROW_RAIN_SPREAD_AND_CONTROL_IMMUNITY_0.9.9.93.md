# Playtest — Arrow Rain impact spread and universal Actor hit-stun immunity

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Current source status:** Syntax and focused source harnesses passed; actual MZ playtest pending.

## Installation

Replace only the following files:

| Plugin position | File | Version |
|---:|---|---:|
| #1 | `CC_Prototype.js` | 0.9.9.93 |
| #10 | `CC_ArrowProjectile.js` | 0.3.1 |

Keep plugin positions #1–#18 in their existing order. Keep #9 `CC_ActorAnimation.js` v0.9.1.11 and #18 `CC_ActorSkillExecution.js` v0.4.5 unchanged.

## Arrow Rain impact spread

- [ ] Confirm Slot 3 still plays `actor_01_skill2`.
- [ ] Confirm 3 arrows release after frame 11, 3 after frame 12, and 4 after frame 13.
- [ ] Confirm ten arrows total, with no duplicate or missing releases.
- [ ] With one durable enemy, confirm the arrows land at visibly different points across the area around that enemy; they must not all converge at the center.
- [ ] With two enemies, confirm each target receives its own spread pattern and arrows remain round-robin assigned between them.
- [ ] With three or more enemies, confirm target assignment remains within Reid's forward strike range.
- [ ] Confirm impact spread scales with the target's footprint: large enemies should show a wider impact area than small enemies.
- [ ] Confirm each arrow still creates exactly one damage event and one ARROW RAIN popup on impact.
- [ ] Confirm the scattered visual landing point does not change which assigned enemy receives damage.
- [ ] Defeat / deactivate an assigned target while arrows are in flight; its arrows must disappear without damage or retargeting.
- [ ] Confirm Skill Level, ATK passives, criticals and Skill Chain scaling are unchanged per arrow.
- [ ] Confirm Mana 2 and cooldown 14 seconds are committed once for the entire barrage.
- [ ] Interrupt after frame 11; launched arrows continue, unreleased waves are cancelled.

## Universal Actor stun / stagger immunity

Test each allied Actor, including both melee and ranged combat roles.

- [ ] A normal basic enemy hit reduces HP but does not stop Actor movement.
- [ ] Repeated normal hits do not create a hit-stun timer or force a damage-flinch animation.
- [ ] A normal boss single hit does not interrupt.
- [ ] A boss telegraphed AoE without configured control effects damages HP but does not stun / stagger Actors.
- [ ] Damage popups, Guard mitigation, buff / debuff indicators and HP updates continue to work.
- [ ] A lethal ordinary hit still plays the death animation and triggers the normal defeat logic.

## Explicit enemy control effects

Configure one test enemy action with `stunDuration: 0.8` in its action's control-effect object.

- [ ] A basic attack with explicit `stunDuration` applies the action lock for approximately 0.8 seconds.
- [ ] A telegraphed attack with explicit `staggerDuration` applies the action lock after the warning resolves.
- [ ] Change the enemy's effect configuration after the telegraph starts; the current pending attack must retain the values captured at wind-up.
- [ ] Set `stun: true` or `stagger: true`; confirm the default 0.42-second control duration.
- [ ] Test both effects together; the larger configured duration should be used.
- [ ] Confirm a custom enemy skill can pass its own `controlEffects` in the third `damagePlayer` argument.
- [ ] Confirm an enemy with no configured control effects remains non-stunning.

## Regression checks

- [ ] Break Arrow still releases after frame 15, travels straight and applies one impact popup.
- [ ] Normal Archer basic arrows still release after frame 20 and home toward their target.
- [ ] Concentration remains a self-buff and does not launch projectiles.
- [ ] Auto Skill's Arrow Rain boss exception and existing target thresholds remain unchanged.
- [ ] The final popup appears before delayed VICTORY; DEFEAT remains immediate.
- [ ] No projectiles, damage popups, stun timers or damage-animation locks remain stuck after leaving the battle.
- [ ] Plugin positions #1–#18 remain unchanged.

Report any missed spread points, overlapping impact clusters, incorrect target assignment, unwanted interruption, missing explicit stun / stagger, or regression in death / victory behavior before accepting this candidate.
