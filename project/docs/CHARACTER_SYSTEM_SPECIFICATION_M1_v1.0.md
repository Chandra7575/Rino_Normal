# Character System Specification — M1

**Specification:** M1 / v1.0  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine target:** RPG Maker MZ 1.8.0  
**Display baseline:** 1280×720 / 16:9  
**Platforms:** Windows / Android  
**Status:** Approved architecture contract for implementation planning; no runtime code or live database changes are included  
**Date:** 2026-12-19

## 1. Purpose and scope

This document turns the Character System Long-Term Roadmap into an implementable data contract. It defines how Actors are classified, how their individual active skills are assigned, where skill behavior is stored, how progression remains Actor-specific, how metadata is validated, and how the current class-based implementation transitions safely.

M1 is documentation-only. Do not add the proposed tags to the user's live RPG Maker database and do not replace plugins based on this document alone. The next implementation milestone is M2, which adds a read-only character data registry while preserving all existing battle behavior.

### M1 design outcomes

- Separate Attribute, Strategic Role, Combat Archetype, and Individual Skill Kit.
- Make every Actor's skills independent of the Actor's class and primary Strategic Role.
- Use stable database IDs rather than display names as references.
- Keep tactical execution in the custom battle engine; do not activate native MZ MP/TP or Game_Action behavior by accident.
- Preserve current battle, progression, animation, save, and plugin-order behavior during migration.
- Parse and validate static data once; do not parse Note fields or scan the databases in the frame update loop.

## 2. Character model

Every playable Actor has the following four independent dimensions:

| Dimension | Cardinality | Canonical values | Owner |
|---|---:|---|---|
| Attribute | Exactly one | FIRE, WATER, WIND, LIGHT, DARK, NEUTRAL | RPG Maker Actor metadata |
| Strategic Role | Exactly one primary role | ATTACKER, BREAKER, BUFFER, DEBUFFER, BOOSTER, HEALER, TANK, JAMMER | RPG Maker Actor metadata |
| Combat Archetype | Exactly one | WARRIOR, KNIGHT, ARCHER, MAGE | RPG Maker Class metadata |
| Active Skill Kit | Up to three assigned slots initially | Slot 1, Slot 2, Slot 3 | RPG Maker Actor metadata, referencing RPG Maker Skill IDs |

An optional battle-start passive ability remains a separate assignment, with the existing design limit of at most one such passive per Actor. It must not be confused with the passive-stat progression tree.

These dimensions must not be inferred from one another. In particular:

- Attribute does not infer Strategic Role or Combat Archetype.
- Strategic Role does not restrict the content or effect of an Actor's skills.
- Combat Archetype controls battlefield movement, range, basic-attack style, and compatible animation behavior; it does not grant a shared skill kit.
- Each skill's actual effects determine its function. A skill may serve a purpose outside its owner's primary Strategic Role.

The initial UI continues to show three active skill slots. The internal representation is slot-based data, not class-specific hardcoded skill arrays. Increasing the visible slot count is a separate future UI/game-design change.

## 3. Attribute specification

Each Actor has exactly one Attribute.

| Value | Standard visual colour |
|---|---|
| FIRE | Red |
| WATER | Blue |
| WIND | Green |
| LIGHT | Orange |
| DARK | Purple |
| NEUTRAL | Silver / white |

### Attribute behavior in M1

- Attribute is identity and presentation metadata only.
- Missing or invalid Attribute resolves safely to NEUTRAL and produces a one-time diagnostic.
- Attribute does not change damage, defense, status chance, or enemy matchup in M1.
- No elemental advantage cycle, resistance table, or Neutral combat exception is defined by this specification.
- A future visual effect may use the Attribute to tint a per-instance Sprite. It must not recolour a shared source Bitmap used by another projectile or actor.
- The first planned use is the Mage's magical basic-attack projectile. The current Archer arrow asset, release timing, impact behavior, and visuals are protected from change in that feature.

The planned MZ Actor Note tag is:

`<CCBattleAttribute:FIRE>`

Allowed values are case-insensitive. The canonical stored value is uppercase. Exactly one distinct valid value is allowed. Duplicate copies of the same value may be treated as one value; conflicting distinct values resolve to NEUTRAL with a diagnostic. Unknown values resolve to NEUTRAL with a diagnostic.

## 4. Strategic Role specification

Each Actor has exactly one primary Strategic Role.

| Value | Primary team contribution | Deliberate distinction |
|---|---|---|
| ATTACKER | Direct damage and target defeat | May also carry support, status, or control skills |
| BREAKER | Breaks defenses, gauges, armor, stability, or another explicitly implemented break resource | A break resource must exist before a skill can claim to break it |
| BUFFER | Improves ally combat capabilities such as ATK, DEF, critical rate, or resistance | Primarily improves capability/stat quality |
| DEBUFFER | Reduces enemy capabilities such as ATK, DEF, resistance, or damage output | Primarily weakens enemy stats or defenses |
| BOOSTER | Improves tempo or resource flow, such as Mana generation, cooldown recovery, or action frequency | Primarily changes timing, tempo, or resources |
| HEALER | Restores HP and supports ally survival | Healing, cleansing, and recovery remain distinct effect types |
| TANK | Absorbs, redirects, or prevents incoming damage and protects allies | Protection and threat-management are distinct from merely having high DEF |
| JAMMER | Disrupts or restricts enemy actions through control effects | Primarily interferes with actions, such as stun, slow, silence, or interruption |

The planned MZ Actor Note tag is:

`<CCBattleStrategicRole:ATTACKER>`

Allowed values are case-insensitive and normalize to uppercase.

### Missing / invalid Strategic Role

- Missing or invalid role resolves to `UNASSIGNED`, not to ATTACKER and not to a role inferred from the Class.
- UNASSIGNED is a metadata/display state only; it must not prevent the Actor from loading into a battle or change their existing Combat Archetype behavior.
- The registry logs a one-time warning containing the Actor ID.
- New production Actors should have an explicit valid Strategic Role before roster release.

Strategic Role is descriptive and future-facing. It must not be used as a permission check that rejects skills outside the Actor's specialty.

## 5. Combat Archetype and Class compatibility

The four existing Combat Archetypes remain:

- WARRIOR — close-range physical combat.
- KNIGHT — defensive melee combat.
- ARCHER — ranged physical combat.
- MAGE — ranged magical combat.

The current Class Note tag is:

`<CCBattleRole:ARCHER>`

It currently resolves the tactical Combat Archetype, despite the historical word "Role" in its name. The canonical future tag is:

`<CCBattleArchetype:ARCHER>`

### Backward-compatible resolution contract

1. The existing `CCBattleRole` tag remains supported during and after the migration.
2. A valid `CCBattleArchetype` tag is authoritative when present.
3. If both tags are present and valid but disagree, use the canonical `CCBattleArchetype` value and emit a conflict warning identifying the Class ID. The user must correct the duplicate metadata.
4. If the canonical tag is missing or invalid but the legacy tag is valid, use the legacy value.
5. If neither tag yields a valid value, retain the existing Database Bridge fallback to the original prototype slot archetype and emit a warning.
6. Class names must never infer the Combat Archetype.
7. No current Actor/Class assignment is changed by the M1 document or by a naming-only migration.

A future migration may rename the legacy tags in the local database, but it must not be required for the registry to resolve existing projects.

## 6. Individual active skill-kit assignment

### 6.1 Actor-owned slot assignments

Each Actor owns their active skill assignments. The planned Actor Note tags are:

`<CCBattleSkillSlot1:17>`  
`<CCBattleSkillSlot2:18>`  
`<CCBattleSkillSlot3:19>`

The numbers above are examples only, not actual IDs from the user's database.

Rules:

- The value is an RPG Maker Database → Skills ID.
- A slot may be omitted; omitted means the slot is empty.
- A skill assigned to a slot must reference an existing, valid `$dataSkills[id]` record.
- A given Skill ID may appear only once in one Actor's three active slots. Duplicate use by the same Actor is rejected for the duplicate slot and diagnosed.
- Different Actors may intentionally reference the same Skill ID. Their runtime state and progression remain independent per Actor.
- Assignments are read from the Actor database record, not inferred from the Actor's Class or the MZ Class learning list.
- Changing an Actor's Class changes their Combat Archetype only. It does not replace their skill kit.
- The skill's name, icon and description come from the referenced MZ Skill record.
- The custom battle engine remains authoritative for tactical cost, cooldown, targeting, execution and effects.

The active slots remain in the same order as the battle UI. A missing or invalid slot must not cause later slots to shift position.

### 6.2 Optional battle-start passive ability

The existing design allows at most one battle-start passive ability per Actor. Keep it separate from the three active slots and from the passive-stat progression tree.

The future assignment format is reserved as:

