# 0.9.9.128 — Shizuru KNIGHT Auto Battle alternate-target fallback

**Branch:** `feature/rpgmaker-class-role-integration`  
**Core plugin:** `CC_Prototype.js` v0.9.9.128  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** JavaScript syntax validation passed. Partial user MZ feedback received on 2026-12-28: behavior is better; detailed acceptance and regression checks remain pending.

## Problem

During Auto Battle, Saren / WARRIOR and Shizuru / KNIGHT can be assigned to the same regular enemy. Saren retains her front-side approach. Shizuru may be assigned the opposite approach, but the obstacle-aware waypoint solver can return her current position when neither bypass lane is available. The Auto Battle planner still treats her existing pursuit as committed, so she can remain stationary instead of selecting another useful target.

## Correction

- Add progress tracking for KNIGHT Auto Battle pursuit. It is evaluated only while the unit is eligible for automatic movement.
- Treat a route that returns the current position while the enemy remains out of strike range as a blocked pursuit. Also detect a longer no-movement stall when a waypoint exists but the Actor still makes no progress.
- Treat an in-range KNIGHT whose basic attack is prevented by the existing ally-body overlap gate as a blocked engagement, rather than considering strike range alone sufficient progress.
- After 0.80 seconds on an explicitly blocked route, or 1.50 seconds without movement progress, search for another reachable regular enemy.
- Prefer unclaimed enemies and prefer an enemy other than Saren's current target. If Shizuru is blocked on the same enemy as Saren, that shared target is not selected as her alternative.
- Validate the candidate's approach point and waypoint segment through the existing obstacle-aware route solver. In the player formation area, reject a destination that overlaps another living ally's current footprint.
- Retain the abandoned target in a retry stack and suppress it while Shizuru pursues the alternate. This prevents her from switching repeatedly between the same inaccessible targets.
- When the alternate target is defeated or becomes invalid, restore the most recent still-living previous target. If no alternate is available, keep the current target and retry route selection periodically; normal movement resumes if the route opens.
- Keep target changes out of manual focus orders, action / skill / damage locks, hit recovery, AoE evasion, drag control and manual movement overrides.
- Keep Saren's WARRIOR front-side / minimum-gap behavior unchanged. Preserve the dedicated boss melee spacing planner; this fallback selects non-boss alternate enemies.

## Preserved behavior

No changes to damage, strike range, attack cadence, skill execution, animation timing, Mana, cooldowns, enemy movement, manual focus priority or Plugin Manager order. The fallback applies to KNIGHT Auto Battle pursuit only.

## Validation

**Partial MZ feedback — 2026-12-28:** The user tested the updated build and reported that the behavior is better. This confirms improvement, not full acceptance. The detailed target fallback, target retention / restoration, no-alternative retry, manual-focus guards, action locks, Saren preservation, boss behavior and regression checklist remain open.

- Full `CC_Prototype.js` source passes V8 syntax compilation.
- Source inspection confirms the fallback runs inside the Auto Battle movement pass after action / drag / override / AoE-evasion guards and before the boss-hold movement exit.
- Manual focus assignment clears the automatic fallback state.
- Actual RPG Maker MZ 1.8.0 testing remains pending. Follow [the dedicated playtest checklist](PLAYTEST_KNIGHT_AUTO_PURSUIT_FALLBACK_0.9.9.128.md).
