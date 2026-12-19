# Saren reclassified as WARRIOR — v0.9.9.43 (playtest confirmed)

## Summary

Saren / Database Actor 2 is now mapped to the offensive WARRIOR tactical role rather than KNIGHT. This aligns her class label, basic combat identity, Power Slash skill, and AI role with her intended function as a melee damage dealer.

## Changes

- `CC_DatabaseBridge.js` v0.8.13 defaults `WarriorActorId = 2` and `KnightActorId = 0`. Knight remains available as a defensive role but has no database actor assigned until a future Knight character is added.
- `CC_AnimationProfiles.json` maps the Saren profile to WARRIOR / Actor 2. The nine `actor_02/` atlases, frame selection, FPS, facing, pivot, grounding, and visual offsets are unchanged.
- Saren now uses the WARRIOR Power Slash skill. KNIGHT retains Guard.
- WARRIOR inherits Saren's existing enemy-front-edge approach for regular enemies and bosses, including Auto Battle and manual focus.
- WARRIOR retains nearest-enemy continuation when a manually focused target dies or breaches. Explicitly clearing focus still returns the unit to formation.
- WARRIOR is prioritized ahead of KNIGHT in relevant melee planning order. Knight's Guard automation remains associated with the KNIGHT role.
- Existing normal-enemy body-clearance, pursuit offsets, boss spacing / anti-bump behavior, and single-enemy-per-cell rules are retained.

## Existing-project setup

RPG Maker MZ may retain old Plugin Manager parameter values. For this upgrade, manually set:

- `WarriorActorId = 2`
- `KnightActorId = 0`
- `ArcherActorId = 1`
- `MageActorId = 4`

Do not leave the old values (`WarriorActorId = 3` and `KnightActorId = 2`) in the saved Plugin Manager configuration, or Actor 2 and Saren's animation profile will remain attached to the wrong tactical role.

## Validation

- V8 syntax parsing passed for the updated JavaScript plugins.
- JSON parsing and targeted role / ID consistency checks passed for `CC_AnimationProfiles.json`.
- **User-confirmed working in RPG Maker MZ 1.8.0:** the Saren WARRIOR reclassification and updated Actor 2 role / animation mapping work in the actual project.
- The user confirmed the build is working after applying the updated Plugin Manager mapping. The earlier v0.9.9.42 enemy-contact adjustment remains in place; enemy pushing was previously reported as very rare.
