# Installation — Chain Chronicle MZ Prototype 0.9.6.5

**Target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720 (16:9)  
**Platforms in scope:** Windows / Android

## Install

1. Back up your RPG Maker project.
2. Copy the eight files in `js/plugins/` into your project's `js/plugins/` folder.
3. Enable them in Plugin Manager in exactly this order:

   1. `CC_Prototype`
   2. `CC_CharacterInfo`
   3. `CC_SkillChain`
   4. `CC_DamagePopup`
   5. `CC_Critical`
   6. `CC_StatusEffects`
   7. `CC_DatabaseBridge`
   8. `CC_BuffDebuff`

4. Keep `CC_BuffDebuff` last.
5. Save and run Playtest in RPG Maker MZ 1.8.0.

## Update note for 0.9.6.5

If updating from 0.9.6.4, replace only `CC_Prototype.js`. Keep `CC_DatabaseBridge.js` at v0.8.8 and preserve the existing eight-plugin load order.

## Important scope note

This repository folder is a source snapshot of the custom battle prototype plugins and related docs. It is **not** a complete RPG Maker MZ project: the actual `Game.rmmzproject`, database JSON files, maps, audio, and complete image assets were not available for this upload. Copy these plugins into your existing MZ project; do not try to open this folder as a standalone game.

Automated tests use simulated RPG Maker APIs. A playtest in the actual RPG Maker MZ 1.8.0 installation is still required.
