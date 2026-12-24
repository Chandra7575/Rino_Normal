# Changelog — proactive bypass around stationary enemy engagements v0.9.9.108

**Plugin:** `CC_Prototype.js` v0.9.9.108  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`

## Reported failure

After v0.9.9.107, enemies no longer attacked through a front enemy that was engaging a melee Actor, but followers still stopped behind that engaged enemy. The follower was correctly blocked by the physical collision solver, yet its existing bypass assignment did not reliably create enough forward movement to pass the stationary anchor.

## Source-level causes addressed

- The v0.9.9.107 anchor bypass was created only after the swept ground-footprint path detected physical contact. At that point, there could be insufficient room for the follower to complete its vertical sidestep before the next forward collision.
- An enemy with an existing `avoidanceEnemy` route did not reconsider that route when a newly engaged / telegraphing enemy became a nearer blocker.
- Anchor side selection treated small signed vertical offsets as if the follower were exactly centered. A deterministic choice could send the follower across the anchor's ground-footprint centerline; the swept collision guard correctly rejected that crossing, leaving no legal movement candidate.

## Changes

### Proactive anchor detection

- Add a short forward lookahead for active enemies already marked as combat anchors (currently attacking) or pending telegraphs.
- Detect anchors in the follower's forward corridor before actual ground-footprint contact. The test is enemy-only and uses the shared frame-start ground positions / cached offsets.
- Prefer a qualifying combat anchor over a generic swept-contact blocker so the follower can establish a bypass before it reaches the physical stop point.
- Re-evaluate an active bypass route when a different stationary combat anchor becomes the forward blocker. Existing persistent routes remain unchanged when no new anchor supersedes them.

### Collision-safe side selection

- Choose the side using the follower's signed vertical offset from the anchor, preserving the side the follower is already on whenever that side has available clearance.
- Use deterministic spawn-order parity only when the follower is effectively centered on the anchor's ground line.
- Keep the full combined-footprint clearance offset and distribute multiple followers across available upper / lower slots.

### Vertical escape before horizontal passing

- While the follower's horizontal and vertical ground footprints still overlap the stationary anchor, restrict its candidate X position to its current X.
- The follower first clears the anchor vertically. Once the combined vertical ground-footprint clearance is achieved, normal forward candidate scoring resumes.
- Keep the anchor stationary and in the shared collision set throughout the bypass.
- Retain the forward-only X guard; the new escape phase does not move enemies backward.

## Optimization

- Reuse the existing frame-start position / ground-offset snapshots.
- The lookahead scan considers only active combat anchors / pending telegraphs and exits after finding the nearest qualifying anchor.
- No additional per-frame arrays, sorting, grid maps or spatial index are introduced.
- The existing ground-footprint collision solver remains the final movement safety gate.

## Scope deliberately unchanged

- Archer / Mage occupied-row firing-cell planning and basic-attack lane discipline from v0.9.9.107.
- Enemy attack-path obstruction for melee and ranged enemies.
- Stationary engagement / telegraph anchors.
- Enemy marching lanes, enemy-only crowd collision, persistent bypass routes, forward-only movement and same-lane spawn queue.
- Attack range, cadence, damage, target priority, telegraphs, status effects, AoE and base breach.
- Actor movement, Auto Battle formation, plugin order, database records, assets and save-data format.

## Source verification

- [x] Full plugin JavaScript source parses.
- [x] Combat-anchor lookahead detects a same-lane stationary anchor inside its forward window.
- [x] Combat-anchor lookahead ignores inactive / non-anchor enemies and anchors outside the relevant vertical corridor.
- [x] Existing routes can be replaced when a new stationary anchor becomes the forward blocker.
- [x] Small nonzero signed vertical offsets preserve the follower's current side.
- [x] Vertical escape mode restricts X movement until combined ground-footprint clearance is reached.
- [x] Forward-only X movement guard remains in place.
- [ ] Actual RPG Maker MZ 1.8.0 crowd playtest remains pending.
- [ ] Frame-time comparison against v0.9.9.107 remains pending.

See [the MZ playtest checklist](PLAYTEST_ENEMY_ENGAGED_ANCHOR_BYPASS_0.9.9.108.md).
