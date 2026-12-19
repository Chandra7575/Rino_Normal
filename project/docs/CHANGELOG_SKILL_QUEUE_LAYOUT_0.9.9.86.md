# Changelog — FIFO Skill Queue Ribbon v0.9.9.86

**Branch:** `feature/rpgmaker-class-role-integration`  
**Core plugin:** `CC_Prototype.js`  
**Target:** RPG Maker MZ 1.8.0, 1280×720

## Visual changes

- Replaced the 22px single-line text strip with a 28px six-card command ribbon.
- Moved the opaque ribbon to `x=48, y=86`; at 1280×720 it ends at y=114, below the top HUD band and 4px above the battlefield's y=118 top edge.
- Added a compact `QUEUE n/6` counter.
- Each occupied card separates actor identity, skill name and state into a readable two-line hierarchy.
- The current FIFO head uses a warm accent; later queued commands use a muted cool accent.
- State badges retain existing state text (for example READY, RANGE, MOVE, ACTION, POSITION, CD and MANA).
- Empty positions show their slot number and EMPTY rather than a dash.
- Added a compact × mark as a visual remove affordance. Clicking any part of the corresponding occupied card still removes that exact entry.

## Preserved behavior

- Six-command capacity and FIFO execution order.
- Existing auto/manual target rules, wait gates, activation retry and cancellation behavior.
- Repeated Actor / skill-slot queue entries.
- Exact-entry click removal and the consumed click region over the entire queue strip.
- Skill-slot architecture, Actor animation mapping, party panel, battlefield geometry and plugin order.

## Validation

- Source replacement checks: passed.
- JavaScript syntax parse: passed.
- Six-card geometry / hit-area alignment checks at 1280×720: passed.
- Queue capacity and key FIFO / click-removal source invariants: passed.
- Actual RPG Maker MZ 1.8.0 visual / touch Playtest: pending.
