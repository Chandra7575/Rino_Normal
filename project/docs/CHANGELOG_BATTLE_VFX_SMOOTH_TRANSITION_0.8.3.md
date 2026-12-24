# Changelog — Battle VFX symmetric smooth tint transition v0.8.3

**Date:** 2026-12-24  
**Engine target:** RPG Maker MZ 1.8.0  
**Plugin:** CC_BattleVFX.js v0.8.3  
**Branch:** feature/rpgmaker-class-role-integration

## Change

The shared `sceneDim` now uses smoothstep easing for both fade-in and fade-out. In visual terms, the battlefield gently darkens, holds briefly, then smoothly returns to normal brightness. This replaces the constant-rate linear fade-out introduced in v0.8.2.

## Initial v0.8.3 renderer settings

The original v0.8.3 preset at renderer release used peak opacity 0.08, 18-tick fade-in, 18-tick hold and 120-tick fade-out. The full-screen white flash was removed from the shared Ultimate cue; the caster-attached source pulse remained.

No Actor animation frames, skill-specific effects, damage, targeting, AoE, Mana, cooldown or projectile behavior changed.

## Validation boundary

JavaScript syntax and the smoothstep alpha envelope were source-checked. Actual RPG Maker MZ 1.8.0 visual comfort retesting remains pending.


## Preset-only visibility follow-up

The user reported that the tint was no longer noticeable. The current preset's 0.08 peak opacity was too subtle. The preset now restores the prior 0.14 opacity and returns to the shorter 12-tick smooth fade-in, 12-tick hold and 60-tick smooth fade-out (1.00 second; 84 ticks total). Both fade directions continue to use the smoothstep renderer in v0.8.3. The shared full-screen white flash remains removed. No JavaScript change is required for this preset adjustment; deploy the updated `data/CC_BattleVFXPresets.json` only.


## Preset-only contrast adjustment

The user requested a slightly darker tint. The shared `ultimate_activation.components.dim` opacity is now 0.16 instead of 0.14. The 12-tick smooth fade-in, 12-tick hold, 60-tick smooth fade-out and total 84-tick duration are unchanged. The full-screen white flash remains removed. This is a preset-only change; `CC_BattleVFX.js` remains v0.8.3.


## Preset-only opacity adjustment — 0.20

The user requested a stronger tint. The shared `ultimate_activation.components.dim` opacity is now 0.20 instead of 0.16. The 12-tick smooth fade-in, 12-tick hold, 60-tick smooth fade-out and 84-tick total duration remain unchanged. The full-screen white flash remains removed. This is a preset-only change; `CC_BattleVFX.js` remains v0.8.3.


## Preset-only opacity adjustment — 0.30

The user requested trying a stronger shared Ultimate tint. At this intermediate revision, the `ultimate_activation.components.dim` opacity was 0.30 instead of 0.20. The 12-tick smooth fade-in, 12-tick hold, 60-tick smooth fade-out and 84-tick total duration remain unchanged. The shared full-screen white flash remains removed. This is a preset-only change; `CC_BattleVFX.js` remains v0.8.3. Actual RPG Maker MZ 1.8.0 visual-comfort retesting remains pending.


## Preset-only opacity adjustment — 0.40

The user requested increasing the shared Ultimate tint from 0.30 to 0.40. The `ultimate_activation.components.dim` opacity is now 0.40. The 12-tick smooth fade-in, 12-tick hold, 60-tick smooth fade-out and 84-tick total duration remain unchanged. The shared full-screen white flash remains removed. This is a preset-only change; `CC_BattleVFX.js` remains v0.8.3. Actual RPG Maker MZ 1.8.0 visual-comfort retesting remains pending.