`<CCBattleBattlePassive:42>`

This tag is not required for M2 or the first skill-kit migration. It must not be used until a passive-ability execution contract exists. If absent, the Actor has no individually assigned battle-start passive.

### 6.3 Native MZ learning is not implicitly enabled

The Actor's custom battle kit is independent of `Game_Actor.isLearnedSkill()`, Class skill learnings, MP/TP costs, native damage formulas, scopes, occasions, weapon requirements, and native `Game_Action` execution.

If native skill learning or menu use is desired later, it requires a separate design. Do not accidentally gate a custom battle slot because a native MZ learning list does not contain its Skill ID.

## 7. Skill identity and tactical definition ownership

Use three layers per skill:

1. **RPG Maker Skill record (`$dataSkills`)** — Skill ID, name, icon, and description. This is the player-facing identity.
2. **Actor slot assignment** — specifies which Skill ID occupies each Actor's active slot.
3. **Custom battle definition** — defines the tactical rules executed by the prototype.

### 7.1 Custom definition file

The long-term target is a separate versioned JSON data file:

`data/CC_BattleSkillDefinitions.json`

The file is keyed by RPG Maker Skill ID. It contains only custom battle behavior, not duplicated display names or descriptions.

Illustrative structure (IDs and values are examples):

```json
{
  "schemaVersion": 1,
  "skills": {
    "17": {
      "manaCost": 1,
      "cooldownSeconds": 7,
      "targeting": {
        "type": "singleEnemy",
        "range": "actor"
      },
      "effects": [
        {
          "type": "damage",
          "power": {
            "mode": "flat",
            "value": 52
          },
          "element": "source"
        }
      ],
      "presentation": {
        "animationSlot": 1
      }
    }
  }
}
```

The live M4A implementation is schema v1 in [BATTLE_SKILL_DEFINITION_SCHEMA_V1.md](BATTLE_SKILL_DEFINITION_SCHEMA_V1.md), stored at data/CC_BattleSkillDefinitions.json. This earlier illustrative object shows the core ownership boundary only; its Skill ID and fields are not an alternate format.

### 7.2 Definition contract

Each definition must be validated before battle use. At minimum it describes:

- `manaCost`: non-negative tactical Mana cost.
- `cooldownSeconds`: non-negative cooldown duration in seconds.
- `targeting`: validated target type and any range / area constraints.
- `effects`: an ordered array of one or more supported effect operations.
- `presentation`: optional animation slot, projectile visual, or other presentation metadata.

Initial target type names must cover the current behavior: `self`, `singleEnemy`, `multipleEnemies`, `singleAlly`, and `allAllies`. More specific patterns such as an area around a primary target must be explicit fields in the targeting contract rather than hidden in a class-name branch.

Effect definitions must use registered effect type names and validated parameters. Do not execute JavaScript, `eval`, arbitrary formulas, or source code from database Notes/JSON. Initial damage power modes may include a flat base amount and a documented ATK coefficient. Further scaling modes must be added as explicit validated data types.

Effects execute in declared order. Each handler must return a structured result describing valid targets, affected targets, damage/healing applied, status changes, and whether the skill counts as successful. Failed validation or no legal target must not consume Mana or start cooldown.

### 7.3 Element attribution

For a damage effect, `element: "source"` means use the attacking Actor's resolved Attribute. A future skill may declare a valid explicit Attribute override when a skill is intentionally of another element. Omitted element defaults to source Attribute. Neutral is a valid Attribute.

This property initially affects only visual tint / effect presentation. It must not change damage until the separate elemental-combat milestone is approved.

## 8. Reusable effect-handler registry

The implementation should use reusable, registered effect handlers rather than one new branch per character or Skill ID.

Planned effect families:

| Family | Examples |
|---|---|
| Damage | Single target, multi-target, area, multi-hit, damage-over-time application |
| Healing | Single ally, multiple allies, fixed or percentage HP recovery |
| Buff | ATK, DEF, SPD, critical rate, resistance |
| Debuff | ATK reduction, DEF reduction, vulnerability, resistance reduction |
| Control | Stun, slow, silence, interruption, action restriction |
| Break | Armor/gauge/stability reduction, stagger or break-state application |
| Resource | Mana recovery, cooldown reduction, action-tempo changes |
| Protection | Guard, damage redirection, ally protection; shields only if separately approved |

A skill may contain multiple effects from different families. Strategic Role is not used by the effect handler to decide whether the skill can execute.

