# Playtest — Rino Concentration Buff Aura and Stat Icons v0.9.3.4

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Plugin:** #8 — `CC_BuffDebuff.js` v0.9.3.4  
**Skill:** Actor 1 / Rino / Skill ID 162 / Slot 2 — Concentration  
**Status:** PENDING — source validation passes; actual MZ visual confirmation remains open.

## Installation / version

- [ ] Replace `js/plugins/CC_BuffDebuff.js` with v0.9.3.4.
- [ ] Keep it ON at its existing plugin position #8. Do not move other plugins.
- [ ] Restart the playtest.
- [ ] In the MZ developer console, confirm `CC_BuffDebuff.version` returns `0.9.3.4`.

## Concentration visuals

- [ ] Activate Rino's Concentration (Slot 2 / Skill ID 162).
- [ ] Confirm a soft golden / cyan aura appears around Rino's body.
- [ ] Confirm a sword icon with an **ATK** label appears while `atk_up` is active.
- [ ] Confirm a precision-reticle icon with a **CRIT** label appears while `crit_rate_up` is active.
- [ ] Confirm both icons appear together immediately after a successful cast.
- [ ] Confirm the icons stay beside Rino's upper body and follow him while he moves or changes position.
- [ ] Confirm the aura uses gentle breathing / orbit motion only; no flashing, screen dim, full-screen flash or camera shake.

## Independent buff expiration

- [ ] Confirm the ATK icon disappears when the 12-second ATK buff expires.
- [ ] Confirm the CRIT icon remains after the ATK icon disappears.
- [ ] Confirm the aura remains while Crit Rate is still active.
- [ ] Confirm the CRIT icon and aura disappear when the 99-second Crit Rate buff expires.
- [ ] Cast Concentration again before expiration and confirm the refreshed effect timers keep their matching icons visible.

## Regression / isolation

- [ ] Confirm the existing battlefield status chips still show the ATK / CRIT labels and remaining times.
- [ ] Confirm the actual +12% ATK and +3 percentage-point Crit Rate buffs are unchanged.
- [ ] Confirm Mana cost (1) and Slot 2 cooldown (8 seconds) are unchanged.
- [ ] Confirm Break Arrow / Skill 161 and Arrow Rain / Skill 163 visuals and behavior are unchanged.
- [ ] Confirm Saren and other Actors do not receive Rino's Concentration aura.
- [ ] Confirm all aura / icon visuals hide cleanly on battle result and scene cleanup.

Record any mismatch in icon placement, aura coverage, buff expiration or repeat-cast refresh behavior.
