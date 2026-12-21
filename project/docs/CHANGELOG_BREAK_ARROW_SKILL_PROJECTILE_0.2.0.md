# Break Arrow skill projectile — v0.2.0

**Date:** 2026-12-21  
**Engine target:** RPG Maker MZ 1.8.0  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Scope:** Reid / Actor 1, Break Arrow (Skill ID 161, Slot 1)

## Change summary

Break Arrow now uses the existing `CC_ArrowProjectile` impact pipeline instead of applying its configured damage immediately inside the Actor-owned skill executor.

- `CC_ActorAnimation.js v0.9.1.10` reports Slot 1 skill frame 15 after that frame has remained visible for its configured duration. The existing normal-attack frame-20 callback is unchanged.
- `CC_ArrowProjectile.js v0.2.0` releases a Break Arrow projectile from Reid at the Slot 1 frame-15 event.
- Break Arrow captures a fixed straight trajectory to the selected target's position at release. It does not home or curve toward a moving target.
- The Break Arrow arrow sprite uses a 1.3× display scale. Normal Archer basic-attack arrows retain their existing size and target-following behavior.
- `CC_ActorSkillExecution.js v0.4.4` defers only the exact Actor 1 / Skill ID 161 / zero-based Slot 0 / `archerArrowStorm` single-target damage action. Other Actor-owned effects retain their previous execution path.
- The actual damage call occurs once when the projectile reaches its fixed endpoint. It uses the existing damage pipeline, the originating Actor's critical-passive context, the Skill Chain multiplier and link step captured at activation, and the SKILL popup type (with the existing critical override when a critical hit occurs).
- Mana and Slot 1 cooldown are committed on successful skill activation, while HP loss and its damage popup wait for projectile impact.
- If the projectile's locked target becomes invalid before impact, the projectile is removed without damage. The activation cost and cooldown are not rolled back.

## Compatibility preserved

- The 18-plugin order is unchanged.
- Universal slot mapping remains Slot 1 → `skill0`, Slot 2 → `skill1`, Slot 3 → `skill2`.
- Concentration (Skill ID 162) and Arrow Rain (Skill ID 163) are not routed through this projectile path.
- Normal Archer basic attacks keep their frame-20 release, homing movement, impact damage, and existing projectile scale.
- When the Actor Animation profile is unavailable, the Actor-owned executor retains its existing immediate-damage fallback rather than consuming an unserviceable projectile queue.
- No changes to the skill's configured damage, Mana cost, cooldown, target eligibility, progression scaling, or database definition.

## Files changed

- `project/js/plugins/CC_ActorAnimation.js` — v0.9.1.10
- `project/js/plugins/CC_ArrowProjectile.js` — v0.2.0
- `project/js/plugins/CC_ActorSkillExecution.js` — v0.4.4

## Validation status

Source-level checks and a focused mock runtime harness should be completed before the files are installed. Actual RPG Maker MZ 1.8.0 playtesting remains **pending**; do not treat the frame timing, visual trajectory, popup, or hit result as user-confirmed until the checklist passes.
