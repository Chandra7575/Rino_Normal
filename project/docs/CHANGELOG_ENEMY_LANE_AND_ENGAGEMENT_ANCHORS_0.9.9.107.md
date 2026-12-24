# Changelog — ranged lane discipline and enemy engagement anchors v0.9.9.107

**Plugin:** `CC_Prototype.js` v0.9.9.107  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`

## Reported problems

1. An Archer could remain in its existing firing position when an enemy was in another lane. The ranged planner treated the enemy's wider vertical attack band as sufficient reason to retain the current cell, even though Chain Chronicle-style basic attacks are lane-oriented.
2. Enemies behind another enemy that was engaging a melee Actor could also select that same Actor through the intervening enemy. In addition, crowd-cluster formation could assign a bypass destination to an enemy that was already holding an attack position.

## Changes

### Ranged lane discipline

- Automatic Archer / Mage firing-cell evaluation now considers only enemies whose physical footprint occupies the candidate row.
- Ranged basic-attack target acquisition checks the Actor's current lane against the enemy's occupied row bands. A ranged unit cannot keep firing basic attacks across rows solely because the general vertical reach overlaps.
- The rule applies to automatic ranged focus, fallback basic-target selection and manual basic-attack focus.
- The planner keeps the existing cell reservation, preferred standoff and hysteresis behavior after a valid lane has been identified.
- Explicit skill target resolution and general skill range APIs remain unchanged. Multi-target skills such as Arrow Rain retain their configured area rules.

### Enemy attack-path obstruction

- Generalized the existing segment-versus-enemy-body rectangle test from ranged-only obstruction to a shared enemy attack-path check.
- Both melee and ranged enemies now reject an Actor whose direct attack path crosses another living enemy body.
- Attack-path checks use the shared frame-start enemy positions, preserving update-order-independent decisions.
- A follower screened by an enemy already engaging an Actor no longer acquires that Actor through the blocker. It remains a moving enemy and can approach / route around the blocker.

### Stationary combat anchors

- Resolve each active enemy's frame-start attack target once per movement update and cache the result on the enemy for that frame.
- Enemies already engaging an Actor, or resolving a pending telegraph, are treated as stationary crowd anchors.
- An engaged enemy clears any stale bypass route and skips the crowd movement solver, so collision routing cannot move its attack position.
- Engaged / telegraphing enemies remain part of cluster geometry as physical obstacles. Cluster formation skips assigning them new bypass routes; moving followers retain persistent routes around them.
- When a cluster contains a stationary anchor, assign each moving follower a full combined-footprint clearance offset above / below its nearest anchor; distribute multiple followers across the available sides / slots rather than centering a stack that assumes the anchor can move.
- If an earlier enemy defeats a cached target during the same update, the later enemy re-resolves its target against live Actor state before deciding whether to engage.

## Optimization

- Reuse the existing frame-start enemy position and ground-offset snapshots; no second movement snapshot was introduced.
- Cache each enemy's attack-target decision for the current update instead of running target selection again in the movement loop.
- Re-resolve only when a cached Actor has been defeated earlier in the same update.
- Replace ranged planner `map / filter / Math.min` work for each candidate cell with early-exit / minimum-tracking loops while applying row eligibility.
- Keep the existing enemy-only crowd solver, stable bypass state, marching lanes and spawn queue. No spatial index or new navigation subsystem is added without profiling evidence.

## Scope deliberately unchanged

- Enemy marching-lane navigation, forward-only progress, enemy-only ground-footprint collision, persistent bypass routing and same-lane spawn queue.
- Enemy attack ranges, damage, attack cadence, telegraph timing, status effects and base-breach behavior.
- Actor movement, Auto Battle formation planning, actor collision, manual placement and plugin order.
- Explicit skill targeting, skill AoE geometry, Mana, cooldowns, projectiles and damage formulas.
- Database records, assets, Plugin Manager parameters and save-data format.

## Source verification

- [x] Full plugin JavaScript source parses.
- [x] Ranged firing-cell planner only counts enemies occupying the candidate row.
- [x] Ranged basic-attack focus and fallback acquisition require the enemy to occupy the Actor's current lane.
- [x] Explicit skill range / target APIs remain unchanged.
- [x] Melee and ranged enemy attack selection both reject a path crossing another living enemy body.
- [x] Frame-start target selection is cached once; target-death fallback is retained.
- [x] Engaged / telegraphing enemies are excluded from crowd-route assignment but remain collision blockers.
- [ ] Actual RPG Maker MZ 1.8.0 playtest remains pending.
- [ ] Encounter frame-time comparison against v0.9.9.106 remains pending.

See [the MZ playtest checklist](PLAYTEST_ENEMY_LANE_AND_ENGAGEMENT_ANCHORS_0.9.9.107.md).
