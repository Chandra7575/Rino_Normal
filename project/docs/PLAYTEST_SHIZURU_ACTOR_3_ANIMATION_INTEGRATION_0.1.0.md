# Playtest — Shizuru / Actor 3 animation integration 0.1.0

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Status:** Source integration complete; MZ visual test pending.

## Install

- [ ] Copy all files under `project/img/actor-animations/actor_03/` to `img/actor-animations/actor_03/`.
- [ ] Replace `CC_ActorAnimation.js` with v0.9.1.13.
- [ ] Keep `CC_DatabaseBridge.js` at v0.8.19 (Shizuru / KNIGHT Actor mapping and attack range).
- [ ] Replace `CC_AnimationProfiles.json`.
- [ ] Replace `Actors.json`.
- [ ] In Plugin Manager, set `KnightActorId = 3` and keep `CC_ActorAnimation` enabled after `CC_BuffDebuff` as optional plugin 9.
- [ ] Confirm there are no duplicate enabled copies of either plugin.

## Actor identity / profile

- [ ] Actor 3 displays the name Shizuru.
- [ ] Actor 3 uses the Knight class and resolves the KNIGHT tactical archetype.
- [ ] Basic attacks do not connect until the 42px body-gap strike threshold is reached; the 180px value is only the engagement / pursuit radius.
- [ ] KNIGHT uses the same body-gap distance for free, manual-focus and Auto Battle target states, without inheriting WARRIOR-only front-side restrictions.
- [ ] Note that face portrait / small character-sheet art are still the existing database `Actor1` placeholders; these assets were not part of this battle-animation integration.
- [ ] Diagnostics report animation manifest state ready and include Shizuru / Actor 3 / KNIGHT mapping.
- [ ] The selected profile remains Shizuru if the Actor Class is changed later, because animation ownership is by database Actor ID.

## Animation clips

- [ ] Idle loops at 10 FPS.
- [ ] Run loops at 20 FPS and faces the direction of horizontal movement.
- [ ] Normal attack plays once at 30 FPS.
- [ ] Shizuru's normal-attack damage and damage popup occur on attack frame 14.
- [ ] Slot 1 plays `actor_03_skill0` at 20 FPS.
- [ ] Slot 2 plays `actor_03_skill1` at 20 FPS.
- [ ] Slot 3 plays `actor_03_skill2` at 20 FPS.
- [ ] Damage plays at 20 FPS without breaking existing damage / hit-stun behavior.
- [ ] Death plays at 15 FPS, holds the final pose and fades using the shared runtime.
- [ ] Victory plays the result sheet at 20 FPS and holds its final frame.

## Wider Slot 3 atlas

- [ ] Slot 3 loads without a missing/failed bitmap warning.
- [ ] All six columns are displayed in sequence; no cells are shifted or skipped.
- [ ] Wide cells do not clip the sprite or cause it to jump horizontally.
- [ ] The pivot remains visually stable relative to the feet / ground shadow.
- [ ] Slot 3 does not change Shizuru's apparent display scale compared with idle or other skills.
- [ ] Animation Quality Low / Medium / High continues to preserve the same visible scale.

## Regression

- [ ] Rino idle, run, attack, Break Arrow, Concentration, Arrow Rain, damage, death and victory are unchanged.
- [ ] Saren idle, run, attack, all three skills, damage, death and victory are unchanged.
- [ ] Rino / Saren facing, alignment, selection, dragging, projectiles, damage popups and UI are unchanged.
- [ ] No animation plugin load-order changes or duplicate plugin instances.

## Playtest result

- [ ] Source / schema checks reviewed.
- [ ] RPG Maker MZ 1.8.0 visual test completed by user.
- [ ] Any pivot / offset / display-size adjustments documented before closing this checklist.

**Important:** The Shizuru skill effects and balance are not part of this animation integration and must be tested in their own feature milestone.
