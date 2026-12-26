# Enemy Roster & Custom Enemy Replacement Audit v1

**Repository:** `Chandra7575/Rino_Normal`  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine target:** RPG Maker MZ 1.8.0 · 1280×720  
**Audit date:** 2026-12-25  
**Scope:** Existing enemy database records, custom-battle runtime archetypes, DatabaseBridge visual bindings, and enemy image files tracked by this repository.

## Executive summary

**Direction correction:** the existing Goblin, Gnome, Crow, Treant and Hi_monster battlers are temporary database / visual placeholders. The intended production roster uses original custom enemy designs and artwork. Do not treat the stock RPG Maker battlers as the final visual direction.

The current branch still exposes four runtime combat profiles and maps those profiles to four of the five configured RPG Maker Enemy records:

- Regular melee → Goblin (Enemy #1)
- Scout / ranged → Gnome (Enemy #2)
- Brute / lane attacker → Crow (Enemy #3)
- Boss → Hi_monster (Enemy #5)

Treant (Enemy #4) is not selected by the default runtime-role mapping. Its database Heal I action is only a placeholder reference for a possible future support behavior; the custom support role must be implemented explicitly.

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

## 3. Current placeholder mapping (not the production art direction)

DatabaseBridge defaults in `CC_DatabaseBridge.js` currently map runtime profiles to these existing database placeholders:

| Runtime condition | Database role | Default Enemy ID | Default battler |
|---|---|---:|---|
| `isBoss` | boss | 5 | Hi_monster |
| `isRangedEnemy` | scout | 2 | Gnome |
| `attackPattern === "lane"` | brute | 3 | Crow |
| Otherwise | regular | 1 | Goblin |

The Enemy ID mappings are Plugin Manager parameters, so they can be reassigned without changing code. The role-selection rule itself currently has no support-enemy branch.

With DatabaseBridge enabled (the default), the runtime display name is also replaced with the mapped database Enemy name. Thus SLIME / RAIDER / WOLF currently display as Goblin when using the default binding; they are not visually or mechanically distinct Goblin variants.

### Current artwork availability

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

## 5. Required custom enemy roster

This is the recommended original-art production roster. The existing database battlers listed above are temporary placeholders and should be replaced as custom artwork becomes available. Keep runtime behavior profiles separate from visual identity so art replacement does not require rewriting movement / targeting logic.

| Custom roster role | Required custom visual identity | Intended battlefield job | Priority |
|---|---|---|---|
| Regular melee | Original grunt / infantry enemy | Reliable melee pressure; baseline for time-to-defeat and time-to-base measurements | Must-have |
| Scout / ranged | Original light / ranged enemy | Fragile backline attacker that pressures allies from range | Must-have |
| Brute / lane attacker | Original heavy / lane-breaker enemy | Slower, tougher enemy that threatens a whole lane | Must-have |
| Support | Original healer / buffer enemy | Heals or reinforces nearby enemies, encouraging the player to remove support units | Later; requires a new custom-battle support action |
| Boss | Original large / elite enemy design | Large-footprint encounter with configurable patterns and AoE | Must-have for boss content |

**Minimum first production batch:** four custom designs (Regular, Scout, Brute, Boss). Add the Support design when its healing / buff behavior is ready. This avoids spending art effort on a role that cannot yet execute its intended mechanic.

### Variants after the custom base roster exists

After each custom base role has a distinct visual, use controlled runtime stat variants:

1. **Quick regular:** lower HP, higher movement speed; same custom regular design is acceptable for a first stat variant.
2. **Guard regular:** higher HP, lower speed; use a clearly marked armor / palette variation only after the underlying custom base art is approved.
3. **Veteran Scout:** slightly tougher or faster ranged unit, keeping the Scout's range and line-of-fire rules.
4. **Brute variant:** adjust HP, damage or attack interval without changing its lane-attack role.

Avoid silently creating too many enemies that share one sprite and have no visible distinction. Reusing one custom base sprite for early stat variants is acceptable temporarily, but named elite variants should eventually receive a readable silhouette, armor, color or UI identity. Do not rely on hue changes as the only distinction until verified in MZ.

## 6. Recommended order of work

1. **Lock the custom enemy art brief.** Approve the four must-have custom designs: Regular, Scout, Brute and Boss. Define silhouette, equipment, palette, scale, facing and animation expectations before producing final sprites.
2. **Confirm the deployed image pipeline.** Check the project's actual `img/enemies/` resources and the way DatabaseBridge loads `battlerName`. The Git branch currently does not track enemy battler binaries under `project/img/`.
3. **Create and integrate custom battlers by database ID.** Keep the current runtime role mapping initially; replace each Enemy record's `battlerName` and display name with the matching custom identity after assets are approved. Avoid changing combat stats in the same commit as art integration.
4. **Balance the four runtime profiles.** Measure time to defeat, time to reach the base, damage received per ally and how often the Brute lane pattern forces repositioning. Change one archetype at a time.
5. **Design the Support behavior and its custom art together.** Treant's Heal I database record is not a live custom-battle action. Add the support profile / explicit healing behavior only after its rules and tests are specified.
6. **Create stat variants only after base visuals are readable.** Use database / runtime stat tuning first; commission additional variant art only when its gameplay distinction needs a stronger visual signal.

## 7. Validation status

- RPG Maker Enemy records #1–#5 inspected: PASS.
- Native skill names for enemy action IDs inspected: PASS.
- Runtime enemy templates and boss footprint profiles inspected: PASS.
- DatabaseBridge default visual-role mappings inspected: PASS.
- Enemy image binaries available in this Git branch: NOT PRESENT under `project/img/`; deployed MZ `img/enemies/` availability remains unverified.
- Production custom enemy artwork: NOT YET PROVIDED / TRACKED. The four-role custom art set is a future asset task, not an implementation completed by this audit.
- Runtime implementation changes: NONE.
- RPG Maker MZ in-game playtest: NOT REQUIRED for this source-only audit; future behavior or balancing changes will require separate playtests.

## Source files inspected

- `project/data/Enemies.json`
- `project/data/Skills.json`
- `project/js/plugins/CC_Prototype.js` — `BOSS_FOOTPRINT_PROFILES`, `createEnemyGroupSchedule()`, `createEnemyQueue()`, `updateEnemyAttacksAndMovement()`
- `project/js/plugins/CC_DatabaseBridge.js` — default Enemy ID parameters, `applyEnemyNoteOverrides()`, `enemyDatabaseRole()`, `bindEnemy()`
- `project/img/` directory listing
