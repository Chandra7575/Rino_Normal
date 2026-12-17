# WARRIOR-priority ally collision separation — v0.9.9.72

**Branch:** `checkpoint/0.9.9.35`  
**Parent checkpoint:** `532017bac6a6bf633fb9c1a17d227846557381d2`  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Status:** Source candidate; RPG Maker MZ Playtest required.

## User-reported behavior

- Saren / WARRIOR attacked correctly under manual targeting.
- Under Auto Battle, Saren could attack the boss but not normal enemies.
- F8 showed Saren had an Auto target (Goblin), was front-side, stationary and inside her 42px strike range.
- The basic-attack gate reported an overlapping ally.

## Runtime root cause confirmed

The user-provided F8 diagnostics identified Gale / KNIGHT as the overlapping ally. Both Saren and Gale were pursuing the same Goblin, neither was action-locked, and both were classified as collision anchors.

The collision solver used `usesObstacleAwareMeleePursuit()` for its Warrior-anchor predicate. That function includes both WARRIOR and KNIGHT. The solver therefore treated both units as immovable anchors and skipped their overlapping pair. The separate attack-overlap safety gate then kept Saren's basic attack queued.

See `docs/BUG_NOTE_SAREN_AUTO_NORMAL_ENEMY_ATTACK.md` for the full runtime measurements and investigation history.

## Change

### `CC_Prototype.js` — v0.9.9.72

- Restrict the pursuit collision-anchor classification to melee WARRIOR units with a valid manual / Auto pursuit target.
- A pursuing KNIGHT is no longer treated as an immovable Warrior anchor.
- When Gale / KNIGHT overlaps Saren / WARRIOR and neither is truly action-locked, the existing collision solver displaces the KNIGHT.
- Keep the collision correction in the KNIGHT's existing regular-pursuit offset, so its assigned target and navigation point remain persistent.
- Preserve genuine action locks: an unfinished attack / skill / damage action still prevents that actor from being displaced.
- Add a 0.5px clearance margin only when separating an anchored and non-anchored pair, avoiding strict-threshold floating-point residue.
- Retain the basic-attack and offensive-skill overlap guards. Actors still cannot begin a new attack while their body overlaps another living ally.
- Do not change target selection, front-side checks, strike range, boss target assignment, or the single-enemy-per-cell rule.

## Validation performed

- Full `CC_Prototype.js` JavaScript syntax parse passed.
- Extracted and executed the actual `resolveAllyCollisions()` method against the supplied Saren / Gale overlap geometry.
- Both player-array iteration orders were tested; the pair separated beyond the strict horizontal / vertical overlap condition.
- Gale's collision correction was stored in her regular-pursuit Y offset.
- A separate action-lock test confirmed that a genuinely action-locked Gale is not displaced.
- These source-level tests do not replace RPG Maker MZ 1.8.0 runtime playtesting.

## RPG Maker MZ Playtest

1. Replace only `CC_Prototype.js` with v0.9.9.72. Keep plugin order and the optional Actor Animation add-on unchanged.
2. Test Saren and Gale pursuing the same normal enemy under Auto Battle. Confirm Gale is displaced rather than remaining stacked on Saren.
3. Confirm Saren resumes basic attacks after overlap clears, and Gale continues pursuing the Goblin without oscillating or losing her target.
4. Repeat with a boss encounter and manual Saren targeting.
5. Confirm genuinely action-locked actors remain stationary during their one-shot action and the overlap guard still prevents stacked attacks.
6. Regression-test Knight-only pursuit, Rino / ARCHER, Mage, enemy collision, and the single-enemy-per-cell rule.

## Restore point

- `project/backups/CC_Prototype_v0.9.9.71.js` is an exact copy of the core source at parent checkpoint `532017bac6a6bf633fb9c1a17d227846557381d2`, before the v0.9.9.72 collision-priority change.
