# Playtest — Shizuru KNIGHT Auto Battle alternate-target fallback 0.9.9.128

**Date:** 2026-12-28  
**Target:** RPG Maker MZ 1.8.0  
**Status:** Partial MZ feedback received — user reports the Auto Battle behavior is better after this update. Detailed acceptance and regression checks remain pending.

## User playtest feedback

**2026-12-28 — Partial improvement confirmed:** After testing the updated build, the user reported that the behavior is better. This is a positive in-editor result, but it does not yet confirm every target-switching, retry, manual-focus, lock, boss-spacing or regression case below. Keep the remaining checklist open until those cases are individually verified.

## Installation

- [ ] Replace only plugin #1 `CC_Prototype.js` with v0.9.9.128.
- [ ] Keep all other plugin versions, Plugin Manager positions, database records, animation profiles, assets and save data unchanged.
- [ ] Confirm the console / source header reports `CC_Prototype.js` v0.9.9.128 with no startup error.

## Auto Battle — shared target and alternate selection

- [ ] Deploy Saren / WARRIOR and Shizuru / KNIGHT with Auto Battle ON; confirm both can initially pursue the same regular enemy.
- [ ] Give Shizuru a blocked approach while another living regular enemy has a clear route.
- [ ] Confirm she does not switch while she is still making normal movement progress toward her current target.
- [ ] Confirm a route that repeatedly resolves to her current position triggers an alternate-target search after the blocked-route threshold.
- [ ] Place Shizuru in strike range but maintain an ally-body overlap that prevents her basic attack from starting; confirm the blocked engagement can trigger the same alternate-target fallback after its threshold. Remove the overlap during the test and confirm she attacks normally when the current target becomes usable.
- [ ] Confirm the chosen alternative is reachable through the existing obstacle-aware waypoint solver and has a collision-safe approach point.
- [ ] When Saren is targeting the same enemy as Shizuru, confirm Shizuru prefers a different reachable enemy rather than continuing to wait for Saren's target.
- [ ] Confirm she retains the alternate target without rapidly switching between enemies.
- [ ] Defeat or invalidate the alternate target and confirm Shizuru restores the previous still-living target for a retry.
- [ ] If the restored target is still blocked, confirm she can select another reachable unblocked enemy.
- [ ] When no alternate enemy is reachable, confirm the current target is retained and route selection is retried periodically; if the original route opens, confirm movement resumes.

## Guards and regression

- [ ] Assign Shizuru an explicit manual focus target while Auto Battle is ON; confirm the automatic fallback never overrides it.
- [ ] Confirm there is no automatic target switching during attack / skill animation locks, damage reaction, hit recovery, AoE evasion, manual dragging or the three-second movement override.
- [ ] Confirm Saren remains on her existing front-side approach and does not inherit KNIGHT alternate-target behavior.
- [ ] Confirm normal boss melee assignment / spacing remains unchanged; this fallback does not select bosses as alternate targets.
- [ ] Confirm attack range, damage, attack cadence, skill behavior, Mana, cooldowns and animation timing are unchanged.
- [ ] Confirm Auto Battle OFF does not invoke the automatic fallback.
- [ ] Confirm no console errors, warnings, target-marker leaks or stale route state after target defeat / wave completion.

## Acceptance boundary

This checklist is separate from the previously confirmed boss anti-bump and Shizuru close-strike corrections. Do not mark the feature accepted from syntax validation alone; record the actual RPG Maker MZ 1.8.0 playtest result here.
