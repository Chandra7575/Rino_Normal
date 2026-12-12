# Chain Chronicle-inspired RPG Maker MZ prototype

This folder contains the **current plugin-source snapshot 0.9.9.10** for **RPG Maker MZ 1.8.0**, with a 1280x720 (16:9) baseline, plus an optional Archer (Gale) animation add-on.

> This is the battle-system prototype source package, not a complete RPG Maker game project. The original MZ project directory (for example, `Game.rmmzproject`, `data/`, `maps/`, and the project's full `img/` and `audio/` assets) was not present in the files available for this upload.

## Release snapshot

- Core prototype: `CC_Prototype.js` v0.9.9.10
- Database bridge: `CC_DatabaseBridge.js` v0.8.9
- Character profile: `CC_CharacterInfo.js` v0.4.26 (base / gear / effective attack range)
- Target engine: RPG Maker MZ 1.8.0
- Resolution baseline: 1280x720
- Platforms in scope: Windows / Android
- Optional animation add-on: `CC_ActorAnimation.js` v0.1.9 (ARCHER role; Database Actor ID 3 by default)

Version 0.9.8.1 is preserved unchanged in `backup/pre-next-change-v0.9.8.1` as the pre-layout rollback point. Version 0.9.9.10 keeps the free-enemy-movement experiment, confirmed ally collision separation, and the redesigned battle HUD: centered battlefield ally visuals, a six-slot one-row bottom party panel, a compact top HUD, floating normal-enemy HP bars, and a dedicated boss HP bar. The prior 0.9.9.2 candidate is preserved in `backup/pre-ranged-vertical-reach-v0.9.9.2` as the immediate rollback point; older 0.9.7.9 and 0.9.6.7 checkpoints also remain preserved.

## Current behavior fixes

- `CC_ActorAnimation.js` v0.1.9 keeps the last cropped frame visible until the next image is fully loaded, then applies the crop before rendering. It also warms the next frame from MZ's image cache to reduce frame-load stalls. Gale's animated battler is now centered on the battlefield anchor.
- `CC_Prototype.js` v0.9.9.10 keeps continuous enemy movement and 2D enemy target acquisition from v0.9.8.1. It separates allied movement footprints after Auto Battle / manual-focus movement and staggers melee allies assigned to the same enemy. Auto Battle keeps each ally's current cell and pending destination reserved until physical arrival; melee pursuit uses a separate lane value so following enemies cannot overwrite formation-cell reservations. Manual dragging can take over a pending Auto Battle destination and immediately triggers replanning, while actually occupied cells remain blocked. AoE evacuation now uses each ally's committed legal `row` / `col` for cell reservations, so melee allies pursuing enemies cannot make their actual formation cells appear vacant. A final per-frame Auto Battle guard also repairs duplicate destinations and conflicting current-cell claims before movement. Manual placement now grants a 3-second per-ally override; on expiry, Auto Battle immediately replans and resumes control while retaining unique-cell protection. Manual placement now grants a 3-second per-ally override; on expiry, Auto Battle immediately replans and resumes control while retaining unique-cell protection. Its top HUD displays base HP, wave, enemies remaining and mana.
- Enemy spacing uses world-space collision checks. Enemies at different heights can pass one another, while overlapping positions are blocked.
- All enemies evaluate collision avoidance against the same frame-start position snapshot, removing movement-order bias. Crowded enemies retain locked vertical passing lanes, and can continue toward those lanes while separating even when the group-wide spacing score temporarily fluctuates.
- Enemy collision and spacing use continuous 2D geometry. Standard enemies and bosses retain their existing 2D attack geometry; ranged SCOUTs keep 5-cell horizontal reach but are limited vertically to 0.8 lane heights beyond an ally's body edge.
- Allied Archer basic attacks / VOLLEY retain 4.5-cell horizontal reach and Mage retains 4 cells, but both can only hit within a vertical band of 0.8 lane heights beyond the enemy's visible body. Enemy SCOUT retains 5-cell horizontal reach with the same vertical cap. Their attack areas now taper into rounded corners; hit checks, previews, and Auto Battle firing-position planning share that geometry. Melee allies retain their 180–185px horizontal reach and 48px vertical alignment tolerance; standard enemies and bosses keep their existing attack geometry.
- Allied movement now has a post-step overlap resolver, while melee allies assigned to one enemy use separated front/rear approach points. Manual occupied-cell checks and unique Auto Battle cell reservations remain in place.
- Ally names, HP bars and status markers are shown in one row of six bottom cards. Each card reserves three skill slots; the currently implemented class skill is shown in slot 1 and the other two remain placeholders until real skill actions are implemented. Passive skill configs are labeled and cannot be manually activated.
- Tap a bottom portrait to open the character profile. Tapping an ally on the battlefield stays dedicated to selection, focus and drag commands.
- Hold a skill button for about 0.45 seconds to preview its description, damage/effect and mana/cooldown information. Releasing after preview does not activate it or spend mana; a short tap uses the existing active skill.
- Every normal enemy shows a compact floating HP bar only after taking damage or when selected/focused, even if its database battler graphic is unavailable. Boss HP is displayed in a dedicated top-center HUD bar. Ally sprites and Gale's animated battler are centered on their battlefield anchors.
- UI bitmaps redraw only when their data signature changes; portraits and battler frames use RPG Maker MZ's image cache.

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

See [INSTALL.md](docs/INSTALL.md), [VERSION.txt](docs/VERSION.txt), [CHANGELOG_0.9.9.10.md](docs/CHANGELOG_0.9.9.10.md), and [CHANGELOG_0.1.0_ACTOR_ANIMATION.md](docs/CHANGELOG_0.1.0_ACTOR_ANIMATION.md).
