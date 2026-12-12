# Chain Chronicle-inspired RPG Maker MZ prototype

This folder contains the **current plugin-source snapshot 0.9.8.0** for **RPG Maker MZ 1.8.0**, with a 1280x720 (16:9) baseline, plus an optional Archer (Gale) animation add-on.

> This is the battle-system prototype source package, not a complete RPG Maker game project. The original MZ project directory (for example, `Game.rmmzproject`, `data/`, `maps/`, and the project's full `img/` and `audio/` assets) was not present in the files available for this upload.

## Release snapshot

- Core prototype: `CC_Prototype.js` v0.9.8.0
- Database bridge: `CC_DatabaseBridge.js` v0.8.8
- Target engine: RPG Maker MZ 1.8.0
- Resolution baseline: 1280x720
- Platforms in scope: Windows / Android
- Optional animation add-on: `CC_ActorAnimation.js` v0.1.8 (ARCHER role; Database Actor ID 3 by default)

Version 0.9.7.9 is preserved unchanged in `backup/pre-free-enemy-movement-v0.9.7.9`. Version 0.9.8.0 is a free-enemy-movement experiment: enemies can spawn, move, acquire targets, and attack at any vertical position using 2D distance. The allied formation remains a fixed 3x3 grid. The older 0.9.6.7 checkpoint is also preserved in its original backup branch.

## Current behavior fixes

- `CC_ActorAnimation.js` v0.1.8 keeps the last cropped frame visible until the next image is fully loaded, then applies the crop before rendering. It also warms the next frame from MZ's image cache to reduce frame-load stalls.
- `CC_Prototype.js` v0.9.8.0 lets regular enemies spawn throughout the full enemy field and move continuously in X/Y space. Every enemy can pursue any living ally using 2D distance.
- Enemy spacing uses world-space collision checks. Enemies at different heights can pass one another, while overlapping positions are blocked.
- All enemies evaluate collision avoidance against the same frame-start position snapshot, removing movement-order bias. Crowded enemies retain locked vertical passing lanes, and can continue toward those lanes while separating even when the group-wide spacing score temporarily fluctuates.
- Enemy collision and spacing use continuous 2D geometry. Regular enemies, SCOUTs, and bosses can attack any ally within their 2D attack radius. SCOUT's five-cell range is now measured in 2D space.
- Allied basic attacks, ranged firing-cell planning, Auto Battle assignments, and enemy threat previews now use 2D distance, allowing attacks across logical rows. The allied 3x3 grid, manual placement, Gale's animation add-on, and ranged attack movement locks are retained.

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

The automated checks for this layout candidate are simulated-engine tests covering enemy movement, 2D range, spatial collision, spawn positions, and battlefield grid drawing. Playtesting in the actual RPG Maker MZ 1.8.0 installation is still required for movement feel, target behavior, animation timing, and 1280x720 visual fit.

See [INSTALL.md](docs/INSTALL.md), [VERSION.txt](docs/VERSION.txt), [CHANGELOG_0.9.8.0.md](docs/CHANGELOG_0.9.8.0.md), and [CHANGELOG_0.1.0_ACTOR_ANIMATION.md](docs/CHANGELOG_0.1.0_ACTOR_ANIMATION.md).
