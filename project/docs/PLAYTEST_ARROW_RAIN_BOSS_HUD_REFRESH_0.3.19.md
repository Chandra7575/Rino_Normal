# Playtest — Arrow Rain boss HP HUD refresh

**Plugin:** `CC_ArrowProjectile.js` v0.3.19  
**Engine:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Source checks:** JavaScript syntax PASS; 4 source-structure assertions PASS; 8 exact-source impact-resolution harness assertions PASS.  
**Actual MZ status:** Pending.

## Installation

Replace only optional plugin #10:

| Position | File | Version |
|---:|---|---:|
| #10 | `CC_ArrowProjectile.js` | 0.3.19 |

Keep `img/projectiles/arrow_steel_blue.png` unchanged. Preserve plugin positions #1–#18 and all other plugin files, parameters, Skill definitions, actor profiles, database records and assets.

## Boss HP HUD synchronization

- [ ] Start a Boss Encounter and allow the boss to finish entering.
- [ ] Use Reid's Arrow Rain when the boss is the only enemy in the affected impact area.
- [ ] If Arrow Rain defeats the boss, confirm the boss HP bar disappears immediately on the lethal impact; it must not retain the previous non-zero HP display during the victory presentation delay.
- [ ] Confirm the victory presentation still starts normally and no boss HP bar reappears over the result panel.
- [ ] If Arrow Rain damages but does not defeat the boss, confirm the boss HP number and bar width update to the latest remaining HP after each successful impact.
- [ ] Confirm the boss HP bar does not update before an arrow actually impacts.
- [ ] Confirm missed arrows still land, hold for the existing duration, and fade normally.
- [ ] Confirm other living enemies still take the correct per-impact damage when inside an Arrow Rain impact circle.

## Damage and combat regression

- [ ] Confirm Arrow Rain remains 10 arrows released in three waves at frames 11 / 12 / 13.
- [ ] Confirm base damage remains 34 per arrow, with Critical and captured Skill Chain behavior intact.
- [ ] Confirm the 26px impact circle and 1.0-cell scatter radius remain unchanged.
- [ ] Confirm Mana is spent once and Slot 3 cooldown is committed once.
- [ ] Confirm Break Arrow v0.3.18 fixed trajectory and pre-release fallback remain unchanged.
- [ ] Confirm normal Archer arrows, Concentration, other Actors and regular-enemy HP displays are unaffected.
- [ ] Confirm no console errors, duplicate HP refreshes that cause visual flicker, or stuck projectiles.

## Completion record

- MZ version:
- Test date:
- Result:
- Failed item(s) / notes:
