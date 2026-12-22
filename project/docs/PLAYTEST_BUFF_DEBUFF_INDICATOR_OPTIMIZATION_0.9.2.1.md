# Playtest — Buff / Debuff indicator performance

**Plugin:** `CC_BuffDebuff.js` v0.9.2.1  
**Engine:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Source checks:** JavaScript syntax PASS; 10,000 indicator / timer / layout differential cases PASS.  
**Actual MZ status:** Pending.

## Installation

Replace only stable plugin #8:

| Position | File | Version |
|---:|---|---:|
| #8 | `CC_BuffDebuff.js` | 0.9.2.1 |

Keep plugin positions #1–#18 in their current order. Do not replace or edit any other plugin, parameter, database record, JSON skill definition, animation profile, or asset for this test.

## Effect behavior

- [ ] ATK UP and ATK DOWN apply the same damage modifiers as before.
- [ ] DEF UP and DEF DOWN apply the same incoming-damage modifiers as before; Guard still combines correctly.
- [ ] SPD UP and SPD DOWN preserve ally attack cadence and enemy movement / attack cadence.
- [ ] Physical CRIT RATE UP still changes critical chance correctly.
- [ ] Opposing effects can coexist and cancel linearly; neither is incorrectly removed.
- [ ] Reapplying the same effect refreshes its duration, keeps the stronger rate, and does not create duplicate chips.
- [ ] Each effect counts down, expires at the expected time, removes its chip, and restores the affected stat / cadence.
- [ ] Removing one effect leaves other active effects intact; clearing all effects removes all relevant modifiers and chips.

## Indicator display and movement

- [ ] Multiple simultaneous effects retain the previous alphabetical chip order, labels, colors, values, and countdown text.
- [ ] Badges remain readable and correctly sized for allies and Database Bridge enemies.
- [ ] Ally badges follow manual dragging, Auto Battle movement, pursuit, and lane changes without visible lag.
- [ ] Enemy badges follow enemy advance / movement and remain anchored to the Database Bridge plate.
- [ ] Open the Character Info panel and let it slide in / out. Badges must avoid covering the panel and preserve the existing left / right / above / below placement priority.
- [ ] Badges remain above battlefield sprites but below the dimmer / Character Info panel and damage popups.
- [ ] Test units near the top, bottom, and side boundaries; badges must remain inside the existing safe display area or hide only when no legal panel-avoiding position exists.
- [ ] When an effect expires and is immediately reapplied to the same unit, its badge becomes visible again without requiring the unit to move.

## Skill and battle regression

- [ ] Warrior Power Slash still applies its configured ATK UP.
- [ ] Mage Arcane Nova retains its independent per-target SPD DOWN chance; Burn remains separate.
- [ ] Reid's Concentration still applies ATK UP and Physical CRIT RATE UP with the correct duration / progression scaling.
- [ ] Defeated units, battle result presentation, and scene termination do not leave visible stale indicators.
- [ ] Run a crowded encounter with multiple active buffs / debuffs. Confirm no new stutter or visual flicker and no console exceptions.

## Completion record

- MZ version:
- Test date:
- Result:
- Failed item(s) / notes:
