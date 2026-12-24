# Changelog — Battle VFX constant-rate tint fade v0.8.2

**Date:** 2026-12-24  
**Engine target:** RPG Maker MZ 1.8.0  
**Plugin:** CC_BattleVFX.js v0.8.2  
**Branch:** feature/rpgmaker-class-role-integration

## User feedback

The shared Slot 3 battlefield tint still felt abrupt and uncomfortable after its fade-out had already been extended to one second. The previous smoothstep alpha curve was therefore not sufficient.

## Changes

- The `sceneDim` overlay now fades out with a constant-rate linear alpha decrease. The separate `screenFlash` and `ultimatePulse` retain their eased curves.
- Reduced the shared battlefield dim's peak opacity from 0.14 to 0.08.
- Updated the shared `ultimate_activation` preset to an 18-tick fade-in, 18-tick hold and 120-tick (2.00-second) fade-out. Total lifetime is 156 scene ticks (about 2.60 seconds at 60 updates per second).
- Kept the fade-out endpoint clamped to zero on the final update before the overlay sprite is removed.
- Bumped `CC_BattleVFX.js` from v0.8.1 to v0.8.2; the preset data and install / engine / playtest documents are synchronized.

## Unchanged behavior

No changes to Slot 3 routing, Saren's custom orb / starburst / cleave / shockwave, visible animation event frames, damage formula, target selection, AoE, Mana, cooldown, source pulse, warm-white flash, Fire Slash or Arrow Rain projectile behavior.

## Validation boundary

Source checks cover JavaScript syntax / structure, preset JSON parsing, timing and opacity bounds, the linear fade's monotonicity and exact zero endpoint, and plugin / documentation version alignment. Actual RPG Maker MZ 1.8.0 visual comfort retesting remains pending; source-level validation cannot confirm how the tint feels on the user's display.
