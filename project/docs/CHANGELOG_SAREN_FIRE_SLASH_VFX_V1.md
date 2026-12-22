# Saren Fiery Slash VFX v1

**Date:** 2026-12-23  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0  
**Status:** Superseded by the shared Battle VFX engine; retained as the original reference-analysis / prototype record

## Reference analysis

Reviewed the supplied 1280×720 reference clip (approximately 2.82 seconds at 50 FPS). Its skill label reads **Fiery Slash**. The visible VFX sequence is:

- Wind-up: a small orange flame gathers behind Saren.
- Slash: a sharp, tapered yellow-white arc with an orange edge sweeps horizontally through the target.
- Follow-through: a shorter, lower gold/orange trail remains near the ground.
- Impact: a broad, flattened golden ground flare blooms at the target's feet, with outward fire fragments / sparks.
- Recovery: a soft dust puff lingers as the flare fades.

The reference does not show a clearly outlined circular ring. The ground effect is better represented as a flattened expanding energy flare with dust and embers.

## Implementation

Added optional plugin #20, `CC_SarenFireSlashVFX.js` v0.1.0.

- Uses procedural Canvas textures generated once and reused; no new PNG assets are required.
- Adds charge flames / ember particles, a horizontal fiery slash arc, a flattened ground burst, and a fading dust puff.
- Attaches the visual layer beneath the existing damage-popup children so the effects render above battlefield units but below damage numbers.
- Activates only after successful Actor 2 / Skill ID 164 / Slot 1 activation.
- Timing is measured from successful skill activation: charge at 0.40s, slash at 1.20s, ground impact at 1.60s.
- Visual sequence lifetime is bounded; scene termination and battle result clear active sprites.

## Preserved behavior

No changes to `CC_ActorAnimation.js`, Saren's actor atlas, animation frames / FPS, skill definition, damage formula, damage timing, buff, Mana, cooldown, target selection, or other Actors.

## Validation

- JavaScript syntax compilation: PASS.
- Focused mock scene harness: PASS (15/15 assertions), covering successful activation, Actor / skill / slot guards, no-target and failed-activation rejection, charge / slash / impact stages, bounded cleanup and scene termination.
- The harness confirms VFX lifecycle and trigger selection under mocked Pixi / MZ scene objects; it does not render the Canvas textures or replace an actual MZ playtest.
- Actual RPG Maker MZ 1.8.0 visual playtest: PENDING. Use [PLAYTEST_SAREN_FIRE_SLASH_VFX_V1.md](PLAYTEST_SAREN_FIRE_SLASH_VFX_V1.md).


## Superseded implementation note

The Actor-specific plugin described in this historical prototype was removed during the shared-engine refactor. Do not install CC_SarenFireSlashVFX.js. Its visual reference observations were carried forward into the reusable fiery_slash preset. The active implementation is documented in [Battle VFX Engine v1](BATTLE_VFX_ENGINE_V1.md), [changelog](CHANGELOG_BATTLE_VFX_ENGINE_V1.md) and [playtest checklist](PLAYTEST_BATTLE_VFX_ENGINE_V1.md).
