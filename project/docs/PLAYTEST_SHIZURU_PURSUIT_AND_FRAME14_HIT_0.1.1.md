# Playtest — Shizuru / KNIGHT pursuit stop distance and frame-14 hit 0.1.1

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Status:** Source syntax / JSON / focused geometry tests pass; in-engine playtest pending.

## Install

- [ ] Replace plugin #1 `CC_Prototype.js` with v0.9.9.115.
- [ ] Replace `data/CC_AnimationProfiles.json` with the updated profile manifest.
- [ ] Keep `CC_ActorAnimation.js` at v0.9.1.13 or later with the generic attack-hit-frame support.
- [ ] Keep `CC_DatabaseBridge.js` at v0.8.19 and confirm `KnightActorId = 3`.
- [ ] Keep the existing plugin order and all other plugin parameters unchanged.

## KNIGHT pursuit and strike range

- [ ] When Shizuru is assigned a valid Goblin target at a 46px body gap, she continues moving closer instead of holding at the old stopping point.
- [ ] The computed approach point settles at or inside 40px body gap for the default 42px strike limit.
- [ ] Basic-attack damage is not applied while the measured body gap is greater than 42px.
- [ ] Shizuru performs the basic attack once she is within the 42px body-gap limit.
- [ ] Auto Battle and manual focus both use the corrected approach point and the same attack-distance calculation.
- [ ] The 180px value remains the engagement / pursuit radius; the range overlay continues to show the separate HIT GAP and ENGAGE values.
- [ ] KNIGHT retains its existing obstacle-aware route, legal side assignment, lane alignment and target-retention behavior.

## Frame-14 basic-attack hit

- [ ] Shizuru's normal attack animation plays once at 30 FPS.
- [ ] No HP loss or damage popup occurs before the 14th attack frame becomes visible.
- [ ] The HP change and damage popup occur on the update that displays attack frame 14.
- [ ] The attack animation completes normally and returns to idle.
- [ ] Incoming damage, hit-stun, lethal damage and death behavior remain functional.

## Regression

- [ ] Saren / WARRIOR pursuit position, front-side restriction, minimum body-gap check and frame-12 hit timing are unchanged.
- [ ] Rino / ARCHER attack timing, Break Arrow, Concentration and Arrow Rain are unchanged.
- [ ] Shizuru idle, run, skills, damage, death and victory clips retain their existing assets, facing and pivot.
- [ ] No changes to Shizuru's planned skill effects, Mana costs, cooldowns, healing, barriers or balance.
- [ ] No duplicate plugin instances or plugin-order changes.

## Result

- [ ] Auto Battle pursuit test passed in RPG Maker MZ 1.8.0.
- [ ] Manual target-focus test passed in RPG Maker MZ 1.8.0.
- [ ] Frame-14 damage / popup timing visually confirmed.
- [ ] Rino and Saren regression checks passed.
- [ ] Any remaining discrepancy documented before closing the checklist.
