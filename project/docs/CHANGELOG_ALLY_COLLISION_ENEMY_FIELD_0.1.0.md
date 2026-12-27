# Changelog — Ally collision boundary between formation and enemy field 0.1.0

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Plugin:** `CC_Prototype.js` v0.9.9.116  
**Target:** RPG Maker MZ 1.8.0, 1280×720

## Problem and source diagnosis

- Ally-body collision was resolved across the entire battlefield, including allies that had already crossed the divider into the open enemy field.
- Action-locked allies acted as collision anchors. A pursuing ally such as Shizuru / KNIGHT could be pushed vertically or horizontally around that anchor.
- Those corrections could be persisted as regular melee pursuit offsets. The next Auto or manual pursuit update then used the displaced offset when calculating the target point, allowing the ally to keep approaching above or below its assigned target.
- The same overlap helper was also used by offensive-skill readiness / execution (for classes subject to the existing guard; KNIGHT remains exempt as before) and by basic-attack gating. Thus ally overlap could block combat actions independently of the movement collision resolver.

## Changes

- Added a shared enemy-combat-zone predicate based on the actual battlefield divider, `_layout.splitX`. An ally is in the enemy field when its logical root X is left of that divider.
- Ally-body separation now runs only when **both** allies remain in the player formation area. If either ally has crossed into the enemy field, that pair is not pushed apart.
- The overlap gate now ignores enemy-field allies both as the acting unit and as potential blockers. This prevents combat-space visual overlap from holding basic attacks or offensive skills.
- Regular melee pursuit collision offsets (X and Y) are reset to zero when a regular-target pursuer enters the enemy field. Auto and manual pursuit therefore use the assigned target's actual approach point instead of carrying a formation sidestep into combat.
- The correction recorder also refuses to persist regular pursuit offsets for enemy-field units as a defensive guard.
- The player formation still uses its existing ally collision separation. Enemy body collision / obstacle routing, enemy targeting, target-side assignment, strike eligibility, attack cadence, and damage timing are not modified.
- Boss-specific target-slot spacing remains separate and is retained. Saren's WARRIOR front-side rules remain intact; only collision-derived regular-pursuit offsets are cleared at the enemy-field boundary.

## Static review scope

Reviewed the relevant call paths in `CC_Prototype.js`:

- `resolveAllyCollisions()` and its sole scene-update call.
- `regularMeleePursuitOffsets()`, used by Auto and manual regular-enemy pursuit.
- All three `hasOverlappingAllyBody()` call sites: queued-skill readiness, offensive skill execution, and basic-attack gating.
- `bossPursuitTargetY()` / boss target-slot stabilization to avoid conflating boss-specific spacing with regular ally collision.
- The divider calculation in `createBackgroundLayer()`; the boundary uses the runtime `splitX`, not a hard-coded screen coordinate.

## Validation status

- Source edits were applied to the active feature branch.
- Focused source-path review completed. The user confirmed the Shizuru / ally collision issue is fixed in the RPG Maker MZ 1.8.0 playtest on 2026-12-27.
- The complete 532 KB plugin source compiles successfully in a V8 JavaScript parser.
- Focused tests executed against the extracted production methods: divider boundary (left / exact / right), clearing enemy-field pursuit offsets, preserving formation-side offsets, retaining formation collision separation, skipping enemy-field pair separation, and ignoring enemy-field allies in overlap gates. All passed.
- User playtest confirmation: the reported Shizuru movement / attacking issue is resolved in RPG Maker MZ 1.8.0 on 2026-12-27. The full regression matrix below remains open; the confirmation applies to the reported behavior, not every unchecked scenario.
- Use the accompanying playtest checklist before considering the fix confirmed.

## Files

- `project/js/plugins/CC_Prototype.js` — v0.9.9.116
- `project/docs/CHANGELOG_ALLY_COLLISION_ENEMY_FIELD_0.1.0.md`
- `project/docs/PLAYTEST_ALLY_COLLISION_ENEMY_FIELD_0.1.0.md`
