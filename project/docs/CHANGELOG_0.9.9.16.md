# Development candidate — v0.9.9.16

**Base:** user's reported working 0.9.9.15 candidate on `feature/rino-actor1-skills`  
**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Branch:** `feature/rino-actor1-skills`

## Rino death fade and formation-cell handoff

- Rino's 14-frame death sequence remains unchanged and still ends on requested cell 13.
- After the final death frame is reached, the animated figure fades linearly to zero opacity over 72 scene updates (about 1.2 seconds at the prototype's 60 Hz update rate).
- The figure remains visible throughout the fade, then its animation and backdrop sprites are removed from the scene.
- Rino's current formation cell and any different pending Auto Battle destination remain reserved while the death sequence plays. This avoids another ally entering either reserved cell while the death animation is still playing.
- At the start of the fade, both reservations are released. The Auto Battle planner is forced to run again immediately, so a living ally can claim the freed cell while Rino fades away.
- Manual placement checks also respect the temporary death reservation. After the fade begins, the cell is available normally.
- The change is limited to the animated ARCHER / Rino role. Other classes and the stable eight-plugin load order are unchanged.
- The 0.9.9.15 death-state and victory-result fixes, Low / Medium / High quality option, atlas caching, shared scaling, and victory animation are retained.

## Plugin versions

- `CC_Prototype.js`: v0.9.9.13
- `CC_ActorAnimation.js`: v0.5.2
- Core plugin order remains unchanged; `CC_ActorAnimation` remains optional plugin 9 after `CC_BuffDebuff`.

## Validation

- Both modified plugin sources pass JavaScript syntax compilation.
- A source-level harness verifies that current and pending cell reservations persist during death, are released exactly once as fade-out begins, and trigger an immediate Auto Battle re-plan.
- The fade harness verifies monotonically decreasing opacity over 72 updates, zero opacity at completion, and removal of both animation sprites.
- This is not a live RPG Maker MZ 1.8.0 Playtest. Verify lethal single-target and AoE deaths, death while moving between cells, manual placement into the released cell, Auto Battle reassignment, victory playback, and scene cleanup in the actual MZ project.
