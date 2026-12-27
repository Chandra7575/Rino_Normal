# Playtest — Ally collision boundary in enemy field 0.1.0

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Plugin:** `CC_Prototype.js` v0.9.9.116  
**Status:** User-confirmed fix for the reported Shizuru ally-collision behavior in RPG Maker MZ 1.8.0 on 2026-12-27; full regression checklist remains in progress.

## Install

- [ ] Replace `project/js/plugins/CC_Prototype.js` with v0.9.9.116.
- [ ] Keep the existing plugin order and all other plugin versions / parameters unchanged.
- [ ] Do not install the experimental Shizuru all-clips fixed-cell animation build; this fix does not require animation changes.

## Primary Shizuru reproduction

- [ ] Deploy Shizuru / KNIGHT together with Saren / WARRIOR and at least one additional ally.
- [ ] Enable Auto Battle and let Shizuru pursue a regular enemy while Saren is already engaged.
- [x] Confirm Shizuru crosses the divider without being pushed into an unintended upper or lower lane by an ally already in the enemy field.
- [x] Confirm Shizuru reaches the assigned target and begins attacking at the existing strike threshold.
- [ ] Repeat with Shizuru manually focused on a regular enemy.
- [ ] Repeat with Shizuru crossing the divider while another ally remains in the player formation area.

## Collision boundary

- [ ] Two allies crossing paths inside the player formation area still separate instead of occupying the same space.
- [ ] An ally still in the player formation area is not pushed around by an ally that has entered the enemy field.
- [ ] Two allies already in the enemy field can visually overlap without being shoved apart or repeatedly changing lanes.
- [ ] Crossing the divider clears a previously accumulated regular-pursuit sidestep and the ally realigns to its assigned target.
- [ ] No repeated vertical jitter occurs at or just beyond the divider.

## Combat action gates

- [ ] Basic attacks can begin when an ally overlaps another ally in the enemy field.
- [ ] Non-KNIGHT offensive skills can begin under the same condition, provided their normal target / range / cooldown / Mana checks pass; the existing KNIGHT exemption remains unchanged.
- [ ] Queued offensive skills do not remain in POSITION solely because another ally is overlapping in the enemy field.
- [ ] Knight defensive Guard remains available under its existing rules.
- [ ] Actual enemy body collision, obstacle routing, strike range, damage and attack cadence remain unchanged.

## Regression

- [ ] Saren retains her assigned target and base-facing / front-side restriction.
- [ ] Saren does not move around the rear of an enemy or lose her existing pursuit behavior.
- [ ] Boss melee target-slot spacing still separates multiple allies assigned to the same boss.
- [ ] Rino / ARCHER and other ranged allies retain their existing firing positions and attack behavior.
- [ ] Manual target orders and Auto Battle both behave consistently.
- [ ] Death animations, target defeat, retargeting, and return-to-formation behavior remain functional.
- [ ] No console errors or NaN positions appear during the test.

## Result

- [ ] Shizuru + Saren + one additional ally test passed.
- [ ] Full-party simultaneous attack test passed.
- [ ] Manual focus test passed.
- [ ] Auto Battle test passed.
- [ ] Boss regression passed.
- [ ] Any remaining issue recorded with a screenshot / diagnostics before further changes.

## User confirmation

The user reported “its perfect!” after testing the updated build. This confirms that the originally reported Shizuru movement / attacking problem is resolved. It does not mark every additional collision, boss, skill-queue or full-party regression checkbox as passed.
