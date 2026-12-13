# 0.9.9.35 — Boss melee anti-bump pursuit spacing

**Branch:** `feature/animation-standard-v1`  
**Core plugin:** `CC_Prototype.js` v0.9.9.35  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** JavaScript syntax and isolated synthetic checks passed; in-editor runtime validation is pending.

## Root cause

Candidate 0.9.9.34 improved the initial boss approach assignment, but it did not fully control the live destinations after assignment.

- Auto Battle recalculates a pursuing ally's boss target X every frame because the boss itself moves.
- Near the base-side battlefield boundary, the X clamp can collapse two different offsets to the same coordinate. The planner's endpoint checks only ran when the approach was assigned, so they could not prevent this later convergence.
- The collision resolver could temporarily push the allies into separate Y positions, but their pursuit movement still targeted the same lane. The following update therefore pulled them back toward one another and could repeat the bump.

This is separate from the damage-reaction movement lock, which the user has confirmed working in the MZ project.

## Correction

- Added continuous boss-pursuit target coordination for both Auto Battle and manual boss focus.
- When two same-boss melee target points become horizontally too close, the engine attempts to place them at separate Y positions around the boss center. Both positions must remain inside the actual melee vertical attack band and inside the battlefield bounds.
- Allies first move vertically to establish the required physical separation. Only after their current Y spacing is sufficient do they close the shared horizontal approach.
- Vertical sidesteps produced by the ally collision resolver are retained as boss-pursuit target offsets, so the next pursuit update does not immediately undo the correction.
- If the boss is too close to a battlefield edge to fit both ally footprints inside a valid separated attack band, one ally holds its current position rather than being driven into the other. The hold is reevaluated continuously and clears when the boss pursuit ends or a safe arrangement becomes available.
- The 0.9.9.34 boss-side selection and travel-order rules remain in place.
- The 0.9.9.33 full damage-reaction movement lock remains unchanged.

## Preserved behavior

- The one-enemy-per-cell rule remains unchanged.
- Regular-enemy melee targeting and movement are unchanged.
- Enemy movement, boss footprint geometry, damage formulas, attack cadence, skills, cooldowns, mana, and projectile impact timing are unchanged.
- Plugin order is unchanged.
- `CC_ActorAnimation.js`, `CC_AnimationProfiles.json`, actor atlases, and `CC_ArrowProjectile.js` are unchanged.
- RPG Maker MZ 1.8.0 and the 1280×720 layout remain the target.

## Validation

1. The complete `CC_Prototype.js` source passed JavaScript syntax parsing.
2. An isolated synthetic test using the new pursuit helper methods reproduced the close-to-base case: both horizontal target X values clamped to 1066. The helper assigned Y targets 417 and 303, a 114px separation against a 110px collision threshold.
3. The same test confirmed both allies are told to move vertically first before closing the overlapping horizontal slot.
4. A resolver test started two same-boss allies at the same position, then confirmed that the correction moved them to Y=305 and Y=415 and retained offsets of -55px / +55px. A second resolver update left those positions unchanged instead of undoing the sidestep.
5. A boss-near-upper-edge test confirmed that when no legal separated vertical pair fits, the ally farther from its assigned approach slot receives the hold-position fallback while the closer ally can finish its approach.
6. These are isolated logic checks, not a substitute for a live RPG Maker MZ 1.8.0 playtest. In-editor validation is still required, especially with Rook and Finn approaching together, the boss close to the base, and the boss changing lanes.

**Version status:** The user's damage-reaction movement-lock confirmation remains valid. Candidate 0.9.9.35 is awaiting in-editor playtest; do not mark the boss melee collision issue fixed until the user confirms it in the MZ project.