### Damage pipeline protection

Existing damage behavior must continue to pass through the established damage integration layers. The refactor must preserve, where applicable:

- ATK and DEF modifiers from Buff/Debuff.
- DEF, DMG RES and Guard mitigation for incoming damage.
- Critical hit context and passive scaling.
- Skill Chain multipliers and slot context.
- Damage popup typing and actual HP-delta display.
- Status application and status-tick exclusions.
- Enemy defeat, target invalidation, mana reward, and battle-result checks.

Do not bypass `damageEnemy` or existing typed-damage APIs with direct HP writes when implementing a new effect. Healing must use a corresponding validated recovery API and refresh the affected Actor UI/status as required.

## 9. Progression and persistent save ownership

### 9.1 Stable ownership

Skill progression is owned by the pair **(Actor ID, Skill ID)**. In practice, each `Game_Actor` stores its own ranks, keyed by Skill ID within that Actor's save data.

This ensures:
- Two Actors using the same Skill ID can have different skill ranks.
- Replacing a skill in one Actor's slot does not transfer its rank to another skill.
- Reordering the three slots does not lose a skill's rank.
- Changing Combat Archetype does not move a skill rank to another Actor or class.

The display name is never used as a save key.

### 9.2 Preserve the current progression economy

During the first migration retain:

- One Skill Point per newly reached character level.
- Skill Levels 1–5.
- One Skill Point per skill-level upgrade.
- The current five universal passive branches and their existing effects.
- Current passive rank caps and costs.
- Current Actor-owned storage and normal RPG Maker save persistence.
- Current battle-start passive design limit (maximum one), pending its own execution contract.
- Existing no-refund/no-respec behavior.

The existing progression implementation uses role-based keys such as `warriorPowerSlash`, `archerVolley`, and `mageNova`. These are legacy effect identifiers, not long-term Skill IDs.

### 9.3 Migration from legacy skill keys

During M3, create an explicit migration table from each known legacy custom key to the corresponding native Skill ID, using the existing `<CCBattleSkill:...>` adapter mapping in the user's actual database.

Migration rules:

1. Resolve the current Actor's old class-based skill list and its existing custom key-to-database-Skill mapping.
2. Copy each saved skill level to the new Actor-owned Skill ID key only when the mapping is unique and valid.
3. Do not guess a Skill ID, use a display name, or migrate a key to multiple records.
4. If a mapping is missing or ambiguous, retain the old key and its level unchanged, emit a diagnostic, and keep a compatibility fallback until the mapping is corrected.
5. Never reset skill levels, grant free levels, charge extra points, or merge two different legacy keys into one new Skill ID without an explicit mapping rule.
6. Version the migration, make it idempotent, and retain old fields until regression testing confirms the migrated data.
7. Preserve Skill Points, lifetime-earned points, highest-level tracking, passive ranks, and all unrelated save fields.

### 9.4 Passive specialization remains a separate decision

The current passive system gates critical branches by Combat Archetype (WARRIOR / ARCHER / MAGE). Introducing eight Strategic Roles must not silently change those gates.

For the initial migration:
- Preserve every current passive rank and current effect/eligibility behavior.
- Do not reinterpret critical ranks as ATTACKER-only or otherwise infer a new Strategic Role mapping.
- Design a separate specialization-access table for the eight Strategic Roles before changing passive branch eligibility.
- If eligibility changes later, saved ranks remain stored and inactive where appropriate; migration must not delete or duplicate purchased ranks.

The existing detailed passive design remains authoritative for current passive behavior: [PASSIVE_STAT_SYSTEM_DESIGN.md](PASSIVE_STAT_SYSTEM_DESIGN.md).

## 10. Character data registry contract

M2 will introduce a read-only registry that resolves and normalizes the static data.

### Registry responsibilities

- Resolve the configured database Actor record.
- Parse Attribute and Strategic Role from Actor Notes.
- Resolve Combat Archetype from the Actor's Class Notes using the backward-compatible rules in Section 5.
- Resolve active Skill IDs from Actor Note slot tags.
- Validate each referenced MZ Skill and custom skill definition when that definition file is introduced.
- Return immutable normalized records to the battle system.
- Expose diagnostics with Actor ID, Class ID, Skill ID, field name, and failure reason.

### Static normalized record (conceptual)

