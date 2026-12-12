# Optional Actor Animation Add-on — v0.2.0

**Target:** RPG Maker MZ 1.8.0  
**Core compatibility:** CC_Prototype 0.9.6.7 / CC_DatabaseBridge 0.8.9  
**Display baseline:** 1280×720

## Changed

- Replaced the old 72 individual PNG frames with the eight new action sheets under `project/img/actor-animations/actor_01/`.
- Updated `CC_ActorAnimation.js` to load the sprite sheets directly from `img/actor-animations/actor_01/`.
- Each 3240×3200 sheet is parsed as 6 columns × 5 rows, with 540×640 frame cells (30 frames per sheet).
- Alpha-crops transparent cell margins before drawing so the visible character is fitted into the existing overlay dimensions.
- Kept horizontal flipping enabled by default so Rino faces toward the enemy side.
- Uses idle, run, attack, damage, and death sheets. The three skill sheets rotate on successive skill activations; a future unit-level `skillAnimationIndex` (0–2) can select a fixed one.
- Removed the obsolete 72 extracted PNG frames after switching the plugin to the new sprite sheets.
- Changed the Database Bridge's `WarriorActorId` default from 1 to 3.

## Installation

Copy `CC_ActorAnimation.js` into `js/plugins/`, copy the complete `actor_01` folder into `img/actor-animations/`, and enable the add-on as plugin 9 after `CC_BuffDebuff`. Keep the stable eight-plugin order unchanged.

In Plugin Manager, verify `WarriorActorId = 3`. RPG Maker may retain a previously saved plugin parameter instead of applying a changed source default. The existing `ArcherActorId` default also remains 3; change it separately if the same database Actor should not be shared by both roles.

## Validation

The new sheets were inspected and confirmed to be 3240×3200, with six columns and five rows. The repository contains plugin sources and assets, not a runnable RPG Maker project. Playtest in RPG Maker MZ 1.8.0 is still required to confirm visual timing and fit at 1280×720.