# Installation — Chain Chronicle MZ Prototype 0.9.6.5

**Target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720 (16:9)  
**Platforms in scope:** Windows / Android

## Install the stable prototype

1. Back up your RPG Maker project.
2. Copy the eight stable files in `project/js/plugins/` into your game's `js/plugins/` folder.
3. Enable them in Plugin Manager in exactly this order:

   1. `CC_Prototype`
   2. `CC_CharacterInfo`
   3. `CC_SkillChain`
   4. `CC_DamagePopup`
   5. `CC_Critical`
   6. `CC_StatusEffects`
   7. `CC_DatabaseBridge`
   8. `CC_BuffDebuff`

4. Save and run Playtest in RPG Maker MZ 1.8.0.

## Optional: animated Actor 1

The animated actor is a separate add-on. It does not replace or change any of the stable eight plugins.

1. Copy `project/js/plugins/CC_ActorAnimation.js` into your game's `js/plugins/` folder.
2. Copy all PNG files from `project/img/actor-animations/` into a matching `img/actor-animations/` folder in your game.
3. In Plugin Manager, enable `CC_ActorAnimation` **after** `CC_BuffDebuff` as plugin number 9.
4. Keep the stable eight-plugin order unchanged.
5. Open the add-on's parameters. Defaults are: Enabled = true, Actor ID = 1, Flip Horizontally = true.
6. Save and run Playtest. Confirm that Actor 1's idle, movement, normal attack, skill, damage, and death animations display correctly.

The add-on uses 12 PNG frames for each state. Its frame mapping and image naming convention are documented in [CHANGELOG_0.1.0_ACTOR_ANIMATION.md](CHANGELOG_0.1.0_ACTOR_ANIMATION.md).

## Update note for 0.9.6.5

If updating from 0.9.6.4, replace only `CC_Prototype.js`. Keep `CC_DatabaseBridge.js` at v0.8.8 and preserve the existing stable eight-plugin load order. Install the optional animation add-on separately only when you want animated Actor 1.

## Important scope note

This repository folder is a source snapshot of the custom battle prototype plugins and related assets. It is **not** a complete RPG Maker MZ project: the actual `Game.rmmzproject`, database JSON files, maps, audio, and complete original game assets were not available for this upload. Copy the required files into your existing MZ project; do not try to open this repository folder as a standalone game.

Automated tests use simulated RPG Maker APIs. A playtest in the actual RPG Maker MZ 1.8.0 installation is still required.