```js
{
  actorId: 1,
  attribute: "NEUTRAL",
  strategicRole: "UNASSIGNED",
  combatArchetype: "ARCHER",
  activeSkillIds: [17, 18, 19],
  battlePassiveSkillId: 0
}
```

Values above are illustrative only. The registry API's final exported method names and object shape may be adjusted during M2, but its meanings and fallback contracts must remain consistent with this specification.

### Loading and diagnostics

- Build the registry only after RPG Maker database loading is complete.
- Do not build it at plugin file evaluation if `$dataActors`, `$dataClasses`, or `$dataSkills` are not ready.
- Build lazily or through a database-loaded hook, then cache the result for the current game session.
- Do not rescan Notes, perform regular-expression parsing, or scan full database arrays from the per-frame update loop.
- Emit a warning once per invalid record/field rather than every frame.
- Invalid metadata must not crash battle startup.

Proposed diagnostic entry point:

`CC_CharacterRegistry.diagnostics()`

The exact method signature can be finalized during implementation. The API should report readiness, Actor records, missing/invalid metadata, duplicate slot assignments, missing Skill IDs, and unsupported tactical definitions.

## 11. Roster and Actor-ID mapping boundary

The current Database Bridge has plugin parameters for one Actor ID per original prototype slot (WARRIOR, KNIGHT, ARCHER, MAGE). This is a transitional deployment mechanism, not the long-term roster architecture.

Long-term requirements:

- Character data resolution must work for any valid RPG Maker Actor ID, not only the four currently configured IDs.
- Combat Archetype is resolved from the selected Actor's Class, not from their Actor ID or display name.
- The future roster/deployment system must choose Actor IDs independently of their Combat Archetype.
- Multiple Actors may share the same Combat Archetype and still retain different Attributes, Strategic Roles, animation profiles, and skill kits.
- M2 may retain the current four-slot deployment path; generic roster selection is a later milestone and must not be smuggled into a metadata-only change.

This separation avoids locking the project into exactly one character per Combat Archetype.

## 12. Animation and projectile ownership

Animation remains Actor-ID-owned, consistent with the current `CC_ActorAnimation.js` profile resolver. Changing an Actor's Combat Archetype must not silently transfer another Actor's animation atlas or pivot profile. If a future archetype/animation compatibility rule is needed, it must be explicit and diagnosable.

The first elemental projectile feature is planned as follows:

- Apply only to the Mage's magical basic attack initially.
- Use one shared projectile texture where practical, with Attribute-specific tint on each projectile Sprite instance.
- FIRE red, WATER blue, WIND green, LIGHT orange, DARK purple, NEUTRAL silver/white.
- Track a valid target and apply damage only at impact, following the existing Archer projectile's safe lifecycle pattern.
- Preserve critical/BuffDebuff attacker context, damage popups, target invalidation behavior, defeat handling, mana reward, and battle cleanup.
- Synchronize projectile release with the Mage attack animation once Michelle's animation profile is ready. Do not introduce a premature hardcoded frame assumption.
- Do not change Rino's current arrow artwork, timing, release callback, or impact behavior.

Attribute-based damage/weakness/resistance is a later independent combat design.

## 13. Performance and compatibility requirements

The following are acceptance requirements, not optional optimization ideas:

| Area | Requirement |
|---|---|
| Engine | RPG Maker MZ 1.8.0 APIs only; do not rely on later MZ APIs |
| Layout | 1280×720 / 16:9 responsive placement |
| Platforms | Windows and Android |
| Parsing | Parse/validate static Note data once after database load |
| Lookup | Cache normalized data by stable database IDs |
| Frame loop | No Note regex parsing, full database scans, repeated JSON parsing, or avoidable per-frame allocations |
| Effects | Reusable typed handlers with validated parameters; no `eval` or arbitrary code formulas |
| Assets | Load on demand; reuse shared textures; tint Sprite instances rather than mutate shared Bitmaps |
| UI | Refresh only when Actor, slot, cooldown, progression, or relevant metadata changes |
| Plugin integration | Preserve the stable eight-plugin order and current optional positions unless a documented dependency requires a deliberate change |
| Saves | Versioned, idempotent migration; stable Actor/Skill IDs; no display-name keys |
| Diagnostics | Useful one-time warnings; invalid metadata must not crash battle startup |

No object pooling or elaborate cache policy should be introduced without profiling that demonstrates a need. The registry itself should remove repeated work rather than add a per-frame abstraction layer.

## 14. Migration sequence and acceptance gates

