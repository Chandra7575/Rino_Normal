# Chain Chronicle-inspired RPG Maker MZ prototype

This folder contains the **current plugin-source snapshot 0.9.6.7** for **RPG Maker MZ 1.8.0**, with a 1280x720 (16:9) baseline, plus an optional Archer (Gale) animation add-on.

> This is the battle-system prototype source package, not a complete RPG Maker game project. The original MZ project directory (for example, `Game.rmmzproject`, `data/`, `maps/`, and the project's full `img/` and `audio/` assets) was not present in the files available for this upload.

## Release snapshot

- Core prototype: `CC_Prototype.js` v0.9.6.7
- Database bridge: `CC_DatabaseBridge.js` v0.8.8
- Target engine: RPG Maker MZ 1.8.0
- Resolution baseline: 1280x720
- Platforms in scope: Windows / Android
- Optional animation add-on: `CC_ActorAnimation.js` v0.1.8 (ARCHER role; Database Actor ID 3 by default)

Version 0.9.6.5 remains the previous stable backup checkpoint. Version 0.9.6.7 extends the ranged firing-position lock to return-to-formation movement and adds a lane-alignment check, while preserving the existing eight-plugin load order. The optional animation add-on remains separate.

## Current behavior fixes

- `CC_ActorAnimation.js` v0.1.8 keeps the last cropped frame visible until the next image is fully loaded, then applies the crop before rendering. It also warms the next frame from MZ's image cache to reduce frame-load stalls.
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

- `js/plugins/` — the eight stable plugin source files plus the optional `CC_ActorAnimation.js` add-on.
- `img/actor-animations/` — extracted 540x640 transparent PNG frames for the six Archer action sets.
- `docs/` — installation instructions, version information, and release notes.

## Gale / Archer animation mapping

The optional add-on alpha-crops the transparent margins in each PNG and maps the six frame sets to Gale's ARCHER battle unit (approximately 150px visible height) as follows:

| State | Frame set |
|---|---|
| Idle | `101161_101161_0_97` |
| Walk / movement | `101161_101161_0_66` |
| Normal attack | `101161_101161_0_125` |
| Skill | `101161_101161_1_291` |
| Taking damage | `101161_101161_0_41` |
| Death / downed | `101161_101161_0_116` |

Each set contains 12 frames. The add-on defaults to horizontal flipping so Gale faces toward the enemy side. Its plugin parameters allow the add-on to be disabled or the flip to be turned off; targeting follows the `ARCHER` battle role rather than a fixed Actor ID.

## Important

Back up your RPG Maker project before installing plugins or assets. Keep the MZ database, maps, events, audio, and project settings from your actual game project. This repository is not a complete standalone RPG Maker game; copy the required plugins and animation PNGs into your existing MZ project.

The automated checks in this repository are simulated-engine tests. Playtesting in the actual RPG Maker MZ 1.8.0 installation is still required, especially for animation timing and visual fit at 1280x720.

See [INSTALL.md](docs/INSTALL.md), [VERSION.txt](docs/VERSION.txt), [CHANGELOG_0.9.6.7.md](docs/CHANGELOG_0.9.6.7.md), and [CHANGELOG_0.1.0_ACTOR_ANIMATION.md](docs/CHANGELOG_0.1.0_ACTOR_ANIMATION.md).
