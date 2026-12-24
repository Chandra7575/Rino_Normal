# Changelog — Battle VFX symmetric smooth tint transition v0.8.3

**Date:** 2026-12-24  
**Engine target:** RPG Maker MZ 1.8.0  
**Plugin:** CC_BattleVFX.js v0.8.3  
**Branch:** feature/rpgmaker-class-role-integration

## Change

The shared `sceneDim` now uses smoothstep easing for both fade-in and fade-out. In visual terms, the battlefield gently darkens, holds briefly, then smoothly returns to normal brightness. This replaces the constant-rate linear fade-out introduced in v0.8.2.

## Preserved settings

- Peak opacity: 0.08.
- Fade-in: 18 scene ticks (about 0.30 seconds).
- Hold: 18 scene ticks (about 0.30 seconds).
- Fade-out: 120 scene ticks (about 2.00 seconds).
- Total duration: 156 scene ticks (about 2.60 seconds at 60 updates per second).
- The full-screen white flash remains removed from the shared Ultimate cue; the caster-attached source pulse remains.

The preset JSON is unchanged. No Actor animation frames, skill-specific effects, damage, targeting, AoE, Mana, cooldown or projectile behavior changed.

## Validation boundary

JavaScript syntax and the smoothstep alpha envelope were source-checked. Actual RPG Maker MZ 1.8.0 visual comfort retesting remains pending.


## Preset-only visibility follow-up

The user reported that the tint was no longer noticeable. The current preset's 0.08 peak opacity was too subtle. The preset now restores the prior 0.14 opacity and returns to the shorter 12-tick smooth fade-in, 12-tick hold and 60-tick smooth fade-out (1.00 second; 84 ticks total). Both fade directions continue to use the smoothstep renderer in v0.8.3. The shared full-screen white flash remains removed. No JavaScript change is required for this preset adjustment; deploy the updated `data/CC_BattleVFXPresets.json` only.
