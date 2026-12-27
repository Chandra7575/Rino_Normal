# Shizuru Protection VFX — MZ Playtest Checklist 0.1.0

**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Status:** PENDING USER VISUAL PLAYTEST

## Installation

- [ ] Replace optional plugin #20 `CC_BattleVFX.js` with v0.8.30.
- [ ] Replace `data/CC_BattleVFXPresets.json` with the matching branch version.
- [ ] Replace `data/CC_BattleSkillDefinitions.json` with the matching Skill 168 presentation reference.
- [ ] Keep Plugin Manager position #20 enabled immediately after `CC_LeaderSkill.js` (#19).
- [ ] Keep the existing plugin order and all non-VFX gameplay data unchanged.
- [ ] Restart RPG Maker MZ and check that the VFX preset loader reports no issues.

## Shizuru caster effect

- [ ] Activating Protection / Slot 2 plays the existing Shizuru `skill1` animation.
- [ ] No new caster particles appear before visible frame 12.
- [ ] Golden-yellow spirit particles begin around Shizuru's ground point during visible frame 12.
- [ ] Particles rise naturally from feet toward head, retaining Saint Heal's existing movement and approximate size.
- [ ] The emitter stops creating new particles after visible frame 24.
- [ ] Particles already released fade naturally; none are abruptly removed.
- [ ] The tint reads as warm gold, not green or white-yellow glare.
- [ ] Saint Heal still uses its original green-white particles and unchanged receiver effect.

## Receiving allies

- [ ] After Shizuru's visible `skill1` frame 25 completes, each ally that received a fresh barrier from this cast receives the golden shell, even if its barrier was depleted during the animation.
- [ ] Shizuru herself receives the effect when she receives her own barrier.
- [ ] Allies who did not receive the barrier show no protection shell.
- [ ] The shell surrounds the character without hiding the actor artwork.
- [ ] The outline, sparse geometric facets and ground ring are visible but restrained.
- [ ] Four small motes rise beside the shell without excessive brightness.
- [ ] Multiple recipients display their own effect independently.
- [ ] Each shell follows its recipient's real movement, lane changes and facing changes.
- [ ] A defeated / removed recipient does not leave a stuck shell or motes.

## Timing, appearance and cleanup

- [ ] Caster particles visibly cover frames 12–24, not an earlier or later frame window.
- [ ] Recipient effects begin only after frame 25 completes.
- [ ] The shield forms smoothly without a full-screen flash or rapid pulsing.
- [ ] The brief shell fades cleanly while the gameplay barrier can remain active for its full 12 seconds.
- [ ] Animation interruption, victory and battle termination clean up all remaining visuals.
- [ ] No additional VFX appears on Saint Heal, Rino, Saren or unrelated skills.

## Gameplay regression

- [ ] Protection still costs 1 Mana and has a 12-second cooldown.
- [ ] Barrier capacity, range, duration, physical-only absorption and reapplication remain unchanged.
- [ ] Saint Heal targeting and visual presentation remain unchanged.
- [ ] No JavaScript errors, missing textures or preset-loader warnings appear.

## Results

- RPG Maker MZ project revision:
- Test date:
- Notes:
- Caster VFX: PENDING
- Recipient VFX: PENDING
- Movement / cleanup: PENDING
- Gameplay regression: PENDING
- Overall result: PENDING
