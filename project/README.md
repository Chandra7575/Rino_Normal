# Chain Chronicle-inspired RPG Maker MZ prototype

This folder contains the **current plugin-source snapshot 0.9.6.7** for **RPG Maker MZ 1.8.0**, with a 1280x720 (16:9) baseline, plus an optional Archer (Rino) sprite-sheet animation add-on.

> This is the battle-system prototype source package, not a complete RPG Maker game project. The original MZ project directory (for example, `Game.rmmzproject`, `data/`, `maps/`, and the project's full `img/` and `audio/` assets) was not present in the files available for this upload.

## Release snapshot

- Core prototype: `CC_Prototype.js` v0.9.6.7
- Database bridge: `CC_DatabaseBridge.js` v0.8.8
- Target engine: RPG Maker MZ 1.8.0
- Resolution baseline: 1280x720
- Platforms in scope: Windows / Android
- Optional animation add-on: `CC_ActorAnimation.js` v0.2.0 (ARCHER role; Database Actor ID 3 by default)

Version 0.9.6.5 remains the previous stable backup checkpoint. Version 0.9.6.7 extends the ranged firing-position lock to return-to-formation movement and adds a lane-alignment check, while preserving the existing eight-plugin load order. The optional animation add-on remains separate.

## Current behavior fixes

- `CC_ActorAnimation.js` v0.2.0 reads the new Actor 1 sprite sheets directly, crops each source cell, and keeps the previous frame visible until the sheet is ready.
- `CC_Prototype.js` v0.9.6.7 pauses ranged allies' attack timers during Auto Battle repositioning and while returning to formation after Auto Battle is turned off. A separate lane-alignment check prevents firing during vertical travel; attacks resume once the unit reaches its assigned cell and lane.

## Plugin load order

Enable the stable plugins in RPG Maker MZ Plugin Manager in exactly this order:

1. `CC_Prototype`
2. `CC_CharacterInfo`
3. `CC_SkillChain`
4. `CC_DamagePopup`
5. `CC_Critical`
6. `CC_StatusEffects`
7. `CC_DatabaseBridge`
8. `CC_BuffDebuff`

To use Gale's animated Archer battler, add `CC_ActorAnimation` as **plugin 9**, immediately after `CC_BuffDebuff`. The add-on targets the unit with `className: ARCHER`, so it is not restricted to Actor 1. Do not reorder the stable eight plugins.

## Repository layout

- `js/plugins/` — the eight stable plugin source files plus the optional `CC_ActorAnimation.js` add-on. The Database Bridge WarriorActorId default is now 3.
- `img/actor-animations/actor_01/` — eight 3240x3200 transparent sprite sheets (6 columns x 5 rows, 540x640 per frame) for Rino's actions.
- `docs/` — installation instructions, version information, and release notes.

## Rino / Archer animation mapping

The optional add-on alpha-crops each 540x640 cell from the new Actor 1 sprite sheets and maps them to the ARCHER battle unit (approximately 150px visible height) as follows:

| State | Sprite sheet |
|---|---|
| Idle | `actor_01_idle.png` |
| Walk / movement | `actor_01_run.png` |
| Normal attack | `actor_01_attack.png` |
| Skill | `actor_01_skill0.png`, `skill1.png`, `skill2.png` (cycled) |
| Taking damage | `actor_01_damage.png` |
| Death / downed | `actor_01_die.png` |

Each sheet contains 30 frame cells in a 6x5 grid. The add-on defaults to horizontal flipping so Rino faces toward the enemy side. Skill sheets rotate on successive generic skill activations unless the unit sets `skillAnimationIndex` to 0, 1, or 2. Targeting follows the `ARCHER` battle role.

## Important

Back up your RPG Maker project before installing plugins or assets. Keep the MZ database, maps, events, audio, and project settings from your actual game project. This repository is not a complete standalone RPG Maker game; copy the required plugins and animation PNGs into your existing MZ project.

The automated checks in this repository are simulated-engine tests. Playtesting in the actual RPG Maker MZ 1.8.0 installation is still required, especially for animation timing and visual fit at 1280x720.

See [INSTALL.md](docs/INSTALL.md), [VERSION.txt](docs/VERSION.txt), [CHANGELOG_0.9.6.7.md](docs/CHANGELOG_0.9.6.7.md), and [CHANGELOG_0.1.0_ACTOR_ANIMATION.md](docs/CHANGELOG_0.1.0_ACTOR_ANIMATION.md).
