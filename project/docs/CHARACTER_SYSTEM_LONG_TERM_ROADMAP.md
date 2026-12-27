## Current Shizuru skill source candidates

Shizuru / Actor 3 has Saint Heal (167) in Slot 1 and Protection (168) in Slot 2.

**Saint Heal:** Costs 1 Mana and has a 10-second cooldown. It automatically selects the living deployed ally with the lowest HP percentage, including Shizuru; party order breaks ties and the queued target is re-evaluated before activation. Healing is `floor(Effective ATK × [1 + 0.10 × (Skill Level − 1)])`, using live Actor ATK including equipment, ATK passive ranks and active ATK buffs. At the current level-1 loadout, Shizuru has 23 Effective ATK, so the heal is 23 HP at Skill Level 1 and 32 HP at Level 5. It cannot revive or overheal. Auto Skill is disabled. Existing caster / recipient VFX are unchanged.

**Protection:** Applies independent 12-second physical-damage barriers to living allies within 150 tactical pixels. It costs 1 Mana, has a 12-second cooldown, and scales from 8% of Shizuru Max HP at Skill Level 1 to 11.2% at Level 5. Auto Skill is disabled.

The Saint Heal recovery implementation is source-integrated; core v0.9.9.123 also provides an expected-heal preview and specific runtime failure diagnostics. Actual MZ 1.8.0 gameplay playtest remains pending. Protection's broader gameplay / VFX regression also remains pending.

# Character System — Long-Term Roadmap

**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720 (16:9)  
**Platforms:** Windows / Android  
**Status:** M1, M2, M2.1, M3, M4A/M4B, M4C1.1 and M4C2 are user-confirmed in RPG Maker MZ 1.8.0. M4C8 ordered Actor-owned damage / buff / status / debuff execution is source- and harness-verified; actual MZ Playtest is pending. M4C9 Damage Formula v1 is implemented in the active source candidate with six-plugin syntax PASS, 16/16 formula helper assertions and schema validation PASS; actual MZ 1.8.0 playtest is pending.  
**Revision:** 2026-12-22 (M4C9 Damage Formula v1 source integration)

## 1. Purpose

This roadmap establishes the long-term direction for character identity, individual skill kits, reusable battle effects, elemental presentation, and safe roster expansion.

The objective is to make new character content primarily data-driven. Adding an Actor should normally mean configuring database records, an animation profile, and that Actor's skill kit—not adding another class-specific branch to the battle engine.

This is a design and sequencing document. It does not by itself authorize database edits, balance changes, or new Actor assignments. Implementation should follow the staged contracts and regression gates below.

**Native battle-party selection:** `CC_Prototype.js` v0.9.9.75 now reads the active RPG Maker `$gameParty.battleMembers()` list and deploys only matching Database Bridge Actor IDs. This makes the built-in **Change Party Member** event command control the custom battle roster without changing Actor skill kits or tactical archetypes. The change passes syntax compilation and 7/7 focused party-selection assertions; actual MZ 1.8.0 Playtest is pending. See [the changelog](CHANGELOG_PARTY_EVENT_INTEGRATION_0.9.9.75.md) and [playtest checklist](PLAYTEST_PARTY_EVENT_INTEGRATION_0.9.9.75.md).

**Locked universal skill-slot architecture:** [SKILL_SLOT_ARCHITECTURE_LOCK.md](SKILL_SLOT_ARCHITECTURE_LOCK.md) is the permanent contract for every ally: Slot 1 / 2 are Normal Skills and Slot 3 is the Ultimate; Actor sheets map directly to `skill0` / `skill1` / `skill2`. This is not a class-specific rule. Redesign is permitted only for a fundamental engine limitation or a critical compatibility emergency.

**Latest Reid skill-runtime correction (2026-12-20):** The user reports that Concentration (Skill ID 162) still damages an enemy and appears to start Slot 1's cooldown in the local MZ runtime. The uploaded database confirms Reid / Actor 1 has fixed Actor Note assignments 161 / 162 / 163 and Hunter / Class ID 7 resolves to ARCHER; Class does not own the Actor skill kit. `CC_Prototype.js` v0.9.9.90 adds a Character Registry Skill ID-to-slot identity gate, recognizes Concentration independently of Combat Archetype, requires ID 162 in Slot 2 as the exact two-buff self skill, and blocks unsupported Actor-owned fallback dispatch. Only V8 syntax parsing has passed so far; runtime harness and actual MZ 1.8.0 playtest are pending. See [the changelog](CHANGELOG_ACTOR_SKILL_SLOT_IDENTITY_GUARD_0.9.9.90.md) and [the playtest checklist](PLAYTEST_ACTOR_SKILL_SLOT_IDENTITY_GUARD_0.9.9.90.md).

