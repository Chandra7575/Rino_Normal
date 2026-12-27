# Locked Skill Slot Architecture

**Status:** Approved foundational architecture  
**Engine target:** RPG Maker MZ 1.8.0  
**Battle scene:** `Scene_CCPrototype`  
**Applies to:** Every allied Actor, current and future

## 1. Universal slot contract

Every allied Actor has the same three active-skill positions:

| Slot | Permanent type | Actor animation sheet |
|---|---|---|
| 1 | Normal Skill 1 | `skill0` |
| 2 | Normal Skill 2 | `skill1` |
| 3 | Ultimate Skill | `skill2` |

The internal slot index is zero-based (0, 1, 2); the player-facing slot number is one-based (1, 2, 3). The mapping is direct and never rotates based on skill name, class, cooldown, or actor identity. Slot 1 and Slot 2 are always normal skills. Slot 3 is always the Ultimate.

## 2. Ownership and combat responsibilities

- Each Actor owns their own Skill ID assignments and three-slot kit. Individual Actor kits may reorder Normal Skills between Slots 1 and 2 without changing the universal slot meanings or animation-sheet indices.
- Empty slots remain empty; they do not inherit another class's skill.
- Class / Combat Archetype controls battlefield role, movement, attack range, and positioning. It does not determine which skill belongs to an Actor.
- Each skill definition owns targeting, ordered effects, Mana cost, cooldown, Auto Skill policy, and presentation metadata.
- The Actor animation sheet is selected by slot. The native RPG Maker Skill `animationId` is a separate target-effect animation; it does not replace the `skill0` / `skill1` / `skill2` Actor-sheet mapping.
- Slot 3 must have a higher Mana cost and greater overall combat impact than ordinary skills. For an AoE ultimate, overall impact may come from aggregate damage across multiple enemies; it does not have to exceed a normal skill's per-target damage.

## 3. Reid / Actor 1 reference kit

| Slot | Type | Native Skill ID | Skill | Actor animation | Tactical behavior |
|---|---|---:|---|---|---|
| 1 | Normal | 161 | Break Arrow | `skill0` | One valid enemy in front strike range |
| 2 | Normal | 162 | Concentration | `skill1` | Self-targeted Physical ATK and Physical Crit Rate buffs |
| 3 | Ultimate | 163 | Arrow Rain | `skill2` | Ten arcing arrows distributed across valid enemies in front strike range; spreadOnly impact area, assigned-target damage only |

The local Actor 1 database Note must contain:

```text
<CCBattleSkillSlot1:161>
<CCBattleSkillSlot2:162>
<CCBattleSkillSlot3:163>
```

Animation remains slot-based, not skill-name-based: Break Arrow now uses Slot 1 / `skill0`, Concentration uses Slot 2 / `skill1`, and Arrow Rain remains Slot 3 / `skill2`. Do not change `CC_ActorAnimation.js` or the universal slot contract for this reassignment.

The native RPG Maker Skills database must retain these Skill IDs and use these names / descriptions:

| Skill ID | Name | Description |
|---:|---|---|
| 162 | Concentration | Medium Buff to own Physical Attack and Physical Crit Rate |
| 161 | Break Arrow | Inflicts Medium Physical Damage to one Enemy in Front |
| 163 | Arrow Rain | Fires a 10-arrow barrage at valid enemies in Front Range |

The native RPG Maker database records are tracked in this repository at `project/data/Actors.json` and `project/data/Skills.json`. The Actor Note tags shown above match the current checked-in records for Actor 1 / Rino.

## 3A. Saren / Actor 2 reference kit

| Slot | Type | Native Skill ID | Skill | Actor animation | Tactical behavior |
|---|---|---:|---|---|---|
| 1 | Normal | 164 | Fire Slash | `skill0` | Single-target Warrior slash; shared Fire Slash spritesheet presentation |
| 2 | Normal | 165 | Elegant Air | `skill1` | Self-activated support; reduces the nearest eligible ally's remaining Ultimate cooldown by up to 4 seconds |
| 3 | Ultimate | 166 | Sword of Phoenix | `skill2` | Physical damage to all valid enemies in Saren's frontline strike range; coefficient increases as Saren loses HP |

Saren / Actor 2's database Note is now:

```text
<CCBattleSkillSlot1:164>
<CCBattleSkillSlot2:165>
<CCBattleSkillSlot3:166>
<CCBattleStrategicRole:BOOSTER>
```

The three slots continue to use the universal animation mapping. Slot 3 selects `actor_02_skill2.png`; no Actor Animation plugin or profile remapping is required. Native MZ database files `Actors.json` and `Skills.json` are tracked in this repository under `project/data/`, and the active branch now contains the Saren Slot 3 assignment and Skill 166 adapter tag.

## 3B. Shizuru / Actor 3 reference kit

| Slot | Type | Native Skill ID | Skill | Actor animation | Tactical behavior |
|---|---|---:|---|---|---|
| 1 | Normal | 167 | Saint Heal | `skill0` | Auto previews the living ally with the lowest HP percentage; currently visual-only |
| 2 | Normal | 168 | Protection | `skill1` | Grants an individual physical-damage barrier to living allies within 150 tactical pixels |
| 3 | Ultimate | — | Sacred Punish (planned) | `skill2` | Future offensive Ultimate; mechanics are not approved yet |

