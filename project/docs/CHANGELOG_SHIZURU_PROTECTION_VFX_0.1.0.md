# Shizuru Protection VFX — Changelog 0.1.0

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Status:** v0.1.1 current; persistent shell source-integrated; visual / lifecycle playtest pending

## Visual design

Protection / Skill 168 uses two distinct visual stages:

1. **Shizuru's casting effect:** reuse the accepted Saint Heal `healGather` emitter and its ground-to-head rising spirit particles, changing only the particle tint to warm golden yellow (`0xFFD76A`). Keep its original particle scale, cadence, lifetime and movement.
2. **Receiving ally effect:** after Shizuru finishes the 25th `skill1` frame, show a short translucent golden protective shell around each ally who actually received Shizuru's physical barrier. The shell contains a thin illuminated outline, sparse geometric facets, a soft elliptical foot ring and four low-opacity rising motes. It follows each recipient's live art-ground point during movement.

The receiving shell is a short visual confirmation (72 scene ticks), not a persistent overlay for the barrier's full 12-second gameplay duration. No screen-wide flash or aggressive pulsing is used.

## Timing

The shared VFX callback fires after each one-based animation frame has remained visible for its full duration. Therefore the authored events are:

| Preset event | Callback | Visible result |
|---|---:|---|
| Start caster particles | After completed frame 11 | Particles begin during visible frame 12 |
| Stop caster emitter | After completed frame 24 | No new particles are emitted after frame 24 |
| Play recipient shell | After completed frame 25 | Recipient effect begins after frame 25 finishes |

Already-emitted caster particles fade naturally after the emitter stops.

## Implementation

- v0.8.30 snapshots the exact barrier objects replaced by the successful Protection activation. The frame-25 renderer therefore retains the actual recipients even if a barrier is depleted during Shizuru's casting animation; allies who only had an older barrier outside the new cast's range are excluded.
- `CC_BattleVFX.js` v0.8.30 adds a reusable `protectionShell` component and procedural golden shell texture.
- The existing `healGather` component accepts an optional validated `tint` value. The Protection preset uses this option; Saint Heal has no tint override and remains unchanged.
- `playProtectionShell` selects recipients from active barrier records whose `sourceActorId` matches Shizuru / Actor 3. It does not rerun a proximity search at the animation event, so visual recipients match the gameplay recipients.
- Recipient shells and motes use live target ground anchors and are cleaned by the existing sequence lifecycle.
- `CC_BattleSkillDefinitions.json` Skill 168 now references `shizuru_protection`.
- `CC_BattleVFXPresets.json` adds the `shizuru_protection` preset.
- No Skill 168 gameplay values, Actor assignments, barrier calculations, Mana, cooldown, duration or Auto Skill behavior changed.
- Saint Heal's existing `shizuru_saint_heal` preset and receiver renderer remain unchanged.

## Validation

- Plugin JavaScript compiles through V8 syntax parsing.
- Preset JSON parses; the new preset uses supported anchors, event actions and component schema.
- Skill 168 resolves to `shizuru_protection`; the Actor / Skill ID assignments remain unchanged.
- The user previously smoke-tested the underlying Protection skill in RPG Maker MZ 1.8.0 and reported no runtime errors. This does not establish visual acceptance of this VFX revision.

See `PLAYTEST_SHIZURU_PROTECTION_VFX_0.1.0.md` for in-game checks.


## 0.1.1 — Persistent recipient shield (2026-12-27)

**Renderer:** `CC_BattleVFX.js` v0.8.31  
**Status:** Source-integrated candidate; MZ visual / lifecycle playtest pending

- Recipient shell and foot ring are moved into a scene-owned persistent VFX collection, independent of the temporary skill-animation sequence and its active-sequence cap.
- The shell stores the exact barrier object granted by this Protection activation. It remains visible while that object is still the ally's current `_ccPhysicalBarrier` and has positive capacity and remaining duration.
- Physical hits keep the shell visible while capacity remains. Full depletion, duration expiry, reapplication / replacement, or recipient removal starts a short smooth fade-out.
- If a recipient's barrier is already depleted or replaced before completed `skill1` frame 25, no persistent shell is spawned for that recipient.
- The shell follows the live art-ground anchor. Four formation motes remain one-shot particles; the translucent shell, geometric facets and foot ring persist for the active barrier.
- Battle result and scene termination explicitly clear the persistent shell collection.
- The caster particle timing (visible frames 12–24), recipient start timing (after completed frame 25), Saint Heal presentation and all Protection gameplay values remain unchanged.
- Diagnostics now report the number of active persistent Protection shells.

Validation: V8 syntax parsing and the preset / skill-definition JSON checks pass. Actual RPG Maker MZ 1.8.0 rendering, depletion / expiry / replacement timing and scene cleanup remain pending user playtest.


## 0.1.2 — Dedicated persistent-shell updater (2026-12-27)

**Renderer:** `CC_BattleVFX.js` v0.8.32  
**Status:** Source-integrated candidate; MZ visual / lifecycle playtest pending

- Replaced the persistent shell's use of the generic animation visual updater with a dedicated `updateProtectionShells(scene)` loop.
- The shell's age, live anchor, exact barrier-object identity, fade-in, breathing and dismissal fade are now updated in one explicit lifecycle path.
- The shell stays at its last valid ground position if a recipient is removed, then fades out rather than remaining stuck.
- Shells remain in a scene-owned collection separate from the transient skill VFX list / active sequence cap.
- Added `lastProtectionShell` diagnostics including recipient count, shell creation count and active shell count, plus the existing active shell total. This makes missed frame-25 events distinguishable from recipient/sprite creation failures.
- Frame timing, four short-lived golden motes, Protection gameplay and Saint Heal remain unchanged.

Source syntax / JSON checks pass. Actual MZ validation is still required; inspect `CC_BattleVFX.diagnostics(scene).lastProtectionShell` and `activeProtectionShellCount` during / after Protection to verify runtime creation and persistence.


## 0.1.3 — Reliable recipient capture and frame fallback (2026-12-27)

**Renderer:** `CC_BattleVFX.js` v0.8.33  
**Status:** Source-integrated candidate; intermittent MZ regression playtest pending

- Wrap the core `applyPhysicalBarrier` API during Shizuru Protection activation and capture every recipient's exact barrier object at application time, rather than inferring recipients from pre/post skill state.
- Keep captured recipients even if the barrier is consumed during the casting animation. Their shell is created at the authored event and immediately fades as a broken / depleted barrier cue instead of being omitted entirely.
- If the Shizuru Protection one-shot ends or is interrupted before the completed frame-25 callback, dispatch the pending recipient-shell event at animation end. This prevents shortened / interrupted clips from silently dropping the visual.
- Existing dedicated shell updater still retains the visual only while its exact barrier object is current and active. Depletion, timeout, replacement and recipient removal fade it out.
- Add activation captured-recipient count and shell trigger source to diagnostics.
- No change to barrier capacity, damage absorption, target range, duration, Mana, cooldown, Saint Heal or caster particle timing.

Source validation: JavaScript syntax and data JSON checks pass. Test repeated casts where an ally is hit during Shizuru's animation, where the target shell is refreshed, and where the skill clip finishes before frame 25. Actual MZ playtest remains pending.