**Reid reference kit candidate:** `CC_Prototype.js` v0.9.9.78 and `CC_ActorSkillExecution.js` v0.4.1 now define Concentration (162) / Break Arrow (161) / Arrow Rain (163) in the locked slot order. The generic executor supports ordered flat damage and timed ally buffs; Critical reads temporary Physical Crit Rate UP; Concentration is removed from Archer Poison eligibility. Both MZ native target animations and custom slot-based Actor sheets remain separate. The changed JS sources pass parser checks and the tactical JSON parses, but actual MZ 1.8.0 validation is pending. Numerical effect values are provisional. See [the changelog](CHANGELOG_REID_SKILL_KIT_AND_SLOT_LOCK_0.9.9.77.md) and [playtest checklist](PLAYTEST_REID_SKILL_KIT_AND_SLOT_LOCK_0.9.9.77.md).

**Historical M4C4 presentation-only pilot:** the prior v0.3.1 name / description / native animation presentation work is superseded by the v0.4.0 skill executor candidate. The native presentation features are retained in v0.4.0; do not install the older standalone candidate as the current build.

**M1 completed:** [CHARACTER_SYSTEM_SPECIFICATION_M1_v1.0.md](CHARACTER_SYSTEM_SPECIFICATION_M1_v1.0.md) now defines the metadata tags, fallbacks, Actor-owned Skill ID slots, custom skill-definition file, effect-handler contract, progression/save migration, diagnostics, performance constraints, and regression gates. It is a design contract only; do not enter its proposed tags into the live database until M2 ships the registry and test instructions.

**M2 complete:** [CC_CharacterRegistry.js v0.1.0](../js/plugins/CC_CharacterRegistry.js) is implemented as optional plugin #15. JavaScript syntax compilation and 33 focused harness assertions passed. On 2026-12-19, the user confirmed in the actual RPG Maker MZ 1.8.0 project that the registry initialized, detected eight Actors, resolved the three configured Actor slots, and did not disrupt the reported battle regression. The 19 diagnostics were expected missing-metadata fallbacks. See [the M2 changelog](CHANGELOG_CHARACTER_REGISTRY_0.1.0.md) and [Playtest checklist](PLAYTEST_CHARACTER_REGISTRY_0.1.0.md).

**M2.1 complete:** [CC_DatabaseBridge.js v0.8.17](../js/plugins/CC_DatabaseBridge.js) consumes the registry's normalized Combat Archetype when plugin #15 is ready. It prefers canonical `<CCBattleArchetype:...>`, retains legacy `<CCBattleRole:...>`, and preserves prototype-slot fallback. The local parser remains available when the optional registry is unavailable. Full plugin syntax compilation and nine focused resolver cases passed. On 2026-12-19, the user confirmed in actual RPG Maker MZ 1.8.0 that Actors 1, 2 and 4 use the registry in live battle, while the unassigned Knight retains prototype fallback. See [the M2.1 changelog](CHANGELOG_DATABASE_BRIDGE_REGISTRY_INTEGRATION_0.8.17.md) and [Playtest checklist](PLAYTEST_DATABASE_BRIDGE_REGISTRY_INTEGRATION_0.8.17.md).

**M3 complete and user-confirmed:** [CC_ActorSkillKit.js v0.1.0](../js/plugins/CC_ActorSkillKit.js) is optional plugin #16, immediately after Character Registry #15. In actual RPG Maker MZ 1.8.0, the user confirmed all three Actor-owned kits resolve with five occupied slots, fixed empty-slot positions, unique legacy mappings, `ready: true`, and no diagnostic issues. The complete existing battle regression also passed; current class-based execution, Mana, cooldowns, targeting, Auto Battle, damage, criticals, chains, popups, statuses, animations and progression continue working. The resolver remains read-only; M4 owns the runtime migration. See [the M3 changelog](CHANGELOG_ACTOR_SKILL_KIT_RESOLVER_0.1.0.md) and [Playtest checklist](PLAYTEST_ACTOR_SKILL_KIT_RESOLVER_0.1.0.md).

