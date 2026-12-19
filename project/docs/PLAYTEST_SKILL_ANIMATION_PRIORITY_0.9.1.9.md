# Playtest — skill animation priority (CC_ActorAnimation.js v0.9.1.9)

**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Core:** `CC_Prototype.js` v0.9.9.83  
**Damage popup:** `CC_DamagePopup.js` v0.7.2  
**Status:** Source syntax checked; focused source-path harness 15/15; actual MZ Playtest pending

## Install

1. Replace only optional plugin #9, `CC_ActorAnimation.js`, with v0.9.1.9.
2. Keep plugin order #1–#18 unchanged. Do not replace or reorder `CC_DamagePopup.js` #4 or `CC_Prototype.js` #1.
3. Keep `CC_AnimationProfiles.json`, actor animation atlases, database records and Plugin Manager parameters unchanged.

## Skill animation protection

- Start an Actor skill and arrange for an enemy to land a nonlethal hit before the skill clip finishes. Confirm the skill animation continues from its current frame instead of changing to the damage-flinch clip.
- Allow several hits during one skill animation. Confirm the skill clip is neither restarted nor replaced, and every hit still reduces HP by the normal amount.
- Confirm each actual HP loss still creates a damage popup. Check both single hits and repeated / stacked popups.
- After the skill clip completes, confirm normal movement / command behavior resumes only when all remaining action locks and hit-stun timers have cleared.
- For a ranged ally, confirm the usual per-hit hit-stun timer still applies during a skill. If it has time remaining after the skill ends, movement stays locked until it expires.
- For a melee ally, confirm the existing first-five-hit resistance remains intact; the sixth successful hit still starts the normal stun cycle. This protection must not grant damage immunity.
- Deliver lethal damage during a skill. Confirm HP reaches zero, the death animation takes priority immediately, and the actual damage popup is still created.
- Take a nonlethal hit during a normal basic attack. Confirm the existing basic-attack interruption behavior is unchanged.

## Popup and queue layout

- Confirm the queue strip remains at y=84 with its fully opaque dark backing and visible text.
- Confirm damage popups render above the queue strip / scene overlays, start fully opaque, and fade normally.
- Confirm popup anchors remain below the HUD area; no number is hidden behind the queue strip.
- Confirm no transparency, position, pointer-input or queue interaction regression.

## Regression checks

- Confirm skill-slot mapping remains Slot 1 → `skill0`, Slot 2 → `skill1`, Slot 3 → `skill2`.
- Confirm Reid's Break Arrow / Concentration / Arrow Rain, their costs / cooldowns / targeting and existing slot animation assignments remain unchanged.
- Confirm the FIFO queue continues to wait during active skill clips and resumes when the Actor becomes eligible.
- Confirm Auto Battle, manual targeting, ally collision, status effects, Critical, Skill Chain, Mana, cooldown, enemy defeat and battle-result behavior remain unchanged.

**Do not mark this feature MZ-confirmed until the above checks pass in the user's actual RPG Maker MZ 1.8.0 project.**

## Source validation already completed

- JavaScript syntax parsing passes.
- 15/15 focused checks pass across skill / damage / death state transitions, action-lock timing, popup z-order and opacity, popup anchor position, HP-delta popup creation, and queue opacity / position.
- The remaining checks in this document require the actual RPG Maker MZ 1.8.0 project.
