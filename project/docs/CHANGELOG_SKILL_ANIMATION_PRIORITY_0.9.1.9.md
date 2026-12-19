# Changelog — skill animation priority (CC_ActorAnimation.js v0.9.1.9)

**Date:** 2026-12-20  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine:** RPG Maker MZ 1.8.0  
**Core:** `CC_Prototype.js` v0.9.9.83  
**Damage popup:** `CC_DamagePopup.js` v0.7.2 (unchanged)  
**Validation:** JavaScript syntax passed; focused source-path harness 15/15; actual MZ Playtest pending

## Behavior change

An incoming nonlethal hit no longer replaces an Actor's in-progress `skill` animation with the `damage` animation.

The change is a visual-priority rule inside `playAction()`:

- When the current animation state is `skill`, a new `damage` animation request is ignored until the skill clip completes.
- The current skill frame and normal playback timing continue. Repeated hits do not restart or replace the skill clip.
- An incoming `attack` animation request remains blocked by the existing skill-priority rule.
- A lethal hit requests `death`, which is still allowed to override the skill clip immediately.
- Damage reactions outside an active skill retain their previous behavior. Normal basic-attack interruption is unchanged.

## Preserved gameplay processing

The animation add-on receives the damage result only after the core damage path has processed it. The new guard does not short-circuit that path.

- HP loss and defeat checks remain unchanged.
- `CC_DamagePopup` still observes the actual HP delta and creates the normal typed popup.
- Existing hit-stun timers are still set and expire normally. If a timer remains when a skill clip finishes, the core action lock continues to hold movement / commands until that timer expires.
- Existing five-hit melee damage-flinch resistance remains unchanged.
- Status effects, buffs / debuffs, Mana, cooldowns, targeting, skill effects and animation-slot mapping are unchanged.

## Popup / queue layout audit

No popup-layout edit was necessary:

- The queue strip remains at y=84 with its 22px opaque backing.
- `CC_DamagePopup.js` raises its visual layer to the top of the battle scene at creation and after scene updates, so it is already above the queue strip.
- Popup sprites begin at opacity 255 and fade over their normal duration.
- Popup anchors are clamped below the HUD / queue area before the floating number is created.

Reducing the popup's initial opacity or making the queue translucent would reduce legibility without fixing an existing overlap. Keep `CC_DamagePopup.js` v0.7.2 unchanged.

## Installation scope

Replace only optional plugin #9, `CC_ActorAnimation.js`, with v0.9.1.9. Keep the established plugin order #1–#18, `CC_DamagePopup.js` #4, `CC_Prototype.js` #1, animation profiles, assets and database records unchanged.

See [PLAYTEST_SKILL_ANIMATION_PRIORITY_0.9.1.9.md](PLAYTEST_SKILL_ANIMATION_PRIORITY_0.9.1.9.md).

## Source-path regression checks

The extracted `playAction()` and `isPlayerActionLocked()` methods were exercised with controlled Actor states. All 15 focused checks passed: skill-hit protection, repeated-hit continuity, lethal death override, unchanged basic-attack / idle damage behavior, the existing action lock, remaining hit-stun lock, popup layering / opacity / anchor, actual-HP-delta popup wiring, and the opaque y=84 queue strip. These checks do not replace an in-editor Playtest.
