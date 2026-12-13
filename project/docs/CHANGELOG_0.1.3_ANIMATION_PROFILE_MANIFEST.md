# Actor animation 0.8.0 — data-driven actor profile manifest

**Branch:** `feature/animation-standard-v1`  
**Target:** RPG Maker MZ 1.8.0

## Changes

- Added `project/data/CC_AnimationProfiles.json` as the source of actor profile configuration.
- Moved Rino and Saren's asset folders, source-facing metadata, normalized pivots, art offsets, display bounds, clip sheets, playback FPS / loops / frame lists, Rino's per-frame anchoring mode, and Saren's attack reference frames into JSON.
- Replaced class-name profile selection with database Actor ID resolution. The manifest supplies default Actor IDs and roles; configured IDs from `CC_DatabaseBridge.actorIds` override the defaults.
- Changed texture-scale and crop-baseline caches to use stable `profileId` identity.
- Added manifest validation and a fallback to normal database character graphics if the file is missing or invalid.
- Kept the shared ally-facing Plugin Manager parameter and existing actor animation behavior.

## Compatibility / non-changes

- Stable plugin order is unchanged. `CC_ActorAnimation.js` remains optional plugin 9; `CC_ArrowProjectile.js` remains plugin 10.
- No changes to `CC_DatabaseBridge.js`, `CC_Prototype.js`, `CC_ArrowProjectile.js`, atlas PNGs, attack cadence, Rino's frame-20 projectile release, Saren's melee timing, or combat rules.
- This is an **actor-only manifest loader**. Animated enemy adapters and enemy mappings are not implemented yet.
- Copy `project/data/CC_AnimationProfiles.json` into the local game's `data/` folder.

## Validation

- JSON parse and schema checks passed.
- JavaScript syntax check passed.
- Actor ID resolution matches `unit.databaseActorId` from the existing Database Bridge and honors its configured Actor IDs.
- RPG Maker MZ 1.8.0 playtest is still required for manifest loading, simultaneous Rino / Saren, clips, quality settings, UI layering and projectile behavior.
