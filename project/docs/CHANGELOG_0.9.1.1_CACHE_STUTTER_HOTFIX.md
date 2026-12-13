# CC_ActorAnimation v0.9.1.1 — Atlas cache stutter hotfix

Branch: `checkpoint/0.9.9.35`  
Core plugin: `CC_Prototype.js v0.9.9.37` (unchanged)  
Animation add-on: `CC_ActorAnimation.js v0.9.1.1`  
Profile manifest: `CC_AnimationProfiles.json` schema v2 (unchanged)  
Engine target: RPG Maker MZ 1.8.0  
Status: Source syntax checks pass; user reported severe lag on v0.9.1 and needs to test this hotfix in MZ.

## Problem addressed

The v0.9.1 candidate introduced a 48 MiB least-recently-used compact-atlas cache. At Medium / High texture quality, or when many actor action sheets had been loaded, frequently reused idle, run, attack or skill atlases could be evicted. Returning to those actions then required another PNG decode and compact-atlas build. This can cause visible stutter when an animation state changes.

## Hotfix

- Removed the 48 MiB LRU eviction policy.
- Compact atlases remain cached for the lifetime of the plugin session, matching the previously working persistent-cache behavior.
- Removed cache-size scans and eviction work from animation frame application.
- Retained idle-first calibration, stale-waiter cleanup, batched alpha-bound analysis, strict manifest validation, and attack-timer allocation reduction.
- Kept schema v2 and all Rino / Saren profile values unchanged.

## Trade-off

This reduces repeated decode / compaction and action-switch stutter, but retains more compact texture memory for the session. Low remains the recommended initial quality for Android. Actual texture memory must be measured in the target runtime and on target devices.

## Validation completed

- Updated JavaScript parses.
- Plugin header and public runtime version report v0.9.1.1.
- No cache-budget constant or LRU eviction function remains.
- Persistent compact-atlas lookup and reuse remain in place.
- Existing manifest schema v2 and actor profile values are unchanged.

## RPG Maker MZ 1.8.0 test requested

1. Replace only `CC_ActorAnimation.js` with v0.9.1.1.
2. Keep the current `CC_AnimationProfiles.json` and actor folders unchanged.
3. Test Low quality first.
4. Check startup, immediate attack after battle start, idle / run transitions, repeated skills, damage / death / victory, and battle restart.
5. Confirm whether the severe lag is gone. If not, capture whether it occurs continuously, only during first-time sheet loading, or specifically when switching animations.

This is a hotfix candidate, not yet a user-confirmed runtime checkpoint.
