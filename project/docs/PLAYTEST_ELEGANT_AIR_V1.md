# Elegant Air v1 — RPG Maker MZ 1.8.0 Playtest

**Status:** User-confirmed working normally in RPG Maker MZ 1.8.0 (2026-12-23)  
**Branch:** `feature/rpgmaker-class-role-integration`

## Install

Replace only the files listed in [INSTALL.md](INSTALL.md) under “Installing Saren's Elegant Air cooldown support v1”. Keep plugin positions #1–#18 unchanged.

## Checks

- [ ] Battle boots with no definition / adapter / Actor Skill Kit validation errors.
- [ ] Saren's Slot 2 displays Elegant Air and its native description.
- [ ] Elegant Air is manual-only and does not activate from Auto Skill.
- [ ] With two eligible allies at different distances, only the nearest ally is selected.
- [ ] An ally with no assigned Slot 3 skill is skipped.
- [ ] An ally whose Ultimate cooldown is already zero is skipped.
- [ ] Dead, entering or non-deployed allies are not selected.
- [ ] Exact distance ties select the first eligible ally in stable deployed-party order.
- [ ] A selected Ultimate with 12 seconds remaining becomes 8 seconds.
- [ ] A selected Ultimate with 2 seconds remaining becomes ready at 0 seconds; no negative timer appears.
- [ ] The selected ally's Slot 1 and Slot 2 cooldowns do not change.
- [ ] Saren's Slot 2 starts an 18-second cooldown after success.
- [ ] Saren's Slot 2 does not start a cooldown when no eligible ally exists.
- [ ] Mana remains unchanged (cost 0) after a successful activation and after a failed no-target attempt.
- [ ] The no-target case does not add a command to the skill queue.
- [ ] The ally-card cooldown display refreshes immediately after Elegant Air.
- [ ] Existing Rino skills, Saren Slot 1 legacy behavior, party Mana, target queue and Leader Skill HUD remain unchanged.

## Acceptance

**User confirmation:** On 2026-12-23, the user reported that Elegant Air works normally in the deployed RPG Maker MZ 1.8.0 project. The feature is accepted as working at the overall functional level. Individual checklist items remain unchecked because the user did not report each scenario separately.

For any later regression, record the deployed plugin versions and the observed cooldown values.