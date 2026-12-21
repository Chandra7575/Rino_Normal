# Runtime fix — skill argument forwarding

**Date:** 2026-12-21  
**Target:** RPG Maker MZ 1.8.0  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Status:** User-confirmed in the deployed game.

## Symptom

Concentration (Skill ID 162, Slot 2) appeared to damage an enemy and apply Slot 1's cooldown, despite the core activation guard and the generic self-buff executor being correct.

## Confirmed root cause

The deployed copies of `CC_SkillChain.js` and `CC_DamagePopup.js` were stale. Their `activateSkill` wrappers accepted only `unit` and called the next wrapper with only that argument. This discarded both `chosenTarget` and `skillSlot`, causing the core method to use its default Slot 1 value. The Actor Animation wrapper still received the original slot and could display the Slot 2 animation, making the gameplay / visual mismatch harder to diagnose.

The repository branch sources already contained the argument-preserving wrapper signatures; the local game had not been updated to those copies.

## Resolution

Replace the deployed files with the active-branch versions of:

- `CC_SkillChain.js`
- `CC_DamagePopup.js`

Both wrappers must preserve the signature `(unit, chosenTarget = null, skillSlot = 0)` and forward all three arguments to `originalActivateSkill.call(this, unit, chosenTarget, skillSlot)`.

No changes were required to the Actor skill assignments, skill definitions, animation profile, core plugin order, or Concentration buff values.

## User-confirmed result

The user reported that the replacement fixed the issue. Concentration now executes in Slot 2 as intended rather than falling through to Break Arrow / Slot 1 behavior.

## Regression expectation

- Concentration applies ATK Up +20% and Crit Rate Up +10 percentage points for 12 seconds.
- Mana cost is 1.
- Slot 2 cooldown is 8 seconds; Slot 1 cooldown remains unchanged.
- No enemy damage is applied.
- Slot 2 animation remains aligned with `skill1`.
