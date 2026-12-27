# Shizuru Protection Skill 168 — Changelog 0.1.0

**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** Basic MZ smoke test reported; full Protection acceptance pending

## Design

Protection is Shizuru / Actor 3's Slot 2 Normal Skill (native Skill 168). It is a physical-damage barrier adaptation, not a restoration of the deleted class-based Guard.

| Setting | Value |
|---|---:|
| Mana | 1 |
| Cooldown | 12 seconds |
| Barrier duration | 12 seconds |
| Range | 150 tactical pixels |
| Skill Level 1 capacity | 2% of Shizuru's Max HP |
| Level growth | +10% relative potency per level |
| Skill Level 5 capacity | 2.8% of Shizuru's Max HP |

Each living deployed ally within range, including Shizuru, receives an independent barrier. Physical direct damage consumes the barrier after DEF / DMG RES. Magical hits and Poison / Burn ticks bypass it. Reapplication replaces / refreshes capacity and duration rather than stacking. Auto Skill remains disabled until the per-Actor evaluator exists.

## Source changes

- `CC_Prototype.js` v0.9.9.121: barrier application, depletion, expiration, status marker and attack damage-type context.
- `CC_ActorSkillExecution.js` v0.5.8: validates and executes the Actor-owned physical barrier.
- `CC_BattleSkillDefinitions.js` v0.3.2: validates the Protection schema and range selector.
- `CC_SkillProgression.js` v0.3.7: adds KNIGHT Protection rank progression. A retired `knightGuard` rank is not transferred because its old reduction bonus is not equivalent to barrier capacity.
- `CC_ProgressionUI.js` v0.2.2 / `CC_ProgressionMenu.js` v0.7.4: display barrier rank and capacity.
- `CC_SkillDatabaseAdapter.js` v0.1.7: adds the `knightProtection` / WARD mapping.
- `CC_SkillChain.js` v0.5.3: removes class-derived Guard activation so Saint Heal does not trigger Guard because Shizuru is KNIGHT.
- `CC_BuffDebuff.js` v0.9.3.7: forwards incoming attack context through DEF / DMG RES / variance processing.
- `Actors.json`: Shizuru Slot 2 = 168.
- `Skills.json`: Skill 168 = Protection; Skill 169 remains null.
- `CC_BattleSkillDefinitions.json`: adds the `knightProtection` definition at key 168.

## User smoke-test note

On 2026-12-27 the user reported that Protection activates and works without runtime errors in RPG Maker MZ 1.8.0. This is a basic smoke test only; it does not establish the complete range, capacity, damage-type, duration, reapplication or progression checks.

## Acceptance boundary

Source syntax, schema/data validation, and focused physical barrier / range / expiry assertions are required before installation. Full RPG Maker MZ visual and combat acceptance remains pending the accompanying checklist.
