# Installation — Chain Chronicle MZ Prototype 0.9.9.3

**Source branch:** [`feature/free-enemy-movement`](https://github.com/Chandra7575/Rino_Normal/tree/feature/free-enemy-movement)  
**Target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720 (16:9)  
**Platforms in scope:** Windows / Android

This install guide applies to the **0.9.9.3 candidate** in the source branch above. Do not use the older 0.9.6.x instructions or mix plugin files from `main` with this candidate.

## Install the stable prototype

1. Back up your existing RPG Maker MZ project.
2. Copy all eight stable plugin files from `project/js/plugins/` in this branch into your game's `js/plugins/` folder, replacing the older files.
3. In Plugin Manager, enable the stable plugins in exactly this order:

   1. `CC_Prototype`
   2. `CC_CharacterInfo`
   3. `CC_SkillChain`
   4. `CC_DamagePopup`
   5. `CC_Critical`
   6. `CC_StatusEffects`
   7. `CC_DatabaseBridge`
   8. `CC_BuffDebuff`

4. Save the Plugin Manager settings and run Playtest in RPG Maker MZ 1.8.0.

### Important: replace these two older plugins

Both files must come from the same 0.9.9.3 candidate branch:

- **`CC_CharacterInfo.js` v0.4.25** — battlefield ally clicks are reserved for selection, focus targeting, and dragging. Only tapping an ally portrait in the bottom party panel opens the character profile. The older v0.4.24 behavior opened the profile from a battlefield ally tap.
- **`CC_DatabaseBridge.js` v0.8.9** — ally name, class, HP, and status information belong to the bottom party panel. The battlefield ally sprite is only a centered visual/animation anchor. The older v0.8.8 version drew the ally name, class, and HP directly on the battlefield card.

Do not leave an older copy of either plugin enabled. Check Plugin Manager for duplicate entries and make sure each plugin is enabled only once. Keep `CC_CharacterInfo` below `CC_Prototype` and preserve the eight-plugin order above.

## Optional: animated Actor 1

The animated actor is a separate add-on. It does not replace or change the stable eight plugins.

1. Copy `project/js/plugins/CC_ActorAnimation.js` into your game's `js/plugins/` folder.
2. Copy all PNG files from `project/img/actor-animations/` into the matching `img/actor-animations/` folder in your game.
3. In Plugin Manager, enable `CC_ActorAnimation` **after** `CC_BuffDebuff` as plugin number 9.
4. Keep the stable eight-plugin order unchanged.
5. Confirm the add-on parameters: Enabled = true, Actor ID = 1, Flip Horizontally = true.
6. Save and run Playtest. Confirm Actor 1's idle, movement, normal attack, skill, damage, and death animations display correctly.

The add-on uses 12 PNG frames for each state. Its frame mapping and image naming convention are documented in [CHANGELOG_0.1.0_ACTOR_ANIMATION.md](CHANGELOG_0.1.0_ACTOR_ANIMATION.md).

## Quick UI verification

- Ally sprites should not overlap while Auto Battle repositions allies or while melee allies approach the same enemy. The movement collision pass does not block deliberate manual dragging.


After installing the matching files, verify the intended behavior:

- Tapping an ally battler on the battlefield selects it; it does not open the profile.
- Tapping an ally portrait in the bottom party panel opens that ally's profile.
- Ally battlefield anchors do not display the ally name, class, HP number, or HP bar.
- The bottom party panel continues to display ally portraits, names, classes, HP, status markers, and skill slots.

## Important scope note

This repository folder is a source snapshot of the custom battle prototype plugins and related assets. It is **not** a complete RPG Maker MZ project: the actual `Game.rmmzproject`, database JSON files, maps, audio, and complete original game assets are not included. Copy the required files into your existing MZ project; do not try to open this repository folder as a standalone game.

Automated checks use simulated RPG Maker APIs. A Playtest in the actual RPG Maker MZ 1.8.0 installation is still required for final visual and input verification.


## Archer range balance in 0.9.9.3

The allied Archer's basic attack and VOLLEY range are now 4.5 cells (10% shorter than the previous 5-cell radius). The Mage remains at 4 cells. Enemy Archer / SCOUT range is unchanged at 5 cells. Replace `CC_Prototype.js` with the 0.9.9.3 file to apply this change; no plugin load-order changes are required.


## Ranged vertical reach in 0.9.9.3

Allied Archer / Mage and enemy ranged SCOUT attacks retain their full horizontal reach but are restricted to a vertical band of 0.8 allied lane heights beyond the target's visible body edge. The range previews and Auto Battle firing-position planner follow the same rule. Standard enemies, bosses / boss AoE, and melee alignment are unchanged. Replace `CC_Prototype.js` with the 0.9.9.3 file; plugin load order does not change.
