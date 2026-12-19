# Playtest — Actor-owned skills and progression cache v0.4.3

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Runtime status:** Pending user playtest.

## Database mapping

- [ ] Actor 1 / Reid resolves as ARCHER.
- [ ] Slot 1 resolves Skill 161 / Break Arrow.
- [ ] Slot 2 resolves Skill 162 / Concentration.
- [ ] Slot 3 resolves Skill 163 / Arrow Rain.
- [ ] Actor Skill Kit and Battle Skill Definitions diagnostics report all three Reid slots resolved.
- [ ] No duplicate battle-skill note-tag mapping warnings appear.

## Break Arrow

- [ ] With one valid enemy in Reid's front strike range, Slot 1 hits only that enemy once.
- [ ] Enemy HP decreases through the existing damage pipeline; the popup reflects the actual HP delta.
- [ ] Mana decreases by 1 and Slot 1 cooldown becomes 10 seconds.
- [ ] A failed / invalid target does not spend Mana or start cooldown.
- [ ] Generic executor success does not trigger the Break Arrow fallback a second time.
- [ ] After increasing Break Arrow Skill Level or Reid's ATK passive rank, the next resolved config uses the updated damage without restarting MZ.

## Concentration

- [ ] Slot 2 targets Reid, not an enemy.
- [ ] Reid receives ATK Up +20% and Physical Crit Rate +10 percentage points for 12 seconds at Skill Level 1.
- [ ] No enemy HP changes and no enemy damage popup appears.
- [ ] Mana decreases by 1 and Slot 2 cooldown becomes 8 seconds.
- [ ] After increasing Concentration Skill Level, its two buff magnitudes update without restarting MZ; duration stays 12 seconds.
- [ ] Invalid / unsupported self-buff definitions fail closed without enemy damage or resource spend.

## Arrow Rain

- [ ] With at least two valid enemies in Reid's front strike range, Slot 3 hits every eligible enemy once, not only the manual-focus target.
- [ ] Enemies outside Reid's valid front strike range are not hit.
- [ ] Each target receives initial 34 damage before existing ATK / Skill Chain / Critical modifiers.
- [ ] Mana decreases by 2 and Slot 3 cooldown becomes 14 seconds.
- [ ] After increasing Arrow Rain Skill Level or Reid's ATK passive rank, the next resolved config uses the updated damage without restarting MZ.

## Regression

- [ ] Queue remains six-entry FIFO with existing target-lock behavior.
- [ ] Slots remain 1=Normal Skill 1, 2=Normal Skill 2, 3=Ultimate; animation mapping remains skill0 / skill1 / skill2.
- [ ] Plugin order #1–#18 is unchanged.
- [ ] Basic attacks, Critical, Skill Chain, damage popups, defeat and Mana-on-kill behavior remain intact.