**M4A/M4B complete and user-confirmed:** [CC_BattleSkillDefinitions.js v0.1.0](../js/plugins/CC_BattleSkillDefinitions.js) is optional plugin #17 immediately after Actor Skill Kit #16. [The schema v1 JSON](../data/CC_BattleSkillDefinitions.json) defines six skills by the confirmed native Skill IDs and records tactical costs, cooldowns, target geometry, ordered effects, per-skill Auto Skill conditions and existing Plugin Manager parameter overrides. The loader validates native database records, all six legacy mappings, all five occupied configured Actor slots and supported condition/effect types. Source syntax and focused valid/invalid/deferred-database harness cases passed. The user confirmed the exact ready / coverage / zero-issue diagnostics in actual RPG Maker MZ 1.8.0 on 2026-12-19. This confirms loading and validation only, not battle-effect execution. See the [schema](BATTLE_SKILL_DEFINITION_SCHEMA_V1.md), [changelog](CHANGELOG_BATTLE_SKILL_DEFINITIONS_0.1.0.md), [Playtest checklist](PLAYTEST_BATTLE_SKILL_DEFINITIONS_0.1.0.md) and [M4 source audit](M4_SOURCE_AUDIT_FINDINGS.md).

**M4C1.1 complete and user-confirmed:** [CC_ActorSkillExecution.js v0.1.1](../js/plugins/CC_ActorSkillExecution.js) is optional plugin #18 after Battle Skill Definitions #17. It resolves each configured deployed Actor's own Skill ID slots into validated definitions, supplies the native Skill identity and tactical metadata to the existing slot consumer, and prevents configured empty slots from inheriting Class defaults. It retains a per-Actor slot cache and preserves legacy fallback for Actors outside configured prototype slots. The initial MZ diagnostics exposed an incorrect native Scene_Battle hook target; v0.1.1 correctly hooks Scene_CCPrototype and reports dependenciesReady / sceneHookInstalled separately. JavaScript syntax and 16 focused harness assertions passed. On 2026-12-19, the user confirmed in actual RPG Maker MZ 1.8.0: ready=true, all three configured Actors detected, five of five occupied slots resolved, and issues=[]. The user also confirmed the skill slots and tested battle behavior work perfectly. This milestone is accepted. It is slot binding only: remaining effect dispatch and other Class-based runtime paths are still later M4 work. See [the M4C1 changelog](CHANGELOG_ACTOR_SKILL_EXECUTION_0.1.1.md) and [Playtest record](PLAYTEST_ACTOR_SKILL_EXECUTION_0.1.1.md).

**M4C2 generic single-target damage pilot accepted:** [CC_Prototype.js v0.9.9.73](../js/plugins/CC_Prototype.js) adds a narrow callback inside the existing `activateSkill()` method after common target, lock, movement, Mana and cooldown checks. [CC_ActorSkillExecution.js v0.2.0](../js/plugins/CC_ActorSkillExecution.js) handles only one flat direct-damage effect targeting one primary enemy. The current pilot definition is Reid / Actor 1 / Arrow Rain / Skill ID 163. It calls the existing `damageEnemy()` pipeline, preserves progression-resolved damage, and returns an explicit handled result; unsupported effect shapes retain legacy execution. [CC_StatusEffects.js v0.7.2](../js/plugins/CC_StatusEffects.js) now selects Poison / Burn by skill key (Archer Volley / Mage Nova), preventing class-wide status leakage to other skills. All three changed JavaScript files pass syntax compilation and the extracted execution helper passes 13/13 focused assertions. The user confirmed that the M4C2 update worked in the actual RPG Maker MZ 1.8.0 project on 2026-12-19. No full diagnostics dump or item-by-item checklist results were supplied; see the [playtest record](PLAYTEST_M4C2_GENERIC_DAMAGE_PILOT.md). See the [M4C2 changelog](CHANGELOG_M4C2_GENERIC_DAMAGE_PILOT.md) and [playtest checklist](PLAYTEST_M4C2_GENERIC_DAMAGE_PILOT.md).

**M4C3 generic area damage pilot implemented:** [CC_Prototype.js v0.9.9.74](../js/plugins/CC_Prototype.js) and [CC_ActorSkillExecution.js v0.3.0](../js/plugins/CC_ActorSkillExecution.js) extend the generic executor to support one flat damage effect against the definition-owned `areaAroundPrimary` target set. The pilot is Reid / Actor 1 / Break Arrow / Skill ID 161: nearest valid in-range primary, 125 px `enemyAreaDistance()` limit, and one-row `enemyRowDistance()` limit. Mana is paid once; each eligible hit uses the established `damageEnemy()` pipeline; slot cooldown is set once; a no-hit failure refunds Mana. The accepted M4C2 single-target Arrow Rain pilot remains supported. Both changed files pass syntax compilation and the extracted generic helper passes 16/16 focused assertions. Actual MZ 1.8.0 Playtest is pending. See the [M4C3 changelog](CHANGELOG_M4C3_GENERIC_AREA_DAMAGE_PILOT.md) and [playtest checklist](PLAYTEST_M4C3_GENERIC_AREA_DAMAGE_PILOT.md).

