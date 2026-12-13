# Actor animation 0.7.1 — Rino fixed shadow pivot

**Branch:** `feature/animation-standard-v1`  
**Target:** RPG Maker MZ 1.8.0

## Changes

- Added per-profile source-cell pivot metadata to `CC_ActorAnimation.js`.
- Assigned Rino / ARCHER a fixed shadow pivot at **(270, 380)** in each 540×640 source cell.
- Changed alpha-trim crop metadata to measure each crop relative to the declared profile pivot.
- Kept the legacy cell-center / cell-bottom render origin as a separate compatibility correction. Rino's current art offsets, display scale, action FPS, attack sequence and projectile-release callback are unchanged.
- Left Saren's current baseline behavior and every combat-system plug-in unchanged.
- Exposed profile pivot metadata through `CC_ActorAnimation.actorPivots` for runtime inspection.

## Validation

- Source-level transformation and static checks completed before commit.
- **Not yet confirmed in RPG Maker MZ 1.8.0.** The coordinate (270, 380) is the first pilot value and requires an in-editor check against Rino's red base/shadow.
- Validate idle, movement, normal attack and arrow release, all three skills (including airborne motion), damage, death and victory.
- Compare Low / Medium / High quality and confirm the character's screen size and placement do not change.

## Non-changes

No atlas PNGs, Saren profile, attack timing, projectile timing, targeting, battle movement, stats, damage formulas, UI layers or plugin order were changed.