| Milestone | Work | Required acceptance |
|---|---|---|
| **M1 — Specification** | This document: enums, metadata contract, skill assignment, tactical definitions, progression ownership, fallbacks and migration. | Design approved before database tags or code changes. |
| **M2 — Character Data Registry** | Add read-only Actor/Class/Skill metadata resolver and diagnostics. | All current Actors resolve with no battle behavior changes; old Class Note tags still work. |
| **M3 — Actor Skill Kit Resolver** | Resolve the three per-Actor Skill ID slots and the optional future passive assignment. | Reid/Actor 1, Priscilla/Actor 2 and Michelle/Actor 4 resolve their assigned skills; no hardcoded Skill IDs in source. |
| **M4 — Reusable Skill Execution** | Load versioned definitions and dispatch supported effects through shared handlers. | The six existing skills retain Mana, cooldown, targeting, damage, Guard, critical, chain, popup and progression behavior. |
| **M5 — Save Migration and Existing Actor Regression** | Migrate legacy skill keys and verify saves. | Old/new saves preserve Actor-specific skill levels, points, passive ranks and progression. |
| **M6 — Character UI / Progression** | Display Attribute and Strategic Role; bind the current three skill slots and progression to Actor-owned Skill IDs. | 1280×720 layout and existing user-confirmed progression interactions remain correct. |
| **M7 — Roster Expansion** | Add the Knight Actor and finish Michelle's animation profile/assets. | Knight and existing three Actors pass MZ 1.8.0 checks. |
| **M8 — Mage Projectile Visual** | Add Attribute-tinted Mage basic-attack projectile, including Neutral. | Correct timing, target following, impact-only damage, cleanup and unchanged Archer behavior. |
| **M9 — Elemental Combat Design** | Specify and implement advantage, resistance, and status interactions separately. | Explicit balance table and damage-order tests approved before implementation. |

Every code milestone requires source checks and a dedicated actual RPG Maker MZ 1.8.0 Playtest checklist. Source-level harnesses do not count as confirmation in the user's project. Android performance validation remains a separate requirement.

## 15. Protected current behavior

The migration must not intentionally change:

- The stable eight-plugin load order or optional plugin positions.
- Existing Actor assignments: Actor 1 → ARCHER, Actor 2 → WARRIOR, Actor 4 → MAGE; the KNIGHT Actor slot remains unassigned until the user adds a Knight.
- Single ally per grid cell, current movement, collision, target selection, manual focus, Auto Battle and action locks.
- The custom Mana economy, current cooldown semantics, three active UI slots, damage formulas, critical hit and Skill Chain behavior, popups, status effects, Guard and buff/debuff calculations.
- Actor-ID-owned animation profiles and current animation timing / grounding.
- Existing Skill Point balances, skill levels, passive ranks, and save contents.
- The current skill metadata adapter until a tested replacement path is available.

Current assignments describe Combat Archetype only. Attribute and Strategic Role values for each existing Actor are not invented by this specification; they must be assigned explicitly in the local MZ database after M2 is ready.

## 16. Current implementation boundary

At the time of this specification:

- The current Class Note tag `<CCBattleRole:...>` still resolves the four Combat Archetypes.
- The current `CC_SkillDatabaseAdapter.js` v0.1.0 maps six native Skill records to six predefined custom battle keys for display metadata.
- Current skill execution and Auto Skill decisions remain substantially class/configuration-driven.
- The six Attribute and eight Strategic Role registries are not implemented.
- Actor-owned Skill ID slot resolution is not implemented.
- The general versioned skill-definition file and reusable effect-handler registry are not implemented.
- The Mage elemental projectile is not implemented.
- No elemental matchup/damage rules are approved.
- No new Knight Actor is created by this specification.

Do not enter the proposed tags into the live database until M2 implementation is ready and its installation/playtest instructions are published.

## 17. Related documents

- [Character System Long-Term Roadmap](CHARACTER_SYSTEM_LONG_TERM_ROADMAP.md)
- [Installation and plugin order](INSTALL.md)
- [Version and validation manifest](VERSION.txt)
- [Passive-stat system and role-specialization design](PASSIVE_STAT_SYSTEM_DESIGN.md)
- [Skill Database Adapter v0.1.0 changelog](CHANGELOG_SKILL_DATABASE_ADAPTER_0.1.0.md)
- [Skill Database Adapter v0.1.0 Playtest checklist](PLAYTEST_SKILL_DATABASE_ADAPTER_0.1.0.md)
