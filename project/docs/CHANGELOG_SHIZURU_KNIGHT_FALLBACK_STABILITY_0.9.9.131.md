# Changelog — Shizuru KNIGHT fallback stability 0.9.9.131

**Date:** 2026-12-28  
**Target:** RPG Maker MZ 1.8.0  
**Status:** Shizuru fallback vibration fix confirmed in MZ on 2026-12-28; broader fallback regression pending.  
**File:** `project/js/plugins/CC_Prototype.js`

## Problem

When Shizuru / KNIGHT overlapped another ally while pursuing a regular enemy, the ally-collision resolver could push her vertically by the full body-clearance distance. The pursuit offset that recorded the correction was capped at 1.5 times her 54px collision half-height (81px). Two animated allies can require approximately 110px of vertical clearance, so the capped target could pull Shizuru back into the same overlap on the next movement update. The resolver then pushed her away again, producing the visible up/down vibration.

The automatic alternate-target search also excluded bosses, even though the boss planner already supports multiple collision-spaced melee attackers.

## Change

- Preserve the complete vertical displacement recorded by ally-collision resolution. Its safety cap now uses the battlefield's vertical span rather than an actor-size value that could be smaller than the required separation. `meleePursuitTargetYForUnit()` continues to clamp the resulting movement target to legal battlefield bounds.
- Allow Shizuru's automatic fallback search to evaluate the active boss.
- Validate a boss fallback by temporarily probing the existing `assignBossMeleePursuit()` slot planner with every other living ally treated as a fixed blocker. This avoids selecting a boss based only on distance or choosing an occupied approach point.
- Restore every temporarily changed Actor field after the candidate probe, including when the probe finds no safe slot.
- Prefer reachable ordinary enemies over bosses. The boss is the last-resort target when no ordinary alternate has a valid route; a boss already being engaged by Saren remains eligible if its approach slot is safe.
- Carry the selected boss row, side and horizontal offset into the fallback order, and request an immediate Auto Battle replan after switching to the boss.
- Preserve the existing fallback retry stack, target suppression, manual-focus behavior, Saren front-side restriction, boss spacing, and ordinary enemy route planner.

## Validation

- Full `CC_Prototype.js` source passes V8 syntax compilation.
- Extracted `knightAutoBossPursuitRouteCandidate()` harness returns a planner-selected boss approach point and restores the Actor's previous pursuit fields.
- The no-safe-slot harness returns no candidate and also restores temporary Actor state.
- Extracted fallback-selection harness prefers a reachable ordinary enemy over a boss, then selects the boss when it is the only reachable candidate.
- Static check confirms the vertical pursuit offset is no longer capped at 1.5 times the Actor half-height.
- On 2026-12-28, the user confirmed in RPG Maker MZ 1.8.0 that the Shizuru up/down fallback vibration is fixed. This confirms the collision-offset correction in-engine. The remaining alternate-target / boss-fallback and broader regression checklist is still pending; source harnesses do not establish those behaviors.

## Installation boundary

Replace only plugin #1 `js/plugins/CC_Prototype.js` with v0.9.9.131. Plugins #2–#20, Plugin Manager order / parameters, database records, skill definitions, animation profiles, assets and save data are unchanged.
