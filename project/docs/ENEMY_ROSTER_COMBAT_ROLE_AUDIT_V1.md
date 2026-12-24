# Enemy Roster & Combat Role Audit v1

**Repository:** `Chandra7575/Rino_Normal`  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine target:** RPG Maker MZ 1.8.0 · 1280×720  
**Audit date:** 2026-12-25  
**Scope:** Existing enemy database records, custom-battle runtime archetypes, DatabaseBridge visual bindings, and enemy image files tracked by this repository.

## Executive summary

The project already has enough distinct database battler identities to support a small, readable initial enemy roster without commissioning new art. The custom battle currently exposes four runtime combat profiles and the DatabaseBridge maps those profiles to four of the five configured RPG Maker Enemy records:

- Regular melee → Goblin (Enemy #1)
- Scout / ranged → Gnome (Enemy #2)
- Brute / lane attacker → Crow (Enemy #3)
- Boss → Hi_monster (Enemy #5)

Treant (Enemy #4) is not selected by the default runtime-role mapping. Its RPG Maker action list contains Heal I, making it a plausible future support-enemy visual, but that native action is not executed by the current custom battle engine.

The main integration issue is that **RPG Maker Enemy parameter arrays and native Enemy action lists are not the live source of custom-battle combat stats or attacks**. The battle simulation creates its own runtime HP, damage, speed, range, interval and attack-pattern values. DatabaseBridge currently imports enemy name, battler name and hue, then applies only explicit `CCBattle...` note-tag overrides. The five current Enemy Notes are empty, so those overrides are not active.

No JavaScript, database record, asset, plugin order or battle behavior was changed during this audit.

## 1. Existing database roster

The values below are read from `project/data/Enemies.json`. RPG Maker MZ parameter order is HP, MP, ATK, DEF, MAT, MDF, AGI, LUK.

| Enemy ID | Database name / battler name | Database HP | ATK | DEF | Native action definitions |
|---:|---|---:|---:|---:|---|
| 1 | Goblin / `Goblin` | 200 | 25 | 20 | Attack, Bodyslam |
| 2 | Gnome / `Gnome` | 250 | 20 | 25 | Attack, Venom |
| 3 | Crow / `Crow` | 250 | 25 | 20 | Attack |
| 4 | Treant / `Treant` | 500 | 30 | 20 | Attack, Heal I |
| 5 | Hi_monster / `Hi_monster` | 1,000 | 40 | 20 | Attack, Fire I, Double Attack |

Action names are resolved from `project/data/Skills.json`:

- Skill 20: Bodyslam
- Skill 23: Venom
- Skill 52: Heal I
- Skill 99: Fire I
- Skill 13: Double Attack

The database action conditions include conditional use for Venom, Heal I, Fire I and Double Attack. Those conditions are database data only until an explicit custom-battle action executor consumes them.

## 2. Current runtime combat roster

The live regular-enemy templates are created in `CC_Prototype.js` inside `createEnemyQueue()`. These are the actual values used by the prototype battle before any valid DatabaseBridge note override.

| Runtime profile | Generated label(s) | HP | Damage | Speed | Vertical speed | Attack range | Attack interval | Pattern |
|---|---|---:|---:|---:|---:|---|---:|---|
| Regular melee | SLIME, RAIDER, WOLF | 42 | 9 | 41 | 118 | 82 px | 1.08 s | Single |
| Scout / ranged | SCOUT | 34 | 9 | 48 | 142 | 5 cell widths | 1.08 s | Single ranged shot |
| Brute / lane attacker | BRUTE | 66 | 14 | 32 | 104 | 82 px | 1.45 s | Lane pattern |

Notes:

- The generated labels SLIME, RAIDER and WOLF are three names for the same Regular runtime profile. They do not currently have separate stats or movement behavior.
- A generated SCOUT is identified by the runtime `isRangedEnemy` flag. The battle engine gives it long horizontal range and a limited vertical firing band.
- A generated BRUTE is identified by the `isBrute` flag and uses the lane attack pattern. This classification is also assigned to the first `guard` member of an `elite` group.
- The group scheduler assigns formation labels such as line, cluster, V, staggered and elite. Those labels affect spawn grouping and guard assignment, but a `support` formation-role label does not currently execute a support action.

### Boss profiles

Boss combat values are selected by the configured footprint profile, not by the ordinary Enemy parameter array.

| Footprint | Runtime title | HP | Damage | Speed | Attack range | Attack interval | AoE damage rate |
|---|---|---:|---:|---:|---:|---:|---:|
| 2×1 | Colossus | 360 | 18 | 24 | 125 px | 0.33 s | 0.62 |
| 2×2 | Behemoth | 520 | 20 | 21 | 132 px | 0.31 s | 0.60 |
| 2×3 | Wyrm | 700 | 21 | 18 | 140 px | 0.29 s | 0.57 |
| 3×2 | Titan | 720 | 22 | 18 | 142 px | 0.28 s | 0.55 |
| 3×3 | Raid Boss | 1,050 | 24 | 14 | 150 px | 0.26 s | 0.50 |

All of these boss footprints use the default Boss database binding, Enemy #5 / Hi_monster, unless the DatabaseBridge Plugin Manager mapping is changed. Boss attack pattern remains configurable separately by the encounter settings.

## 3. Runtime-to-art mapping

DatabaseBridge defaults in `CC_DatabaseBridge.js` are:

| Runtime condition | Database role | Default Enemy ID | Default battler |
|---|---|---:|---|
| `isBoss` | boss | 5 | Hi_monster |
| `isRangedEnemy` | scout | 2 | Gnome |
| `attackPattern === "lane"` | brute | 3 | Crow |
| Otherwise | regular | 1 | Goblin |

The Enemy ID mappings are Plugin Manager parameters, so they can be reassigned without changing code. The role-selection rule itself currently has no support-enemy branch.

With DatabaseBridge enabled (the default), the runtime display name is also replaced with the mapped database Enemy name. Thus SLIME / RAIDER / WOLF currently display as Goblin when using the default binding; they are not visually or mechanically distinct Goblin variants.

### Artwork files in the repository

The tracked `project/img/` directory currently contains:

- `actor-animations/`
- `projectiles/`
- `skill-effects/`

There is no tracked `project/img/enemies/` directory or enemy battler image binary in this branch. The database names identify the expected battler resources, but this repository snapshot cannot verify that the matching images are present in the user's deployed RPG Maker project. Check the deployed project's `img/enemies/` folder before treating all five battlers as visually available.

## 4. What is and is not active today

### Active custom-battle behavior

- Regular enemies march and use a single-target melee attack when in valid range.
- Scouts use long-range attacks and a constrained vertical firing band.
- Brutes use the lane attack pattern and their slower / tougher runtime template.
- Bosses use footprint-aware movement, custom attack patterns and AoE damage scaling.
- Enemy movement, lane acquisition, target priority, crowd avoidance and combat engagement are handled by `CC_Prototype.js`.

### Database definitions not currently executed by the custom battle

The current custom battle does not automatically execute each Enemy record's native `actions` array or use its normal `params` array as the live runtime stat block.

DatabaseBridge's `bindEnemy()` resolves the Enemy record primarily for display identity: database name, battler name and battler hue. Its `applyEnemyNoteOverrides()` reads these optional note tags:

- `<CCBattleHP:...>`
- `<CCBattleDamage:...>`
- `<CCBattleSpeed:...>`
- `<CCBattleAttackInterval:...>`
- `<CCBattleAttackRange:...>`
- `<CCBattleAoeDamageRate:...>`

All five current `Enemies.json` Note fields are empty. Therefore, the live values in Section 2 come from the custom runtime templates, not from the visible HP / ATK / DEF values in the database table.

This is important for future balancing: changing Goblin's database HP from 200 to 250 will not by itself raise a regular enemy's custom-battle HP from 42. Use the custom runtime template or a supported note override.

## 5. Recommended roster using existing art only

This is the proposed design baseline, not an implementation change.

| Roster role | Reuse existing battler | Intended battlefield job | Recommendation |
|---|---|---|---|
| Frontliner / regular | Goblin | Reliable melee pressure; baseline enemy for time-to-defeat and time-to-base measurements | Keep as the standard reference |
| Scout / ranged | Gnome | Fragile backline attacker that pressures allies from range | Keep distinct through range and firing behavior |
| Brute / lane attacker | Crow | Slower, tougher enemy that threatens a whole lane | Keep as the primary formation-disruption enemy |
| Support (future) | Treant | Heals or reinforces nearby enemies, encouraging the player to remove support units | Reserve as the next new behavior profile; its database already defines Heal I, but custom healing must be implemented explicitly |
| Boss | Hi_monster | Large-footprint encounter with configurable patterns and AoE | Keep as the boss visual; vary encounter profiles before adding new boss art |

### Variants that do not require new sprites

After the existing roles are balanced, use controlled runtime stat variants:

1. **Quick regular:** lower HP, higher movement speed, same regular visual.
2. **Guard regular:** higher HP, lower speed, same regular visual or the current Brute visual if it is reassigned deliberately.
3. **Veteran Scout:** slightly tougher or faster ranged unit, keeping the Scout's range and line-of-fire rules.
4. **Brute variant:** adjust HP, damage or attack interval without changing its lane-attack role.

Avoid silently creating too many enemies that share one sprite and have no visible distinction. Use clear enemy name / role labels or a restrained existing UI marker for elite variants. Do not rely on unverified hue changes until the deployed images are inspected in MZ.

## 6. Recommended order of work

1. **Verify deployed battler files.** Confirm `Goblin.png`, `Gnome.png`, `Crow.png`, `Treant.png` and `Hi_monster.png` exist in the actual game's `img/enemies/` directory. Review them at 1280×720.
2. **Lock the initial four active roles.** Keep Regular, Scout, Brute and Boss as the baseline. Do not add a fifth runtime behavior just because an Enemy database record exists.
3. **Balance the current templates.** Measure time to defeat, time to reach the base, damage received per ally and how often the Brute lane pattern forces repositioning. Change one archetype at a time.
4. **Decide whether Treant becomes Support.** If accepted, add an explicit support role mapping and custom-battle healing behavior. Do not assume its native Heal I action runs automatically.
5. **Add no new art-dependent role until the existing roster has clear jobs.** Only commission / create new enemy sprites when a required gameplay distinction cannot be communicated by the existing battlers and UI.

## 7. Validation status

- RPG Maker Enemy records #1–#5 inspected: PASS.
- Native skill names for enemy action IDs inspected: PASS.
- Runtime enemy templates and boss footprint profiles inspected: PASS.
- DatabaseBridge default visual-role mappings inspected: PASS.
- Enemy image binaries available in this Git branch: NOT PRESENT under `project/img/`; deployed MZ `img/enemies/` availability remains unverified.
- Runtime implementation changes: NONE.
- RPG Maker MZ in-game playtest: NOT REQUIRED for this source-only audit; future behavior or balancing changes will require separate playtests.

## Source files inspected

- `project/data/Enemies.json`
- `project/data/Skills.json`
- `project/js/plugins/CC_Prototype.js` — `BOSS_FOOTPRINT_PROFILES`, `createEnemyGroupSchedule()`, `createEnemyQueue()`, `updateEnemyAttacksAndMovement()`
- `project/js/plugins/CC_DatabaseBridge.js` — default Enemy ID parameters, `applyEnemyNoteOverrides()`, `enemyDatabaseRole()`, `bindEnemy()`
- `project/img/` directory listing
