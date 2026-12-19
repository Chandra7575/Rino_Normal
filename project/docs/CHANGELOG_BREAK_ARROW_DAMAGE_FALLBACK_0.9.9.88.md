# Changelog — Break Arrow Damage Fallback v0.9.9.88

**Branch:** `feature/rpgmaker-class-role-integration`  
**Core plugin:** `CC_Prototype.js`  
**Skill:** Break Arrow (Skill ID 161; legacy key `archerArrowStorm`)  
**Target:** RPG Maker MZ 1.8.0

## Change

- The Actor-owned effect handler remains the primary execution path.
- A successful Actor-owned hit returns immediately. No fallback is called, so successful damage cannot be duplicated.
- If the generic handler returns `false` for Break Arrow, the core resolver may use only the already validated primary target and its normal damage path.
- The fallback is limited to `archerArrowStorm` with `singleEnemy` targeting; it does not apply to Concentration, Arrow Rain, or other Actor-owned skills.
- The fallback uses the resolved / Skill Progression damage value when positive, otherwise the definition's 52 base damage.
- Damage continues through the existing `damageEnemy` wrapper chain (ATK/DEF, Skill Chain, critical, popup and defeat handling).

## Validation

- Actual Skill ID 161 JSON definition inspected: single enemy, 52 flat source damage, Mana 1, cooldown 10s.
- Isolated Actor-owned executor test: passed; target HP 500 → 448, Mana 3 → 2, slot cooldown set to 10s.
- Core `activateSkill()` fallback harness: passed; generic false and unsupported/null both apply one hit; generic success is not duplicated; other skills remain fail-closed.
- Actual RPG Maker MZ 1.8.0 Break Arrow playtest: pending.
