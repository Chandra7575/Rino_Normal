# Chain Chronicle-inspired RPG Maker MZ prototype

This folder contains the **stable plugin-source snapshot 0.9.6.5** for **RPG Maker MZ 1.8.0**, with a 1280x720 (16:9) baseline.

> This is the battle-system prototype source package, not a complete RPG Maker game project. The original MZ project directory (for example, `Game.rmmzproject`, `data/`, `maps/`, and the project's full `img/` and `audio/` assets) was not present in the files available for this upload.

## Release snapshot

- Core prototype: `CC_Prototype.js` v0.9.6.5
- Database bridge: `CC_DatabaseBridge.js` v0.8.8
- Target engine: RPG Maker MZ 1.8.0
- Resolution baseline: 1280x720
- Platforms in scope: Windows / Android

Version 0.9.6.5 is the stable backup snapshot. It includes the manual/auto basic-attack cadence parity hotfix. The experimental actor animation preview is kept separate and is not enabled in this stable plugin set.

## Plugin load order

Enable these plugins in RPG Maker MZ Plugin Manager in exactly this order:

1. `CC_Prototype`
2. `CC_CharacterInfo`
3. `CC_SkillChain`
4. `CC_DamagePopup`
5. `CC_Critical`
6. `CC_StatusEffects`
7. `CC_DatabaseBridge`
8. `CC_BuffDebuff`

## Repository layout

- `js/plugins/` — the eight plugin source files.
- `docs/` — release notes and technical documentation.
- `tests/` — automated regression tests from the 0.9.6.5 release archive.
- `experimental/actor-animation/` — optional Yumi actor-animation preview add-on (not part of the stable eight-plugin load order).

## Important

Back up your RPG Maker project before installing or replacing plugins. Keep the MZ database, maps, events, assets, and project settings from your actual game project. The automated checks in this repository are simulated-engine tests; playtesting in RPG Maker MZ 1.8.0 is still required.

See [INSTALL.md](INSTALL.md), [VERSION.txt](VERSION.txt), and [CHANGELOG_0.9.6.5.txt](CHANGELOG_0.9.6.5.txt).