**Remaining M4C/M4D work:** M4C8 now implements ordered Actor-owned direct damage, timed buffs, status effects and supported enemy debuffs, including Plugin Manager parameter references and per-target chance settings. Its source/harness gates pass; actual MZ validation remains pending and Mage status/debuff acceptance is deferred until a Mage Actor joins the playable roster. **M4C9 Damage Formula v1 is now implemented in source:** one shared ATK/DEF resolver, live Actor ATK, Enemy database DEF, 85%–115% per-packet variance, formula-mode skill definitions, x2.00 base Critical and final Skill Chain flooring. Its exact-source formula helper passes 16/16 assertions and the six changed plugin files parse; actual MZ playtest is pending. Current skills have been converted and calibrated at their Class Level-1 ATK. Protection barrier execution is now implemented as a source candidate; remaining M4 work includes broader protection regression and the per-Actor Auto Skill condition evaluator. Keep legacy execution authoritative for non-Actor-owned prototype skills and unsupported effects. M5 still owns progression/save migration. Do not add another Actor or assign cross-archetype skills until the remaining runtime paths and complete battle regression pass.

## 2. Core architecture: four independent character dimensions

Every playable Actor is intended to have four independent properties:

| Dimension | Values / source | Responsibility |
|---|---|---|
| **Attribute** | FIRE, WATER, WIND, LIGHT, DARK, NEUTRAL; Actor data | Elemental identity, elemental interactions, and visual effects |
| **Strategic Role** | ATTACKER, BREAKER, BUFFER, DEBUFFER, BOOSTER, HEALER, TANK, JAMMER; Actor data | Describes the Actor's primary team contribution |
| **Combat Archetype** | WARRIOR, KNIGHT, ARCHER, MAGE; RPG Maker Class | Battlefield movement, attack range, positioning, attack behavior, and archetype-specific animation/action rules |
| **Individual Skill Kit** | Actor-specific assignments to RPG Maker Skill records | Defines that Actor's active skills and passive abilities |

These dimensions must not be inferred from one another. In particular:

- Attribute does not determine Strategic Role or Combat Archetype.
- Strategic Role describes a specialty; it does not restrict which skills the Actor can use.
- Combat Archetype controls how the Actor fights on the battlefield; it does not provide a shared character skill kit.
- Individual skills can perform functions outside their owner's primary Strategic Role.

Two Actors with the same Attribute, Strategic Role, and Combat Archetype may still have completely different skill kits and gameplay.

## 3. Attribute definitions

Each Actor has exactly one Attribute.

| Attribute | Visual identity |
|---|---|
| FIRE | Red |
| WATER | Blue |
| WIND | Green |
| LIGHT | Orange |
| DARK | Purple |
| NEUTRAL | Silver / white |

**Initial fallback:** an Actor with no valid Attribute tag resolves to NEUTRAL and produces a diagnostic warning when appropriate. An invalid value must never break battle startup.

The colour mapping is a presentation convention, not an elemental balance chart. The damage/weakness relationship between Attributes is intentionally not specified here. Neutral's advantage, resistance, and interaction rules also remain undecided until a separate combat-balance design is approved.

Attribute is intended to drive consistent visual language across compatible attacks and effects. The first planned use is a Mage magic projectile with per-instance tinting. The existing Archer arrow must remain unchanged during that first implementation unless a separate change is approved.

## 4. Strategic Role definitions

Each Actor has exactly one primary Strategic Role. It is descriptive and helps players understand team contribution; it is not a skill restriction or a replacement for Combat Archetype.

| Strategic Role | Intended responsibility | Boundary from related roles |
|---|---|---|
| **ATTACKER** | Focuses on direct damage and defeating targets. | May still carry buffs, debuffs, or control skills. |
| **BREAKER** | Weakens or breaks enemy defenses, break gauges, armor, stability, or other defined break resources. | The specific break resource and its rules require a separate combat design. |
| **BUFFER** | Improves ally combat capabilities, such as ATK, DEF, critical rate, or resistance. | Primarily improves capability/stat quality. |
| **DEBUFFER** | Reduces enemy capabilities, such as ATK, DEF, resistance, or damage output. | Primarily weakens enemy stats or defenses. |
| **BOOSTER** | Improves battle tempo or resource flow, such as Mana generation, cooldown recovery, or action frequency. | Primarily changes timing, tempo, or resources rather than core stats. |
| **HEALER** | Restores HP and supports ally survival. | Healing, cleansing, and recovery are distinct effect types; exact role scope can be expanded later. |
| **TANK** | Absorbs, redirects, or prevents incoming damage and protects allies. | Protection and threat-management behavior must be defined as reusable effects/rules. |
| **JAMMER** | Disrupts or restricts enemy actions through control effects. | Primarily interferes with actions, such as stun, slow, silence, or interruption. |

A skill may combine several functions. For example, an Attacker can apply Burn, a Healer can deal damage, or a Tank can apply a debuff. The Actor's primary role remains unchanged.

## 5. Combat Archetype and backward compatibility

The four existing Combat Archetypes remain:

- **WARRIOR:** close-range physical combat.
- **KNIGHT:** defensive melee combat.
- **ARCHER:** ranged physical combat.
- **MAGE:** ranged magical combat.

The current project resolves archetype through an RPG Maker Class Note tag:

`<CCBattleRole:ARCHER>`

The current tag name is historically ambiguous because it says "Role" while it actually selects the combat archetype. The eventual canonical naming target is:

`<CCBattleArchetype:ARCHER>`

Migration rules:

1. Do not repurpose `CCBattleRole` for the eight Strategic Roles.
2. Keep the existing `CCBattleRole` tag working during the transition.
3. Add support for the clearer archetype tag only after a Database Bridge compatibility change is designed and tested.
4. If both tags are present, define and document deterministic precedence before implementation; do not silently select one.
5. Do not change existing Actors' Class assignments or tactical behavior as part of a naming-only migration.

Class names alone must not infer an archetype. Validated metadata remains the source of truth.

## 6. Individual Skill Kit architecture

### 6.1 Ownership

Each Actor owns their own skill assignments. The intended initial layout remains three active skill slots, consistent with the current battle UI and progression system.

The internal model should store a slot-ordered collection rather than scattering three class-specific skill definitions through the core. The three-slot limit and the meaning of every slot are locked. Do not add, remove, rotate, or reinterpret slots except under the documented engine-level emergency exception in SKILL_SLOT_ARCHITECTURE_LOCK.md.

An Actor's Strategic Role does not determine the contents of the kit. Skills may be offensive, defensive, supportive, disruptive, or hybrid.

Passive abilities remain separate from active skills. Preserve the current progression rules during the architecture migration, including skill levels 1–5 and the current maximum of one battle-start passive, unless a separate design is approved.

### 6.2 RPG Maker database responsibilities

The intended division of responsibility is:

- **RPG Maker Actor:** character identity, Attribute, Strategic Role, and the Actor's skill-kit assignment.
- **RPG Maker Class:** Combat Archetype.
- **RPG Maker Skill:** stable Skill ID, name, icon, description, and skill identity.
- **Custom battle data/effect registry:** tactical cost, cooldown, targeting, damage/healing/control behavior, and effect execution.
- **Progression save data:** the individual Actor's skill and passive ranks.

The custom battle engine remains authoritative for tactical execution. Native MZ MP/TP costs, damage formulas, scopes, effects, occasions, weapon requirements, and learned-skill restrictions must not become active accidentally. Any future use of native MZ execution semantics requires a separate explicit design and migration.

### 6.3 Transitional adapter

`CC_SkillDatabaseAdapter.js` v0.1.0 currently maps a native Skill record to one of six predefined custom battle keys using `<CCBattleSkill:...>`. It reads native identity/display metadata only; the existing class-oriented battle configuration still owns the effect.

Treat this adapter as a compatibility bridge, not the final individual-kit architecture. The long-term system must move toward Actor-owned Skill ID assignments and reusable effect definitions without breaking the current six skills during migration.

### 6.4 Skill definition format

The final assignment and effect metadata format is an M1 design decision. Evaluate the following before implementation:

- Keep display identity in `$dataSkills` and reference records by stable Skill ID.
- Assign a list of Skill IDs to each Actor's active slots.
- Describe tactical behavior through validated, data-driven effect definitions.
- Allow one skill to combine ordered effects, such as direct damage followed by Burn.
- Reuse a Skill record across Actors only when sharing the same skill identity and behavior is intentional.
- Store progression by the Actor/Skill relationship, not only by the global Skill ID, so two Actors can have independent skill ranks when they share a record.

Do not make the final system depend on hardcoded Skill IDs from this repository. This source snapshot does not contain the user's complete RPG Maker database JSON files.

## 7. Reusable effect system

Skills should be compositions of reusable effect handlers rather than unique class branches in `CC_Prototype.js`.

Initial effect families to design:

| Family | Examples |
|---|---|
| Damage | Single target, multi-target, area, multi-hit, damage-over-time application |
| Healing | Single ally, multiple allies, percentage or fixed recovery |
| Buff | ATK, DEF, speed, critical rate, resistance |
| Debuff | ATK reduction, DEF reduction, vulnerability, resistance reduction |
| Control | Stun, slow, silence, interruption, action restriction |
| Break | Armor/gauge/stability reduction, stagger, break-state application |
| Resource | Mana recovery, cooldown reduction, action-tempo changes |
| Protection | Guard, shields if reintroduced, damage redirection, ally protection |

Each effect handler must have a documented input contract, target validation, result reporting, and clear damage-popup/status integration. A composite skill must resolve effects in a predictable order and must not consume Mana or cooldown when its activation fails before execution.

Do not implement all effect families in one step. The first migration should preserve existing behavior for the currently implemented skills, then add new effect families only when required by real character kits.

## 8. Data ownership and runtime separation

Keep three layers distinct:

### Static content data

Loaded from RPG Maker databases and validated once after database loading. Includes Actor metadata, Class archetype, skill assignments, skill descriptions, effect definitions, and animation-profile references.

### Runtime battle state

Exists for the current battle only. Includes current HP, target, movement state, cooldown timers, temporary buffs/debuffs, projectile instances, and action locks.

### Persistent progression data

Stored on the appropriate RPG Maker Actor/save object. Includes character level, Skill Points, skill ranks, passive ranks, and migration version.

Static definitions should be normalized and treated as immutable after loading. Runtime battle updates must not mutate shared definitions. Persistent progression must not be stored in temporary projectile/effect objects.

For Actor-specific progression, use stable Actor IDs and Skill IDs as keys. Display names are not stable identifiers.

## 9. Performance and maintainability requirements

The target remains RPG Maker MZ 1.8.0 at 1280×720, with Windows and Android in scope.

| Area | Requirement |
|---|---|
| Metadata parsing | Parse and validate Note tags once after database load; never parse them in the frame update loop. |
| Lookup | Cache normalized Actor, Class, and Skill definitions by stable IDs. |
| Runtime updates | Avoid repeated database scans, regex work, bitmap loading, and unnecessary object allocation in 60 FPS update paths. |
| Effects | Use shared handlers and explicit effect contracts; avoid duplicating similar calculations. |
| Projectiles | Reuse loaded textures. Apply tint to each projectile Sprite instance instead of recolouring a shared source bitmap. |
| Assets | Load visual assets on demand; retain only what current actors/actions require, with memory behavior tested on Android. |
| UI | Refresh only when the selected Actor, skill, cooldown, progression, or relevant data changes. |
| Layout | Use the existing responsive 1280×720 layout model; avoid new hardcoded coordinates that break 16:9 positioning. |
| Plugins | Prefer clear module boundaries and a small number of well-defined adapters over many overlapping prototype patches. |
| Diagnostics | Report invalid enum values, duplicate assignments, missing database records, unsupported effects, and migration issues once with useful Actor/Skill IDs. |

Do not introduce object pooling, complex caching, or extra abstraction without a measured need. Optimizations must reduce actual work or memory pressure and must not complicate correctness without benefit.

## 10. Attribute-based visual and combat roadmap

### Visual phase

The six Attribute colours should provide consistent visual identification. First implementation target:

- Add Actor Attribute metadata.
- Give the Mage a reusable magic projectile.
- Select the projectile tint from the attacker's Attribute.
- Include NEUTRAL silver/white as the fallback.
- Preserve target tracking, impact-only damage, critical attacker context, damage popups, enemy defeat handling, and battle cleanup.
- Do not change the existing Archer arrow's appearance or timing in this first phase.

The tint is a visual property, not a damage multiplier. Each projectile Sprite must own its tint; do not modify a shared bitmap used by other projectiles.

### Combat phase

Elemental damage bonuses, resistances, weakness relationships, status interactions, and any Neutral special case require a separate balance specification. This roadmap does not assume a particular elemental cycle or that Neutral automatically has no advantage.

When elemental mechanics are approved, apply them as a distinct damage-resolution layer. Keep their order relative to DEF, DMG RES, Guard, critical hits, skill chains, and status damage explicit and covered by tests.

## 11. Progression and save compatibility

The current Skill Progression system already stores Actor-owned skill levels and passive ranks. Its migration must be coordinated with the new Skill Kit resolver.

Requirements:

- Preserve existing Skill Point balances, earned-point history, skill levels, passive ranks, and unrelated save fields.
- Keep existing level 1–5 skill progression unless changed through a separate design.
- Keep current passive effects and eligibility unchanged during the initial character architecture migration.
- Do not reinterpret existing passive rank keys when introducing Strategic Roles.
- If eligibility later changes from Combat Archetype to Strategic Role or Actor metadata, specify an explicit mapping and migration; never silently remove or duplicate an earned benefit.
- Version every persistent schema change and make migrations idempotent.
- Test old-save loading, new-save creation, save/load after skill upgrades, and Actors whose Class/archetype changes.

