# Development candidate — v0.9.9.17

**Base:** user-confirmed Rino death fade / cell handoff from 0.9.9.16  
**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Branch:** `feature/rino-actor1-skills`

## Unique ally formation-cell reservations

- Manual placement can still take an unoccupied cell that is only reserved as the pending destination of an automated ally; the displaced automated ally is immediately replanned.
- Manual placement is now blocked when that pending destination belongs to an ally locked by a manual focus order, active manual override, or active drag. This prevents the player from placing a second ally onto a cell the locked ally is still assigned to.
- The drag/range preview marks those locked destinations as occupied instead of showing them as reassignable amber cells.
- The final Auto Battle collision guard no longer blindly records locked destinations in a map where a later ally could overwrite an earlier owner. If locked allies conflict, the lower-priority conflicting reservation is assigned a free cell.
- The final guard also includes cells held by an animated ally during the death sequence, including its pending destination, so collision repair cannot accidentally route another ally into a cell that has not yet been released.
- Existing current-cell and pending-destination reservations remain in effect while allies move. Melee pursuit positions remain separate from the legal formation-cell reservation.
- `CC_ActorAnimation.js` remains v0.5.2 and is unchanged. Rino's death animation, fade timing, victory animation, animation quality presets, and atlas caching are preserved.
- The stable eight-core-plugin load order is unchanged. `CC_ActorAnimation` remains optional plugin 9 after `CC_BuffDebuff`.

## Plugin versions

- `CC_Prototype.js`: v0.9.9.14
- `CC_ActorAnimation.js`: v0.5.2 (unchanged)

## Validation

- Both core and animation plugin sources were checked with JavaScript syntax compilation.
- Targeted source-level tests verify that pending cells belonging to manual-focus and manual-override allies are treated as locked.
- Targeted source-level tests verify that ordinary Auto Battle destinations remain eligible for manual reassignment.
- A runtime harness using the updated collision guard verifies that two locked allies cannot retain the same destination.
- A runtime harness verifies that collision repair does not reuse a current or pending cell held by an ally during its death sequence.
- These are source-level checks, not a complete RPG Maker MZ 1.8.0 Playtest. In the actual project, verify manual placement onto (a) a normal AI pending destination and (b) a manual-focus ally's pending destination; also test multiple allies moving at once, boss pursuit, death fade handoff, and Auto Battle toggling.
