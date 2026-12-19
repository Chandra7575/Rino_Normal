# Playtest — Actor Skill Slot Identity Guard v0.9.9.90

**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Core plugin:** `CC_Prototype.js v0.9.9.90`  
**Plugin order:** unchanged (#1–#18)

## Install

Replace only plugin #1, `CC_Prototype.js`, with v0.9.9.90. Keep all other plugin files, plugin parameters, database records, Actor Notes, animation sheets and plugin positions unchanged.

The configured Actor Skill Kit / Character Registry plugins must be enabled. Reid's Actor Note remains:

```text
<CCBattleSkillSlot1:161>
<CCBattleSkillSlot2:162>
<CCBattleSkillSlot3:163>
```

Hunter / Class ID 7 remains tagged `<CCBattleRole:ARCHER>`.

## Runtime slot identity

1. Start a battle with Reid / Actor ID 1.
2. Inspect all three skill buttons. They must resolve as:
   - Slot 1: Skill ID 161 — Break Arrow.
   - Slot 2: Skill ID 162 — Concentration.
   - Slot 3: Skill ID 163 — Arrow Rain.
3. Attempt to activate each skill.
4. Confirm no `SKILL SLOT MISMATCH` message appears during a correct configuration.
5. For any mismatch, capture the F8 console diagnostic. It reports the Actor ID, requested slot, config slot, expected Skill ID and received Skill ID.

## Concentration

1. Ensure Slot 2 is ready and Reid has at least 1 Mana.
2. Activate Concentration manually.
3. Confirm both effects appear on Reid:
   - Physical ATK UP +20% for 12 seconds.
   - Physical Crit Rate UP +10 percentage points for 12 seconds.
4. Confirm no enemy HP changes and no enemy damage popup appears at activation.
5. Confirm Mana decreases by exactly 1.
6. Confirm only Slot 2 receives an 8-second cooldown. Slot 1 and Slot 3 remain ready.
7. Repeat through the FIFO queue after a normal attack animation.
8. Repeat with Auto Battle enabled and disabled.
9. Confirm the two buffs expire after 12 seconds and Auto Skill may refresh them only when appropriate.

## Fail-closed checks

1. An Actor-owned config with the wrong Skill ID for the requested slot must be rejected before spending Mana or starting cooldown.
2. A Concentration config assigned to any slot other than Slot 2 must be rejected.
3. Concentration without both required source buffs must be rejected.
4. An unsupported Actor-owned effect must not enter a legacy Warrior / Archer / Knight / Mage damage branch.
5. Each rejection must leave enemy HP, Mana and all three cooldowns unchanged.

## Regression checks

1. Break Arrow (Slot 1) damages exactly one valid front-range enemy.
2. Break Arrow consumes 1 Mana and starts only Slot 1's 10-second cooldown.
3. Arrow Rain (Slot 3) damages each valid enemy in front strike range exactly once.
4. Arrow Rain consumes 2 Mana and starts only Slot 3's 14-second cooldown.
5. FIFO, queue click-removal, manual target locking and post-attack priority remain unchanged.
6. Native target animation and custom Actor sheet animation still follow the active slot mapping.
7. Critical, Skill Chain, damage popups, enemy defeat and battle-result handling remain intact.

## Result record

- Source syntax:
- Runtime slot diagnostics:
- Concentration buff result:
- Enemy HP unchanged:
- Mana / cooldown ownership:
- Break Arrow:
- Arrow Rain:
- Queue regression:
- Auto Skill:
- Overall result:

Actual MZ 1.8.0 results remain pending until run in the user's project.