Current Shizuru / Actor 3 Note assignments:

```text
<CCBattleSkillSlot1:167>
<CCBattleSkillSlot2:168>
```

Protection's source candidate uses 1 Mana, a 12-second cooldown, a 12-second barrier duration and a 150px target radius. Capacity is 2% of Shizuru's Max HP at Skill Level 1 and gains +10% relative potency per level to 2.8% at Level 5. It absorbs physical direct damage only; magical hits and Poison / Burn ticks bypass it. Reapplication refreshes / replaces capacity instead of stacking.

## 4. Initial Reid tuning (provisional)

The user specified qualitative "Medium" effects. These numbers are implementation baselines, not final balance approvals:

| Skill | Initial effect | Mana | Cooldown |
|---|---|---:|---:|
| Concentration | +20% Physical ATK and +10 percentage points Physical Crit Rate for 12 seconds | 1 | 8s |
| Break Arrow | 52 direct Physical damage to one target | 1 | 10s |
| Arrow Rain | Ten arcing projectiles; 34 direct Physical damage per arrow on impact, distributed round-robin across valid enemies in front strike range; impact points scatter across each assigned target's footprint | 2 | 14s |

Concentration's Skill Level scales both buff magnitudes by +10% relative potency per level after Level 1, matching the existing direct-damage skill-level growth. At Skill Level 5 the initial values become +28% Physical ATK and +14 percentage points Physical Crit Rate. Duration is fixed at 12 seconds across all Skill Levels.

Arrow Rain is the Ultimate. It releases ten arrows in three animation-timed waves: three after Slot 3 frame 11, three after frame 12, and four after frame 13. Each arrow follows an individual upward-then-downward arc and deals the configured per-arrow Physical damage only on impact. Targets are selected round-robin from valid enemies in Reid's forward strike range at each release wave; multiple arrows may be assigned to the same enemy when fewer targets are present. Each assigned target receives a deterministic elliptical spread of impact points scaled to its battlefield footprint instead of having every arrow converge at the exact center. If an assigned enemy becomes inactive, defeated, entering, or otherwise invalid before impact, that projectile is removed without damage and is not reassigned. Each successful arrow impact creates its own damage popup. Mana and cooldown are committed once for the complete barrage.

## 4A. Projectile impact-area configuration

Projectile impact geometry is data-owned per Skill ID, not hardcoded by Actor or Class. The optional `impactArea` property supports two mutually exclusive modes:

- `spreadOnly`: scatter each projectile's landing point around its assigned enemy, while applying damage only to that assigned enemy.
- `damageArea`: damage every valid enemy whose footprint intersects a configured circle or ellipse centered on the projectile landing point.

Arrow Rain / Skill ID 163 uses `spreadOnly` with a footprint-scaled elliptical range; it must not gain splash damage as part of this configuration. Future projectile skills select a mode and range in their own battle-skill definition. Direct non-projectile area skills continue to use `targeting.effectTargets.mode: "areaAroundPrimary"`.

See `docs/BATTLE_SKILL_DEFINITION_SCHEMA_V1.md` for field shapes and validation rules.

## 5. Compatibility rules

- Preserve the established plugin order #1–#18.
- Keep native Skill IDs stable where possible. Legacy skill keys remain stable for existing save progression data; names and slot assignments may be corrected without renaming those keys.
- Do not change the Actor-sheet skill mapping to name-based lookup.
- Do not change slot count or slot meanings to solve individual skill, balance, animation, or targeting issues.
- Do not let an unsupported Actor-owned effect silently fall through into a different legacy skill behavior. An unsupported shape must use an explicitly compatible legacy handler or be treated as not executable without spending Mana / cooldown.
- Keep native MZ target animations (`$dataSkills[skillId].animationId`) distinct from custom Actor skill-sheet animations.

## 6. Architecture change exception

This architecture is locked. It may be reconsidered only for a fundamental engine limitation, severe compatibility failure, or critical defect that cannot be corrected within the existing contract. The exception must be documented with the exact failure, alternatives evaluated, migration impact, and regression plan before changing the architecture.

New Actors, new skills, class changes, balancing, progression tuning, Auto Skill improvements, or cosmetic animation changes are not grounds to redesign the slot architecture.

## 7. Acceptance gates for future Actors

Before adding a new Actor to the roster, validate the reference Actor first:

1. The Actor's three slot IDs resolve from their own database Note tags.
2. Slot 1 and 2 resolve as Normal Skills; slot 3 resolves as the Ultimate.
3. Each slot plays its matching `skill0`, `skill1`, or `skill2` Actor sheet.
4. Targeting, ordered effects, Mana, cooldown, progression, and native target animation match the skill definition.
5. Unsupported or failed effects do not spend Mana or start cooldown.
6. Manual and Auto Skill paths use the same skill definition and do not invoke a different legacy ability.
7. Existing Warrior, Mage, Knight, status, critical, party membership, popup, and movement behavior passes regression testing.
