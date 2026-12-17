# WARRIOR front-approach attack range and animation version audit — v0.9.9.70

**Branch:** `checkpoint/0.9.9.35`  
**Parent checkpoint:** `d87dccab1a6b92a5e51214882302bc4b95e4777f` (v0.9.9.69)  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Status:** Source candidate; RPG Maker MZ Playtest required.

## User-reported symptoms

1. Priscilla / WARRIOR reached an enemy's front side but did not perform basic attacks.
2. Rook / KNIGHT had no visible database character graphic.

## Root cause: WARRIOR stopping distance

The attack diagnostic showed that Priscilla had a valid Auto Battle pursuit target and was not action-locked, but her waypoint became her current position. The approach target had stopped at the movement standoff rather than inside her basic strike range.

The two calculations used different enemy-width measurements:

- Front approach placement used the enemy's half-width (50% of its logical footprint).
- Combat body-gap used 44% of the same footprint.
- At the baseline 197.33px cell width, that mismatch adds about 11.84px to the actual body gap.
- The previous 34px movement standoff therefore produced about 45.84px of body gap, outside the default 42px WARRIOR strike range.

## Changes

### `CC_Prototype.js` — v0.9.9.70

- Added a shared `warriorFrontApproachGapPx()` calculation that accounts for the 0.50-versus-0.44 enemy-width measurement difference.
- Derive the preferred approach gap from the battlefield cell width, then clamp it against the configured basic strike range and the minimum safe body gap.
- Use the same WARRIOR-specific standoff in both `meleePursuitTargetX()` and `meleePursuitTargetXForUnit()`.
- Apply automatically to regular-enemy and boss positioning, including Auto Battle and manual focus paths that share those helpers.
- Preserve non-WARRIOR melee standoff, WARRIOR front-side-only targeting, the existing minimum gap, the 42px default strike range, and the wider 185px engagement / pursuit range.

At the 1280×720 baseline with a 197.33px cell and standard enemy footprint, the approach standoff resolves to 26px. The measured body gap is about 37.84px, inside the 42px strike range and above the 24px maximum configured minimum-gap threshold.

### `CC_ActorAnimation.js` — v0.9.1.6

- Corrected the public `CC_ActorAnimation.version` value. The plugin metadata and installed log reported v0.9.1.5, but the exported runtime object still reported v0.9.1.2.
- The plugin metadata, help header, install log, and runtime version now consistently report v0.9.1.6.
- No profile mapping, actor IDs, atlas definitions, action timing, or animation behavior was changed.

## Related code audit

- Rechecked the canonical WARRIOR pursuit order, Auto Battle assignment, front-side constraint, target-point calculation, obstacle waypoint, final movement-segment guard, strike-distance calculation, action lock, and basic-attack resolver.
- The target and movement diagnostics showed no obstacle blocking Priscilla's next step; the issue was the attackability mismatch at the stopping point.
- The exported animation version mismatch was a separate confirmed diagnostics defect and is corrected in v0.9.1.6.
- Rook's missing sprite remains a local database configuration issue: the console reports `KnightActorId=0`. This repository does not contain the local `Actors.json` / Plugin Manager settings, so no Actor ID or character-sheet filename was guessed or assigned.

## Validation performed

- JavaScript syntax compilation passed for both updated plugins using the JavaScript runtime parser.
- Static checks confirm both front-target helpers use the same WARRIOR-specific gap calculation.
- Baseline geometry check confirms the selected standoff yields a body gap below 42px and above the minimum no-contact threshold.
- Static checks confirm the exported animation runtime version matches its plugin metadata / install log version.
- No MZ runtime behavior can be certified by source parsing alone; an RPG Maker MZ 1.8.0 Playtest remains required.

## RPG Maker MZ Playtest

1. Replace `CC_Prototype.js` and `CC_ActorAnimation.js`; keep the current plugin order.
2. Run a normal wave with Auto Battle enabled. Priscilla should approach the assigned Goblin / Crow front edge and begin attacking once the measured body gap enters her 42px strike range.
3. Repeat with a boss and with a manual focus target. Confirm she remains on the base-facing side and does not cross through the enemy.
4. Confirm normal melee KNIGHT behavior and ARCHER / MAGE firing positions are unchanged.
5. In the Playtest console, `CC_ActorAnimation.version` should report `0.9.1.6`.
6. Rook still requires a valid `KnightActorId` and a database Character Image whose PNG exists in `img/characters/`. Set these in the local RPG Maker project; do not map KNIGHT to Saren's animation profile.

## Restore points

- `project/backups/CC_Prototype_v0.9.9.68.js`: exact core source from parent v0.9.9.69 before the approach-distance correction.
- `project/backups/CC_ActorAnimation_v0.9.1.5.js`: exact animation add-on before correcting the exported version value.
