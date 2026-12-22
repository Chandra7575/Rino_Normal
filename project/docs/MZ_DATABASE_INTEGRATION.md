# RPG Maker MZ Database Integration — Initial Pass

**Date:** 2026-12-22  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** Database JSON and cross-reference checks passed; actual MZ new-game / existing-save checks pending.

## 1. What is present

The active branch now contains the RPG Maker MZ database files needed for the current integration pass:

| File | Non-null records |
|---|---:|
| Actors.json | 8 |
| Classes.json | 8 |
| Enemies.json | 5 |
| Skills.json | 200 |
| Weapons.json | 50 |
| Armors.json | 100 |
| Items.json | 30 |
| States.json | 30 |
| Troops.json | 5 |
| Animations.json | 120 |

The custom battle data files `CC_BattleSkillDefinitions.json` and `CC_AnimationProfiles.json` remain separate from the native MZ databases.

## 2. Stats that are already connected to the tactical battle

The native database is not being copied wholesale into the prototype engine. The integration uses the existing stat paths:

- **Allied ATK:** `CC_BuffDebuff.js` reads the mapped Actor's live `param(2)`. RPG Maker calculates this from the Actor's current level, Class curve, traits and equipped database items. The ATK passive and tactical ATK buffs are then applied once.
- **Allied DEF:** `CC_SkillProgression.js` captures Actor `param(3)` into the tactical unit's `def` value. The incoming damage path applies the existing DEF/300 curve, DMG RES, Buff/Debuff DEF state and Guard layers in their established order.
- **Enemy DEF:** `CC_BuffDebuff.js` reads `$dataEnemies[enemy.databaseEnemyId].params[3]`. The Database Bridge assigns an Enemy database ID by the current tactical enemy role.

### Current Enemy mapping and database stats

| Tactical role | MZ Enemy ID | Database name | MZ HP | MZ ATK | **MZ DEF** |
|---|---:|---|---:|---:|---:|
| Regular | 1 | Goblin | 200 | 25 | **20** |
| Scout | 2 | Gnome | 250 | 20 | **25** |
| Brute | 3 | Crow | 250 | 25 | **20** |
| Boss | 5 | Hi_monster | 1,000 | 40 | **20** |
| Unmapped | 4 | Treant | 500 | 30 | **20** |

Treant is a valid database Enemy and has its own native Troop, but it is not one of the four default Database Bridge role assignments.

At the current DEF/300 scale, DEF 20 retains 93.75% of a direct hit and DEF 25 retains about 92.31%, before variance, Critical, Skill Chain and other modifiers.

**Important boundary:** the current tactical enemy HP, basic damage, movement speed and attack cadence still come from `CC_Prototype.js` (or the existing `CCBattle...` note overrides). The Bridge currently uses the MZ Enemy record for identity / battler art and note overrides; the Damage Formula uses its DEF value. MZ Enemy HP and ATK are recorded above for reference, but are not automatically substituted into the tactical enemy's HP and damage. This avoids silently replacing the prototype's tuned enemy values with a different balance scale.

## 3. Weapon and armor integration

The tactical Actor stat paths already include native MZ equipment through `Game_Actor.param(2)` and `Game_Actor.param(3)`. Actor equipment arrays use the standard MZ order: weapon, shield, head, body, accessory.

The initial audit found three class-incompatible starting equipment entries. They are corrected in `data/Actors.json`:

| Actor | Class | Previous equipment | Integrated equipment | Reason |
|---|---|---|---|---|
| Rino (1) | Hunter | Long Sword #2 | Long Bow #38 | Hunter permits weapon types 7 / 8; Long Bow type 7 preserves the previous +12 ATK bonus. |
| Michelle (4) | Sorcerer | Cestus #31 | Force Wand #9 | Sorcerer permits staff type 6; Force Wand preserves the previous +5 ATK bonus. |
| Gale (3) | Martial Artist | Pointed Hat #65 | Leather Cap #52 | Martial Artist does not permit armor type 2; Leather Cap type 3 is permitted and changes database DEF from +2 to +3. |

All other non-empty starting equipment entries now pass both MZ equipment-slot type checks and the owning Class's weapon / armor proficiency checks.

This is a first-pass correction to the native MZ loadouts, not the final PriConne-style six-slot rank / refinement equipment system. The equipment system remains a separate planned layer.

**Save note:** `Actors.json` changes affect new Actor setup / new-game data. An existing MZ save may retain its saved equipment. Verify the three corrected loadouts in a fresh save or manually equip the corresponding items in an existing save.

## 4. Data that remains native-only or partially integrated

The files are valid MZ database data, but the custom prototype battle does not automatically import every native database feature:

- **Skills:** `CC_SkillDatabaseAdapter.js` reads database names, descriptions and icons for mapped tactical skills. Tactical cost, cooldown, targeting and effects remain authored in `CC_BattleSkillDefinitions.json`.
- **Items:** there is no native MZ item command in the current tactical battle UI.
- **States:** the custom status-effect system owns its supported Poison / Burn and other tactical status behavior; arbitrary entries in `States.json` are not automatically imported as tactical effects.
- **Troops:** `CC_Prototype.js` builds its dynamic enemy queue from tactical encounter settings. It does not currently use `Troops.json` member layouts to spawn its prototype enemies.
- **Animations:** `Animations.json` remains available to MZ, but it is not a bulk skill-effect mapping for the custom Actor-owned skill definitions.

### Unresolved Class learning references

`Classes.json` contains 18 learning records that refer to Skill IDs above the current `Skills.json` maximum (200):

| Class | Missing Skill IDs |
|---|---|
| Knight | 201, 202, 203 |
| Martial Artist | 216, 217, 218, 219 |
| Hunter | 208, 226, 227, 228, 229 |
| Bandit | 206, 207, 208, 209, 210, 211 |

These references are preserved. No placeholder skill content has been invented and no class learning entries have been deleted. Add the actual Skill records when their names, descriptions, scope, costs and effects are defined.

## 5. Validation in this pass

- Native database JSON parsed successfully.
- All five native Troops reference existing Enemy IDs.
- All Enemy action records reference existing Skill IDs.
- All non-empty Actor equipment records reference an existing item in the correct equipment slot.
- All non-empty Actor equipment records match the owning Class's weapon / armor proficiency after the three corrections above.
- The 18 missing Class learning references remain documented as unresolved; they are not represented as valid Skills.
- RPG Maker MZ 1.8.0 runtime validation remains pending. Check new-game equipment initialization, live Actor ATK / DEF, each enemy role's assigned database ID, and damage received / dealt in the actual project.

## 6. Change boundary

This integration pass changes `data/Actors.json` only. It does not change plugin JavaScript, enemy tuning, skill IDs / effects, tactical skill definitions, Troop layouts, save data, Plugin Manager order, actor role assignments or the planned six-slot equipment progression.

Relevant runtime sources:
- `js/plugins/CC_DatabaseBridge.js` — Actor / Enemy identity, graphics and role mapping.
- `js/plugins/CC_BuffDebuff.js` — live Actor ATK and mapped Enemy DEF.
- `js/plugins/CC_SkillProgression.js` — live Actor DEF and progression passives.
- `js/plugins/CC_SkillDatabaseAdapter.js` — MZ Skill metadata lookup.
