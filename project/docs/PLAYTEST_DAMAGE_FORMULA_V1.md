# Damage Formula v1 — RPG Maker MZ 1.8.0 Playtest

**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720 / 16:9  
**Status:** Awaiting actual MZ playtest  
**Source candidate:** Damage Formula v1 / M4C9

## 1. Install candidate files

Back up the deployed project first. Replace only these six files in `js/plugins/` and the one tactical JSON file:

| Position | File | Candidate |
|---:|---|---:|
| #3 | `CC_SkillChain.js` | v0.5.2 |
| #5 | `CC_Critical.js` | v0.7.3 |
| #8 | `CC_BuffDebuff.js` | v0.9.3.1 |
| #10 | `CC_ArrowProjectile.js` | v0.3.20 |
| #17 | `CC_BattleSkillDefinitions.js` | v0.2.4 |
| #18 | `CC_ActorSkillExecution.js` | v0.4.9 |
| Data | `data/CC_BattleSkillDefinitions.json` | schema v1 formula-mode definitions |

Keep Plugin Manager positions #1–#18 unchanged. Do not replace Actor / Class / Enemy / Skill database files, Actor Notes, saves, animation profiles, projectile artwork, unrelated plugin files or existing Plugin Manager parameters. The x2.00 Critical minimum is enforced by the v0.7.3 code even when the deployed Plugin Manager value is older and lower.

## 2. Readiness diagnostics

After restarting MZ, inspect:

```js
CC_BattleSkillDefinitions.version
CC_BattleSkillDefinitions.diagnostics()
CC_ActorSkillExecution.version
CC_ActorSkillExecution.isReady()
CC_ActorSkillExecution.diagnostics()
CC_BuffDebuff.version
CC_Critical.version
```

Expected:
- Battle Skill Definitions: `0.2.4`, ready, six definitions and no formula schema errors.
- Actor Skill Execution: `0.4.9`, ready, slot / execution / native animation hooks installed, formula preview hook installed, no new diagnostic issue.
- Buff / Debuff: `0.9.3.1`.
- Critical: `0.7.3`; base Critical Damage is x2.00 or higher.
- Existing Actor slot IDs and counts remain unchanged. Do not add the reserved Mage Actor merely to exercise Skill ID 167.

## 3. Basic attack scaling

With Reid / Actor 1 (Hunter / ARCHER):
- At the same target DEF, compare normal attacks at ATK passive rank 0 and rank 3. The outgoing base should grow by 3%, not 6%.
- Increase Reid's level or equip an ATK item; normal arrow damage should respond to live MZ `param(2)`.
- Apply Concentration / ATK UP and confirm the buff modifies outgoing damage once and expires normally.
- Check that the attack preview is consistent with the deterministic average and explicitly indicates ±15% variance.
- Confirm normal Arrow Projectile still releases on its existing frame and the damage / popup occurs at impact.

With Priscilla / Actor 2 (Swordsman / WARRIOR):
- Confirm basic attacks use Priscilla's own Actor ATK and equipment, not Reid's stats or a Class-wide flat damage value.
- Check ATK passive once and DEF / damage-taken interactions on the enemy.

## 4. Actor-owned direct skills

**Break Arrow / Skill ID 161 / Reid Slot 1**
- Use the regular frame-15 release and retain the existing straight trajectory / target-death continuation.
- At Level 1 with ATK 17 and DEF 0, the raw pre-variance reference is 52.
- At Skill Level 5, raw damage is 72.8 before DEF / variance / Critical / Chain.
- Each impact receives its own variance and Critical roll. Mana and Slot 1 cooldown are committed once at activation.

**Arrow Rain / Skill ID 163 / Reid Slot 3**
- Confirm the existing 10 arrows still release in the existing 3 / 3 / 4 waves and land using the established arc / scatter / impact area.
- At Level 1 with ATK 17 and DEF 0, the raw reference is 34 per arrow.
- Each arrow hit is a separate damage packet and independently rolls variance and Critical. Repeated hits on one enemy stack; different enemies can receive different rolls.
- Verify the boss HP HUD continues to refresh after delayed impacts. Mana and Slot 3 cooldown are committed once.

**Power Slash / Skill ID 164 / Priscilla Slot 1**
- Confirm its direct damage precedes the existing source ATK UP buff in the authored order.
- At Level 1 with ATK 19 and DEF 0, the raw pre-variance reference is 52.
- Level 5 raw reference is 72.8 before DEF / variance / Critical / Chain.
- Confirm ATK UP magnitude, duration, enable switch, resource commit and cooldown remain correct.

The reference values above are not exact expected popups when target DEF, Critical, Skill Chain or variance is active. The preview is deterministic and excludes variance, Critical and Skill Chain.

## 5. DEF, penetration and variance

- Compare an otherwise identical hit against enemies with DEF 0, 300 and 683. The denominator factor should be 100%, 50%, and about 30.5% respectively.
- Confirm DEF UP reduces damage taken and DEF DOWN increases damage taken without applying either effect twice.
- A skill with 70% penetration should use 30% of the target's database DEF in the denominator.
- Observe multiple repeated hits: damage should vary from 85% to 115% of its pre-variance value. Do not expect every hit to show the same number.
- Critical hits are separate from variance and should show the existing gold Critical popup; critical damage should be about 2x before chain / target HP cap.
- Skill Chain multiplies offensive skill damage once and final rounding should occur once. Basic attacks must not receive Skill Chain's skill multiplier.

## 6. Incoming damage and status regressions

- Enemy direct hits on allies should retain Actor DEF /300, DMG RES passive and Guard ordering, with an 85%–115% variance roll before Guard.
- Guard should still apply its existing damage reduction after the incoming direct-hit calculation.
- Poison and Burn ticks should remain predictable: no direct-hit variance, Critical, or DEF / DMG RES calculation; Guard continues to mitigate ally status damage exactly as before.
- Current playable roster remains unchanged. Arcane Nova / Skill ID 167 is reserved and is not an MZ acceptance requirement for this test.

## 7. Full regression

Check:
- Manual / Auto targeting, assigned-target identity and no unexpected retargeting.
- Mana / cooldown and one-time cost commits, including delayed projectile skills.
- Popup value equals actual HP lost after variance, Critical, Chain, target HP cap and Guard as appropriate.
- Enemy defeat, boss HP bar, victory / defeat timing and final damage popup retention.
- Buff / debuff indicators, movement tracking, duration expiry and character inspection panel.
- No errors in DevTools / console; stable performance at 1280×720. A Windows run does not replace the later Android check.

## 8. Record result

Do not mark this checklist complete until tested in the actual RPG Maker MZ 1.8.0 project. Record any discrepancy with the Actor, Skill ID / slot, target DEF, skill level, passive rank, equipment, buff state, Critical / Chain state, displayed popup and actual HP delta.