The existing critical/passive specialization rules are documented separately in [PASSIVE_STAT_SYSTEM_DESIGN.md](PASSIVE_STAT_SYSTEM_DESIGN.md). This roadmap does not replace that design.

## 12. Migration and implementation milestones

The order below is intentional. Do not add another roster Actor before the individual skill-kit architecture has passed regression testing.

**Damage Formula v1 implementation (M4C9):** [DAMAGE_FORMULA_V1.md](DAMAGE_FORMULA_V1.md) now records the shared resolver and calibrated formula-mode coefficients for Skills 161, 163, 164 and reserved 167. Source validation passes; actual MZ 1.8.0 playtest remains the acceptance gate. Do not author additional per-skill coefficients until the current playable skills pass the MZ regression checklist.

| Milestone | Scope | Exit criteria |
|---|---|---|
| **M1 — Character System Specification** | Finalize enums, tag names, data ownership, skill-kit assignment format, effect schema, diagnostics, fallback behavior, and save rules. | A reviewed specification with no conflicting use of Attribute, Strategic Role, or Combat Archetype. |
| **M2 — Character Data Registry** | Add read-only resolution for Actor Attribute and Strategic Role; preserve existing Class-to-archetype behavior. | **Complete:** plugin #15; syntax + 33 focused harness assertions; user-confirmed MZ 1.8.0 registry and battle regression on 2026-12-19. |
| **M2.1 — Database Bridge Registry Consumer** | Make the live Database Bridge consume the registry's normalized Combat Archetype; keep canonical/legacy tags and safe local / prototype-slot fallbacks. | **Complete:** Bridge v0.8.17; full plugin syntax + nine focused resolver tests; user-confirmed live registry-consumption check in MZ 1.8.0 on 2026-12-19. |
| **M3 — Actor Skill Kit Resolver** | Resolve each Actor's active Skill IDs and passive assignments into cached, validated data. | **Complete:** plugin #16; syntax + 17 focused resolver assertions passed; actual MZ 1.8.0 confirms three Actor kits, five assigned skills, fixed empty slots, zero resolver issues, and full battle regression on 2026-12-19. |
| **M4 — Reusable Skill Execution** | M4A/B: ID-keyed schema v1 definitions and immutable loader. M4C/D: Actor-owned targeting / ordered effects, Auto Skill, status/buff/debuff, Guard and chain behavior with progression compatibility. | **In progress:** M4A/B, M4C1.1 and M4C2 are user-confirmed in MZ 1.8.0. M4C8 is source- and harness-complete with MZ status/debuff acceptance pending. M4C9 Damage Formula v1 is source- and harness-complete (six plugin syntax checks, 16/16 formula assertions, formula effect-array validation PASS); MZ 1.8.0 playtest pending. Remaining work: Mage status/debuff acceptance when playable, Guard / protection classification and per-Actor Auto Skill evaluation; M5 separately owns save / progression migration. |
| **M5 — Existing Actor Migration** | Migrate current Actors one at a time and verify old saves. | All three existing Actors pass actual MZ 1.8.0 regression tests before roster expansion. |
| **M6 — Character UI and Progression Integration** | Display Attribute/Strategic Role and connect per-Actor skill assignments to the existing three-slot UI and progression. | UI remains valid at 1280×720; skill rank state remains Actor-specific and save-safe. |
| **M7 — Roster Expansion** | Add the new Knight Actor and finish Michelle's missing animation profile/assets. | The Knight resolves as KNIGHT/Tank or another explicitly assigned Strategic Role; Michelle / Actor 4 remains future Mage content; no Mage skill is assigned in the current database. The former Arcane Nova / Skill 167 record was removed when Saint Heal moved to 167. |
| **M8 — Elemental Projectile Visuals** | Add the shared Mage projectile with six per-instance Attribute tints, including Neutral. | Projectiles track targets, hit once on impact, preserve damage context/popups, and clean up on battle result/scene termination. |
| **M9 — Elemental Combat Rules** | Design and implement Attribute advantage/resistance separately from visual tint. | Approved matchup design, explicit damage calculation order, and regression tests. |
| **M10 — Content and Device Validation** | Expand Actors, skill effects, and assets; profile representative battles on Windows and Android. | No material regressions in frame pacing, memory use, UI layout, or save compatibility. |

A milestone is not complete merely because source syntax or a harness passes. Required RPG Maker MZ 1.8.0 Playtests must be recorded separately.

## 13. Regression gates and protected behavior

The migration must preserve these established foundations unless a separate change is approved:

