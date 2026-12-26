# Playtest — Break Arrow Continuation Body Collision v0.3.22

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Plugin:** #10 — `CC_ArrowProjectile.js` v0.3.22  
**Skill:** Actor 1 / Rino / Skill ID 161 / Slot 1 — Break Arrow  
**Status:** REPORTED BUG FIX USER-CONFIRMED — core target-death continuation scenario passes in MZ 1.8.0; broader regression checks remain open.

## Installation / version

- [ ] Replace `js/plugins/CC_ArrowProjectile.js` with v0.3.22.
- [ ] Keep it ON at plugin position #10, immediately after `CC_ActorAnimation.js`.
- [ ] Restart the playtest; a live plugin reload is not sufficient.
- [ ] In the MZ developer console, confirm `CC_ArrowProjectile.version` returns `0.3.22`.

## Main regression — original target dies in flight

- [x] Start Break Arrow at a living target with another living enemy further along the same shot direction. **User-confirmed scenario.**
- [x] Cause the assigned target to die after the arrow has been released but before the arrow reaches it. **User-confirmed scenario.**
- [x] Confirm the arrow continues along its original straight ray. **User-confirmed in RPG Maker MZ 1.8.0 on 2026-12-26.**
- [x] Confirm it hits the remaining enemy intersecting the continuation path. **User-confirmed in RPG Maker MZ 1.8.0 on 2026-12-26.** The more specific offset-centre geometry case remains an additional regression check.
- [ ] Confirm the hit produces exactly one normal BREAK ARROW damage result / popup, with the existing Critical and Skill Chain context.
- [ ] Confirm the arrow is removed after that hit and does not pierce a second enemy.

## Collision boundaries

- [ ] Confirm an enemy clearly outside the core body rectangle is not hit.
- [ ] Confirm two enemies on the same line result in the first body encountered being hit.
- [ ] Confirm a large-footprint enemy can be intercepted across its configured body footprint.
- [ ] Confirm a fast arrow does not tunnel through a body between update frames.
- [ ] Confirm an off-path enemy is never selected and the arrow does not curve or home toward it.
- [ ] Confirm that when no valid enemy intersects the remaining path, the arrow continues straight until its full sprite clears the battlefield edge.

## Original target and skill behavior

- [ ] If the original target survives, confirm Break Arrow still impacts that assigned target normally.
- [ ] Confirm target death during the skill animation still uses the existing nearest-valid-in-range release fallback.
- [ ] Confirm frame-15 release, arrow scale, red trail, damage amount, popup, Critical, Skill Chain, Mana and cooldown are unchanged.
- [ ] Confirm a successful continuation hit does not cause a second impact or damage packet.

## Isolation checks

- [ ] Normal Archer basic arrows retain their existing homing behavior and hit radius.
- [ ] Arrow Rain / Skill 163 retains its 10-arrow, 3 / 3 / 4 wave release, arcs, scatter and impact behavior.
- [ ] Concentration / Skill 162 remains unchanged.
- [ ] Saren and other Actors' projectile / skill behavior remains unchanged.
- [ ] No new plugin positions, assets or VFX presets are required.

Record the enemy footprint size, target and second-enemy positions, and whether the reported miss occurs on the body centreline or an offset body intersection.
