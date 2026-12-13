# CC_ActorAnimation v0.9.1 — Atlas loading, cache and validation improvements

Branch: `checkpoint/0.9.9.35`  
Core plugin: `CC_Prototype.js v0.9.9.37` (unchanged)  
Animation add-on: `CC_ActorAnimation.js v0.9.1`  
Profile manifest: `CC_AnimationProfiles.json` schema v2 (unchanged)  
Engine target: RPG Maker MZ 1.8.0  
Status: JavaScript syntax and synthetic checks passed; RPG Maker MZ regression playtest pending.

## Goals

Improve the reliability and memory behavior of the existing actor animation runtime without changing combat behavior, manifest schema, actor calibration or artwork.

## Changes

### Idle-first profile calibration and waiter cleanup

- The idle atlas is treated as a profile calibration asset. It establishes display scale and the first visible idle-frame grounding reference before non-idle action atlases can be compacted.
- If an actor changes state while idle is loading, the idle load is allowed to complete as a calibration task even after that actor stops waiting for it.
- Requests detach their waiter from obsolete sheets. Unused queued requests are removed; already-started stale loads are allowed to finish but are not compacted unless still needed.
- If the idle sheet cannot load, the loader can fall back to establishing scale from a subsequent valid action sheet.

### Batched alpha-bound analysis

- Replaced 30 per-cell readbacks with one half-resolution readback of the complete 6×5 atlas.
- Each cell is still scanned independently with the same alpha threshold and six-source-pixel padding.
- Crop positions, pivot offsets, compact cell size, frame order and source-facing behavior are unchanged.
- The temporary sampled buffer is 1620×1600 RGBA (about 10.37 MB decimal) for one atlas at a time.

### Compact-atlas LRU cache

- Added a 48 MiB soft cache budget based on compact bitmap dimensions at four bytes per pixel.
- Atlases referenced by a live actor sprite are pinned and cannot be evicted while displayed.
- When the budget is exceeded, least-recently-used unreferenced atlases are destroyed first.
- Old quality atlases remain pinned until a replacement is ready; scene termination clears the sprite reference and releases its cache reference.
- The budget may be exceeded temporarily when active sprites alone hold more than 48 MiB.

### Runtime allocation and manifest validation

- Attack-timer snapshots now use the existing actor animation object instead of allocating a new `Map` each time the core updates player attacks.
- Profile asset roots are constrained to a single safe folder below `img/actor-animations/`.
- Facing values and anchor types (`ground` / `shadow`) are validated.
- Display bounds must be finite and positive.
- Skill profiles must declare exactly three skill sheets.
- `frameArtOffsetYByState` is checked for supported state names, frame indices 0–29 and finite numeric offsets.

## Preserved configuration

The existing `CC_AnimationProfiles.json` file is unchanged. Schema remains v2. Rino and Saren retain their current pivot, art offset, facing, frame-rate and grounding values. Saren still has no attack-specific reference.

No core plugin, battle formula, projectile behavior, actor atlas or plugin load-order change is included.

## Validation completed

- Plugin JavaScript parses successfully.
- Manifest JSON parses and remains schema v2.
- All declared Rino and Saren clip names match the PNG files in their corresponding asset folders.
- Synthetic alpha-bound tests passed for cells 0 and 29, including edge cropping and the full-frame fallback.
- Isolated cache tests passed: LRU eviction removes an unused texture, protects a referenced texture, and releases references correctly.

## RPG Maker MZ 1.8.0 regression playtest still required

- Load Rino and Saren together and confirm their scale and ground alignment are unchanged.
- Trigger an attack or skill immediately after battle starts to exercise idle-first calibration.
- Switch states rapidly while an atlas is loading.
- Change Animation Quality while actors are active; confirm the old texture remains visible until replacement.
- Exercise multiple skills and return to previously used actions to test cache reuse and eviction.
- Terminate and restart battle; check for blank sprites, missing textures, console errors or retained guide sprites.
- Recheck Rino's attack-frame-20 projectile timing, Saren's 30 FPS melee animation, selection / dragging, damage / death / result animations and boss melee spacing.