- RPG Maker MZ 1.8.0 compatibility.
- 1280×720 / 16:9 layout and Windows / Android scope.
- Stable eight-plugin order and optional plugin positions until a documented integration change is required.
- Single ally per grid cell and current movement/collision rules.
- Manual targeting, Auto Battle, target locks, pursuit and attack timing.
- Existing Mana economy, cooldown behavior, critical hits, skill chains, damage popups, status effects, Guard and buff/debuff behavior.
- Current three active skill slots and progression model.
- Actor-ID-owned animation profiles and existing animation timing/grounding.
- Existing save data and purchased progression.

Every migration stage should include focused source tests and an actual MZ 1.8.0 Playtest checklist. Windows validation does not replace Android performance testing.

## 14. Current implementation boundary

This roadmap records the staged architecture and implementation boundary. At the time of this revision:

- The live Database Bridge v0.8.17 consumes the registry's resolved Combat Archetype when plugin #15 is ready. Canonical `<CCBattleArchetype:...>` takes precedence, legacy `<CCBattleRole:...>` remains supported, and local canonical-first resolution remains available when the registry is disabled or unavailable. The user confirmed live registry consumption in MZ 1.8.0 on 2026-12-19.
- The current Skill Database Adapter is a read-only metadata bridge for six predefined custom battle skills.
- The Actor-owned executor is now v0.5.9 and supports ordered ATK-scaled healing, formula / flat damage, timed buffs, Burn / Poison status, supported enemy debuffs and finite-capacity Protection barriers. Skills 161 / 163 / 164 / 166 use formula-mode damage. Saint Heal / Skill 167 uses a validated single-ally heal formula based on live Effective ATK with +10% relative potency per Skill Level above Level 1. The former Arcane Nova / 167 and Guard / 168 definitions were removed; native Skill 169 is also empty. Buff / Debuff v0.9.3.1 owns the shared resolver; Critical v0.7.3 sets x2.00; Skill Chain v0.5.2 floors after the combined modifiers; Arrow Projectile v0.3.20 preserves formula context through delayed impacts. Six changed JS files parse, 16/16 formula helper assertions and seven-definition schema validation pass; actual MZ 1.8.0 validation remains pending. Protection / Guard and the full per-Actor Auto Skill evaluator remain on the roadmap. See [M4 source audit](M4_SOURCE_AUDIT_FINDINGS.md), [Damage Formula v1 changelog](CHANGELOG_DAMAGE_FORMULA_V1.md) and [MZ playtest checklist](PLAYTEST_DAMAGE_FORMULA_V1.md).
- M4A/B adds six ID-keyed tactical definitions and optional loader/validator plugin #17. The source harness and actual MZ diagnostics confirmed 6/6 definitions, 6/6 legacy mappings and 5/5 occupied slots. M4C1.1 binds the five occupied slots and is MZ-confirmed. M4C2's generic single-target direct-damage pilot is user-confirmed working in MZ 1.8.0. The v0.9.9.78 migration changes the meaning and ordering of Reid's skills without changing their native Skill IDs or legacy progression keys.
- The six-Attribute and eight-Strategic-Role registry is implemented and user-confirmed in actual MZ 1.8.0 by optional plugin #15.
- The Actor-owned Skill ID resolver is implemented and user-confirmed in actual MZ 1.8.0 by optional plugin #16. The historical accepted M4C1.1 local assignments were IDs 162 / 163 / 161; the v0.9.9.78 skill-slot migration requires Reid's local Actor Note tags to be updated to 162 / 161 / 163. Priscilla / Actor 2 has Skill ID 164; Michelle / Actor 4 has no active skill assignment; the former Arcane Nova / 167 record was removed. Saint Heal / Skill 167 is assigned to Shizuru / Actor 3. Eight active Actor slots map to the eight current legacy keys (161–168). Generic ordered healing, damage, buffs, statuses, debuffs and Protection effects are implemented in plugin #18 v0.5.9; the per-Actor Auto Skill evaluator remains incomplete M4 work.
- No new elemental damage/weakness chart is approved.
- No new Knight Actor or Mage projectile is implemented by this document.

Do not enter the proposed future tags into the live database until M1 finalizes the exact metadata contract.

## 15. Related design documents

- [Installation and plugin order](INSTALL.md)
- [Version and validation manifest](VERSION.txt)
- [Passive-stat system and role-specialization design](PASSIVE_STAT_SYSTEM_DESIGN.md)
- [Unified ATK / DEF Damage Formula v1](DAMAGE_FORMULA_V1.md)
- [Skill Database Adapter v0.1.0 changelog](CHANGELOG_SKILL_DATABASE_ADAPTER_0.1.0.md)
- [Skill Database Adapter v0.1.0 Playtest checklist](PLAYTEST_SKILL_DATABASE_ADAPTER_0.1.0.md)
