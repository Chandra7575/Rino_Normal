# Changelog — Arrow Rain impact spread and universal Actor hit-stun immunity

**Date:** 2026-12-21  
**Engine target:** RPG Maker MZ 1.8.0  
**Branch:** `feature/rpgmaker-class-role-integration`

## Summary

This update contains two focused combat changes:

1. Arrow Rain's ten arcing projectiles now land at scattered positions around each assigned enemy instead of converging at almost the same center point.
2. All allied Actors ignore hit-stun / stagger caused by ordinary incoming damage. An enemy attack or skill must explicitly declare a control effect to interrupt an Actor.

## Arrow Rain — per-target impact spread

**Plugin:** `CC_ArrowProjectile.js` v0.3.1

The existing contract remains unchanged: ten projectiles release in waves of 3 / 3 / 4 after Slot 3 animation frames 11 / 12 / 13; valid enemies are assigned round-robin at each wave; each valid projectile impact applies one per-arrow damage event and one popup. Mana and cooldown still commit once for the entire skill.

The landing points now form a deterministic golden-angle pattern inside an ellipse around each assigned enemy. The ellipse scales from the enemy's battlefield footprint:
- Horizontal radius: 34% of enemy width, clamped to 20–58 pixels.
- Vertical radius: 32% of enemy height, clamped to 16–44 pixels.
- The radius progression fills the impact area from the inside outward for each target independently.

The projectile still belongs to its assigned enemy. The scattered endpoint is a visual impact position; it does not retarget or split damage to another enemy. If the assigned enemy becomes invalid before impact, the arrow is discarded without damage, as before. Break Arrow remains a frame-15 straight projectile; normal Archer arrows remain frame-20 homing projectiles.

## All Actors — ordinary hit-stun / stagger immunity

**Plugin:** `CC_Prototype.js` v0.9.9.93

Ordinary enemy hits continue to apply HP damage and the existing Guard mitigation, but no longer:
- Set the Actor's `_ccHitStunTimer`.
- Lock movement / attacks / skill use through the ordinary hit-stun path.
- Trigger the nonlethal damage-flinch animation.

This applies equally to melee and ranged Actors. The previous behavior—ranged Actors staggered on every successful hit while melee Actors staggered after a five-hit immunity cycle—has been removed.

Lethal hits still trigger the existing death animation. Existing damage popups, damage values, Guard mitigation, defeat checks and status / buff / debuff processing are unchanged.

### Opt-in enemy control effects

Enemy actions can explicitly opt into interruption using seconds-based durations:

- `stunDuration`: apply the shared Actor action-lock timer for this duration.
- `staggerDuration`: apply the same action-lock timer for this duration.
- When both are supplied, the longer duration is used.
- Boolean `stun: true` or `stagger: true` uses the current 0.42-second default.
- Positive values are clamped to a maximum of 5 seconds.

Enemy objects can configure:
- `attackControlEffects`: fallback for their attack actions.
- `basicAttackControlEffects`: override for their single/basic attack.
- `telegraphControlEffects`: override for their telegraphed attack.
- `skillControlEffects`: override that an enemy skill executor can retrieve through `getEnemyAttackControlEffects(enemy, "skill")`.

An enemy skill can also pass a per-action context to `damagePlayer`:
```js
this.damagePlayer(targetActor, damage, {
    sourceEnemy: enemy,
    sourceType: "skill",
    actionId: skillId,
    controlEffects: {
        stunDuration: 0.8
    }
});
```

Telegraphed attacks copy their normalized control effects when the wind-up begins. Changing an enemy's configuration after the telegraph appears does not retroactively alter that pending attack. A specific action-level property overrides the enemy-wide fallback. Existing enemy definitions are initialized with no control effects, so no current enemy gains stun / stagger automatically.

## Validation

- JavaScript syntax parse: **PASS** — `CC_Prototype.js` v0.9.9.93 and `CC_ArrowProjectile.js` v0.3.1.
- Combat-state harness: **PASS** — ordinary ranged and melee damage both reduce HP without hit-stun / damage-flinch; explicit stun and stagger still interrupt; telegraph effects are snapshotted; lethal damage remains lethal.
- Arrow Rain harness: **PASS** — 3 / 3 / 4 release, ten projectiles, five assignments per target in a two-target test, distinct footprint-scaled impact points, ten individual ARROW RAIN damage / popup calls.
- Existing Break Arrow, basic-arrow and complete battle behavior: verify in RPG Maker MZ using the checklist.
- Actual RPG Maker MZ 1.8.0 playtest: **PENDING**.

## Installation scope

Replace only:
- Plugin #1 — `CC_Prototype.js` v0.9.9.93.
- Plugin #10 — `CC_ArrowProjectile.js` v0.3.1.

Keep plugin positions #1–#18 and the existing #9 Actor Animation / #18 Actor Skill Execution versions unchanged.
