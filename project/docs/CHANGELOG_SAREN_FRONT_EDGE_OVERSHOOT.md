# Saren front-edge overshoot guard — v0.9.9.44

## Problem

Saren could occasionally continue toward a clamped pursuit destination after an enemy advanced close to the base. The clamped X could then lie behind the enemy's front edge. Persistent horizontal corrections from ally-collision resolution could also shift her final destination behind the target even when the original approach point was valid.

## Changes

- Added a final Warrior pursuit-X resolver that runs after the normal approach point and persistent collision correction are combined.
- Constrain Saren's corrected destination to the interval between the enemy's base-facing edge plus the required gap and the battlefield's maximum legal approach X.
- If that interval no longer exists because the enemy has advanced too far toward the base, keep Saren at her current X rather than sending her toward a clamped point behind the enemy.
- Use the resolver for manual focus movement, Auto Battle pursuit, and boss approach-point planning / collision coordination.
- Non-Warrior rear-side approach behavior is unchanged. Enemy contact distance, attack cadence, skill logic, animation, plugin order, and Saren's target-selection rules are unchanged.

## Validation

- JavaScript syntax compilation passed before commit.
- Source-path checks confirm the resolver is used by manual pursuit, live Auto Battle pursuit, Auto Battle target planning, manual reservation planning, and boss approach calculations.
- This is a source candidate only. Runtime playtesting in RPG Maker MZ 1.8.0 is pending.
