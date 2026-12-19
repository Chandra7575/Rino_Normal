# 0.9.9.32 — Boss pursuit fallback and temporary ally hit-stun

**Branch:** `feature/animation-standard-v1`  
**Core plugin:** `CC_Prototype.js` v0.9.9.30  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** JavaScript syntax and targeted logic tests passed; in-editor runtime validation is pending.

## 1. Boss melee allies left idle

### Root cause found

The 0.9.9.31 boss planner correctly refused to choose a collision-overlapping approach point. However, when no safe point was found, it still added that melee unit to the planner's `assigned` set. The general Auto Battle planner then excluded the unit as if it already had a valid boss approach, even though it had no pursuit destination. This could leave the ally idle.

### Correction

- If a safe specialized approach is unavailable, the planner clears the stale pursuit destination.
- If the melee ally is already in actual attack range from its current position, it is treated as assigned and can attack without being pushed into another position.
- If it is not already in range, it is **not** added to the specialized assigned set. It remains eligible for the general Auto Battle planner to select a legal fallback destination.
- The same animation-aware collision footprints remain shared between the boss planner and the ally collision resolver.
- The previous checks against current / reserved positions of ranged allies, fixed/manual allies and other boss melee attackers remain in place.

This corrects the specific no-safe-approach path that could falsely suppress fallback planning. It does not claim all possible boss formations have been runtime-tested.

## 2. Temporary movement lock after damage

### Behavior

- Every living ally receives a **0.42-second hit-stun** when an attack actually reduces its HP.
- The timer refreshes when another damaging hit lands, but it never stacks into an unbounded stun.
- Auto Battle formation movement, automatic melee pursuit, manual-target pursuit, return-to-formation, manual dragging and ally-collision correction all respect the hit-stun through the shared action-lock guard.
- Basic attacks pause during hit-stun. Active skills are rejected while the ally is locked, so mana and cooldown are not consumed.
- The existing movement destination / target is preserved. Movement and actions resume after the timer expires.
- The hit-stun applies to every ally, whether or not an actor animation profile is installed.
- A lethal hit does not apply a stun to a unit that is already dead. Death handling remains unchanged.

The optional damage animation continues to be played by `CC_ActorAnimation.js`; the core timer handles the gameplay lock independently.

## Preserved behavior

- Single-enemy-per-cell remains unchanged; multiple enemies per cell were not reintroduced.
- Enemy movement, collision, boss footprints, lane changes and AoE telegraphs are unchanged.
- Existing 0.9.9.30 attack / skill animation movement locks remain in place.
- Attack cadence, damage formulas, targeting, skill cost / cooldown values and projectile impact timing are unchanged.
- `CC_ActorAnimation.js`, `CC_AnimationProfiles.json`, actor atlases, `CC_ArrowProjectile.js`, and the plugin load order are unchanged.

## Validation

1. Whole `CC_Prototype.js` source passed JavaScript syntax parsing.
2. Hit-stun test with a non-animated ally: damage applied, immediate lock observed, lock still active after 0.20 seconds, and movement lock cleared after 0.43 seconds.
3. Boss fallback test: when all specialized approach points were blocked and the melee ally was outside current attack range, the unit was not added to the specialised assigned set and its stale pursuit was cleared, making it eligible for the general planner.
4. These are isolated logic tests, not a substitute for the in-editor runtime test. Verify in RPG Maker MZ 1.8.0 that ROOK / FINN do not remain idle in boss fights and that any ally hit pauses briefly, then resumes movement without collision.

**Version status:** 0.9.9.30 remains the latest user-confirmed checkpoint. Candidate 0.9.9.32 is awaiting the user's in-editor test.
