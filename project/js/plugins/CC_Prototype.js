/*:
 * @target MZ
 * @plugindesc v0.9.9.131 Stabilizes Knight ally sidesteps and adds reachable boss fallback targeting (RPG Maker MZ 1.8.0).
 * @author OpenAI
 *
 * @param VictoryResultDelay
 * @text Victory Result Delay (seconds)
 * @type number
 * @decimals 2
 * @min 0
 * @max 5
 * @default 1.2
 * @desc Wait this long after the final enemy is defeated before showing VICTORY. Set 0 for immediate results.
 *
 * @help
 * CC_Prototype.js
 * ---------------------------------------------------------------------------
 * VERSION 0.9.9.131 - KNIGHT FALLBACK ROUTE STABILITY
 * - Preserve the full ally-collision sidestep in a Knight's regular melee pursuit offset;
 *   do not clamp an animated ally's required separation back into the same overlap.
 * - Keep reachable ordinary enemies ahead of bosses when Shizuru abandons a blocked
 *   target, but allow a collision-safe active-boss approach as the final fallback.
 * - Probe boss fallback availability with the same boss approach-slot planner used by
 *   Auto Battle, without leaving temporary candidate state on the Actor.
 * - Keep the fallback target committed across replans and retain the retry stack.
 * ---------------------------------------------------------------------------
 * VERSION 0.9.9.130 - BOSS MELEE ATTACK-SPACING FALLBACK
 * - Search each melee ally's full legal vertical attack interval when separating
 *   overlapping boss-approach points, rather than trying only symmetric positions.
 * - Prefer full collision clearance; when a battlefield edge makes that impossible,
 *   use the widest attack-valid separation instead of freezing one melee ally.
 * - Permit a slight same-boss ally overlap only while both melee units are in strike
 *   range, preventing collision shoves / the overlap gate from cancelling their hits.
 * - Restore ordinary collision and attack-overlap handling as soon as either unit
 *   leaves strike range or changes target.
 * - Preserve each ally's boss target, approach side, horizontal standoff and attack range.
 * - Retain the v0.9.9.129 ARCHER boss firing-cell reservation correction.
 * ---------------------------------------------------------------------------
 * VERSION 0.9.9.129 - ARCHER BOSS FIRING-CELL RESERVATION FIX
 * - Do not let stale pending grid destinations of melee allies block ranged firing cells
 *   when those melee allies are about to receive a fresh boss-pursuit assignment.
 * - Keep every ally's current formation cell protected; only obsolete pending destinations
 *   are released before the Archer / Mage firing-position planner runs.
 * - Clear replaced formation destinations for melee allies successfully assigned to boss
 *   pursuit, so the later unique-destination guard does not reclaim those stale cells.
 * - If no boss-aligned firing cell is currently available, hold the ranged unit's current
 *   cell instead of assigning an unrelated lane that cannot attack the boss.
 * - Preserve Archer-first ranged assignment, boss melee spacing, normal-wave planning,
 *   attack range, damage, attack cadence, projectiles, skills and animation timing.
 * ---------------------------------------------------------------------------
 * VERSION 0.9.9.128 - KNIGHT AUTO PURSUIT STALL FALLBACK
 * - Detect a KNIGHT / Shizuru Auto pursuit that is not making movement progress.
 * - Prefer a reachable enemy other than Saren's current target when both share a blocked target.
 * - Retain the previous target as a retry stack; restore it when the alternate is defeated.
 * - Keep target changes out of manual focus, attack / skill locks, hit recovery and AoE evasion.
 * - Preserve WARRIOR / Saren front-side rules and the dedicated boss-spacing planner.
 * ---------------------------------------------------------------------------
 * VERSION 0.9.9.127 - CURRENT FRAME VISIBLE ART POPUP ANCHOR
 * - Position the HEAL popup from the current frame's alpha-cropped visible bounds.
 * - Use CC_ActorAnimation's scene-space bounds, including scale and facing flip.
 * - Keep the 28px inset from the actual visible top edge.
 * - Preserve tick-72 timing, VFX, healing, and the delayed fallback.
 * ---------------------------------------------------------------------------
 * VERSION 0.9.9.126 - SAINT HEAL POPUP VERTICAL OFFSET REFINEMENT
 * - Move the receiver-art popup anchor 28px inside the visible artwork's top bound.
 * - Keep the floating HEAL number closer to the Actor's head / upper body.
 * - Preserve receiver tracking, horizontal centering and delayed VFX timing.
 * ---------------------------------------------------------------------------
 * VERSION 0.9.9.125 - SAINT HEAL POPUP RECEIVER ART ANCHOR
 * - Resolve the delayed heal-popup point from the receiving Actor's visible
 *   CC_ActorAnimation artwork bounds instead of the compact status-card sprite.
 * - Keep the popup directly above the rendered character while it moves / flips.
 * - Preserve the delayed popup queue, HP recovery and fallback timing.
 * ---------------------------------------------------------------------------
 * VERSION 0.9.9.124 - SAINT HEAL LATE HEAL POPUP
 * - Queue the actual restored-HP popup instead of creating it at the heal instant.
 * - Let CC_BattleVFX release the popup near the end of the receiver-side healRise effect.
 * - Retain a delayed fallback when the VFX event / preset is unavailable.
 * - Preserve HP recovery, Mana, cooldown, target selection and existing VFX tuning.
 * ---------------------------------------------------------------------------
 * VERSION 0.9.9.123 - SAINT HEAL PREVIEW + RUNTIME DIAGNOSTICS
 * - Preview expected recovery from live Effective ATK and target missing HP.
 * - Distinguish a full-HP no-op from missing healing runtime dependencies.
 * - Preserve v0.9.9.122 recovery and resource behavior.
 * ---------------------------------------------------------------------------
 * VERSION 0.9.9.122 - ACTOR-OWNED HP RECOVERY
 * - Add healPlayer() for validated recovery of living deployed allies.
 * - Cap recovery at Max HP, refresh the Actor display and show a HEAL popup when available.
 * - Do not revive defeated allies or change damage / barrier resolution.
 * ---------------------------------------------------------------------------
 * VERSION 0.9.9.121 - ACTOR-OWNED PHYSICAL BARRIER PROTECTION
 * - Add finite-capacity physical barriers, depletion, expiry and a visible status indicator.
 * - Physical enemy hits consume barrier after DEF / DMG RES; magical hits and status ticks bypass it.
 * - Reapplication replaces / refreshes capacity and duration instead of stacking.
 * ---------------------------------------------------------------------------
 * VERSION 0.9.9.119 - SAINT HEAL LOWEST-HP-PERCENTAGE TARGET
 * - Resolve lowestHpAlly from living deployed allies by current HP / maximum HP.
 * - Include the caster; stable party order breaks equal HP-percentage ties.
 * - Re-evaluate the automatic recipient while the queued skill waits to activate.
 * - Keep manual selectedAlly targeting available for other future skills.
 * - Preserve enemy target acquisition and existing self / allAllies behaviors.
 * ---------------------------------------------------------------------------
 * VERSION 0.9.9.117 - SELECTED-ALLY SKILL TARGETING
 * - Allow Actor-owned singleAlly skills to wait for and lock an explicit living ally.
 * - Route ally clicks through the existing skill queue / fixed slot identity guard.
 * - Preserve enemy target acquisition and existing self / allAllies behaviors.
 * - Keep resources unspent until the selected ally is validated by the executor.
 * ---------------------------------------------------------------------------
 * VERSION 0.9.9.116 - ALLY COLLISION ENDS AT THE ENEMY-FIELD DIVIDER
 * - Resolve ally-to-ally body collision only while both allies remain in the player formation area.
 * - Once either ally enters the enemy field, do not push or block either ally through ally-body collision.
 * - Ignore enemy-field allies in skill/basic-attack overlap gates so visual overlap cannot hold combat actions.
 * - Clear regular melee pursuit collision offsets on enemy-field entry so KNIGHT / Shizuru realigns to its assigned target.
 * - Preserve player-grid collision, enemy collision, target assignment, strike ranges, and Saren's Warrior / boss-specific positioning.
 * ---------------------------------------------------------------------------
 * VERSION 0.9.9.115 - KNIGHT PURSUIT STOPS INSIDE STRIKE RANGE
 * - Clamp the computed KNIGHT approach point so its projected body gap is at least 2px inside the configured basic strike limit.
 * - Use the same enemy / Actor collision footprints as attack eligibility, including the vertical component and melee vertical-reach gate.
 * - Keep the 42px default strike limit, 180px engagement / pursuit radius, side assignment, obstacle routing and WARRIOR behavior unchanged.
 * ---------------------------------------------------------------------------
 * VERSION 0.9.9.114 - KNIGHT CLOSE-RANGE BASIC ATTACKS
 * - Give KNIGHT a separate 42px basic strike limit while preserving its 180px engagement / pursuit range.
 * - Use the same body-to-body strike-distance calculation for KNIGHT regardless of manual / Auto target assignment.
 * - Keep Saren's WARRIOR-specific front-side and minimum-body-gap restrictions unchanged.
 * - Keep actor-note <CCBattleAttackRange:...> overrides available to both WARRIOR and KNIGHT.
 * - Report HIT GAP and ENGAGE distances separately in the range overlay for both melee roles.
 * ---------------------------------------------------------------------------
 * VERSION 0.9.9.113 - RETAIN SAREN'S AUTO TARGET THROUGH TEMPORARY ROUTE BLOCKS
 * - Do not reject a valid forward-side WARRIOR target solely because no bypass corridor is clear on the current frame.
 * - Keep the exact Auto pursuit identity committed while the waypoint solver retries around moving / engaged enemies.
 * - Preserve the exact-target enemy engagement exception so the assigned enemy can acquire Saren across her ground-pivot root offset instead of marching past her.
 * - Retain the route-reachability guard for KNIGHT pursuit and preserve post-kill front-side target validation.
 * - Keep v0.9.9.112 assigned-target collision exclusion and every unrelated enemy blocker check unchanged.

 * VERSION 0.9.9.112 - EXCLUDE ASSIGNED TARGET FROM PURSUIT MOVEMENT BLOCKER CHECK
 * - Keep the assigned pursuit target excluded from both waypoint obstacle selection and the final segment movement guard.
 * - Preserve collision checks against every other active enemy, including moving blockers and large enemies.
 * - Prevent the target collider itself from rejecting Saren's final approach / vertical alignment step and leaving her stationary.
 * - Keep front-side attack spacing, exact-target engagement exception, lane restrictions, and Auto / manual pursuit identity unchanged.

 * VERSION 0.9.9.111 - SAREN PURSUIT TARGET ENGAGEMENT OVERRIDE
 * - Allow a regular enemy to acquire Saren when she has an explicit manual / Auto pursuit order against that exact enemy and remains on its front side.
 * - Preserve same-lane-only acquisition for every unrelated regular enemy, preventing adjacent lanes from anchoring on Saren.
 * - Account for Saren's ground-pivot root offset: her logical sprite root can be in a different nearest row while her authored ground contact is aligned with the pursued enemy.
 * - Keep boss cross-lane targeting, Scout lane changes, attack ranges, target identity and existing movement behavior unchanged.

 * VERSION 0.9.9.110 - REGULAR ENEMY TARGET ACQUISITION RESPECTS MARCHING LANES
 * - Ordinary melee enemies and Scouts can acquire Actors only in their current nearest lane.
 * - Prevent a melee engagement in one lane from making enemies in adjacent lanes stop and attack the same Actor.
 * - Scouts must use their existing lane-change behavior to enter a target's lane before acquiring that target.
 * - Preserve boss cross-lane target acquisition for large-footprint / area-attack encounters.
 * - Keep attack-range, line-of-fire, target-priority, marching, anchor-bypass and spawn behavior otherwise unchanged.

 * VERSION 0.9.9.109 - RELIABLE ANCHOR-SIDE RETRIES + COHERENT GROUP ENTRY
 * - Never send a follower across an engaged anchor's ground-footprint centerline when its current side has no passing slot.
 * - Keep that follower queued on its current side and retry route allocation at a throttled interval as passing capacity opens.
 * - Preserve side preference for followers already above / below the anchor; centered followers retain deterministic side selection.
 * - Spawn regular enemies around their assigned formation-lane center with bounded jitter instead of randomizing across the entire field.
 * - Keep the existing randomized 2-4 member group schedule; distinct first-three lanes can now enter together without incidental cross-lane queueing.
 * - Preserve forward-only progress, persistent routes, attack anchors, lane discipline and the single-file same-lane entry queue.

 * VERSION 0.9.9.108 - PROACTIVE BYPASS AROUND STATIONARY ENGAGEMENTS
 * - Detect stationary combat anchors ahead of the follower before ground-footprint contact, giving bypass routing time to start.
 * - Re-evaluate an existing crowd route when a new engaged anchor becomes the actual forward blocker.
 * - Select a bypass side using the follower's signed vertical offset with a small neutral tolerance and deterministic tie-break.
 * - Complete vertical ground-footprint clearance before advancing horizontally alongside an engaged anchor.
 * - Preserve forward-only progress, persistent routes, attack anchors, lane discipline and spawn queue.
 *
 * VERSION 0.9.9.107 - RANGED LANE DISCIPLINE + ENEMY ENGAGEMENT ANCHORS
 * - Require Archer / Mage basic attacks and automatic firing-cell selection to match an enemy's occupied lane.
 * - Keep explicit ranged skill targeting independent from the basic-attack lane restriction.
 * - Require a clear enemy-body attack path for melee and ranged enemies so followers do not attack through an engaged enemy.
 * - Resolve each enemy's frame-start attack target once; engaged / telegraphing enemies become stationary crowd anchors.
 * - Let moving enemies route around combat anchors without assigning bypass movement to the engaged enemy.
 * - Preserve marching lanes, enemy-only collision, spawn queues, attack cadence, damage and plugin order.
 *
 * VERSION 0.9.9.106 - CHAIN CHRONICLE-STYLE ENEMY LANE ADVANCEMENT
 * - Give each enemy a stable marching lane; normal movement no longer follows Actor positions.
 * - Acquire combat targets only while a living Actor is inside valid attack range and ranged line of fire is clear.
 * - Treat Actors as combat targets, not enemy movement obstacles; enemy-only crowd bypass remains.
 * - Return to the assigned marching lane after passing an enemy blocker; preserve explicit lane-change transitions.
 * - Remove the redundant ranged-target pre-scan and avoid copying the enemy movement-obstacle list per enemy update.
 * - Leave Actor movement, Auto Battle, attack reach, damage, spawn queue and plugin order unchanged.
 *
 * VERSION 0.9.9.105 - RANGED ENEMY LINE-OF-FIRE BLOCKER AWARENESS
 * - Check the shot segment against intervening enemy body footprints before a ranged enemy can attack.
 * - Prefer clear-shot targets; when every target is screened, keep moving and route around the enemy blocker.
 * - Use the same frame-start enemy positions for line-of-fire and movement decisions to avoid update-order changes.
 * - Keep melee attacks, enemy target priority tiers, Actor movement, spawn queue and ground-footprint collision unchanged.

 * VERSION 0.9.9.104 - GROUND-FOOTPRINT CROWD MOVEMENT
 * - Separate small ground-contact ellipses from full enemy body / attack and artwork selection geometry.
 * - Measure enemy and Actor footing from rendered sprite bottoms / authored ground pivots where available.
 * - Use swept ellipse contact and soft separation for enemy movement instead of large rectangular body blockers.
 * - Preserve forward movement while steering around enemy clusters and non-target Actors; stop only for valid attack engagement.
 * - Retain v0.9.9.103 persistent bypass routing and the v0.9.9.102 spawn queue.
 *
 * VERSION 0.9.9.103 - STABLE ENEMY COLLISION BYPASS ROUTING
 * - Detect enemy blockers along the swept movement segment, not only at the proposed endpoint.
 * - Assign enemy clusters to deterministic, persistent passing lanes to prevent repeated side switching.
 * - Add a persistent vertical bypass around non-target allied bodies and release it only after passing the blocker.
 * - Keep target engagement, attack range, spawn queue and forward-only movement rules unchanged.
 *
 * VERSION 0.9.9.102 - PRESERVE SINGLE-FILE SPAWN QUEUE
 * - Keep forward-only entry progress without forcing queued enemies to the fully-inside boundary.
 * - Later same-lane enemies remain outside until the preceding enemy advances enough to open the queue gap.
 * - Preserve Saren post-kill target reachability and forward-only normal enemy movement from v0.9.9.101.
 *
 * VERSION 0.9.9.101 - PURSUIT RECOVERY + FORWARD-ONLY ENEMY MOVEMENT
 * - After a target defeat, Saren only chains to a forward-side enemy with a reachable regular-enemy bypass route.
 * - Skip unreachable continuation candidates instead of assigning a target that leaves Saren holding at her current position.
 * - Reuse the same reachability guard during automatic Warrior target acquisition.
 * - Make recalculated enemy entry destinations monotonic relative to the enemy's current X and the arena entry boundary.
 * - Clamp normal enemy forward movement speed to zero or greater so the movement solver cannot choose a spawn-ward step.
 *
 * VERSION 0.9.9.100 - SHARED ENEMY BODY COLLIDER
 * - Define one footprint-relative physical body collider: 44% enemy width and 40% enemy height per side.
 * - Reuse the shared dimensions for enemy-to-enemy separation, enemy-to-ally movement collision, melee approach and body-gap checks.
 * - Use the same body dimensions for ranged and melee enemy physical collision; keep ranged firing standoff / target geometry separate.
 * - Preserve the artwork-aware pointer selection hitbox as a separate interaction rectangle.
 * - Keep the entering-enemy spawn movement branch unchanged; spawn corridor protection remains a separate follow-up.
 *
 * VERSION 0.9.9.99 - ENEMY ARTWORK-AWARE SELECTION HITBOX
 * - Expand enemy pointer selection to include the rendered RPG Maker battler artwork.
 * - Calculate artwork bounds from its loaded bitmap dimensions, scale and anchor; retain the tactical anchor as a fallback.
 * - Keep body collision, spawn movement, attack geometry, targeting priority and combat behavior unchanged.
 *
 * VERSION 0.9.9.98 - INTEGRATED LEADER SKILL HUD
 * - Keep the active Leader Skill identity / effect in the right side of the top HUD.
 * - Show its portrait, leader name, skill name and party effect below temporary status text.
 * - Keep this information out of the battlefield, boss HP bar and lower party cards.
 *
 * VERSION 0.9.9.97 - PRICONNE-STYLE FORMATION TARGET PRIORITY
 * - Allies select the most advanced valid enemy in strike range; distance and stable enemy order break ties.
 * - Enemy attacks prioritize allied front formation column, then distance and stable party order.
 * - Preserve manual focus, queued target locks, boss invasion priority and same-tier target hysteresis.
 * - Balanced Auto Battle uses frontmost priority; Aggressive retains boss / threat / execute weighting.
 * - Keep strike ranges, skill effects, damage, movement geometry and plugin order unchanged.
 *
 * VERSION 0.9.9.96 - RINO SKILL BALANCE ANCHOR ALIGNMENT
 * - Align Archer legacy fallback / preview anchors with Rino's formula-mode definitions.
 * - Break Arrow reference: 46.4 raw at Actor ATK 29; Arrow Rain: 4.698 per arrow.
 * - Preserve the FPS option, skill timing, projectile presentation and combat flow.
 *
 * VERSION 0.9.9.95 - OPTIONAL PROTOTYPE BATTLE FPS DISPLAY
 * - Add a saved Show FPS ON/OFF option to the normal MZ Options menu (default OFF).
 * - Display the engine's live Graphics._fpsCounter.fps value in a compact upper-right battlefield badge.
 * - Update the badge only when the displayed whole-number FPS changes; keep it off normal maps and menus.
 * - Leave the built-in F2 FPS / milliseconds meter and fixed 1/60 prototype simulation step unchanged.
 *
 * VERSION 0.9.9.94 - SINGLE-PASS ENEMY TARGET SELECTION
 * - Replace per-enemy filter/map/sort/find allocations with one target-selection pass.
 * - Preserve boss invasion priority, nearest-distance ordering and stable party-order ties.
 * - Preserve the 0.35-lane current-target retention margin.
 * - Read live Actor alive state during each enemy iteration so same-frame deaths are excluded.
 * - Preserve target-distance semantics, attack checks, movement, telegraphs and plugin order.
 *
 * VERSION 0.9.9.93 - UNIVERSAL ACTOR HIT-STUN IMMUNITY + EXPLICIT ENEMY CONTROL EFFECTS
 * - Ordinary enemy damage no longer adds movement hit-stun or damage-flinch to any Actor.
 * - Remove the old ranged-every-hit / melee-five-hit-cycle inconsistency.
 * - Allow an enemy attack or skill to opt in with positive stunDuration and/or staggerDuration values.
 * - Snapshot telegraphed attack control effects at wind-up so the resolved hit uses the action's original effect settings.
 * - Keep HP damage, guard mitigation, popups, lethal death animation, Auto Skill, victory delay and plugin order unchanged.
 *
 * VERSION 0.9.9.92 - ARROW RAIN BOSS AUTO-USE + FINAL-HIT VICTORY DELAY
 * - Let Auto Skill use Arrow Rain against a boss in Reid's forward strike range even when fewer than three enemies are present.
 * - Keep the existing three-enemy threshold for aggressive use and four-enemy threshold for balanced wave clearing.
 * - Retain the configurable 1.20-second default victory delay so final-hit damage popups appear before VICTORY.
 * - Preserve defeat immediacy, Actor skill ownership, queue behavior, targeting and plugin order.
 *
 * VERSION 0.9.9.91 - FINAL-HIT POPUP BEFORE VICTORY RESULT
 * - Start a configurable victory-result delay (default 1.20 seconds) after all enemies are defeated.
 * - Pause battle simulation and clear pending skill commands during the delay, while Scene updates continue so damage popups can rise and fade.
 * - Keep defeat results immediate; a zero delay restores immediate victory presentation.
 * - Apply through the central battle-result check so basic attacks, skills, projectiles and damage-over-time share the same sequence.
 * - Preserve the existing Actor skill identity guard, targeting, queue contract and plugin order.
 *
 * VERSION 0.9.9.90 - ACTOR SLOT IDENTITY + STRICT CONCENTRATION EXECUTION
 * - Validate a configured Actor's runtime Skill ID against its Character Registry slot assignment before spending resources.
 * - Reject missing, stale, or cross-slot skill configs with an explicit mismatch diagnostic.
 * - Identify Concentration by Skill ID / name / legacy key / buff signature, independently of Combat Archetype.
 * - Require Skill ID 162 in Slot 2, self-targeting, and exactly the two source buffs: ATK UP + CRIT RATE UP.
 * - Any unsupported Actor-owned definition fails closed; only the validated Break Arrow single-target fallback may use the legacy resolver.
 * - Preserve queue, target rules, cooldown ownership, animation mapping, damage wrappers and plugin order.
 *
 * VERSION 0.9.9.89 - STRICT CONCENTRATION SELF-BUFF VALIDATION
 * - Identify Concentration by Skill ID 162, normalized name, legacy key, or Archer self-target configuration.
 * - Require a self-targeting Actor-owned definition with exactly ATK Up + Crit Rate Up source-buff effects.
 * - Execute Concentration only through the Actor-owned buff handler; invalid / unsupported configuration fails closed.
 * - Prevent Concentration / Archer self-target skills from reaching any enemy-damage fallback when local fields disagree.
 * - Preserve Break Arrow's one-target fallback, damage, Mana, cooldown, chain, critical and popup wrappers.
 * - Preserve Arrow Rain, queue layout / priority, target rules, FIFO, skill slots and plugin order.
 *
 * VERSION 0.9.9.88 - BREAK ARROW DAMAGE RESOLVER FALLBACK
 * - Keep Actor-owned Break Arrow execution as the primary damage path.
 * - If that handler declines the one-target archerArrowStorm effect without committing damage, use the already validated core primary target.
 * - Do not permit the fallback for other Actor-owned skills; a successful generic hit returns immediately and cannot double-hit.
 * - Preserve Break Arrow's configured / progression-scaled damage, Mana, cooldown, chain, critical and popup wrappers.
 * - Preserve queue layout / priority, all target rules, FIFO, skill slots and plugin order.
 *
 * VERSION 0.9.9.87 - PARTY-DOCKED QUEUE + POST-ATTACK EXECUTION PRIORITY
 * - Move the six-card queue ribbon into the unused title row of the bottom Ally Party panel.
 * - Keep the five Ally cards / portraits / skill buttons at their existing coordinates; the queue no longer overlays battlefield sprites.
 * - Retain six-card visuals, queue count, state badges and exact-entry click removal in a compact 21px header ribbon.
 * - Process the queue after skill timers but before Auto Battle movement, Auto Skill selection and the next basic-attack tick.
 * - Let a READY queued command claim the Actor immediately on the first update after an attack / skill one-shot animation has completed.
 * - Preserve existing target, range, movement, collision, cooldown and Mana validation gates, FIFO order and slot contract.
 *
 * VERSION 0.9.9.86 - SIX-CARD FIFO SKILL QUEUE RIBBON
 * - Replace the 22px single-line strip with a 28px, two-line six-card command ribbon.
 * - Move the opaque queue panel to y=86, between the top HUD and battlefield.
 * - Add a live QUEUE n/6 counter, inset cards, actor / skill labels and state badges.
 * - Visually distinguish the active FIFO command, later commands and empty slots.
 * - Keep all six-slot click hit areas aligned with their cards and preserve exact-entry removal.
 * - Preserve queue capacity, FIFO execution, targeting, retry, skill slots and plugin order.
 *
 * VERSION 0.9.9.85 - FIVE-POSITION BOTTOM ALLY PANEL
 * - Reduce the fixed bottom Ally Party panel from six to five card positions.
 * - Expand card and per-slot button width using the same full-width panel layout.
 * - Keep three skill buttons per card and retain empty placeholders for unused slots.
 * - Do not cap battleMembers() or change the 3x3 tactical ally formation.
 * - Preserve the six-entry skill command queue, HUD, combat and plugin order.
 *
 * VERSION 0.9.9.84 - BATTLEFIELD CELL HIERARCHY + SPAWN LABEL POLISH
 * - Reduce contrast and thickness of empty allied formation grid lines.
 * - Add low-intensity role accents to occupied cells; refresh only when roster
 *   cell assignments or living state changes.
 * - Strengthen the selected / drag-preview cell without changing cell geometry.
 * - Move incoming group labels to a compact top inset, clear of the direction arrow.
 * - Preserve the HUD, party cards, queue behavior, targeting and combat.
 *
 * VERSION 0.9.9.83 - MANUAL TARGET RETENTION OUT OF RANGE
 * - Preserve a living explicitly assigned manual focus target when a skill is queued even if it is currently outside strike range.
 * - Keep that command in RANGE until the selected enemy becomes reachable; cancel only if the manual target dies / is removed.
 * - Preserve all v0.9.9.82 automatic target recovery, repeatable queue, click removal and activation retry behavior.
 *
 * VERSION 0.9.9.82 - QUEUE TARGET RECOVERY, CLICK REMOVAL + ACTIVATION RETRY
 * - Auto-mode commands acquire a replacement nearest valid enemy when their target dies; manual-focus commands remain locked and cancel if that target dies.
 * - Permit repeated Actor / slot commands; clicking an occupied queue segment removes that exact entry.
 * - Preserve FIFO execution and the six-command cap.
 * - Validate the queued locked target independently from a later manual-focus candidate, fixing a false activation rejection.
 * - Retry a READY command briefly after an unexpected activation rejection instead of dropping it immediately.
 * - Preserve v0.9.9.81 queue position / opacity and all skill-slot / animation contracts.
 *
 * VERSION 0.9.9.81 - SKILL QUEUE DISPLAY REFINEMENT
 * - Move the queue strip from y=94 to y=84, keeping it in the unused band above the battlefield.
 * - Explicitly enforce full bitmap paint opacity and full sprite opacity for a solid, readable panel.
 * - Keep FIFO ordering, queue capacity, target locking, wait gates, cancellation and skill execution unchanged.
 *
 * VERSION 0.9.9.80 - FIFO SKILL COMMAND QUEUE
 * - Queue up to six manual skill commands while Actors move, attack, perform a skill,
 *   wait for cooldown, or wait for Mana / a valid target; execute them in FIFO order.
 * - Keep the original target once acquired; discard the command if that target is defeated.
 * - Give manual queued commands priority over Auto Skill and expose a compact queue strip.
 * - Preserve the universal slot contract, slot-based Actor animation, native IDs,
 *   existing damage / popup / critical / chain wrappers, and plugin order.
 *
 * VERSION 0.9.9.79 - REID SLOT 1 / SLOT 2 SWAP
 * - Keep the universal contract: slots 1-2 are Normal Skills; slot 3 is Ultimate.
 * - Keep slot-based Actor animation mapping: slot 1 -> skill0, slot 2 -> skill1,
 *   slot 3 -> skill2. The skill occupying a slot uses that slot's sheet.
 * - Reid's order is Break Arrow / Concentration / Arrow Rain.
 * - Align the Archer legacy fallback and Auto Skill slot indices with that order.
 * - Preserve the fail-closed legacy Concentration fallback, native party selection,
 *   all skill tuning, and movement / collision systems.
 *
 *
 * VERSION 0.9.9.75 - RPG MAKER EVENT PARTY ROSTER INTEGRATION
 * - Build the prototype battle roster from $gameParty.battleMembers().
 * - The native Change Party Member event command now controls which mapped
 *   Database Bridge Actors enter the custom battle; reserve actors stay out.
 * - Reject battle start when no configured Database Bridge Actor is active.
 * - Keep the legacy four-unit prototype roster when the Database Bridge or
 *   standard MZ party API is unavailable.
 *
 * VERSION 0.9.9.74 - ACTOR-OWNED SINGLE + AREA DAMAGE HANDOFF
 * - Extend the existing definition callback seam to support the validated
 *   single-target and area flat-damage pilots without replacing activateSkill.
 * - Unsupported effect shapes continue through the legacy executor.
 *
 * - Add an opt-in callback for validated Actor-owned skill definitions after
 *   the existing target, action-lock, movement, Mana and cooldown checks.
 * - A callback result of null / undefined keeps the established class-based
 *   executor as the compatibility fallback for unsupported definitions.
 * - The hook runs inside the original activateSkill method so existing
 *   Skill Chain, damage, popup, status, progression and animation wrappers
 *   remain in the activation call chain.
 *
 * VERSION 0.9.9.72 - WARRIOR-PRIORITY ALLY COLLISION SEPARATION
 * - Keep Saren / WARRIOR as the stable collision anchor during melee pursuit.
 * - Let non-action-locked KNIGHT pursuers be displaced by the collision solver,
 *   retaining their regular / boss pursuit offsets instead of freezing overlaps.
 * - Add a small separation margin to avoid floating-point boundary overlap.
 * - Preserve the basic-attack overlap guard and both classes' target selection.
 *
 * VERSION 0.9.9.71 - WARRIOR COLLISION-OFFSET ATTACK RANGE
 * - Clamp Saren / WARRIOR's final front-side destination to the actual
 *   strikeable body-gap interval, including persistent ally-collision offsets.
 * - Include vertical body separation in the 2D strike-range budget so a
 *   geometrically valid X position cannot still end outside basic-attack range.
 * - Preserve a minimum no-contact gap and retain the base-facing approach.
 *
 * VERSION 0.9.9.70 - WARRIOR ATTACKABLE FRONT APPROACH
 * - Calculate Saren / WARRIOR's front standoff from the combat body-gap
 *   footprint, keeping the resulting position inside her basic strike range.
 * - Retain a safety floor above the minimum body gap and preserve the
 *   base-facing side restriction for regular enemies and bosses.
 * - Keep non-Warrior melee approach spacing and the wider engagement range
 *   unchanged; manual focus and Auto Battle share the same approach helper.
 *
 * VERSION 0.9.9.68 - WARRIOR CLOSE-RANGE STRIKES
 * - Separate WARRIOR's body-gap strike range from its broader engagement /
 *   pursuit range; keep the existing 185px range available to AI planning.
 * - Use the same body-gap distance for WARRIOR basic attacks whether the
 *   target is manually focused, selected by Auto Battle, or acquired freely.
 * - Apply the close-range strike limit to Power Slash and all basic-attack
 *   start gates, including boss approach fallback checks.
 * - Add the optional <CCBattleAttackRange:42> Actor note override.
 * - Keep KNIGHT, ARCHER and MAGE action ranges, routing and skill behavior
 *   unchanged; retain WARRIOR front-side and minimum-gap safety checks.
 *
 * VERSION 0.9.9.66 - SAREN KNIGHT MELEE AI PARITY
 * - Extend obstacle-aware manual / Auto pursuit, moving basic attacks, and
 *   local AoE route-checked evasion to the KNIGHT melee role as well.
 * - Keep WARRIOR-only front-side interception rules and the KNIGHT Guard
 *   skill separate; both roles share navigation and valid in-range attacks.
 * - Preserve the Saren animation profile for a configured KNIGHT Actor ID
 *   while allowing the same profile to be mapped to Gale's WARRIOR Actor ID.
 *
 * VERSION 0.9.9.65 - SAREN AUTO ROUTING, MOVING ATTACKS + EVASION REPLAN
 * - Restore obstacle-aware waypoints for regular-enemy Auto pursuit while
 *   keeping the assigned target out of obstacle checks and front-side locked.
 * - Re-evaluate a saved bypass route when moving enemies block it, selecting
 *   another reachable vertical clearance lane instead of waiting indefinitely.
 * - Allow Saren to start a basic attack or offensive skill while moving only
 *   when her current Warrior target is valid, in range and on the front side.
 * - Re-plan a local AoE dodge after its saved movement segment becomes blocked;
 *   retain the current position only when it is already a safe hold point.
 *
 * VERSION 0.9.9.64 - SAREN FRONT-ONLY AUTO PURSUIT + ATTACK COLLISION
 * - Keep WARRIOR / Saren on the enemy's base-facing front side for normal
 *   enemies and bosses; never turn the boss order into a rear-side approach.
 * - Do not route around the assigned target or continue pursuing it after it
 *   passes behind Saren; Auto reselects only a target still ahead of her.
 * - Include already-pursuing fixed melee allies when assigning Auto approach
 *   sides, preventing a second ally from taking Saren's front attack slot.
 * - Block basic/attack-skill starts while ally collision footprints overlap,
 *   so two action-locked actors cannot begin an attack while stacked.
 *
 * VERSION 0.9.9.63 - LOCAL SAREN THREAT EVASION
 * - Evaluate Saren's actual battlefield cell and pursuit point, not her
 *   reserved ally formation cell, when checking telegraph danger.
 * - Dodge to the nearest reachable safe projected cell while preserving
 *   her assigned enemy, side, offset and forward X position where possible.
 * - Resume the same pursuit when her current cell and approach point are safe.
 * - Keep existing grid-based AoE evacuation for other allies.
 *
 * VERSION 0.9.9.62 - SHARED SAREN MANUAL / AUTO PURSUIT ORDER
 * - Let Auto Battle choose Saren's enemy, then use the same canonical
 *   front-side pursuit order, movement, waypoint, collision and attack lock
 *   as manual focus targeting.
 * - Keep an active normal-enemy pursuit target locked across Auto replans.
 * - Match manual movement speed for normal-enemy Auto pursuit; keep the
 *   existing Auto speed for bosses and leave boss spacing assignment intact.
 * - Leave non-Warrior planner behavior unchanged.
 *
 * VERSION 0.9.9.61 - STABLE ANIMATED GROUND PIVOT
 * - Calculate Saren's tactical ground offset from the authored profile pivot
 *   and intentional per-state frame offsets only.
 * - Do not feed trimmed-atlas crop-bottom compensation back into battlefield
 *   movement: CC_ActorAnimation already applies that compensation when it
 *   positions the visible artwork around the fixed pivot.
 * - Prevent animation-frame crop changes from nudging Saren's logical root
 *   and repeatedly blocking her stationary-only basic-attack check.
 *
 * VERSION 0.9.9.60 - DATABASE BATTLER GROUND ALIGNMENT
 * - Align Saren's pursuit and enemy approach Y coordinates to the actual
 *   rendered bottom of DatabaseBridge's separate RPG Maker battler sprite.
 * - Account for the visible sprite's Y position, bitmap height, scale and
 *   anchor instead of measuring the transparent enemy hit-anchor.
 * - Preserve the previous enemy.sprite-based calculation as a fallback.
 *
 * VERSION 0.9.9.59 - SHARED WARRIOR PURSUIT + ENEMY COLLISION STABILITY
 * - Make Auto Battle WARRIOR pursuit use the same target-point, waypoint,
 *   movement-step and collision-guard helper as manual focus targeting.
 * - Remove Auto Battle's separate blocker-interception retargeting layer; the
 *   assigned target remains locked while the shared route bypasses obstacles.
 * - Keep collision separation active while enemies are in normal attack range,
 *   so two enemies cannot freeze in an overlapping attack position.
 *
 * VERSION 0.9.9.58 - RUNTIME PROFILE PIVOT + MOVEMENT STEP GUARD
 * - Read normalized CC_ActorAnimation profile fields: pivot.type,
 *   artBottomOffset and per-state frame art offsets.
 * - Add a final swept body collision check to every actual manual / auto
 *   Warrior movement step, so a waypoint cannot move Saren through an enemy.
 * - Allow an already-overlapping Saren to increase separation on the same
 *   side, but never cross horizontally through an enemy's centerline.
 * - Require full vertical clearance before beginning the horizontal bypass.
 *
 * VERSION 0.9.9.57 - PURSUIT BYPASS STATE INITIALIZATION FIX
 * - Treat an unset Saren bypass Y as unset (not numeric zero), ensuring
 *   obstacle detours choose a legal top / bottom clearance lane.
 *
 * VERSION 0.9.9.56 - SAREN SWEPT PURSUIT + GROUND-LINE ALIGNMENT
 * - Route Saren around enemy body rectangles with swept-path checks in both
 *   manual-focus and Auto Battle pursuit, instead of moving through them.
 * - Align her ground pivot with the rendered bottom of the enemy battler;
 *   enemy pursuit also targets the matching ground line when attacking her.
 * - Pause Saren's basic attack while she is physically moving; she attacks
 *   only after reaching a clear, stationary front-side position.
 * - Keep the v0.9.9.55 front-side and minimum-gap attack gate.
 *
 * VERSION 0.9.9.55 - SAREN FRONT-SIDE ATTACK GAP
 * - Keep Saren / WARRIOR on the enemy's base-facing side for normal enemies.
 * - Require a positive 18px minimum body-to-body gap before a Warrior can
 *   basic-attack a normal enemy; attack range remains the maximum reach.
 * - Preserve boss-side selection, non-Warrior melee, ranged attacks and the
 *   existing base-boundary hold when no safe front-side position fits.
 *
 * VERSION 0.9.9.54 - SAREN ANIMATION-AWARE FRONT CLEARANCE
 * - Derive Saren / WARRIOR's collision half-width from her active animation
 *   profile display width and horizontal art offset (172px / -20px = 106px).
 * - Match melee enemy movement barriers to the visible 0.44 / 0.40 body
 *   footprint used by body-gap range checks; ranged SCOUT movement stays as-is.
 *
 * VERSION 0.9.9.53 - MELEE ENEMY BODY CONTACT + SAREN SIDE HYSTERESIS
 * - Measure melee enemy acquisition, movement stopping and attack checks
 *   using enemy-to-ally body gaps for every melee enemy, not only assigned
 *   regular-enemy pursuit pairs. Ranged enemy range checks remain unchanged.
 * - Include the selected ally as a swept movement obstacle for melee enemies
 *   so an enemy cannot cross through the ally it is approaching.
 * - Keep Saren on her current approach side until the enemy has cleared both
 *   collision footprints; then allow the side to change without orbiting.
 * - Preserve the v0.9.9.52 source in project/backups.
 *
 * VERSION 0.9.9.52 - SAREN PURSUIT + COLLISION SOLVER CORRECTIONS
 * - Fix the candidate-separation variable used by the enemy collision solver.
 * - Use swept rectangle tests so enemies cannot step across a living ally.
 * - Re-evaluate Saren's side when a moving target changes sides, with a
 *   clearance band to prevent front/rear oscillation near contact.
 * - Never clamp a Warrior's rear approach point across the enemy footprint.
 *
 * VERSION 0.9.9.51 - SAREN PURSUIT CONTACT + ENEMY ALLY-COLLISION FIX
 * - Let Saren perform basic attacks while moving toward her locked target,
 *   but only after the normal target/range checks succeed.
 * - Choose the approach side Saren already occupies so her direct pursuit
 *   path does not cross through the assigned enemy's body.
 * - Enemy movement treats non-target allies as collision obstacles and
 *   searches its existing movement candidates for a clear passing path.
 *
 * - Regular melee pursuit follows the target enemy's actual continuous Y
 *   position instead of snapping to the nearest allied lane center.
 * - Commit Saren to the first enemy intercepting her direct approach until
 *   it is defeated; do not reselect moving blockers every frame.
 * - Keep a pursuing WARRIOR aligned with the assigned enemy; ally collision
 *   resolution moves the other ally instead of permanently displacing Saren.
 * - A pursuing WARRIOR attacks the same assigned enemy she is moving toward.
 * - Preserve the five-hit melee stun resistance cycle from v0.9.9.49.
 *
 * VERSION 0.9.9.50 - SAREN PURSUIT ALIGNMENT + ATTACK TARGET LOCK
 * - Keep a pursuing WARRIOR aligned with the assigned enemy; ally collision
 *   resolution moves the other ally instead of permanently displacing Saren.
 * - A pursuing WARRIOR attacks the same assigned enemy she is moving toward.
 *
 * VERSION 0.9.9.48 - WARRIOR DIRECT-PATH INTERCEPTION
 * - Remove moving-enemy bypass waypoints, which could make Saren orbit
 *   blockers that were themselves following her.
 * - After Auto Battle planning, test Saren's direct approach segment against
 *   every active enemy other than her assigned target.
 * - When an enemy blocks that segment, make the nearest blocker her next
 *   pursuit target and approach its base-facing/front edge.
 * - Keep the assigned target out of obstacle checks so Saren engages it
 *   directly instead of navigating around the enemy she is attacking.
 *
 * VERSION 0.9.9.47 - STABLE-SIDE AUTO BATTLE BYPASS
 * - Lock the selected above/below side for the active bypass blocker.
 * - Derive clearance Y from the moving enemy footprint instead of storing
 *   a stale absolute Y that invalidates on every enemy movement update.
 * - Cross only the nearest blocker edge, then inspect the remaining route
 *   so following enemies are handled one at a time.
 * - Hold on the saved side if a temporary obstruction blocks the waypoint.
 *
 * VERSION 0.9.9.46 - ALL-ENEMY AUTO BATTLE PATH CLEARANCE
 * - Check the complete Auto Battle movement segment against every active
 *   enemy's expanded visible-body rectangle, not only the assigned target.
 * - Detect crossings in either horizontal direction and route around the
 *   nearest blocking enemy using a vertical bypass followed by a horizontal
 *   crossing. Re-check the remaining segment for additional enemies.
 * - Hold if no collision-free bypass lane exists.
 * - Manual focus movement and non-Warrior roles retain their existing paths.
 *
 * VERSION 0.9.9.37 - RELIABLE ANIMATED ALLY SELECTION AND DRAG
 * - Resolve supported animated-ally artwork hits before enemy hit tests when
 *   no ally is already selected, so overlapping enemy hitboxes cannot steal
 *   a click intended to select the visible ally.
 * - Calculate drag preview and release cells from the moving battlefield root,
 *   not the pointer position. Grabbing high on a tall sprite no longer shifts
 *   the committed formation row toward the top.
 *
 * VERSION 0.9.9.36 - ANIMATED ALLY POINTER HITBOX AND DRAG ALIGNMENT
 * - Keep the original battlefield-root hit test, but also accept clicks inside
 *   the visible bounds of a supported animated ally's artwork. This keeps
 *   displaced / pivot-calibrated artwork selectable and draggable.
 * - Does not move the battler root or modify attack range / collision math.
 *
 * VERSION 0.9.9.35 - BOSS MELEE ANTI-BUMP PURSUIT SPACING
 * - Boss melee targets are checked continuously, not only when assigned.
 * - If base-side clamping squeezes two horizontal approach points together,
 *   melee allies receive vertically separated attack positions when the
 *   boss's actual melee vertical reach permits it.
 * - Allies move vertically first before closing a horizontally overlapping
 *   boss approach slot, preventing them from converging through one another.
 * - Collision-resolver sidesteps persist as pursuit offsets instead of being
 *   immediately cancelled by the next frame's pursuit movement.
 * - If no collision-free pair of attack positions exists, one ally holds its
 *   current position until a safe approach becomes available.
 * - The 0.9.9.34 side-aware approach ordering and 0.9.9.33 damage lock remain.
 *
 * VERSION 0.9.9.33 - FULL DAMAGE-REACTION MOVEMENT LOCK
 * - When CC_ActorAnimation plays a non-looping damage clip, the ally's
 *   battlefield position is locked until that clip finishes. The previous
 *   0.42-second timer alone ended before the full damage reaction did.
 * - Basic attacks also pause for the complete damage clip, not only the
 *   shorter fallback hit-stun timer.
 *
 * VERSION 0.9.9.32 - BOSS PURSUIT FALLBACK AND TEMPORARY ALLY HIT-STUN
 * - If every collision-free boss approach is occupied, the melee ally is no
 *   longer incorrectly marked as already assigned; the normal Auto Battle
 *   planner can choose a legal fallback destination instead.
 * - Every living ally receives a short 0.42-second hit-stun after taking damage.
 *   Auto/manual movement, collision correction, dragging, skills, and basic
 *   attacks respect the stun; the ally resumes its previous orders afterwards.
 *
 * VERSION 0.9.9.29 - BOSS MELEE COLLISION-AWARE PURSUIT
 * - Boss melee approach points are checked against the same animation-aware
 *   ally collision footprints used by the battlefield collision resolver.
 * - Ranged firing positions, fixed/manual allies, and other melee approach
 *   points are reserved before a boss pursuit position is selected.
 * - Multi-row bosses may be approached from any lane still inside the real
 *   melee vertical reach; blocked lanes are skipped rather than overlapped.
 * - If no safe approach is available, the ally keeps its legal formation
 *   cell instead of being pushed repeatedly into an occupied position.

 * VERSION 0.9.9.28 - ACTOR MOVEMENT / ACTION LOCK
 * - Animated actors hold their battlefield position while a basic attack or
 *   active-skill animation is playing. Auto movement, melee pursuit, and
 *   collision correction resume after the one-shot action completes.
 * - Basic attacks and active skills wait while an actor is physically moving.
 *   Attack timers pause during movement and resume without being reset.
 * - Manual dragging cannot reposition an actor during attack / skill playback.
 *
 * VERSION 0.9.9.26 - BASIC ATTACK PROJECTILE HOOK
 * - Basic attacks now pass through performPlayerBasicAttack(player, enemy, amount).
 *   Its default implementation remains immediate damage; add-ons may replace
 *   only a selected class's basic-attack resolution without changing targeting
 *   or attack cadence.
 * - The prototype embeds a native Spriteset_Battle instance, then removes only
 *   its default actor/enemy battler sprites; MZ owns the battleback load,
 *   update, automatic terrain selection, and positioning lifecycle.
 * - Tactical fills use a separate Sprite with actual Sprite.opacity, so the
 *   map battleback remains visible beneath the colored grid panels.
 * - Map Properties > Specify Battleback and the Change Battle Background
 *   event command remain the manual override paths.
 * - Options > Battle Grid toggles the visual battlefield panels, grid lines,
 *   cell markers and labels. The setting is saved in MZ ConfigManager.
 * - When Battle Grid is OFF, the allied 3x3 formation remains visible as
 *   cell borderlines only; its fill, markers, enemy-field grid and labels hide.
 * - The short black ground line beneath allies is removed; gold selection
 *   marks remain when an ally is selected.
 * - The translucent attack / threat range preview uses stronger contrast so
 *   it remains readable over native battlebacks when the grid is OFF.
 * - Turning the visual grid OFF does not change logical cells, movement,
 *   targeting, collision, enemy AI, AoE resolution, or combat behavior.
 * - Manual placement cannot take a pending cell held by a locked/manual ally.
 * - The final Auto Battle guard repairs duplicate locked destinations instead
 *   of silently allowing two allies to claim the same formation cell.
 * - The guard also preserves cells held by an animated ally during its death
 *   sequence, including when another destination needs repair.
 * - Animated Archers reserve their current and pending formation cells during
 *   the death sequence; the cells are released as the fade-out begins.
 * - Auto Battle immediately replans when the death animation releases those cells.
 * - Manual placement may claim an unoccupied cell reserved only as another
 *   automated ally's pending Auto Battle destination; the displaced ally is replanned.
 * - Cells occupied or pending-reserved by a locked/manual ally remain blocked.
 * - The range / drag preview marks reassignable Auto Battle destinations amber.
 * - Auto Battle separates each ally's reserved formation cell from its
 *   temporary melee pursuit lane / position.
 * - Following an enemy's lane no longer overwrites the ally's grid reservation
 *   or assigns multiple allies to the same cell.
 * - Current cells and pending destinations stay reserved throughout movement;
 *   an old cell is freed only when the ally physically reaches its new cell.
 * - Ranged planner fallback chooses an unreserved cell instead of restoring
 *   a stale destination that may belong to another ally.
 * - Allied Archer / Mage range now stores base cells, equipment bonus cells,
 *   and an effective range used by attack checks, previews, and Auto Battle.
 * - setPlayerRangeBonusCells(unit, bonusCells) updates the shared effective
 *   range and refreshes affected range/profile UI only when equipment changes.
 * - The profile can show the base / gear / effective range breakdown without
 *   changing the existing rounded ranged-area geometry.
 * - Ranged attacks use rounded-corner rectangles: horizontal reach tapers
 *   smoothly near the top / bottom of the vertical band. Preview and hit checks
 *   share the same corner geometry.
 * - Ranged allies hold their attack timer while moving to an AI-assigned free
 *   firing cell; they begin attacking only after arriving at that position.
 * - Manual focus orders no longer shorten the basic-attack timer; normal
 *   attack intervals are identical to Auto Battle.
 * - Every regular enemy, including SCOUT, enters from fully outside the left grid edge.
 * - Enemies cannot attack, advance, or breach while entering; queued enemies wait
 *   behind earlier enemies and continue entering as space opens.
 * Target engine: RPG Maker MZ 1.8.0 ONLY.
 *
 * This is a standalone battle scene. It does not replace the normal MZ battle
 * scene and does not require a third-party plugin or external JavaScript lib.
 *
 * INSTALL / UPDATE
 * 1. Back up your existing CC_Prototype.js.
 * 2. Replace it in your project's js/plugins/ folder with this file.
 * 3. Keep the plugin enabled in Plugin Manager.
 * 4. Start it with the existing event command:
 *      Plugin Command > CC_Prototype > Start Prototype Battle
 *
 * BATTLEFIELD
 * - The LEFT side is one continuous open 2D enemy field with no internal
 *   enemy cells or fixed rows. Enemies can move to any valid vertical position.
 * - The RIGHT side remains the same fixed 3x3 allied formation in every arena.
 *   Manual ally placement, reserved cells, and ally row / column boundaries do
 *   not change.
 * - Melee allies assigned to one enemy use separated front/rear approach points
 *   so multiple attackers do not collapse onto the same battlefield position.
 * - Normal, Wide, and Extra Wide settings change the enemy field's width, not
 *   its internal cell layout. The ally field always remains three columns.
 * - Encounter type is independent of arena width: each size supports regular
 *   waves or a boss encounter.
 * - Enemies enter from fully outside the LEFT edge after a visible warning.
 *   Initial group patterns and randomized spawn offsets provide a varied
 *   starting spread; enemies then steer continuously in X and Y.
 * - Enemies choose a nearby living ally, move forward while closing distance,
 *   and align vertically before attacking. Bosses can prioritize allies who
 *   have advanced into enemy territory.
 * - Enemy spacing uses continuous world-space collision checks. Enemies can
 *   pass one another at different heights but cannot occupy the same physical
 *   space or pile into one another.
 * - Allied ranged attacks and ranged SCOUT attacks keep their full horizontal
 *   reach but are limited to a narrow vertical band: 0.8 allied lane heights
 *   beyond the target's visible body edge. Melee alignment and boss attack
 *   patterns remain unchanged.
 * - Ally names, HP, status and skill controls live in a six-slot bottom panel;
 *   battlefield ally anchors contain no name/HP information.
 * - Each skill button uses its own slot cooldown for its dimmed / ready state.
 * - Archer has three independent active skills with separate cooldowns; other
 *   classes retain their existing slot-1 skill until additional abilities are designed.
 * - A compact top HUD shows base HP, wave, remaining enemies and mana. Boss HP
 *   is displayed in a dedicated top-center bar.
 * - Boss footprints remain larger physical rectangles with one HP pool and
 *   one mana drop. They can move vertically within the open enemy field while
 *   respecting the battlefield's top and bottom boundaries.
 * - Four allied units always begin in distinct cells in the fixed 3x3 field.
 * - Enemy wave capacity still follows the selected arena width; the enemy
 *   field itself is no longer divided into deployment cells.
 *
 * CONTROLS
 * - Mouse / touch: drag an allied unit into an EMPTY cell of the fixed 3x3 ally
 *   formation. Expanding the enemy deployment never creates extra ally cells.
 * - Tap/click an active enemy to inspect its red attack-threat range; tap
 *   empty field to close the inspection.
 * - Dropping outside the formation or onto an occupied cell returns the unit
 *   to its previous cell.
 * - Tap AUTO MODE to cycle BALANCED / AGGRESSIVE strategy independently.
 * - Tap AUTO BATTLE to toggle AI formation movement and melee combat pursuit (default OFF).
 * - Tap AUTO SKILL to toggle automatic skill activation independently
 *   (default OFF). Both toggles work on PC mouse and Android touch.
 * - AUTO MODE cycles between BALANCED and AGGRESSIVE strategies. It is a
 *   separate setting and does not turn Auto Battle or Auto Skill on/off.
 * - BALANCED favors role discipline, stable firing positions, measured pursuit,
 *   and conservative offensive Auto Skill use. AGGRESSIVE favors forward
 *   firing positions, focus-fire, high-value/low-HP targets, and earlier
 *   offensive Auto Skill use. Emergency telegraph evasion always overrides
 *   both strategies.
 * - Auto Skill remains independently toggleable. The chosen strategy also
 *   influences Auto Skill decisions when Auto Skill is ON, even if Auto Battle
 *   itself is OFF.
 * - When Auto Battle is ON, a manually dragged ally is left alone for 3 seconds,
 *   then Auto Battle immediately resumes control of that ally.
 * - To assign a melee focus target: tap a Warrior or Knight, release, then tap
 *   an active enemy. The melee ally pursues that specific enemy across rows.
 * - Manual focus orders work with Auto Battle ON or OFF and override normal
 *   Auto Battle target choice for that ally only. Other allies remain automated.
 * - A focus order ends when its target dies / breaches, when the player taps the
 *   same target again, or when the ally is manually repositioned.
 * - Focus target has a gold TARGET marker. To inspect enemy threat range instead,
 *   deselect the ally (tap it again or tap empty field), then tap the enemy.
 * - To move an ally rather than select it, drag more than 10 screen pixels.
 * - Esc / right-click: exit the prototype.
 * - After victory / defeat: click, tap, or press OK to return to the map.
 *
 * COMBAT
 * - Allied units attack enemies in reach from their fixed allied-grid positions.
 *   Enemy targets can occupy any continuous Y position in the open field.
 * - Warriors and knights retain short melee attack ranges; Archers and Mages
 *   retain longer ranged attacks.
 * - While dragging an ally, its attack-range preview follows the candidate
 *   destination cell. The allied grid remains 3x3 and unchanged.
 * - Enemies move toward nearby living allies in two dimensions. Ranged SCOUT
 *   attacks use a capped vertical band while retaining full horizontal range;
 *   other regular enemies and bosses keep their existing 2D attack geometry.
 * - Tap/click an active enemy to inspect its threat range. Enemy single-target
 *   attacks use 2D distance; telegraphed AoE patterns still mark exact allied
 *   grid cells so the player can move out before impact.
 * - An enemy that reaches the defense line damages the base.
 * - Enemies can use single-target attacks or telegraphed AoE patterns:
 *   LANE (one full ally row), SWEEP (two adjacent rows), and BURST
 *   (a 3x3 area around the marked target cell). Brutes use LANE AoE.
 * - Large / Giant bosses default to a cycle of LANE, SWEEP, and BURST;
 *   the plugin command can select a fixed boss pattern instead.
 * - When AUTO BATTLE is ON, melee allies can leave the player formation area
 *   and pursue a chosen enemy while keeping their legal 3x3 deployment
 *   reservation. Manual placement remains limited to the allied grid.
 * - Ranged allies remain within the allied formation. Their target planning
 *   evaluates each allied row against enemies' actual vertical positions;
 *   firing-position movement locks and normal attack cadence remain active.
 * - When a boss enters, Auto Battle assigns Archer and Mage to distinct firing
 *   cells based on the boss's actual position and available range.
 * - AUTO BATTLE attempts to evacuate allies from marked AoE cells while
 *   preserving safe attack positions where possible. Manual movement override
 *   remains respected.
 *
 * MANA AND SKILLS (0.3.1)
 * - One UNIVERSAL mana pool is shared by all four characters.
 * - Defeating any enemy grants +1 universal mana, up to a maximum of 8.
 * - Every skill costs 1 universal mana; skills retain individual cooldowns.
 * - Activate skills by tapping/clicking their bottom-screen buttons or by
 *   pressing keyboard keys 1-4 (top number row) in player order.
 * - A button shows whether it is ready, needs mana, is cooling down, or has no
 *   enemy in range.
 *
 * AUTO CONTROLS (0.4.0)
 * - AUTO BATTLE and AUTO SKILL are two independent on-screen touch controls.
 * - AUTO BATTLE is OFF by default. When ON, AI assigns legal cells in the fixed
 *   3x3 player formation. Melee allies may then leave that area temporarily to
 *   pursue any enemy in the open field; ranged allies remain in their firing formation.
 *   This works regardless of whether enemy deployment is 3x3, 4x3, or 5x3.
 * - AUTO SKILL is OFF by default. When ON, the AI activates useful skills
 *   automatically using the same universal mana and skill cooldowns.
 * - AUTO SKILL can be ON while AUTO BATTLE is OFF, and vice versa.
 * - Manual dragging while AUTO BATTLE is ON gives that ally a 3-second
 *   movement override. If it is not moved again, Auto Battle resumes control
 *   and replans its position immediately when the timer expires.
 * - Ranged units prefer a useful backline cell while a target is in range;
 *   when a target is too far away, they move toward the front-most legal cell
 *   to close the distance without entering enemy deployment.
 * - Auto skills refresh Concentration when its paired buffs expire and use
 *   Arrow Rain for multi-enemy opportunities; Power Slash targets weak or
 *   base-threatening enemies.
 * - Skill chains are supplied by the optional CC_SkillChain.js extension
 *   (project milestone 0.5.0). Reserves, full database integration, and
 *   production art remain future work.
 *
 * INDIVIDUAL TARGETING AND COMBAT COMMANDS (0.4.9)
 * - Tap a melee ally (Warrior / Knight), release, then tap an active enemy to
 *   assign a manual focus target. The ally automatically pursues it even with
 *   Auto Battle OFF; Auto Battle does not override this ally's order.
 * - Melee pursuit can cross rows and the enemy deployment zone, but the ally's
 *   legal 3x3 deployment reservation remains unchanged. Manual placement still
 *   cannot enter enemy cells.
 * - When the target dies or breaches, the order clears. With Auto Battle ON the
 *   AI selects a new target; with Auto Battle OFF the ally returns home.
 * - Tap the assigned target again while its melee ally is selected to clear the
 *   order. A successful manual grid reposition also clears that ally's order.
 * - Gold TARGET markers show enemies with one or more assigned melee attackers.
 * - Archer / Mage cannot receive melee focus orders and retain range-based AI.
 * - Ranged-position planning evaluates every fixed allied 3x3 cell against all
 *   active enemies using 2D distance; the selected ally formation remains 3x3.
 * - Allied Archer basic attacks / VOLLEY use 4.5-cell horizontal reach, Mage
 *   uses 4 cells, and enemy SCOUT uses 5 cells. These ranged attacks may cross
 *   one adjacent lane but cannot hit targets several lanes away vertically.
 * - Regular enemies and bosses can acquire any living ally in the continuous
 *   field. Enemy movement gradually follows the chosen ally's actual Y position.
 * - Brute / boss AoE telegraphs still resolve against exact cells in the fixed
 *   allied 3x3 formation; the free enemy field does not change ally placement.
 * - Boss attacks cycle faster than regular enemies. The warning window remains
 *   readable, and boss AoE damage is scaled per target to balance the faster
 *   cadence. Boss single-target attacks also receive a telegraph.
 * - Incoming AoE evacuation takes priority over pursuit when Auto Battle is ON;
 *   the manual focus order resumes after the warning is cleared.
 *
 * SPAWN INDICATORS AND MELEE PURSUIT (0.4.8)
 * - The opening wave is announced for 1 second before spawning. Later waves
 *   and the delayed boss also show a gold right-pointing arrow and the full
 *   spawn footprint for 1 second.
 *
 * CONTINUOUS ENEMY FIELD (0.9.8.0)
 * - Regular enemies spawn at varied Y coordinates throughout the full enemy
 *   field, rather than in three lane-shaped spawn bands.
 * - Enemy movement and target acquisition are continuous in both X and Y.
 * - Standard enemies and bosses retain their existing 2D attack range. Ranged
 *   SCOUT attacks keep full horizontal range but are limited to a vertical band.
 * - Allied Archer / Mage attacks use the same horizontal-reach / vertical-band
 *   rule; melee allies keep their narrow vertical-alignment requirement.
 * - Collision avoidance retains physical footprint checks; large bosses still
 *   reserve their full rectangular footprint.
 * - Normal enemy sprites stay centered on their logical coordinates at their
 *   standard single-enemy scale. No shared-cell offsets or sprite shrinking.
 * - LINE, CLUSTER, V, STAGGERED, and ELITE formations remain available; groups
 *   use different lanes where possible and queue same-lane members safely.
 *
 * 0.9.6.1 / 0.9.6.2 PRESERVED FIXES
 * - In boss encounters, every eligible melee ally receives a direct pursuit
 *   assignment to an active boss even when Archer and Mage reserve the boss's
 *   only firing row. Melee attackers use distinct pixel-spaced approach points.
 * - Full-size normal enemy battler artwork and standard-size HP/name plates are
 *   preserved through DatabaseBridge v0.8.8.
 * - No plugin order change; CC_DatabaseBridge remains in its existing slot.
 *
 * DYNAMIC ENEMY FORMATIONS (0.9.6)
 * - Entrance groups receive one of five formation patterns: LINE, CLUSTER, V,
 *   STAGGERED, or ELITE GUARD. Formation lane choices are coordinated per group.
 * - Group members keep their formation metadata and entrance timing, while
 *   their actual vertical spawn coordinates are randomized across the field.
 * - STAGGERED groups release members with short 0.22-second per-member offsets.
 * - ELITE GUARD groups designate a Brute-style frontline guard with support
 *   members in surrounding lanes; normal enemy stat rules remain unchanged.
 * - Formation metadata is stored on each enemy for future battle UI / AI work.
 * - Existing wave locks, boss phase, single-enemy cell occupancy, entrance
 *   queues, targeting, status effects, and damage popup behavior are kept.
 *
 * DYNAMIC GROUP WAVES (0.9.4)
 * - Each deployment-capacity wave is split into randomized groups of 2-4
 *   regular enemies (a final singleton is allowed only when encounter size
 *   leaves exactly one enemy in the final wave).
 * - Members of a group share a spawn timestamp and begin their entrance in
 *   the same update. Same-lane members still use the existing safe entrance
 *   queue, so simultaneous release never means sprite overlap.
 * - Later waves remain locked until every enemy in the current wave has been
 *   spawned and defeated / breached. The next wave then receives a transition
 *   pause and its own one-second incoming warning.
 * - The existing delayed boss phase remains separate and starts only after all
 *   regular waves have been cleared.
 * - With AUTO BATTLE ON, Warriors and Knights pursue selected enemies in the
 *   continuous field and stop just beyond the enemy's front edge.
 * - This is combat-only movement. Manual dragging remains restricted to the
 *   allied 3x3 grid; dropping on the enemy side is still rejected. The last
 *   legal ally cell remains reserved while its melee unit is pursuing.
 * - Ranged allies do not enter the enemy deployment zone; they maintain their
 *   backline and range-aware firing positions.
 * - Turning AUTO BATTLE OFF or manually placing a melee ally returns it to a
 *   legal allied grid cell. AoE evacuation also cancels pursuit until safe.
 *
 * AUTO BATTLE RETURN-TO-FORMATION (0.4.13)
 * - Turning AUTO BATTLE OFF no longer teleports allies to their legal grid
 *   cells. Allies that were pursuing enemies or moving between cells walk
 *   back to their last committed allied formation cell at normal movement
 *   speed. Their legal row/column reservation remains unchanged.
 * - Manual focus orders remain active when Auto Battle is turned OFF; those
 *   allies continue pursuing the enemy explicitly selected by the player.
 * - AoE evacuation is cancelled on toggle-off and the ally returns along a
 *   smooth path. Invalid/manual drop recovery still snaps back intentionally.
 *
 * RANGED AUTO-POSITIONING (0.4.14)
 * - Archer and Mage now use one stable firing-position planner during both
 *   regular waves and boss encounters. Previously the special stable planner
 *   only ran when a boss was present, while regular waves used the noisier
 *   row-pressure scorer; randomized spawn lanes could make Archer switch rows
 *   or drift between front/back cells.
 * - A ranged ally keeps its current assigned cell while at least one living
 *   target is attackable from that cell. It only changes position when its
 *   current cell has no valid target, is reserved/blocked, or becomes invalid.
 * - When repositioning is necessary, the planner prefers the smallest lane
 *   change, a unique allied cell, and a valid in-range firing position. If no
 *   cell is yet in range, it advances to the nearest useful forward cell rather
 *   than repeatedly oscillating between standoff columns.
 * - Archer prefers a slightly longer standoff distance than Mage; Mage may
 *   hold a more forward position for area-skill opportunities. Both retain
 *   their current lane whenever it can attack the selected enemy set.
 * - The ranged planner respects manual drag overrides, manual target orders,
 *   and active AoE evacuation. It never moves ranged allies into enemy territory.
 *
 * OPEN-FIELD TARGETING (0.9.7.0) / FULLY FREE MOVEMENT (0.9.8.0)
 * - All regular enemies spawn at varied vertical positions and can steer to any
 *   valid Y coordinate in the continuous field.
 * - Enemies choose any living ally using 2D distance, then pursue that ally's
 *   actual position. No regular enemy is restricted to an ally row.
 * - Enemy attack checks and threat previews use matching geometry: SCOUTs have
 *   limited vertical reach, while other enemies and bosses retain 2D range.
 * - Allied ranged attacks, previews, and firing-cell planning share the same
 *   horizontal-reach / vertical-band rule. Melee alignment remains unchanged.
 * - Boss footprints, boss target priority, and allied-grid AoE telegraphs remain.
 * - Selecting a unit or enemy shows its current attack / threat area preview.
 *
 * COMPATIBILITY
 * - Explicit target: RPG Maker MZ 1.8.0.
 * - Uses standard MZ APIs: PluginManager.registerCommand, Scene_Base,
 *   SceneManager, Sprite, Bitmap, Input, and TouchInput.
 * - No dependency on 1.8.1-only features, third-party libraries, or newer MZ
 *   APIs is intended. Actual project playtesting remains the final check.
 *
 * ENEMY FOOTPRINTS (0.4.2)
 * - Standard enemies: 1 column x 1 row.
 * - Large boss: 2 columns x 1 row (default in any Boss Encounter).
 * - Giant boss: 3 columns x 2 rows (selectable in the plugin command; fits 4x3).
 * - Boss HP is increased in this release: Large 360 HP, Giant 600 HP.
 * - The boss is held until all regular enemies have been defeated or breached,
 *   so its large footprint never spawns on top of a surviving regular enemy.
 * - Distances are measured from the boss's nearest/front edge, not its center.
 * - Enemy inspection range is measured using the same combat geometry as
 *   enemy attacks, so the red preview matches actual threat range.
 * - AOE attacks resolve against each enemy object once, regardless of how many
 *   cells its footprint covers.
 *
 * @command StartPrototypeBattle
 * @text Start Prototype Battle
 * @desc Opens the Chain Chronicle-inspired tactical formation prototype.
 *
 * @arg enemyCount
 * @text Enemy Count
 * @type number
 * @min 3
 * @max 18
 * @default 9
 * @desc Number of enemies in this test encounter (3 to 18).
 *
 * @arg baseHp
 * @text Base HP
 * @type number
 * @min 20
 * @max 500
 * @default 100
 * @desc How much damage the defense line can withstand.
 *
 * @arg battlefieldSize
 * @text Battlefield Size
 * @type select
 * @option Normal (3-column enemy field; 3x3 ally grid)
 * @value normal
 * @option Wide (4-column enemy field; 3x3 ally grid)
 * @value wide
 * @option Extra Wide (5-column enemy field; 3x3 ally grid)
 * @value boss
 * @default normal
 * @desc Select the continuous enemy-field width. The allied formation always remains 3x3.
 *
 * @arg encounterType
 * @text Encounter Type
 * @type select
 * @option Standard Wave (no boss)
 * @value normal
 * @option Boss Encounter
 * @value boss
 * @default normal
 * @desc Select whether this encounter ends with a boss. Works with all enemy-field widths.
 *
 * @arg bossFootprint
 * @text Boss Footprint
 * @type select
 * @option Large (2x1 cells)
 * @value 2x1
 * @option Heavy (2x2 cells)
 * @value 2x2
 * @option Tall (2x3 cells)
 * @value 2x3
 * @option Giant (3x2 cells)
 * @value 3x2
 * @option Raid Boss (3x3 cells)
 * @value 3x3
 * @default 2x1
 * @desc Select boss footprint. All profiles fit 3x3, 4x3, and 5x3 enemy arenas.
 *
 * @arg bossAttackPattern
 * @text Boss Attack Pattern
 * @type select
 * @option Cycle (Lane / Sweep / Burst)
 * @value cycle
 * @option Lane AoE
 * @value lane
 * @option Two-row Sweep
 * @value sweep
 * @option 3x3 Burst
 * @value burst
 * @default cycle
 * @desc Select the boss's telegraphed AoE pattern. Cycle is recommended.
 */

(() => {
    "use strict";

    const PLUGIN_NAME = "CC_Prototype";
    const rawParams = PluginManager.parameters(PLUGIN_NAME) || {};
    const parsedVictoryDelay = Number(rawParams.VictoryResultDelay);
    const VICTORY_RESULT_DELAY = rawParams.VictoryResultDelay == null || rawParams.VictoryResultDelay === ""
        ? 1.2
        : (Number.isFinite(parsedVictoryDelay) ? Math.max(0, Math.min(5, parsedVictoryDelay)) : 1.2);
    const DEFAULT_ENEMY_COUNT = 9;
    const DEFAULT_BASE_HP = 100;
    const PLAYER_ROWS = 3;
    const PLAYER_COLS = 3;
    const ALLY_CARD_COUNT = 5;
    const ENEMY_ROWS = 3;
    const NORMAL_ENEMY_COLS = 3;
    const WIDE_ENEMY_COLS = 4;
    const BOSS_ENEMY_COLS = 5;
    const ENEMY_WAVE_BREAK = 1.2;
    const ENEMY_SPAWN_WARNING_DURATION = 1.0;
    const BOSS_ENTRY_SPEED_MIN = 175;
    const BOSS_ENTRY_SPEED_MAX = 210;
    const PLAYER_HIT_STUN_DURATION = 0.42;
    const MAX_ENEMY_CONTROL_DURATION = 5.0;

    function normalizeEnemyControlEffects(effects) {
        const source = effects && typeof effects === "object" ? effects : {};
        const normalizeDuration = (value, enabled) => {
            const duration = Number(value);
            if (Number.isFinite(duration) && duration > 0) {
                return Math.min(MAX_ENEMY_CONTROL_DURATION, duration);
            }
            return enabled === true ? PLAYER_HIT_STUN_DURATION : 0;
        };
        return {
            stunDuration: normalizeDuration(source.stunDuration, source.stun),
            staggerDuration: normalizeDuration(source.staggerDuration, source.stagger)
        };
    }

    const BATTLE_GRID_SYMBOL = "ccBattleGrid";
    const DEFAULT_BATTLE_GRID_VISIBLE = true;
    const BATTLE_FPS_SYMBOL = "ccBattleFps";
    const DEFAULT_BATTLE_FPS_VISIBLE = false;

    function isBattleGridVisible() {
        return typeof ConfigManager === "undefined"
            ? DEFAULT_BATTLE_GRID_VISIBLE
            : ConfigManager[BATTLE_GRID_SYMBOL] !== false;
    }

    function isBattleFpsVisible() {
        return typeof ConfigManager === "undefined"
            ? DEFAULT_BATTLE_FPS_VISIBLE
            : ConfigManager[BATTLE_FPS_SYMBOL] === true;
    }

    // Persist the visual grid preference using RPG Maker MZ's normal config.
    if (typeof ConfigManager !== "undefined") {
        let storedBattleGridVisible = DEFAULT_BATTLE_GRID_VISIBLE;
        let storedBattleFpsVisible = DEFAULT_BATTLE_FPS_VISIBLE;
        Object.defineProperty(ConfigManager, BATTLE_GRID_SYMBOL, {
            configurable: true,
            enumerable: true,
            get() {
                return storedBattleGridVisible;
            },
            set(value) {
                storedBattleGridVisible = value !== false;
            }
        });
        Object.defineProperty(ConfigManager, BATTLE_FPS_SYMBOL, {
            configurable: true,
            enumerable: true,
            get() {
                return storedBattleFpsVisible;
            },
            set(value) {
                storedBattleFpsVisible = value === true;
            }
        });

        const originalMakeConfigData = ConfigManager.makeData;
        if (typeof originalMakeConfigData === "function") {
            ConfigManager.makeData = function() {
                const config = originalMakeConfigData.apply(this, arguments);
                config[BATTLE_GRID_SYMBOL] = this[BATTLE_GRID_SYMBOL];
                config[BATTLE_FPS_SYMBOL] = this[BATTLE_FPS_SYMBOL];
                return config;
            };
        }

        const originalApplyConfigData = ConfigManager.applyData;
        if (typeof originalApplyConfigData === "function") {
            ConfigManager.applyData = function(config) {
                const result = originalApplyConfigData.apply(this, arguments);
                this[BATTLE_GRID_SYMBOL] = config && config[BATTLE_GRID_SYMBOL] != null
                    ? config[BATTLE_GRID_SYMBOL] : DEFAULT_BATTLE_GRID_VISIBLE;
                this[BATTLE_FPS_SYMBOL] = config && config[BATTLE_FPS_SYMBOL] != null
                    ? config[BATTLE_FPS_SYMBOL] : DEFAULT_BATTLE_FPS_VISIBLE;
                return result;
            };
        }
    }

    // Register normal ON/OFF selectors in MZ Options. These core options are
    // independent of the optional CC_ActorAnimation add-on.
    if (typeof Window_Options !== "undefined" && Window_Options.prototype) {
        const optionsProto = Window_Options.prototype;
        const originalAddGeneralOptions = optionsProto.addGeneralOptions;
        if (typeof originalAddGeneralOptions === "function") {
            optionsProto.addGeneralOptions = function() {
                originalAddGeneralOptions.apply(this, arguments);
                this.addCommand("Battle Grid", BATTLE_GRID_SYMBOL);
                this.addCommand("Show FPS", BATTLE_FPS_SYMBOL);
            };
        }

        const originalStatusText = optionsProto.statusText;
        if (typeof originalStatusText === "function") {
            optionsProto.statusText = function(index) {
                const symbol = this.commandSymbol(index);
                if (symbol === BATTLE_GRID_SYMBOL) {
                    return isBattleGridVisible() ? "ON" : "OFF";
                }
                if (symbol === BATTLE_FPS_SYMBOL) {
                    return isBattleFpsVisible() ? "ON" : "OFF";
                }
                return originalStatusText.apply(this, arguments);
            };
        }

        const originalProcessOk = optionsProto.processOk;
        if (typeof originalProcessOk === "function") {
            optionsProto.processOk = function() {
                const symbol = this.commandSymbol(this.index());
                if (symbol === BATTLE_GRID_SYMBOL) {
                    this.changeValue(BATTLE_GRID_SYMBOL, !isBattleGridVisible());
                    return;
                }
                if (symbol === BATTLE_FPS_SYMBOL) {
                    this.changeValue(BATTLE_FPS_SYMBOL, !isBattleFpsVisible());
                    return;
                }
                return originalProcessOk.apply(this, arguments);
            };
        }

        const originalCursorRight = optionsProto.cursorRight;
        if (typeof originalCursorRight === "function") {
            optionsProto.cursorRight = function(wrap) {
                const symbol = this.commandSymbol(this.index());
                if (symbol === BATTLE_GRID_SYMBOL) {
                    this.changeValue(BATTLE_GRID_SYMBOL, true);
                    return;
                }
                if (symbol === BATTLE_FPS_SYMBOL) {
                    this.changeValue(BATTLE_FPS_SYMBOL, true);
                    return;
                }
                return originalCursorRight.apply(this, arguments);
            };
        }

        const originalCursorLeft = optionsProto.cursorLeft;
        if (typeof originalCursorLeft === "function") {
            optionsProto.cursorLeft = function(wrap) {
                const symbol = this.commandSymbol(this.index());
                if (symbol === BATTLE_GRID_SYMBOL) {
                    this.changeValue(BATTLE_GRID_SYMBOL, false);
                    return;
                }
                if (symbol === BATTLE_FPS_SYMBOL) {
                    this.changeValue(BATTLE_FPS_SYMBOL, false);
                    return;
                }
                return originalCursorLeft.apply(this, arguments);
            };
        }
    }

    // Boss profiles are data-driven: the Plugin Command selects a profile key,
    // while all footprint-aware engine systems consume the same dimensions.
    // HP is intentionally nonlinear so a 3x3 raid boss feels like a major fight.
    const BOSS_FOOTPRINT_PROFILES = Object.freeze({
        // attackInterval + attackWindup is below the fastest regular enemy's
        // 1.08s interval. Larger bosses cycle slightly faster. AoE damage is
        // scaled per target at impact so multi-cell attacks remain challenging
        // without deleting the entire party in a single warning cycle.
        "2x1": Object.freeze({ key: "2x1", cols: 2, rows: 1, name: "COLOSSUS", hp: 360, damage: 18, aoeDamageRate: 0.62, speed: 24, attackRange: 125, attackInterval: 0.33, attackWindup: 0.65, spawnRow: 1 }),
        "2x2": Object.freeze({ key: "2x2", cols: 2, rows: 2, name: "BEHEMOTH", hp: 520, damage: 20, aoeDamageRate: 0.60, speed: 21, attackRange: 132, attackInterval: 0.31, attackWindup: 0.64, spawnRow: 0 }),
        "2x3": Object.freeze({ key: "2x3", cols: 2, rows: 3, name: "WYRM", hp: 700, damage: 21, aoeDamageRate: 0.57, speed: 18, attackRange: 140, attackInterval: 0.29, attackWindup: 0.63, spawnRow: 0 }),
        "3x2": Object.freeze({ key: "3x2", cols: 3, rows: 2, name: "TITAN", hp: 720, damage: 22, aoeDamageRate: 0.55, speed: 18, attackRange: 142, attackInterval: 0.28, attackWindup: 0.62, spawnRow: 0 }),
        "3x3": Object.freeze({ key: "3x3", cols: 3, rows: 3, name: "RAID BOSS", hp: 1050, damage: 24, aoeDamageRate: 0.50, speed: 14, attackRange: 150, attackInterval: 0.26, attackWindup: 0.60, spawnRow: 0 })
    });

    // Resolve the active RPG Maker battle party against the Database Bridge's
    // stable Actor-ID mapping. Returning null means the optional bridge / MZ
    // party API is unavailable, so the original prototype roster is retained.
    function currentConfiguredBattlePartyActorIds() {
        const bridge = window.CC_DatabaseBridge;
        const party = window.$gameParty;
        if (!bridge || bridge.enabled === false || !bridge.actorIds ||
            !party || typeof party.battleMembers !== "function") {
            return null;
        }

        let members;
        try {
            members = party.battleMembers();
        } catch (error) {
            console.warn("[CC_Prototype] Could not read RPG Maker battle party; using the legacy prototype roster.", error);
            return null;
        }
        if (!Array.isArray(members)) return null;

        const actorIds = new Set();
        for (const actor of members) {
            if (!actor) continue;
            const rawId = typeof actor.actorId === "function"
                ? actor.actorId() : actor._actorId;
            const actorId = Number(rawId);
            if (Number.isSafeInteger(actorId) && actorId > 0) {
                actorIds.add(actorId);
            }
        }
        return actorIds;
    }

    function hasConfiguredBattlePartyActor(partyActorIds) {
        if (!(partyActorIds instanceof Set)) return true;
        const bridge = window.CC_DatabaseBridge;
        const configuredIds = bridge && bridge.actorIds
            ? Object.values(bridge.actorIds) : [];
        return configuredIds.some(value => {
            const actorId = Number(value);
            return Number.isSafeInteger(actorId) && actorId > 0 &&
                partyActorIds.has(actorId);
        });
    }

    PluginManager.registerCommand(PLUGIN_NAME, "StartPrototypeBattle", args => {
        const partyActorIds = currentConfiguredBattlePartyActorIds();
        if (!hasConfiguredBattlePartyActor(partyActorIds)) {
            const message = "Prototype Battle needs at least one configured Database Bridge Actor in the active MZ battle party.";
            console.warn("[CC_Prototype] " + message);
            if (window.$gameMessage && typeof window.$gameMessage.add === "function") {
                window.$gameMessage.add(message);
            }
            return;
        }
        const enemyCount = clampInt(args.enemyCount, 3, 18, DEFAULT_ENEMY_COUNT);
        const baseHp = clampInt(args.baseHp, 20, 500, DEFAULT_BASE_HP);
        const battlefieldSize = args.battlefieldSize === "boss" ? "boss" :
            (args.battlefieldSize === "wide" ? "wide" : "normal");
        // Arena width and encounter type are independent. Older event commands
        // created before Encounter Type existed omit that argument; preserve
        // their former Boss (5x3) behavior as a compatibility fallback.
        const encounterType = args.encounterType === "boss" ? "boss" :
            (args.encounterType === "normal" ? "normal" : (battlefieldSize === "boss" ? "boss" : "normal"));
        const validBossFootprints = ["2x1", "2x2", "2x3", "3x2", "3x3"];
        const bossFootprint = validBossFootprints.includes(args.bossFootprint)
            ? args.bossFootprint : "2x1";
        const validBossPatterns = ["cycle", "lane", "sweep", "burst"];
        const bossAttackPattern = validBossPatterns.includes(args.bossAttackPattern)
            ? args.bossAttackPattern : "cycle";
        $gameTemp._ccPrototypeSettings = { enemyCount, baseHp, battlefieldSize, encounterType, bossFootprint, bossAttackPattern };
        SceneManager.push(Scene_CCPrototype);
    });

    // Add non-conflicting top-row number shortcuts for the four skill buttons.
    // MZ Input reads keyMapper when keyboard events arrive, so this uses the
    // standard engine mapping rather than a custom browser event listener.
    const SKILL_INPUTS = ["ccSkill1", "ccSkill2", "ccSkill3", "ccSkill4"];
    if (typeof Input !== "undefined" && Input.keyMapper) {
        [49, 50, 51, 52].forEach((keyCode, index) => {
            if (!Input.keyMapper[keyCode]) Input.keyMapper[keyCode] = SKILL_INPUTS[index];
        });
    }

    // Universal skill-slot contract: slot 1 / 2 are Normal Skills; slot 3 is Ultimate.
    // Legacy keys remain save-compatible; Actor-owned definitions supply current
    // native names and effect rules.
    const ARCHER_SKILL_CONFIGS = Object.freeze([
        Object.freeze({
            name: "BREAK ARROW", cost: 1, cooldown: 10, color: "#397b9b",
            targetType: "singleEnemy", effect: "archerArrowStorm", damage: 46.4,
            description: "Inflicts Physical Damage to one enemy in front."
        }),
        Object.freeze({
            name: "CONCENTRATION", cost: 1, cooldown: 8, color: "#397b9b",
            targetType: "self", effect: "archerVolley", damage: 0,
            description: "Raises own Physical Attack and Physical Crit Rate."
        }),
        Object.freeze({
            name: "ARROW RAIN", cost: 2, cooldown: 14, color: "#397b9b",
            targetType: "multipleEnemies", effect: "archerPiercingShot", damage: 4.698,
            description: "Inflicts Physical Damage to all enemies in front range."
        })
    ]);

    function clampInt(value, min, max, fallback) {
        const number = Number(value);
        if (!Number.isFinite(number)) return fallback;
        return Math.max(min, Math.min(max, Math.floor(number)));
    }

    class Scene_CCPrototype extends Scene_Base {
        initialize() {
            super.initialize();
            this._settings = $gameTemp._ccPrototypeSettings || {
                enemyCount: DEFAULT_ENEMY_COUNT,
                baseHp: DEFAULT_BASE_HP,
                battlefieldSize: "normal",
                encounterType: "normal",
                bossFootprint: "2x1",
                bossAttackPattern: "cycle"
            };
            $gameTemp._ccPrototypeSettings = null;
            // The ally-side formation is fixed at 3x3. Only the enemy-side
            // deployment width changes between Normal, Wide, and Boss modes.
            this._playerCols = PLAYER_COLS;
            this._enemyCols = this._settings.battlefieldSize === "boss"
                ? BOSS_ENEMY_COLS
                : (this._settings.battlefieldSize === "wide" ? WIDE_ENEMY_COLS : NORMAL_ENEMY_COLS);
            this._enemyWaveSize = this._enemyCols * ENEMY_ROWS;
            this._players = [];
            this._enemies = [];
            this._spawnElapsed = 0;
            this._spawnedCount = 0;
            this._lastSpawnLane = null;
            this._currentWaveIndex = 0;
            this._waveTransitionTimer = 0;
            this._waveTransitionPending = false;
            this._spawnIndicatorSignature = "";
            this._bossSpawnScheduled = false;
            this._kills = 0;
            this._baseHp = this._settings.baseHp;
            this._baseBreaches = 0;
            this._selectedPlayer = null;
            this._selectedEnemy = null;
            this._pendingSkillUnit = null;
            this._pendingSkillSlot = 0;
            this._skillCommandQueue = [];
            this._skillCommandSequence = 0;
            this._skillQueueBitmap = null;
            this._skillQueueSprite = null;
            this._skillQueueSignature = "";
            this._ccProcessingSkillQueue = false;
            this._ccQueuedSkillTargetOverride = null;
            this._rangeDisplaySignature = "";
            this._dragStartCell = null;
            this._dragPreviewCell = null;
            this._dragOffsetX = 0;
            this._dragOffsetY = 0;
            this._pointerDownX = 0;
            this._pointerDownY = 0;
            this._isDraggingPlayer = false;
            this._dragThreshold = 10;
            this._manualPursuitSpeed = 260;
            this._result = null;
            this._resultSprite = null;
            this._pendingBattleResult = null;
            this._lastHudText = "";
            this._statusMessage = "";
            this._statusTimer = 0;
            this._manaMax = 8;
            this._mana = 0;
            this._skillButtons = [];
            this._skillUiSignature = "";
            this._autoBattle = false;
            this._autoSkill = false;
            // Strategy is a selectable preference, independent from both toggles.
            this._autoStrategy = "balanced";
            this._autoPlanTimer = 0;
            this._autoPlanForced = false;
            this._autoSkillTimer = 0;
            this._autoMoveSpeed = 260;
            this._autoOverrideDuration = 3;
            this._autoButtons = [];
            this._autoUiSignature = "";
            this._lastAutoDangerSignature = "";
            this._telegraphSignature = "";
            this._telegraphSequence = 0;
            this._ccFpsOverlaySprite = null;
            this._ccFpsOverlayBitmap = null;
            this._ccFpsOverlayLastText = "";
        }

        create() {
            super.create();
            this.createBackgroundLayer();
            this.createOccupiedCellLayer();
            this.createBattlefieldLayer();
            this.createRangeLayer();
            this.createTargetLayer();
            this.createTelegraphLayer();
            this.createSpawnIndicatorLayer();
            this.createLaneMoveLayer();
            this.createHud();
            this.createPlayers();
            this.refreshOccupiedCellHighlights();
            this.createEnemyQueue();
            this.createSkillButtons();
            this.createSkillQueueDisplay();
            this.refreshHud();
            this.refreshBossHud();
            this.refreshSkillButtons();
            this.refreshAutoButtons();
            this.createFpsOverlay();
        }

        update() {
            super.update();
            this.updateFpsOverlay();
            this.updateDeferredHealPopups();
            if (this._result) {
                this.clearSkillCommandQueue(false);
                this.updateResultInput();
                return;
            }
            if (this._pendingBattleResult) {
                // Freeze battle commands / combat while Scene children and damage
                // popup sprites continue updating during the victory presentation delay.
                const pending = this._pendingBattleResult;
                pending.remaining = Math.max(0, Number(pending.remaining) - (1 / 60));
                if (pending.remaining <= 0) {
                    this._pendingBattleResult = null;
                    this.showResult(pending.title, pending.message);
                }
                return;
            }

            this.updatePointerInput();
            if (this._result) return;
            // MZ's normal scene update is frame-based. Keep the prototype's
            // simulation step fixed and independent of non-public FPS fields.
            const dt = 1 / 60;
            if (this._statusTimer > 0) {
                this._statusTimer = Math.max(0, this._statusTimer - dt);
                if (this._statusTimer === 0) this._statusMessage = "";
            }
            this.updateBattleLogic(dt);
            this.refreshOccupiedCellHighlights();
            if (this._selectedEnemy && (!this._selectedEnemy.active || !this._selectedEnemy.alive)) {
                this._selectedEnemy = null;
                this._rangeDisplaySignature = "";
            }
            if (this._selectedEnemy) this.refreshRangeDisplay();
            this.refreshSkillQueueDisplay();
            this.updateSprites();
            this.refreshHud();
            this.refreshBossHud();
            this.refreshSkillButtons();
            this.checkBattleResult();
        }

        createFpsOverlay() {
            if (!isBattleFpsVisible() || this._ccFpsOverlaySprite) return;
            const width = 70;
            const height = 22;
            const bitmap = new Bitmap(width, height);
            const sprite = new Sprite(bitmap);
            sprite.x = Math.max(8, Graphics.width - width - 8);
            // The top HUD ends at 54px; this small badge uses the clear strip
            // immediately below it and stays to the right of the boss HUD.
            sprite.y = 58;
            sprite.opacity = 232;
            sprite._ccPrototypeFpsOverlay = true;
            this._ccFpsOverlayBitmap = bitmap;
            this._ccFpsOverlaySprite = sprite;
            this._ccFpsOverlayLastText = "";
            this.addChild(sprite);
            this.updateFpsOverlay(true);
        }

        updateFpsOverlay(force = false) {
            if (!isBattleFpsVisible()) {
                if (this._ccFpsOverlaySprite) this._ccFpsOverlaySprite.visible = false;
                return;
            }
            if (!this._ccFpsOverlaySprite) {
                this.createFpsOverlay();
                return;
            }

            const counter = typeof Graphics !== "undefined" ? Graphics._fpsCounter : null;
            const rawFps = counter ? Number(counter.fps) : NaN;
            const text = Number.isFinite(rawFps)
                ? "FPS " + Math.max(0, Math.round(rawFps))
                : "FPS --";
            const sprite = this._ccFpsOverlaySprite;
            sprite.visible = true;
            if (!force && text === this._ccFpsOverlayLastText) return;

            const bitmap = this._ccFpsOverlayBitmap;
            if (!bitmap) return;
            bitmap.clear();
            bitmap.fillRect(0, 0, 70, 22, "rgba(5, 13, 22, 0.88)");
            bitmap.fillRect(0, 0, 2, 22, "#65b7d4");
            bitmap.fillRect(2, 0, 68, 1, "#456477");
            bitmap.fontSize = 10;
            bitmap.textColor = "#e8f4fa";
            bitmap.outlineColor = "rgba(0, 0, 0, 0.9)";
            bitmap.outlineWidth = 2;
            bitmap.drawText(text, 3, 2, 64, 18, "center");
            this._ccFpsOverlayLastText = text;
        }

        createEngineBattlebackLayer() {
            if (typeof Spriteset_Battle === "undefined") {
                console.warn("[CC_Prototype] Native MZ Spriteset_Battle is unavailable.");
                return false;
            }
            // Instantiate the full native spriteset. MZ performs its normal
            // createLowerLayer(), Sprite_Battleback construction, image loading,
            // map/terrain selection, and battleback positioning/update lifecycle.
            const nativeSet = new Spriteset_Battle();
            if (!nativeSet || !nativeSet._battleField ||
                !nativeSet._back1Sprite || !nativeSet._back2Sprite) {
                console.warn("[CC_Prototype] Native battleback sprites were not created.");
                return false;
            }
            // Keep the native map background and two battleback layers only.
            // This custom battle engine renders its own actors and enemies.
            const keep = new Set([nativeSet._back1Sprite, nativeSet._back2Sprite]);
            const children = nativeSet._battleField.children
                ? nativeSet._battleField.children.slice() : [];
            for (const child of children) {
                if (!keep.has(child)) nativeSet._battleField.removeChild(child);
            }
            nativeSet._enemySprites = [];
            nativeSet._actorSprites = [];
            this._ccNativeBattlebackSet = nativeSet;
            this._ccNativeBattlebackSprites = [nativeSet._back1Sprite, nativeSet._back2Sprite];
            // Scene_Base updates child sprites normally, so the native spriteset
            // drives Spriteset_Battle.updateBattleback() automatically.
            this.addChild(nativeSet);
            return true;
        }



        createBackgroundLayer() {
            const width = Graphics.width;
            const height = Graphics.height;
            const hasNativeBattleback = this.createEngineBattlebackLayer();
            this._ccBattleGridVisible = isBattleGridVisible();
            const overlayBitmap = new Bitmap(width, height);
            const boardBitmap = new Bitmap(width, height);
            const allyGridBitmap = new Bitmap(width, height);
            const detailBitmap = new Bitmap(width, height);

            // Keep the HUD bands distinct from the center battlefield tint.
            // The board sprite receives a much lower opacity so native MZ
            // battlebacks remain prominent beneath the tactical layout.
            if (!hasNativeBattleback) {
                overlayBitmap.fillRect(0, 0, width, height, "#101a29");
            }
            overlayBitmap.fillRect(0, 0, width, 92, "#17283b");
            overlayBitmap.fillRect(0, height - 172, width, 172, "#111c2a");

            const boardTop = 118;
            const boardBottom = height - 180;
            const boardLeft = 48;
            const boardRight = width - 48;
            const boardWidth = boardRight - boardLeft;
            const boardHeight = boardBottom - boardTop;
            const totalCols = this._enemyCols + this._playerCols;
            const cellWidth = boardWidth / totalCols;
            const laneHeight = boardHeight / PLAYER_ROWS;
            const splitX = boardLeft + cellWidth * this._enemyCols;
            const laneYs = Array.from({ length: PLAYER_ROWS }, (_, row) =>
                boardTop + laneHeight * (row + 0.5)
            );
            const enemyGridXs = Array.from({ length: this._enemyCols }, (_, col) =>
                boardLeft + cellWidth * (col + 0.5)
            );
            const playerGridXs = Array.from({ length: this._playerCols }, (_, col) =>
                boardLeft + cellWidth * (this._enemyCols + col + 0.5)
            );

            boardBitmap.fillRect(boardLeft, boardTop, splitX - boardLeft, boardHeight, "#263744");
            boardBitmap.fillRect(splitX, boardTop, boardRight - splitX, boardHeight, "#1b303d");
            for (let row = 0; row < PLAYER_ROWS; row++) {
                const y = boardTop + row * laneHeight;
                boardBitmap.fillRect(splitX, y, boardRight - splitX, laneHeight,
                    row % 2 === 0 ? "#24404b" : "#203944");
            }

            // Keep only the allied 3x3 formation borders visible when the
            // Battle Grid option is OFF. These lines are drawn separately from
            // the general tactical details, tint panels and cell markers.
            allyGridBitmap.fillRect(splitX - 1, boardTop, 3, boardHeight, "#607887");
            for (let col = 1; col <= this._playerCols; col++) {
                const x = splitX + col * cellWidth;
                allyGridBitmap.fillRect(x, boardTop, 1, boardHeight, "#2d424e");
            }
            for (let row = 0; row <= PLAYER_ROWS; row++) {
                const y = boardTop + row * laneHeight;
                allyGridBitmap.fillRect(splitX, y, boardRight - splitX, 1, "#2d424e");
            }
            for (let row = 0; row < PLAYER_ROWS; row++) {
                for (let col = 0; col < this._playerCols; col++) {
                    detailBitmap.fillRect(playerGridXs[col] - 2, laneYs[row] - 2, 4, 4, "#395d6d");
                }
            }

            const defenseX = boardRight - 5;
            detailBitmap.fillRect(defenseX, boardTop, 4, boardHeight, "#e1b86b");
            detailBitmap.fontSize = 16;
            detailBitmap.textColor = "#e5b8b8";
            detailBitmap.drawText("OPEN ENEMY FIELD", boardLeft + 4, boardTop - 26,
                splitX - boardLeft - 8, 22, "center");
            detailBitmap.textColor = "#b8e3f0";
            detailBitmap.drawText(`PLAYER ${this._playerCols}x${PLAYER_ROWS} FORMATION`, splitX + 2,
                boardTop - 26, boardRight - splitX - 4, 22, "center");
            detailBitmap.textColor = "#f1d9a5";
            detailBitmap.drawText("BASE", defenseX - 54, boardTop - 26, 58, 22, "right");

            this._layout = {
                width, height, left: boardLeft, right: boardRight, top: boardTop, bottom: boardBottom,
                boardWidth, boardHeight, cellWidth, laneHeight, laneYs, enemyGridXs, playerGridXs,
                playerCols: this._playerCols, enemyCols: this._enemyCols, totalCols, splitX, baseX: defenseX
            };

            const overlaySprite = new Sprite(overlayBitmap);
            overlaySprite.opacity = hasNativeBattleback ? 122 : 255;
            this._ccBackgroundOverlaySprite = overlaySprite;
            this.addChild(overlaySprite);

            // A quarter-opacity tint keeps the battlefield readable without
            // hiding the actual map battleback art. On the fallback background
            // there is no image underneath, so retain the solid panel colors.
            const boardSprite = new Sprite(boardBitmap);
            boardSprite.opacity = hasNativeBattleback ? 64 : 255;
            boardSprite.visible = this._ccBattleGridVisible;
            this._ccBattlefieldTintSprite = boardSprite;
            this.addChild(boardSprite);

            const allyGridSprite = new Sprite(allyGridBitmap);
            allyGridSprite.visible = true;
            this._ccAllyGridBorderSprite = allyGridSprite;
            this.addChild(allyGridSprite);

            const detailSprite = new Sprite(detailBitmap);
            detailSprite.visible = this._ccBattleGridVisible;
            this._ccBattleGridDetailSprite = detailSprite;
            this.addChild(detailSprite);
        }

        createBattlefieldLayer() {
            const bitmap = new Bitmap(Graphics.width, Graphics.height);
            bitmap.fontSize = 12;
            bitmap.textColor = "#7894a4";
            bitmap.drawText("ENEMIES ADVANCE →", this._layout.left + 12,
                this._layout.bottom - 22, 180, 18, "left");
            const sprite = new Sprite(bitmap);
            sprite.opacity = 190;
            sprite.visible = this._ccBattleGridVisible !== false;
            this._ccBattlefieldGuideSprite = sprite;
            this.addChild(sprite);
        }

        createOccupiedCellLayer() {
            this._occupiedCellBitmap = new Bitmap(Graphics.width, Graphics.height);
            this._occupiedCellSprite = new Sprite(this._occupiedCellBitmap);
            this._occupiedCellSprite.opacity = 255;
            this._occupiedCellSignature = "";
            this.addChild(this._occupiedCellSprite);
        }

        refreshOccupiedCellHighlights() {
            if (!this._occupiedCellBitmap || !this._occupiedCellSprite || !this._layout) return;

            const occupants = (Array.isArray(this._players) ? this._players : [])
                .filter(unit => unit && unit.alive)
                .map(unit => ({
                    row: Number(unit.row),
                    col: Number(unit.col),
                    role: unit.role === "melee" ? "melee" : "ranged"
                }))
                .filter(unit => Number.isInteger(unit.row) && unit.row >= 0 &&
                    unit.row < PLAYER_ROWS && Number.isInteger(unit.col) &&
                    unit.col >= 0 && unit.col < this._playerCols);

            const signature = occupants
                .map(unit => `${unit.row}:${unit.col}:${unit.role}`)
                .sort()
                .join("|");
            if (signature === this._occupiedCellSignature) return;

            this._occupiedCellSignature = signature;
            const bitmap = this._occupiedCellBitmap;
            const layout = this._layout;
            bitmap.clear();

            for (const unit of occupants) {
                const cellLeft = layout.splitX + unit.col * layout.cellWidth;
                const cellTop = layout.top + unit.row * layout.laneHeight;
                const isMelee = unit.role === "melee";
                const fill = isMelee
                    ? "rgba(190, 146, 79, 0.12)"
                    : "rgba(72, 142, 171, 0.12)";
                const accent = isMelee ? "#8d7047" : "#477e96";
                bitmap.fillRect(cellLeft + 4, cellTop + 4,
                    Math.max(0, layout.cellWidth - 8), Math.max(0, layout.laneHeight - 8), fill);
                bitmap.fillRect(cellLeft + 4, cellTop + 4,
                    Math.max(0, layout.cellWidth - 8), 2, accent);
                bitmap.fillRect(cellLeft + 4, cellTop + 4, 2,
                    Math.max(0, layout.laneHeight - 8), accent);
            }
        }

        createRangeLayer() {
            this._rangeBitmap = new Bitmap(Graphics.width, Graphics.height);
            this._rangeSprite = new Sprite(this._rangeBitmap);
            // Stronger contrast while keeping range colors translucent over the battleback.
            this._rangeSprite.opacity = 128;
            this.addChild(this._rangeSprite);
        }

        createTargetLayer() {
            this._targetBitmap = new Bitmap(Graphics.width, Graphics.height);
            this._targetSprite = new Sprite(this._targetBitmap);
            this._targetSprite.opacity = 220;
            this._targetSprite.visible = false;
            this.addChild(this._targetSprite);
        }

        createTelegraphLayer() {
            this._telegraphBitmap = new Bitmap(Graphics.width, Graphics.height);
            this._telegraphSprite = new Sprite(this._telegraphBitmap);
            // A translucent overlay stays below unit sprites but above the grid.
            this._telegraphSprite.opacity = 168;
            this.addChild(this._telegraphSprite);
        }

        createSpawnIndicatorLayer() {
            this._spawnIndicatorBitmap = new Bitmap(Graphics.width, Graphics.height);
            this._spawnIndicatorSprite = new Sprite(this._spawnIndicatorBitmap);
            // Spawn markers sit above the grid and below all unit sprites.
            this._spawnIndicatorSprite.opacity = 245;
            this._spawnIndicatorSprite.visible = false;
            this.addChild(this._spawnIndicatorSprite);
        }

        createLaneMoveLayer() {
            this._laneMoveBitmap = new Bitmap(Graphics.width, Graphics.height);
            this._laneMoveSprite = new Sprite(this._laneMoveBitmap);
            this._laneMoveSprite.opacity = 225;
            this._laneMoveSprite.visible = false;
            this._laneMoveSignature = "";
            this.addChild(this._laneMoveSprite);
        }

        refreshSpawnIndicators() {
            if (!this._spawnIndicatorBitmap || !this._spawnIndicatorSprite) return;
            const nextEnemy = this._enemies
                .filter(enemy => !enemy.active && enemy.alive &&
                    (!enemy.isBoss || this._bossSpawnScheduled) &&
                    Number.isFinite(enemy.spawnDelay))
                .sort((a, b) => a.spawnDelay - b.spawnDelay)[0];
            const isWarningWindow = nextEnemy && nextEnemy.spawnDelay > this._spawnElapsed &&
                nextEnemy.spawnDelay - this._spawnElapsed <= ENEMY_SPAWN_WARNING_DURATION + 0.0001;
            const pending = isWarningWindow
                ? this._enemies.filter(enemy => !enemy.active && enemy.alive &&
                    enemy.groupId === nextEnemy.groupId)
                : [];
            const signature = pending.map(enemy => [
                this._enemies.indexOf(enemy), enemy.x.toFixed(1), enemy.y.toFixed(1),
                enemy.footprintCols || 1, enemy.footprintRows || 1
            ].join(":")).sort().join("|");
            if (signature === this._spawnIndicatorSignature) return;
            this._spawnIndicatorSignature = signature;
            this._spawnIndicatorBitmap.clear();
            this._spawnIndicatorSprite.visible = pending.length > 0;
            if (pending.length === 0) return;

            const layout = this._layout;
            for (const enemy of pending) {
                const width = this.enemyWidthPx(enemy) - 8;
                const height = this.enemyHeightPx(enemy) - 8;
                const left = layout.left + 4;
                const top = enemy.y - height / 2;
                const border = enemy.isBoss ? 4 : 3;
                const color = enemy.isBoss ? "#ffe28a" : "#edc66f";
                this._spawnIndicatorBitmap.fillRect(left, top, width, border, color);
                this._spawnIndicatorBitmap.fillRect(left, top + height - border, width, border, color);
                this._spawnIndicatorBitmap.fillRect(left, top, border, height, color);
                this._spawnIndicatorBitmap.fillRect(left + width - border, top, border, height, color);
                const centerX = left + width / 2;
                const centerY = top + height / 2;
                const label = enemy.isBoss ? "BOSS INCOMING" :
                    (pending.length > 1 ? `GROUP x${pending.length}` : "INCOMING");
                const labelWidth = Math.max(42, Math.min(width - 10, label.length * 6 + 10));
                const labelX = left + (width - labelWidth) / 2;
                const labelY = top + border + 1;
                this._spawnIndicatorBitmap.fillRect(labelX, labelY, labelWidth, 12,
                    "rgba(7, 17, 27, 0.88)");
                this._spawnIndicatorBitmap.fontSize = 9;
                this._spawnIndicatorBitmap.textColor = "#ffffff";
                this._spawnIndicatorBitmap.drawText(label,
                    labelX + 2, labelY - 2, labelWidth - 4, 16, "center");
                this._spawnIndicatorBitmap.fontSize = enemy.isBoss ? 34 : 29;
                this._spawnIndicatorBitmap.textColor = "#fff0b8";
                this._spawnIndicatorBitmap.drawText("→", centerX - 28, centerY - 14, 56, 34, "center");
            }
        }

        createHud() {
            this._hudBitmap = new Bitmap(Graphics.width, 54);
            this._hudSprite = new Sprite(this._hudBitmap);
            this.addChild(this._hudSprite);

            this._exitRect = { x: Graphics.width - 76, y: 6, width: 64, height: 42 };
            const exitBitmap = new Bitmap(64, 42);
            exitBitmap.fillRect(0, 0, 64, 42, "#31485b");
            exitBitmap.fontSize = 16;
            exitBitmap.textColor = "#ffffff";
            exitBitmap.drawText("EXIT", 0, 5, 64, 30, "center");
            this._exitSprite = new Sprite(exitBitmap);
            this._exitSprite.x = this._exitRect.x;
            this._exitSprite.y = this._exitRect.y;
            this.addChild(this._exitSprite);

            this._bossHudBitmap = new Bitmap(460, 28);
            this._bossHudSprite = new Sprite(this._bossHudBitmap);
            // Keep the boss bar over the enemy half of the battlefield so it
            // cannot cover the upper-row allied battler sprites.
            const enemyFieldWidth = this._layout
                ? Math.max(0, this._layout.splitX - this._layout.left) : Graphics.width * 0.55;
            this._bossHudSprite.x = Math.max(8,
                Math.floor((this._layout ? this._layout.left : 0) + (enemyFieldWidth - 460) / 2));
            this._bossHudSprite.y = 58;
            this._bossHudSprite.visible = false;
            this._bossHudSignature = "";
            this.addChild(this._bossHudSprite);
            this.createAutoButtons();
        }

        refreshBossHud() {
            if (!this._bossHudBitmap || !this._bossHudSprite) return;
            const boss = this._enemies.find(enemy => enemy && enemy.isBoss && enemy.active && enemy.alive);
            if (!boss) {
                this._bossHudSprite.visible = false;
                this._bossHudSignature = "";
                return;
            }
            const hp = Math.max(0, Math.ceil(boss.hp));
            const maxHp = Math.max(1, Math.ceil(boss.maxHp));
            const signature = `${boss.name}:${hp}:${maxHp}:${boss.footprintKey || ""}`;
            this._bossHudSprite.visible = true;
            if (signature === this._bossHudSignature) return;
            this._bossHudSignature = signature;
            const bitmap = this._bossHudBitmap;
            bitmap.clear();
            bitmap.fillRect(0, 0, 460, 28, "#09121d");
            bitmap.fillRect(2, 2, 456, 24, "#3a2637");
            bitmap.fontSize = 11;
            bitmap.textColor = "#ffe3a6";
            bitmap.drawText(boss.name, 8, 5, 128, 18, "left");
            const barX = 142, barY = 9, barW = 232;
            bitmap.fillRect(barX, barY, barW, 10, "#1b1018");
            bitmap.fillRect(barX, barY, barW * Math.max(0, Math.min(1, hp / maxHp)), 10, "#d35d64");
            bitmap.fontSize = 10;
            bitmap.textColor = "#ffffff";
            bitmap.drawText(`${hp}/${maxHp}`, 379, 5, 74, 18, "right");
        }

        createAutoButtons() {
            const height = 42;
            const modeWidth = 96;
            const toggleWidth = 78;
            const gap = 6;
            const totalWidth = modeWidth + toggleWidth * 2 + gap * 2;
            const firstX = Math.max(8, this._exitRect.x - totalWidth - 8);
            const y = 6;
            this._autoModeRect = { x: firstX, y, width: modeWidth, height };
            this._autoBattleRect = { x: firstX + modeWidth + gap, y, width: toggleWidth, height };
            this._autoSkillRect = { x: firstX + modeWidth + gap + toggleWidth + gap, y,
                width: toggleWidth, height };

            this._autoModeBitmap = new Bitmap(modeWidth, height);
            this._autoBattleBitmap = new Bitmap(toggleWidth, height);
            this._autoSkillBitmap = new Bitmap(toggleWidth, height);
            this._autoModeSprite = new Sprite(this._autoModeBitmap);
            this._autoBattleSprite = new Sprite(this._autoBattleBitmap);
            this._autoSkillSprite = new Sprite(this._autoSkillBitmap);
            this._autoModeSprite.x = this._autoModeRect.x;
            this._autoModeSprite.y = y;
            this._autoBattleSprite.x = this._autoBattleRect.x;
            this._autoBattleSprite.y = y;
            this._autoSkillSprite.x = this._autoSkillRect.x;
            this._autoSkillSprite.y = y;
            this.addChild(this._autoModeSprite);
            this.addChild(this._autoBattleSprite);
            this.addChild(this._autoSkillSprite);
            this.refreshAutoButtons();
        }

        refreshAutoButtons() {
            if (!this._autoModeBitmap || !this._autoBattleBitmap || !this._autoSkillBitmap) return;
            const signature = `${this._autoStrategy}:${this._autoBattle}:${this._autoSkill}`;
            if (signature === this._autoUiSignature) return;
            this._autoUiSignature = signature;

            const drawToggle = (bitmap, width, title, enabled, onColor) => {
                bitmap.clear();
                bitmap.fillRect(0, 0, width, 42, "#07111b");
                bitmap.fillRect(2, 2, width - 4, 38, enabled ? onColor : "#35424d");
                bitmap.fillRect(2, 2, width - 4, 3, enabled ? "#ffe28a" : "#718391");
                bitmap.fontSize = 10;
                bitmap.textColor = "#ffffff";
                bitmap.drawText(title, 3, 7, width - 6, 14, "center");
                bitmap.fontSize = 12;
                bitmap.textColor = enabled ? "#fff0bc" : "#d0d9df";
                bitmap.drawText(enabled ? "ON" : "OFF", 3, 22, width - 6, 15, "center");
            };
            const aggressive = this._autoStrategy === "aggressive";
            const modeBitmap = this._autoModeBitmap;
            modeBitmap.clear();
            modeBitmap.fillRect(0, 0, 96, 42, "#07111b");
            modeBitmap.fillRect(2, 2, 92, 38, aggressive ? "#87452f" : "#315c70");
            modeBitmap.fillRect(2, 2, 92, 3, aggressive ? "#ffc47a" : "#9ed5e8");
            modeBitmap.fontSize = 9;
            modeBitmap.textColor = "#ffffff";
            modeBitmap.drawText("AUTO MODE", 4, 6, 88, 14, "center");
            modeBitmap.fontSize = 11;
            modeBitmap.textColor = aggressive ? "#ffe0bd" : "#e0f5ff";
            modeBitmap.drawText(aggressive ? "AGGRESSIVE" : "BALANCED", 4, 21, 88, 15, "center");
            drawToggle(this._autoBattleBitmap, 78, "AUTO BATTLE", this._autoBattle, "#246b45");
            drawToggle(this._autoSkillBitmap, 78, "AUTO SKILL", this._autoSkill, "#315f91");
            this._lastHudText = "";
        }

        toggleAutoStrategy() {
            this._autoStrategy = this._autoStrategy === "aggressive" ? "balanced" : "aggressive";
            this._autoPlanTimer = 0;
            this._autoPlanForced = !!this._autoBattle;
            this._autoSkillTimer = 0;
            const label = this._autoStrategy.toUpperCase();
            this.showStatusMessage(`AUTO MODE: ${label}`);
            this._autoUiSignature = "";
            this.refreshAutoButtons();
        }

        toggleAutoBattle() {
            this._autoBattle = !this._autoBattle;
            this._autoPlanTimer = 0;
            if (!this._autoBattle) {
                // Stop AI commands, but do not snap an ally back to its cell.
                // row/col are the unit's last committed legal allied formation
                // reservation; the visible combat position (x/y) may be beyond
                // the divider because of automatic melee pursuit. The regular
                // updateManualTargetOrders() movement step handles the return.
                let returningCount = 0;
                for (const unit of this._players) {
                    if (!unit.alive) continue;
                    unit.autoOverrideTimer = 0;
                    unit.autoEvading = false;
                    unit._ccAutoEvadeX = null;
                    unit._ccAutoEvadeY = null;
                    if (unit.manualTargetEnemy && unit.manualTargetEnemy.active && unit.manualTargetEnemy.alive) {
                        // Explicit player focus orders remain active even when
                        // formation automation is disabled.
                        continue;
                    }

                    unit.autoPursuitX = null;
                    unit.autoPursuitRow = null;
                    unit.autoPursuitEnemy = null;
                    unit.autoPursuitOffset = 0;
                    unit.autoPursuitSide = null;
                    unit.autoRangedTargetEnemy = null;

                    // Preserve the last committed legal cell as the return
                    // destination. Do not use restorePlayerToCell() here: that
                    // helper is intentionally an instant snap for invalid drag
                    // drops, not for changing automation modes.
                    const homeRow = Math.max(0, Math.min(PLAYER_ROWS - 1,
                        Number.isInteger(unit.row) ? unit.row : 0));
                    const homeCol = Math.max(0, Math.min(this._playerCols - 1,
                        Number.isInteger(unit.col) ? unit.col : 0));
                    unit.autoTargetRow = homeRow;
                    unit.autoTargetCol = homeCol;
                    const homeX = this._layout.playerGridXs[homeCol];
                    const homeY = this._layout.laneYs[homeRow];
                    const distance = Math.hypot(homeX - unit.x, homeY - unit.y);
                    unit.manualReturnToFormation = distance > 2;
                    if (unit.manualReturnToFormation) {
                        returningCount++;
                    } else {
                        unit.x = homeX;
                        unit.y = homeY;
                        unit.lane = homeRow;
                        this.positionUnitSprite(unit);
                    }
                }
                this.showStatusMessage(returningCount > 0
                    ? `AUTO BATTLE OFF - ${returningCount} ALLY/IES RETURNING TO FORMATION`
                    : "AUTO BATTLE OFF - MANUAL FORMATION CONTROL");            } else {
                this._autoPlanForced = true;
                this.showStatusMessage("AUTO BATTLE ON - ALLIES WILL REPOSITION");
            }
            this._autoUiSignature = "";
            this.refreshAutoButtons();
        }

        toggleAutoSkill() {
            this._autoSkill = !this._autoSkill;
            this._autoSkillTimer = 0;
            if (this._autoSkill) this.cancelSkillTargeting("AUTO SKILL ON");
            this.showStatusMessage(this._autoSkill
                ? "AUTO SKILL ON - AI WILL USE AVAILABLE SKILLS"
                : "AUTO SKILL OFF - ACTIVATE SKILLS MANUALLY");
            this._autoUiSignature = "";
            this.refreshAutoButtons();
        }

        // Equipment systems should pass the combined range bonus from all
        // equipped items to this method. The live "range" / "rangeCells" fields
        // remain the single effective values consumed by combat, previews, and AI.
        setPlayerRangeBonusCells(unit, bonusCells) {
            if (!unit || !Number.isFinite(Number(unit.baseRangeCells)) ||
                !this._layout || !Number.isFinite(Number(this._layout.cellWidth))) {
                return false;
            }
            const bonus = Number(bonusCells);
            if (!Number.isFinite(bonus)) return false;

            const normalizedBonus = Math.round(bonus * 100) / 100;
            const effectiveCells = Math.max(0,
                Math.round((Number(unit.baseRangeCells) + normalizedBonus) * 100) / 100);
            unit.rangeBonusCells = normalizedBonus;
            unit.rangeCells = effectiveCells;
            unit.range = this._layout.cellWidth * effectiveCells;

            // Equipment changes are infrequent; refresh overlays only on change.
            this._rangeDisplaySignature = "";
            if (this._rangeBitmap && typeof this.refreshRangeDisplay === "function") {
                this.refreshRangeDisplay();
            }
            if (this._ccInfoPanelOpen && this._ccInfoUnit === unit &&
                typeof this.refreshCharacterInfoPanel === "function") {
                this.refreshCharacterInfoPanel(true);
            }
            return true;
        }

        createPlayers() {
            const initial = [
                {
                    name: "SERA", className: "ARCHER", row: 0, col: 2,
                    hp: 100, damage: 13, baseRangeCells: 4.5,
                    rangeBonusCells: 0, rangeCells: 4.5,
                    range: this._layout.cellWidth * 4.5, interval: 0.92,
                    attackTimer: 0.35, role: "ranged",
                    skillCooldown: 0, guardTimer: 0, damageBoostTimer: 0,
                    damageBoost: 1
                },
                {
                    name: "ROOK", className: "KNIGHT", row: 1, col: 0,
                    hp: 130, damage: 15, range: 180, basicAttackRange: 42, interval: 1.08,
                    attackTimer: 0.50, role: "melee",
                    skillCooldown: 0, guardTimer: 0, damageBoostTimer: 0,
                    damageBoost: 1
                },
                {
                    name: "MIRA", className: "MAGE", row: 2, col: 2,
                    hp: 90, damage: 12, baseRangeCells: 4,
                    rangeBonusCells: 0, rangeCells: 4,
                    range: this._layout.cellWidth * 4, interval: 1.00,
                    attackTimer: 0.65, role: "ranged",
                    skillCooldown: 0, guardTimer: 0, damageBoostTimer: 0,
                    damageBoost: 1
                },
                {
                    name: "FINN", className: "WARRIOR", row: 1, col: 1,
                    hp: 105, damage: 17, range: 185, basicAttackRange: 42, interval: 0.86,
                    attackTimer: 0.42, role: "melee",
                    skillCooldown: 0, guardTimer: 0, damageBoostTimer: 0,
                    damageBoost: 1
                }
            ];

            const partyActorIds = currentConfiguredBattlePartyActorIds();
            const bridge = window.CC_DatabaseBridge;
            const actorIdsBySlot = bridge && bridge.actorIds ? bridge.actorIds : null;
            const deployment = partyActorIds === null ? initial : initial.filter(data => {
                const mappedId = Number(actorIdsBySlot && actorIdsBySlot[data.className]);
                return Number.isSafeInteger(mappedId) && mappedId > 0 &&
                    partyActorIds.has(mappedId);
            });
            if (partyActorIds !== null) {
                console.info(`[CC_Prototype] Deploying ${deployment.length} mapped Actor(s) from the active MZ battle party.`);
            }

            for (const data of deployment) {
                // Ally deployment remains the original fixed 3x3 formation
                // in every encounter mode; enemy-grid expansion does not move
                // allies into additional columns.
                const startCol = data.col;
                const unit = {
                    ...data,
                    col: startCol,
                    lane: data.row,
                    autoTargetRow: data.row,
                    autoTargetCol: startCol,
                    autoPursuitX: null,
                    autoPursuitRow: null,
                    autoPursuitEnemy: null,
                    autoPursuitOffset: 0,
                    autoPursuitSide: null,
                    autoRangedTargetEnemy: null,
                    autoOverrideTimer: 0,
                    autoEvading: false,
                    _ccAutoEvadeX: null,
                    _ccAutoEvadeY: null,
                    _ccAutoEvadeBlocked: false,
                    manualTargetEnemy: null,
                    manualTargetOffset: 0,
                    manualTargetSide: null,
                    manualReturnToFormation: false,
                    x: this._layout.playerGridXs[startCol],
                    y: this._layout.laneYs[data.row],
                    _ccMovementLastX: this._layout.playerGridXs[startCol],
                    _ccMovementLastY: this._layout.laneYs[data.row],
                    _ccIsMoving: false,
                    _ccHitStunTimer: 0,
                    _ccSkipDamageAnimationOnce: false,
                    _ccWarriorInterceptEnemy: null,
                    _ccBossCollisionOffsetY: 0,
                    _ccBossPursuitHoldPosition: false,
                    maxHp: data.hp,
                    alive: true,
                    deathCellReserved: false,
                    sprite: null
                };
                unit.sprite = this.makeUnitSprite(unit, true);
                unit.sprite.scale.x = Math.min(1, (this._layout.cellWidth * 0.88) / 112);
                this.addChild(unit.sprite);
                this._players.push(unit);
            }
        }


        createGroupedLaneSequence(groupSchedule) {
            // Lane templates coordinate each entrance group into a readable
            // formation. The one-enemy-per-cell rule and single-file entrance
            // queue remain authoritative. The first three members use distinct
            // lanes; a fourth member queues behind its same-lane group member.
            const templates = {
                line: [0, 1, 2, 0],
                cluster: [1, 0, 2, 1],
                v: [0, 2, 1, 0],
                staggered: [1, 0, 2, 1],
                elite: [1, 0, 2, 1]
            };
            const sequence = new Array(groupSchedule.length);
            const groups = new Map();
            for (let i = 0; i < groupSchedule.length; i++) {
                const id = groupSchedule[i].groupId;
                if (!groups.has(id)) groups.set(id, []);
                groups.get(id).push(i);
            }
            let previousLane = this._lastSpawnLane;
            for (const indices of groups.values()) {
                const formation = groupSchedule[indices[0]].formationType || "line";
                const template = templates[formation] || templates.line;
                // Rotate complete templates between groups for variety while
                // preserving the relative pattern and avoiding a fixed opening lane.
                const rotation = previousLane === null ? 0 : (previousLane + 1) % ENEMY_ROWS;
                indices.forEach((enemyIndex, memberIndex) => {
                    const baseLane = template[memberIndex % template.length];
                    const lane = (baseLane + rotation) % ENEMY_ROWS;
                    sequence[enemyIndex] = lane;
                    groupSchedule[enemyIndex].formationLane = lane;
                    groupSchedule[enemyIndex].formationRole = formation === "elite"
                        ? (memberIndex === 0 ? "guard" : "support") : "member";
                    previousLane = lane;
                });
            }
            this._lastSpawnLane = previousLane;
            return sequence;
        }

        randomBossSpawnRow(footprintRows) {
            const maxStartRow = Math.max(0, ENEMY_ROWS - Math.max(1, footprintRows || 1));
            const choices = Array.from({ length: maxStartRow + 1 }, (_, index) => index);
            return choices[Math.floor(Math.random() * choices.length)];
        }

        createEnemyGroupSchedule(enemyCount) {
            // Preserve the 0.9.4 group / wave partitioning, then assign one
            // coordinated formation to each group. Only STAGGERED changes the
            // per-member release time; the other patterns release together.
            const schedule = new Array(enemyCount);
            const formations = ["line", "cluster", "v", "staggered", "elite"];
            let groupSerial = 0;
            for (let waveStart = 0; waveStart < enemyCount; waveStart += this._enemyWaveSize) {
                const waveEnd = Math.min(enemyCount, waveStart + this._enemyWaveSize);
                let cursor = waveStart;
                let remaining = waveEnd - waveStart;
                let groupOffset = 0;
                while (remaining > 0) {
                    let groupSize;
                    if (remaining <= 4) {
                        groupSize = remaining;
                    } else {
                        const choices = [2, 3, 4].filter(size =>
                            size <= remaining && remaining - size !== 1);
                        groupSize = choices[Math.floor(Math.random() * choices.length)];
                    }
                    const groupId = `W${Math.floor(waveStart / this._enemyWaveSize) + 1}-G${++groupSerial}`;
                    const formationType = formations[Math.floor(Math.random() * formations.length)];
                    for (let offset = 0; offset < groupSize; offset++) {
                        const memberDelayOffset = formationType === "staggered" ? offset * 0.22 : 0;
                        schedule[cursor + offset] = {
                            waveIndex: Math.floor(waveStart / this._enemyWaveSize),
                            groupId,
                            groupIndex: offset,
                            groupSize,
                            groupOffset: groupOffset + memberDelayOffset,
                            groupBaseOffset: groupOffset,
                            memberDelayOffset,
                            formationType,
                            formationRole: formationType === "elite" && offset === 0 ? "guard" :
                                (formationType === "elite" ? "support" : "member")
                        };
                    }
                    cursor += groupSize;
                    remaining -= groupSize;
                    if (remaining > 0) groupOffset += 1.05 + Math.random() * 0.65;
                }
            }
            return schedule;
        }

        updateWaveProgression(dt) {
            if (this._waveTransitionPending) {
                this._waveTransitionTimer -= dt;
                if (this._waveTransitionTimer <= 0) {
                    this._waveTransitionPending = false;
                    this._currentWaveIndex++;
                    const nextWave = this._enemies.filter(enemy =>
                        !enemy.isBoss && enemy.waveIndex === this._currentWaveIndex);
                    if (nextWave.length) {
                        for (const enemy of nextWave) {
                            enemy.spawnDelay = this._spawnElapsed + ENEMY_SPAWN_WARNING_DURATION + enemy.groupOffset;
                            enemy.spawnWarningScheduled = true;
                        }
                        this.showStatusMessage(`WAVE ${this._currentWaveIndex + 1} INCOMING - ${nextWave.length} ENEMIES`);
                    }
                }
                return;
            }
            const currentWave = this._enemies.filter(enemy =>
                !enemy.isBoss && enemy.waveIndex === this._currentWaveIndex);
            if (!currentWave.length) return;
            const cleared = currentWave.every(enemy => enemy.active && !enemy.alive);
            const hasLaterWave = this._enemies.some(enemy =>
                !enemy.isBoss && enemy.waveIndex > this._currentWaveIndex && !enemy.active);
            if (cleared && hasLaterWave) {
                this._waveTransitionPending = true;
                this._waveTransitionTimer = ENEMY_WAVE_BREAK;
                this.showStatusMessage(`WAVE ${this._currentWaveIndex + 1} CLEARED`);
            }
        }

        createEnemyQueue() {
            const names = ["SLIME", "RAIDER", "WOLF", "SCOUT", "BRUTE"];
            const hasBoss = this._settings.encounterType === "boss" && this._settings.enemyCount >= 3;
            const bossIndex = hasBoss ? this._settings.enemyCount - 1 : -1;
            const regularCount = this._settings.enemyCount - (hasBoss ? 1 : 0);
            const bossFootprint = BOSS_FOOTPRINT_PROFILES[this._settings.bossFootprint] ||
                BOSS_FOOTPRINT_PROFILES["2x1"];
            const validBossFootprint = bossFootprint.cols <= this._enemyCols &&
                bossFootprint.rows <= ENEMY_ROWS;
            if (hasBoss && !validBossFootprint) {
                throw new Error(`Boss footprint ${bossFootprint.key} does not fit enemy arena ${this._enemyCols}x${ENEMY_ROWS}.`);
            }
            this._bossFootprint = hasBoss ? bossFootprint : null;

            const groupSchedule = this.createEnemyGroupSchedule(regularCount);
            const regularLaneSequence = this.createGroupedLaneSequence(groupSchedule);
            let regularLaneIndex = 0;
            const bossSpawnRow = hasBoss ? this.randomBossSpawnRow(bossFootprint.rows) : 0;

            for (let i = 0; i < this._settings.enemyCount; i++) {
                const isBoss = i === bossIndex;
                const slot = i % this._enemyWaveSize;
                const isBrute = !isBoss && (i % 5 === 4 ||
                    (groupSchedule[i] && groupSchedule[i].formationRole === "guard"));
                const isScout = !isBoss && !isBrute && i % 5 === 3;
                const footprint = isBoss ? bossFootprint : { cols: 1, rows: 1, key: "1x1" };

                // Group templates still influence the initial spread, but a
                // random offset removes rigid row starts. After entering, each
                // enemy can steer continuously to any vertical position.
                const row = isBoss ? bossSpawnRow : regularLaneSequence[regularLaneIndex++];
                const deploymentCol = isBoss ? 0 : Math.floor(slot / ENEMY_ROWS);
                const spawnCol = 0;
                const spawnX = this._layout.left + footprint.cols * this._layout.cellWidth * 0.5 - 8;
                const spawnHeight = this._layout.laneHeight * footprint.rows;
                const spawnMinY = this._layout.top + spawnHeight * 0.42 + 4;
                const spawnMaxY = this._layout.bottom - spawnHeight * 0.42 - 4;
                const laneCenterY = this._layout.laneYs[row] +
                    ((footprint.rows - 1) * this._layout.laneHeight / 2);
                // Preserve the randomized formation-lane order while keeping
                // each regular enemy inside its assigned entrance lane. A small
                // bounded jitter avoids rigid row starts without making the
                // first three distinct lanes collide in the single-file queue.
                // A fourth group member intentionally reuses a lane and queues.
                // The same-lane entrance queue measures full body overlap:
                // two 1-row enemies overlap below 0.8 laneHeight + 8px.
                // Keep adjacent lane entries at least 2px beyond that threshold.
                const spawnJitter = Math.min(this._layout.laneHeight * 0.06,
                    Math.max(0, (this._layout.laneHeight * 0.2 - 10) * 0.5));
                const spawnY = isBoss
                    ? Math.max(spawnMinY, Math.min(spawnMaxY, laneCenterY))
                    : Math.max(spawnMinY, Math.min(spawnMaxY,
                        laneCenterY + (Math.random() * 2 - 1) * spawnJitter));
                const group = isBoss ? {
                    waveIndex: -1, groupId: "BOSS", groupIndex: 0, groupSize: 1, groupOffset: 0
                } : groupSchedule[i];
                const spawnDelay = isBoss || group.waveIndex > 0
                    ? Number.MAX_SAFE_INTEGER
                    : ENEMY_SPAWN_WARNING_DURATION + group.groupOffset;

                const enemy = {
                    name: isBoss ? footprint.name : (isBrute ? "BRUTE" : names[i % names.length]),
                    isEnemyUnit: true,
                    isBoss,
                    footprintCols: footprint.cols,
                    footprintRows: footprint.rows,
                    footprintKey: footprint.key,
                    row,
                    lane: row,
                    spawnCol,
                    deploymentCol,
                    x: spawnX,
                    y: spawnY,
                    marchLaneY: spawnY,
                    hp: isBoss ? footprint.hp : (isBrute ? 66 : (isScout ? 34 : 42)),
                    maxHp: isBoss ? footprint.hp : (isBrute ? 66 : (isScout ? 34 : 42)),
                    speed: isBoss ? footprint.speed : (isBrute ? 32 : (isScout ? 48 : 41)),
                    verticalSpeed: isBoss ? 82 : (isBrute ? 104 : (isScout ? 142 : 118)),
                    damage: isBoss ? footprint.damage : (isBrute ? 14 : 9),
                    aoeDamageRate: isBoss ? footprint.aoeDamageRate : 1,
                    isRangedEnemy: isScout,
                    attackRangeCells: isScout ? 5 : null,
                    attackRange: isBoss ? footprint.attackRange : (isScout ? this._layout.cellWidth * 5 : 82),
                    attackInterval: isBoss ? footprint.attackInterval : (isBrute ? 1.45 : 1.08),
                    attackTimer: isBoss ? 0.30 : 0.55 + deploymentCol * 0.12,
                    attackPattern: isBoss ? (this._settings.bossAttackPattern || "cycle") :
                        (isBrute ? "lane" : "single"),
                    // Leave control effects opt-in: ordinary enemy hits never
                    // interrupt an Actor unless this action explicitly requests it.
                    attackControlEffects: null,
                    basicAttackControlEffects: null,
                    telegraphControlEffects: null,
                    skillControlEffects: null,
                    attackCycleIndex: 0,
                    pendingAttack: null,
                    attackWindup: isBoss ? footprint.attackWindup : 0.72,
                    targetPlayer: null,
                    avoidanceEnemy: null,
                    avoidanceDirection: 0,
                    avoidanceAnchorY: null,
                    avoidanceOffsetY: 0,
                    avoidanceTargetY: null,
                    avoidanceTargetX: null,
                    avoidanceAnchorWait: false,
                    avoidanceRetryTimer: 0,
                    spawnDelay,
                    waveIndex: group.waveIndex,
                    groupId: group.groupId,
                    groupIndex: group.groupIndex,
                    groupSize: group.groupSize,
                    groupOffset: group.groupOffset,
                    formationType: group.formationType || (isBoss ? "boss" : "line"),
                    formationRole: group.formationRole || "member",
                    formationLane: group.formationLane === undefined ? row : group.formationLane,
                    memberDelayOffset: group.memberDelayOffset || 0,
                    spawnWarningScheduled: !isBoss && group.waveIndex === 0,
                    isEntering: false,
                    entryTargetX: null,
                    entrySpeed: 0,
                    canChangeLane: false,
                    laneMoveKind: "free",
                    laneMoveTimer: Number.POSITIVE_INFINITY,
                    laneMoveCooldown: 0,
                    laneMoveSpeed: isBoss ? 82 : 118,
                    pendingLaneMove: null,
                    laneMove: null,
                    laneMoveCount: 0,
                    active: false,
                    alive: true,
                    sprite: null
                };
                enemy.lane = this.nearestPlayerLane(enemy.y);
                enemy.row = enemy.lane;
                this._enemies.push(enemy);
            }
        }

        enemyWidthPx(enemy) {
            return this._layout.cellWidth * Math.max(1, enemy.footprintCols || 1);
        }

        enemyHeightPx(enemy) {
            return this._layout.laneHeight * Math.max(1, enemy.footprintRows || 1);
        }

        // Canonical physical body collider for every enemy footprint.
        // Selection bounds and attack-range geometry intentionally remain separate.
        enemyBodyHalfWidth(enemy) {
            return enemy ? this.enemyWidthPx(enemy) * 0.44 : 0;
        }

        enemyBodyHalfHeight(enemy) {
            return enemy ? this.enemyHeightPx(enemy) * 0.40 : 0;
        }

        // Ground-contact footprint is deliberately much smaller than the
        // rendered body. Keep it separate from attack / selection geometry.
        // The flattened ellipse represents the area that can physically touch
        // the battlefield rather than the whole sprite silhouette.
        enemyGroundFootRadiusX(enemy) {
            if (!enemy) return 0;
            return Math.max(18, Math.min(56, this.enemyWidthPx(enemy) * 0.20));
        }

        enemyGroundFootRadiusY(enemy) {
            if (!enemy) return 0;
            return Math.max(8, Math.min(18, this.enemyHeightPx(enemy) * 0.075));
        }

        playerGroundFootRadiusX(player) {
            if (!player) return 0;
            return Math.max(16, Math.min(40, this.playerCollisionHalfWidth(player) * 0.36));
        }

        playerGroundFootRadiusY(player) {
            if (!player) return 0;
            return Math.max(8, Math.min(17, this.playerCollisionHalfHeight(player) * 0.24));
        }

        enemyGroundFootOffsetY(enemy) {
            if (!enemy) return 0;
            const databaseArt = enemy._ccDatabaseBattlerSprite;
            const source = databaseArt && databaseArt.bitmap &&
                Number(databaseArt.bitmap.height) > 0 ? databaseArt : enemy.sprite;
            const bitmapHeight = Number(source && source.bitmap && source.bitmap.height);
            const scaleY = source && source.scale && Number.isFinite(Number(source.scale.y))
                ? Math.abs(Number(source.scale.y)) : 1;
            const anchorY = source && source.anchor && Number.isFinite(Number(source.anchor.y))
                ? Number(source.anchor.y) : 0.5;
            const signature = [
                databaseArt && source === databaseArt ? "database" : "anchor",
                bitmapHeight, scaleY, anchorY
            ].join("|");
            // The DatabaseBridge battler sprite may be positioned by another
            // plugin later in the same Scene update. Cache its ground offset for
            // this bitmap / scale / anchor so a one-frame sprite lag cannot
            // move the collision footprint up and down with the artwork.
            if (enemy._ccGroundFootSignature === signature &&
                Number.isFinite(Number(enemy._ccGroundFootOffsetY))) {
                return Number(enemy._ccGroundFootOffsetY);
            }
            const offset = this.warriorEnemyVisualBottomOffset(enemy);
            const resolved = Number.isFinite(offset)
                ? offset : this.enemyHeightPx(enemy) * 0.39;
            enemy._ccGroundFootSignature = signature;
            enemy._ccGroundFootOffsetY = resolved;
            return resolved;
        }

        playerGroundFootOffsetY(player) {
            if (!player) return 0;
            const animation = player._ccActorAnimation;
            const profile = animation && animation.profile;
            if (profile && profile.pivot && profile.pivot.type === "ground") {
                // Ground-pivot animation profiles explicitly author the contact
                // point; preserve their frame/state offsets instead of caching.
                return this.warriorVisualGroundOffset(player);
            }
            const rootY = Number(player.y);
            const databaseArt = player._ccDatabaseBattlerSprite;
            const art = databaseArt || player.sprite;
            const bitmapHeight = Number(art && art.bitmap && art.bitmap.height);
            const scaleY = art && art.scale && Number.isFinite(Number(art.scale.y))
                ? Math.abs(Number(art.scale.y)) : 1;
            const anchorY = art && art.anchor && Number.isFinite(Number(art.anchor.y))
                ? Number(art.anchor.y) : 0.5;
            const signature = [
                databaseArt ? "database" : "anchor", bitmapHeight, scaleY, anchorY
            ].join("|");
            if (player._ccGroundFootSignature === signature &&
                Number.isFinite(Number(player._ccGroundFootOffsetY))) {
                return Number(player._ccGroundFootOffsetY);
            }
            const artY = Number(art && art.y);
            const offset = Number.isFinite(bitmapHeight) && bitmapHeight > 0 &&
                Number.isFinite(rootY) && Number.isFinite(artY)
                ? artY - rootY + bitmapHeight * scaleY * (1 - anchorY)
                : this.playerCollisionHalfHeight(player) * 0.65;
            player._ccGroundFootSignature = signature;
            player._ccGroundFootOffsetY = offset;
            return offset;
        }

        enemyFrontEdge(enemy) {
            return enemy.x + this.enemyWidthPx(enemy) / 2;
        }

        enemyRearEdge(enemy) {
            return enemy.x - this.enemyWidthPx(enemy) / 2;
        }

        enemyOccupiesRow(enemy, row) {
            if (!enemy || !Number.isInteger(row) || row < 0 || row >= PLAYER_ROWS) return false;
            const laneY = this._layout.laneYs[row];
            const verticalReach = this.enemyHeightPx(enemy) * 0.42 +
                this._layout.laneHeight * 0.22;
            return Math.abs(enemy.y - laneY) <= verticalReach;
        }

        enemyRowDistanceToLane(enemy, lane) {
            if (!enemy || !Number.isInteger(lane) || lane < 0 || lane >= PLAYER_ROWS) return Infinity;
            const verticalGap = Math.max(0,
                Math.abs(enemy.y - this._layout.laneYs[lane]) - this.enemyHeightPx(enemy) * 0.42);
            return verticalGap / Math.max(1, this._layout.laneHeight);
        }

        canPlayerTargetEnemyFromLane(player, enemy, lane = player.lane) {
            // Compatibility name retained for existing call sites. Enemy Y is
            // continuous, so the allied unit's grid row is not a target filter.
            return !!(player && player.alive && enemy && enemy.active &&
                enemy.alive && !enemy.isEntering);
        }

        enemyOccupiedRowBands(enemy) {
            if (!enemy) return [];
            const bands = [];
            for (let row = 0; row < PLAYER_ROWS; row++) {
                if (this.enemyOccupiesRow(enemy, row)) bands.push({ top: row, rows: 1 });
            }
            return bands;
        }

        enemyRowsOverlap(a, b) {
            if (!a || !b) return false;
            const verticalSeparation = Math.abs(a.y - b.y);
            const combinedHalfHeight =
                this.enemyBodyHalfHeight(a) + this.enemyBodyHalfHeight(b);
            return verticalSeparation < combinedHalfHeight + 8;
        }

        enemyRowDistance(a, b) {
            if (!a || !b) return Infinity;
            const verticalGap = Math.max(0,
                Math.abs(a.y - b.y) - (this.enemyHeightPx(a) + this.enemyHeightPx(b)) * 0.42);
            return verticalGap / Math.max(1, this._layout.laneHeight);
        }

        enemyHasLargeFootprint(enemy) {
            return (enemy.footprintCols || 1) > 1 || (enemy.footprintRows || 1) > 1;
        }

        enemyDistanceToX(enemy, x) {
            // Preserve legacy centre-distance combat for 1x1 enemies. Large
            // enemies use the nearest edge of their actual footprint.
            if (!this.enemyHasLargeFootprint(enemy)) return Math.abs(x - enemy.x);
            const rear = this.enemyRearEdge(enemy);
            const front = this.enemyFrontEdge(enemy);
            if (x < rear) return rear - x;
            if (x > front) return x - front;
            return 0;
        }

        enemyVerticalGapToPlayer(enemy, player) {
            if (!enemy || !player) return Infinity;
            return Math.max(0,
                Math.abs(enemy.y - player.y) - this.enemyBodyHalfHeight(enemy));
        }

        enemyDistanceToPosition(enemy, x, y) {
            if (!enemy || !Number.isFinite(x) || !Number.isFinite(y)) return Infinity;
            const dx = this.enemyDistanceToX(enemy, x);
            // Treat the enemy's visible body as part of the target footprint;
            // the remaining vertical gap combines with horizontal gap as 2D range.
            const dy = Math.max(0, Math.abs(enemy.y - y) - this.enemyBodyHalfHeight(enemy));
            return Math.hypot(dx, dy);
        }

        enemyDistanceToPlayer(enemy, player) {
            if (!enemy || !player) return Infinity;
            return this.enemyDistanceToPosition(enemy, player.x, player.y);
        }

        isRegularMeleePursuitPair(enemy, player) {
            if (!enemy || enemy.isBoss || !player || player.role !== "melee") return false;
            return !!(
                (player.manualTargetEnemy === enemy &&
                    player.manualTargetEnemy.active && player.manualTargetEnemy.alive) ||
                (player.autoPursuitEnemy === enemy &&
                    player.autoPursuitEnemy.active && player.autoPursuitEnemy.alive)
            );
        }

        meleeEnemyBodyGap(enemy, player) {
            if (!enemy || !player) return Infinity;
            // All melee enemies use the canonical enemy body collider and the
            // ally's actual collision footprint. Target ranking, approach
            // stopping and attack eligibility share this body-to-body metric.
            const enemyHalfWidth = this.enemyBodyHalfWidth(enemy);
            const enemyHalfHeight = this.enemyBodyHalfHeight(enemy);
            const playerHalfWidth = this.playerCollisionHalfWidth(player);
            const playerHalfHeight = this.playerCollisionHalfHeight(player);
            const horizontalGap = Math.max(0,
                Math.abs(enemy.x - player.x) - enemyHalfWidth - playerHalfWidth);
            const verticalGap = Math.max(0,
                Math.abs(enemy.y - player.y) - enemyHalfHeight - playerHalfHeight);
            return Math.hypot(horizontalGap, verticalGap);
        }

        // Compatibility wrapper for the original Saren-vs-normal-enemy checks.
        regularMeleeBodyGap(enemy, player) {
            return this.meleeEnemyBodyGap(enemy, player);
        }

        enemyCombatDistanceToPlayer(enemy, player) {
            if (!enemy || !player) return Infinity;
            // SCOUT / ranged enemies retain the established center/edge range
            // model. Every non-ranged enemy, including a boss, measures the
            // distance between actual enemy and ally body footprints.
            return enemy.isRangedEnemy
                ? this.enemyDistanceToPlayer(enemy, player)
                : this.meleeEnemyBodyGap(enemy, player);
        }

        rangedAttackVerticalReachPx() {
            // Keep full horizontal reach, but stop ranged attacks from crossing
            // several allied lanes. 0.8 lane heights allows a shot near one
            // adjacent lane without enabling field-wide vertical sniping.
            return Math.max(1, this._layout.laneHeight * 0.80);
        }

        rangedAttackHorizontalReachPx(horizontalRange, verticalGap) {
            // Rounded-rectangle corners: preserve almost all horizontal reach
            // through the centre of the band, then smoothly taper near its
            // upper / lower edges. The tiny radius keeps the range readable.
            const verticalReach = this.rangedAttackVerticalReachPx();
            if (!Number.isFinite(horizontalRange) || !Number.isFinite(verticalGap) ||
                verticalGap > verticalReach) return 0;
            const cornerRadius = Math.max(0, Math.min(
                this._layout.laneHeight * 0.24,
                horizontalRange * 0.45,
                verticalReach * 0.45
            ));
            if (cornerRadius <= 0 || verticalGap <= verticalReach - cornerRadius) {
                return Math.max(0, horizontalRange);
            }
            const cornerOffset = verticalGap - (verticalReach - cornerRadius);
            return Math.max(0, horizontalRange - cornerRadius +
                Math.sqrt(Math.max(0, cornerRadius * cornerRadius - cornerOffset * cornerOffset)));
        }

        enemyAttackPathBlockedByEnemy(enemy, player, framePositions = null) {
            if (!enemy || !player) return false;
            const source = framePositions instanceof Map
                ? (framePositions.get(enemy) || enemy) : enemy;
            const fromX = Number(source.x);
            const fromY = Number(source.y);
            const toX = Number(player.x);
            const toY = Number(player.y);
            if (![fromX, fromY, toX, toY].every(Number.isFinite) ||
                Math.hypot(toX - fromX, toY - fromY) < 1) return false;

            // Enemy attacks travel through the visible battlefield lane.
            // Test against intervening enemy BODY rectangles, not the smaller
            // ground-footing ellipses reserved for physical movement collision.
            // The target Actor is deliberately not part of this obstacle set.
            for (const other of this._enemies || []) {
                if (!other || other === enemy || !other.isEnemyUnit ||
                    !other.active || !other.alive) continue;
                const position = framePositions instanceof Map
                    ? (framePositions.get(other) || other) : other;
                const halfX = this.enemyBodyHalfWidth(other) + 5;
                const halfY = this.enemyBodyHalfHeight(other) + 5;
                const minimumX = position.x - halfX;
                const maximumX = position.x + halfX;
                const minimumY = position.y - halfY;
                const maximumY = position.y + halfY;

                // Liang-Barsky segment / rectangle intersection. A blocker
                // behind the shooter or beyond the target naturally has no
                // contact interval inside (0, 1).
                let tMin = 0;
                let tMax = 1;
                const axes = [
                    [fromX, toX - fromX, minimumX, maximumX],
                    [fromY, toY - fromY, minimumY, maximumY]
                ];
                let intersects = true;
                for (const [origin, delta, minimum, maximum] of axes) {
                    if (Math.abs(delta) < 0.000001) {
                        if (origin < minimum || origin > maximum) {
                            intersects = false;
                            break;
                        }
                        continue;
                    }
                    let t1 = (minimum - origin) / delta;
                    let t2 = (maximum - origin) / delta;
                    if (t1 > t2) {
                        const swap = t1; t1 = t2; t2 = swap;
                    }
                    tMin = Math.max(tMin, t1);
                    tMax = Math.min(tMax, t2);
                    if (tMin > tMax) {
                        intersects = false;
                        break;
                    }
                }
                if (intersects && tMax > 0.001 && tMin < 0.999) return true;
            }
            return false;
        }

        playerAttackDistanceToPosition(enemy, player, x, y) {
            if (!enemy || !player || !Number.isFinite(x) || !Number.isFinite(y)) {
                return Infinity;
            }
            if (player.role !== "ranged") {
                return this.enemyDistanceToPosition(enemy, x, y);
            }
            const horizontalGap = this.enemyDistanceToX(enemy, x);
            const verticalGap = Math.max(0,
                Math.abs(enemy.y - y) - this.enemyBodyHalfHeight(enemy));
            const allowedHorizontal = this.rangedAttackHorizontalReachPx(
                player.range, verticalGap
            );
            if (verticalGap > this.rangedAttackVerticalReachPx() ||
                horizontalGap > allowedHorizontal) return Infinity;
            // Max-axis distance preserves horizontal range inside the rounded band.
            return Math.max(horizontalGap, verticalGap);
        }

        enemyCanAttackPlayer(enemy, player, framePositions = null) {
            if (!enemy || !player || !player.alive) return false;
            if (enemy.isRangedEnemy) {
                const horizontalGap = this.enemyDistanceToX(enemy, player.x);
                const verticalGap = this.enemyVerticalGapToPlayer(enemy, player);
                const allowedHorizontal = this.rangedAttackHorizontalReachPx(
                    enemy.attackRange, verticalGap
                );
                return horizontalGap <= allowedHorizontal &&
                    verticalGap <= this.rangedAttackVerticalReachPx() &&
                    !this.enemyAttackPathBlockedByEnemy(enemy, player, framePositions);
            }
            // Share the same body-gap value used by enemy target ranking and
            // movement stopping. A melee enemy must never use a different
            // center-distance test when it decides whether to attack.
            return this.enemyCombatDistanceToPlayer(enemy, player) <= enemy.attackRange &&
                !this.enemyAttackPathBlockedByEnemy(enemy, player, framePositions);
        }

        meleeVerticalReachPx() {
            // Extra vertical tolerance beyond the enemy's visible body edge.
            // This keeps melee attacks aligned without forcing pixel-perfect overlap.
            return 48;
        }

        warriorMinimumAttackGapPx() {
            const cellWidth = Number(this._layout && this._layout.cellWidth) || 100;
            return Math.max(18, Math.min(24, cellWidth * 0.18));
        }

        warriorFrontAttackableXBounds(enemy, unit) {
            if (!enemy || !unit) return { minimumX: 0, maximumX: -1 };

            const enemyWidth = this.enemyWidthPx(enemy);
            const enemyHalfWidth = this.enemyBodyHalfWidth(enemy);
            const enemyHalfHeight = this.enemyBodyHalfHeight(enemy);
            const playerHalfWidth = this.playerCollisionHalfWidth(unit);
            const playerHalfHeight = this.playerCollisionHalfHeight(unit);
            const targetY = enemy.isBoss
                ? this.bossPursuitTargetY(
                    unit, enemy, this.nearestEnemyFootprintRow(enemy, unit.y)
                )
                : this.meleePursuitTargetYForUnit(
                    enemy, unit, this.regularMeleePursuitOffsets(unit, enemy).y
                );

            const centerVerticalDistance = Math.abs(Number(enemy.y) - Number(targetY));
            const attackVerticalGap = Math.max(0, centerVerticalDistance - enemyHalfHeight);
            const bodyVerticalGap = Math.max(
                0, centerVerticalDistance - enemyHalfHeight - playerHalfHeight
            );
            const strikeRange = Math.max(0, this.playerStrikeRangePx(unit) - 3);
            const verticalReachAllowed = attackVerticalGap <= this.meleeVerticalReachPx();
            const horizontalReach = verticalReachAllowed
                ? Math.sqrt(Math.max(0, strikeRange * strikeRange -
                    bodyVerticalGap * bodyVerticalGap))
                : 0;

            // Combat uses 44% of the enemy footprint and the real ally collision
            // half-width. Keep a two-pixel margin beyond the minimum body gap.
            const bodyBaseX = Number(enemy.x) + enemyHalfWidth + playerHalfWidth;
            const minimumX = bodyBaseX + this.warriorMinimumAttackGapPx() + 2;
            const maximumX = bodyBaseX + horizontalReach;
            return {
                minimumX,
                maximumX,
                targetY,
                attackVerticalGap,
                bodyVerticalGap,
                strikeRange
            };
        }

        warriorFrontApproachGapPx(enemy, unit) {
            const layout = this._layout;
            const cellWidth = Number(layout && layout.cellWidth) || 100;
            const enemyWidth = enemy ? this.enemyWidthPx(enemy) : cellWidth;
            const playerHalfWidth = unit ? this.playerCollisionHalfWidth(unit) : 0;
            const bounds = this.warriorFrontAttackableXBounds(enemy, unit);
            const movementBaseX = Number(enemy && enemy.x) +
                enemyWidth * 0.50 + playerHalfWidth;
            const preferredGap = Math.max(24, Math.min(28, cellWidth * 0.13));

            // This is the maximum movement standoff after accounting for the
            // complete 2D body-gap range, not only the horizontal component.
            const minimumMovementGap = bounds.minimumX - movementBaseX;
            const maximumMovementGap = bounds.maximumX - movementBaseX;

            // When vertical alignment is still being corrected, the attackable
            // interval may temporarily be narrower than the safe interval. Hold
            // the minimum safe horizontal separation while moving toward targetY.
            return Math.max(
                minimumMovementGap,
                Math.min(preferredGap, maximumMovementGap)
            );
        }

        playerStrikeRangePx(player) {
            if (!player) return 0;
            if ((player.className === "WARRIOR" || player.className === "KNIGHT") &&
                player.role === "melee") {
                const configured = Number(player.basicAttackRange);
                return Number.isFinite(configured) && configured > 0
                    ? Math.min(300, configured) : 42;
            }
            const range = Number(player.range);
            return Number.isFinite(range) ? Math.max(0, range) : 0;
        }

        isWarriorOnFrontSideOfEnemy(player, enemy) {
            return !!(player && enemy &&
                Number.isFinite(Number(player.x)) && Number.isFinite(Number(enemy.x)) &&
                Number(player.x) > Number(enemy.x) + 0.5);
        }

        warriorCanAttackEnemyFromFront(enemy, player) {
            if (!enemy || !player || player.className !== "WARRIOR") return true;
            // This applies to bosses as well as regular enemies. Saren's root
            // must stay on the base-facing side and her visible body must keep
            // a minimum gap; attack range cannot authorize a rear-side hit.
            if (!this.isWarriorOnFrontSideOfEnemy(player, enemy)) return false;
            return this.meleeEnemyBodyGap(enemy, player) >=
                this.warriorMinimumAttackGapPx();
        }

        playerAttackDistanceToEnemy(enemy, player) {
            if (!enemy || !player) return Infinity;
            if (player.role !== "melee") {
                return this.playerAttackDistanceToPosition(enemy, player, player.x, player.y);
            }

            if (!this.warriorCanAttackEnemyFromFront(enemy, player)) return Infinity;

            // Both melee roles use the same body-to-body strike distance in free,
            // manual-focus and Auto-pursuit states. WARRIOR still receives its
            // separate front-side / minimum-gap restriction above; KNIGHT does not.
            if (player.className === "WARRIOR" || player.className === "KNIGHT") {
                const verticalGap = this.enemyVerticalGapToPlayer(enemy, player);
                if (verticalGap > this.meleeVerticalReachPx()) return Infinity;
                return this.meleeEnemyBodyGap(enemy, player);
            }

            // Future melee roles retain the existing assigned-pursuit body-gap
            // path and the established free-target footprint-edge distance.
            if (this.isRegularMeleePursuitPair(enemy, player)) {
                return this.regularMeleeBodyGap(enemy, player);
            }
            const verticalGap = this.enemyVerticalGapToPlayer(enemy, player);
            if (verticalGap > this.meleeVerticalReachPx()) return Infinity;
            return this.enemyDistanceToX(enemy, player.x);
        }

        enemyHorizontalGap(a, b) {
            // Lane changes use the actual normal display footprint (88% of the
            // logical cell width), while cell occupancy separately prevents two
            // enemy centers from entering the same logical destination cell.
            const halfA = this.enemyBodyHalfWidth(a);
            const halfB = this.enemyBodyHalfWidth(b);
            return Math.max(0, Math.abs(a.x - b.x) - halfA - halfB);
        }

        enemyAreaDistance(a, b) {
            if (!a || !b) return Infinity;
            const horizontalGap = Math.max(0,
                Math.abs(a.x - b.x) - (this.enemyWidthPx(a) + this.enemyWidthPx(b)) * 0.42);
            const verticalGap = Math.max(0,
                Math.abs(a.y - b.y) - (this.enemyHeightPx(a) + this.enemyHeightPx(b)) * 0.42);
            return Math.hypot(horizontalGap, verticalGap);
        }

        signedEnemyDistanceFromPlayer(enemy, playerX) {
            // 1x1 enemy combat ranges retain the proven 0.4.1 centre-based
            // behavior. Multi-cell enemies use their front/rear edge.
            if (!this.enemyHasLargeFootprint(enemy)) return playerX - enemy.x;
            const rear = this.enemyRearEdge(enemy);
            const front = this.enemyFrontEdge(enemy);
            if (playerX < rear) return -(rear - playerX);
            if (playerX > front) return playerX - front;
            return 0;
        }

        createSkillButtons() {
            this._skillButtons = [];
            this._allyCards = [];
            this._allyPortraitPending = {};
            this._allyPanelRect = { x: 0, y: Graphics.height - 172, width: Graphics.width, height: 172 };
            this._allyPanelBitmap = new Bitmap(Graphics.width, 172);
            this._allyPanelBitmap.fillRect(0, 0, Graphics.width, 172, "#101b29");
            this._allyPanelBitmap.fillRect(0, 0, Graphics.width, 2, "#42596b");
            this._allyPanelBitmap.fontSize = 11;
            this._allyPanelBitmap.textColor = "#c8d9e4";
            this._allyPanelBitmap.drawText("ALLY PARTY", 12, 3, 110, 16, "left");
            this._allyPanelBitmap.fontSize = 10;
            this._allyPanelBitmap.drawText(`${ALLY_CARD_COUNT} POSITIONS  ·  3 SKILLS`,
                128, 3, 145, 16, "left");
            this._allyPanelSprite = new Sprite(this._allyPanelBitmap);
            this._allyPanelSprite.y = this._allyPanelRect.y;
            this.addChild(this._allyPanelSprite);

            const margin = 10, gap = 6;
            const cardWidth = Math.floor((Graphics.width - margin * 2 - gap * (ALLY_CARD_COUNT - 1)) / ALLY_CARD_COUNT);
            const cardHeight = 142;
            const cardY = this._allyPanelRect.y + 23;
            for (let i = 0; i < ALLY_CARD_COUNT; i++) {
                const x = margin + i * (cardWidth + gap);
                const card = {
                    index: i,
                    unit: this._players[i] || null,
                    rect: { x, y: cardY, width: cardWidth, height: cardHeight },
                    portraitRect: { x: x + 8, y: cardY + 7, width: 48, height: 58 },
                    bitmap: new Bitmap(cardWidth, cardHeight),
                    sprite: null,
                    signature: "",
                    portraitPending: false,
                    skillRects: []
                };
                card.sprite = new Sprite(card.bitmap);
                card.sprite.x = x;
                card.sprite.y = cardY;
                this.addChild(card.sprite);

                const skillGap = 3, skillMargin = 7;
                const skillWidth = Math.floor((cardWidth - skillMargin * 2 - skillGap * 2) / 3);
                for (let slot = 0; slot < 3; slot++) {
                    const rect = { x: x + skillMargin + slot * (skillWidth + skillGap),
                        y: cardY + 85, width: skillWidth, height: 48 };
                    card.skillRects.push(rect);
                    this._skillButtons.push({
                        unit: card.unit, slotIndex: slot, card, rect,
                        config: this.getSkillSlotConfig(card.unit, slot)
                    });
                }
                this._allyCards.push(card);
            }

            this._skillPreviewBitmap = new Bitmap(258, 116);
            this._skillPreviewSprite = new Sprite(this._skillPreviewBitmap);
            this._skillPreviewSprite.visible = false;
            this.addChild(this._skillPreviewSprite);
            this._skillPointerPress = null;
            this._skillUiSignature = "";
        }

        createSkillQueueDisplay() {
            // Use the reserved title row of the bottom Ally Party panel. This
            // keeps all queue cards outside the battlefield sprite / head area.
            const x = 280;
            const width = Math.max(240, Graphics.width - x - 12);
            const panelTop = this._allyPanelRect
                ? this._allyPanelRect.y : Graphics.height - 172;
            this._skillQueueBitmap = new Bitmap(width, 21);
            this._skillQueueBitmap.paintOpacity = 255;
            this._skillQueueSprite = new Sprite(this._skillQueueBitmap);
            this._skillQueueSprite.opacity = 255;
            this._skillQueueSprite.x = x;
            this._skillQueueSprite.y = panelTop + 1;
            this._skillQueueSignature = "";
            this.addChild(this._skillQueueSprite);
            this.refreshSkillQueueDisplay(true);
        }

        refreshSkillQueueDisplay(force = false) {
            const bitmap = this._skillQueueBitmap;
            if (!bitmap) return;
            const queue = Array.isArray(this._skillCommandQueue) ? this._skillCommandQueue : [];
            const signature = queue.map((command, index) => {
                const config = command && command.unit ? this.getSkillSlotConfig(command.unit, command.slotIndex) : null;
                const name = String(command && command.unit && command.unit.name || "UNIT");
                const skill = String(config && (config.shortName || config.name) || "SKILL");
                const state = index === 0 ? String(command && command.state || "QUEUED") : "NEXT";
                return [command && command.id, name, skill, state].join(":");
            }).join("|");
            if (!force && signature === this._skillQueueSignature) return;
            this._skillQueueSignature = signature;
            bitmap.clear();
            bitmap.paintOpacity = 255;
            bitmap.fillRect(0, 0, bitmap.width, bitmap.height, "#050c16");
            bitmap.fillRect(0, 0, bitmap.width, 1, "#50697d");
            bitmap.fillRect(0, bitmap.height - 1, bitmap.width, 1, "#263b4d");
            bitmap.fillRect(0, 0, 1, bitmap.height, "#263b4d");
            bitmap.fillRect(bitmap.width - 1, 0, 1, bitmap.height, "#263b4d");

            const startX = 76;
            const segmentWidth = (bitmap.width - startX - 2) / 6;

            // Compact counter, aligned to the party-panel title row.
            bitmap.fillRect(4, 1, 68, 19, "#0d1926");
            bitmap.fillRect(4, 1, 68, 1, "#344b5e");
            bitmap.fontSize = 8;
            bitmap.textColor = "#a9bdcb";
            bitmap.drawText("QUEUE", 8, 0, 60, 10, "left");
            bitmap.fontSize = 9;
            bitmap.textColor = "#f0d9a7";
            bitmap.drawText(String(Math.min(queue.length, 6)) + "/6", 8, 9, 60, 12, "left");

            for (let index = 0; index < 6; index++) {
                const segmentLeft = startX + index * segmentWidth;
                const segmentRight = startX + (index + 1) * segmentWidth;
                const cardX = Math.floor(segmentLeft + 3);
                const cardRight = Math.floor(segmentRight - 3);
                const cardWidth = Math.max(1, cardRight - cardX);
                const command = queue[index];

                const cardFill = !command ? "#0b1620" : (index === 0 ? "#192637" : "#12202c");
                const edgeColor = !command ? "#1b2b39" : (index === 0 ? "#8c7143" : "#30495b");
                bitmap.fillRect(cardX, 1, cardWidth, 19, cardFill);
                bitmap.fillRect(cardX, 1, cardWidth, 1, edgeColor);
                bitmap.fillRect(cardX, 19, cardWidth, 1, "#243746");
                bitmap.fillRect(cardX, 1, command && index === 0 ? 3 : 2, 19,
                    !command ? "#243746" : (index === 0 ? "#d5aa62" : "#49677b"));

                if (!command) {
                    bitmap.fontSize = 8;
                    bitmap.textColor = "#64798a";
                    bitmap.drawText(String(index + 1).padStart(2, "0"), cardX + 6, 0, 30, 10, "left");
                    bitmap.fontSize = 9;
                    bitmap.textColor = "#64798a";
                    bitmap.drawText("EMPTY", cardX + 6, 9, cardWidth - 12, 12, "left");
                    continue;
                }

                const config = command.unit ? this.getSkillSlotConfig(command.unit, command.slotIndex) : null;
                const actorName = String(command.unit && command.unit.name || "UNIT").toUpperCase();
                const skillName = String(config && (config.shortName || config.name) || "SKILL").toUpperCase();
                const state = index === 0 ? String(command.state || "QUEUED").toUpperCase() : "NEXT";

                const removeX = cardX + cardWidth - 15;
                const stateWidth = 44;
                const stateX = removeX - stateWidth - 2;
                const actorWidth = Math.max(14, stateX - (cardX + 6) - 2);

                bitmap.fontSize = 8;
                bitmap.textColor = index === 0 ? "#f0d9a7" : "#b9cad5";
                bitmap.drawText(String(index + 1).padStart(2, "0") + " " + actorName,
                    cardX + 6, 0, actorWidth, 10, "left");

                const stateFill = index !== 0 ? "#203544" :
                    (state === "READY" ? "#285743" :
                        (/^(CD|MANA)/.test(state) ? "#59482f" : "#3a4b59"));
                bitmap.fillRect(stateX, 2, stateWidth, 8, stateFill);
                bitmap.fontSize = 7;
                bitmap.textColor = index === 0 ? "#f5e5c5" : "#b7c8d2";
                bitmap.drawText(state, stateX + 1, -1, stateWidth - 2, 12, "center");

                bitmap.fontSize = skillName.length > 18 ? 8 : 9;
                bitmap.textColor = index === 0 ? "#fff0cf" : "#d0dce4";
                bitmap.drawText(skillName, cardX + 6, 9, cardWidth - 25, 12, "left");

                bitmap.fontSize = 14;
                bitmap.textColor = index === 0 ? "#e4b2a6" : "#8297a6";
                bitmap.drawText("×", removeX, -1, 13, 17, "center");
            }
        }

        syncPendingSkillQueueTarget() {
            const queue = this._skillCommandQueue;
            const command = Array.isArray(queue) ? queue[0] : null;
            const config = command && command.unit
                ? this.getSkillSlotConfig(command.unit, command.slotIndex) : null;
            const manualAllyTarget = !!(config && config.targetType === "singleAlly" &&
                !this.isLowestHpAllySkill(config));
            const needsTarget = !!(config &&
                (manualAllyTarget || ["singleEnemy", "multipleEnemies"].includes(config.targetType)));
            if (command && needsTarget && !command.targetLocked) {
                const changed = this._pendingSkillUnit !== command.unit ||
                    this._pendingSkillSlot !== command.slotIndex;
                this._pendingSkillUnit = command.unit;
                this._pendingSkillSlot = command.slotIndex;
                if (changed && this._targetBitmap) this.refreshTargetHighlights();
                return;
            }
            const hadPendingTarget = !!this._pendingSkillUnit;
            this._pendingSkillUnit = null;
            this._pendingSkillSlot = 0;
            if (hadPendingTarget && this._targetBitmap) this._targetBitmap.clear();
            if (this._targetSprite) this._targetSprite.visible = false;
        }

        skillCommandWaitReason(command, config) {
            if (!command || !command.unit || !config) return "INVALID";
            const unit = command.unit;
            if (config.targetType === "singleAlly") {
                if (this.isLowestHpAllySkill(config)) {
                    const lowestHpTarget = this.lowestHpAllyTarget();
                    if (!lowestHpTarget) {
                        command.target = null;
                        command.targetLocked = false;
                        return "TARGET";
                    }
                    command.target = lowestHpTarget;
                    command.targetLocked = true;
                    command.targetMode = "auto";
                } else {
                    const target = command.targetLocked ? command.target : null;
                    const valid = !!(target && Array.isArray(this._players) &&
                        this._players.includes(target) && target.alive && !target.isEntering);
                    if (command.targetLocked && !valid) {
                        return command.targetMode === "manual" ? "LOST" : "TARGET";
                    }
                    if (!valid) return "TARGET";
                }
            }
            const needsEnemyTarget = config.targetType === "singleEnemy" ||
                config.targetType === "multipleEnemies";
            if (needsEnemyTarget) {
                const target = command.targetLocked ? command.target : null;
                const targetStillExists = !!(target && Array.isArray(this._enemies) &&
                    this._enemies.includes(target) && target.active && target.alive && !target.isEntering);
                if (command.targetLocked && !targetStillExists) {
                    if (command.targetMode === "manual") return "LOST";
                    command.target = null;
                    command.targetLocked = false;
                }
                if (!command.targetLocked) {
                    const manualFocus = unit.manualTargetEnemy || null;
                    const manualCandidates = manualFocus && typeof this.enemiesInPlayerRange === "function"
                        ? this.enemiesInPlayerRange(unit) : [];
                    const manualCandidate = manualFocus && manualCandidates.includes(manualFocus)
                        ? manualFocus : null;
                    const autoCandidate = typeof this.enemiesInPlayerRange === "function"
                        ? (this.enemiesInPlayerRange(unit, true)[0] || null)
                        : this.currentSkillTarget(unit, config);
                    const candidate = manualCandidate || autoCandidate || this.currentSkillTarget(unit, config);
                    if (candidate && !Array.isArray(candidate) &&
                        Array.isArray(this._enemies) && this._enemies.includes(candidate) &&
                        candidate.active && candidate.alive && !candidate.isEntering) {
                        command.target = candidate;
                        command.targetLocked = true;
                        command.targetMode = candidate === manualCandidate ? "manual" : "auto";
                        command.activationRetryCount = 0;
                    } else {
                        command.target = null;
                        command.targetLocked = false;
                        return "TARGET";
                    }
                }
                const lockedTarget = command.target;
                if (!lockedTarget || !Array.isArray(this._enemies) ||
                    !this._enemies.includes(lockedTarget) || !lockedTarget.active ||
                    !lockedTarget.alive || lockedTarget.isEntering) {
                    return command.targetMode === "manual" ? "LOST" : "TARGET";
                }
                const legalTargets = typeof this.enemiesInPlayerRange === "function"
                    ? this.enemiesInPlayerRange(unit, true) : [];
                if (!legalTargets.includes(lockedTarget)) return "RANGE";
            }
            if (this.isPlayerMoving(unit)) return "MOVE";
            if (this.isPlayerActionLocked(unit)) return "ACTION";
            if (unit.className !== "KNIGHT" && this.hasOverlappingAllyBody(unit)) return "POSITION";
            const cooldown = this.skillCooldownRemaining(unit, command.slotIndex);
            if (cooldown > 0) return "CD " + (Math.ceil(cooldown * 10) / 10).toFixed(1) + "s";
            if (this._mana < Math.max(0, Number(config.cost) || 0)) return "MANA";
            return "READY";
        }

        removeSkillCommand(command, message = "") {
            if (!Array.isArray(this._skillCommandQueue)) return false;
            const index = this._skillCommandQueue.indexOf(command);
            if (index < 0) return false;
            this._skillCommandQueue.splice(index, 1);
            if (index === 0) this.syncPendingSkillQueueTarget();
            this._skillQueueSignature = "";
            this.refreshSkillQueueDisplay(true);
            if (message) this.showStatusMessage(message);
            return true;
        }


        setQueuedSkillManualTarget(unit, target) {
            if (!unit || !target || !Array.isArray(this._skillCommandQueue)) return 0;
            let updated = 0;
            for (const command of this._skillCommandQueue) {
                if (!command || command.unit !== unit) continue;
                const config = this.getSkillSlotConfig(unit, command.slotIndex);
                if (!config || config.targetType === "self" || config.targetType === "allAllies") continue;
                command.target = target;
                command.targetLocked = true;
                command.targetMode = "manual";
                command.activationRetryCount = 0;
                command.state = "RANGE";
                updated++;
            }
            if (updated > 0) {
                this._skillQueueSignature = "";
                this.refreshSkillQueueDisplay(true);
            }
            return updated;
        }

        updateSkillQueuePointerInput() {
            if (!TouchInput.isTriggered() || !this._skillQueueSprite || !this._skillQueueBitmap) return false;
            const localX = TouchInput.x - this._skillQueueSprite.x;
            const localY = TouchInput.y - this._skillQueueSprite.y;
            const bitmap = this._skillQueueBitmap;
            if (localX < 0 || localY < 0 || localX >= bitmap.width || localY >= bitmap.height) return false;

            // The queue counter occupies the first 76 px. Six equal command hit
            // areas align with the cards; clicking any occupied card removes it.
            const startX = 76;
            if (localX >= startX) {
                const segmentWidth = (bitmap.width - startX - 2) / 6;
                const index = Math.floor((localX - startX) / segmentWidth);
                const queue = Array.isArray(this._skillCommandQueue) ? this._skillCommandQueue : [];
                if (index >= 0 && index < 6 && queue[index]) {
                    const command = queue[index];
                    const config = command.unit
                        ? this.getSkillSlotConfig(command.unit, command.slotIndex) : null;
                    const label = String(config && config.name || "SKILL");
                    this.cancelSkillQueueCommand(index,
                        String(command.unit && command.unit.name || "ALLY") + ": " + label + " REMOVED FROM QUEUE");
                } else {
                    this.showStatusMessage("NO SKILL COMMAND IN THAT QUEUE SLOT");
                }
            }
            // Consume clicks anywhere on the strip so they cannot select or
            // drag battlefield units underneath it.
            return true;
        }
        clearSkillCommandQueue(showMessage = false) {
            const count = Array.isArray(this._skillCommandQueue) ? this._skillCommandQueue.length : 0;
            this._skillCommandQueue = [];
            this._pendingSkillUnit = null;
            this._pendingSkillSlot = 0;
            if (this._targetBitmap) this._targetBitmap.clear();
            if (this._targetSprite) this._targetSprite.visible = false;
            this._skillQueueSignature = "";
            this.refreshSkillQueueDisplay(true);
            if (showMessage && count > 0) this.showStatusMessage("SKILL QUEUE CLEARED");
            return count;
        }

        updateSkillCommandQueue() {
            if (this._result || !Array.isArray(this._skillCommandQueue) || this._skillCommandQueue.length === 0) {
                this.syncPendingSkillQueueTarget();
                return false;
            }
            const command = this._skillCommandQueue[0];
            const unit = command && command.unit;
            if (!unit || !Array.isArray(this._players) || !this._players.includes(unit) || !unit.alive) {
                this.removeSkillCommand(command, "QUEUED SKILL CANCELLED - ACTOR UNAVAILABLE");
                return false;
            }
            const config = this.getSkillSlotConfig(unit, command.slotIndex);
            if (!config || (command.skillId > 0 && Number(config.skillId) !== command.skillId) ||
                this.isPassiveSkillConfig(config)) {
                this.removeSkillCommand(command, "QUEUED SKILL CANCELLED - SLOT CHANGED");
                return false;
            }
            const reason = this.skillCommandWaitReason(command, config);
            command.state = reason;
            if (reason === "LOST" || reason === "INVALID") {
                this.removeSkillCommand(command, "QUEUED SKILL CANCELLED - TARGET LOST");
                return false;
            }
            this.syncPendingSkillQueueTarget();
            if (reason !== "READY") {
                // Count only consecutive READY-state activation failures.
                // Time spent waiting for movement, animation, range, Mana, or
                // cooldown must not consume the short retry allowance.
                command.activationRetryCount = 0;
                return false;
            }

            const queuedTarget = command.targetLocked ? command.target : null;
            let activated = false;
            this._ccProcessingSkillQueue = true;
            this._ccQueuedSkillTargetOverride = queuedTarget;
            try {
                activated = this.activateSkill(unit, queuedTarget, command.slotIndex);
            } finally {
                this._ccProcessingSkillQueue = false;
                this._ccQueuedSkillTargetOverride = null;
            }
            if (activated) {
                this._skillCommandQueue.shift();
                command.state = "DONE";
                this._pendingSkillUnit = null;
                this._pendingSkillSlot = 0;
                this.syncPendingSkillQueueTarget();
                this._skillQueueSignature = "";
                this.refreshSkillQueueDisplay(true);
                return true;
            }
            const retryReason = this.skillCommandWaitReason(command, config);
            command.state = retryReason;
            if (retryReason === "READY") {
                // A false activation result can occur during a one-frame
                // transition (e.g. target / action state updated by a plugin
                // later in this frame). Keep the command for a few more ticks
                // instead of silently dropping it on the first rejection.
                command.activationRetryCount =
                    Math.max(0, Math.floor(Number(command.activationRetryCount) || 0)) + 1;
                if (command.activationRetryCount <= 6) {
                    command.state = "RETRY " + command.activationRetryCount + "/6";
                    this.syncPendingSkillQueueTarget();
                    return false;
                }
                this.removeSkillCommand(command, "QUEUED SKILL FAILED - CHECK SKILL DEFINITION / TARGET");
                return false;
            }
            if (retryReason !== "LOST" && retryReason !== "INVALID") {
                this.syncPendingSkillQueueTarget();
                return false;
            }
            this.removeSkillCommand(command, retryReason === "LOST"
                ? "QUEUED SKILL CANCELLED - MANUAL TARGET LOST"
                : "QUEUED SKILL CANCELLED - INVALID COMMAND");
            return false;
        }

        cancelSkillQueueCommand(commandIndex = 0, message = "SKILL COMMAND CANCELLED") {
            const queue = this._skillCommandQueue;
            if (!Array.isArray(queue) || !Number.isInteger(commandIndex) ||
                commandIndex < 0 || commandIndex >= queue.length) return false;
            return this.removeSkillCommand(queue[commandIndex], message);
        }

        getSkillSlotConfig(unit, slotIndex) {
            if (!unit || !Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex > 2) return null;
            const slots = Array.isArray(unit.skillSlots) ? unit.skillSlots :
                (Array.isArray(unit.skills) ? unit.skills : null);
            let config = null;
            if (slots) config = slots[slotIndex] || null;
            else if (String(unit.className || "").toUpperCase() === "ARCHER") {
                config = ARCHER_SKILL_CONFIGS[slotIndex] || null;
            } else {
                config = slotIndex === 0 ? this.skillConfig(unit.className) : null;
            }
            if (!config) return null;
            return Object.assign({}, config, {
                slotIndex,
                slot: slotIndex + 1,
                slotType: slotIndex === 2 ? "ultimate" : "normal",
                isUltimateSkill: slotIndex === 2
            });
        }

        ensureSkillCooldowns(unit) {
            if (!unit) return [0, 0, 0];
            if (!Array.isArray(unit.skillCooldowns)) {
                unit.skillCooldowns = [Math.max(0, Number(unit.skillCooldown) || 0), 0, 0];
            }
            while (unit.skillCooldowns.length < 3) unit.skillCooldowns.push(0);
            for (let i = 0; i < 3; i++) {
                unit.skillCooldowns[i] = Math.max(0, Number(unit.skillCooldowns[i]) || 0);
            }
            unit.skillCooldown = unit.skillCooldowns[0];
            return unit.skillCooldowns;
        }

        skillCooldownRemaining(unit, slotIndex = 0) {
            if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex > 2) return 0;
            return this.ensureSkillCooldowns(unit)[slotIndex] || 0;
        }

        isPassiveSkillConfig(config) {
            return !!(config && (config.passive === true || config.type === "passive" || config.active === false));
        }

        drawAllyPortrait(bitmap, unit, rect, card) {
            const faceName = unit && unit.databaseFaceName ? String(unit.databaseFaceName) : "";
            const faceIndex = Math.max(0, Math.min(7, Math.floor(Number(unit && unit.databaseFaceIndex) || 0)));
            if (faceName && typeof ImageManager !== "undefined" && typeof ImageManager.loadFace === "function") {
                const source = ImageManager.loadFace(faceName);
                if (source) {
                    const ready = typeof source.isReady === "function" ? source.isReady() :
                        !!(source.width && source.height);
                    if (!ready && !card.portraitPending && typeof source.addLoadListener === "function") {
                        card.portraitPending = true;
                        source.addLoadListener(() => {
                            card.portraitPending = false;
                            card.signature = "";
                            this.refreshSkillButtons();
                        });
                    }
                    if (ready && source.width > 0 && source.height > 0) {
                        const faceW = Math.max(1, Number(ImageManager.faceWidth) || 144);
                        const faceH = Math.max(1, Number(ImageManager.faceHeight) || 144);
                        const columns = Math.max(1, Math.floor(source.width / faceW));
                        const sx = (faceIndex % columns) * faceW;
                        const sy = Math.floor(faceIndex / columns) * faceH;
                        const scale = Math.min(rect.width / faceW, rect.height / faceH);
                        const dw = Math.max(1, Math.round(faceW * scale));
                        const dh = Math.max(1, Math.round(faceH * scale));
                        bitmap.blt(source, sx, sy, faceW, faceH,
                            rect.x + Math.floor((rect.width - dw) / 2),
                            rect.y + Math.floor((rect.height - dh) / 2), dw, dh);
                        return;
                    }
                }
            }
            // Use the configured custom portrait when the Actor has no database
            // face image. The same ImageManager cache is shared with the profile UI.
            const customFile = typeof this.characterInfoPortraitFile === "function"
                ? this.characterInfoPortraitFile(unit) : "";
            if (customFile && typeof ImageManager !== "undefined" &&
                typeof ImageManager.loadBitmap === "function") {
                const source = ImageManager.loadBitmap("img/cc/portraits/", customFile);
                if (source) {
                    const ready = typeof source.isReady === "function" ? source.isReady() :
                        !!(source.width && source.height);
                    if (!ready && !card.portraitPending && typeof source.addLoadListener === "function") {
                        card.portraitPending = true;
                        source.addLoadListener(() => {
                            card.portraitPending = false;
                            card.signature = "";
                            this.refreshSkillButtons();
                        });
                    }
                    if (ready && source.width > 0 && source.height > 0) {
                        if (typeof this.blitCharacterPortraitCover === "function") {
                            this.blitCharacterPortraitCover(bitmap, source, rect);
                        } else {
                            const scale = Math.min(rect.width / source.width, rect.height / source.height);
                            const dw = Math.max(1, Math.round(source.width * scale));
                            const dh = Math.max(1, Math.round(source.height * scale));
                            bitmap.blt(source, 0, 0, source.width, source.height,
                                rect.x + Math.floor((rect.width - dw) / 2),
                                rect.y + Math.floor((rect.height - dh) / 2), dw, dh);
                        }
                        return;
                    }
                }
            }
            const colors = { WARRIOR: "#64404a", KNIGHT: "#62533b", ARCHER: "#31596d", MAGE: "#55416c" };
            bitmap.fillRect(rect.x, rect.y, rect.width, rect.height, colors[unit.className] || "#30495c");
            bitmap.fontSize = 20;
            bitmap.textColor = "#ffffff";
            bitmap.drawText(String(unit.name || "?").charAt(0), rect.x, rect.y + 11,
                rect.width, 34, "center");
        }

        drawAllyCard(card) {
            const bitmap = card.bitmap;
            const unit = card.unit;
            const w = card.rect.width, h = card.rect.height;
            bitmap.clear();
            bitmap.fillRect(0, 0, w, h, "#07131e");
            bitmap.fillRect(1, 1, w - 2, h - 2, unit && unit.alive ? "#263b4c" : "#222d37");

            if (!unit) {
                bitmap.fillRect(8, 7, 48, 58, "#172635");
                bitmap.fontSize = 21;
                bitmap.textColor = "#8fa5b5";
                bitmap.drawText("+", 8, 20, 48, 30, "center");
                bitmap.fontSize = 10;
                bitmap.drawText("EMPTY SLOT", 62, 15, w - 70, 20, "left");
                bitmap.fontSize = 9;
                bitmap.textColor = "#718695";
                bitmap.drawText("AVAILABLE", 62, 35, w - 70, 16, "left");
                for (let slot = 0; slot < 3; slot++) {
                    this.drawAllySkillSlot(bitmap, card.skillRects[slot], card, null, null, slot);
                }
                return;
            }

            const selected = this._ccInfoUnit === unit || this._selectedPlayer === unit;
            const border = selected ? "#ffe28a" : "#506b7e";
            bitmap.fillRect(0, 0, w, 2, border);
            bitmap.fillRect(0, h - 2, w, 2, border);
            bitmap.fillRect(0, 0, 2, h, border);
            bitmap.fillRect(w - 2, 0, 2, h, border);
            const localPortrait = { x: 8, y: 7, width: 48, height: 58 };
            bitmap.fillRect(6, 5, 52, 62, "#101c28");
            this.drawAllyPortrait(bitmap, unit, localPortrait, card);

            bitmap.fontSize = String(unit.name || "").length > 13 ? 10 : 12;
            bitmap.textColor = "#ffffff";
            bitmap.drawText(String(unit.name || "ALLY"), 62, 7, w - 70, 18, "left");
            bitmap.fontSize = 9;
            bitmap.textColor = "#a9c2d2";
            bitmap.drawText(String(unit.className || "ALLY"), 62, 25, w - 70, 14, "left");
            bitmap.fontSize = 10;
            bitmap.textColor = "#eaf2f7";
            bitmap.drawText(`HP ${Math.max(0, Math.ceil(unit.hp))}/${Math.max(1, Math.ceil(unit.maxHp))}`,
                62, 41, w - 70, 14, "left");
            const hpRate = Math.max(0, Math.min(1, unit.hp / Math.max(1, unit.maxHp)));
            bitmap.fillRect(62, 57, w - 72, 6, "#18232d");
            bitmap.fillRect(62, 57, (w - 72) * hpRate,
                6, hpRate <= 0.25 ? "#ce6262" : "#62c184");

            const statuses = [];
            const effects = unit._ccStatusEffects || {};
            if (effects.poison && effects.poison.remaining > 0) statuses.push({ color: "#b47ce2", label: "P" });
            if (effects.burn && effects.burn.remaining > 0) statuses.push({ color: "#ed985d", label: "B" });
            if (unit.guardTimer > 0) statuses.push({ color: "#e0bd69", label: "G" });
            if (unit._ccPhysicalBarrier && Number(unit._ccPhysicalBarrier.remaining) > 0 &&
                Number(unit._ccPhysicalBarrier.amount) > 0) {
                statuses.push({ color: "#72cbe8", label: "S" });
            }
            if (unit.damageBoostTimer > 0) statuses.push({ color: "#69aee0", label: "A" });
            if (unit.autoEvading) statuses.push({ color: "#d17b7b", label: "E" });
            const buffDebuffs = unit._ccBuffDebuffs || {};
            const buffMarkers = {
                atk_up: { color: "#f08a68", label: "A+" },
                atk_down: { color: "#bc7ee8", label: "A-" },
                def_up: { color: "#68b9ed", label: "D+" },
                def_down: { color: "#e0ae58", label: "D-" },
                spd_up: { color: "#69d6a4", label: "S+" },
                spd_down: { color: "#a9b3c1", label: "S-" }
            };
            for (const [key, marker] of Object.entries(buffMarkers)) {
                if (buffDebuffs[key] && buffDebuffs[key].remaining > 0) statuses.push(marker);
            }
            let statusX = 63;
            for (const status of statuses.slice(0, 8)) {
                bitmap.fillRect(statusX, 69, 13, 11, status.color);
                bitmap.fontSize = 8;
                bitmap.textColor = "#101820";
                bitmap.drawText(status.label, statusX, 68, 13, 12, "center");
                statusX += 16;
            }
            if (statuses.length === 0) {
                bitmap.fontSize = 8;
                bitmap.textColor = "#7890a0";
                bitmap.drawText("NO ACTIVE EFFECTS", 62, 68, w - 72, 12, "left");
            }
            for (let slot = 0; slot < 3; slot++) {
                this.drawAllySkillSlot(bitmap, card.skillRects[slot], card,
                    unit, this.getSkillSlotConfig(unit, slot), slot);
            }
        }

        drawAllySkillSlot(bitmap, rect, card, unit, config, slotIndex) {
            const x = rect.x - card.rect.x;
            const y = rect.y - card.rect.y;
            const w = rect.width, h = rect.height;
            const passive = this.isPassiveSkillConfig(config);
            const isReal = !!config;
            let fill = isReal ? "#34536a" : "#1c2b38";
            if (!unit || !isReal) fill = "#1c2b38";
            else if (!unit.alive) fill = "#303943";
            else if (passive) fill = "#4a4660";
            else if (this._mana < Math.max(0, Number(config.cost) || 0)) fill = "#37414b";
            else if (this.skillCooldownRemaining(unit, slotIndex) > 0) fill = "#46505b";
            bitmap.fillRect(x, y, w, h, "#07111b");
            bitmap.fillRect(x + 1, y + 1, w - 2, h - 2, fill);
            bitmap.fillRect(x + 2, y + 2, w - 4, 2, passive ? "#c5a5e8" : (isReal ? "#8fc5df" : "#4c5b66"));
            bitmap.fontSize = 9;
            bitmap.textColor = isReal ? "#f3f7fa" : "#738390";
            const label = !isReal ? "EMPTY" : passive ? "PASSIVE" : String(config.name || `SKILL ${slotIndex + 1}`);
            bitmap.drawText(label, x + 2, y + 7, w - 4, 16, "center");
            bitmap.fontSize = 9;
            if (!isReal) {
                bitmap.textColor = "#687987";
                bitmap.drawText("—", x + 2, y + 25, w - 4, 14, "center");
            } else if (passive) {
                bitmap.textColor = "#e3d7f0";
                bitmap.drawText("ALWAYS ON", x + 2, y + 25, w - 4, 14, "center");
            } else {
                const cd = Math.max(0, Math.ceil(this.skillCooldownRemaining(unit, slotIndex) * 10) / 10);
                let state = `MANA ${Math.max(0, Math.floor(Number(config.cost) || 0))}`;
                if (!unit.alive) state = "DOWN";
                else if (cd > 0) state = `${cd.toFixed(1)}s`;
                else if (this._mana < Number(config.cost || 0)) state = "NO MANA";
                else if (!this.hasSkillTarget(unit, slotIndex)) state = "NO TARGET";
                bitmap.textColor = state === "NO MANA" || state === "NO TARGET" || state === "DOWN"
                    ? "#d18d8d" : "#c9dfeb";
                bitmap.drawText(state, x + 2, y + 25, w - 4, 14, "center");
            }
        }

        refreshSkillButtons() {
            if (!Array.isArray(this._allyCards) || this._allyCards.length === 0) return;
            for (const card of this._allyCards) {
                const unit = card.unit;
                const slots = [0, 1, 2].map(index => this.getSkillSlotConfig(unit, index));
                const skillSignature = slots.map(config => config
                    ? [config.name, config.cost, config.cooldown, config.passive, config.type].join(":")
                    : "EMPTY").join("|");
                const cooldowns = unit ? [0, 1, 2].map(index =>
                    Math.max(0, Math.ceil(this.skillCooldownRemaining(unit, index) * 10) / 10)) : [0, 0, 0];
                const effects = unit && unit._ccStatusEffects || {};
                const isSelected = !!unit &&
                    (this._selectedPlayer === unit || this._ccInfoUnit === unit);
                const buffSignature = unit && unit._ccBuffDebuffs
                    ? Object.keys(unit._ccBuffDebuffs).sort().map(key => {
                        const effect = unit._ccBuffDebuffs[key];
                        return effect && effect.remaining > 0
                            ? `${key}:${Math.ceil(effect.remaining * 10)}` : "";
                    }).join(",")
                    : "";
                const signature = !unit ? "EMPTY" : [
                    unit.name, unit.className, unit.alive, isSelected,
                    Math.ceil(unit.hp), Math.ceil(unit.maxHp),
                    Number(unit.guardTimer || 0).toFixed(1),
                    unit._ccPhysicalBarrier
                        ? Number(unit._ccPhysicalBarrier.amount || 0).toFixed(1) + ":" +
                          Number(unit._ccPhysicalBarrier.remaining || 0).toFixed(1) : "",
                    Number(unit.damageBoostTimer || 0).toFixed(1),
                    unit.autoEvading, skillSignature, cooldowns.join(","), this._mana, buffSignature,
                    effects.poison && effects.poison.remaining > 0 ? Math.ceil(effects.poison.remaining) : 0,
                    effects.burn && effects.burn.remaining > 0 ? Math.ceil(effects.burn.remaining) : 0
                ].join(":");
                if (signature === card.signature) continue;
                card.signature = signature;
                this.drawAllyCard(card);
                for (let slot = 0; slot < 3; slot++) {
                    const entry = this._skillButtons[card.index * 3 + slot];
                    if (entry) {
                        entry.unit = unit;
                        entry.config = slots[slot];
                    }
                }
            }
            this._skillUiSignature = this._allyCards.map(card => card.signature).join("|");
        }

        updateSkillButtonPointerInput() {
            if (TouchInput.isTriggered()) {
                const entry = this._skillButtons.find(item =>
                    this.pointInRect(TouchInput.x, TouchInput.y, item.rect));
                if (entry) {
                    this._skillPointerPress = { entry, elapsed: 0, preview: false };
                    return true;
                }
            }
            const press = this._skillPointerPress;
            if (!press) return false;
            if (TouchInput.isPressed()) {
                if (!this.pointInRect(TouchInput.x, TouchInput.y, press.entry.rect)) {
                    this.hideSkillPreview();
                    this._skillPointerPress = null;
                    return true;
                }
                press.elapsed += 1 / 60;
                if (!press.preview && press.elapsed >= 0.45) {
                    this.showSkillPreview(press.entry);
                    press.preview = true;
                }
                return true;
            }
            if (TouchInput.isReleased()) {
                this._skillPointerPress = null;
                if (press.preview) {
                    this.hideSkillPreview();
                } else if (this.pointInRect(TouchInput.x, TouchInput.y, press.entry.rect)) {
                    const config = this.getSkillSlotConfig(press.entry.unit, press.entry.slotIndex);
                    if (!config) this.showStatusMessage("EMPTY SKILL SLOT");
                    else if (this.isPassiveSkillConfig(config)) this.showStatusMessage("PASSIVE SKILL - ALWAYS ACTIVE");
                    else this.beginSkillTargeting(press.entry.unit, press.entry.slotIndex);
                }
                return true;
            }
            return false;
        }

        skillPreviewSummary(unit, config, slotIndex = 0) {
            if (!unit || !config) return {
                description: "No skill is assigned to this slot.",
                result: "EMPTY SLOT",
                footer: "PREVIEW ONLY · NO RESOURCE SPENT"
            };
            if (this.isPassiveSkillConfig(config)) return {
                description: config.description || "This effect is always active and cannot be manually activated.",
                result: "PASSIVE · NO MANA COST",
                footer: "ALWAYS ACTIVE · CANNOT BE CLICK-ACTIVATED"
            };
            const cost = Math.max(0, Math.floor(Number(config.cost) || 0));
            const cooldown = Math.max(0, Number(config.cooldown) || 0);
            const footer = `MANA ${this._mana}/${this._manaMax} · COST ${cost} · CD ${cooldown}s`;
            if (unit.className === "WARRIOR") {
                const target = this.currentSkillTarget(unit, config);
                return { description: config.description || "A heavy single-target strike.",
                    result: target ? `ESTIMATED DAMAGE: 52 · ${target.name}` : "NO VALID ENEMY IN RANGE", footer };
            }
            if (unit.className === "ARCHER") {
                const key = String(config.legacyBattleKey || config.effect || "");
                if (key === "archerVolley" || config.targetType === "self") {
                    return {
                        description: config.description || "Raises own Physical Attack and Physical Crit Rate.",
                        result: "SELF · PHYSICAL ATK UP + PHYSICAL CRIT RATE UP",
                        footer: (config.slotType === "ultimate" ? "ULTIMATE · " : "NORMAL · ") + footer
                    };
                }
                const targets = this.skillEffectTargets(unit, config);
                const damage = Math.max(0, Number(config.damage) || 0);
                if (key === "archerArrowStorm" || config.targetType === "singleEnemy") {
                    const target = this.currentSkillTarget(unit, config);
                    return {
                        description: config.description || "A focused physical arrow.",
                        result: target ? `ESTIMATED DAMAGE: ${damage} · ${target.name}` : "NO ENEMY IN FRONT RANGE",
                        footer: (config.slotType === "ultimate" ? "ULTIMATE · " : "NORMAL · ") + footer
                    };
                }
                return {
                    description: config.description || "Damages every enemy in front range.",
                    result: targets.length ? `${damage} DAMAGE × ${targets.length} ENEMY(IES)` : "NO ENEMIES IN FRONT RANGE",
                    footer: (config.slotType === "ultimate" ? "ULTIMATE · " : "NORMAL · ") + footer
                };
            }
            if (config.targetType === "singleAlly") {
                const target = this.currentSkillTarget(unit, config);
                const healEffect = Array.isArray(config.effects)
                    ? config.effects.find(effect => effect && effect.type === "heal") : null;
                if (healEffect) {
                    if (!target) return {
                        description: config.description || "Restores HP to the living ally with the lowest HP percentage.",
                        result: "NO LIVING ALLY", footer
                    };
                    const currentHp = Number(target.hp);
                    const maximumHp = Number(target.maxHp);
                    if (Number.isFinite(currentHp) && Number.isFinite(maximumHp) &&
                        maximumHp > 0 && currentHp >= maximumHp) return {
                        description: config.description || "Restores HP to the living ally with the lowest HP percentage.",
                        result: "NO ALLY NEEDS HEALING", footer
                    };
                    const combatApi = window.CC_BuffDebuff;
                    if (!combatApi || typeof combatApi.getEffectiveActorAttack !== "function") return {
                        description: config.description || "Restores HP using the source Actor Effective ATK.",
                        result: "HEAL API NOT READY · CHECK PLUGIN #8", footer
                    };
                    const power = healEffect.power || {};
                    const effectiveAtk = Number(combatApi.getEffectiveActorAttack(unit));
                    const level = Math.max(1, Math.min(5, Math.floor(Number(config.skillLevel) || 1)));
                    const levelFactor = power.skillLevelScaling === false ? 1 : 1 + (level - 1) * 0.10;
                    const atkMultiplier = Number(power.atkMultiplier);
                    const flatPower = Number(power.flatPower);
                    if (!Number.isFinite(effectiveAtk) || effectiveAtk < 0 ||
                        !Number.isFinite(atkMultiplier) || atkMultiplier < 0 ||
                        !Number.isFinite(flatPower) || flatPower < 0 ||
                        !Number.isFinite(currentHp) || !Number.isFinite(maximumHp) || maximumHp <= 0) return {
                        description: config.description || "Restores HP using the source Actor Effective ATK.",
                        result: "HEAL FORMULA NOT READY · CHECK ATK DATA", footer
                    };
                    const expected = Math.max(1, Math.floor((effectiveAtk * atkMultiplier + flatPower) * levelFactor));
                    const actual = Math.min(expected, Math.max(0, maximumHp - currentHp));
                    return {
                        description: config.description || "Restores HP to the living ally with the lowest HP percentage.",
                        result: "EXPECTED HEAL: " + actual + " HP · " + String(target.name || "ALLY"), footer
                    };
                }
                return {
                    description: config.description || "Automatically selects the living ally with the lowest HP percentage.",
                    result: target ? "LOWEST HP: " + target.name : "NO LIVING ALLY",
                    footer
                };
            }
            return { description: config.description || "Skill effect preview.",
                result: "TARGET-DEPENDENT", footer };
        }

        showSkillPreview(entry) {
            if (!this._skillPreviewBitmap || !entry) return;
            const config = this.getSkillSlotConfig(entry.unit, entry.slotIndex);
            const summary = this.skillPreviewSummary(entry.unit, config, entry.slotIndex);
            const bitmap = this._skillPreviewBitmap;
            bitmap.clear();
            bitmap.fillRect(0, 0, 258, 116, "#07121e");
            bitmap.fillRect(2, 2, 254, 112, "#263e50");
            bitmap.fillRect(2, 2, 254, 3, "#9ec8df");
            bitmap.fontSize = 13;
            bitmap.textColor = "#ffffff";
            bitmap.drawText(config ? String(config.name || "SKILL") : "EMPTY SKILL SLOT",
                10, 7, 238, 18, "left");
            bitmap.fontSize = 10;
            bitmap.textColor = "#c8d9e4";
            const descriptionWords = String(summary.description || "").split(/\s+/);
            const descriptionLines = [];
            let descriptionLine = "";
            for (const word of descriptionWords) {
                const candidate = descriptionLine ? `${descriptionLine} ${word}` : word;
                const measured = typeof bitmap.measureTextWidth === "function"
                    ? bitmap.measureTextWidth(candidate) : candidate.length * 5.5;
                if (descriptionLine && measured > 238) {
                    descriptionLines.push(descriptionLine);
                    descriptionLine = word;
                } else {
                    descriptionLine = candidate;
                }
            }
            if (descriptionLine) descriptionLines.push(descriptionLine);
            const visibleDescription = descriptionLines.slice(0, 2);
            if (descriptionLines.length > 2 && visibleDescription.length > 0) {
                visibleDescription[1] = `${visibleDescription[1]}…`;
            }
            visibleDescription.forEach((line, index) =>
                bitmap.drawText(line, 10, 28 + index * 14, 238, 15, "left")
            );
            bitmap.fontSize = 11;
            bitmap.textColor = "#ffe4a0";
            bitmap.drawText(summary.result, 10, 58, 238, 18, "left");
            bitmap.fontSize = 10;
            bitmap.textColor = "#a9c2d2";
            bitmap.drawText(summary.footer || "PREVIEW ONLY · NO RESOURCE SPENT",
                10, 84, 238, 18, "left");
            const card = entry.card;
            const x = Math.max(6, Math.min(Graphics.width - 264,
                card.rect.x + Math.floor((card.rect.width - 258) / 2)));
            this._skillPreviewSprite.x = x;
            this._skillPreviewSprite.y = Math.max(96, this._allyPanelRect.y - 122);
            this._skillPreviewSprite.visible = true;
        }

        hideSkillPreview() {
            if (this._skillPreviewSprite) this._skillPreviewSprite.visible = false;
        }

        skillConfig(className) {
            const configs = {
                WARRIOR: { name: "POWER SLASH", cost: 1, cooldown: 7, color: "#a94c56",
                    targetType: "singleEnemy", effect: "warriorPowerSlash",
                    description: "A heavy strike against one enemy." }
            };
            const role = String(className || "").toUpperCase();
            return role === "ARCHER" ? ARCHER_SKILL_CONFIGS[0] : (configs[role] || null);
        }

        getManaTotal() {
            return this._mana;
        }

        gainMana(amount = 1) {
            const requested = Math.max(0, Math.floor(Number(amount) || 0));
            const gained = Math.min(requested, this._manaMax - this._mana);
            if (gained > 0) {
                this._mana += gained;
                this.showStatusMessage(`MANA +${gained}  (${this._mana}/${this._manaMax})`);
                this._skillUiSignature = "";
            }
            return gained;
        }

        spendMana(amount = 1) {
            const cost = Math.max(0, Math.floor(Number(amount) || 0));
            if (this._mana < cost) return false;
            this._mana -= cost;
            this._skillUiSignature = "";
            return true;
        }

        hasSkillTarget(unit, skillSlot = 0) {
            if (!unit || !unit.alive) return false;
            const config = this.getSkillSlotConfig(unit, skillSlot);
            if (!config) return false;
            if (config.targetType === "self" || config.targetType === "allAllies") return true;
            const target = this.currentSkillTarget(unit, config);
            return !!target;
        }

        updateSkillTimers(dt) {
            for (const unit of this._players) {
                const cooldowns = this.ensureSkillCooldowns(unit);
                let cooldownExpired = false;
                for (let i = 0; i < 3; i++) {
                    const previousCooldown = cooldowns[i];
                    cooldowns[i] = Math.max(0, previousCooldown - dt);
                    if (previousCooldown > 0 && cooldowns[i] === 0) cooldownExpired = true;
                }
                unit.skillCooldown = cooldowns[0];
                const previousGuard = unit.guardTimer;
                const previousBoost = unit.damageBoostTimer;
                let barrierExpired = false;
                unit.guardTimer = Math.max(0, unit.guardTimer - dt);
                unit.damageBoostTimer = Math.max(0, unit.damageBoostTimer - dt);
                const barrier = unit._ccPhysicalBarrier;
                if (barrier) {
                    barrier.remaining = Math.max(0, Number(barrier.remaining) - dt);
                    if (barrier.remaining <= 0 || Number(barrier.amount) <= 0) {
                        unit._ccPhysicalBarrier = null;
                        barrierExpired = true;
                    }
                }
                if (cooldownExpired || barrierExpired ||
                    (previousGuard > 0 && unit.guardTimer === 0) ||
                    (previousBoost > 0 && unit.damageBoostTimer === 0)) {
                    if (unit.alive && unit.sprite) this.refreshUnitSprite(unit, true);
                }
            }
        }

        compareEnemyTargetPriority(a, b, originX = null, originY = null) {
            if (a === b) return 0;
            if (!a) return 1;
            if (!b) return -1;
            // The enemy furthest forward toward the allied base is the normal
            // first target; large footprints use their actual leading edge.
            const frontA = this.enemyFrontEdge(a);
            const frontB = this.enemyFrontEdge(b);
            if (Number.isFinite(frontA) && Number.isFinite(frontB) &&
                Math.abs(frontA - frontB) > 0.5) return frontB - frontA;
            // Distance breaks effectively equal forward-position ties.
            if (Number.isFinite(originX) && Number.isFinite(originY)) {
                const distanceA = this.enemyDistanceToPosition(a, originX, originY);
                const distanceB = this.enemyDistanceToPosition(b, originX, originY);
                if (Math.abs(distanceA - distanceB) > 0.5) return distanceA - distanceB;
            }
            const indexA = Array.isArray(this._enemies) ? this._enemies.indexOf(a) : -1;
            const indexB = Array.isArray(this._enemies) ? this._enemies.indexOf(b) : -1;
            return indexA - indexB;
        }

        enemiesInPlayerRange(unit, ignoreManualTarget = false) {
            const candidates = unit && unit.manualTargetEnemy && !ignoreManualTarget
                ? [unit.manualTargetEnemy]
                : this._enemies;
            return candidates
                .filter(enemy => enemy && enemy.active && enemy.alive && !enemy.isEntering &&
                    this.canPlayerTargetEnemyFromLane(unit, enemy, unit.lane))
                .filter(enemy =>
                    this.playerAttackDistanceToEnemy(enemy, unit) <= this.playerStrikeRangePx(unit)
                )
                .sort((a, b) => this.compareEnemyTargetPriority(a, b, unit.x, unit.y));
        }

        performPlayerBasicAttack(player, enemy, amount) {
            // Extension point for class-specific basic-attack visuals. The
            // default path preserves the existing immediate-damage behavior.
            return this.damageEnemy(enemy, amount);
        }

        damageEnemy(enemy, amount) {
            // A boss is visually present during its entrance animation, but it
            // does not become a combat target until the full footprint arrives.
            if (!enemy || !enemy.active || !enemy.alive || enemy.isEntering) return false;
            enemy.hp = Math.max(0, enemy.hp - Math.max(0, amount));
            if (enemy.hp <= 0) {
                enemy.alive = false;
                for (const player of this._players) {
                    if (player.manualTargetEnemy === enemy) {
                        this.handleManualPursuitTargetLoss(player, enemy);
                    }
                }
                this._kills++;
                if (enemy.sprite) {
                    this.removeChild(enemy.sprite);
                    enemy.sprite = null;
                }
                this.gainMana(1);
            } else {
                this.refreshUnitSprite(enemy, false);
            }
            return true;
        }

        healPopupPointFor(player) {
            const animationApi = window.CC_ActorAnimation;
            if (animationApi && typeof animationApi.visibleArtBoundsForUnit === "function") {
                const visibleBounds = animationApi.visibleArtBoundsForUnit(player);
                const left = Number(visibleBounds && visibleBounds.x);
                const top = Number(visibleBounds && visibleBounds.y);
                const width = Number(visibleBounds && visibleBounds.width);
                const height = Number(visibleBounds && visibleBounds.height);
                const x = left + width * 0.5;
                const y = top + 28;
                if ([x, y, width, height].every(Number.isFinite) &&
                    width > 0 && height > 0) return { x, y };
            }

            const animation = player && player._ccActorAnimation;
            const art = animation && animation.art;
            if (art && art.visible !== false) {
                // Animated Actors are rendered by a separate PIXI sprite; the
                // unit.sprite belongs to the compact party card and is not the
                // character's visible battlefield artwork.
                if (typeof art.getBounds === "function") {
                    try {
                        const bounds = art.getBounds();
                        const width = Number(bounds && bounds.width);
                        const height = Number(bounds && bounds.height);
                        const x = Number(bounds && bounds.x) + width * 0.5;
                        const y = Number(bounds && bounds.y) + 28;
                        if ([x, y, width, height].every(Number.isFinite) &&
                            width > 0 && height > 0) return { x, y };
                    } catch (error) {
                        // Fall through to the sprite-local anchor calculation.
                    }
                }
                const artX = Number(art.x);
                const artY = Number(art.y);
                const artWidth = Math.abs(Number(art.width));
                const artHeight = Math.abs(Number(art.height));
                const rawAnchorX = Number(art.anchor && art.anchor.x);
                const rawAnchorY = Number(art.anchor && art.anchor.y);
                const anchorX = Number.isFinite(rawAnchorX) ? rawAnchorX : 0.5;
                const anchorY = Number.isFinite(rawAnchorY) ? rawAnchorY : 1;
                const x = artX + artWidth * (0.5 - anchorX);
                const y = artY - artHeight * anchorY + 28;
                if ([x, y, artWidth, artHeight].every(Number.isFinite) &&
                    artWidth > 0 && artHeight > 0) return { x, y };
            }
            // Fallback for Actors without a loaded custom animation sprite.
            return typeof this.damagePopupPointFor === "function"
                ? this.damagePopupPointFor(player) : null;
        }

        healPlayer(player, amount, source = null) {
            if (!player || !Array.isArray(this._players) ||
                !this._players.includes(player) ||
                player.alive !== true || player.isEntering === true) return 0;
            const maximumHp = Number(player.maxHp);
            const currentHp = Number(player.hp);
            const requested = Math.floor(Number(amount));
            if (!Number.isFinite(maximumHp) || maximumHp <= 0 ||
                !Number.isFinite(currentHp) || currentHp < 0 ||
                !Number.isFinite(requested) || requested <= 0) return 0;
            const restored = Math.max(0, Math.min(requested, maximumHp - currentHp));
            if (restored <= 0) return 0;

            player.hp = Math.min(maximumHp, currentHp + restored);
            if (typeof this.refreshUnitSprite === "function" && player.sprite) {
                this.refreshUnitSprite(player, true);
            }
            if (this._ccInfoPanelOpen && this._ccInfoUnit === player &&
                typeof this.refreshCharacterInfoPanel === "function") {
                this._ccInfoSignature = "";
                this.refreshCharacterInfoPanel(true);
            }
            if (typeof this.createDamagePopup === "function") {
                if (!Array.isArray(this._ccPendingHealPopups)) {
                    this._ccPendingHealPopups = [];
                }
                this._ccPendingHealPopups.push({
                    target: player,
                    source,
                    amount: restored,
                    fallbackRemainingTicks: 120
                });
            }
            return restored;
        }

        updateDeferredHealPopups() {
            const queue = this._ccPendingHealPopups;
            if (!Array.isArray(queue) || queue.length === 0) return;
            if (this._result) {
                queue.length = 0;
                return;
            }
            for (let i = queue.length - 1; i >= 0; i--) {
                const entry = queue[i];
                if (!entry || !entry.target) {
                    queue.splice(i, 1);
                    continue;
                }
                entry.fallbackRemainingTicks = Math.max(0,
                    Math.floor(Number(entry.fallbackRemainingTicks) || 0) - 1);
                if (entry.fallbackRemainingTicks > 0) continue;
                queue.splice(i, 1);
                if (Array.isArray(this._players) && this._players.includes(entry.target) &&
                    typeof this.createDamagePopup === "function") {
                    const point = typeof this.healPopupPointFor === "function"
                        ? this.healPopupPointFor(entry.target) : null;
                    this.createDamagePopup(
                        entry.target, entry.amount, "heal", "HEAL", null, null, point
                    );
                }
            }
        }

        isLowestHpAllySkill(config) {
            const definition = config && config.definition;
            const targeting = definition && definition.targeting;
            const primary = targeting && targeting.primaryTarget;
            return !!(config && config.targetType === "singleAlly" &&
                primary && primary.mode === "lowestHpAlly");
        }

        lowestHpAllyTarget() {
            if (!Array.isArray(this._players)) return null;
            let best = null;
            let bestHpRate = Infinity;
            for (const ally of this._players) {
                if (!ally || ally.alive !== true || ally.isEntering === true) continue;
                const hp = Number(ally.hp);
                const maxHp = Number(ally.maxHp);
                if (!Number.isFinite(hp) || !Number.isFinite(maxHp) || maxHp <= 0) continue;
                const hpRate = Math.max(0, Math.min(1, hp / maxHp));
                // Compare current HP percentage. Strict comparison preserves
                // deployed-party order when two allies have the same ratio.
                if (hpRate < bestHpRate) {
                    best = ally;
                    bestHpRate = hpRate;
                }
            }
            return best;
        }

        skillTargets(unit, config = this.skillConfig(unit && unit.className)) {
            if (!unit || !unit.alive || !config) return [];
            switch (config.targetType) {
                case "self": return [unit];
                case "singleAlly": return this.isLowestHpAllySkill(config)
                    ? [this.lowestHpAllyTarget()].filter(Boolean)
                    : this._players.filter(player => player.alive);
                case "allAllies": return this._players.filter(player => player.alive);
                case "singleEnemy":
                case "multipleEnemies": return this.enemiesInPlayerRange(unit);
                default: return [];
            }
        }

        skillEnemyCandidates(unit) {
            const assigned = unit && unit.manualTargetEnemy
                ? this.enemiesInPlayerRange(unit)
                : [];
            // A manual focus order takes priority while it remains attackable.
            // If it is temporarily invalid/out of range, normal auto-targeting
            // may still acquire another enemy and release a queued skill.
            return assigned.length > 0 ? assigned : this.enemiesInPlayerRange(unit, true);
        }

        currentSkillTarget(unit, config = this.skillConfig(unit && unit.className)) {
            if (!unit || !unit.alive || !config) return null;
            switch (config.targetType) {
                case "self": return unit;
                case "singleEnemy":
                case "multipleEnemies": return this.skillEnemyCandidates(unit)[0] || null;
                // Lowest-HP ally support targeting is resolved automatically.
                case "singleAlly": return this.isLowestHpAllySkill(config)
                    ? this.lowestHpAllyTarget() : null;
                case "allAllies": return this._players.some(player => player.alive) ? this._players.filter(player => player.alive) : null;
                default: return null;
            }
        }

        skillEffectTargets(unit, config, chosenTarget = null) {
            if (!unit || !config || !unit.alive) return [];
            if (config.targetType === "singleAlly") {
                const target = this.isLowestHpAllySkill(config)
                    ? this.lowestHpAllyTarget() : chosenTarget;
                return target && Array.isArray(this._players) &&
                    this._players.includes(target) && target.alive &&
                    !target.isEntering ? [target] : [];
            }
            if (unit.className === "ARCHER") {
                const candidates = this.skillEnemyCandidates(unit);
                const queuedTargetValid = this._ccProcessingSkillQueue &&
                    this._ccQueuedSkillTargetOverride === chosenTarget && chosenTarget &&
                    typeof this.enemiesInPlayerRange === "function" &&
                    this.enemiesInPlayerRange(unit, true).includes(chosenTarget);
                const primary = chosenTarget && (candidates.includes(chosenTarget) || queuedTargetValid)
                    ? chosenTarget : this.currentSkillTarget(unit, config);
                if (config.effect === "archerVolley" || config.targetType === "self") return [unit];
                if (config.effect === "archerArrowStorm") return primary ? [primary] : [];
                if (config.effect === "archerPiercingShot") {
                    return typeof this.enemiesInPlayerRange === "function"
                        ? this.enemiesInPlayerRange(unit, true) : candidates;
                }
                return candidates;
            }
            if (unit.className === "MAGE") {
                const primary = chosenTarget || this.currentSkillTarget(unit, config);
                if (!primary || Array.isArray(primary)) return [];
                // Preserve the original 0.9.9.10 Mage Nova target geometry.
                return this._enemies.filter(enemy => enemy && enemy.active && enemy.alive &&
                    !enemy.isEntering && this.enemyAreaDistance(enemy, primary) <= 125);
            }
            if (unit.className === "WARRIOR") {
                const primary = chosenTarget || this.currentSkillTarget(unit, config);
                return primary && !Array.isArray(primary) ? [primary] : [];
            }
            return this.skillEnemyCandidates(unit);
        }

        tryResolvePendingSkill() {
            return this.updateSkillCommandQueue();
        }

        beginSkillTargeting(unit, skillSlot = 0) {
            if (this._result || !unit || !unit.alive ||
                !Array.isArray(this._players) || !this._players.includes(unit)) return false;
            if (!Number.isInteger(skillSlot) || skillSlot < 0 || skillSlot > 2) return false;
            const config = this.getSkillSlotConfig(unit, skillSlot);
            if (!config) return false;
            if (this.isPassiveSkillConfig(config)) {
                this.showStatusMessage("PASSIVE SKILLS CANNOT BE ACTIVATED MANUALLY");
                return false;
            }
            const queue = this._skillCommandQueue;
            if (queue.length >= 6) {
                this.showStatusMessage("SKILL QUEUE FULL (MAX 6 COMMANDS)");
                return false;
            }
            const needsEnemyTarget = config.targetType === "singleEnemy" || config.targetType === "multipleEnemies";
            const explicitManualTarget = needsEnemyTarget && unit.manualTargetEnemy &&
                Array.isArray(this._enemies) && this._enemies.includes(unit.manualTargetEnemy) &&
                unit.manualTargetEnemy.active && unit.manualTargetEnemy.alive &&
                !unit.manualTargetEnemy.isEntering ? unit.manualTargetEnemy : null;
            const autoAllyTarget = this.isLowestHpAllySkill(config)
                ? this.lowestHpAllyTarget() : null;
            const currentTarget = needsEnemyTarget
                ? (explicitManualTarget || this.currentSkillTarget(unit, config))
                : autoAllyTarget;
            const lockedTarget = autoAllyTarget && Array.isArray(this._players) &&
                this._players.includes(autoAllyTarget)
                ? autoAllyTarget
                : (currentTarget && !Array.isArray(currentTarget) &&
                    Array.isArray(this._enemies) && this._enemies.includes(currentTarget)
                    ? currentTarget : null);
            const command = {
                id: ++this._skillCommandSequence,
                unit,
                actorId: Math.max(0, Math.floor(Number(unit.databaseActorId) || 0)),
                slotIndex: skillSlot,
                skillId: Math.max(0, Math.floor(Number(config.skillId) || 0)),
                target: lockedTarget,
                targetLocked: !!lockedTarget,
                targetMode: lockedTarget && lockedTarget === explicitManualTarget ? "manual" : "auto",
                activationRetryCount: 0,
                state: "QUEUED"
            };
            queue.push(command);
            this.syncPendingSkillQueueTarget();
            this._skillQueueSignature = "";
            this.refreshSkillQueueDisplay(true);
            this.showStatusMessage(String(unit.name || "ALLY") + ": " +
                String(config.name || "SKILL") + " QUEUED");
            return true;
        }

        cancelSkillTargeting(message = "SKILL COMMAND CANCELLED") {
            if (Array.isArray(this._skillCommandQueue) && this._skillCommandQueue.length > 0) {
                return this.cancelSkillQueueCommand(0, message);
            }
            if (!this._pendingSkillUnit) return false;
            this._pendingSkillUnit = null;
            this._pendingSkillSlot = 0;
            if (this._targetBitmap) this._targetBitmap.clear();
            if (this._targetSprite) this._targetSprite.visible = false;
            this.showStatusMessage(message);
            return true;
        }

        refreshTargetHighlights() {
            if (!this._targetBitmap || !this._pendingSkillUnit) return;
            const unit = this._pendingSkillUnit;
            const skillSlot = Number.isInteger(this._pendingSkillSlot) ? this._pendingSkillSlot : 0;
            const config = this.getSkillSlotConfig(unit, skillSlot);
            const targets = this.skillTargets(unit, config);
            this._targetBitmap.clear();
            this._targetSprite.visible = true;
            for (const target of targets) {
                const isEnemy = target !== unit && this._enemies.includes(target);
                const w = isEnemy ? Math.max(34, this.enemyWidthPx(target) * 0.50) : 48;
                const h = isEnemy ? Math.max(28, this.enemyHeightPx(target) * 0.50) : 38;
                this._targetBitmap.fillRect(target.x - w, target.y - h, w * 2, 3, "#ffe28a");
                this._targetBitmap.fillRect(target.x - w, target.y + h - 3, w * 2, 3, "#ffe28a");
                this._targetBitmap.fillRect(target.x - w, target.y - h, 3, h * 2, "#ffe28a");
                this._targetBitmap.fillRect(target.x + w - 3, target.y - h, 3, h * 2, "#ffe28a");
            }
        }

        resolvePendingSkillTarget(target) {
            const command = Array.isArray(this._skillCommandQueue) ? this._skillCommandQueue[0] : null;
            if (!command || command.unit !== this._pendingSkillUnit) return false;
            const unit = command.unit;
            const config = this.getSkillSlotConfig(unit, command.slotIndex);
            const singleAlly = !!(config && config.targetType === "singleAlly");
            const validAlly = singleAlly && Array.isArray(this._players) &&
                this._players.includes(target) && target.alive && !target.isEntering;
            const validEnemy = !!(config &&
                (config.targetType === "singleEnemy" || config.targetType === "multipleEnemies") &&
                Array.isArray(this._enemies) && this._enemies.includes(target) &&
                target.active && target.alive && !target.isEntering);
            if (!validAlly && !validEnemy) {
                this.showStatusMessage(singleAlly
                    ? "INVALID TARGET - CHOOSE A LIVING ALLY"
                    : "INVALID TARGET - CHOOSE A VALID ENEMY");
                return true;
            }
            command.target = target;
            command.targetLocked = true;
            if (singleAlly) command.targetMode = "manual";
            command.state = "RANGE";
            this.syncPendingSkillQueueTarget();
            this.updateSkillCommandQueue();
            this._skillQueueSignature = "";
            this.refreshSkillQueueDisplay(true);
            return true;
        }

        activateSkill(unit, chosenTarget = null, skillSlot = 0) {
            if (this._result || !unit || !unit.alive) return false;
            if (!Number.isInteger(skillSlot) || skillSlot < 0 || skillSlot > 2) return false;
            if (!this._ccProcessingSkillQueue && Array.isArray(this._skillCommandQueue) &&
                this._skillCommandQueue.some(command => command && command.unit === unit && command.slotIndex === skillSlot)) return false;
            if (this.isPlayerActionLocked(unit)) return false;
            const config = this.getSkillSlotConfig(unit, skillSlot);
            if (!config || this.isPassiveSkillConfig(config)) return false;

            // A configured database Actor may execute only the Skill ID assigned
            // to this exact fixed slot. This catches stale plugin files, off-by-one
            // callers and mismatched Actor / Class fallback configs before any
            // targeting, Mana spend, animation or cooldown can occur.
            const databaseActorId = Math.max(0, Math.floor(Number(unit.databaseActorId) || 0));
            const registry = window.CC_CharacterRegistry;
            if (databaseActorId > 0 && registry &&
                typeof registry.getActor === "function") {
                let actorRecord = null;
                try {
                    actorRecord = registry.getActor(databaseActorId);
                } catch (error) {
                    console.warn("[CC_Prototype] Could not verify Actor Skill Slot identity.", error);
                }
                if (actorRecord && Array.isArray(actorRecord.activeSkillIds)) {
                    const expectedSkillId = Math.max(0,
                        Math.floor(Number(actorRecord.activeSkillIds[skillSlot]) || 0));
                    const actualSkillId = Math.max(0,
                        Math.floor(Number(config.skillId) || 0));
                    const configSlotMatches = !Number.isInteger(config.slotIndex) ||
                        config.slotIndex === skillSlot;
                    if (expectedSkillId <= 0 || expectedSkillId !== actualSkillId || !configSlotMatches) {
                        const diagnostic = "SKILL SLOT MISMATCH · SLOT " + (skillSlot + 1) +
                            " EXPECTS " + (expectedSkillId || "EMPTY") +
                            " / RECEIVED " + (actualSkillId || "UNKNOWN");
                        this.showStatusMessage(diagnostic);
                        console.error("[CC_Prototype] " + diagnostic, {
                            actorId: databaseActorId,
                            requestedSlotIndex: skillSlot,
                            configSlotIndex: config.slotIndex,
                            expectedSkillId,
                            actualSkillId,
                            skillName: config.name || ""
                        });
                        return false;
                    }
                }
            }
            if (Number.isInteger(config.slotIndex) && config.slotIndex !== skillSlot) {
                this.showStatusMessage("SKILL SLOT MISMATCH · ACTION CANCELLED");
                console.error("[CC_Prototype] Skill config slot does not match activation slot.", {
                    actorId: databaseActorId,
                    requestedSlotIndex: skillSlot,
                    configSlotIndex: config.slotIndex,
                    skillId: config.skillId || 0
                });
                return false;
            }
            // Offensive skills also start one-shot clips and lock movement.
            // Offensive skills remain blocked during ally-body overlap.
            // Self / single-ally support skills remain available.
            if (config.targetType !== "self" && config.targetType !== "singleAlly" &&
                this.hasOverlappingAllyBody(unit)) return false;

            const cooldown = this.skillCooldownRemaining(unit, skillSlot);
            if (cooldown > 0) {
                this.showStatusMessage(`${unit.name}: ${config.name} ON COOLDOWN`);
                return false;
            }
            if (this._mana < config.cost) {
                this.showStatusMessage(`NOT ENOUGH MANA (${this._mana}/${this._manaMax})`);
                return false;
            }

            // Validate the current target before spending mana. A valid manual
            // focus target wins; otherwise use the nearest automatic in-range target.
            const isSingleAllySkill = config.targetType === "singleAlly";
            const inRangeEnemies = this.skillEnemyCandidates(unit);
            const resolvedTarget = this.currentSkillTarget(unit, config);
            const queuedAllyTarget = isSingleAllySkill && this._ccProcessingSkillQueue &&
                this._ccQueuedSkillTargetOverride === chosenTarget && chosenTarget &&
                Array.isArray(this._players) && this._players.includes(chosenTarget) &&
                chosenTarget.alive && !chosenTarget.isEntering ? chosenTarget : null;
            const directAllyTarget = isSingleAllySkill && chosenTarget &&
                Array.isArray(this._players) && this._players.includes(chosenTarget) &&
                chosenTarget.alive && !chosenTarget.isEntering ? chosenTarget : null;
            const queuedTarget = !isSingleAllySkill && this._ccProcessingSkillQueue &&
                this._ccQueuedSkillTargetOverride === chosenTarget && chosenTarget &&
                typeof this.enemiesInPlayerRange === "function" &&
                this.enemiesInPlayerRange(unit, true).includes(chosenTarget)
                ? chosenTarget : null;
            const primaryTarget = queuedAllyTarget || directAllyTarget || queuedTarget ||
                (chosenTarget && inRangeEnemies.includes(chosenTarget)
                    ? chosenTarget
                    : (resolvedTarget && !Array.isArray(resolvedTarget) ? resolvedTarget : null));
            // Enemy queues preserve their exact locked target; singleAlly skills
            // instead validate a clicked living Actor in the deployed party.
            const queuedPrimaryValid = !!(queuedTarget && primaryTarget === queuedTarget);
            const primaryTargetValid = isSingleAllySkill
                ? !!(primaryTarget && Array.isArray(this._players) &&
                    this._players.includes(primaryTarget) && primaryTarget.alive &&
                    !primaryTarget.isEntering)
                : !!(primaryTarget && (inRangeEnemies.includes(primaryTarget) ||
                    (queuedPrimaryValid && typeof this.enemiesInPlayerRange === "function" &&
                        this.enemiesInPlayerRange(unit, true).includes(primaryTarget))));
            if (config.targetType !== "self" && config.targetType !== "allAllies" &&
                !primaryTargetValid) {
                this.showStatusMessage(`${config.name}: WAITING FOR VALID TARGET`);
                return false;
            }
            // A moving Warrior may begin an offensive skill only after the
            // locked target is already attackable from the legal front side.
            // The skill's one-shot animation then locks further movement.
            const warriorCanSkillWhileMoving =
                !(unit === this._selectedPlayer && this._isDraggingPlayer) &&
                unit.className === "WARRIOR" && unit.role === "melee" && primaryTarget &&
                primaryTargetValid &&
                this.canPlayerTargetEnemyFromLane(unit, primaryTarget, unit.lane) &&
                this.playerAttackDistanceToEnemy(primaryTarget, unit) <= this.playerStrikeRangePx(unit);
            if (this.isPlayerMoving(unit) && !warriorCanSkillWhileMoving) return false;

            // Concentration is Skill ID 162 and belongs to Reid's Slot 2.
            // Identify it by data identity, not by Combat Archetype: the Actor
            // Skill Kit is independent of Class / battlefield role.
            const normalizedSkillName = String(config.name || "")
                .replace(/[^A-Z0-9]/gi, "").toUpperCase();
            const concentrationKeys = [String(config.effect || ""),
                String(config.legacyBattleKey || "")];
            const concentrationEffects = Array.isArray(config.effects)
                ? config.effects : (config.definition && Array.isArray(config.definition.effects)
                    ? config.definition.effects : []);
            const concentrationKeysFound = new Set(concentrationEffects
                .filter(effect => effect && effect.type === "buff" &&
                    effect.targetSelector === "source")
                .map(effect => String(effect.buffKey || "")));
            const hasConcentrationBuffSignature =
                concentrationEffects.length === 2 &&
                concentrationKeysFound.size === 2 &&
                concentrationKeysFound.has("atk_up") &&
                concentrationKeysFound.has("crit_rate_up");
            const isConcentrationSkill =
                Number(config.skillId) === 162 ||
                normalizedSkillName === "CONCENTRATION" ||
                concentrationKeys.includes("archerVolley") ||
                (config.targetType === "self" && hasConcentrationBuffSignature);

            if (isConcentrationSkill) {
                const validConcentrationDefinition =
                    skillSlot === 1 &&
                    (!Number.isInteger(config.slotIndex) || config.slotIndex === 1) &&
                    Number(config.skillId) === 162 &&
                    config.targetType === "self" &&
                    config.actorOwnedDefinition === true &&
                    hasConcentrationBuffSignature &&
                    concentrationEffects.every(effect => effect && effect.type === "buff" &&
                        effect.targetSelector === "source" &&
                        ["atk_up", "crit_rate_up"].includes(String(effect.buffKey || "")));
                if (!validConcentrationDefinition ||
                    typeof this.executeActorOwnedSkillDefinition !== "function") {
                    this.showStatusMessage("CONCENTRATION BLOCKED: SKILL ID / SLOT / SELF-BUFF MISMATCH");
                    console.error("[CC_Prototype] Concentration rejected before resource use.", {
                        actorId: databaseActorId,
                        skillSlot,
                        configSlotIndex: config.slotIndex,
                        skillId: config.skillId || 0,
                        targetType: config.targetType || "",
                        actorOwnedDefinition: config.actorOwnedDefinition === true,
                        effects: concentrationEffects
                    });
                    return false;
                }
                const concentrationResult = this.executeActorOwnedSkillDefinition(
                    unit, unit, skillSlot, config
                );
                if (concentrationResult === true) return true;
                this.showStatusMessage("CONCENTRATION FAILED: SELF-BUFF NOT APPLIED");
                console.error("[CC_Prototype] Concentration executor did not apply both buffs.", {
                    actorId: databaseActorId,
                    skillSlot,
                    skillId: config.skillId
                });
                return false;
            }

            // Only the explicitly validated Break Arrow definition may use
            // the legacy core damage fallback. An unsupported Actor-owned
            // skill must never fall through into a class-based damage branch.
            const isBreakArrowFallback =
                skillSlot === 0 &&
                Number(config.skillId) === 161 &&
                config.effect === "archerArrowStorm" &&
                config.targetType === "singleEnemy";
            if (config.actorOwnedDefinition === true) {
                if (typeof this.executeActorOwnedSkillDefinition !== "function") {
                    if (!isBreakArrowFallback) return false;
                } else {
                    const executionResult = this.executeActorOwnedSkillDefinition(
                        unit, primaryTarget, skillSlot, config
                    );
                    if (executionResult === true) return true;
                    if (!isBreakArrowFallback) {
                        const healEffect = Array.isArray(config.effects)
                            ? config.effects.find(effect => effect && effect.type === "heal") : null;
                        let failureMessage = String(config.name || "SKILL") +
                            ": UNSUPPORTED ACTOR-OWNED EFFECT · NO RESOURCE SPENT";
                        let healingDiagnostics = null;
                        if (healEffect) {
                            const targetHp = Number(primaryTarget && primaryTarget.hp);
                            const targetMaxHp = Number(primaryTarget && primaryTarget.maxHp);
                            const combatApi = window.CC_BuffDebuff;
                            const effectiveAtk = combatApi && typeof combatApi.getEffectiveActorAttack === "function"
                                ? Number(combatApi.getEffectiveActorAttack(unit)) : NaN;
                            healingDiagnostics = {
                                targetName: String(primaryTarget && primaryTarget.name || ""),
                                targetHp, targetMaxHp, effectiveAtk,
                                healPlayerAvailable: typeof this.healPlayer === "function",
                                effectiveAtkApiAvailable: !!(combatApi && typeof combatApi.getEffectiveActorAttack === "function")
                            };
                            if (Number.isFinite(targetHp) && Number.isFinite(targetMaxHp) &&
                                targetMaxHp > 0 && targetHp >= targetMaxHp) {
                                failureMessage = "NO ALLY NEEDS HEALING";
                            } else if (typeof this.healPlayer !== "function" || !Number.isFinite(effectiveAtk)) {
                                failureMessage = "SAINT HEAL NOT READY · CHECK PLUGINS #1 AND #8";
                            }
                        }
                        this.showStatusMessage(failureMessage);
                        console.error("[CC_Prototype] Actor-owned skill failed closed.", {
                            actorId: databaseActorId, skillSlot, skillId: config.skillId || 0,
                            effect: config.effect || "", executorResult: executionResult,
                            healing: healingDiagnostics
                        });
                        return false;
                    }
                    // Break Arrow alone retains its validated one-target core
                    // fallback when the generic executor declines the effect.
                }
            }

            // Do not let an Archer self-target effect enter the legacy enemy
            // damage branch, even when an older / incomplete skill config loads.
            if (config.targetType === "self") {
                this.showStatusMessage("SELF-TARGET SKILL BLOCKED: NO COMPATIBLE EXECUTOR");
                return false;
            }

            if (!this.spendMana(config.cost)) return false;

            let affected = 0;
            let message = "";
            if (config.effect === "archerArrowStorm" && config.targetType === "singleEnemy") {
                // Break Arrow fallback: use only the primary target validated
                // above. Do not reacquire or substitute a different enemy here.
                const target = primaryTarget;
                const validTarget = !!(target && Array.isArray(this._enemies) &&
                    this._enemies.includes(target) && target.active && target.alive &&
                    !target.isEntering);
                const configuredDamage = Number(config.damage);
                const damage = Number.isFinite(configuredDamage) && configuredDamage > 0
                    ? configuredDamage : 52;
                if (validTarget && this.damageEnemy(target, damage) !== false) {
                    affected = 1;
                    message = String(config.name || "BREAK ARROW") + "! " +
                        String(target.name || "TARGET") + " -" + damage + " HP";
                }
            } else if (config.effect === "warriorPowerSlash" || unit.className === "WARRIOR") {
                const target = primaryTarget;
                if (target) {
                    const damage = Math.max(0, Number(config.damage) || 52);
                    this.damageEnemy(target, damage);
                    affected = 1;
                    message = `${config.name}! ${target.name} -${damage} HP`;
                }
            } else if (unit.className === "ARCHER") {
                const targets = this.skillEffectTargets(unit, config, primaryTarget);
                const damage = Math.max(0, Number(config.damage) || 0);
                for (const target of targets) this.damageEnemy(target, damage);
                affected = targets.length;
                if (config.effect === "archerVolley") {
                    message = `${config.name || "VOLLEY"}! ${affected} ENEMY(IES) HIT`;
                } else if (config.effect === "archerPiercingShot") {
                    message = targets[0] ? `${config.name || "PIERCING SHOT"}! ${targets[0].name} -${damage} HP` : `${config.name || "PIERCING SHOT"}!`;
                } else if (config.effect === "archerArrowStorm") {
                    message = `${config.name || "ARROW STORM"}! ${affected} ENEMY(IES) HIT`;
                }
            }

            if (affected <= 0) {
                // Defensive fallback. A failed effect never consumes mana or cooldown.
                this._mana = Math.min(this._manaMax, this._mana + config.cost);
                this._skillUiSignature = "";
                return false;
            }
            const cooldowns = this.ensureSkillCooldowns(unit);
            cooldowns[skillSlot] = Math.max(0, Number(config.cooldown) || 0);
            unit.skillCooldown = cooldowns[0];
            this.showStatusMessage(message);
            this._skillUiSignature = "";
            this.refreshSkillButtons();
            this.refreshHud();
            this.checkBattleResult();
            return true;
        }

        makeUnitSprite(unit, isPlayer) {
            const bitmap = new Bitmap(112, 74);
            if (isPlayer) {
                // Ally presentation is handled by the bottom control panel.
                // Keep only a lightweight ground anchor / selection frame here.

                if (unit === this._selectedPlayer) {
                    bitmap.fillRect(3, 2, 106, 3, "#ffe28a");
                    bitmap.fillRect(3, 69, 106, 3, "#ffe28a");
                    bitmap.fillRect(3, 2, 3, 70, "#ffe28a");
                    bitmap.fillRect(106, 2, 3, 70, "#ffe28a");
                }
            } else {
                const isBoss = !!unit.isBoss;
                const focusCount = this._players.filter(player =>
                    player.alive && player.manualTargetEnemy === unit).length;
                const isFocusTarget = focusCount > 0;
                const fill = isBoss ? "#63427d" : "#8c3c45";
                const titleColor = isBoss ? "#ffe3a6" : "#ffe0df";
                bitmap.fillRect(0, 0, 112, 74, "#0b1520");
                bitmap.fillRect(2, 2, 108, 70, fill);
                bitmap.fillRect(6, 5, 100, 21, isBoss ? "#30213f" : "#142635");
                if (isBoss || isFocusTarget) {
                    const outlineColor = isFocusTarget ? "#ffe28a" : "#f3d17b";
                    const outlineSize = isFocusTarget ? 4 : 3;
                    bitmap.fillRect(0, 0, 112, outlineSize, outlineColor);
                    bitmap.fillRect(0, 74 - outlineSize, 112, outlineSize, outlineColor);
                    bitmap.fillRect(0, 0, outlineSize, 74, outlineColor);
                    bitmap.fillRect(112 - outlineSize, 0, outlineSize, 74, outlineColor);
                }
                bitmap.fontSize = 17;
                bitmap.textColor = titleColor;
                bitmap.drawText(unit.name, 8, 5, 96, 20, "center");
                bitmap.fontSize = 10;
                bitmap.textColor = "#d9e6ee";
                const status = isFocusTarget ? `TARGET x${focusCount}` :
                    (isBoss ? `FOOTPRINT ${unit.footprintKey}` : "MANA +1 ON DEFEAT");
                bitmap.drawText(status, 7, 27, 98, 13, "center");
                bitmap.fontSize = 13;
                bitmap.textColor = "#ffffff";
                bitmap.drawText(`${Math.max(0, Math.ceil(unit.hp))}/${unit.maxHp}`, 4, 40, 104, 16, "center");
                bitmap.fillRect(8, 59, 96, 8, "#351f26");
                bitmap.fillRect(8, 59, 96 * Math.max(0, unit.hp / unit.maxHp), 8, "#62d18a");
            }
            const sprite = new Sprite(bitmap);
            sprite.anchor.set(0.5, 0.5);
            return sprite;
        }

        refreshUnitSprite(unit, isPlayer) {
            const old = unit.sprite;
            if (!old) return;
            const replacement = this.makeUnitSprite(unit, isPlayer);
            replacement.x = old.x;
            replacement.y = old.y;
            // Preserve formation-dependent scaling when rebuilding a unit
            // sprite after damage, Guard, or another status change.
            replacement.scale.x = old.scale ? old.scale.x : 1;
            replacement.scale.y = old.scale ? old.scale.y : 1;
            const index = this.getChildIndex(old);
            this.removeChild(old);
            this.addChildAt(replacement, Math.max(0, index));
            unit.sprite = replacement;
        }

        positionUnitSprite(unit) {
            if (!unit.sprite) return;
            if (unit.isEnemyUnit && !unit.isBoss && !this.enemyHasLargeFootprint(unit)) {
                this.positionEnemyCellSprite(unit);
                return;
            }
            unit.sprite.x = unit.x;
            unit.sprite.y = unit.y;
        }

        enemyCellColumnAtX(x) {
            const width = Math.max(1, this._layout.cellWidth || 1);
            return Math.floor((x - this._layout.left) / width);
        }

        enemyCellMembers(enemy, row = null, col = null) {
            if (!enemy || !enemy.isEnemyUnit || enemy.isBoss || this.enemyHasLargeFootprint(enemy)) return [];
            const targetRow = row == null ? (Number.isFinite(enemy.lane) ? enemy.lane : enemy.row) : row;
            const targetCol = col == null ? this.enemyCellColumnAtX(enemy.x) : col;
            return this._enemies.filter(other => other && other.isEnemyUnit && other.active && other.alive &&
                (Number.isFinite(other.lane) ? other.lane : other.row) === targetRow &&
                this.enemyOccupiesGridColumn(other, targetCol));
        }

        enemyOccupiesGridColumn(enemy, col) {
            if (!enemy || !Number.isInteger(col)) return false;
            if (!this.enemyHasLargeFootprint(enemy)) return this.enemyCellColumnAtX(enemy.x) === col;
            const cellLeft = this._layout.left + col * this._layout.cellWidth;
            const cellRight = cellLeft + this._layout.cellWidth;
            return this.enemyRearEdge(enemy) < cellRight && this.enemyFrontEdge(enemy) > cellLeft;
        }

        enemyCellOccupancyCount(row, col, except = null) {
            return this._enemies.filter(other => other && other !== except && other.isEnemyUnit &&
                other.active && other.alive &&
                this.enemyOccupiedRowBands(other).some(band => row >= band.top && row < band.top + band.rows) &&
                this.enemyOccupiesGridColumn(other, col)).length;
        }
        refreshEnemyCellVisuals() {
            for (const enemy of this._enemies) {
                if (enemy && enemy.active && enemy.alive && enemy.sprite && enemy.isEnemyUnit &&
                    !enemy.isBoss && !this.enemyHasLargeFootprint(enemy)) {
                    this.positionEnemyCellSprite(enemy);
                }
            }
        }

        positionEnemyCellSprite(enemy) {
            const sprite = enemy && enemy.sprite;
            if (!sprite) return;
            // Keep the battler artwork centered on its continuous world position.
            this.applyEnemySpriteScale(enemy);
            sprite.x = enemy.x;
            sprite.y = enemy.y;
            enemy._cellVisualSignature = null;
        }
        updatePointerInput() {
            if (this.updateSkillQueuePointerInput()) return;
            if (this.updateSkillButtonPointerInput()) return;
            if (Input.isTriggered("cancel") || TouchInput.isCancelled()) {
                if (this.cancelSkillTargeting()) return;
                this.leaveBattle();
                return;
            }

            // Keyboard shortcuts map to the four visible skill buttons in the
            // same order as the party: SERA, ROOK, MIRA, FINN.
            for (let index = 0; index < this._players.length; index++) {
                if (Input.isTriggered(SKILL_INPUTS[index])) {
                    this.beginSkillTargeting(this._players[index]);
                    return;
                }
            }

            if (TouchInput.isTriggered()) {
                const px = TouchInput.x;
                const py = TouchInput.y;
                if (this.pointInRect(px, py, this._exitRect)) {
                    this.leaveBattle();
                    return;
                }
                if (this.pointInRect(px, py, this._autoModeRect)) {
                    this.toggleAutoStrategy();
                    return;
                }
                if (this.pointInRect(px, py, this._autoBattleRect)) {
                    this.toggleAutoBattle();
                    return;
                }
                if (this.pointInRect(px, py, this._autoSkillRect)) {
                    this.toggleAutoSkill();
                    return;
                }

                if (this._allyPanelRect && this.pointInRect(px, py, this._allyPanelRect)) return;

                const hit = this._players
                    .filter(unit => {
                        const halfWidth = Math.max(40, 56 * (unit.sprite ? unit.sprite.scale.x : 1));
                        const hitsBattlefieldRoot =
                            Math.abs(px - unit.x) <= halfWidth &&
                            Math.abs(py - unit.y) <= 40;
                        // Animated artwork can be deliberately offset from the
                        // unit's fixed battlefield root during pivot calibration.
                        // Keep that visual region interactive so the player can
                        // still select and drag the character by the visible art.
                        const hitsAnimatedArtwork =
                            typeof window !== "undefined" &&
                            window.CC_ActorAnimation &&
                            typeof window.CC_ActorAnimation.containsPoint === "function" &&
                            window.CC_ActorAnimation.containsPoint(unit, px, py);
                        return unit.alive && (hitsBattlefieldRoot || hitsAnimatedArtwork);
                    })
                    .sort((a, b) => {
                        const da = Math.hypot(px - a.x, py - a.y);
                        const db = Math.hypot(px - b.x, py - b.y);
                        return da - db;
                    })[0] || null;
                const pendingCommand = this._pendingSkillUnit &&
                    Array.isArray(this._skillCommandQueue) ? this._skillCommandQueue[0] : null;
                const pendingConfig = pendingCommand && pendingCommand.unit === this._pendingSkillUnit
                    ? this.getSkillSlotConfig(pendingCommand.unit, pendingCommand.slotIndex) : null;
                if (hit && pendingConfig && pendingConfig.targetType === "singleAlly") {
                    this.resolvePendingSkillTarget(hit);
                    return;
                }
                // If no ally is currently selected, prefer an ally whose visible
                // animated artwork was tapped. Its sprite may overlap an enemy's
                // larger attack / inspection hitbox; the player must still be able
                // to select and begin dragging that ally directly.
                if (hit && !this._pendingSkillUnit && this._selectedPlayer !== hit) {
                    if (this.isPlayerActionLocked(hit)) {
                        this.showStatusMessage(`${hit.name}: CANNOT MOVE DURING AN ACTION OR HIT REACTION`);
                        return;
                    }
                    this.clearSelectedPlayer();
                    this._selectedEnemy = null;
                    this._rangeDisplaySignature = "";
                    this._selectedPlayer = hit;
                    this._dragStartCell = { row: hit.row, col: hit.col };
                    this._dragPreviewCell = { row: hit.row, col: hit.col };
                    this._pointerDownX = px;
                    this._pointerDownY = py;
                    this._isDraggingPlayer = false;
                    this._dragOffsetX = hit.x - px;
                    this._dragOffsetY = hit.y - py;
                    this.refreshUnitSprite(hit, true);
                    this.refreshRangeDisplay();
                    this.selectedPlayerSpriteToTop(hit);
                    return;
                }

                const enemyHit = this._enemies.slice().reverse().find(enemy => {
                    if (!enemy.active || !enemy.alive || enemy.isEntering) return false;
                    const hitbox = this.enemySelectionHitbox(enemy);
                    return !!hitbox && px >= hitbox.left && px <= hitbox.right &&
                        py >= hitbox.top && py <= hitbox.bottom;
                });
                if (enemyHit) {
                    if (this._pendingSkillUnit) {
                        const pendingUnit = this._pendingSkillUnit;
                        const pendingCommand = this._skillCommandQueue && this._skillCommandQueue[0];
                        const pendingConfig = pendingCommand && pendingCommand.unit === pendingUnit
                            ? this.getSkillSlotConfig(pendingUnit, pendingCommand.slotIndex) : null;
                        if (pendingConfig && pendingConfig.targetType === "singleAlly") {
                            this.showStatusMessage(pendingUnit.name + ": WAITING FOR A VALID ALLY TARGET");
                            return;
                        }
                        if (pendingCommand && pendingCommand.unit === pendingUnit &&
                            pendingUnit.role === "melee" && this.assignManualTarget(pendingUnit, enemyHit)) {
                            this.setQueuedSkillManualTarget(pendingUnit, enemyHit);
                            this.syncPendingSkillQueueTarget();
                            this.updateSkillCommandQueue();
                        } else {
                            this.showStatusMessage(`${pendingUnit.name}: MANUAL FOCUS IS FOR MELEE ALLIES; WAITING FOR AUTO TARGET`);
                        }
                        return;
                    }
                    if (this._selectedPlayer && !this._isDraggingPlayer) {
                        const selected = this._selectedPlayer;
                        if (selected.role === "melee" && this.assignManualTarget(selected, enemyHit)) {
                            this.setQueuedSkillManualTarget(selected, enemyHit);
                            this.clearSelectedPlayer();
                            return;
                        }
                        this.showStatusMessage(`${selected.name}: FOCUS TARGET ORDERS ARE FOR MELEE ALLIES ONLY`);
                        this.clearSelectedPlayer();
                    }
                    this._selectedEnemy = enemyHit;
                    this._rangeDisplaySignature = "";
                    this.refreshRangeDisplay();
                    const rangeLabel = enemyHit.attackRangeCells
                        ? `${enemyHit.attackRangeCells} CELLS H / 0.8 LANE V`
                        : `${Math.round(enemyHit.attackRange)} PX`;
                    this.showStatusMessage(`INSPECT ${enemyHit.name} | RANGE ${rangeLabel} | ${this.enemyPatternLabel(enemyHit)} | FOOTPRINT ${enemyHit.footprintKey}`);
                    return;
                }

                if (hit) {
                    if (this.isPlayerActionLocked(hit)) {
                        this.showStatusMessage(`${hit.name}: CANNOT MOVE DURING AN ACTION OR HIT REACTION`);
                        return;
                    }
                    if (this._pendingSkillUnit) {
                        this.showStatusMessage(`${this._pendingSkillUnit.name}: WAITING FOR A VALID ENEMY TARGET`);
                        return;
                    }
                    if (this._selectedPlayer === hit && !this._isDraggingPlayer) {
                        // Tap the selected ally again to leave target-assignment mode.
                        this.clearSelectedPlayer();
                        this.showStatusMessage(`${hit.name}: COMMAND SELECTION CLEARED`);
                        return;
                    }
                    this.clearSelectedPlayer();
                    this._selectedEnemy = null;
                    this._rangeDisplaySignature = "";
                    this._selectedPlayer = hit;
                    this._dragStartCell = { row: hit.row, col: hit.col };
                    this._dragPreviewCell = { row: hit.row, col: hit.col };
                    this._pointerDownX = px;
                    this._pointerDownY = py;
                    this._isDraggingPlayer = false;
                    this._dragOffsetX = hit.x - px;
                    this._dragOffsetY = hit.y - py;
                    this.refreshUnitSprite(hit, true);
                    this.refreshRangeDisplay();
                    this.selectedPlayerSpriteToTop(hit);
                    return;
                }

                if (this._selectedPlayer && !this._isDraggingPlayer) {
                    this.clearSelectedPlayer();
                }
                if (this._selectedEnemy) {
                    this._selectedEnemy = null;
                    this._rangeDisplaySignature = "";
                    this.refreshRangeDisplay();
                }
            }

            if (this._selectedPlayer && TouchInput.isPressed()) {
                if (this.isPlayerActionLocked(this._selectedPlayer)) {
                    this._isDraggingPlayer = false;
                } else if (!this._isDraggingPlayer) {
                    const pointerDistance = Math.hypot(
                        TouchInput.x - this._pointerDownX,
                        TouchInput.y - this._pointerDownY
                    );
                    if (pointerDistance >= this._dragThreshold) {
                        this._isDraggingPlayer = true;
                    }
                }
                if (this._isDraggingPlayer) {
                    this._selectedPlayer.x = TouchInput.x + this._dragOffsetX;
                    this._selectedPlayer.y = TouchInput.y + this._dragOffsetY;
                    // Preview range from the cell the unit would occupy if released now.
                    this._dragPreviewCell = this.cellFromPointer(this._selectedPlayer.x, this._selectedPlayer.y);
                    this.selectedPlayerSpriteToTop(this._selectedPlayer);
                    this.positionUnitSprite(this._selectedPlayer);
                    this.refreshRangeDisplay();
                }
            }

            if (this._selectedPlayer && TouchInput.isReleased()) {
                const unit = this._selectedPlayer;
                if (!this._isDraggingPlayer) {
                    // A short tap selects the unit for the next enemy tap. A
                    // deliberate drag (10px+) remains the formation control.
                    this.showStatusMessage(`${unit.name} SELECTED - TAP AN ENEMY TO FOCUS OR DRAG TO MOVE`);
                    this._dragPreviewCell = { row: unit.row, col: unit.col };
                    this.refreshRangeDisplay();
                    return;
                }

                // Apply the final release coordinate before resolving the
                // destination. TouchInput may move a few pixels between the
                // previous pressed update and the release event.
                unit.x = TouchInput.x + this._dragOffsetX;
                unit.y = TouchInput.y + this._dragOffsetY;
                const cell = this.cellFromPointer(unit.x, unit.y);
                const takesAutoReservation = !!cell && this._autoBattle &&
                    this.isAutoCellReserved(cell.row, cell.col, unit);
                const takesLockedReservation = !!cell && this._autoBattle &&
                    this.isAutoCellReservedByLockedUnit(cell.row, cell.col, unit);
                if (!cell) {
                    this.restorePlayerToCell(unit);
                    this.showStatusMessage("DROP INSIDE YOUR FIXED 3x3 ALLY FORMATION");
                } else if (this.isPlayerCellOccupied(cell.row, cell.col, unit) ||
                    takesLockedReservation) {
                    this.restorePlayerToCell(unit);
                    this.showStatusMessage(takesLockedReservation
                        ? "CELL RESERVED BY A LOCKED ALLY - CHOOSE ANOTHER CELL"
                        : "CELL OCCUPIED - CHOOSE AN EMPTY CELL");
                } else {
                    this.clearManualTargetOrder(unit, false);
                    unit.row = cell.row;
                    unit.lane = cell.row;
                    unit.col = cell.col;
                    unit.x = this._layout.playerGridXs[cell.col];
                    unit.y = this._layout.laneYs[cell.row];
                    unit.attackTimer = Math.min(unit.attackTimer, 0.18);
                    unit.autoTargetRow = cell.row;
                    unit.autoTargetCol = cell.col;
                    unit.autoPursuitX = null;
                    unit.autoPursuitRow = null;
                    unit.autoPursuitEnemy = null;
                    unit.autoPursuitOffset = 0;
                    unit._ccWarriorInterceptEnemy = null;
                    unit.autoOverrideTimer = this._autoBattle ? this._autoOverrideDuration : 0;
                    unit.autoEvading = false;
                    unit._ccAutoEvadeX = null;
                    unit._ccAutoEvadeY = null;
                    unit.manualReturnToFormation = false;
                    if (this._autoBattle) {
                        // The manually moved ally becomes fixed during its
                        // override window. Re-plan the previous owner of this
                        // pending destination around the new occupied cell.
                        this._autoPlanForced = true;
                        this._autoPlanTimer = 0;
                    }
                    this.showStatusMessage(takesAutoReservation
                        ? `${unit.name} MOVED TO ROW ${cell.row + 1}, COLUMN ${cell.col + 1} - AUTO BATTLE REASSIGNING AN ALLY`
                        : `${unit.name} MOVED TO ROW ${cell.row + 1}, COLUMN ${cell.col + 1}`);
                }
                this.positionUnitSprite(unit);
                this._selectedPlayer = null;
                this._dragStartCell = null;
                this._dragPreviewCell = null;
                this._isDraggingPlayer = false;
                this.refreshUnitSprite(unit, true);
                this._rangeDisplaySignature = "";
                this.refreshRangeDisplay();
            }
        }

        clearSelectedPlayer() {
            if (this._selectedPlayer && this._selectedPlayer.sprite) {
                this.refreshUnitSprite(this._selectedPlayer, true);
            }
            this._selectedPlayer = null;
            this._dragStartCell = null;
            this._dragPreviewCell = null;
            this._isDraggingPlayer = false;
            this._rangeDisplaySignature = "";
            this.refreshRangeDisplay();
        }

        assignManualTarget(unit, enemy) {
            if (!unit || !unit.alive || unit.role !== "melee" ||
                !enemy || !enemy.active || !enemy.alive || enemy.isEntering) return false;

            if (unit.manualTargetEnemy === enemy) {
                this.clearManualTargetOrder(unit, true);
                this.showStatusMessage(`${unit.name}: FOCUS TARGET CLEARED`);
                return true;
            }

            const previous = unit.manualTargetEnemy;
            const assignedPlayers = this._players.filter(player =>
                player !== unit && player.alive && player.manualTargetEnemy === enemy
            );
            const assignedBySide = {
                front: assignedPlayers.filter(player => player.manualTargetSide === "front").length,
                rear: assignedPlayers.filter(player => player.manualTargetSide === "rear").length
            };
            const gap = Math.max(20, Math.min(34, this._layout.cellWidth * 0.20));

            if (enemy.isBoss) {
                // Re-evaluate the small boss-focus group together so selection
                // order cannot send one ally through another's approach path.
                // Refuse a new manual assignment when its own-side positions
                // cannot remain collision-free; Auto Battle may re-plan later.
                const focused = this._players.filter(player =>
                    player && player.alive &&
                    (player === unit || player.manualTargetEnemy === enemy) &&
                    player.role === "melee"
                );
                const sideFor = player => {
                    // Saren / WARRIOR fights from the enemy's front edge (base-facing side).
                    // Keep this side stable as the boss advances.
                    if (player.className === "WARRIOR") return this.warriorPursuitSideFor(player, enemy);
                    const frontX = this.meleePursuitTargetX(enemy, 0, player);
                    const rearX = this.meleePursuitRearTargetX(enemy, 0, player);
                    return Math.abs(frontX - player.x) <= Math.abs(rearX - player.x)
                        ? "front" : "rear";
                };
                const groups = {
                    front: focused.filter(player => sideFor(player) === "front")
                        .sort((a, b) => Number(b.x) - Number(a.x)),
                    rear: focused.filter(player => sideFor(player) === "rear")
                        .sort((a, b) => Number(a.x) - Number(b.x))
                };
                const planned = [];
                for (const side of ["front", "rear"]) {
                    const group = groups[side];
                    const widest = Math.max(0, ...group.map(player =>
                        this.playerCollisionHalfWidth(player)
                    ));
                    const spacing = Math.max(118, widest * 2 + 16);
                    group.forEach((player, index) => {
                        const orderIndex = group.length - 1 - index;
                        const maxOffset = Math.max(0, player.range - gap - 8);
                        const offset = Math.min(orderIndex * spacing, maxOffset);
                        const x = side === "rear"
                            ? this.meleePursuitRearTargetX(enemy, offset, player)
                            : this.meleePursuitTargetXForUnit(enemy, offset, player);
                        const row = this.nearestEnemyFootprintRow(enemy, player.y);
                        const y = this._layout.laneYs[row];
                        planned.push({ player, side, offset, x, y });
                    });
                }

                for (let i = 0; i < planned.length; i++) {
                    for (let j = i + 1; j < planned.length; j++) {
                        const a = planned[i], b = planned[j];
                        const minX = this.playerCollisionHalfWidth(a.player) +
                            this.playerCollisionHalfWidth(b.player) + 2;
                        const minY = this.playerCollisionHalfHeight(a.player) +
                            this.playerCollisionHalfHeight(b.player) + 2;
                        if (Math.abs(a.x - b.x) < minX &&
                            Math.abs(a.y - b.y) < minY) {
                            this.showStatusMessage(
                                `${unit.name}: NO CLEAR BOSS APPROACH - KEEPING CURRENT ORDERS`
                            );
                            return false;
                        }
                    }
                }

                for (const entry of planned) {
                    entry.player.manualTargetSide = entry.side;
                    entry.player.manualTargetOffset = entry.offset;
                }
            } else {
                // Keep Saren / WARRIOR on the enemy's front edge. Other melee allies
                // take the less-used side so the special WARRIOR preference does
                // not collapse two attackers onto the same approach point.
                const approachSide = unit.className === "WARRIOR"
                    ? this.warriorPursuitSideFor(unit, enemy)
                    : (assignedBySide.front <= assignedBySide.rear ? "front" : "rear");
                const spacingIndex = assignedBySide[approachSide];
                const maxOffset = Math.max(0, unit.range - gap - 8);
                unit.manualTargetSide = approachSide;
                unit.manualTargetOffset = Math.min(spacingIndex * 118, maxOffset);
            }

            if (previous !== enemy) {
                unit._ccBossCollisionOffsetY = 0;
                unit._ccRegularPursuitOffsetTarget = null;
                unit._ccRegularPursuitOffsetX = 0;
                unit._ccRegularPursuitOffsetY = 0;
            }
            unit._ccKnightAutoPursuitState = null;
            unit.manualTargetEnemy = enemy;
            unit.manualReturnToFormation = false;
            unit.autoPursuitEnemy = null;
            unit.autoPursuitX = null;
            unit.autoPursuitRow = null;
            unit.autoPursuitOffset = 0;
            unit._ccWarriorInterceptEnemy = null;
            unit.autoOverrideTimer = 0;
            unit.autoEvading = false;
            unit._ccAutoEvadeX = null;
            unit._ccAutoEvadeY = null;
            // Manual focus changes target selection and movement only. Do not
            // shorten the basic-attack cooldown: manual focus and Auto Battle
            // must share the same attack cadence.
            this._autoPlanTimer = 0;
            // Refresh the previous target only after the player's reference has
            // changed, so its gold marker disappears when the last order leaves.
            if (previous && previous !== enemy && previous.active && previous.alive) {
                this.refreshEnemyTargetMarker(previous);
            }
            this.refreshEnemyTargetMarker(enemy);
            const totalAssigned = this._players.filter(player =>
                player.alive && player.manualTargetEnemy === enemy
            ).length;
            this.showStatusMessage(`${unit.name} FOCUS TARGET: ${enemy.name} (${totalAssigned} MELEE ALLY/IES)`);
            return true;
        }

        warriorCanContinueAfterTargetLoss(unit, enemy) {
            if (!unit || !enemy || !enemy.active || !enemy.alive || enemy.isEntering) return false;

            // WARRIOR / Saren must remain on the base-facing side. Do not chain
            // a defeated focus order to an enemy that has already passed behind her.
            if (unit.className === "WARRIOR" &&
                !this.isWarriorOnFrontSideOfEnemy(unit, enemy)) return false;

            // Boss approaches have their own collision-safe assignment planner.
            if (enemy.isBoss) return true;

            // Saren's target identity must not depend on whether a bypass lane is
            // clear on this exact update. A temporary enemy wall can make the
            // waypoint solver return her current position; rejecting the target
            // here also removes the exact-target engagement exception in
            // enemyCanAcquirePlayer(), allowing the assigned enemy to march past.
            // Keep the order committed and let the waypoint solver retry while
            // moving enemies / engagement anchors change the available corridor.
            if (unit.className === "WARRIOR") return true;

            // Other obstacle-aware melee classes retain the route check. A target
            // already in basic-attack range needs no movement route.
            if (this.playerAttackDistanceToEnemy(enemy, unit) <= this.playerStrikeRangePx(unit)) {
                return true;
            }

            const offsets = this.regularMeleePursuitOffsets(unit, enemy);
            const desiredTargetX = this.meleePursuitTargetXForUnit(enemy, offsets.x, unit);
            const targetY = this.meleePursuitTargetYForUnit(enemy, unit, offsets.y);
            const targetX = this.knightPursuitTargetXWithinStrikeRange(
                unit, enemy, desiredTargetX, targetY
            );
            const waypoint = this.warriorPursuitWaypoint(unit, enemy, targetX, targetY);

            // For KNIGHT / other obstacle-aware melee classes, a target with no
            // current legal corridor remains an invalid continuation candidate.
            // WARRIOR / Saren returned above: her committed target must survive a
            // temporary route hold so the target can engage her and stop marching.
            return Math.hypot(waypoint.x - unit.x, waypoint.y - unit.y) > 0.5;
        }

        handleManualPursuitTargetLoss(unit, defeatedEnemy) {
            if (!unit || !defeatedEnemy ||
                unit.manualTargetEnemy !== defeatedEnemy) return false;

            // Release the defeated focus order first. Saren / WARRIOR is the
            // only class that chains a manual pursuit to another enemy; other
            // melee classes keep their existing return-to-formation behavior.
            unit.manualTargetEnemy = null;
            unit.manualTargetOffset = 0;
            unit.manualTargetSide = null;
            unit._ccWarriorInterceptEnemy = null;
            unit._ccBossCollisionOffsetY = 0;
            unit._ccRegularPursuitOffsetTarget = null;
            unit._ccRegularPursuitOffsetX = 0;
            unit._ccRegularPursuitOffsetY = 0;
            unit._ccWarriorPathTarget = null;
            unit._ccWarriorPathBlocker = null;
            unit._ccWarriorPathSide = 0;
            unit._ccWarriorPathBypassY = null;
            unit.manualReturnToFormation = true;
            if (this._autoBattle) this._autoPlanTimer = 0;

            if (!unit.alive || !this.usesObstacleAwareMeleePursuit(unit)) return false;

            // Pick by actual battlefield distance from Saren's current position,
            // not formation-cell distance. This lets her continue naturally from
            // the enemy she just defeated without a full trip back to the grid.
            const candidates = this._enemies.filter(enemy =>
                enemy && enemy !== defeatedEnemy && enemy.active &&
                enemy.alive && !enemy.isEntering &&
                (unit.className !== "WARRIOR" || this.isWarriorOnFrontSideOfEnemy(unit, enemy))
            ).sort((a, b) =>
                this.enemyDistanceToPosition(a, unit.x, unit.y) -
                this.enemyDistanceToPosition(b, unit.x, unit.y)
            );

            for (const candidate of candidates) {
                if (!this.warriorCanContinueAfterTargetLoss(unit, candidate)) continue;

                // Reuse normal focus assignment so front-edge approach,
                // per-side spacing, target markers and boss anti-collision
                // reservations stay consistent with a player-issued order.
                if (this.assignManualTarget(unit, candidate)) {
                    unit.manualReturnToFormation = false;
                    return true;
                }
            }

            // No reachable active target (or no collision-safe boss slot):
            // clear the rejected route and leave normal return-to-formation /
            // Auto Battle replanning in control instead of leaving a stale hold.
            unit._ccWarriorPathTarget = null;
            unit._ccWarriorPathBlocker = null;
            unit._ccWarriorPathSide = 0;
            unit._ccWarriorPathBypassY = null;
            return false;
        }

        clearManualTargetOrder(unit, returnToFormation = true) {
            if (!unit || !unit.manualTargetEnemy) return false;
            const previous = unit.manualTargetEnemy;
            unit._ccKnightAutoPursuitState = null;
            unit.manualTargetEnemy = null;
            unit.manualTargetOffset = 0;
            unit.manualTargetSide = null;
            unit._ccWarriorInterceptEnemy = null;
            unit._ccBossCollisionOffsetY = 0;
            unit.manualReturnToFormation = !!returnToFormation;
            if (previous.active && previous.alive) this.refreshEnemyTargetMarker(previous);
            if (this._autoBattle) this._autoPlanTimer = 0;
            return true;
        }

        refreshEnemyTargetMarker(enemy) {
            if (!enemy || !enemy.active || !enemy.alive || !enemy.sprite) return;
            this.refreshUnitSprite(enemy, false);
        }

        nearestPlayerLane(referenceY) {
            let best = 0;
            let bestDistance = Infinity;
            this._layout.laneYs.forEach((value, index) => {
                const distance = Math.abs(value - referenceY);
                if (distance < bestDistance) { bestDistance = distance; best = index; }
            });
            return best;
        }

        nearestEnemyFootprintRow(enemy, referenceY) {
            if (!enemy || !this._layout || !this._layout.laneYs.length) return 1;
            // Melee pursuit keeps its legal ally-grid row, choosing the lane
            // nearest the enemy's actual continuous Y position.
            return this.nearestPlayerLane(enemy.y);
        }

        warriorVisualGroundOffset(unit) {
            const animation = unit && unit._ccActorAnimation;
            const profile = animation && animation.profile;
            // Use the authored tactical pivot, not the current trimmed crop's
            // bottom edge. CC_ActorAnimation shifts the bottom-anchored artwork
            // by currentFrameAnchor.bottomY so the authored pivot remains at
            // rootY + artBottomOffset + frameArtOffsetY. Reusing that crop
            // compensation here would make this target change with every pose
            // and move the battlefield root even though the pivot is stable.
            if (!profile || !profile.pivot || profile.pivot.type !== "ground") return 0;
            const artBottom = Number(profile.artBottomOffset) || 0;
            const frames = Array.isArray(animation.frames) ? animation.frames : [];
            const frameIndex = Number.isInteger(frames[animation.frame])
                ? frames[animation.frame] : Number(animation.frame) || 0;
            const stateOffsets = profile.frameArtOffsetYByState &&
                profile.frameArtOffsetYByState[animation.state];
            const frameArtOffset = stateOffsets && Number.isFinite(Number(stateOffsets[frameIndex]))
                ? Number(stateOffsets[frameIndex]) : 0;
            return artBottom + frameArtOffset;
        }

        warriorEnemyVisualBottomOffset(enemy) {
            if (!enemy) return 0;
            const rootY = Number(enemy.y);
            if (!Number.isFinite(rootY)) return this.enemyHeightPx(enemy) * 0.39;

            // DatabaseBridge keeps enemy.sprite as a transparent 112x74 hit
            // anchor and renders the real RPG Maker battler separately. Use
            // that visible sprite first; its own Y, bitmap height, scale and
            // anchor describe the rendered bottom relative to the enemy root.
            const battlerArt = enemy._ccDatabaseBattlerSprite;
            const artBitmapHeight = Number(
                battlerArt && battlerArt.bitmap && battlerArt.bitmap.height
            );
            const artScaleY = battlerArt && battlerArt.scale &&
                Number.isFinite(Number(battlerArt.scale.y))
                ? Math.abs(Number(battlerArt.scale.y)) : 1;
            const artAnchorY = battlerArt && battlerArt.anchor &&
                Number.isFinite(Number(battlerArt.anchor.y))
                ? Number(battlerArt.anchor.y) : 0.5;
            const artY = Number(battlerArt && battlerArt.y);
            if (Number.isFinite(artBitmapHeight) && artBitmapHeight > 0 &&
                Number.isFinite(artY)) {
                const renderedHeight = artBitmapHeight * artScaleY;
                const renderedBottom = artY + renderedHeight * (1 - artAnchorY);
                return renderedBottom - rootY;
            }

            // Fallback for battles without DatabaseBridge artwork, or while
            // the external battler bitmap is still loading.
            const sprite = enemy.sprite;
            const bitmapHeight = Number(sprite && sprite.bitmap && sprite.bitmap.height);
            const scaleY = sprite && sprite.scale &&
                Number.isFinite(Number(sprite.scale.y))
                ? Math.abs(Number(sprite.scale.y)) : 1;
            const anchorY = sprite && sprite.anchor &&
                Number.isFinite(Number(sprite.anchor.y))
                ? Number(sprite.anchor.y) : 0.5;
            const spriteY = sprite && Number.isFinite(Number(sprite.y))
                ? Number(sprite.y) : rootY;
            if (Number.isFinite(bitmapHeight) && bitmapHeight > 0) {
                const renderedHeight = bitmapHeight * scaleY;
                return spriteY + renderedHeight * (1 - anchorY) - rootY;
            }
            return this.enemyHeightPx(enemy) * 0.39;
        }

        // WARRIOR and KNIGHT are both melee pursuers. Keep class-specific
        // front-side rules elsewhere so Saren can share safe navigation
        // without converting her KNIGHT role or changing Actor-owned skill assignments.
        usesObstacleAwareMeleePursuit(unit) {
            return !!(unit && unit.role === "melee" &&
                (unit.className === "WARRIOR" || unit.className === "KNIGHT"));
        }

        warriorSegmentEnemyEntry(unit, enemy, fromX, fromY, toX, toY) {
            if (!unit || !enemy || !Number.isFinite(fromX) || !Number.isFinite(fromY) ||
                !Number.isFinite(toX) || !Number.isFinite(toY)) return Infinity;
            const halfX = this.playerCollisionHalfWidth(unit) +
                this.enemyBodyHalfWidth(enemy) + 10;
            const halfY = this.playerCollisionHalfHeight(unit) +
                this.enemyBodyHalfHeight(enemy) + 10;
            const startDx = fromX - enemy.x;
            const startDy = fromY - enemy.y;
            const endDx = toX - enemy.x;
            const endDy = toY - enemy.y;
            const startedInside = Math.abs(startDx) < halfX && Math.abs(startDy) < halfY;
            if (startedInside) {
                // Allow an already-overlapping Saren to move only when the
                // step increases normalized separation. She may escape
                // vertically or back out on her current X side, but cannot
                // cross the enemy's horizontal centerline.
                const crossedX = startDx * endDx < -0.0001 &&
                    Math.abs(startDy) < halfY && Math.abs(endDy) < halfY;
                if (crossedX) return 0;
                const startScore = (startDx / halfX) ** 2 + (startDy / halfY) ** 2;
                const endScore = (endDx / halfX) ** 2 + (endDy / halfY) ** 2;
                return endScore > startScore + 0.000001 ? Infinity : 0;
            }
            let tMin = 0;
            let tMax = 1;
            const axes = [
                [fromX, toX - fromX, enemy.x - halfX, enemy.x + halfX],
                [fromY, toY - fromY, enemy.y - halfY, enemy.y + halfY]
            ];
            for (const [origin, delta, minimum, maximum] of axes) {
                if (Math.abs(delta) < 0.000001) {
                    if (origin <= minimum || origin >= maximum) return Infinity;
                    continue;
                }
                let t1 = (minimum - origin) / delta;
                let t2 = (maximum - origin) / delta;
                if (t1 > t2) { const swap = t1; t1 = t2; t2 = swap; }
                tMin = Math.max(tMin, t1);
                tMax = Math.min(tMax, t2);
                if (tMin > tMax) return Infinity;
            }
            return tMax > 0 && tMin < 1 ? Math.max(0, tMin) : Infinity;
        }

        warriorCanMoveAlongSegment(unit, fromX, fromY, toX, toY, ignoredEnemy = null) {
            if (!this.usesObstacleAwareMeleePursuit(unit)) return true;
            for (const enemy of this._enemies || []) {
                // The assigned pursuit target is the destination, not a route
                // obstacle. warriorPursuitWaypoint already excludes it when
                // planning; apply the same exclusion to the final swept check.
                // The pursuit's front-side and body-gap bounds still keep Saren
                // from crossing through or standing inside the target.
                if (!enemy || enemy === ignoredEnemy ||
                    !enemy.active || !enemy.alive || enemy.isEntering) continue;
                if (Number.isFinite(this.warriorSegmentEnemyEntry(
                    unit, enemy, fromX, fromY, toX, toY
                ))) return false;
            }
            return true;
        }

        warriorPursuitWaypoint(unit, enemy, targetX, targetY) {
            const direct = { x: targetX, y: targetY };
            if (!this.usesObstacleAwareMeleePursuit(unit) || !enemy || enemy.isBoss ||
                !Number.isFinite(targetX) || !Number.isFinite(targetY)) return direct;
            if (unit._ccWarriorPathTarget !== enemy) {
                unit._ccWarriorPathTarget = enemy;
                unit._ccWarriorPathBlocker = null;
                unit._ccWarriorPathSide = 0;
                unit._ccWarriorPathBypassY = null;
            }

            // The assigned enemy is the destination, not an obstacle to circle
            // around. Only unrelated active enemies may become path blockers.
            const obstacles = (this._enemies || []).filter(other =>
                other !== enemy && other && other.active && other.alive && !other.isEntering
            );
            const minY = this._layout.top + this.playerCollisionHalfHeight(unit) + 2;
            const maxY = this._layout.bottom - this.playerCollisionHalfHeight(unit) - 2;
            const resetPath = () => {
                unit._ccWarriorPathBlocker = null;
                unit._ccWarriorPathSide = 0;
                unit._ccWarriorPathBypassY = null;
            };

            let blocker = unit._ccWarriorPathBlocker;
            if (blocker && (!blocker.active || !blocker.alive || blocker.isEntering)) {
                resetPath();
                blocker = null;
            }

            // A blocker that has moved clear of the direct segment must not
            // keep Saren following a stale detour.
            if (blocker && !Number.isFinite(this.warriorSegmentEnemyEntry(
                unit, blocker, unit.x, unit.y, targetX, targetY
            ))) {
                resetPath();
                blocker = null;
            }

            if (!blocker) {
                const intersections = obstacles.map(other => ({
                    enemy: other,
                    entry: this.warriorSegmentEnemyEntry(
                        unit, other, unit.x, unit.y, targetX, targetY
                    )
                })).filter(entry => Number.isFinite(entry.entry))
                    .sort((a, b) => a.entry - b.entry);
                if (intersections.length > 0) {
                    blocker = intersections[0].enemy;
                    unit._ccWarriorPathBlocker = blocker;
                    unit._ccWarriorPathSide = Math.sign(targetX - blocker.x) ||
                        (unit.x >= blocker.x ? 1 : -1);
                    unit._ccWarriorPathBypassY = null;
                }
            }
            if (!blocker) return direct;

            const gapX = this.playerCollisionHalfWidth(unit) +
                this.enemyBodyHalfWidth(blocker) + 10;
            const gapY = this.playerCollisionHalfHeight(unit) +
                this.enemyBodyHalfHeight(blocker) + 10;
            let side = Number(unit._ccWarriorPathSide) >= 0 ? 1 : -1;
            const desiredSide = Math.sign(targetX - blocker.x) ||
                (unit.x >= blocker.x ? 1 : -1);
            if (side !== desiredSide) {
                side = desiredSide;
                unit._ccWarriorPathSide = side;
                unit._ccWarriorPathBypassY = null;
            }
            const clearX = blocker.x + side * (gapX + 3);
            const alreadyClear = (unit.x - blocker.x) * side >= gapX + 2 &&
                Math.abs(unit.y - blocker.y) >= gapY;
            if (alreadyClear) {
                resetPath();
                return direct;
            }

            // Do not cross a blocker if doing so would put the destination on
            // the other side of Saren's assigned target/front-side boundary.
            if ((side > 0 && targetX < clearX) || (side < 0 && targetX > clearX)) {
                return { x: unit.x, y: unit.y };
            }

            // Moving enemies can invalidate a previously selected bypass lane.
            // Validate both vertical and horizontal legs every update and choose
            // the other legal lane if the saved route becomes obstructed.
            const routeIsClear = bypassY => {
                const verticalBlocked = obstacles.some(other =>
                    Number.isFinite(this.warriorSegmentEnemyEntry(
                        unit, other, unit.x, unit.y, unit.x, bypassY
                    ))
                );
                if (verticalBlocked) return false;
                const horizontalBlocked = obstacles.some(other =>
                    Number.isFinite(this.warriorSegmentEnemyEntry(
                        unit, other, unit.x, bypassY, clearX, bypassY
                    ))
                );
                return !horizontalBlocked;
            };

            const savedBypassY = unit._ccWarriorPathBypassY;
            let bypassY = savedBypassY !== null && savedBypassY !== undefined &&
                Number.isFinite(Number(savedBypassY)) ? Number(savedBypassY) : NaN;
            if (Number.isFinite(bypassY) && !routeIsClear(bypassY)) {
                bypassY = NaN;
                unit._ccWarriorPathBypassY = null;
            }

            if (!Number.isFinite(bypassY)) {
                const options = [
                    { y: blocker.y - gapY },
                    { y: blocker.y + gapY }
                ].filter(option => option.y >= minY && option.y <= maxY)
                    .sort((a, b) => Math.abs(a.y - unit.y) - Math.abs(b.y - unit.y));
                const chosen = options.find(option => routeIsClear(option.y));
                if (!chosen) {
                    unit._ccWarriorPathBypassY = null;
                    return { x: unit.x, y: unit.y };
                }
                bypassY = chosen.y;
                unit._ccWarriorPathBypassY = bypassY;
            }

            if (Math.abs(unit.y - bypassY) > 0.05) {
                return { x: unit.x, y: bypassY };
            }
            return { x: clearX, y: bypassY };
        }

        meleePursuitTargetYForUnit(enemy, unit, offsetY = 0) {
            if (!enemy || !unit || !this._layout) {
                return unit && Number.isFinite(unit.y) ? unit.y : 0;
            }
            const halfHeight = this.playerCollisionHalfHeight(unit);
            const minY = this._layout.top + halfHeight + 2;
            const maxY = this._layout.bottom - halfHeight - 2;
            const animation = unit._ccActorAnimation;
            const isGroundWarrior = this.usesObstacleAwareMeleePursuit(unit) && !enemy.isBoss &&
                animation && animation.profile && animation.profile.pivot &&
                animation.profile.pivot.type === "ground";
            const desiredY = isGroundWarrior
                ? Number(enemy.y) + this.warriorEnemyVisualBottomOffset(enemy) -
                    this.warriorVisualGroundOffset(unit) + (Number(offsetY) || 0)
                : Number(enemy.y) + (Number(offsetY) || 0);
            return Math.max(minY, Math.min(maxY, desiredY));
        }

        regularMeleePursuitTargetFor(unit) {
            if (!unit || !unit.alive) return null;
            const manual = unit.manualTargetEnemy;
            if (manual && manual.active && manual.alive && !manual.isBoss) return manual;
            const automatic = unit.autoPursuitEnemy;
            return automatic && automatic.active && automatic.alive && !automatic.isBoss
                ? automatic : null;
        }

        isUnitInEnemyCombatZone(unit) {
            return !!(unit && this._layout && Number.isFinite(unit.x) &&
                Number.isFinite(this._layout.splitX) && unit.x < this._layout.splitX);
        }

        regularMeleePursuitOffsets(unit, target = this.regularMeleePursuitTargetFor(unit)) {
            if (!unit) return { x: 0, y: 0 };
            if (!target || target.isBoss) {
                unit._ccRegularPursuitOffsetTarget = null;
                unit._ccRegularPursuitOffsetX = 0;
                unit._ccRegularPursuitOffsetY = 0;
                return { x: 0, y: 0 };
            }
            // Ally collision is a formation-space concern, not a combat-space
            // constraint. Discard any sidestep accumulated before crossing the
            // divider so the pursuit target can realign the actor in enemy space.
            if (this.isUnitInEnemyCombatZone(unit)) {
                unit._ccRegularPursuitOffsetTarget = target;
                unit._ccRegularPursuitOffsetX = 0;
                unit._ccRegularPursuitOffsetY = 0;
                return { x: 0, y: 0 };
            }
            if (unit._ccRegularPursuitOffsetTarget !== target) {
                unit._ccRegularPursuitOffsetTarget = target;
                unit._ccRegularPursuitOffsetX = 0;
                unit._ccRegularPursuitOffsetY = 0;
            }
            const offsetX = Number(unit._ccRegularPursuitOffsetX) || 0;
            if (unit.className === "WARRIOR") {
                // Saren is the front-edge interceptor. An ally-collision sidestep
                // must not become a permanent offset that leaves her above/below
                // the enemy she is pursuing.
                unit._ccRegularPursuitOffsetY = 0;
                return { x: offsetX, y: 0 };
            }
            return {
                x: offsetX,
                y: Number(unit._ccRegularPursuitOffsetY) || 0
            };
        }

        bossPursuitTargetFor(unit) {
            if (!unit || !unit.alive) return null;
            const manual = unit.manualTargetEnemy;
            if (manual && manual.active && manual.alive) {
                return manual.isBoss ? manual : null;
            }
            const automatic = unit.autoPursuitEnemy;
            return automatic && automatic.active && automatic.alive && automatic.isBoss
                ? automatic : null;
        }

        bossPursuitTargetRow(unit, boss) {
            if (unit && unit.manualTargetEnemy === boss) {
                return this.nearestEnemyFootprintRow(boss, unit.y);
            }
            if (unit && unit.autoPursuitEnemy === boss &&
                Number.isInteger(unit.autoPursuitRow)) {
                return Math.max(0, Math.min(PLAYER_ROWS - 1, unit.autoPursuitRow));
            }
            return this.nearestEnemyFootprintRow(boss, unit ? unit.y : boss.y);
        }

        bossPursuitTargetY(unit, boss, row = null) {
            if (!unit || !boss || !this._layout) return unit ? unit.y : 0;
            const targetRow = Number.isInteger(row)
                ? Math.max(0, Math.min(PLAYER_ROWS - 1, row))
                : this.bossPursuitTargetRow(unit, boss);
            const baseY = this._layout.laneYs[targetRow];
            const offset = Number(unit._ccBossCollisionOffsetY) || 0;
            const reach = this.enemyBodyHalfHeight(boss) +
                this.meleeVerticalReachPx() - 2;
            const halfHeight = this.playerCollisionHalfHeight(unit);
            const minY = Math.max(
                this._layout.top + halfHeight + 2,
                boss.y - reach
            );
            const maxY = Math.min(
                this._layout.bottom - halfHeight - 2,
                boss.y + reach
            );
            if (minY > maxY) return Math.max(
                this._layout.top + halfHeight + 2,
                Math.min(this._layout.bottom - halfHeight - 2, baseY + offset)
            );
            return Math.max(minY, Math.min(maxY, baseY + offset));
        }

        bossPursuitTargetPoint(unit, boss) {
            if (!unit || !boss) return null;
            const manual = unit.manualTargetEnemy === boss;
            const side = manual ? unit.manualTargetSide : unit.autoPursuitSide;
            const offset = manual ? unit.manualTargetOffset : unit.autoPursuitOffset;
            const x = side === "rear"
                ? this.meleePursuitRearTargetX(boss, offset, unit)
                : this.meleePursuitTargetXForUnit(boss, offset, unit);
            const row = this.bossPursuitTargetRow(unit, boss);
            const baseY = this._layout.laneYs[row];
            return {
                x,
                y: this.bossPursuitTargetY(unit, boss, row),
                baseY,
                row
            };
        }

        stabilizeBossMeleePursuitTargets(boss) {
            if (!boss || !boss.active || !boss.alive || !boss.isBoss) return;
            const group = this._players.filter(unit =>
                unit && unit.alive && unit.role === "melee" &&
                this.bossPursuitTargetFor(unit) === boss
            );
            if (group.length < 2) {
                if (group.length === 1) {
                    group[0]._ccBossCollisionOffsetY = 0;
                    group[0]._ccBossPursuitHoldPosition = false;
                }
                return;
            }
            for (const unit of group) unit._ccBossPursuitHoldPosition = false;

            // Stable order keeps the same ally in the same vertical slot from
            // frame to frame. This matters when both horizontal approach points
            // are squeezed by the base-side battlefield clamp.
            group.sort((a, b) => {
                const sideA = a.manualTargetEnemy === boss
                    ? a.manualTargetSide : a.autoPursuitSide;
                const sideB = b.manualTargetEnemy === boss
                    ? b.manualTargetSide : b.autoPursuitSide;
                if (sideA !== sideB) return sideA === "front" ? -1 : 1;
                return sideA === "rear"
                    ? Number(a.x) - Number(b.x)
                    : Number(b.x) - Number(a.x);
            });

            for (let i = 0; i < group.length; i++) {
                const a = group[i];
                for (let j = i + 1; j < group.length; j++) {
                    const b = group[j];
                    const pointA = this.bossPursuitTargetPoint(a, boss);
                    const pointB = this.bossPursuitTargetPoint(b, boss);
                    const minX = this.playerCollisionHalfWidth(a) +
                        this.playerCollisionHalfWidth(b) + 2;
                    const minY = this.playerCollisionHalfHeight(a) +
                        this.playerCollisionHalfHeight(b) + 2;
                    // Keep a small horizontal safety margin. A four-pixel
                    // nominal gap is too fragile when the moving boss reaches
                    // the base-side clamp and both X targets collapse together.
                    if (Math.abs(pointA.x - pointB.x) >= minX + 12 ||
                        Math.abs(pointA.y - pointB.y) >= minY + 2) continue;

                    const requiredSeparation = minY + 2;
                    const boundsFor = unit => {
                        const halfHeight = this.playerCollisionHalfHeight(unit);
                        const attackBandReach = this.enemyBodyHalfHeight(boss) +
                            this.meleeVerticalReachPx() - 2;
                        return {
                            min: Math.max(
                                this._layout.top + halfHeight + 2,
                                boss.y - attackBandReach
                            ),
                            max: Math.min(
                                this._layout.bottom - halfHeight - 2,
                                boss.y + attackBandReach
                            )
                        };
                    };
                    const boundsA = boundsFor(a);
                    const boundsB = boundsFor(b);
                    const clampY = (value, bounds) =>
                        Math.max(bounds.min, Math.min(bounds.max, value));
                    let best = null;

                    if (boundsA.min <= boundsA.max && boundsB.min <= boundsB.max) {
                        // Candidate points include each Actor's preferred lane,
                        // both legal attack-band edges and positions one required
                        // body-clearance apart from those anchors. This searches
                        // asymmetric / same-side placements as well as the old
                        // boss-centered symmetric pair, without a per-frame pixel
                        // scan of the entire battlefield.
                        const candidatesFor = (point, ownBounds, otherBounds) => {
                            const anchors = [
                                point.y,
                                ownBounds.min,
                                ownBounds.max,
                                boss.y,
                                boss.y - requiredSeparation * 0.5,
                                boss.y + requiredSeparation * 0.5
                            ];
                            const values = [];
                            const add = value => {
                                if (!Number.isFinite(value)) return;
                                const candidate = clampY(value, ownBounds);
                                if (!values.some(existing => Math.abs(existing - candidate) < 0.01)) {
                                    values.push(candidate);
                                }
                            };
                            for (const anchor of anchors) {
                                add(anchor);
                                add(anchor - requiredSeparation);
                                add(anchor + requiredSeparation);
                                add(anchor - (minY + 2));
                                add(anchor + (minY + 2));
                            }
                            // Include the other Actor's boundary alignments so a
                            // constrained edge can use the maximum available gap.
                            add(otherBounds.min - requiredSeparation);
                            add(otherBounds.max + requiredSeparation);
                            return values;
                        };
                        const candidatesA = candidatesFor(pointA, boundsA, boundsB);
                        const candidatesB = candidatesFor(pointB, boundsB, boundsA);
                        for (const yA of candidatesA) {
                            for (const yB of candidatesB) {
                                const verticalSeparation = Math.abs(yA - yB);
                                const deficit = Math.max(0,
                                    requiredSeparation - verticalSeparation);
                                const movementCost =
                                    Math.abs(yA - pointA.y) + Math.abs(yB - pointB.y);
                                // Full clearance always wins when feasible. If the
                                // boss is close to a battlefield edge and no pair
                                // can fully separate, minimize overlap first, then
                                // minimize movement while keeping both points inside
                                // the legal melee attack band.
                                const cost = deficit * 1000 + movementCost;
                                if (!best || cost < best.cost) {
                                    best = { yA, yB, cost, deficit, verticalSeparation };
                                }
                            }
                        }
                    }

                    if (best) {
                        a._ccBossCollisionOffsetY = best.yA - pointA.baseY;
                        b._ccBossCollisionOffsetY = best.yB - pointB.baseY;
                        a._ccBossPursuitHoldPosition = false;
                        b._ccBossPursuitHoldPosition = false;
                    } else {
                        // Defensive fallback for invalid boss / battlefield
                        // geometry only. A valid but edge-constrained attack band
                        // now receives its widest possible legal melee spacing.
                        const aFixed = this.isPlayerActionLocked(a) ||
                            (a === this._selectedPlayer && this._isDraggingPlayer);
                        const bFixed = this.isPlayerActionLocked(b) ||
                            (b === this._selectedPlayer && this._isDraggingPlayer);
                        const distanceA = Math.hypot(pointA.x - a.x, pointA.y - a.y);
                        const distanceB = Math.hypot(pointB.x - b.x, pointB.y - b.y);
                        const holdUnit = aFixed ? b : bFixed ? a :
                            (distanceA > distanceB ? a : b);
                        holdUnit._ccBossPursuitHoldPosition = true;
                    }
                }
            }
        }

        stabilizeActiveBossMeleePursuit() {
            const activeBosses = new Set();
            for (const unit of this._players) {
                const boss = this.bossPursuitTargetFor(unit);
                if (boss) activeBosses.add(boss);
                else if (unit) {
                    unit._ccBossCollisionOffsetY = 0;
                    unit._ccBossPursuitHoldPosition = false;
                }
            }
            for (const boss of activeBosses) {
                this.stabilizeBossMeleePursuitTargets(boss);
            }
        }

        shouldStageBossPursuitMovement(unit, targetX, targetY) {
            const boss = this.bossPursuitTargetFor(unit);
            if (!boss) return false;
            for (const other of this._players) {
                if (!other || other === unit || !other.alive ||
                    this.bossPursuitTargetFor(other) !== boss) continue;
                const otherPoint = this.bossPursuitTargetPoint(other, boss);
                if (!otherPoint) continue;
                const minX = this.playerCollisionHalfWidth(unit) +
                    this.playerCollisionHalfWidth(other) + 2;
                const minY = this.playerCollisionHalfHeight(unit) +
                    this.playerCollisionHalfHeight(other) + 2;
                if (Math.abs(targetX - otherPoint.x) >= minX + 12 ||
                    Math.abs(targetY - otherPoint.y) < minY + 2) continue;
                // Separate vertically before closing the horizontal gap. This
                // prevents two allies from converging on a clamped boss slot
                // before the post-move collision resolver gets a chance to act.
                if (Math.abs(unit.y - other.y) < minY) return true;
            }
            return false;
        }

        isPlayerHitStunned(unit) {
            return !!(unit && Number(unit._ccHitStunTimer) > 0);
        }

        updatePlayerHitStunTimers(dt) {
            const elapsed = Math.max(0, Number(dt) || 0);
            for (const unit of this._players || []) {
                if (!unit) continue;
                const remaining = Math.max(0, Number(unit._ccHitStunTimer) || 0);
                unit._ccHitStunTimer = Math.max(0, remaining - elapsed);
            }
        }

        isPlayerDamageAnimationPlaying(unit) {
            const animation = unit && unit._ccActorAnimation;
            return !!(animation && animation.state === "damage" &&
                !animation.loop && !animation.finished);
        }

        isPlayerActionLocked(unit) {
            // An animated hit reaction may last much longer than the fallback
            // 0.42-second gameplay stun. Keep the battlefield anchor stationary
            // until the full non-looping damage clip has finished.
            if (this.isPlayerHitStunned(unit) ||
                this.isPlayerDamageAnimationPlaying(unit)) return true;
            const animation = unit && unit._ccActorAnimation;
            return !!(animation && !animation.loop && !animation.finished &&
                (animation.state === "attack" || animation.state === "skill"));
        }

        isPlayerMoving(unit) {
            return !!(unit && (unit._ccIsMoving === true ||
                (unit === this._selectedPlayer && this._isDraggingPlayer)));
        }

        updatePlayerMovementStates() {
            for (const unit of this._players || []) {
                if (!unit || !Number.isFinite(Number(unit.x)) || !Number.isFinite(Number(unit.y))) continue;
                const x = Number(unit.x);
                const y = Number(unit.y);
                const lastX = Number(unit._ccMovementLastX);
                const lastY = Number(unit._ccMovementLastY);
                const hasSnapshot = Number.isFinite(lastX) && Number.isFinite(lastY);
                const moved = hasSnapshot && Math.hypot(x - lastX, y - lastY) > 0.15;
                const dragging = unit === this._selectedPlayer && this._isDraggingPlayer;
                unit._ccIsMoving = !!(moved || dragging);
                unit._ccMovementLastX = x;
                unit._ccMovementLastY = y;
            }
        }

        getWarriorPursuitOrder(unit) {
            if (!this.usesObstacleAwareMeleePursuit(unit)) return null;

            // Manual focus has priority. Auto Battle may acquire a target, but
            // both sources resolve into this one runtime order before movement
            // or basic-attack selection.
            const manualTarget = unit.manualTargetEnemy &&
                unit.manualTargetEnemy.active && unit.manualTargetEnemy.alive
                ? unit.manualTargetEnemy : null;
            const autoTarget = this._autoBattle && unit.autoPursuitEnemy &&
                unit.autoPursuitEnemy.active && unit.autoPursuitEnemy.alive
                ? unit.autoPursuitEnemy : null;
            const enemy = manualTarget || autoTarget;
            if (!enemy) {
                unit._ccWarriorPursuitOrder = null;
                return null;
            }

            const source = manualTarget ? "manual" : "auto";
            const sideKey = source === "manual" ? "manualTargetSide" : "autoPursuitSide";
            const offsetKey = source === "manual" ? "manualTargetOffset" : "autoPursuitOffset";
            const requestedSide = unit[sideKey];
            const requestedOffset = Math.max(0, Number(unit[offsetKey]) || 0);
            let order = unit._ccWarriorPursuitOrder;

            if (!order || order.enemy !== enemy || order.source !== source ||
                order.side !== requestedSide ||
                Math.abs((Number(order.offset) || 0) - requestedOffset) > 0.01) {
                order = {
                    enemy,
                    source,
                    side: this.warriorPursuitSideFor(unit, enemy, requestedSide),
                    offset: requestedOffset
                };
                unit._ccWarriorPursuitOrder = order;
            } else {
                order.side = this.warriorPursuitSideFor(unit, enemy, order.side);
            }

            // Keep legacy fields synchronized for UI markers and existing
            // boss-spacing helpers. They are mirrors, not separate orders.
            unit[sideKey] = order.side;
            unit[offsetKey] = order.offset;
            return order;
        }

        knightPursuitTargetXWithinStrikeRange(unit, enemy, targetX, targetY) {
            if (!unit || unit.className !== "KNIGHT" || unit.role !== "melee" ||
                !enemy || !Number.isFinite(Number(targetX)) ||
                !Number.isFinite(Number(targetY))) return targetX;

            const strikeRange = this.playerStrikeRangePx(unit);
            if (!Number.isFinite(strikeRange) || strikeRange <= 0) return targetX;
            const safeStrikeRange = Math.max(0, strikeRange - 2);
            const verticalCenterGap = Math.abs(Number(enemy.y) - Number(targetY));
            const enemyHalfHeight = this.enemyBodyHalfHeight(enemy);
            const attackVerticalGap = Math.max(0, verticalCenterGap - enemyHalfHeight);
            if (attackVerticalGap > this.meleeVerticalReachPx()) return targetX;

            const verticalBodyGap = Math.max(0,
                verticalCenterGap - enemyHalfHeight -
                this.playerCollisionHalfHeight(unit)
            );
            if (verticalBodyGap > safeStrikeRange) return targetX;

            const horizontalBodyGap = Math.max(0,
                Math.abs(Number(targetX) - Number(enemy.x)) -
                this.enemyBodyHalfWidth(enemy) -
                this.playerCollisionHalfWidth(unit)
            );
            if (Math.hypot(horizontalBodyGap, verticalBodyGap) <= safeStrikeRange) {
                return targetX;
            }

            const maxHorizontalBodyGap = Math.sqrt(Math.max(
                0,
                safeStrikeRange * safeStrikeRange - verticalBodyGap * verticalBodyGap
            ));
            const approachDirection = Number(targetX) >= Number(enemy.x) ? 1 : -1;
            const bodyEdgeDistance = this.enemyBodyHalfWidth(enemy) +
                this.playerCollisionHalfWidth(unit) + maxHorizontalBodyGap;
            const strikeRangeTargetX = Number(enemy.x) +
                approachDirection * bodyEdgeDistance;

            // Preserve the assigned side and only move the stopping point closer.
            return approachDirection > 0
                ? Math.min(Number(targetX), strikeRangeTargetX)
                : Math.max(Number(targetX), strikeRangeTargetX);
        }

        warriorPursuitTargetPoint(unit, enemy, order = null) {
            const activeOrder = order && order.enemy === enemy
                ? order : this.getWarriorPursuitOrder(unit);
            if (!unit || !enemy || !activeOrder || activeOrder.enemy !== enemy) return null;

            const offsets = this.regularMeleePursuitOffsets(unit, enemy);
            const desiredTargetX = activeOrder.side === "rear"
                ? this.meleePursuitRearTargetX(enemy, activeOrder.offset, unit) + offsets.x
                : this.meleePursuitTargetXForUnit(enemy, activeOrder.offset, unit, offsets.x);
            const targetRow = this.nearestEnemyFootprintRow(enemy, unit.y);
            if (activeOrder.source === "auto") unit.autoPursuitRow = targetRow;
            const targetY = enemy.isBoss
                ? this.bossPursuitTargetY(unit, enemy, targetRow)
                : this.meleePursuitTargetYForUnit(enemy, unit, offsets.y);
            const targetX = this.knightPursuitTargetXWithinStrikeRange(
                unit, enemy, desiredTargetX, targetY
            );

            return { x: targetX, y: targetY, row: targetRow, side: activeOrder.side };
        }

        moveWarriorPursuitStep(unit, enemy, dt, speed) {
            if (!this.usesObstacleAwareMeleePursuit(unit) || !unit.alive ||
                !enemy || !enemy.active || !enemy.alive) return false;

            // If the enemy has already crossed to Saren's rear, do not run
            // around its back or detour above/below it to manufacture a front.
            // Auto Battle will release and reacquire a valid forward target.
            if (unit.className === "WARRIOR" && !this.isWarriorOnFrontSideOfEnemy(unit, enemy)) return true;

            const order = this.getWarriorPursuitOrder(unit);
            const targetPoint = this.warriorPursuitTargetPoint(unit, enemy, order);
            if (!targetPoint) return false;
            const targetX = targetPoint.x;
            const targetY = targetPoint.y;
            // Manual and Auto use the same obstacle-aware route for regular
            // enemies. The assigned target is excluded by the waypoint helper,
            // so Saren bypasses blockers without orbiting her own target.
            // Bosses retain their dedicated staged approach.
            const waypoint = enemy.isBoss
                ? { x: targetX, y: targetY }
                : this.warriorPursuitWaypoint(unit, enemy, targetX, targetY);
            const dx = waypoint.x - unit.x;
            const dy = waypoint.y - unit.y;
            const step = Math.max(0, Number(speed) || 0) * Math.max(0, Number(dt) || 0);
            const staged = enemy.isBoss && this.shouldStageBossPursuitMovement(unit, targetX, targetY);
            let nextX = unit.x;
            let nextY = unit.y;
            if (staged) {
                nextY = Math.abs(dy) <= step || Math.abs(dy) < 0.5
                    ? targetY : unit.y + Math.sign(dy) * step;
            } else {
                const distance = Math.hypot(dx, dy);
                if (distance <= step || distance < 0.5) {
                    nextX = waypoint.x;
                    nextY = waypoint.y;
                } else if (distance > 0) {
                    nextX = unit.x + dx / distance * step;
                    nextY = unit.y + dy / distance * step;
                }
            }
            if (!enemy.isBoss && !this.warriorCanMoveAlongSegment(
                unit, unit.x, unit.y, nextX, nextY, enemy
            )) {
                nextX = unit.x;
                nextY = unit.y;
            }
            unit.x = nextX;
            unit.y = nextY;
            unit.lane = this.nearestPlayerLane(unit.y);
            unit.manualReturnToFormation = false;
            this.positionUnitSprite(unit);
            return true;
        }

        updateManualTargetOrders(dt) {
            const step = this._manualPursuitSpeed * dt;
            this.stabilizeActiveBossMeleePursuit();
            for (const unit of this._players) {
                if (!unit.alive || unit === this._selectedPlayer && this._isDraggingPlayer ||
                    this.isPlayerActionLocked(unit)) continue;

                const target = unit.manualTargetEnemy;
                if (target && (!target.active || !target.alive)) {
                    const continued = this.handleManualPursuitTargetLoss(unit, target);
                    if (!continued) {
                        this.showStatusMessage(`${unit.name}: FOCUS TARGET DEFEATED - RETURNING TO FORMATION`);
                    }
                }

                if (unit.manualTargetEnemy) {
                    if (unit._ccBossPursuitHoldPosition &&
                        unit.manualTargetEnemy.isBoss) continue;
                    // AoE evacuation is allowed to take over temporarily when
                    // Auto Battle is enabled. The focus order resumes afterwards.
                    if (this._autoBattle && unit.autoEvading) continue;
                    const enemy = unit.manualTargetEnemy;
                    if (!enemy.active || !enemy.alive) continue;
                    if (this.usesObstacleAwareMeleePursuit(unit)) {
                        this.moveWarriorPursuitStep(unit, enemy, dt, this._manualPursuitSpeed);
                        continue;
                    }
                    const targetRow = this.nearestEnemyFootprintRow(enemy, unit.y);
                    const offsets = this.regularMeleePursuitOffsets(unit, enemy);
                    const targetX = unit.manualTargetSide === "rear"
                        ? this.meleePursuitRearTargetX(enemy, unit.manualTargetOffset, unit) + offsets.x
                        : this.meleePursuitTargetXForUnit(
                            enemy, unit.manualTargetOffset, unit, offsets.x
                        );
                    const targetY = enemy.isBoss
                        ? this.bossPursuitTargetY(unit, enemy, targetRow)
                        : this.meleePursuitTargetYForUnit(enemy, unit, offsets.y);
                    const dx = targetX - unit.x;
                    const dy = targetY - unit.y;
                    const staged = enemy.isBoss &&
                        this.shouldStageBossPursuitMovement(unit, targetX, targetY);
                    let nextX = unit.x;
                    let nextY = unit.y;
                    if (staged) {
                        nextY = Math.abs(dy) <= step || Math.abs(dy) < 0.5
                            ? targetY : unit.y + Math.sign(dy) * step;
                    } else {
                        const distance = Math.sqrt(dx * dx + dy * dy);
                        if (distance <= step || distance < 0.5) {
                            nextX = targetX;
                            nextY = targetY;
                        } else {
                            nextX = unit.x + dx / distance * step;
                            nextY = unit.y + dy / distance * step;
                        }
                    }
                    unit.x = nextX;
                    unit.y = nextY;
                    unit.lane = this.nearestPlayerLane(unit.y);
                    unit.manualReturnToFormation = false;
                    this.positionUnitSprite(unit);
                    continue;
                }

                if (unit.manualReturnToFormation && !this._autoBattle) {
                    const homeX = this._layout.playerGridXs[unit.col];
                    const homeY = this._layout.laneYs[unit.row];
                    const dx = homeX - unit.x;
                    const dy = homeY - unit.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    if (distance <= step || distance < 0.5) {
                        unit.x = homeX;
                        unit.y = homeY;
                        unit.lane = unit.row;
                        unit.manualReturnToFormation = false;
                    } else {
                        unit.x += dx / distance * step;
                        unit.y += dy / distance * step;
                        unit.lane = this.nearestPlayerLane(unit.y);
                    }
                    this.positionUnitSprite(unit);
                } else if (unit.manualReturnToFormation && this._autoBattle) {
                    // Once the order ends, Auto Battle takes back formation duty.
                    unit.manualReturnToFormation = false;
                    this._autoPlanTimer = 0;
                }
            }
        }

        playerCollisionHalfWidth(unit) {
            const animation = unit && unit._ccActorAnimation;
            const animated = !!animation;
            const scale = unit && unit.sprite && unit.sprite.scale
                ? Math.abs(Number(unit.sprite.scale.x) || 1) : 1;
            const baseHalfWidth = animated ? 66 : Math.max(32, 112 * scale * 0.38);

            // Saren's current visual crop is 172px wide and shifted 20px left
            // of her logical root. The farthest visual edge is therefore 106px
            // from the root, not the old generic 66px animated-ally footprint.
            // Derive the extent from the active profile so future pivot/size
            // calibration automatically stays in sync with collision geometry.
            const profile = animation && animation.profile;
            if (this.usesObstacleAwareMeleePursuit(unit) && profile) {
                const displayWidth = Number(profile.displayWidth);
                const artOffsetX = Number(profile.artOffsetX) || 0;
                if (Number.isFinite(displayWidth) && displayWidth > 0) {
                    return Math.max(baseHalfWidth,
                        displayWidth * 0.5 + Math.abs(artOffsetX));
                }
            }
            return baseHalfWidth;
        }

        playerCollisionHalfHeight(unit) {
            const animated = !!(unit && unit._ccActorAnimation);
            const scale = unit && unit.sprite && unit.sprite.scale
                ? Math.abs(Number(unit.sprite.scale.y) || 1) : 1;
            return animated ? 54 : Math.max(24, 74 * scale * 0.36);
        }

        areBossPursuersBothAttackReady(a, b) {
            if (!a || !b || !a.alive || !b.alive) return false;
            const boss = this.bossPursuitTargetFor(a);
            if (!boss || boss !== this.bossPursuitTargetFor(b)) return false;

            // An edge-constrained one-row boss can leave a few pixels of
            // unavoidable actor-footprint overlap even at the widest legal
            // vertical spacing. Once both allies are genuinely in strike range
            // of that same boss, do not let the overlap shove either one out
            // of range or block the attack. The exception is not active while
            // either unit is still approaching or cannot currently hit.
            return this.playerAttackDistanceToEnemy(boss, a) <= this.playerStrikeRangePx(a) &&
                this.playerAttackDistanceToEnemy(boss, b) <= this.playerStrikeRangePx(b);
        }

        hasOverlappingAllyBody(unit) {
            if (!unit || !Array.isArray(this._players) ||
                this.isUnitInEnemyCombatZone(unit)) return false;
            const halfWidth = this.playerCollisionHalfWidth(unit);
            const halfHeight = this.playerCollisionHalfHeight(unit);
            return this._players.some(other => {
                if (!other || other === unit || !other.alive ||
                    this.isUnitInEnemyCombatZone(other)) return false;
                if (this.areBossPursuersBothAttackReady(unit, other)) return false;
                const requiredX = halfWidth + this.playerCollisionHalfWidth(other) + 2;
                const requiredY = halfHeight + this.playerCollisionHalfHeight(other) + 2;
                return Math.abs(unit.x - other.x) < requiredX &&
                    Math.abs(unit.y - other.y) < requiredY;
            });
        }

        resolveAllyCollisions() {
            if (!Array.isArray(this._players) || this._players.length < 2) return;

            // The legal cell reservations prevent duplicate destinations, but
            // two allies can still cross paths while moving diagonally between
            // distinct cells. Resolve their visible battlefield footprints
            // after all movement has been applied, using one shared position
            // snapshot per pass so update order cannot make them vibrate.
            const units = this._players.filter(unit => unit && unit.alive &&
                !(unit === this._selectedPlayer && this._isDraggingPlayer));
            if (units.length < 2) return;

            const halfWidth = unit => this.playerCollisionHalfWidth(unit);
            const halfHeight = unit => this.playerCollisionHalfHeight(unit);
            // WARRIOR / Saren owns the front-edge engagement slot. A pursuing
            // KNIGHT is still movable: its collision correction is persisted as
            // a pursuit offset below, so it can separate without losing its target.
            const isWarriorPursuitAnchor = unit => !!(unit &&
                unit.role === "melee" && unit.className === "WARRIOR" &&
                (this.regularMeleePursuitTargetFor(unit) || this.bossPursuitTargetFor(unit)));

            for (let pass = 0; pass < 3; pass++) {
                const snapshot = new Map(units.map(unit => [
                    unit, { x: unit.x, y: unit.y }
                ]));
                const corrections = new Map(units.map(unit => [
                    unit, { x: 0, y: 0 }
                ]));
                const bossOffsetCorrections = new Map(units.map(unit => [unit, 0]));
                const regularPursuitCorrections = new Map(units.map(unit => [
                    unit, { x: 0, y: 0 }
                ]));
                const recordRegularPursuitCorrection = (unit, dx, dy) => {
                    if (this.isUnitInEnemyCombatZone(unit) ||
                        !this.regularMeleePursuitTargetFor(unit)) return;
                    const correction = regularPursuitCorrections.get(unit);
                    correction.x += dx;
                    correction.y += dy;
                };
                let resolvedAny = false;

                for (let i = 0; i < units.length; i++) {
                    const a = units[i];
                    const pa = snapshot.get(a);
                    for (let j = i + 1; j < units.length; j++) {
                        const b = units[j];
                        const pb = snapshot.get(b);
                        // Keep ally separation inside the player formation only.
                        // Once either unit crosses into the enemy field, the pair
                        // must not shove, orbit, or action-lock one another.
                        if (this.isUnitInEnemyCombatZone(a) ||
                            this.isUnitInEnemyCombatZone(b)) continue;
                        if (this.areBossPursuersBothAttackReady(a, b)) continue;
                        const minX = halfWidth(a) + halfWidth(b) + 2;
                        const minY = halfHeight(a) + halfHeight(b) + 2;
                        const dx = pa.x - pb.x;
                        const dy = pa.y - pb.y;
                        const absX = Math.abs(dx);
                        const absY = Math.abs(dy);
                        if (absX >= minX || absY >= minY) continue;

                        const ca = corrections.get(a);
                        const cb = corrections.get(b);
                        const aCollisionAnchor = this.isPlayerActionLocked(a) ||
                            isWarriorPursuitAnchor(a);
                        const bCollisionAnchor = this.isPlayerActionLocked(b) ||
                            isWarriorPursuitAnchor(b);
                        const sharedBoss = this.bossPursuitTargetFor(a);
                        const sharesBossPursuit = !!sharedBoss &&
                            sharedBoss === this.bossPursuitTargetFor(b);
                        if (aCollisionAnchor && bCollisionAnchor) continue;

                        // The overlap checks use strict "<" comparisons. A small
                        // extra clearance avoids leaving a pair microscopically
                        // inside the threshold due to floating-point rounding.
                        const separationMargin = aCollisionAnchor !== bCollisionAnchor ? 0.5 : 0;
                        const overlapX = minX - absX + separationMargin;
                        const overlapY = minY - absY + separationMargin;

                        // Prefer a vertical sidestep when possible. Pushing
                        // two crossing allies horizontally can deadlock them at
                        // the crossing point. Normal movement may return a unit
                        // to its target lane after passing; same-boss pursuers
                        // retain this correction as part of their target offset.
                        const aMinY = this._layout.top + halfHeight(a) + 2;
                        const aMaxY = this._layout.bottom - halfHeight(a) - 2;
                        const bMinY = this._layout.top + halfHeight(b) + 2;
                        const bMaxY = this._layout.bottom - halfHeight(b) - 2;
                        let aDirection;
                        if (dy > 0) aDirection = 1;       // A is below B.
                        else if (dy < 0) aDirection = -1; // A is above B.
                        else {
                            const aUpBDown = (pa.y - aMinY) + (bMaxY - pb.y);
                            const aDownBUp = (aMaxY - pa.y) + (pb.y - bMinY);
                            aDirection = aUpBDown >= aDownBUp ? -1 : 1;
                        }
                        const bDirection = -aDirection;
                        const roomA = aDirection < 0 ? pa.y - aMinY : aMaxY - pa.y;
                        const roomB = bDirection < 0 ? pb.y - bMinY : bMaxY - pb.y;

                        if (roomA + roomB >= overlapY) {
                            if (aCollisionAnchor) {
                                const pushB = bDirection * Math.min(roomB, overlapY);
                                cb.y += pushB;
                                recordRegularPursuitCorrection(b, 0, pushB);
                                if (sharesBossPursuit) {
                                    bossOffsetCorrections.set(b,
                                        bossOffsetCorrections.get(b) + pushB);
                                }
                            } else if (bCollisionAnchor) {
                                const pushA = aDirection * Math.min(roomA, overlapY);
                                ca.y += pushA;
                                recordRegularPursuitCorrection(a, 0, pushA);
                                if (sharesBossPursuit) {
                                    bossOffsetCorrections.set(a,
                                        bossOffsetCorrections.get(a) + pushA);
                                }
                            } else {
                                let pushA = Math.min(roomA, overlapY * 0.5);
                                let pushB = Math.min(roomB, overlapY - pushA);
                                if (pushA + pushB < overlapY) {
                                    pushA = Math.min(roomA, overlapY - pushB);
                                    pushB = Math.min(roomB, overlapY - pushA);
                                }
                                const deltaA = aDirection * pushA;
                                const deltaB = bDirection * pushB;
                                ca.y += deltaA;
                                cb.y += deltaB;
                                recordRegularPursuitCorrection(a, 0, deltaA);
                                recordRegularPursuitCorrection(b, 0, deltaB);
                                if (sharesBossPursuit) {
                                    bossOffsetCorrections.set(a,
                                        bossOffsetCorrections.get(a) + deltaA);
                                    bossOffsetCorrections.set(b,
                                        bossOffsetCorrections.get(b) + deltaB);
                                }
                            }
                        } else {
                            // The battlefield edge leaves too little room for a
                            // vertical sidestep, so use a horizontal separation.
                            const direction = dx === 0 ? (i < j ? -1 : 1) : Math.sign(dx);
                            if (aCollisionAnchor) {
                                const pushB = -direction * overlapX;
                                cb.x += pushB;
                                recordRegularPursuitCorrection(b, pushB, 0);
                            } else if (bCollisionAnchor) {
                                const pushA = direction * overlapX;
                                ca.x += pushA;
                                recordRegularPursuitCorrection(a, pushA, 0);
                            } else {
                                const push = overlapX * 0.51;
                                const pushA = direction * push;
                                const pushB = -direction * push;
                                ca.x += pushA;
                                cb.x += pushB;
                                recordRegularPursuitCorrection(a, pushA, 0);
                                recordRegularPursuitCorrection(b, pushB, 0);
                            }
                        }
                        resolvedAny = true;
                    }
                }

                if (!resolvedAny) break;
                for (const unit of units) {
                    if (this.isPlayerActionLocked(unit)) continue;
                    const correction = corrections.get(unit);
                    if (Math.abs(correction.x) < 0.01 && Math.abs(correction.y) < 0.01) continue;
                    unit.x += correction.x;
                    unit.y += correction.y;
                    const minY = this._layout.top + halfHeight(unit) + 2;
                    const maxY = this._layout.bottom - halfHeight(unit) - 2;
                    unit.y = Math.max(minY, Math.min(maxY, unit.y));
                    unit.lane = this.nearestPlayerLane(unit.y);
                    this.positionUnitSprite(unit);
                }
                for (const unit of units) {
                    const persistentY = bossOffsetCorrections.get(unit) || 0;
                    if (Math.abs(persistentY) > 0.01) {
                        unit._ccBossCollisionOffsetY =
                            (Number(unit._ccBossCollisionOffsetY) || 0) + persistentY;
                    }
                    const pursuitCorrection = regularPursuitCorrections.get(unit);
                    if (pursuitCorrection &&
                        (Math.abs(pursuitCorrection.x) > 0.01 ||
                         Math.abs(pursuitCorrection.y) > 0.01)) {
                        const target = this.regularMeleePursuitTargetFor(unit);
                        const offsets = this.regularMeleePursuitOffsets(unit, target);
                        const maxOffsetX = Math.max(72, this.playerCollisionHalfWidth(unit) * 1.5);
                        // Keep the complete physical sidestep. Clipping this to
                        // 1.5x the Actor half-height (81px for animated Actors)
                        // can be smaller than the required two-Actor clearance;
                        // the next movement frame then pulls the Actor back into
                        // the same collision and produces a visible up/down loop.
                        // Target-Y calculation still clamps the resulting point
                        // to the legal battlefield bounds.
                        const maxOffsetY = Math.max(60, this._layout.bottom - this._layout.top);
                        unit._ccRegularPursuitOffsetX = Math.max(-maxOffsetX,
                            Math.min(maxOffsetX, offsets.x + pursuitCorrection.x));
                        unit._ccRegularPursuitOffsetY = Math.max(-maxOffsetY,
                            Math.min(maxOffsetY, offsets.y + pursuitCorrection.y));
                    }
                }
            }
        }

        cellFromPointer(x, y) {
            const layout = this._layout;
            const firstX = layout.playerGridXs[0];
            const lastX = layout.playerGridXs[layout.playerGridXs.length - 1];
            const minX = firstX - layout.cellWidth * 0.5;
            const maxX = lastX + layout.cellWidth * 0.5;
            if (x < minX || x > maxX || y < layout.top || y > layout.bottom) return null;

            const col = Math.round((x - firstX) / layout.cellWidth);
            const row = Math.floor((y - layout.top) / layout.laneHeight);
            if (col < 0 || col >= this._playerCols || row < 0 || row >= PLAYER_ROWS) return null;
            return { row, col };
        }

        isPlayerCellOccupied(row, col, exceptUnit) {
            return this._players.some(unit => {
                if (!unit || unit === exceptUnit) return false;
                if (unit.alive && unit.row === row && unit.col === col) return true;
                return !!unit.deathCellReserved && (
                    (unit.row === row && unit.col === col) ||
                    (unit.autoTargetRow === row && unit.autoTargetCol === col)
                );
            });
        }

        isAutoCellReserved(row, col, exceptUnit) {
            return this._players.some(unit => unit !== exceptUnit &&
                (unit.alive || unit.deathCellReserved) &&
                unit.autoTargetRow === row && unit.autoTargetCol === col &&
                (unit.row !== row || unit.col !== col));
        }

        isAutoCellReservedByLockedUnit(row, col, exceptUnit) {
            return this._players.some(unit => {
                if (!unit || unit === exceptUnit || !unit.alive) return false;
                if (unit.autoTargetRow !== row || unit.autoTargetCol !== col ||
                    (unit.row === row && unit.col === col)) return false;
                const selectedDragging = unit === this._selectedPlayer && this._isDraggingPlayer;
                const manualFocus = unit.manualTargetEnemy &&
                    unit.manualTargetEnemy.active && unit.manualTargetEnemy.alive &&
                    !unit.autoEvading;
                return selectedDragging || unit.autoOverrideTimer > 0 || manualFocus;
            });
        }

        restorePlayerToCell(unit) {
            const start = this._dragStartCell || { row: unit.row, col: unit.col };
            unit.row = start.row;
            unit.lane = start.row;
            unit.col = start.col;
            unit.x = this._layout.playerGridXs[start.col];
            unit.y = this._layout.laneYs[start.row];
            unit.autoPursuitX = null;
            unit.autoPursuitRow = null;
            unit.autoPursuitEnemy = null;
            unit.autoPursuitOffset = 0;
        }

        refreshRangeDisplay() {
            if (!this._rangeBitmap) return;

            const unit = this._selectedPlayer;
            const enemy = this._selectedEnemy && this._selectedEnemy.active && this._selectedEnemy.alive
                ? this._selectedEnemy : null;
            const cell = unit
                ? (this._dragPreviewCell || { row: unit.row, col: unit.col })
                : null;
            // The selected enemy's footprint/threat rectangle is a live overlay.
            // Include its interpolated Y coordinate in the signature: during a
            // vertical lane transition, enemy.lane is updated to the destination
            // immediately while enemy.y animates from the origin to that row.
            // Without Y in the signature, the range bitmap redraws only once at
            // transition start and the rectangle appears stuck on the old row.
            const enemyVisualY = enemy && Number.isFinite(enemy.y) ? enemy.y : 0;
            const signature = unit
                ? `player:${unit.name}:${cell ? cell.row : -1}:${cell ? cell.col : -1}:${this.isPlayerCellOccupied(cell.row, cell.col, unit)}:${this._autoBattle && this.isAutoCellReservedByLockedUnit(cell.row, cell.col, unit)}`
                : enemy
                    ? `enemy:${enemy.name}:${enemy.x.toFixed(2)}:${enemyVisualY.toFixed(1)}:${enemy.lane}:${enemy.footprintCols}:${enemy.footprintRows}:${enemy.attackRange}:${enemy.attackPattern}`
                    : "none";
            if (signature === this._rangeDisplaySignature) return;
            this._rangeDisplaySignature = signature;
            this._rangeBitmap.clear();

            const layout = this._layout;
            if (unit && unit.alive) {
                // Preview range from the cell the unit would occupy if released now.
                if (!cell || cell.row < 0 || cell.row >= PLAYER_ROWS ||
                    cell.col < 0 || cell.col >= this._playerCols) return;

                const originX = layout.playerGridXs[cell.col];
                const originY = layout.laneYs[cell.row];
                const bodyHalfHeight = layout.laneHeight * 0.40;
                const occupied = this.isPlayerCellOccupied(cell.row, cell.col, unit) ||
                    (this._autoBattle &&
                        this.isAutoCellReservedByLockedUnit(cell.row, cell.col, unit));
                const autoReserved = !occupied && this._autoBattle &&
                    this.isAutoCellReserved(cell.row, cell.col, unit);
                const rangeColor = occupied ? "#a94c56" :
                    (autoReserved ? "#b8874e" :
                        (unit.role === "ranged" ? "#4587a4" : "#a1844e"));
                const isMelee = unit.role === "melee";
                const verticalReach = isMelee
                    ? this.meleeVerticalReachPx() : this.rangedAttackVerticalReachPx();
                const previewTop = Math.max(layout.top, originY - verticalReach - bodyHalfHeight);
                const previewBottom = Math.min(layout.bottom, originY + verticalReach + bodyHalfHeight);
                for (let y = previewTop; y <= previewBottom; y += 2) {
                    const verticalGap = Math.max(0, Math.abs(y - originY) - bodyHalfHeight);
                    if (verticalGap > verticalReach) continue;
                    const radiusX = isMelee ? unit.range :
                        this.rangedAttackHorizontalReachPx(unit.range, verticalGap);
                    const left = Math.max(layout.left, originX - radiusX);
                    const right = Math.min(originX, layout.baseX);
                    if (right > left) this._rangeBitmap.fillRect(left, y, right - left, 2, rangeColor);
                }
                this._rangeBitmap.fillRect(originX - 3, originY - 4, 6, 8,
                    occupied ? "#ff7777" : (autoReserved ? "#f2b76a" : "#ffe28a"));

                const cellLeft = originX - layout.cellWidth * 0.5;
                const cellTop = layout.top + cell.row * layout.laneHeight;
                const borderColor = occupied ? "#ff6b6b" :
                    (autoReserved ? "#e3a457" : "#ffe28a");
                const cellTint = occupied ? "rgba(255, 107, 107, 0.14)" :
                    (autoReserved ? "rgba(227, 164, 87, 0.12)" :
                        "rgba(255, 226, 138, 0.10)");
                this._rangeBitmap.fillRect(cellLeft + 1, cellTop + 1,
                    Math.max(0, layout.cellWidth - 2), Math.max(0, layout.laneHeight - 2), cellTint);
                const borderSize = 4;
                this._rangeBitmap.fillRect(cellLeft, cellTop, layout.cellWidth, borderSize, borderColor);
                this._rangeBitmap.fillRect(cellLeft, cellTop + layout.laneHeight - borderSize,
                    layout.cellWidth, borderSize, borderColor);
                this._rangeBitmap.fillRect(cellLeft, cellTop, borderSize, layout.laneHeight, borderColor);
                this._rangeBitmap.fillRect(cellLeft + layout.cellWidth - borderSize, cellTop,
                    borderSize, layout.laneHeight, borderColor);

                const rangeLabelWidth = originX - layout.left - 12;
                if (rangeLabelWidth >= 96) {
                    this._rangeBitmap.fontSize = 13;
                    this._rangeBitmap.textColor = "#ffffff";
                    this._rangeBitmap.drawText(
                        unit.rangeCells
                            ? `${unit.className} ${unit.rangeCells} CELLS H / 0.8 LANE V`
                            : (unit.className === "WARRIOR" || unit.className === "KNIGHT"
                                ? `HIT GAP ${Math.round(this.playerStrikeRangePx(unit))} PX | ENGAGE ${Math.round(unit.range)} PX`
                                : (unit.role === "melee"
                                    ? `MELEE ${Math.round(unit.range)} PX | VERTICAL ALIGNMENT`
                                    : `2D RANGE ${Math.round(unit.range)} PX`)),
                        layout.left + 6, Math.max(layout.top + 2, originY - 20),
                        Math.max(80, rangeLabelWidth), 20, "left"
                    );
                }
                return;
            }

            if (!enemy) return;

            const footprintWidth = this.enemyWidthPx(enemy);
            const footprintHeight = this.enemyHeightPx(enemy);
            const footprintLeft = enemy.x - footprintWidth * 0.5;
            const footprintTop = enemyVisualY - footprintHeight * 0.5;
            const range = Math.max(0, enemy.attackRange || 0);
            const bodyHalfWidth = this.enemyHasLargeFootprint(enemy) ? footprintWidth * 0.5 : 0;
            const bodyHalfHeight = this.enemyBodyHalfHeight(enemy);
            const verticalReach = enemy.isRangedEnemy
                ? this.rangedAttackVerticalReachPx() : range;
            const threatTop = Math.max(layout.top, enemyVisualY - bodyHalfHeight - verticalReach);
            const threatBottom = Math.min(layout.bottom, enemyVisualY + bodyHalfHeight + verticalReach);
            let bandLeft = layout.baseX;
            let bandRight = layout.left;

            // All enemy types threaten any ally inside their 2D radius. Bosses
            // naturally gain extra reach from their larger physical footprint.
            for (let y = threatTop; y <= threatBottom; y += enemy.isRangedEnemy ? 2 : 4) {
                const verticalGap = Math.max(0, Math.abs(y - enemyVisualY) - bodyHalfHeight);
                if (verticalGap > verticalReach) continue;
                const horizontalRadius = enemy.isRangedEnemy
                    ? this.rangedAttackHorizontalReachPx(range, verticalGap)
                    : Math.sqrt(Math.max(0, range * range - verticalGap * verticalGap));
                const left = Math.max(layout.left, enemy.x - horizontalRadius - bodyHalfWidth);
                const right = Math.min(layout.baseX, enemy.x + horizontalRadius + bodyHalfWidth);
                if (right <= left) continue;
                this._rangeBitmap.fillRect(left, y, right - left,
                    enemy.isRangedEnemy ? 2 : 4, "#b6404d");
                bandLeft = Math.min(bandLeft, left);
                bandRight = Math.max(bandRight, right);
            }

            // Outline the complete boss / enemy footprint at its real position.
            const outline = "#ffb0a8";
            const border = 4;
            this._rangeBitmap.fillRect(footprintLeft, footprintTop, footprintWidth, border, outline);
            this._rangeBitmap.fillRect(footprintLeft, footprintTop + footprintHeight - border,
                footprintWidth, border, outline);
            this._rangeBitmap.fillRect(footprintLeft, footprintTop, border, footprintHeight, outline);
            this._rangeBitmap.fillRect(footprintLeft + footprintWidth - border, footprintTop,
                border, footprintHeight, outline);

            const bandWidth = Math.max(0, bandRight - bandLeft);
            if (bandWidth >= 80) {
                this._rangeBitmap.fontSize = 13;
                this._rangeBitmap.textColor = "#ffffff";
                const rangeLabel = enemy.attackRangeCells
                    ? `${enemy.attackRangeCells} CELLS H / 0.8 LANE V`
                    : `2D RANGE ${Math.round(range)} PX`;
                this._rangeBitmap.drawText(
                    `${rangeLabel} | ${this.enemyPatternLabel(enemy)}`,
                    bandLeft + 5, Math.max(layout.top + 2, footprintTop - 20),
                    Math.max(70, bandWidth - 12), 20, "left"
                );
            }
        }

        selectedPlayerSpriteToTop(unit) {
            if (unit.sprite && this.getChildIndex(unit.sprite) < this.children.length - 2) {
                this.removeChild(unit.sprite);
                this.addChild(unit.sprite);
            }
        }

        pointInRect(x, y, rect) {
            return x >= rect.x && x <= rect.x + rect.width &&
                y >= rect.y && y <= rect.y + rect.height;
        }

        showStatusMessage(message) {
            this._statusMessage = message;
            this._statusTimer = 1.8;
            this._lastHudText = "";
        }

        areRegularEnemiesCleared() {
            return this._enemies.filter(enemy => !enemy.isBoss)
                .every(enemy => enemy.active && !enemy.alive);
        }

        enemySelectionHitbox(enemy) {
            if (!enemy) return null;
            const rectangles = [];
            const addSpriteBounds = (sprite, fallbackWidth, fallbackHeight, requireLoadedBitmap = false) => {
                if (!sprite || sprite.visible === false) return;
                const bitmap = sprite.bitmap;
                const bitmapWidth = Number(bitmap && bitmap.width);
                const bitmapHeight = Number(bitmap && bitmap.height);
                if (requireLoadedBitmap && (!(bitmapWidth > 0) || !(bitmapHeight > 0))) return;

                const scale = sprite.scale || {};
                const scaleX = Number.isFinite(Number(scale.x)) ? Math.abs(Number(scale.x)) : 1;
                const scaleY = Number.isFinite(Number(scale.y)) ? Math.abs(Number(scale.y)) : 1;
                const width = (bitmapWidth > 0 ? bitmapWidth : fallbackWidth) * scaleX;
                const height = (bitmapHeight > 0 ? bitmapHeight : fallbackHeight) * scaleY;
                const x = Number.isFinite(Number(sprite.x)) ? Number(sprite.x) : Number(enemy.x);
                const y = Number.isFinite(Number(sprite.y)) ? Number(sprite.y) : Number(enemy.y);
                const anchorX = sprite.anchor && Number.isFinite(Number(sprite.anchor.x))
                    ? Number(sprite.anchor.x) : 0.5;
                const anchorY = sprite.anchor && Number.isFinite(Number(sprite.anchor.y))
                    ? Number(sprite.anchor.y) : 0.5;
                if (!(width > 0) || !(height > 0) || !Number.isFinite(x) || !Number.isFinite(y)) return;

                rectangles.push({
                    left: x - width * anchorX,
                    right: x + width * (1 - anchorX),
                    top: y - height * anchorY,
                    bottom: y + height * (1 - anchorY)
                });
            };

            // Keep the tactical anchor selectable even when database artwork
            // is disabled, missing, or still loading.
            addSpriteBounds(enemy.sprite, 112, 74);
            // DatabaseBridge renders the real battler in a separate Sprite.
            // Use its actual loaded bitmap rectangle rather than the smaller,
            // intentionally transparent 112x74 tactical anchor.
            addSpriteBounds(
                enemy._ccDatabaseBattlerSprite,
                this.enemyWidthPx(enemy),
                this.enemyHeightPx(enemy),
                true
            );

            if (rectangles.length === 0) {
                const width = this.enemyWidthPx(enemy);
                const height = this.enemyHeightPx(enemy);
                const x = Number(enemy.x);
                const y = Number(enemy.y);
                if (!(width > 0) || !(height > 0) || !Number.isFinite(x) || !Number.isFinite(y)) return null;
                return {
                    left: x - width * 0.5,
                    right: x + width * 0.5,
                    top: y - height * 0.5,
                    bottom: y + height * 0.5
                };
            }

            return rectangles.reduce((bounds, rectangle) => ({
                left: Math.min(bounds.left, rectangle.left),
                right: Math.max(bounds.right, rectangle.right),
                top: Math.min(bounds.top, rectangle.top),
                bottom: Math.max(bounds.bottom, rectangle.bottom)
            }));
        }

        applyEnemySpriteScale(enemy) {
            if (!enemy || !enemy.sprite) return;
            const width = this.enemyWidthPx(enemy) * 0.88;
            const height = this.enemyHeightPx(enemy) * 0.78;
            // Scale to the full footprint instead of using a small fixed cap.
            // This matters for 3x3 Raid Bosses at 1280x720: the sprite must
            // visually match the same rectangle used by collision and targeting.
            enemy.sprite.scale.x = width / 112;
            // Preserve normal enemy height; multi-row bosses fill their rows.
            enemy.sprite.scale.y = enemy.footprintRows > 1 ? height / 74 : 0.88;
            enemy._cellVisualSignature = null;
        }

        findEnemyEntryX(enemy) {
            // Every enemy in the same occupied row enters single-file. A later
            // same-group member never reuses an earlier member's entry point;
            // it waits behind the rearmost living enemy until a cell is free.
            const width = this.enemyWidthPx(enemy);
            const enemyIndex = this._enemies.indexOf(enemy);
            const sameLane = this._enemies.filter((other, index) => index < enemyIndex &&
                other.active && other.alive && this.enemyRowsOverlap(other, enemy));
            if (sameLane.length === 0) return this._layout.left + width * 0.5 + 6;

            const rearmostRearEdge = Math.min(...sameLane.map(other => {
                // While an earlier member is still entering, queue behind its
                // planned target rather than its shared off-screen start point.
                const anchorX = other.isEntering && Number.isFinite(other.entryTargetX)
                    ? other.entryTargetX : other.x;
                return anchorX - this.enemyWidthPx(other) * 0.5;
            }));
            const legacyCenterGap = Math.max(78, this._layout.cellWidth * 0.9);
            const minimumEdgeGap = Math.max(14, legacyCenterGap - this._layout.cellWidth + 8);
            return rearmostRearEdge - minimumEdgeGap - width * 0.5;
        }
        updateBattleLogic(dt) {
            if (this._pendingBattleResult) return;
            this.updatePlayerHitStunTimers(dt);
            this._spawnElapsed += dt;
            this.updateWaveProgression(dt);
            if (this._pendingBattleResult) return;
            // Once the regular wave is cleared, schedule the boss at least one
            // second ahead. This guarantees a visible footprint/spawn arrow even
            // when the regular enemies take longer than the original wave timer.
            if (!this._bossSpawnScheduled && this._settings.encounterType === "boss" &&
                this.areRegularEnemiesCleared()) {
                const boss = this._enemies.find(enemy => enemy.isBoss);
                if (boss) {
                    boss.spawnDelay = this._spawnElapsed + ENEMY_SPAWN_WARNING_DURATION;
                    boss.spawnWarningScheduled = true;
                    this._bossSpawnScheduled = true;
                    // Give the ranged formation its warning window to prepare
                    // firing positions before the boss physically enters. This
                    // forced plan runs even while other allies are moving.
                    this._autoPlanTimer = 0;
                    this._autoPlanForced = true;
                    if (this._autoBattle) {
                        this.showStatusMessage("BOSS INCOMING - RANGED UNITS TAKING FIRING POSITIONS");
                    }
                }
            }
            this.refreshSpawnIndicators();
            for (const enemy of this._enemies) {
                if (!enemy.active && enemy.spawnDelay <= this._spawnElapsed) {
                    // The final boss is a separate encounter phase. Do not
                    // materialize its large footprint while regular enemies
                    // are still alive on the field.
                    if (enemy.isBoss && !this.areRegularEnemiesCleared()) continue;
                    enemy.active = true;
                    const entryTargetX = this.findEnemyEntryX(enemy);
                    // Every enemy starts with its complete visible sprite outside
                    // the arena. A regular enemy uses a brisk entry; bosses retain
                    // their slower, larger-footprint intro. The destination is
                    // recalculated during movement so queued enemies can wait for
                    // earlier enemies to advance before crossing the grid boundary.
                    const footprintWidth = this.enemyWidthPx(enemy);
                    const spriteWidth = footprintWidth * 0.88;
                    const entryStartX = this._layout.left - spriteWidth / 2 - 16;
                    const entryDistance = Math.max(1, entryTargetX - entryStartX);
                    const entryDuration = enemy.isBoss
                        ? Math.max(1.0, Math.min(1.5,
                            1.0 + Math.max(0, (enemy.footprintCols || 1) - 2) * 0.18 +
                            Math.max(0, (enemy.footprintRows || 1) - 1) * 0.08))
                        : 0.48;
                    enemy.entryTargetX = entryTargetX;
                    enemy.entrySpeed = enemy.isBoss
                        ? Math.max(BOSS_ENTRY_SPEED_MIN, Math.min(BOSS_ENTRY_SPEED_MAX, entryDistance / entryDuration))
                        : Math.max(170, Math.min(260, entryDistance / entryDuration));
                    enemy.pendingAttack = null;
                    enemy.isEntering = true;
                    enemy.x = entryStartX;
                    enemy.sprite = this.makeUnitSprite(enemy, false);
                    this.applyEnemySpriteScale(enemy);
                    this.addChild(enemy.sprite);
                    this.positionUnitSprite(enemy);
                    this._spawnedCount++;
                    if (enemy.isBoss) {
                        // Re-plan immediately even if other allies are already moving.
                        this._autoPlanTimer = 0;
                        this._autoPlanForced = true;
                    }
                }
            }
            this.refreshSpawnIndicators();

            this.updateSkillTimers(dt);
            // Manual queued commands take first turn before Auto Battle can
            // restart movement, Auto Skill can choose a different skill, or
            // the next basic attack can begin. A completed one-shot animation
            // is visible as idle at this point on the following scene update.
            this.updateSkillCommandQueue();
            if (this._pendingBattleResult) return;
            this.updateAutoBattle(dt);
            this.updateManualTargetOrders(dt);
            this.resolveAllyCollisions();
            this.updatePlayerMovementStates();
            this.updateAutoSkills(dt);
            if (this._pendingBattleResult) return;
            this.updatePlayerAttacks(dt);
            if (this._result || this._pendingBattleResult) return;
            this.updateEnemyAttacksAndMovement(dt);
            this.refreshEnemyCellVisuals();
            this.refreshTelegraphDisplay();
            this.refreshLaneMoveDisplay();
        }

        meleePursuitTargetX(enemy, offset = 0, unit = null) {
            // Melee combat movement may cross the divider into the enemy zone,
            // but only as an automatic combat action. The manual placement API
            // remains bounded by cellFromPointer() to the ally-side 3x3 grid.
            const layout = this._layout;
            const gap = unit && unit.className === "WARRIOR"
                ? this.warriorFrontApproachGapPx(enemy, unit)
                : Math.max(20, Math.min(34, layout.cellWidth * 0.20));
            const minX = layout.left + layout.cellWidth * 0.55;
            const maxX = layout.baseX - Math.max(34, layout.cellWidth * 0.30);
            const bodyClearance = unit && unit.role === "melee" &&
                (!enemy.isBoss || this.usesObstacleAwareMeleePursuit(unit))
                ? this.playerCollisionHalfWidth(unit) : 0;
            const desired = this.enemyFrontEdge(enemy) + gap + bodyClearance +
                Math.max(0, offset || 0);
            return Math.max(minX, Math.min(maxX, desired));
        }

        meleePursuitTargetXForUnit(enemy, offset = 0, unit = null, collisionOffsetX = 0) {
            const targetX = this.meleePursuitTargetX(enemy, offset, unit);
            if (!unit || unit.className !== "WARRIOR" || !enemy) {
                return targetX + (Number(collisionOffsetX) || 0);
            }

            const layout = this._layout;
            const attackBounds = this.warriorFrontAttackableXBounds(enemy, unit);
            const arenaMinimumX = layout.left + layout.cellWidth * 0.55;
            const arenaMaximumX = layout.baseX - Math.max(34, layout.cellWidth * 0.30);
            const minimumX = Math.max(arenaMinimumX, attackBounds.minimumX);

            // No safe front-side point remains inside the battlefield. Do not
            // clamp to a point behind the enemy or move through its footprint.
            if (minimumX > arenaMaximumX) {
                return Number.isFinite(Number(unit.x)) ? Number(unit.x) : targetX;
            }

            // Collision separation may persist a positive X correction after
            // the ally has already cleared another unit. Cap that correction at
            // the farthest point whose complete 2D body gap remains attackable.
            // If vertical alignment is still out of range, keep the minimum safe
            // horizontal gap while the shared pursuit point corrects Y.
            const attackMaximumX = Math.max(minimumX, attackBounds.maximumX);
            const maximumX = Math.min(arenaMaximumX, attackMaximumX);
            const correctedX = targetX + (Number(collisionOffsetX) || 0);
            return Math.max(minimumX, Math.min(maximumX, correctedX));
        }

        warriorPursuitSideFor(unit, enemy, preferredSide = null) {
            if (!unit || !enemy || unit.className !== "WARRIOR") {
                return preferredSide === "rear" ? "rear" : "front";
            }
            // Saren always attacks from the base-facing side. Boss size and
            // multi-attacker spacing do not authorize a rear-side order.
            return "front";
        }

        meleePursuitRearTargetX(enemy, offset = 0, unit = null) {
            const layout = this._layout;
            const gap = Math.max(20, Math.min(34, layout.cellWidth * 0.20));
            const minX = layout.left + layout.cellWidth * 0.55;
            const maxX = layout.baseX - Math.max(34, layout.cellWidth * 0.30);
            const bodyClearance = unit && unit.role === "melee" && !enemy.isBoss
                ? this.playerCollisionHalfWidth(unit) : 0;
            const desired = this.enemyRearEdge(enemy) - gap - bodyClearance -
                Math.max(0, offset || 0);
            if (unit && unit.className === "WARRIOR") {
                const safeRearMaximum = this.enemyRearEdge(enemy) - gap - bodyClearance;
                // If the arena is too narrow to fit behind this enemy, hold
                // Saren's current legal X. Clamping to minX could put the
                // destination on the enemy's opposite side and pull her through it.
                if (safeRearMaximum < minX) {
                    return Math.max(minX, Math.min(maxX,
                        Number.isFinite(Number(unit.x)) ? Number(unit.x) : minX));
                }
                return Math.max(minX, Math.min(safeRearMaximum, desired));
            }
            return Math.max(minX, Math.min(maxX, desired));
        }

        knightAutoPursuitPointClearOfAllies(unit, targetX, targetY) {
            if (!unit || !this._layout || targetX < this._layout.splitX) return true;
            const halfWidth = this.playerCollisionHalfWidth(unit);
            const halfHeight = this.playerCollisionHalfHeight(unit);
            for (const other of this._players || []) {
                if (!other || other === unit || !other.alive ||
                    this.isUnitInEnemyCombatZone(other)) continue;
                const minimumX = halfWidth + this.playerCollisionHalfWidth(other) + 2;
                const minimumY = halfHeight + this.playerCollisionHalfHeight(other) + 2;
                if (Math.abs(targetX - other.x) < minimumX &&
                    Math.abs(targetY - other.y) < minimumY) return false;
            }
            return true;
        }

        knightAutoPursuitRouteCandidate(unit, enemy) {
            if (!unit || unit.className !== "KNIGHT" || unit.role !== "melee" ||
                !enemy || !enemy.active || !enemy.alive || enemy.isEntering) {
                return null;
            }
            if (enemy.isBoss) {
                return this.knightAutoBossPursuitRouteCandidate(unit, enemy);
            }

            const strikeRange = this.playerStrikeRangePx(unit);
            const currentGap = this.playerAttackDistanceToEnemy(enemy, unit);
            const sides = [
                { side: "front", x: this.meleePursuitTargetXForUnit(enemy, 0, unit) },
                { side: "rear", x: this.meleePursuitRearTargetX(enemy, 0, unit) }
            ].sort((a, b) =>
                Math.abs(a.x - unit.x) - Math.abs(b.x - unit.x)
            );

            if (currentGap <= strikeRange) {
                if (!this.knightAutoPursuitPointClearOfAllies(unit, unit.x, unit.y)) return null;
                const side = sides[0];
                const y = this.meleePursuitTargetYForUnit(enemy, unit, 0);
                return {
                    enemy,
                    side: side.side,
                    x: side.x,
                    y,
                    waypointX: unit.x,
                    waypointY: unit.y,
                    routeDistance: 0
                };
            }

            const savedPath = {
                target: unit._ccWarriorPathTarget,
                blocker: unit._ccWarriorPathBlocker,
                side: unit._ccWarriorPathSide,
                bypassY: unit._ccWarriorPathBypassY
            };
            let best = null;
            try {
                for (const side of sides) {
                    const targetY = this.meleePursuitTargetYForUnit(enemy, unit, 0);
                    const targetX = this.knightPursuitTargetXWithinStrikeRange(
                        unit, enemy, side.x, targetY
                    );
                    if (!this.knightAutoPursuitPointClearOfAllies(unit, targetX, targetY)) continue;

                    // Candidate inspection must not replace the active route
                    // state unless this enemy is actually selected.
                    unit._ccWarriorPathTarget = null;
                    unit._ccWarriorPathBlocker = null;
                    unit._ccWarriorPathSide = 0;
                    unit._ccWarriorPathBypassY = null;
                    const waypoint = this.warriorPursuitWaypoint(
                        unit, enemy, targetX, targetY
                    );
                    const routeDistance = Math.hypot(
                        waypoint.x - unit.x, waypoint.y - unit.y
                    );
                    if (routeDistance <= 0.5 ||
                        !this.warriorCanMoveAlongSegment(
                            unit, unit.x, unit.y, waypoint.x, waypoint.y, enemy
                        )) continue;

                    const candidate = {
                        enemy,
                        side: side.side,
                        x: targetX,
                        y: targetY,
                        waypointX: waypoint.x,
                        waypointY: waypoint.y,
                        routeDistance
                    };
                    if (!best || candidate.routeDistance < best.routeDistance) best = candidate;
                }
            } finally {
                unit._ccWarriorPathTarget = savedPath.target || null;
                unit._ccWarriorPathBlocker = savedPath.blocker || null;
                unit._ccWarriorPathSide = Number(savedPath.side) || 0;
                unit._ccWarriorPathBypassY =
                    savedPath.bypassY === undefined ? null : savedPath.bypassY;
            }
            return best;
        }

        knightAutoBossPursuitRouteCandidate(unit, boss) {
            if (!unit || unit.className !== "KNIGHT" || unit.role !== "melee" ||
                !boss || !boss.isBoss || !boss.active || !boss.alive || boss.isEntering ||
                !this._layout || typeof this.assignBossMeleePursuit !== "function") {
                return null;
            }

            // Probe the real boss-slot planner instead of estimating a boss
            // target from distance alone. Other living allies remain fixed
            // blockers during this probe, so Shizuru only considers a slot that
            // is clear of their current / committed positions.
            const living = (this._players || []).filter(other =>
                other && other.alive
            );
            if (!living.includes(unit)) return null;
            const fixed = living.filter(other => other !== unit);
            const saved = {};
            const fields = [
                "autoPursuitEnemy",
                "autoPursuitSide",
                "autoPursuitOffset",
                "autoPursuitRow",
                "autoPursuitX",
                "autoTargetRow",
                "autoTargetCol",
                "autoRangedTargetEnemy",
                "_ccBossCollisionOffsetY"
            ];
            for (const field of fields) saved[field] = unit[field];

            try {
                const assigned = this.assignBossMeleePursuit(boss, living, fixed);
                if (!assigned.has(unit) || unit.autoPursuitEnemy !== boss) return null;

                const point = this.bossPursuitTargetPoint(unit, boss);
                if (!point) return null;
                const routeDistance = Math.hypot(
                    point.x - unit.x,
                    point.y - unit.y
                );
                const inStrikeRange = this.playerAttackDistanceToEnemy(boss, unit) <=
                    this.playerStrikeRangePx(unit);
                if (routeDistance <= 0.5 && !inStrikeRange) return null;

                return {
                    enemy: boss,
                    side: unit.autoPursuitSide || "front",
                    x: point.x,
                    y: point.y,
                    row: point.row,
                    offset: Number(unit.autoPursuitOffset) || 0,
                    routeDistance
                };
            } finally {
                for (const field of fields) unit[field] = saved[field];
            }
        }

        findKnightAutoAlternateTarget(unit, currentTarget, state) {
            const blocked = new Set((state.blockedTargets || [])
                .filter(entry => entry && entry.enemy && entry.enemy.active && entry.enemy.alive)
                .map(entry => entry.enemy));
            const warrior = (this._players || []).find(player =>
                player && player.alive && player.className === "WARRIOR" &&
                player.role === "melee"
            );
            const warriorTarget = warrior && (
                warrior.manualTargetEnemy && warrior.manualTargetEnemy.active &&
                warrior.manualTargetEnemy.alive
                    ? warrior.manualTargetEnemy
                    : (warrior.autoPursuitEnemy && warrior.autoPursuitEnemy.active &&
                        warrior.autoPursuitEnemy.alive ? warrior.autoPursuitEnemy : null)
            );
            const currentIsWarriorTarget = !!warriorTarget && warriorTarget === currentTarget;
            const candidates = [];

            for (const enemy of this._enemies || []) {
                if (!enemy || enemy === currentTarget || !enemy.active || !enemy.alive ||
                    enemy.isEntering || blocked.has(enemy)) continue;
                // Avoid taking an ordinary target away from Saren. A shared boss
                // remains a valid last-resort fallback because boss approach
                // spacing is explicitly planned for multiple melee attackers.
                if (currentIsWarriorTarget && enemy === warriorTarget && !enemy.isBoss) continue;

                const route = this.knightAutoPursuitRouteCandidate(unit, enemy);
                if (!route) continue;
                const claimed = (this._players || []).some(other => {
                    if (!other || other === unit || !other.alive || other.role !== "melee") return false;
                    const manual = other.manualTargetEnemy;
                    const automatic = other.autoPursuitEnemy;
                    return (manual && manual.active && manual.alive && manual === enemy) ||
                        (automatic && automatic.active && automatic.alive && automatic === enemy);
                });
                candidates.push({
                    ...route,
                    isBoss: !!enemy.isBoss,
                    isWarriorTarget: enemy === warriorTarget,
                    claimed,
                    strategicScore: this.autoMeleeTargetScore
                        ? this.autoMeleeTargetScore(enemy, unit, unit.x, unit.y) : 0
                });
            }

            candidates.sort((a, b) =>
                Number(a.isBoss) - Number(b.isBoss) ||
                Number(a.isWarriorTarget) - Number(b.isWarriorTarget) ||
                Number(a.claimed) - Number(b.claimed) ||
                b.strategicScore - a.strategicScore ||
                a.routeDistance - b.routeDistance ||
                this.compareEnemyTargetPriority(a.enemy, b.enemy, unit.x, unit.y)
            );
            return candidates[0] || null;
        }

        restoreKnightAutoFallbackTarget(unit, defeatedTarget) {
            const state = unit && unit._ccKnightAutoPursuitState;
            if (!state || state.fallbackCurrent !== defeatedTarget ||
                !Array.isArray(state.fallbackStack)) return null;

            while (state.fallbackStack.length > 0) {
                const candidate = state.fallbackStack.pop();
                if (!candidate || !candidate.active || !candidate.alive || candidate.isEntering) continue;
                state.blockedTargets = (state.blockedTargets || [])
                    .filter(entry => entry && entry.enemy !== candidate);
                state.target = candidate;
                state.fallbackCurrent = candidate;
                state.noProgress = 0;
                state.retryCooldown = 0;
                state.lastX = unit.x;
                state.lastY = unit.y;
                return candidate;
            }

            state.target = null;
            state.fallbackCurrent = null;
            state.noProgress = 0;
            state.retryCooldown = 0;
            return null;
        }

        updateKnightAutoPursuitFallback(unit, target, dt) {
            if (!this._autoBattle || !unit || unit.className !== "KNIGHT" ||
                unit.role !== "melee" || unit.manualTargetEnemy ||
                !target || !target.active || !target.alive || target.isEntering) return false;

            let state = unit._ccKnightAutoPursuitState;
            if (!state) {
                state = {
                    target: target,
                    fallbackCurrent: null,
                    fallbackStack: [],
                    blockedTargets: [],
                    noProgress: 0,
                    retryCooldown: 0,
                    lastX: unit.x,
                    lastY: unit.y
                };
                unit._ccKnightAutoPursuitState = state;
                return false;
            }

            if (state.target !== target) {
                // Preserve the retry stack only while following the alternate
                // target selected by this fallback system. A normal planner
                // retarget starts a clean progress-tracking session.
                if (state.fallbackCurrent !== target) {
                    state.fallbackStack = [];
                    state.blockedTargets = [];
                    state.fallbackCurrent = null;
                }
                state.target = target;
                state.noProgress = 0;
                state.retryCooldown = 0;
                state.lastX = unit.x;
                state.lastY = unit.y;
                return false;
            }

            const elapsed = Math.max(0, Number(dt) || 0);
            state.retryCooldown = Math.max(0, (Number(state.retryCooldown) || 0) - elapsed);
            // Keep abandoned targets suppressed until they are explicitly
            // restored from the retry stack or become invalid. This prevents
            // Shizuru from oscillating between two inaccessible enemies.

            const currentGap = this.playerAttackDistanceToEnemy(target, unit);
            const inStrikeRange = currentGap <= this.playerStrikeRangePx(unit) + 1;
            const allyOverlapBlocksAttack = inStrikeRange && this.hasOverlappingAllyBody(unit);
            if (inStrikeRange && !allyOverlapBlocksAttack) {
                state.noProgress = 0;
                state.lastX = unit.x;
                state.lastY = unit.y;
                return false;
            }

            const moved = Number.isFinite(Number(state.lastX)) &&
                Number.isFinite(Number(state.lastY)) &&
                Math.hypot(unit.x - Number(state.lastX), unit.y - Number(state.lastY)) > 0.75;
            state.lastX = unit.x;
            state.lastY = unit.y;
            if (moved) {
                state.noProgress = 0;
                return false;
            }
            state.noProgress = (Number(state.noProgress) || 0) + elapsed;

            let routeHeld = allyOverlapBlocksAttack ||
                !!(target.isBoss && unit._ccBossPursuitHoldPosition);
            if (!target.isBoss) {
                const order = this.getWarriorPursuitOrder(unit);
                const point = this.warriorPursuitTargetPoint(unit, target, order);
                if (!point) {
                    routeHeld = true;
                } else {
                    const waypoint = this.warriorPursuitWaypoint(
                        unit, target, point.x, point.y
                    );
                    routeHeld = Math.hypot(
                        waypoint.x - unit.x, waypoint.y - unit.y
                    ) <= 0.5;
                }
            }

            const stuckLimit = routeHeld ? 0.80 : 1.50;
            if (state.noProgress < stuckLimit || state.retryCooldown > 0) return false;

            const alternate = this.findKnightAutoAlternateTarget(unit, target, state);
            if (!alternate) {
                // Keep the original pursuit order and retry periodically. If
                // its route opens, the normal movement pass resumes immediately.
                state.noProgress = stuckLimit;
                state.retryCooldown = 0.45;
                return false;
            }

            if (!Array.isArray(state.fallbackStack)) state.fallbackStack = [];
            state.fallbackStack.push(target);
            state.blockedTargets.push({ enemy: target });
            state.target = alternate.enemy;
            state.fallbackCurrent = alternate.enemy;
            state.noProgress = 0;
            state.retryCooldown = 0.35;
            state.lastX = unit.x;
            state.lastY = unit.y;

            unit.autoPursuitEnemy = alternate.enemy;
            unit.autoPursuitSide = alternate.side;
            unit.autoPursuitOffset = Number(alternate.offset) || 0;
            unit.autoPursuitRow = Number.isInteger(alternate.row)
                ? alternate.row
                : this.nearestEnemyFootprintRow(alternate.enemy, unit.y);
            unit.autoPursuitX = alternate.x;
            unit._ccWarriorPathTarget = null;
            unit._ccWarriorPathBlocker = null;
            unit._ccWarriorPathSide = 0;
            unit._ccWarriorPathBypassY = null;
            unit._ccRegularPursuitOffsetTarget = alternate.enemy.isBoss ? null : alternate.enemy;
            unit._ccRegularPursuitOffsetX = 0;
            unit._ccRegularPursuitOffsetY = 0;
            unit._ccBossCollisionOffsetY = 0;
            unit._ccBossPursuitHoldPosition = false;
            if (alternate.enemy.isBoss) this._autoPlanTimer = 0;

            this.showStatusMessage(unit.name + ": PURSUIT BLOCKED - SWITCHING TARGET");
            return true;
        }

        updateAutoBattle(dt) {
            const overrideExpired = [];
            for (const unit of this._players) {
                const remaining = Math.max(0, Number(unit.autoOverrideTimer) || 0);
                if (remaining > 0) {
                    const nextRemaining = remaining - dt;
                    // Absorb tiny floating-point residue at the three-second
                    // boundary so the handoff occurs on the intended 180th
                    // 60Hz update instead of slipping one frame later.
                    unit.autoOverrideTimer = nextRemaining <= 0.000001
                        ? 0 : nextRemaining;
                    if (unit.autoOverrideTimer <= 0) overrideExpired.push(unit);
                }
            }
            if (!this._autoBattle) {
                for (const unit of this._players || []) {
                    const state = unit && unit.className === "KNIGHT"
                        ? unit._ccKnightAutoPursuitState : null;
                    if (!state) continue;
                    state.noProgress = 0;
                    state.retryCooldown = 0;
                    state.lastX = unit.x;
                    state.lastY = unit.y;
                }
                return;
            }

            // A manually moved ally is fixed only during its three-second
            // override. Force a new formation plan on the exact frame that its
            // timer expires, even when other allies are still moving and the
            // normal planner's periodic timer has not elapsed.
            if (overrideExpired.length > 0) {
                this._autoPlanForced = true;
                this._autoPlanTimer = 0;
                const names = overrideExpired.map(unit => unit.name).filter(Boolean);
                this.showStatusMessage(names.length > 0
                    ? `AUTO CONTROL RESUMED: ${names.join(", ")}`
                    : "AUTO CONTROL RESUMED");
            }

            // Keep a valid forward target locked. If an enemy crosses behind
            // Saren, release it instead of sending her around its rear edge.
            let pursuitTargetLost = false;
            for (const unit of this._players) {
                const target = unit.autoPursuitEnemy;
                if (!target) continue;
                const targetPassedSaren = unit.className === "WARRIOR" &&
                    !this.isWarriorOnFrontSideOfEnemy(unit, target);
                if (!target.active || !target.alive || targetPassedSaren) {
                    const retryKnightTarget = unit.className === "KNIGHT"
                        ? this.restoreKnightAutoFallbackTarget(unit, target) : null;
                    unit.autoPursuitEnemy = null;
                    unit.autoPursuitX = null;
                    unit.autoPursuitRow = null;
                    unit.autoPursuitOffset = 0;
                    unit.autoPursuitSide = null;
                    unit._ccBossCollisionOffsetY = 0;
                    unit._ccBossPursuitHoldPosition = false;
                    unit._ccRegularPursuitOffsetTarget = null;
                    unit._ccRegularPursuitOffsetX = 0;
                    unit._ccRegularPursuitOffsetY = 0;
                    unit._ccWarriorPathTarget = null;
                    unit._ccWarriorPathBlocker = null;
                    unit._ccWarriorPathSide = 0;
                    unit._ccWarriorPathBypassY = null;
                    if (retryKnightTarget) {
                        const retryRoute = retryKnightTarget.isBoss
                            ? null : this.knightAutoPursuitRouteCandidate(unit, retryKnightTarget);
                        const retrySide = retryRoute ? retryRoute.side : "front";
                        const retryX = retryRoute ? retryRoute.x
                            : this.meleePursuitTargetXForUnit(retryKnightTarget, 0, unit);
                        const retryRow = this.nearestEnemyFootprintRow(retryKnightTarget, unit.y);
                        const retryY = retryKnightTarget.isBoss
                            ? this.bossPursuitTargetY(unit, retryKnightTarget, retryRow)
                            : this.meleePursuitTargetYForUnit(retryKnightTarget, unit, 0);
                        unit.autoPursuitEnemy = retryKnightTarget;
                        unit.autoPursuitSide = retrySide;
                        unit.autoPursuitOffset = 0;
                        unit.autoPursuitRow = retryRow;
                        unit.autoPursuitX = retryX;
                        unit._ccRegularPursuitOffsetTarget = retryKnightTarget;
                        const state = unit._ccKnightAutoPursuitState;
                        if (state) {
                            state.lastX = unit.x;
                            state.lastY = unit.y;
                            state.noProgress = 0;
                            state.retryCooldown = 0;
                        }
                    } else if (unit.className === "KNIGHT") {
                        unit._ccKnightAutoPursuitState = null;
                    }
                    pursuitTargetLost = true;
                } else {
                    if (unit.className === "WARRIOR") unit.autoPursuitSide =
                        this.warriorPursuitSideFor(unit, target, unit.autoPursuitSide);
                    unit.autoPursuitX = unit.autoPursuitSide === "rear"
                        ? this.meleePursuitRearTargetX(target, unit.autoPursuitOffset, unit)
                        : this.meleePursuitTargetXForUnit(
                            target, unit.autoPursuitOffset, unit,
                            this.regularMeleePursuitOffsets(unit, target).x
                        );
                    unit.autoPursuitRow = this.nearestEnemyFootprintRow(target, unit.y);
                }
            }

            const dangerCells = this.activeTelegraphCells();
            const dangerSignature = Array.from(dangerCells.keys()).sort().join("|");
            if (dangerSignature !== this._lastAutoDangerSignature) {
                this._lastAutoDangerSignature = dangerSignature;
                this._autoPlanTimer = 0;
            }
            if (dangerCells.size > 0) {
                this.applyAutoTelegraphEvasion(dangerCells);
            } else {
                for (const unit of this._players) {
                    unit.autoEvading = false;
                    unit._ccAutoEvadeX = null;
                    unit._ccAutoEvadeY = null;
                    unit._ccAutoEvadeBlocked = false;
                }
            }

            this._autoPlanTimer = Math.max(0, this._autoPlanTimer - dt);
            const targetXFor = unit => {
                if (unit.autoEvading && Number.isFinite(unit._ccAutoEvadeX) &&
                    Number.isFinite(unit._ccAutoEvadeY)) return unit._ccAutoEvadeX;
                const warriorOrder = this.usesObstacleAwareMeleePursuit(unit)
                    ? this.getWarriorPursuitOrder(unit) : null;
                if (warriorOrder && warriorOrder.source === "auto" &&
                    !warriorOrder.enemy.isBoss) {
                    const point = this.warriorPursuitTargetPoint(
                        unit, warriorOrder.enemy, warriorOrder
                    );
                    if (point) return point.x;
                }
                if (!Number.isFinite(unit.autoPursuitX)) {
                    return this._layout.playerGridXs[unit.autoTargetCol];
                }
                const offsets = this.regularMeleePursuitOffsets(unit);
                return unit.autoPursuitSide === "rear"
                    ? unit.autoPursuitX + offsets.x
                    : unit.autoPursuitX;
            };
            const targetYFor = unit => {
                if (unit.autoEvading && Number.isFinite(unit._ccAutoEvadeX) &&
                    Number.isFinite(unit._ccAutoEvadeY)) return unit._ccAutoEvadeY;
                const warriorOrder = this.usesObstacleAwareMeleePursuit(unit)
                    ? this.getWarriorPursuitOrder(unit) : null;
                if (warriorOrder && warriorOrder.source === "auto" &&
                    !warriorOrder.enemy.isBoss) {
                    const point = this.warriorPursuitTargetPoint(
                        unit, warriorOrder.enemy, warriorOrder
                    );
                    if (point) return point.y;
                }
                const pursuing = Number.isFinite(unit.autoPursuitX) &&
                    Number.isInteger(unit.autoPursuitRow) && unit.autoPursuitEnemy;
                if (pursuing && unit.autoPursuitEnemy.isBoss) {
                    return this.bossPursuitTargetY(unit, unit.autoPursuitEnemy, unit.autoPursuitRow);
                }
                if (pursuing) {
                    const offsets = this.regularMeleePursuitOffsets(unit);
                    return this.meleePursuitTargetYForUnit(
                        unit.autoPursuitEnemy, unit, offsets.y
                    );
                }
                return this._layout.laneYs[unit.autoTargetRow];
            };
            const moving = this._players.some(unit => unit.alive &&
                unit.autoOverrideTimer <= 0 && !(unit === this._selectedPlayer && this._isDraggingPlayer) &&
                !(unit.manualTargetEnemy && unit.manualTargetEnemy.active && unit.manualTargetEnemy.alive && !unit.autoEvading) &&
                (Math.abs(unit.x - targetXFor(unit)) > 3 ||
                 Math.abs(unit.y - targetYFor(unit)) > 3));
            const manualOrderEnded = this._players.some(unit => unit.alive && unit.manualReturnToFormation);
            if (this._autoPlanForced ||
                (this._autoPlanTimer <= 0 && (!moving || manualOrderEnded)) ||
                pursuitTargetLost || manualOrderEnded) {
                const activeEnemies = this._enemies.filter(enemy => enemy.active && enemy.alive);
                const announcedBoss = this._bossSpawnScheduled
                    ? this._enemies.find(enemy => enemy.isBoss && !enemy.active && enemy.alive)
                    : null;
                const planningEnemies = activeEnemies.length > 0
                    ? activeEnemies
                    : (announcedBoss ? [announcedBoss] : activeEnemies);
                this.planAutoFormation(planningEnemies);
                this._autoPlanTimer = 1.25;
                this._autoPlanForced = false;
            }

            // Last-line safety check for every Auto Battle destination.
            // It runs after both the normal planner and AoE evacuation, so no
            // assignment path can leave two living allies claiming one cell.
            this.enforceUniqueAutoBattleDestinations();
            this.stabilizeActiveBossMeleePursuit();

            const step = this._autoMoveSpeed * dt;
            for (const unit of this._players) {
                if (!unit.alive || this.isPlayerActionLocked(unit) ||
                    (unit === this._selectedPlayer && this._isDraggingPlayer) || unit.autoOverrideTimer > 0 ||
                    (unit.manualTargetEnemy && unit.manualTargetEnemy.active && unit.manualTargetEnemy.alive && !unit.autoEvading)) continue;
                if (this.moveAutoEvadingUnit(unit, dt)) continue;
                let warriorOrder = this.usesObstacleAwareMeleePursuit(unit)
                    ? this.getWarriorPursuitOrder(unit) : null;
                if (unit.className === "KNIGHT" && warriorOrder &&
                    warriorOrder.source === "auto") {
                    this.updateKnightAutoPursuitFallback(unit, warriorOrder.enemy, dt);
                    warriorOrder = this.getWarriorPursuitOrder(unit);
                }
                if (unit._ccBossPursuitHoldPosition) continue;
                const targetCol = unit.autoTargetCol;
                const pursuing = Number.isFinite(unit.autoPursuitX) &&
                    Number.isInteger(unit.autoPursuitRow);
                const targetRow = pursuing ? unit.autoPursuitRow : unit.autoTargetRow;
                if (warriorOrder && warriorOrder.source === "auto") {
                    const pursuitSpeed = warriorOrder.enemy.isBoss
                        ? this._autoMoveSpeed : this._manualPursuitSpeed;
                    this.moveWarriorPursuitStep(
                        unit, warriorOrder.enemy, dt, pursuitSpeed
                    );
                    continue;
                }
                if (targetRow == null || targetCol == null) continue;
                const targetX = targetXFor(unit);
                const targetY = pursuing && unit.autoPursuitEnemy
                    ? (unit.autoPursuitEnemy.isBoss
                        ? this.bossPursuitTargetY(unit, unit.autoPursuitEnemy, targetRow)
                        : this.meleePursuitTargetYForUnit(
                            unit.autoPursuitEnemy, unit,
                            this.regularMeleePursuitOffsets(unit).y
                        ))
                    : this._layout.laneYs[targetRow];
                const waypoint = pursuing && this.usesObstacleAwareMeleePursuit(unit) &&
                    unit.autoPursuitEnemy && !unit.autoPursuitEnemy.isBoss
                    ? this.warriorPursuitWaypoint(
                        unit, unit.autoPursuitEnemy, targetX, targetY
                    )
                    : { x: targetX, y: targetY };
                const moveTargetX = waypoint.x;
                const moveTargetY = waypoint.y;
                const dx = moveTargetX - unit.x;
                const dy = moveTargetY - unit.y;
                const staged = pursuing && unit.autoPursuitEnemy &&
                    unit.autoPursuitEnemy.isBoss &&
                    this.shouldStageBossPursuitMovement(unit, moveTargetX, moveTargetY);
                let nextX = unit.x;
                let nextY = unit.y;
                let arrivedAtCell = false;
                if (staged) {
                    nextY = Math.abs(dy) <= step || Math.abs(dy) < 0.5
                        ? targetY : unit.y + Math.sign(dy) * step;
                } else {
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    if (distance <= step || distance < 0.5) {
                        nextX = moveTargetX;
                        nextY = moveTargetY;
                        arrivedAtCell = !pursuing;
                    } else {
                        nextX = unit.x + dx / distance * step;
                        nextY = unit.y + dy / distance * step;
                    }
                }
                const guardRegularWarriorMove = this.usesObstacleAwareMeleePursuit(unit) &&
                    !(pursuing && unit.autoPursuitEnemy && unit.autoPursuitEnemy.isBoss);
                if (guardRegularWarriorMove && !this.warriorCanMoveAlongSegment(
                    unit, unit.x, unit.y, nextX, nextY
                )) {
                    nextX = unit.x;
                    nextY = unit.y;
                    arrivedAtCell = false;
                }
                if (arrivedAtCell) {
                    unit.row = targetRow;
                    unit.col = targetCol;
                }
                unit.x = nextX;
                unit.y = nextY;
                unit.lane = this.nearestPlayerLane(unit.y);
                this.positionUnitSprite(unit);
            }
        }

        enforceUniqueAutoBattleDestinations() {
            if (!this._autoBattle || !Array.isArray(this._players)) return;
            const living = this._players.filter(unit => unit && unit.alive);
            if (living.length < 2) return;

            const validCell = (row, col) =>
                Number.isInteger(row) && row >= 0 && row < PLAYER_ROWS &&
                Number.isInteger(col) && col < this._playerCols;
            const keyOf = (row, col) => `${row},${col}`;
            const rolePriority = { WARRIOR: 0, KNIGHT: 1, ARCHER: 2, MAGE: 3 };
            const isLocked = unit =>
                this.isPlayerActionLocked(unit) ||
                (unit === this._selectedPlayer && this._isDraggingPlayer) ||
                unit.autoOverrideTimer > 0 ||
                (unit.manualTargetEnemy && unit.manualTargetEnemy.active &&
                    unit.manualTargetEnemy.alive && !unit.autoEvading) ||
                (this.usesObstacleAwareMeleePursuit(unit) && unit.autoPursuitEnemy &&
                    unit.autoPursuitEnemy.active && unit.autoPursuitEnemy.alive &&
                    !unit.autoPursuitEnemy.isBoss) ||
                (this.usesObstacleAwareMeleePursuit(unit) && unit.autoEvading &&
                    Number.isFinite(unit._ccAutoEvadeX) && Number.isFinite(unit._ccAutoEvadeY));

            const currentOwners = new Map();
            for (const unit of living) {
                if (!validCell(unit.row, unit.col)) continue;
                const key = keyOf(unit.row, unit.col);
                if (!currentOwners.has(key)) currentOwners.set(key, []);
                currentOwners.get(key).push(unit);
            }

            // Keep death-animation current and pending cells unavailable until
            // the fade begins, including during collision-repair fallbacks.
            const deathReservedOwners = new Map();
            const reserveDeathCell = (row, col, owner) => {
                if (!validCell(row, col)) return;
                const key = keyOf(row, col);
                if (!deathReservedOwners.has(key)) deathReservedOwners.set(key, []);
                if (!deathReservedOwners.get(key).includes(owner)) deathReservedOwners.get(key).push(owner);
            };
            for (const unit of this._players) {
                if (!unit || unit.alive || !unit.deathCellReserved) continue;
                reserveDeathCell(unit.row, unit.col, unit);
                reserveDeathCell(unit.autoTargetRow, unit.autoTargetCol, unit);
            }

            const ordered = living.slice().sort((a, b) =>
                Number(isLocked(b)) - Number(isLocked(a)) ||
                (rolePriority[a.className] ?? 4) - (rolePriority[b.className] ?? 4) ||
                this._players.indexOf(a) - this._players.indexOf(b)
            );
            const currentKeepers = new Map();
            for (const unit of ordered) {
                const key = keyOf(unit.row, unit.col);
                if (validCell(unit.row, unit.col) && !currentKeepers.has(key)) {
                    currentKeepers.set(key, unit);
                }
            }

            const claimedTargets = new Map();
            let dangerCells = null;
            const isDanger = (row, col) => {
                if (dangerCells === null) {
                    dangerCells = typeof this.activeTelegraphCells === "function"
                        ? this.activeTelegraphCells() : new Map();
                }
                return dangerCells && typeof dangerCells.has === "function" &&
                    dangerCells.has(keyOf(row, col));
            };
            const hasOtherCurrentOwner = (row, col, unit) =>
                (currentOwners.get(keyOf(row, col)) || []).some(other => other !== unit);
            const hasOtherDeathOwner = (row, col, unit) =>
                (deathReservedOwners.get(keyOf(row, col)) || []).some(other => other !== unit);
            const hasOtherTargetOwner = (row, col, unit) => {
                const owner = claimedTargets.get(keyOf(row, col));
                return !!owner && owner !== unit;
            };
            const isUnavailableTo = (row, col, unit) =>
                hasOtherCurrentOwner(row, col, unit) ||
                hasOtherDeathOwner(row, col, unit) ||
                hasOtherTargetOwner(row, col, unit);

            // Locked/manual units keep their assignments unless they conflict.
            // Earlier-priority owners win; a conflicting locked reservation is
            // moved to a free cell rather than overwriting the first claim.
            for (const unit of ordered) {
                if (!isLocked(unit)) continue;
                let row = validCell(unit.autoTargetRow, unit.autoTargetCol)
                    ? unit.autoTargetRow : unit.row;
                let col = validCell(unit.autoTargetRow, unit.autoTargetCol)
                    ? unit.autoTargetCol : unit.col;

                if (isUnavailableTo(row, col, unit)) {
                    const preferredRow = row;
                    const preferredCol = col;
                    let best = null;
                    let bestScore = -Infinity;
                    for (let candidateRow = 0; candidateRow < PLAYER_ROWS; candidateRow++) {
                        for (let candidateCol = 0; candidateCol < this._playerCols; candidateCol++) {
                            if (isUnavailableTo(candidateRow, candidateCol, unit) ||
                                isDanger(candidateRow, candidateCol)) continue;
                            const targetDistance = Math.abs(candidateRow - preferredRow) +
                                Math.abs(candidateCol - preferredCol);
                            const homeDistance = Math.abs(candidateRow - unit.row) +
                                Math.abs(candidateCol - unit.col);
                            const sameLaneBonus = candidateRow === unit.row ? 4 : 0;
                            const score = 100 - targetDistance * 20 - homeDistance * 3 + sameLaneBonus;
                            if (score > bestScore) {
                                bestScore = score;
                                best = { row: candidateRow, col: candidateCol };
                            }
                        }
                    }
                    if (best) {
                        row = best.row;
                        col = best.col;
                        unit.autoTargetRow = row;
                        unit.autoTargetCol = col;
                    }
                }
                if (validCell(row, col) && !isUnavailableTo(row, col, unit)) {
                    claimedTargets.set(keyOf(row, col), unit);
                }
            }

            for (const unit of ordered) {
                if (isLocked(unit)) continue;

                const currentKey = keyOf(unit.row, unit.col);
                const duplicateCurrent = (currentOwners.get(currentKey) || []).length > 1;
                const isCurrentKeeper = currentKeepers.get(currentKey) === unit;
                const targetValid = validCell(unit.autoTargetRow, unit.autoTargetCol);
                const targetRow = targetValid ? unit.autoTargetRow : unit.row;
                const targetCol = targetValid ? unit.autoTargetCol : unit.col;
                const targetKey = keyOf(targetRow, targetCol);
                const needsRepair = !targetValid ||
                    hasOtherCurrentOwner(targetRow, targetCol, unit) ||
                    hasOtherDeathOwner(targetRow, targetCol, unit) ||
                    hasOtherTargetOwner(targetRow, targetCol, unit) ||
                    (duplicateCurrent && !isCurrentKeeper);

                if (!needsRepair) {
                    claimedTargets.set(targetKey, unit);
                    continue;
                }

                let best = null;
                let bestScore = -Infinity;
                for (let row = 0; row < PLAYER_ROWS; row++) {
                    for (let col = 0; col < this._playerCols; col++) {
                        if (isUnavailableTo(row, col, unit) || isDanger(row, col)) continue;
                        const targetDistance = Math.abs(row - targetRow) + Math.abs(col - targetCol);
                        const homeDistance = Math.abs(row - unit.row) + Math.abs(col - unit.col);
                        const sameLaneBonus = row === unit.row ? 4 : 0;
                        const score = 100 - targetDistance * 20 - homeDistance * 3 + sameLaneBonus;
                        if (score > bestScore) {
                            bestScore = score;
                            best = { row, col };
                        }
                    }
                }

                if (!best) {
                    for (let row = 0; row < PLAYER_ROWS; row++) {
                        for (let col = 0; col < this._playerCols; col++) {
                            if (isUnavailableTo(row, col, unit)) continue;
                            const distance = Math.abs(row - targetRow) + Math.abs(col - targetCol);
                            const score = 100 - distance * 20;
                            if (score > bestScore) {
                                bestScore = score;
                                best = { row, col };
                            }
                        }
                    }
                }
                if (!best) continue;

                unit.autoTargetRow = best.row;
                unit.autoTargetCol = best.col;
                unit.autoPursuitX = null;
                unit.autoPursuitRow = null;
                unit.autoPursuitEnemy = null;
                unit.autoPursuitOffset = 0;
                unit.autoPursuitSide = null;
                unit.autoRangedTargetEnemy = null;
                claimedTargets.set(keyOf(best.row, best.col), unit);
            }
        }

        assignRangedFiringPositions(targetEnemies, livingPlayers, reservations) {
            const assigned = new Set();
            if (!Array.isArray(targetEnemies) || targetEnemies.length === 0 ||
                !livingPlayers || !reservations) return assigned;

            const targets = targetEnemies.filter(enemy => enemy && enemy.alive);
            if (targets.length === 0) return assigned;
            const activeBossTarget = targets.find(enemy => enemy.isBoss && enemy.alive) || null;
            const aggressive = this._autoStrategy === "aggressive";

            // Archer and Mage keep the same boss identity during vertical lane
            // changes. This prevents their target selection from jumping to a
            // different enemy just because the boss's logical row was updated.
            // In regular waves they retain the existing multi-target planner.
            //
            // Archer and Mage are planned before movable melee units so they
            // can keep distinct, stable firing cells. Archer gets first choice
            // of a long-range cell; Mage then chooses a separate cell.
            const rangedUnits = livingPlayers
                .filter(unit => unit.role === "ranged" && !unit.autoEvading &&
                    !(unit === this._selectedPlayer && this._isDraggingPlayer) &&
                    unit.autoOverrideTimer <= 0 &&
                    !(unit.manualTargetEnemy && unit.manualTargetEnemy.active && unit.manualTargetEnemy.alive))
                .sort((a, b) => (a.className === "ARCHER" ? 0 : 1) - (b.className === "ARCHER" ? 0 : 1));

            const canFireFrom = (unit, row, col, unitTargets = targets) => {
                if (!Number.isInteger(row) || row < 0 || row >= PLAYER_ROWS ||
                    !Number.isInteger(col) || col < 0 || col >= this._playerCols) return false;
                const candidateX = this._layout.playerGridXs[col];
                const candidateY = this._layout.laneYs[row];
                for (const enemy of unitTargets) {
                    if (!this.enemyOccupiesRow(enemy, row)) continue;
                    if (this.playerAttackDistanceToPosition(enemy, unit, candidateX, candidateY) <= unit.range) {
                        return true;
                    }
                }
                return false;
            };

            const nearestReachableGap = (unit, row, col, unitTargets = targets) => {
                const candidateX = this._layout.playerGridXs[col];
                const candidateY = this._layout.laneYs[row];
                let nearestGap = Infinity;
                for (const enemy of unitTargets) {
                    if (!this.enemyOccupiesRow(enemy, row)) continue;
                    const gap = this.playerAttackDistanceToPosition(enemy, unit, candidateX, candidateY);
                    if (Number.isFinite(gap) && gap < nearestGap) nearestGap = gap;
                }
                return nearestGap;
            };

            for (const unit of rangedUnits) {
                const lockedBoss = activeBossTarget;
                unit.autoRangedTargetEnemy = lockedBoss;
                const unitTargets = lockedBoss ? [lockedBoss] : targets;
                const previousRow = Number.isInteger(unit.autoTargetRow) ? unit.autoTargetRow : unit.row;
                const previousCol = Number.isInteger(unit.autoTargetCol) ? unit.autoTargetCol : unit.col;
                const preferredStandoff = unit.range * (aggressive
                    ? (unit.className === "ARCHER" ? 0.58 : 0.52)
                    : (unit.className === "ARCHER" ? 0.82 : 0.70));

                // Release this unit's own reservations before evaluating its
                // current assignment and alternatives. Other allies' cells stay
                // reserved, preventing Archer/Mage or a manual ally from being
                // assigned the same destination.
                // Keep this unit's current and pending cells reserved while
                // evaluating candidates. isReservedByOther() ignores its own
                // reservations. When replacing a destination, release only the
                // old pending cell; the current cell stays reserved until arrival.

                // Hysteresis: if the current destination is still a legal cell
                // and can attack at least one living enemy, keep it. This is the
                // key anti-oscillation rule when enemies walk closer or lanes
                // change between spawn batches.
                const previousGap = nearestReachableGap(unit, previousRow, previousCol, unitTargets);
                const aggressiveStandoffStillUseful = !aggressive ||
                    !Number.isFinite(previousGap) ||
                    previousGap <= preferredStandoff + this._layout.cellWidth * 0.40;
                if (!reservations.isReservedByOther(previousRow, previousCol, unit) &&
                    canFireFrom(unit, previousRow, previousCol, unitTargets) &&
                    aggressiveStandoffStillUseful) {
                    unit.autoTargetRow = previousRow;
                    unit.autoTargetCol = previousCol;
                    unit.autoPursuitX = null;
                    unit.autoPursuitRow = null;
                    unit.autoPursuitEnemy = null;
                    unit.autoPursuitOffset = 0;
                    reservations.reserve(previousRow, previousCol, unit);
                    assigned.add(unit);
                    continue;
                }

                const candidates = [];
                for (let row = 0; row < PLAYER_ROWS; row++) {
                    for (let col = 0; col < this._playerCols; col++) {
                        if (reservations.isReservedByOther(row, col, unit)) continue;
                        const gap = nearestReachableGap(unit, row, col, unitTargets);
                        if (!Number.isFinite(gap)) continue;
                        candidates.push({ row, col, gap, inRange: gap <= unit.range });
                    }
                }

                // Hard range priority: if at least one free allied cell can
                // actually hit an enemy, an out-of-range cell must never win
                // merely because it is the current lane/column. In 0.4.13 this
                // scoring balance could make Archer keep a rear cell that was
                // still too far away from the boss, producing the appearance
                // that Archer refused to move.
                const inRangeCandidates = candidates.filter(candidate => candidate.inRange);
                const candidatePool = inRangeCandidates.length > 0 ? inRangeCandidates : candidates;
                let best = null;
                let bestScore = -Infinity;
                for (const candidate of candidatePool) {
                    const { row, col, gap, inRange } = candidate;
                    // Aggressive ranged units prefer a closer firing standoff and
                    // forward allied columns. Balanced keeps the proven backline
                    // standoff and stronger lane/cell stability bonuses.
                    const rowShift = Math.abs(row - unit.row);
                    const colShift = Math.abs(col - unit.col);
                    const assignedShift = Math.abs(row - previousRow) + Math.abs(col - previousCol);
                    const laneStability = row === unit.row
                        ? (aggressive ? 250 : 280)
                        : -rowShift * (aggressive ? 118 : 145);
                    const previousLaneBonus = row === previousRow ? (aggressive ? 100 : 110) : 0;
                    const sameCellBonus = row === previousRow && col === previousCol
                        ? (aggressive ? 0 : 150) : 0;
                    const currentCellBonus = row === unit.row && col === unit.col
                        ? (aggressive ? 0 : 80) : 0;
                    const classColumnScore = aggressive
                        ? (this._playerCols - 1 - col) * (unit.className === "ARCHER" ? 36 : 28)
                        : (unit.className === "ARCHER" ? col * 14 : col * 8);
                    const movementPenalty = colShift * (aggressive ? 18 : 34) +
                        rowShift * (aggressive ? 60 : 82) + assignedShift * (aggressive ? 8 : 18);
                    // In-range options occupy a strictly higher score tier.
                    // Among them, stable lane/cell selection wins; then the AI
                    // chooses a useful standoff distance. If no cell can yet
                    // fire, choose the nearest reachable forward position.
                    const rangeScore = inRange
                        ? 10000 - Math.abs(gap - preferredStandoff) * (aggressive ? 1.0 : 0.36)
                        : -10000 - Math.max(0, gap - unit.range) * 4.0;
                    const score = rangeScore + laneStability + previousLaneBonus +
                        sameCellBonus + currentCellBonus + classColumnScore - movementPenalty;
                    if (score > bestScore) {
                        bestScore = score;
                        best = { row, col, inRange, gap, score };
                    }
                }

                // If no enemy currently has a reachable vertical band, choose
                // the closest unreserved legal cell. Never restore a stale
                // destination that another ally may now own.
                if (!best && lockedBoss) {
                    // A boss shot is legal only from a row occupied by that boss.
                    // Do not send a ranged Actor to an arbitrary fallback lane;
                    // wait at its current formation cell and retry on the next plan.
                    unit.autoTargetRow = unit.row;
                    unit.autoTargetCol = unit.col;
                    unit.autoPursuitX = null;
                    unit.autoPursuitRow = null;
                    unit.autoPursuitEnemy = null;
                    unit.autoPursuitOffset = 0;
                    unit.autoPursuitSide = null;
                    reservations.reserve(unit.row, unit.col, unit);
                    assigned.add(unit);
                    continue;
                }
                if (!best) {
                    let fallback = null;
                    let fallbackScore = -Infinity;
                    for (let row = 0; row < PLAYER_ROWS; row++) {
                        for (let col = 0; col < this._playerCols; col++) {
                            if (reservations.isReservedByOther(row, col, unit)) continue;
                            const previousShift = Math.abs(row - previousRow) + Math.abs(col - previousCol);
                            const currentShift = Math.abs(row - unit.row) + Math.abs(col - unit.col);
                            const score = 100 - previousShift * 28 - currentShift * 6;
                            if (score > fallbackScore) {
                                fallbackScore = score;
                                fallback = { row, col };
                            }
                        }
                    }
                    if (!fallback) {
                        // Defensive guard for corrupted reservation state. Never
                        // claim a cell currently owned by another ally.
                        assigned.add(unit);
                        continue;
                    }
                    if (Number.isInteger(unit.autoTargetRow) && Number.isInteger(unit.autoTargetCol) &&
                        (unit.autoTargetRow !== unit.row || unit.autoTargetCol !== unit.col)) {
                        reservations.release(unit.autoTargetRow, unit.autoTargetCol, unit);
                    }
                    unit.autoTargetRow = fallback.row;
                    unit.autoTargetCol = fallback.col;
                    unit.autoPursuitX = null;
                    unit.autoPursuitRow = null;
                    unit.autoPursuitEnemy = null;
                    unit.autoPursuitOffset = 0;
                    reservations.reserve(fallback.row, fallback.col, unit);
                    assigned.add(unit);
                    continue;
                }

                if (Number.isInteger(unit.autoTargetRow) && Number.isInteger(unit.autoTargetCol) &&
                    (unit.autoTargetRow !== unit.row || unit.autoTargetCol !== unit.col)) {
                    reservations.release(unit.autoTargetRow, unit.autoTargetCol, unit);
                }
                unit.autoTargetRow = best.row;
                unit.autoTargetCol = best.col;
                unit.autoPursuitX = null;
                unit.autoPursuitRow = null;
                unit.autoPursuitEnemy = null;
                unit.autoPursuitOffset = 0;
                reservations.reserve(best.row, best.col, unit);
                assigned.add(unit);
            }
            return assigned;
        }

        autoMeleeTargetScore(enemy, unit, candidateX, candidateY = unit.y) {
            const distance = this.enemyDistanceToPosition(enemy, candidateX, candidateY);
            if (this._autoStrategy !== "aggressive") {
                // Balanced chooses the nearest relevant enemy, with a modest
                // bonus for enemies already close to the defense line.
                const progress = Math.max(0, Math.min(1,
                    (this.enemyFrontEdge(enemy) - this._layout.left) / this._layout.boardWidth));
                return progress * 110 - distance * 0.52 + (enemy.isBoss ? 24 : 0);
            }

            // Aggressive focus-fires high-value threats: bosses, dangerous
            // special attackers, enemies near the base, and weakened targets.
            const progress = Math.max(0, Math.min(1,
                (this.enemyFrontEdge(enemy) - this._layout.left) / this._layout.boardWidth));
            const hpRate = enemy.maxHp > 0 ? Math.max(0, Math.min(1, enemy.hp / enemy.maxHp)) : 1;
            const bossBonus = enemy.isBoss ? 360 : 0;
            const specialBonus = enemy.attackPattern && enemy.attackPattern !== "single" ? 62 : 0;
            const executeBonus = (1 - hpRate) * 82;
            return bossBonus + specialBonus + progress * 132 + executeBonus - distance * 0.20;
        }

        assignBossMeleePursuit(boss, livingPlayers, fixedPlayers = []) {
            const assigned = new Set();
            if (!boss || !boss.active || !boss.alive || boss.isEntering) return assigned;

            const living = Array.isArray(livingPlayers) ? livingPlayers : [];
            const fixed = Array.isArray(fixedPlayers) ? fixedPlayers : [];
            // Keep melee attackers on the side of the boss they are already
            // approaching from. Sending an ally from the player side to a rear
            // point makes it cross the boss and the other melee ally's lane.
            // Within each side, assign outer-to-inner in movement order so two
            // straight approaches cannot swap places and converge in one cell.
            const approachSideFor = unit => {
                // WARRIOR / Saren always attacks from the enemy's front edge
                // (the base-facing side), including when the boss is moving.
                if (unit.className === "WARRIOR") return "front";
                const frontX = this.meleePursuitTargetX(boss, 0, unit);
                const rearX = this.meleePursuitRearTargetX(boss, 0, unit);
                return Math.abs(frontX - unit.x) <= Math.abs(rearX - unit.x)
                    ? "front" : "rear";
            };
            const eligible = living.filter(unit => unit && unit.alive &&
                unit.role === "melee" && !fixed.includes(unit) &&
                (unit.className !== "WARRIOR" || this.isWarriorOnFrontSideOfEnemy(unit, boss)))
                .sort((a, b) => {
                    const sideA = approachSideFor(a);
                    const sideB = approachSideFor(b);
                    if (sideA !== sideB) return sideA === "front" ? -1 : 1;
                    const dx = Number(b.x) - Number(a.x);
                    if (Math.abs(dx) > 0.5) return sideA === "front" ? dx : -dx;
                    return (a.className === "WARRIOR" ? 0 : 1) -
                        (b.className === "WARRIOR" ? 0 : 1);
                });
            if (eligible.length === 0) return assigned;

            const layout = this._layout;
            const baseGap = Math.max(20, Math.min(34, layout.cellWidth * 0.20));
            const blockers = [];
            const approachPoints = [];
            const addBlocker = (unit, x, y) => {
                if (!unit || !Number.isFinite(Number(x)) || !Number.isFinite(Number(y))) return;
                blockers.push({ unit, x: Number(x), y: Number(y) });
            };

            // Ranged cells are committed before melee pursuit is planned. Reserve
            // both the current position of a constrained/moving ally and its
            // planned destination so a melee attacker never targets the same
            // physical space as an Archer, Mage, manually held ally, or another
            // existing pursuit order.
            for (const other of living) {
                if (!other || !other.alive || eligible.includes(other)) continue;

                const currentX = Number(other.x);
                const currentY = Number(other.y);
                const constrained = fixed.includes(other) ||
                    (Number(other.autoOverrideTimer) || 0) > 0 ||
                    (other === this._selectedPlayer && this._isDraggingPlayer) ||
                    this.isPlayerActionLocked(other);
                if (constrained || this.isPlayerMoving(other)) {
                    addBlocker(other, currentX, currentY);
                }

                let plannedX = NaN;
                let plannedY = NaN;
                const manualTarget = other.manualTargetEnemy;
                if (manualTarget && manualTarget.active && manualTarget.alive) {
                    const row = this.nearestEnemyFootprintRow(manualTarget, other.y);
                    plannedX = other.manualTargetSide === "rear"
                        ? this.meleePursuitRearTargetX(manualTarget, other.manualTargetOffset, other)
                        : this.meleePursuitTargetXForUnit(
                            manualTarget,
                            other.manualTargetOffset,
                            other,
                            this.regularMeleePursuitOffsets(other, manualTarget).x
                        );
                    plannedY = layout.laneYs[row];
                } else if (Number.isFinite(other.autoPursuitX) &&
                    Number.isInteger(other.autoPursuitRow)) {
                    plannedX = other.autoPursuitX;
                    plannedY = layout.laneYs[other.autoPursuitRow];
                } else if (Number.isInteger(other.autoTargetRow) &&
                    Number.isInteger(other.autoTargetCol)) {
                    plannedX = layout.playerGridXs[other.autoTargetCol];
                    plannedY = layout.laneYs[other.autoTargetRow];
                }

                if (Number.isFinite(plannedX) && Number.isFinite(plannedY)) {
                    addBlocker(other, plannedX, plannedY);
                } else if (!constrained && !this.isPlayerMoving(other)) {
                    addBlocker(other, currentX, currentY);
                }
            }

            const overlapsAlly = (unit, x, y, otherPoint) => {
                const minimumX = this.playerCollisionHalfWidth(unit) +
                    this.playerCollisionHalfWidth(otherPoint.unit) + 2;
                const minimumY = this.playerCollisionHalfHeight(unit) +
                    this.playerCollisionHalfHeight(otherPoint.unit) + 2;
                return Math.abs(x - otherPoint.x) < minimumX &&
                    Math.abs(y - otherPoint.y) < minimumY;
            };

            const largestMeleeHalfWidth = Math.max(
                0, ...eligible.map(unit => this.playerCollisionHalfWidth(unit))
            );

            for (const unit of eligible) {
                const preferredRow = this.nearestEnemyFootprintRow(boss, unit.y);
                const maxOffset = Math.max(0, unit.range - baseGap - 8);
                const spacing = Math.max(
                    118,
                    this.playerCollisionHalfWidth(unit) + largestMeleeHalfWidth + 16
                );
                const offsets = [0];
                for (let offset = spacing; offset < maxOffset - 0.5; offset += spacing) {
                    offsets.push(offset);
                }
                if (maxOffset > 0.5 &&
                    Math.abs(offsets[offsets.length - 1] - maxOffset) > 0.5) {
                    offsets.push(maxOffset);
                }

                // A multi-row boss can be attacked from more than one allied
                // lane. Consider every lane that satisfies the same vertical
                // reach test used by actual melee attacks, then prefer the
                // closest lane to the boss's current center.
                const rows = [];
                for (let row = 0; row < PLAYER_ROWS; row++) {
                    const y = layout.laneYs[row];
                    const verticalGap = Math.max(0,
                        Math.abs(boss.y - y) - this.enemyBodyHalfHeight(boss));
                    if (verticalGap <= this.meleeVerticalReachPx()) {
                        rows.push({
                            row,
                            y,
                            score: Math.abs(row - preferredRow) * 42 +
                                Math.abs(y - unit.y) * 0.08 + verticalGap * 0.12
                        });
                    }
                }
                rows.sort((a, b) => a.score - b.score);

                const candidates = [];
                const approachSide = approachSideFor(unit);
                for (const lane of rows) {
                    for (const offset of offsets) {
                        const x = approachSide === "rear"
                            ? this.meleePursuitRearTargetX(boss, offset, unit)
                            : this.meleePursuitTargetXForUnit(boss, offset, unit);
                        if (!Number.isFinite(x) ||
                            this.enemyDistanceToX(boss, x) > unit.range - 4) continue;
                        if (candidates.some(candidate =>
                            Math.abs(candidate.x - x) < 0.5 &&
                            candidate.row === lane.row)) continue;

                        if (blockers.some(blocker =>
                            overlapsAlly(unit, x, lane.y, blocker)
                        ) || approachPoints.some(otherPoint =>
                            overlapsAlly(unit, x, lane.y, otherPoint)
                        )) continue;

                        const score = Math.hypot(x - unit.x, lane.y - unit.y) +
                            offset * 0.10 + lane.score;
                        candidates.push({
                            x,
                            row: lane.row,
                            y: lane.y,
                            side: approachSide,
                            offset,
                            score
                        });
                    }
                }

                candidates.sort((a, b) => a.score - b.score);
                const best = candidates[0] || null;

                if (!Number.isInteger(unit.autoTargetRow)) unit.autoTargetRow = unit.row;
                if (!Number.isInteger(unit.autoTargetCol)) unit.autoTargetCol = unit.col;
                unit.autoRangedTargetEnemy = null;

                if (!best) {
                    // Never force an ally into an occupied boss approach point.
                    // Remove the specialised pursuit assignment and allow the
                    // general Auto Battle planner to pick another legal cell.
                    // Mark as assigned only if the ally is already close enough
                    // to attack from its current collision-safe position.
                    unit.autoPursuitX = null;
                    unit.autoPursuitRow = null;
                    unit.autoPursuitEnemy = null;
                    unit.autoPursuitOffset = 0;
                    unit.autoPursuitSide = null;
                    if (this.playerAttackDistanceToEnemy(boss, unit) <= this.playerStrikeRangePx(unit)) {
                        assigned.add(unit);
                    }
                    continue;
                }

                if (unit.autoPursuitEnemy !== boss) {
                    unit._ccBossCollisionOffsetY = 0;
                }
                unit.autoPursuitRow = best.row;
                unit.autoPursuitEnemy = boss;
                unit.autoPursuitOffset = best.offset;
                unit.autoPursuitSide = best.side;
                unit.autoPursuitX = best.x;
                approachPoints.push({ unit, x: best.x, y: best.y });
                assigned.add(unit);
            }
            return assigned;
        }
        planAutoFormation(enemiesForPlanning = null) {
            const aggressive = this._autoStrategy === "aggressive";
            const activeEnemies = enemiesForPlanning || this._enemies.filter(enemy => enemy.active && enemy.alive);
            if (activeEnemies.length === 0) {
                for (const unit of this._players) {
                    unit.autoPursuitX = null;
                    unit.autoPursuitRow = null;
                    unit.autoPursuitEnemy = null;
                    unit.autoPursuitOffset = 0;
                    unit._ccWarriorInterceptEnemy = null;
                    unit.autoRangedTargetEnemy = null;
                }
                return;
            }

            const livingPlayers = this._players.filter(unit => unit.alive);
            const fixedPlayers = livingPlayers.filter(unit =>
                this.isPlayerActionLocked(unit) ||
                (unit === this._selectedPlayer && this._isDraggingPlayer) ||
                unit.autoOverrideTimer > 0 ||
                (unit.manualTargetEnemy && unit.manualTargetEnemy.active && unit.manualTargetEnemy.alive) ||
                (this.usesObstacleAwareMeleePursuit(unit) && unit.autoPursuitEnemy &&
                    unit.autoPursuitEnemy.active && unit.autoPursuitEnemy.alive &&
                    !unit.autoPursuitEnemy.isBoss) ||
                (this.usesObstacleAwareMeleePursuit(unit) && unit.autoEvading &&
                    Number.isFinite(unit._ccAutoEvadeX) && Number.isFinite(unit._ccAutoEvadeY))
            );
            const activeBoss = activeEnemies.find(enemy => enemy && enemy.isBoss &&
                enemy.active && enemy.alive && !enemy.isEntering) || null;
            // These melee allies are about to receive a new boss approach point.
            // Their old pending formation destinations are stale for this plan
            // and must not reserve the firing cells selected for Archer / Mage.
            const bossMeleeReplanCandidates = new Set();
            if (activeBoss) {
                for (const unit of livingPlayers) {
                    if (!unit || unit.role !== "melee" || fixedPlayers.includes(unit)) continue;
                    if (unit.className === "WARRIOR" &&
                        !this.isWarriorOnFrontSideOfEnemy(unit, activeBoss)) continue;
                    bossMeleeReplanCandidates.add(unit);
                }
            }
            const rowAssigned = [0, 0, 0];
            const cellKey = (row, col) => `${row},${col}`;
            const pursuitCounts = new Map();
            const reservationOwners = new Map();
            const reservations = {
                reserve: (row, col, owner) => {
                    const key = cellKey(row, col);
                    if (!reservationOwners.has(key)) reservationOwners.set(key, new Set());
                    reservationOwners.get(key).add(owner);
                },
                release: (row, col, owner) => {
                    const key = cellKey(row, col);
                    const owners = reservationOwners.get(key);
                    if (!owners) return;
                    owners.delete(owner);
                    if (owners.size === 0) reservationOwners.delete(key);
                },
                isReservedByOther: (row, col, owner) => {
                    const owners = reservationOwners.get(cellKey(row, col));                    return !!owners && Array.from(owners).some(candidate => candidate !== owner);
                }
            };

            // Keep every ally's current formation cell reserved. For melee allies
            // that will be reassigned to the active boss, omit only their old pending
            // destination: it is not their upcoming movement target and must not
            // starve Archer / Mage of a legal boss firing cell.
            for (const unit of livingPlayers) {
                reservations.reserve(unit.row, unit.col, unit);
                const pendingCellIsReplanned = bossMeleeReplanCandidates.has(unit);
                if (!pendingCellIsReplanned &&
                    Number.isInteger(unit.autoTargetRow) && Number.isInteger(unit.autoTargetCol) &&
                    (unit.autoTargetRow !== unit.row || unit.autoTargetCol !== unit.col)) {
                    reservations.reserve(unit.autoTargetRow, unit.autoTargetCol, unit);
                }
            }
            // An animated Archer remains a cell occupant until its death
            // sequence ends, even though it is no longer a living combat unit.
            for (const unit of this._players) {
                if (!unit || unit.alive || !unit.deathCellReserved) continue;
                reservations.reserve(unit.row, unit.col, unit);
                if (Number.isInteger(unit.autoTargetRow) && Number.isInteger(unit.autoTargetCol) &&
                    (unit.autoTargetRow !== unit.row || unit.autoTargetCol !== unit.col)) {
                    reservations.reserve(unit.autoTargetRow, unit.autoTargetCol, unit);
                }
            }

            for (const unit of fixedPlayers) {
                rowAssigned[unit.row]++;
            }

            // Every ally's CURRENT cell stays reserved until physical arrival
            // updates row/col. A newly chosen autoTarget is reserved in addition
            // to that current cell. When re-planning, only the old pending target
            // is released; another ally can never claim a cell that its occupant
            // has not actually left.

            // Apply the same stable, range-aware firing planner during regular
            // waves and boss encounters. The previous build used this logic only
            // for bosses, leaving ranged units on the noisier row-pressure scorer
            // during ordinary waves with randomized spawn lanes.
            const rangedAssignments = this.assignRangedFiringPositions(
                activeEnemies, livingPlayers, reservations
            );
            for (const unit of rangedAssignments) rowAssigned[unit.autoTargetRow]++;

            // Archer and Mage may occupy the only valid firing cells for a
            // one-row boss. Melee allies must not be left behind on other rows
            // just because those firing-cell reservations are already taken.
            const bossMeleeAssignments = this.assignBossMeleePursuit(
                activeBoss, livingPlayers, fixedPlayers
            );
            // Boss melee movement uses autoPursuitX / autoPursuitRow, not the
            // old grid destination. Reset that obsolete destination now so the
            // later unique-cell guard cannot take a ranged firing cell back.
            for (const unit of bossMeleeAssignments) {
                unit.autoTargetRow = unit.row;
                unit.autoTargetCol = unit.col;
            }

            // Seed side usage with fixed/manual/current pursuit orders. Without
            // this, an already-pursuing Saren is omitted from aiPlayers and the
            // next melee ally incorrectly sees her front slot as vacant.
            const fixedPursuitSlots = new Map();
            for (const unit of fixedPlayers) {
                if (!unit || !unit.alive || unit.role !== "melee") continue;
                const manualTarget = unit.manualTargetEnemy &&
                    unit.manualTargetEnemy.active && unit.manualTargetEnemy.alive
                    ? unit.manualTargetEnemy : null;
                const autoTarget = unit.autoPursuitEnemy &&
                    unit.autoPursuitEnemy.active && unit.autoPursuitEnemy.alive
                    ? unit.autoPursuitEnemy : null;
                const target = manualTarget || autoTarget;
                if (!target || target.isBoss) continue;
                const side = unit.className === "WARRIOR" ? "front" :
                    ((manualTarget ? unit.manualTargetSide : unit.autoPursuitSide) === "rear"
                        ? "rear" : "front");
                const offset = Math.max(0, Number(
                    manualTarget ? unit.manualTargetOffset : unit.autoPursuitOffset
                ) || 0);
                if (!fixedPursuitSlots.has(target)) {
                    fixedPursuitSlots.set(target, { front: [], rear: [] });
                }
                fixedPursuitSlots.get(target)[side].push(offset);
            }
            for (const [target, slots] of fixedPursuitSlots) {
                const used = { front: 0, rear: 0 };
                for (const side of ["front", "rear"]) {
                    used[side] = Math.max(slots[side].length, 0,
                        ...slots[side].map(offset => Math.floor(offset / 118) + 1));
                }
                pursuitCounts.set(target, used);
            }

            const rowPressure = [0, 1, 2].map(row => {
                const rowEnemies = activeEnemies.filter(enemy => enemy.lane === row);
                if (rowEnemies.length === 0) return -18;
                const furthestEnemyX = Math.max(...rowEnemies.map(enemy => this.enemyFrontEdge(enemy)));
                const progress = (furthestEnemyX - this._layout.left) / this._layout.boardWidth;
                const bossPressure = rowEnemies.some(enemy => enemy.isBoss) ? (aggressive ? 105 : 55) : 0;
                const specialPressure = rowEnemies.some(enemy => enemy.attackPattern && enemy.attackPattern !== "single")
                    ? (aggressive ? 38 : 24) : 0;
                return rowEnemies.length * (aggressive ? 68 : 55) +
                    Math.max(0, Math.min(1, progress)) * (aggressive ? 34 : 20) +
                    bossPressure + specialPressure;
            });

            const priority = { WARRIOR: 0, KNIGHT: 1, ARCHER: 2, MAGE: 3 };
            const aiPlayers = livingPlayers
                .filter(unit => !fixedPlayers.includes(unit) && !rangedAssignments.has(unit) &&
                    !bossMeleeAssignments.has(unit))
                .sort((a, b) => (priority[a.className] ?? 4) - (priority[b.className] ?? 4));

            for (const unit of aiPlayers) {
                // Keep the current cell reserved while this ally moves. Its own
                // current / pending reservations are ignored by isReservedByOther(),
                // so neither needs releasing for the destination search.
                let best = null;
                let bestScore = -Infinity;
                for (let row = 0; row < PLAYER_ROWS; row++) {
                    for (let col = 0; col < this._playerCols; col++) {
                        if (reservations.isReservedByOther(row, col, unit)) continue;
                        const currentDistance = Math.abs(row - unit.row) + Math.abs(col - unit.col);
                        const targetDistance = Math.abs(row - unit.autoTargetRow) +
                            Math.abs(col - unit.autoTargetCol);
                        const normalizedCol = this._playerCols > 1
                            ? col / (this._playerCols - 1) : 0.5;
                        const frontPreference = 64 - normalizedCol * 52;
                        const rearPreference = 12 + normalizedCol * 56;
                        const isRanged = unit.role === "ranged";
                        const classScore = isRanged ? rearPreference :
                            frontPreference * (aggressive ? 1.48 : 1.0);

                        const candidateX = this._layout.playerGridXs[col];
                        const candidateY = this._layout.laneYs[row];
                        const rowTargets = activeEnemies;
                        const rowDistances = rowTargets
                            .map(enemy => this.playerAttackDistanceToPosition(enemy, unit, candidateX, candidateY))
                            .filter(Number.isFinite);
                        const inRangeDistances = rowDistances.filter(distance => distance <= unit.range);
                        let rangeScore = -28;
                        if (inRangeDistances.length > 0) {
                            const nearestTargetDistance = Math.min(...inRangeDistances.map(distance =>
                                Math.max(0, distance)
                            ));
                            if (isRanged) {
                                const idealStandoff = unit.range * 0.70;
                                rangeScore = 210 - Math.abs(nearestTargetDistance - idealStandoff) * 1.05;
                            } else {
                                const idealEngageDistance = aggressive
                                    ? Math.min(30, unit.range * 0.18)
                                    : Math.min(52, unit.range * 0.3);
                                rangeScore = (aggressive ? 220 : 180) -
                                    Math.abs(nearestTargetDistance - idealEngageDistance) * (aggressive ? 0.85 : 0.7);
                            }
                        } else if (rowDistances.length > 0) {
                            const nearestOutOfRange = Math.min(...rowDistances.map(distance => Math.max(0, distance)));
                            // Melee units may pursue out of range into the combat zone.
                            // Ranged units remain on-grid and avoid abandoning firing range.
                            rangeScore = isRanged
                                ? -260 - Math.max(0, nearestOutOfRange - unit.range) * 1.25 +
                                    (2 - col) * 85
                                : 155 - Math.max(0, nearestOutOfRange - unit.range) * 0.18;
                        } else if (!isRanged && rowTargets.length > 0) {
                            rangeScore = 120;
                        }

                        const rowCrowdingPenalty = aggressive ? 44 : 78;
                        const movementCost = aggressive ? 7 : 9;
                        const score = rowPressure[row] - rowAssigned[row] * rowCrowdingPenalty +
                            classScore + rangeScore - currentDistance * movementCost +
                            (row === unit.row ? 12 : 0) +
                            (targetDistance === 0 ? 24 : 0);
                        if (score > bestScore) {
                            bestScore = score;
                            best = { row, col };
                        }
                    }
                }
                if (best) {
                    if (Number.isInteger(unit.autoTargetRow) && Number.isInteger(unit.autoTargetCol) &&
                        (unit.autoTargetRow !== unit.row || unit.autoTargetCol !== unit.col)) {
                        reservations.release(unit.autoTargetRow, unit.autoTargetCol, unit);
                    }
                    unit.autoTargetRow = best.row;
                    unit.autoTargetCol = best.col;
                    unit.autoPursuitX = null;
                    unit.autoPursuitRow = null;
                    unit.autoPursuitEnemy = null;
                    unit.autoPursuitOffset = 0;
                    unit.autoPursuitSide = null;
                    reservations.reserve(best.row, best.col, unit);
                    rowAssigned[best.row]++;

                    // Only melee roles pursue beyond the divider. They retain
                    // their legal 3x3 deployment cell while their combat sprite
                    // advances to the right/front edge of one assigned target.
                    if (unit.role === "melee") {
                        const candidateX = this._layout.playerGridXs[best.col];
                        const candidateY = this._layout.laneYs[best.row];
                        const rowTargets = activeEnemies.filter(enemy => enemy.active && enemy.alive &&
                            !enemy.isEntering &&
                            (unit.className !== "WARRIOR" ||
                                (this.isWarriorOnFrontSideOfEnemy(unit, enemy) &&
                                    this.warriorCanContinueAfterTargetLoss(unit, enemy))));
                        const target = rowTargets.slice().sort((a, b) =>
                            aggressive
                                ? this.autoMeleeTargetScore(b, unit, candidateX, candidateY) -
                                    this.autoMeleeTargetScore(a, unit, candidateX, candidateY)
                                : this.compareEnemyTargetPriority(a, b, candidateX, candidateY)
                        )[0];
                        if (target) {
                            const used = pursuitCounts.get(target) || { front: 0, rear: 0 };
                            // Saren / WARRIOR owns the enemy front-edge approach.
                            // Distribute other attackers to the less-used side,
                            // then add 118px slots within each side as needed.
                            const approachSide = unit.className === "WARRIOR"
                                ? this.warriorPursuitSideFor(unit, target)
                                : (used.front <= used.rear ? "front" : "rear");
                            const spacingIndex = used[approachSide];
                            used[approachSide]++;
                            pursuitCounts.set(target, used);
                            const baseGap = Math.max(20, Math.min(34, this._layout.cellWidth * 0.20));
                            const maxOffset = Math.max(0, unit.range - baseGap - 8);
                            const offset = Math.min(spacingIndex * 118, maxOffset);
                            unit.autoPursuitEnemy = target;
                            unit.autoPursuitRow = this.nearestEnemyFootprintRow(target, candidateY);
                            unit.autoPursuitOffset = offset;
                            unit.autoPursuitSide = approachSide;
                            unit.autoPursuitX = approachSide === "rear"
                                ? this.meleePursuitRearTargetX(target, offset, unit)
                                : this.meleePursuitTargetXForUnit(
                                    target,
                                    offset,
                                    unit,
                                    this.regularMeleePursuitOffsets(unit, target).x
                                );
                        }
                    }
                } else {
                    reservations.reserve(unit.row, unit.col, unit);
                }
            }
        }

        updateAutoSkills(dt) {
            if (!this._autoSkill || this._mana <= 0 || this._result ||
                (Array.isArray(this._skillCommandQueue) && this._skillCommandQueue.length > 0)) return;
            this._autoSkillTimer = Math.max(0, this._autoSkillTimer - dt);
            if (this._autoSkillTimer > 0) return;
            this._autoSkillTimer = 0.35;
            const aggressive = this._autoStrategy === "aggressive";

            const findPlayer = className => this._players.find(unit =>
                unit.alive && unit.className === className && this.skillCooldownRemaining(unit, 0) <= 0
            );

            const archer = this._players.find(unit =>
                unit.alive && unit.className === "ARCHER");
            if (archer) {
                const archerTargets = this.enemiesInPlayerRange(archer);
                const primary = archerTargets[0] || null;
                const rainConfig = this.getSkillSlotConfig(archer, 2);
                const rainTargets = primary ? this.skillEffectTargets(archer, rainConfig, primary) : [];
                const bossInRange = archerTargets.some(enemy => enemy.isBoss);

                // Slot 3 is always the Ultimate. Arrow Rain hits every enemy
                // in Reid's valid front strike range, including while focused.
                const useArrowRain = rainTargets.length > 0 &&
                    (rainTargets.length >= 3 || bossInRange) &&
                    this.skillCooldownRemaining(archer, 2) <= 0 && this._mana >= 2 &&
                    (aggressive || bossInRange || rainTargets.length >= 4);
                if (useArrowRain && this.activateSkill(archer, null, 2)) return;

                // Slot 1 is the single-target Normal Skill.
                const executeTarget = archerTargets[0] || null;
                const useBreakArrow = !!executeTarget &&
                    this.skillCooldownRemaining(archer, 0) <= 0 && this._mana >= 1 &&
                    (executeTarget.hp <= 52 || (aggressive && executeTarget.isBoss));
                if (useBreakArrow && this.activateSkill(archer, executeTarget, 0)) return;

                // Slot 2 is Concentration. Refresh it only when either paired buff expires.
                const effects = archer._ccBuffDebuffs || {};
                const atkUp = effects.atk_up;
                const critUp = effects.crit_rate_up;
                const concentrationActive = atkUp && atkUp.remaining > 0 &&
                    critUp && critUp.remaining > 0;
                const useConcentration = archerTargets.length > 0 && !concentrationActive &&
                    this.skillCooldownRemaining(archer, 1) <= 0 && this._mana >= 1;
                if (useConcentration && this.activateSkill(archer, null, 1)) return;
            }

            // Use Power Slash as an execution / emergency strike. Aggressive
            // mode also spends on a boss to accelerate focus-fire; Balanced
            // keeps the existing execution / base-threat threshold.
            const warrior = findPlayer("WARRIOR");
            if (warrior) {
                const target = this.enemiesInPlayerRange(warrior)[0];
                const targetFront = target
                    ? (this.enemyHasLargeFootprint(target) ? this.enemyFrontEdge(target) : target.x)
                    : -Infinity;
                const nearBase = targetFront >= this._layout.baseX - 190;
                const aggressiveExecute = aggressive && target &&
                    (target.isBoss || target.hp <= Math.max(52, target.maxHp * 0.28));
                if (target && (target.hp <= 52 || nearBase || aggressiveExecute)) {
                    this.activateSkill(warrior);
                }
            }
        }

        updatePlayerAttacks(dt) {
            for (const player of this._players) {
                const warriorOrder = this.usesObstacleAwareMeleePursuit(player)
                    ? this.getWarriorPursuitOrder(player) : null;
                const warriorTarget = warriorOrder && warriorOrder.enemy;
                const warriorCanAttackWhileMoving = !!(warriorTarget &&
                    warriorTarget.active && warriorTarget.alive && !warriorTarget.isEntering &&
                    this.canPlayerTargetEnemyFromLane(player, warriorTarget, player.lane) &&
                    this.playerAttackDistanceToEnemy(warriorTarget, player) <= this.playerStrikeRangePx(player));
                if (!player.alive || (player === this._selectedPlayer && this._isDraggingPlayer) ||
                    (this.isPlayerMoving(player) && !warriorCanAttackWhileMoving) ||
                    this.isPlayerHitStunned(player) ||
                    this.isPlayerDamageAnimationPlaying(player)) continue;

                // Ranged allies must reach their assigned firing cell before
                // attacking. Keep the lock active during Auto Battle movement
                // and while returning to formation after Auto Battle is disabled.
                // Also require lane alignment so a stale destination cannot allow
                // a shot during a visible vertical transition. Pause, do not reset,
                // the timer so the normal cadence resumes after arrival.
                const hasActiveManualOrder = player.manualTargetEnemy &&
                    player.manualTargetEnemy.active && player.manualTargetEnemy.alive;
                const isAutoRepositioning = this._autoBattle &&
                    player.autoOverrideTimer <= 0 && !hasActiveManualOrder;
                const isReturningToFormation = !this._autoBattle && player.manualReturnToFormation;
                const shouldHoldRangedFire = player.role === "ranged" &&
                    (isAutoRepositioning || isReturningToFormation) &&
                    Number.isInteger(player.autoTargetRow) &&
                    Number.isInteger(player.autoTargetCol);
                if (shouldHoldRangedFire) {
                    const firingX = this._layout.playerGridXs[player.autoTargetCol];
                    const firingY = this._layout.laneYs[player.autoTargetRow];
                    const laneY = Number.isInteger(player.lane)
                        ? this._layout.laneYs[player.lane] : NaN;
                    const hasValidFiringCell = Number.isFinite(firingX) && Number.isFinite(firingY);
                    // During a vertical transition player.lane remains the last
                    // committed lane (or the nearest lane while returning home).
                    // Do not let a stale/current-row target selection bypass the
                    // firing lock while the sprite is visibly between two lanes.
                    const isBetweenLanes = Number.isFinite(laneY) &&
                        Math.abs(player.y - laneY) > 3;
                    const isAwayFromFiringCell = hasValidFiringCell &&
                        (Math.abs(player.x - firingX) > 3 || Math.abs(player.y - firingY) > 3);
                    if (isBetweenLanes || isAwayFromFiringCell) {
                        continue;
                    }
                }

                player.attackTimer -= dt;
                if (player.attackTimer > 0) continue;

                // Prevent overlapping one-shot actions for every animated actor.
                // Keep a ready timer at zero until the current clip completes;
                // Rino's projectile release timing remains callback-driven.
                const actorAnimation = player._ccActorAnimation;
                if (actorAnimation &&
                    ["attack", "skill", "damage"].includes(actorAnimation.state) &&
                    !actorAnimation.loop && !actorAnimation.finished) {
                    player.attackTimer = 0;
                    continue;
                }

                // The resolver intentionally leaves two action-locked actors
                // untouched. Keep a ready basic attack queued until the bodies
                // separate, preventing a new pair of overlapping attack clips.
                if (this.hasOverlappingAllyBody(player)) {
                    player.attackTimer = 0;
                    continue;
                }

                let target = null;
                if (warriorOrder || player.manualTargetEnemy) {
                    const focused = warriorOrder
                        ? warriorOrder.enemy : player.manualTargetEnemy;
                    // Both manual focus and Auto Warrior pursuit attack only the
                    // enemy stored in the shared order. Neither may silently
                    // switch to a nearer enemy while Saren is approaching.
                    if (focused && focused.active && focused.alive && !focused.isEntering &&
                        this.canPlayerTargetEnemyFromLane(player, focused, player.lane) &&
                        (player.role !== "ranged" || this.enemyOccupiesRow(focused, player.lane))) {
                        const distance = this.playerAttackDistanceToEnemy(focused, player);
                        if (distance <= this.playerStrikeRangePx(player)) target = { enemy: focused, distance };
                    }
                } else {
                    // Ranged allies retain their assigned enemy identity while it remains
                    // inside horizontal reach and the limited vertical band.
                    const rangedFocus = player.role === "ranged"
                        ? player.autoRangedTargetEnemy : null;
                    if (rangedFocus && rangedFocus.active && rangedFocus.alive && !rangedFocus.isEntering &&
                        this.canPlayerTargetEnemyFromLane(player, rangedFocus, player.lane) &&
                        this.enemyOccupiesRow(rangedFocus, player.lane)) {
                        const distance = this.playerAttackDistanceToEnemy(rangedFocus, player);
                        if (distance <= this.playerStrikeRangePx(player)) {
                            target = { enemy: rangedFocus, distance };
                        }
                    }
                    if (!target) {
                        target = this._enemies
                            .filter(enemy => enemy.active && enemy.alive && !enemy.isEntering &&
                                this.canPlayerTargetEnemyFromLane(player, enemy, player.lane) &&
                                (player.role !== "ranged" || this.enemyOccupiesRow(enemy, player.lane)))
                            .map(enemy => ({ enemy, distance: this.playerAttackDistanceToEnemy(enemy, player) }))
                            .filter(entry => entry.distance <= this.playerStrikeRangePx(player))
                            .sort((a, b) => a.distance - b.distance)[0];
                    }
                }

                if (target) {
                    const boost = player.damageBoostTimer > 0 ? player.damageBoost : 1;
                    this.performPlayerBasicAttack(
                        player, target.enemy, Math.round(player.damage * boost)
                    );
                    player.attackTimer = player.interval;
                } else {
                    player.attackTimer = 0.12;
                }
            }
        }

        enemyPatternLabel(enemy) {
            if (!enemy) return "SINGLE";
            const pattern = enemy.pendingAttack ? enemy.pendingAttack.pattern : enemy.attackPattern;
            const labels = { single: "SINGLE", lane: "LANE AOE", sweep: "SWEEP AOE", burst: "BURST AOE", cycle: "AOE CYCLE" };
            return labels[pattern] || "SINGLE";
        }

        chooseEnemyAttackPattern(enemy) {
            const pattern = enemy.attackPattern || "single";
            if (pattern !== "cycle") return pattern;
            const cycle = ["lane", "sweep", "burst"];
            const selected = cycle[enemy.attackCycleIndex % cycle.length];
            enemy.attackCycleIndex = (enemy.attackCycleIndex + 1) % cycle.length;
            return selected;
        }

        getAoEAttackCells(pattern, targetRow, targetCol) {
            const cells = [];
            const add = (row, col) => {
                if (row >= 0 && row < PLAYER_ROWS && col >= 0 && col < this._playerCols) {
                    cells.push({ row, col });
                }
            };
            if (pattern === "single") {
                add(targetRow, targetCol);
            } else if (pattern === "lane") {
                for (let col = 0; col < this._playerCols; col++) add(targetRow, col);
            } else if (pattern === "sweep") {
                // Sweep two adjacent rows. If the target is in the middle row,
                // choose the pair containing the most current allies.
                let rowPairs;
                if (targetRow <= 0) rowPairs = [[0, 1]];
                else if (targetRow >= PLAYER_ROWS - 1) rowPairs = [[1, 2]];
                else rowPairs = [[0, 1], [1, 2]];
                let bestPair = rowPairs[0];
                if (rowPairs.length > 1) {
                    const scorePair = pair => this._players.filter(player => player.alive &&
                        pair.includes(this.playerGridCell(player).row)).length;
                    if (scorePair(rowPairs[1]) > scorePair(bestPair)) bestPair = rowPairs[1];
                }
                for (const row of bestPair) {
                    for (let col = 0; col < this._playerCols; col++) add(row, col);
                }
            } else if (pattern === "burst") {
                for (let row = targetRow - 1; row <= targetRow + 1; row++) {
                    for (let col = targetCol - 1; col <= targetCol + 1; col++) add(row, col);
                }
            }
            return cells;
        }

        playerGridCell(player) {
            let row = player.row;
            let col = player.col;
            if (Number.isFinite(player.x) && Number.isFinite(player.y)) {
                let bestRowDistance = Infinity;
                let bestColDistance = Infinity;
                this._layout.laneYs.forEach((value, index) => {
                    const distance = Math.abs(player.y - value);
                    if (distance < bestRowDistance) { bestRowDistance = distance; row = index; }
                });
                this._layout.playerGridXs.forEach((value, index) => {
                    const distance = Math.abs(player.x - value);
                    if (distance < bestColDistance) { bestColDistance = distance; col = index; }
                });
            }
            return { row, col };
        }

        activeTelegraphCells() {
            const cells = new Map();
            for (const enemy of this._enemies) {
                if (!enemy.active || !enemy.alive || !enemy.pendingAttack) continue;
                for (const cell of enemy.pendingAttack.cells) cells.set(`${cell.row},${cell.col}`, cell);
            }
            return cells;
        }

        refreshTelegraphDisplay() {
            if (!this._telegraphBitmap) return;
            const active = this._enemies.filter(enemy => enemy.active && enemy.alive && enemy.pendingAttack);
            const signature = active.map(enemy => {
                const pending = enemy.pendingAttack;
                return `${enemy.name}:${pending.sequence}:${pending.pattern}:${Math.ceil(pending.remaining * 10)}:${pending.cells.map(cell => `${cell.row}${cell.col}`).join("")}`;
            }).join("|");
            if (signature === this._telegraphSignature) return;
            this._telegraphSignature = signature;
            this._telegraphBitmap.clear();
            for (const enemy of active) {
                const pending = enemy.pendingAttack;
                for (const cell of pending.cells) {
                    const x = this._layout.playerGridXs[cell.col] - this._layout.cellWidth / 2;
                    const y = this._layout.top + cell.row * this._layout.laneHeight;
                    const w = this._layout.cellWidth;
                    const h = this._layout.laneHeight;
                    this._telegraphBitmap.fillRect(x + 3, y + 3, w - 6, h - 6, "#b6404d");
                    const edge = "#ffe28a";
                    this._telegraphBitmap.fillRect(x + 2, y + 2, w - 4, 4, edge);
                    this._telegraphBitmap.fillRect(x + 2, y + h - 6, w - 4, 4, edge);
                    this._telegraphBitmap.fillRect(x + 2, y + 2, 4, h - 4, edge);
                    this._telegraphBitmap.fillRect(x + w - 6, y + 2, 4, h - 4, edge);
                    this._telegraphBitmap.fontSize = 14;
                    this._telegraphBitmap.textColor = "#ffffff";
                    this._telegraphBitmap.drawText("DANGER", x + 4, y + h / 2 - 11, w - 8, 22, "center");
                }
                const text = `${enemy.name} ${this.enemyPatternLabel(enemy)} ${(pending.remaining).toFixed(1)}s`;
                this._telegraphBitmap.fontSize = 13;
                this._telegraphBitmap.textColor = "#ffe28a";
                this._telegraphBitmap.drawText(text, this._layout.splitX + 4, this._layout.top - 2,
                    this._layout.right - this._layout.splitX - 8, 20, "center");
            }
        }

        getEnemyAttackControlEffects(enemy, actionKind = "basic") {
            if (!enemy) return normalizeEnemyControlEffects(null);
            const specific = actionKind === "telegraph"
                ? enemy.telegraphControlEffects
                : (actionKind === "skill" ? enemy.skillControlEffects : enemy.basicAttackControlEffects);
            return normalizeEnemyControlEffects(
                specific || enemy.attackControlEffects
            );
        }

        applyPhysicalBarrier(player, amount, duration, source = null) {
            if (!player || !Array.isArray(this._players) || !this._players.includes(player) ||
                player.alive !== true || player.isEntering === true) return false;
            const capacity = Math.floor(Number(amount));
            const seconds = Number(duration);
            if (!Number.isFinite(capacity) || capacity < 1 || !Number.isFinite(seconds) || seconds <= 0) return false;
            player._ccPhysicalBarrier = {
                amount: capacity, maxAmount: capacity, remaining: seconds, duration: seconds,
                sourceActorId: Math.max(0, Math.floor(Number(source && source.databaseActorId) || 0))
            };
            if (typeof this.refreshUnitSprite === "function" && player.sprite) this.refreshUnitSprite(player, true);
            return true;
        }

        damagePlayer(player, amount, attackContext = null) {
            if (!player || !player.alive) return 0;
            const context = attackContext && typeof attackContext === "object" ? attackContext : {};
            const popupType = this._ccDamagePopupContext && this._ccDamagePopupContext.type;
            const damageType = String(context.damageType ||
                (context.sourceEnemy && context.sourceEnemy.damageType) || "physical").trim().toLowerCase();
            let incomingDamage = player.guardTimer > 0
                ? Math.max(1, Math.ceil(amount * 0.5)) : Number(amount);
            if (!Number.isFinite(incomingDamage) || incomingDamage < 0) incomingDamage = 0;
            const barrier = player._ccPhysicalBarrier;
            if (popupType !== "status" && damageType === "physical" && barrier &&
                Number(barrier.remaining) > 0 && Number(barrier.amount) > 0 && incomingDamage > 0) {
                const absorbed = Math.min(incomingDamage, Number(barrier.amount));
                barrier.amount = Math.max(0, Number(barrier.amount) - absorbed);
                incomingDamage = Math.max(0, incomingDamage - absorbed);
                if (barrier.amount <= 0.000001) player._ccPhysicalBarrier = null;
            }
            const before = player.hp;
            player.hp = Math.max(0, player.hp - incomingDamage);
            const damageDealt = before - player.hp;
            const rawControlEffects = context.controlEffects || context.effects || context;
            const controlEffects = normalizeEnemyControlEffects(rawControlEffects);
            const controlDuration = Math.max(controlEffects.stunDuration, controlEffects.staggerDuration);
            player._ccSkipDamageAnimationOnce = damageDealt > 0 && player.hp > 0 && controlDuration <= 0;
            if (damageDealt > 0 && player.hp > 0 && controlDuration > 0) {
                player._ccHitStunTimer = Math.max(Number(player._ccHitStunTimer) || 0, controlDuration);
            }
            this.refreshUnitSprite(player, true);
            if (player.hp <= 0) {
                player.alive = false;
                player.deathCellReserved = false;
                if (player.sprite) { this.removeChild(player.sprite); player.sprite = null; }
                if (this._selectedPlayer === player) {
                    this._selectedPlayer = null; this._dragStartCell = null; this._dragPreviewCell = null;
                }
            }
            return before - player.hp;
        }

        resolveEnemyTelegraph(enemy) {
            const pending = enemy.pendingAttack;
            if (!pending) return;
            const cellKeys = new Set(pending.cells.map(cell => `${cell.row},${cell.col}`));
            const targets = this._players.filter(player => {
                if (!player.alive) return false;
                const cell = this.playerGridCell(player);
                return cellKeys.has(`${cell.row},${cell.col}`);
            });
            let totalDamage = 0;
            const aoeRate = Number.isFinite(enemy.aoeDamageRate) ? enemy.aoeDamageRate : 0.58;
            const damagePerTarget = enemy.isBoss && pending.pattern !== "single"
                ? Math.max(1, Math.round(enemy.damage * aoeRate))
                : enemy.damage;
            const controlEffects = pending.controlEffects ||
                this.getEnemyAttackControlEffects(enemy, "telegraph");
            const attackContext = {
                sourceEnemy: enemy,
                sourceType: "attack",
                damageType: String(pending.damageType || enemy.damageType || "physical").toLowerCase(),
                actionId: pending.actionId || pending.pattern || "telegraph",
                controlEffects
            };
            for (const player of targets) {
                totalDamage += this.damagePlayer(player, damagePerTarget, attackContext);
            }
            enemy.pendingAttack = null;
            enemy.attackTimer = enemy.attackInterval;
            // Leave the previous display signature intact so the next
            // refreshTelegraphDisplay call detects the transition to empty
            // and clears the warning bitmap.
            if (targets.length > 0) {
                this.showStatusMessage(`${enemy.name} ${pending.pattern.toUpperCase()} HIT ${targets.length} ALLY(IES) FOR ${totalDamage} TOTAL DAMAGE`);
            } else {
                this.showStatusMessage(`${enemy.name} ${pending.pattern.toUpperCase()} MISSED - ALLIES EVADED`);
            }
            this.refreshRangeDisplay();
            if (!this._players.some(player => player.alive)) this.checkBattleResult();
        }

        moveAutoEvadingUnit(unit, dt) {
            if (!unit || !unit.alive || !unit.autoEvading ||
                !Number.isFinite(unit._ccAutoEvadeX) ||
                !Number.isFinite(unit._ccAutoEvadeY)) return false;

            const dx = unit._ccAutoEvadeX - unit.x;
            const dy = unit._ccAutoEvadeY - unit.y;
            const distance = Math.hypot(dx, dy);
            const step = Math.max(0, Number(this._autoMoveSpeed) || 0) *
                Math.max(0, Number(dt) || 0);
            let nextX = unit.x;
            let nextY = unit.y;
            if (distance <= step || distance < 0.5) {
                nextX = unit._ccAutoEvadeX;
                nextY = unit._ccAutoEvadeY;
            } else if (distance > 0) {
                nextX += dx / distance * step;
                nextY += dy / distance * step;
            }

            // A local dodge must not push Saren through an enemy body. If a
            // moving enemy blocks the route after the destination was picked,
            // keep the evasion order and retry on the next update.
            if (this.usesObstacleAwareMeleePursuit(unit) && distance > 0.5 &&
                !this.warriorCanMoveAlongSegment(unit, unit.x, unit.y, nextX, nextY)) {
                unit._ccAutoEvadeBlocked = true;
                return true;
            }

            if (this.usesObstacleAwareMeleePursuit(unit)) unit._ccAutoEvadeBlocked = false;
            unit.x = nextX;
            unit.y = nextY;
            unit.lane = this.nearestPlayerLane(unit.y);
            this.positionUnitSprite(unit);
            return true;
        }

        applyAutoTelegraphEvasion(dangerCells) {
            if (!this._autoBattle || !dangerCells || dangerCells.size === 0) return;
            const isDanger = (row, col) => dangerCells.has(`${row},${col}`);
            const cellAt = (unit, x, y) => this.playerGridCell({
                row: unit.row,
                col: unit.col,
                x,
                y
            });
            const isLocalWarriorEvasion = unit => this.usesObstacleAwareMeleePursuit(unit) &&
                Number.isFinite(unit._ccAutoEvadeX) && Number.isFinite(unit._ccAutoEvadeY);
            const orderFor = unit => this.usesObstacleAwareMeleePursuit(unit) &&
                unit.role === "melee" && typeof this.getWarriorPursuitOrder === "function"
                ? this.getWarriorPursuitOrder(unit) : null;
            const pursuitCellFor = (unit, order) => {
                if (!order) return null;
                const point = this.warriorPursuitTargetPoint(unit, order.enemy, order);
                return point ? cellAt(unit, point.x, point.y) : null;
            };

            // Clear Saren's local hold as soon as neither her actual cell nor
            // her intended pursuit point is threatened. A different ally's
            // unrelated warning should not keep her paused.
            for (const player of this._players) {
                if (!player || !this.usesObstacleAwareMeleePursuit(player) || !player.autoEvading ||
                    !isLocalWarriorEvasion(player)) continue;
                const current = this.playerGridCell(player);
                const order = orderFor(player);
                const pursuitCell = pursuitCellFor(player, order);
                const stillThreatened = isDanger(current.row, current.col) ||
                    !!(pursuitCell && isDanger(pursuitCell.row, pursuitCell.col));
                if (!stillThreatened) {
                    player.autoEvading = false;
                    player._ccAutoEvadeX = null;
                    player._ccAutoEvadeY = null;
                    player._ccAutoEvadeBlocked = false;
                }
            }

            const movable = this._players.filter(player => {
                if (!player.alive || (player === this._selectedPlayer && this._isDraggingPlayer) ||
                    player.autoOverrideTimer > 0) return false;
                const current = this.playerGridCell(player);
                const currentlyThreatened = isDanger(current.row, current.col);
                const order = orderFor(player);
                const pursuitCell = pursuitCellFor(player, order);
                // For a pursuing Warrior, autoTargetRow/Col is only the reserved
                // ally formation cell. It is not where her combat sprite is or
                // where an incoming telegraph will resolve.
                const movingTowardDanger = order
                    ? !!(pursuitCell && isDanger(pursuitCell.row, pursuitCell.col))
                    : player.autoTargetRow != null && player.autoTargetCol != null &&
                        isDanger(player.autoTargetRow, player.autoTargetCol);
                const localEvasion = isLocalWarriorEvasion(player);
                const blockedWarriorRoute = this.usesObstacleAwareMeleePursuit(player) &&
                    player.autoEvading && player._ccAutoEvadeBlocked === true;
                const evadeCell = localEvasion
                    ? cellAt(player, player._ccAutoEvadeX, player._ccAutoEvadeY) : null;
                const targetIsSafe = player.autoEvading && (
                    localEvasion
                        ? !!evadeCell && !isDanger(evadeCell.row, evadeCell.col)
                        : player.autoTargetRow != null && player.autoTargetCol != null &&
                            !isDanger(player.autoTargetRow, player.autoTargetCol)
                );
                return blockedWarriorRoute ||
                    ((currentlyThreatened || movingTowardDanger) && !targetIsSafe);
            });
            if (movable.length === 0) return;

            const movableSet = new Set(movable);
            const reserved = new Set();

            // Formation occupancy remains based on each ally's committed
            // row/col. A pursuing Saren also keeps her reservation while her
            // actual combat sprite performs a local dodge outside the grid.
            for (const player of this._players) {
                if (!player.alive) continue;
                reserved.add(`${player.row},${player.col}`);
                if (!movableSet.has(player) &&
                    Number.isInteger(player.autoTargetRow) &&
                    Number.isInteger(player.autoTargetCol)) {
                    reserved.add(`${player.autoTargetRow},${player.autoTargetCol}`);
                }
            }

            const priority = { WARRIOR: 0, KNIGHT: 1, ARCHER: 2, MAGE: 3 };
            movable.sort((a, b) => (priority[a.className] ?? 4) - (priority[b.className] ?? 4));
            let moved = 0;

            for (const unit of movable) {
                const order = orderFor(unit);
                const preservePursuit = !!order ||
                    (this.usesObstacleAwareMeleePursuit(unit) && isLocalWarriorEvasion(unit));

                if (preservePursuit) {
                    const xs = this._layout.playerGridXs || [];
                    let best = null;
                    let bestDistance = Infinity;

                    // Evaluate the nearest point that projects into each logical
                    // cell. This lets Saren change lanes at her current forward X;
                    // a different column is considered only when no safe lane at
                    // the current X is available.
                    for (let col = 0; col < xs.length; col++) {
                        const lower = col > 0 ? (xs[col - 1] + xs[col]) * 0.5 + 2 : -Infinity;
                        const upper = col < xs.length - 1
                            ? (xs[col] + xs[col + 1]) * 0.5 - 2 : Infinity;
                        const candidateX = Math.max(lower, Math.min(upper, unit.x));
                        for (let row = 0; row < this._layout.laneYs.length; row++) {
                            const candidateY = this._layout.laneYs[row];
                            const cell = cellAt(unit, candidateX, candidateY);
                            if (isDanger(cell.row, cell.col)) continue;

                            const distance = Math.hypot(candidateX - unit.x, candidateY - unit.y);
                            if (distance > 0.5 && !this.warriorCanMoveAlongSegment(
                                unit, unit.x, unit.y, candidateX, candidateY
                            )) continue;

                            if (distance < bestDistance) {
                                bestDistance = distance;
                                best = { x: candidateX, y: candidateY };
                            }
                        }
                    }

                    // If every projected cell is warned, or enemies block every
                    // legal route, hold the current battlefield position rather
                    // than abandoning the attack and running back to formation.
                    // The warning will still resolve normally if no safe dodge
                    // exists under the current 3x3 target-cell model.
                    unit._ccAutoEvadeX = best ? best.x : unit.x;
                    unit._ccAutoEvadeY = best ? best.y : unit.y;
                    unit._ccAutoEvadeBlocked = !best;
                    unit.autoEvading = true;
                    moved++;
                    continue;
                }

                // Existing formation-based evacuation remains unchanged for
                // allies whose battlefield behavior is grid-bound.
                const origin = { row: unit.row, col: unit.col };
                const ownCurrentKey = `${unit.row},${unit.col}`;
                let best = null;
                let bestScore = -Infinity;
                for (let row = 0; row < PLAYER_ROWS; row++) {
                    for (let col = 0; col < this._playerCols; col++) {
                        const key = `${row},${col}`;
                        const anotherAllyOwnsCell = this._players.some(other =>
                            other !== unit && other.alive && other.row === row && other.col === col
                        );
                        const isOwnCurrentCell = key === ownCurrentKey && !anotherAllyOwnsCell;
                        if (isDanger(row, col) ||
                            (reserved.has(key) && !isOwnCurrentCell)) continue;

                        const moveDistance = Math.abs(row - origin.row) + Math.abs(col - origin.col);
                        const candidateX = this._layout.playerGridXs[col];
                        const candidateY = this._layout.laneYs[row];
                        const validTargets = this._enemies.filter(enemy => enemy.active && enemy.alive &&
                            !enemy.isEntering)
                            .map(enemy => this.playerAttackDistanceToPosition(enemy, unit, candidateX, candidateY))
                            .some(distance => distance <= unit.range);
                        const rearPreference = unit.role === "ranged" ? col * 12 : (2 - col) * 12;
                        const attackPreference = validTargets ? 45 : -12;
                        const score = 120 - moveDistance * 24 + rearPreference + attackPreference;
                        if (score > bestScore) { bestScore = score; best = { row, col }; }
                    }
                }
                if (best) {
                    unit.autoTargetRow = best.row;
                    unit.autoTargetCol = best.col;
                    unit.autoPursuitX = null;
                    unit.autoPursuitRow = null;
                    unit.autoPursuitEnemy = null;
                    unit.autoPursuitOffset = 0;
                    unit.autoEvading = true;
                    unit._ccAutoEvadeX = null;
                    unit._ccAutoEvadeY = null;
                    reserved.add(`${best.row},${best.col}`);
                    moved++;
                }
            }
            if (moved > 0) this.showStatusMessage(`AUTO BATTLE: EVADING ${moved} ALLY(IES) FROM AOE`);
        }

        isPlayerInsideEnemyDeployment(player) {
            // The enemy territory is the area left of the divider. Melee units
            // can enter it only through combat pursuit; manual grid placement
            // remains restricted to the allied 3x3 formation.
            return !!player && player.x < this._layout.splitX;
        }

        isEnemyLaneChangeEligible(enemy) {
            if (!enemy || !enemy.active || !enemy.alive || enemy.isEntering) return false;
            if (!enemy.canChangeLane) return false;
            const rows = Math.max(1, enemy.footprintRows || 1);
            // Full-height enemies have no legal vertical destination.
            return rows < ENEMY_ROWS;
        }

        canEnemyOccupyLane(enemy, targetTopRow) {
            if (!enemy || !Number.isInteger(targetTopRow)) return false;
            const rows = Math.max(1, enemy.footprintRows || 1);
            if (targetTopRow < 0 || targetTopRow + rows > ENEMY_ROWS) return false;
            if (!enemy.isBoss && rows === 1 && (enemy.footprintCols || 1) === 1) {
                const col = this.enemyCellColumnAtX(enemy.x);
                if (this.enemyCellOccupancyCount(targetTopRow, col, enemy) >= 1) return false;
            }
            const minGap = Math.max(12, this._layout.cellWidth * 0.08);
            for (const other of this._enemies) {
                if (other === enemy || !other.active || !other.alive) continue;
                const reservedBands = this.enemyOccupiedRowBands(other);
                const verticalOverlap = reservedBands.some(band =>
                    targetTopRow < band.top + band.rows && band.top < targetTopRow + rows);
                if (!verticalOverlap) continue;
                if (this.enemyHorizontalGap(enemy, other) < minGap) return false;
            }
            return true;
        }

        adjacentEnemyLaneRows(enemy) {
            const current = Number.isFinite(enemy.lane) ? enemy.lane : enemy.row;
            const rows = Math.max(1, enemy.footprintRows || 1);
            return [current - 1, current + 1]
                .filter(row => row >= 0 && row + rows <= ENEMY_ROWS)
                .filter(row => this.canEnemyOccupyLane(enemy, row));
        }

        chooseEnemyLaneDestination(enemy) {
            if (!this.isEnemyLaneChangeEligible(enemy) || enemy.pendingAttack ||
                enemy.pendingLaneMove || enemy.laneMove) return null;
            const candidates = this.adjacentEnemyLaneRows(enemy);
            if (candidates.length === 0) return null;

            const livingPlayers = this._players.filter(player => player.alive);
            if (enemy.laneMoveKind === "scout") {
                // SCOUT is the special lane-shifting enemy. It keeps its current
                // row while a valid same-row shot is available; it only changes
                // lanes to find a target that its current row cannot reach.
                const currentRow = Number.isFinite(enemy.lane) ? enemy.lane : enemy.row;
                const hasCurrentRowTarget = livingPlayers.some(player =>
                    player.lane === currentRow && this.enemyDistanceToX(enemy, player.x) <= enemy.attackRange);
                if (hasCurrentRowTarget) return null;
                const viable = candidates.map(row => {
                    const rowPlayers = livingPlayers.filter(player => player.lane === row);
                    const closest = rowPlayers
                        .map(player => this.enemyDistanceToX(enemy, player.x))
                        .filter(distance => distance <= enemy.attackRange)
                        .sort((a, b) => a - b)[0];
                    return { row, distance: closest };
                }).filter(item => Number.isFinite(item.distance));
                if (viable.length === 0) return null;
                viable.sort((a, b) => a.distance - b.distance);
                const bestDistance = viable[0].distance;
                const tied = viable.filter(item => item.distance <= bestDistance + 12);
                return tied[Math.floor(Math.random() * tied.length)].row;
            }

            // Bosses choose an adjacent row that threatens the largest number
            // of allies. Invading melee allies receive extra threat weight. A
            // little randomness breaks ties without causing rapid lane jitter.
            const scored = candidates.map(row => {
                let score = 0;
                for (const player of livingPlayers) {
                    if (player.lane >= row && player.lane < row + Math.max(1, enemy.footprintRows || 1)) {
                        const distance = this.enemyDistanceToX(enemy, player.x);
                        if (distance <= enemy.attackRange * 1.35) {
                            score += 4 + (this.isPlayerInsideEnemyDeployment(player) ? 3 : 0);
                        }
                    }
                }
                // Prefer the opposite vertical direction less often only as a
                // tie-break; the primary score remains meaningful target count.
                return { row, score: score + Math.random() * 0.35 };
            });
            scored.sort((a, b) => b.score - a.score);
            return scored[0].row;
        }

        scheduleEnemyLaneMove(enemy, targetTopRow) {
            if (!this.isEnemyLaneChangeEligible(enemy) || enemy.pendingAttack ||
                enemy.pendingLaneMove || enemy.laneMove ||
                !this.canEnemyOccupyLane(enemy, targetTopRow)) return false;
            const fromRow = Number.isFinite(enemy.lane) ? enemy.lane : enemy.row;
            if (targetTopRow === fromRow) return false;

            // Start the visual lane transition immediately. The old build used
            // a separate warning/arrow phase, but this adds UI noise and causes
            // enemies to pause before moving. The animated movement is now the
            // only indication. Reserve both row bands for the full transition.
            const rows = Math.max(1, enemy.footprintRows || 1);
            const fromY = this._layout.laneYs[fromRow] +
                ((rows - 1) * this._layout.laneHeight / 2);
            const toY = this._layout.laneYs[targetTopRow] +
                ((rows - 1) * this._layout.laneHeight / 2);
            enemy.laneMove = {
                fromRow,
                toRow: targetTopRow,
                fromY: enemy.y,
                toY,
                elapsed: 0,
                duration: Math.max(0.28, Math.abs(toY - fromY) / Math.max(120, enemy.laneMoveSpeed || 210))
            };
            // The destination becomes the logical row as movement starts. The
            // origin and destination remain collision-reserved via laneMove.
            enemy.lane = targetTopRow;
            enemy.row = targetTopRow;
            this._laneMoveSignature = "";
            // Re-evaluate target rows on the next Auto Battle update. The
            // ranged planner can keep firing from the transition's origin row
            // while it remains part of the moving footprint, then move to the
            // final row once the animation completes.
            this._autoPlanTimer = 0;
            this._autoPlanForced = true;
            return true;
        }

        updateEnemyLaneMovement(enemy, dt) {
            if (!enemy || !enemy.active || !enemy.alive) return false;
            if (enemy.pendingLaneMove) {
                const pending = enemy.pendingLaneMove;
                pending.remaining = Math.max(0, pending.remaining - dt);
                if (pending.remaining <= 0) {
                    // Re-check the destination after the warning. Another enemy
                    // may have entered the target lane during the tell; never
                    // commit a vertical move that would overlap its footprint.
                    if (!this.canEnemyOccupyLane(enemy, pending.toRow)) {
                        enemy.pendingLaneMove = null;
                        enemy.laneMoveTimer = 1.0;
                        this._laneMoveSignature = "";
                        return true;
                    }
                    const fromY = this._layout.laneYs[pending.fromRow] +
                        ((Math.max(1, enemy.footprintRows || 1) - 1) * this._layout.laneHeight / 2);
                    const toY = this._layout.laneYs[pending.toRow] +
                        ((Math.max(1, enemy.footprintRows || 1) - 1) * this._layout.laneHeight / 2);
                    enemy.laneMove = {
                        fromRow: pending.fromRow,
                        toRow: pending.toRow,
                        fromY: enemy.y,
                        toY,
                        elapsed: 0,
                        duration: Math.max(0.28, Math.abs(toY - fromY) / Math.max(120, enemy.laneMoveSpeed || 210))
                    };
                    // The destination footprint becomes authoritative when the
                    // visible movement begins. The enemy is untargetable only
                    // with respect to attacks that require its old row; it keeps
                    // the same object, HP, and identity throughout the change.
                    enemy.lane = pending.toRow;
                    enemy.row = pending.toRow;
                    enemy.pendingLaneMove = null;
                    this._laneMoveSignature = "";
                }
                return true;
            }

            if (enemy.laneMove) {
                const move = enemy.laneMove;
                move.elapsed = Math.min(move.duration, move.elapsed + dt);
                const t = move.duration > 0 ? move.elapsed / move.duration : 1;
                const eased = t * t * (3 - 2 * t);
                enemy.y = move.fromY + (move.toY - move.fromY) * eased;
                this.positionUnitSprite(enemy);
                if (move.elapsed >= move.duration) {
                    enemy.y = move.toY;
                    enemy.marchLaneY = move.toY;
                    enemy.lane = move.toRow;
                    enemy.row = move.toRow;
                    enemy.laneMove = null;
                    enemy.attackTimer = Math.max(enemy.attackTimer || 0, 0.22);
                    enemy.laneMoveTimer = enemy.laneMoveCooldown || 5.5;
                    this._laneMoveSignature = "";
                    this._autoPlanTimer = 0;
                    this._autoPlanForced = true;
                }
                return true;
            }

            if (!this.isEnemyLaneChangeEligible(enemy) || enemy.isEntering || enemy.pendingAttack) return false;
            enemy.laneMoveTimer = Math.max(0, (enemy.laneMoveTimer || 0) - dt);
            if (enemy.laneMoveTimer > 0) return false;

            const destination = this.chooseEnemyLaneDestination(enemy);
            if (destination == null || !this.scheduleEnemyLaneMove(enemy, destination)) {
                enemy.laneMoveTimer = 1.0;
            }
            return !!enemy.laneMove;
        }

        refreshLaneMoveDisplay() {
            // Vertical enemy movement is communicated by the enemy's own smooth
            // animation. No extra arrows, destination outlines, labels, or
            // per-frame bitmap redraws are needed. Keep the legacy layer hidden.
            if (this._laneMoveSprite && this._laneMoveSprite.visible) {
                if (this._laneMoveBitmap) this._laneMoveBitmap.clear();
                this._laneMoveSprite.visible = false;
            }
            this._laneMoveSignature = "";
        }

        enemyCanAcquirePlayer(enemy, player) {
            if (!(enemy && enemy.active && enemy.alive && player && player.alive)) {
                return false;
            }
            // Bosses keep cross-lane targeting: their large footprint and AoE
            // patterns intentionally threaten multiple allied rows.
            if (enemy.isBoss) return true;

            // Saren's ground-pivot pursuit deliberately offsets her logical
            // sprite root from the enemy's rendered ground contact. A nearest-
            // row check on those two roots can therefore reject the exact enemy
            // she is ordered to intercept, leaving her advancing after it.
            // Permit only her committed target to acquire her across that root
            // offset, and only while she remains on its base-facing side.
            const isCommittedWarriorTarget =
                this.usesObstacleAwareMeleePursuit(player) &&
                (player.manualTargetEnemy === enemy ||
                    (this._autoBattle && player.autoPursuitEnemy === enemy)) &&
                this.isWarriorOnFrontSideOfEnemy(player, enemy);
            if (isCommittedWarriorTarget) return true;

            // All other regular enemies, including Scouts, remain lane-bound.
            // Scouts must use their existing lane-change behavior before they
            // can acquire an Actor in another lane.
            return this.nearestPlayerLane(enemy.y) === this.nearestPlayerLane(player.y);
        }

        playerFormationColumnPriority(player) {
            const maximumColumn = Math.max(0, (Number(this._playerCols) || 3) - 1);
            const assignedColumn = Number(player && player.col);
            if (Number.isInteger(assignedColumn)) {
                return Math.max(0, Math.min(maximumColumn, assignedColumn));
            }
            // Defensive fallback uses fixed formation X, never melee-pursuit X.
            const columns = this._layout && this._layout.playerGridXs;
            if (!Array.isArray(columns) || !Number.isFinite(Number(player && player.x))) {
                return maximumColumn + 1;
            }
            let nearestColumn = maximumColumn + 1;
            let nearestGap = Infinity;
            for (let col = 0; col < columns.length; col++) {
                const gap = Math.abs(Number(player.x) - Number(columns[col]));
                if (Number.isFinite(gap) && gap < nearestGap) {
                    nearestGap = gap;
                    nearestColumn = col;
                }
            }
            return nearestColumn;
        }

        selectEnemyTargetPlayer(enemy, framePositions = null) {
            let bestPlayer = null;
            let bestDistance = Infinity;
            let bestInvading = false;
            let bestFormationColumn = Infinity;
            const previousTarget = enemy && enemy.targetPlayer;
            let previousTargetDistance = Infinity;
            let previousTargetEligible = false;
            let previousTargetInvading = false;
            let previousTargetFormationColumn = Infinity;

            // Target acquisition is an attack decision, not a navigation goal.
            // Enemies ignore Actors outside valid attack range. Ranged enemies
            // also need a clear shot through the enemy body footprints.
            for (const player of this._players || []) {
                if (!this.enemyCanAcquirePlayer(enemy, player)) continue;
                const distance = this.enemyCombatDistanceToPlayer(enemy, player);
                if (!Number.isFinite(distance)) continue;
                // Melee range is the same body-gap distance already calculated
                // above. Ranged enemies need the additional tapered reach and
                // line-of-fire checks.
                if (enemy.isRangedEnemy) {
                    if (!this.enemyCanAttackPlayer(enemy, player, framePositions)) continue;
                } else if (distance > enemy.attackRange ||
                    this.enemyAttackPathBlockedByEnemy(enemy, player, framePositions)) {
                    continue;
                }
                const invading = !!(enemy.isBoss && this.isPlayerInsideEnemyDeployment(player));
                const formationColumn = this.playerFormationColumnPriority(player);
                if (player === previousTarget) {
                    previousTargetDistance = distance;
                    previousTargetEligible = true;
                    previousTargetInvading = invading;
                    previousTargetFormationColumn = formationColumn;
                }

                // Boss invasion remains the strongest exception. Otherwise
                // front column (0) outranks middle (1) and rear (2).
                const outranksBest = !bestPlayer ||
                    (enemy.isBoss && invading !== bestInvading
                        ? invading
                        : (formationColumn !== bestFormationColumn
                            ? formationColumn < bestFormationColumn
                            : distance < bestDistance));
                if (outranksBest) {
                    bestPlayer = player;
                    bestDistance = distance;
                    bestInvading = invading;
                    bestFormationColumn = formationColumn;
                }
            }

            // Retain a previous target only while it remains attackable and
            // within the same priority tier. Never chase it after it leaves range.
            let targetPlayer = bestPlayer;
            let targetDistance = bestDistance;
            if (bestPlayer && previousTargetEligible &&
                previousTargetFormationColumn === bestFormationColumn &&
                (!enemy.isBoss || previousTargetInvading === bestInvading) &&
                previousTargetDistance <= bestDistance + this._layout.laneHeight * 0.35) {
                targetPlayer = previousTarget;
                targetDistance = previousTargetDistance;
            }
            return targetPlayer && Number.isFinite(targetDistance) ? targetPlayer : null;
        }

        updateEnemyAttacksAndMovement(dt) {
            // Every enemy must evaluate collisions against the same frame-start
            // positions. Reading live positions while this loop moves enemies
            // one by one makes later enemies react to already-moved neighbours,
            // creating order-dependent overcorrection and visible vibration.
            const enemyFramePositions = new Map(this._enemies.map(other => [
                other, { x: other.x, y: other.y }
            ]));
            const enemyGroundOffsets = new Map(this._enemies.map(other => [
                other, this.enemyGroundFootOffsetY(other)
            ]));
            const framePosition = other => enemyFramePositions.get(other) || other;
            const frameGroundPosition = other => {
                const root = framePosition(other);
                return { x: root.x, y: root.y + (Number(enemyGroundOffsets.get(other)) || 0) };
            };
            const enemyGroundOffset = enemy =>
                Number(enemyGroundOffsets.get(enemy)) || 0;
            // Resolve combat engagement once from the shared frame-start snapshot.
            // Engaged / telegraphing enemies are stationary crowd anchors. Followers
            // can route around them without assigning a bypass to the anchor itself.
            for (const candidate of this._enemies) {
                candidate._ccFrameAttackTarget = null;
                candidate._ccFrameCombatAnchor = false;
                if (!candidate.active || !candidate.alive || candidate.isEntering) continue;
                if (candidate.pendingAttack) {
                    candidate._ccFrameCombatAnchor = true;
                    continue;
                }
                const frameTarget = this.selectEnemyTargetPlayer(candidate, enemyFramePositions);
                candidate._ccFrameAttackTarget = frameTarget;
                candidate._ccFrameCombatAnchor = !!frameTarget;
            }
            const groundHalfWidth = other => this.enemyGroundFootRadiusX(other);
            const groundHalfHeight = other => this.enemyGroundFootRadiusY(other);
            // Exact segment-vs-ellipse contact in normalized footprint space.
            // Each collider is a flattened ground ellipse, not a body rectangle.
            const segmentFootContactTime = (fromX, fromY, toX, toY,
                obstacleX, obstacleY, radiusX, radiusY) => {
                const safeRadiusX = Math.max(0.001, radiusX);
                const safeRadiusY = Math.max(0.001, radiusY);
                const px = (fromX - obstacleX) / safeRadiusX;
                const py = (fromY - obstacleY) / safeRadiusY;
                const dx = (toX - fromX) / safeRadiusX;
                const dy = (toY - fromY) / safeRadiusY;
                const c = px * px + py * py - 1;
                if (c <= 0) return 0;
                const qa = dx * dx + dy * dy;
                if (qa < 0.0000001) return null;
                const qb = 2 * (px * dx + py * dy);
                const discriminant = qb * qb - 4 * qa * c;
                if (discriminant < 0) return null;
                const root = Math.sqrt(discriminant);
                const enter = (-qb - root) / (2 * qa);
                const exit = (-qb + root) / (2 * qa);
                return exit > 0 && enter < 1 ? Math.max(0, enter) : null;
            };
            // One enemy pass finds both immediate swept-footprint contacts
            // and nearby stationary combat anchors. This starts an anchor bypass
            // early without adding a second O(enemy-count) scan per mover.
            const frameBlockingAt = (enemy, candidateX, candidateY) => {
                if (!enemy) return null;
                const from = frameGroundPosition(enemy);
                const toY = candidateY + enemyGroundOffset(enemy);
                const movingRadiusX = this.enemyGroundFootRadiusX(enemy);
                const movingRadiusY = this.enemyGroundFootRadiusY(enemy);
                const lookAhead = Math.max(56, this._layout.cellWidth * 0.75);
                let nearestContact = null;
                let earliestContact = Infinity;
                let nearestAnchor = null;
                let nearestAnchorGap = Infinity;
                for (const other of this._enemies) {
                    if (!other || other === enemy || !other.active || !other.alive) continue;
                    const position = frameGroundPosition(other);
                    if (other._ccFrameCombatAnchor || other.pendingAttack) {
                        const dx = position.x - from.x;
                        const gapX = movingRadiusX + this.enemyGroundFootRadiusX(other) + lookAhead;
                        const gapY = movingRadiusY + this.enemyGroundFootRadiusY(other) +
                            Math.max(8, this._layout.laneHeight * 0.18);
                        if (dx >= -2 && dx <= gapX &&
                            Math.abs(position.y - from.y) <= gapY && dx < nearestAnchorGap) {
                            nearestAnchor = other;
                            nearestAnchorGap = dx;
                        }
                    }
                    const contactTime = segmentFootContactTime(
                        from.x, from.y, candidateX, toY,
                        position.x, position.y,
                        movingRadiusX + this.enemyGroundFootRadiusX(other) + 2,
                        movingRadiusY + this.enemyGroundFootRadiusY(other) + 2
                    );
                    if (contactTime !== null && contactTime < earliestContact) {
                        nearestContact = other;
                        earliestContact = contactTime;
                    }
                }
                // Resolve an actual swept blocker first. When no body currently
                // intersects the path, return the nearest anchor in the lookahead
                // corridor so the follower can begin its vertical clearance early.
                return nearestContact || nearestAnchor;
            };
            const clampY = (enemy, value) => {
                const halfHeight = this.enemyGroundFootRadiusY(enemy);
                const offsetY = enemyGroundOffset(enemy);
                const minimumRootY = this._layout.top + halfHeight + 2 - offsetY;
                const maximumRootY = this._layout.bottom - halfHeight - 2 - offsetY;
                return Math.max(minimumRootY, Math.min(maximumRootY, value));
            };

            for (const enemy of this._enemies) {
                if (!enemy.active || !enemy.alive) continue;

                if (enemy.isEntering) {
                    const calculatedEntryX = this.findEnemyEntryX(enemy);
                    // A newly overlapping earlier enemy can pull the recalculated
                    // queue point left. Entry motion is one-way, but do not force
                    // a queued enemy across the arena boundary: it must still wait
                    // behind the preceding same-lane enemy until the queue opens.
                    const desiredX = Math.max(enemy.x, calculatedEntryX);
                    enemy.entryTargetX = desiredX;
                    const entryStep = Math.max(1, enemy.entrySpeed || 180) * dt;
                    enemy.x = Math.min(desiredX, enemy.x + entryStep);
                    this.positionUnitSprite(enemy);
                    const fullyInside = this.enemyRearEdge(enemy) >= this._layout.left + 1;
                    const reachedQueuePosition = enemy.x >= desiredX - 0.01;
                    if (fullyInside && reachedQueuePosition) {
                        enemy.x = desiredX;
                        enemy.isEntering = false;
                        enemy.entryTargetX = null;
                        enemy.entrySpeed = 0;
                        enemy.attackTimer = Math.max(enemy.attackTimer || 0, 0.60);
                        this._autoPlanTimer = 0;
                        this._autoPlanForced = true;
                        this.showStatusMessage(`${enemy.name} HAS ENTERED THE BATTLE`);
                    }
                    continue;
                }

                if (enemy.pendingAttack) {
                    enemy.pendingAttack.remaining = Math.max(0, enemy.pendingAttack.remaining - dt);
                    if (enemy.pendingAttack.remaining <= 0) {
                        this.resolveEnemyTelegraph(enemy);
                        if (this._result) return;
                    }
                    continue;
                }

                if (this.isEnemyAtBase(enemy)) {
                    this.handleBaseBreach(enemy);
                    if (this._result) return;
                    continue;
                }

                // Use the frame-start attack decision. If an earlier enemy
                // defeated that Actor during this update, resolve a replacement
                // against live Actor state before deciding whether to hold.
                let targetPlayer = enemy._ccFrameAttackTarget || null;
                if (targetPlayer && !targetPlayer.alive) {
                    targetPlayer = this.selectEnemyTargetPlayer(enemy, enemyFramePositions);
                }
                enemy._ccFrameAttackTarget = targetPlayer;
                enemy._ccFrameCombatAnchor = !!targetPlayer;
                enemy.targetPlayer = targetPlayer;
                let holdingAttackPosition = false;

                if (targetPlayer) {
                    enemy.attackTimer -= dt;
                    if (enemy.attackTimer <= 0) {
                        const pattern = enemy.isBoss ? this.chooseEnemyAttackPattern(enemy) :
                            (enemy.attackPattern || "single");
                        if (pattern !== "single" || enemy.isBoss) {
                            const targetCell = this.playerGridCell(targetPlayer);
                            if (targetCell) {
                                const cells = this.getAoEAttackCells(pattern, targetCell.row, targetCell.col);
                                enemy.pendingAttack = {
                                    pattern, targetRow: targetCell.row, targetCol: targetCell.col, cells,
                                    remaining: enemy.attackWindup || (enemy.isBoss ? 0.95 : 0.72),
                                    duration: enemy.attackWindup || (enemy.isBoss ? 0.95 : 0.72),
                                    controlEffects: this.getEnemyAttackControlEffects(enemy, "telegraph"),
                                    actionId: "telegraph:" + pattern,
                                    sequence: ++this._telegraphSequence
                                };
                                this._telegraphSignature = "";
                                this.showStatusMessage(`${enemy.name} PREPARING ${this.enemyPatternLabel(enemy)}! MOVE OUT OF RED CELLS`);
                            }
                        } else {
                            this.damagePlayer(targetPlayer, enemy.damage, {
                                sourceEnemy: enemy,
                                sourceType: "attack",
                                damageType: String(enemy.damageType || "physical").toLowerCase(),
                                actionId: "basic",
                                controlEffects: this.getEnemyAttackControlEffects(enemy, "basic")
                            });
                            enemy.attackTimer = enemy.attackInterval;
                            if (!this._players.some(player => player.alive)) {
                                this.checkBattleResult();
                                return;
                            }
                        }
                    }
                    holdingAttackPosition = true;
                }
                if (holdingAttackPosition) {
                    // Keep this enemy's combat position stable. It remains in
                    // the shared enemy collision snapshot as an obstacle, but
                    // crowd routing must never move the active attacker.
                    enemy.avoidanceEnemy = null;
                    enemy.avoidanceDirection = 0;
                    enemy.avoidanceAnchorY = null;
                    enemy.avoidanceOffsetY = 0;
                    enemy.avoidanceTargetY = null;
                    enemy.avoidanceTargetX = null;
                    enemy.avoidanceAnchorWait = false;
                    enemy.avoidanceRetryTimer = 0;
                    this.positionUnitSprite(enemy);
                    continue;
                }

                // Forward travel continues through crowd steering. Only a valid
                // attack engagement with the selected target holds the enemy.
                // Being near an arbitrary body is not itself a stop condition.
                const moveX = !holdingAttackPosition
                    ? Math.max(0, Number(enemy.speed) || 0) * dt : 0;
                const verticalStep = Math.max(42, enemy.verticalSpeed || enemy.laneMoveSpeed || 100) * dt;
                const moveTowardY = (fromY, toY) => {
                    const delta = Math.max(-verticalStep, Math.min(verticalStep, toY - fromY));
                    return clampY(enemy, fromY + delta);
                };
                const normalTargetY = Number.isFinite(Number(enemy.marchLaneY))
                    ? Number(enemy.marchLaneY) : enemy.y;
                let nextY = moveTowardY(enemy.y, normalTargetY);
                let nextX = enemy.x + moveX;

                // Keep a selected bypass lane until the blocker is genuinely
                // behind the enemy's full horizontal body footprint. A swept-path
                // check catches blockers that an endpoint-only test misses.
                let avoidanceEnemy = enemy.avoidanceEnemy;
                const hasPassedEnemyBlocker = avoidanceEnemy &&
                    nextX > framePosition(avoidanceEnemy).x +
                        this.enemyGroundFootRadiusX(enemy) +
                        this.enemyGroundFootRadiusX(avoidanceEnemy) + 6;
                if (avoidanceEnemy &&
                    (!avoidanceEnemy.active || !avoidanceEnemy.alive || hasPassedEnemyBlocker)) {
                    enemy.avoidanceEnemy = null;
                    avoidanceEnemy = null;
                    enemy.avoidanceDirection = 0;
                    enemy.avoidanceAnchorY = null;
                    enemy.avoidanceOffsetY = 0;
                    enemy.avoidanceTargetY = null;
                    enemy.avoidanceTargetX = null;
                    enemy.avoidanceAnchorWait = false;
                    enemy.avoidanceRetryTimer = 0;
                }

                // A follower with no safe slot on its current side waits behind
                // the anchor and retries periodically. Avoid rebuilding the
                // cluster route every frame while the same side remains full.
                if (enemy.avoidanceAnchorWait) {
                    enemy.avoidanceRetryTimer = Math.max(0,
                        (Number(enemy.avoidanceRetryTimer) || 0) - dt);
                }
                const shouldRetryAnchorWait = !!enemy.avoidanceAnchorWait &&
                    (Number(enemy.avoidanceRetryTimer) || 0) <= 0;

                // Prefer a nearby stationary combat anchor even when the
                // existing route is assigned to a different moving enemy.
                // The route must be reconsidered before the new anchor blocks it.
                let blocker = frameBlockingAt(enemy, nextX, nextY);
                const isNewCombatAnchorBlocker = !!(blocker &&
                    (blocker._ccFrameCombatAnchor || blocker.pendingAttack) &&
                    blocker !== avoidanceEnemy);
                if (blocker && (!avoidanceEnemy || isNewCombatAnchorBlocker || shouldRetryAnchorWait)) {
                    // Form a compact spread for a crowded wave group. Use stable
                    // spawn order rather than live Y order: tiny positional changes
                    // must not swap which enemy owns the upper / lower lane.
                    const cluster = [enemy, blocker];
                    let expanded = true;
                    while (expanded) {
                        expanded = false;
                        for (const candidate of this._enemies) {
                            if (!candidate || candidate === enemy ||
                                !candidate.active || !candidate.alive || cluster.includes(candidate)) continue;
                            const touchesCluster = cluster.some(member => {
                                const gapX = this.enemyGroundFootRadiusX(candidate) +
                                    this.enemyGroundFootRadiusX(member) + 2;
                                const gapY = this.enemyGroundFootRadiusY(candidate) +
                                    this.enemyGroundFootRadiusY(member) + 2;
                                const candidatePosition = frameGroundPosition(candidate);
                                const memberPosition = frameGroundPosition(member);
                                const dx = (candidatePosition.x - memberPosition.x) / gapX;
                                const dy = (candidatePosition.y - memberPosition.y) / gapY;
                                return dx * dx + dy * dy < 1;
                            });
                            if (touchesCluster) {
                                cluster.push(candidate);
                                expanded = true;
                            }
                        }
                    }
                    cluster.sort((a, b) =>
                        this._enemies.indexOf(a) - this._enemies.indexOf(b));

                    const anchorY = cluster.reduce((sum, member) =>
                        sum + frameGroundPosition(member).y, 0) / cluster.length;
                    const maxGroundHalfHeight = Math.max(
                        ...cluster.map(member => this.enemyGroundFootRadiusY(member))
                    );
                    const minY = this._layout.top + maxGroundHalfHeight + 2;
                    const maxY = this._layout.bottom - maxGroundHalfHeight - 2;
                    const nominalGapY = maxGroundHalfHeight * 2 + 6;
                    const gapY = cluster.length > 1
                        ? Math.min(nominalGapY, (maxY - minY) / (cluster.length - 1))
                        : nominalGapY;
                    const totalHeight = (cluster.length - 1) * gapY;
                    const minimumStartY = minY;
                    const maximumStartY = maxY - totalHeight;
                    const centeredStartY = Math.max(minimumStartY,
                        Math.min(maximumStartY, anchorY - totalHeight * 0.5));
                    let startY = centeredStartY;
                    // An odd-sized group otherwise leaves its middle member on
                    // the exact lane occupied by every member at contact. Shift
                    // the whole stack slightly, using available boundary space,
                    // so the middle enemy also gets a clear, persistent route.
                    if (cluster.length > 1 && cluster.length % 2 === 1) {
                        const middleIndex = Math.floor(cluster.length / 2);
                        const middleTargetY = centeredStartY + middleIndex * gapY;
                        if (Math.abs(middleTargetY - anchorY) < 0.5) {
                            const preferredDirection =
                                this._enemies.indexOf(cluster[0]) % 2 === 0 ? 1 : -1;
                            const preferredSpace = preferredDirection > 0
                                ? maximumStartY - centeredStartY
                                : centeredStartY - minimumStartY;
                            const alternateSpace = preferredDirection > 0
                                ? centeredStartY - minimumStartY
                                : maximumStartY - centeredStartY;
                            const direction = preferredSpace >= alternateSpace
                                ? preferredDirection
                                : -preferredDirection;
                            const availableSpace = Math.max(preferredSpace, alternateSpace);
                            const shift = Math.min(gapY * 0.22, availableSpace);
                            if (shift > 0.5) startY = centeredStartY + direction * shift;
                        }
                    }

                    let hasCombatAnchor = false;
                    for (const member of cluster) {
                        if (member._ccFrameCombatAnchor || member.pendingAttack) {
                            hasCombatAnchor = true;
                            break;
                        }
                    }
                    if (hasCombatAnchor) {
                        // Treat each engaged enemy as fixed geometry. Assign each
                        // follower a full clear-body offset above / below its
                        // nearest anchor instead of centering a stack that would
                        // incorrectly assume the anchor can move out of the way.
                        const sideUsage = new Map();
                        for (const member of cluster) {
                            if (member._ccFrameCombatAnchor || member.pendingAttack) continue;
                            const memberPosition = frameGroundPosition(member);
                            let nearestAnchor = null;
                            let nearestScore = Infinity;
                            for (const candidate of cluster) {
                                if (!(candidate._ccFrameCombatAnchor || candidate.pendingAttack)) continue;
                                const anchorPosition = frameGroundPosition(candidate);
                                const gapX = this.enemyGroundFootRadiusX(member) +
                                    this.enemyGroundFootRadiusX(candidate) + 2;
                                const gapYLocal = this.enemyGroundFootRadiusY(member) +
                                    this.enemyGroundFootRadiusY(candidate) + 2;
                                const dx = (memberPosition.x - anchorPosition.x) / gapX;
                                const dy = (memberPosition.y - anchorPosition.y) / gapYLocal;
                                const score = dx * dx + dy * dy;
                                if (score < nearestScore) {
                                    nearestScore = score;
                                    nearestAnchor = candidate;
                                }
                            }
                            if (!nearestAnchor) continue;
                            let usage = sideUsage.get(nearestAnchor);
                            if (!usage) {
                                usage = { upper: 0, lower: 0 };
                                sideUsage.set(nearestAnchor, usage);
                            }
                            const anchorGroundY = frameGroundPosition(nearestAnchor).y;
                            const upperCapacity = Math.max(0, Math.floor((anchorGroundY - minY) / gapY));
                            const lowerCapacity = Math.max(0, Math.floor((maxY - anchorGroundY) / gapY));
                            const signedOffset = memberPosition.y - anchorGroundY;
                            const neutralOffset = Math.abs(signedOffset) <= 0.000001;
                            // A follower already on one side must never be sent
                            // across the anchor to use capacity on the other side.
                            // That path crosses the anchor's ground footprint and
                            // the collision solver correctly rejects it.
                            let preferredDirection = signedOffset < -0.000001 ? -1 :
                                (signedOffset > 0.000001 ? 1 :
                                    (this._enemies.indexOf(member) % 2 === 0 ? -1 : 1));
                            let direction = 0;
                            if (preferredDirection < 0 && usage.upper < upperCapacity) {
                                direction = -1;
                            } else if (preferredDirection > 0 && usage.lower < lowerCapacity) {
                                direction = 1;
                            } else if (neutralOffset) {
                                if (usage.upper < upperCapacity) direction = -1;
                                else if (usage.lower < lowerCapacity) direction = 1;
                            }
                            if (direction === 0) {
                                // No safe slot remains on this follower's side.
                                // Hold behind the anchor and retry after another
                                // follower clears, rather than crossing its body.
                                member.avoidanceEnemy = nearestAnchor;
                                member.avoidanceAnchorY = anchorGroundY;
                                member.avoidanceTargetY = member.y;
                                member.avoidanceTargetX = null;
                                member.avoidanceOffsetY = 0;
                                member.avoidanceDirection = 0;
                                member.avoidanceAnchorWait = true;
                                member.avoidanceRetryTimer = 0.28;
                                continue;
                            }
                            if (direction < 0) usage.upper++;
                            else usage.lower++;
                            const slot = direction < 0 ? usage.upper : usage.lower;
                            const targetGroundY = anchorGroundY + direction * gapY * slot;
                            member.avoidanceEnemy = nearestAnchor;
                            member.avoidanceAnchorY = anchorGroundY;
                            member.avoidanceTargetX = null;
                            member.avoidanceTargetY = targetGroundY - enemyGroundOffset(member);
                            member.avoidanceOffsetY = Math.abs(targetGroundY - anchorGroundY);
                            member.avoidanceDirection = Math.sign(targetGroundY - memberPosition.y);
                            member.avoidanceAnchorWait = false;
                            member.avoidanceRetryTimer = 0;
                        }
                    } else {
                        cluster.forEach((member, index) => {
                            const neighbour = cluster[index === cluster.length - 1 ? index - 1 : index + 1];
                            member.avoidanceEnemy = neighbour;
                            member.avoidanceAnchorY = anchorY;
                            member.avoidanceTargetX = null;
                            const targetGroundY = startY + index * gapY;
                            member.avoidanceTargetY = targetGroundY - enemyGroundOffset(member);
                            member.avoidanceOffsetY = Math.abs(targetGroundY - anchorY);
                            member.avoidanceDirection = Math.sign(
                                targetGroundY - frameGroundPosition(member).y
                            );
                            member.avoidanceAnchorWait = false;
                            member.avoidanceRetryTimer = 0;
                        });
                    }
                    avoidanceEnemy = enemy.avoidanceEnemy;
                }

                if (avoidanceEnemy) {
                    const avoidanceY = Number.isFinite(enemy.avoidanceTargetY)
                        ? enemy.avoidanceTargetY : enemy.y;
                    if (Number.isFinite(enemy.avoidanceTargetX)) {
                        const horizontalStep = Math.max(80, enemy.speed || 100) * dt;
                        const dx = enemy.avoidanceTargetX - enemy.x;
                        if (Math.abs(dx) > 2) {
                            nextX = enemy.x + Math.max(-horizontalStep,
                                Math.min(horizontalStep, dx));
                        } else {
                            enemy.avoidanceTargetX = null;
                        }
                    }
                    nextY = moveTowardY(enemy.y, avoidanceY);
                }
                // If the assigned blocker is a stationary combat anchor, move
                // vertically first while the two ground footprints overlap in X.
                // This makes a clear passage instead of asking the collision
                // scorer to trade tiny forward steps against an immovable body.
                let anchorEscapeActive = false;
                if (avoidanceEnemy &&
                    (avoidanceEnemy._ccFrameCombatAnchor || avoidanceEnemy.pendingAttack)) {
                    const anchorPosition = frameGroundPosition(avoidanceEnemy);
                    const horizontalClearance = this.enemyGroundFootRadiusX(enemy) +
                        this.enemyGroundFootRadiusX(avoidanceEnemy) + 2;
                    const verticalClearance = this.enemyGroundFootRadiusY(enemy) +
                        this.enemyGroundFootRadiusY(avoidanceEnemy) + 2;
                    const horizontalGap = Math.abs(enemy.x - anchorPosition.x);
                    const verticalGap = Math.abs(enemy.y + enemyGroundOffset(enemy) - anchorPosition.y);
                    anchorEscapeActive = horizontalGap < horizontalClearance &&
                        verticalGap < verticalClearance;
                    if (anchorEscapeActive) nextX = enemy.x;
                }

                // Enemy movement collision is enemy-only. Actors are combat
                // targets, not physical blockers; their positions never steer
                // or divert an enemy's normal marching route.
                const otherBodies = this._enemies;
                const isOtherEnemyBody = other =>
                    !!(other && other !== enemy && other.active && other.alive);
                const bodyPosition = other => frameGroundPosition(other);
                const movingEnemyHalfWidth = this.enemyGroundFootRadiusX(enemy);
                const movingEnemyHalfHeight = this.enemyGroundFootRadiusY(enemy);
                const movingGroundOffsetY = enemyGroundOffset(enemy);
                const bodyHalfWidth = other => groundHalfWidth(other);
                const bodyHalfHeight = other => groundHalfHeight(other);
                const groundYAt = rootY => rootY + movingGroundOffsetY;
                const normalizedFootDistanceSq = (x, y, other) => {
                    const gapX = movingEnemyHalfWidth + bodyHalfWidth(other) + 2;
                    const gapY = movingEnemyHalfHeight + bodyHalfHeight(other) + 2;
                    const position = bodyPosition(other);
                    const dx = (x - position.x) / gapX;
                    const dy = (groundYAt(y) - position.y) / gapY;
                    return dx * dx + dy * dy;
                };
                const overlappingAt = (x, y) => {
                    const overlaps = [];
                    for (const other of otherBodies) {
                        if (isOtherEnemyBody(other) &&
                            normalizedFootDistanceSq(x, y, other) < 1) {
                            overlaps.push(other);
                        }
                    }
                    return overlaps;
                };
                const separationScore = (x, y, other) =>
                    normalizedFootDistanceSq(x, y, other);
                const pathCrossesBody = (toX, toY, other) => {
                    const position = bodyPosition(other);
                    const gapX = movingEnemyHalfWidth + bodyHalfWidth(other) + 2;
                    const gapY = movingEnemyHalfHeight + bodyHalfHeight(other) + 2;
                    const startDx = enemy.x - position.x;
                    const startDy = groundYAt(enemy.y) - position.y;
                    const endDx = toX - position.x;
                    const endDy = groundYAt(toY) - position.y;
                    const startNorm = (startDx / gapX) ** 2 + (startDy / gapY) ** 2;
                    if (startNorm < 1) {
                        // Existing slight footing overlap may be resolved by
                        // steering outward, but movement cannot cross the
                        // obstacle's ground-contact centerline.
                        const crossedX = startDx * endDx < -0.0001 &&
                            Math.abs(startDy) < gapY * 0.72 &&
                            Math.abs(endDy) < gapY * 0.72;
                        const crossedY = startDy * endDy < -0.0001 &&
                            Math.abs(startDx) < gapX * 0.72 &&
                            Math.abs(endDx) < gapX * 0.72;
                        return crossedX || crossedY;
                    }
                    const contactTime = segmentFootContactTime(
                        enemy.x, groundYAt(enemy.y), toX, groundYAt(toY),
                        position.x, position.y, gapX, gapY
                    );
                    if (contactTime === null) return false;
                    // Permit a shallow forward compression at the ground only
                    // when the enemy remains on the same side of the obstacle.
                    // This is a soft contact, not permission to walk through it.
                    const endNorm = ((endDx / gapX) ** 2) + ((endDy / gapY) ** 2);
                    const crossedX = startDx * endDx < -0.0001 &&
                        Math.abs(startDy) < gapY * 0.72 && Math.abs(endDy) < gapY * 0.72;
                    const crossedY = startDy * endDy < -0.0001 &&
                        Math.abs(startDx) < gapX * 0.72 && Math.abs(endDx) < gapX * 0.72;
                    const shallowForwardContact = toX > enemy.x + 0.001 &&
                        endNorm >= 0.84 && !crossedX && !crossedY;
                    return !shallowForwardContact;
                };

                // Try to keep moving forward while sliding toward the assigned
                // passing height. If that diagonal is still blocked, sidestep at
                // the current X for a few frames, then resume forward movement.
                // This avoids the old all-or-nothing destination check that could
                // leave two touching enemies frozen against each other.
                const currentOverlaps = overlappingAt(enemy.x, enemy.y);
                let currentScore = 0;
                for (const other of otherBodies) {
                    if (isOtherEnemyBody(other)) {
                        currentScore += separationScore(enemy.x, enemy.y, other);
                    }
                }
                const avoidanceRouteActive = !!avoidanceEnemy;
                const passingY = avoidanceRouteActive && Number.isFinite(enemy.avoidanceTargetY)
                    ? enemy.avoidanceTargetY : normalTargetY;
                // Once a passing lane is assigned, never consider a vertical
                // correction that moves away from that lane. Allow a half-step
                // toward it as a fallback when the full sidestep is obstructed.
                // This prevents the solver from alternating between opposite
                // vertical candidates as neighbouring sprites move.
                const avoidanceHalfStepY = clampY(enemy, enemy.y +
                    Math.max(-verticalStep * 0.5,
                        Math.min(verticalStep * 0.5, passingY - enemy.y)));
                const yCandidates = avoidanceRouteActive ? [
                    nextY,
                    avoidanceHalfStepY,
                    enemy.y
                ] : [
                    nextY,
                    moveTowardY(enemy.y, passingY),
                    clampY(enemy, enemy.y - verticalStep),
                    clampY(enemy, enemy.y + verticalStep),
                    enemy.y
                ];
                const uniqueY = [...new Set(yCandidates.map(value => Math.round(value * 100) / 100))];
                const xCandidates = anchorEscapeActive ? [enemy.x] : [
                    nextX,
                    enemy.x + moveX * 0.75,
                    enemy.x + moveX * 0.5,
                    enemy.x + moveX * 0.25,
                    enemy.x
                ];
                let destination = { x: enemy.x, y: enemy.y };
                let bestMoveScore = -Infinity;

                for (const candidateX of xCandidates) {
                    for (const candidateY of uniqueY) {
                        let crossesBody = false;
                        for (const other of otherBodies) {
                            if (isOtherEnemyBody(other) &&
                                pathCrossesBody(candidateX, candidateY, other)) {
                                crossesBody = true;
                                break;
                            }
                        }
                        if (crossesBody) continue;
                        const overlaps = overlappingAt(candidateX, candidateY);
                        if (overlaps.length > 0) {
                            const introducesOverlap = overlaps.some(other =>
                                !currentOverlaps.includes(other));
                            let candidateSeparation = 0;
                            for (const other of otherBodies) {
                                if (isOtherEnemyBody(other)) {
                                    candidateSeparation += separationScore(candidateX, candidateY, other);
                                }
                            }
                            const advancesToPassingLane = avoidanceRouteActive &&
                                Math.abs(candidateY - passingY) <
                                    Math.abs(enemy.y - passingY) - 0.000001;
                            const shallowForwardContact = moveX > 0 &&
                                candidateX > enemy.x + 0.001 &&
                                overlaps.every(other => {
                                    const candidateDistance = separationScore(candidateX, candidateY, other);
                                    const currentDistance = separationScore(enemy.x, enemy.y, other);
                                    return candidateDistance >= 0.84 &&
                                        (currentOverlaps.includes(other)
                                            ? candidateDistance >= currentDistance - 0.015
                                            : true);
                                });
                            const isSeparating = (currentOverlaps.length > 0 &&
                                !introducesOverlap &&
                                (candidateSeparation > currentScore + 0.00000001 ||
                                    advancesToPassingLane)) || shallowForwardContact;
                            if (!isSeparating) continue;
                        }

                        const forwardRatio = moveX > 0
                            ? Math.max(0, (candidateX - enemy.x) / moveX) : 0;
                        const verticalProgress = Math.abs(enemy.y - passingY) -
                            Math.abs(candidateY - passingY);
                        const laneAlignment = Math.abs(enemy.y - normalTargetY) -
                            Math.abs(candidateY - normalTargetY);
                        const moveScore = forwardRatio * 100 +
                            verticalProgress * 0.55 + laneAlignment * 0.05;
                        if (moveScore > bestMoveScore) {
                            bestMoveScore = moveScore;
                            destination = { x: candidateX, y: candidateY };
                        }
                    }
                }

                if (bestMoveScore === -Infinity && moveX > 0) {
                    // Soft contact is preferable to freezing a whole wave.
                    // When a unit is already lightly compressed against another
                    // ground footprint, permit a forward step if it does not
                    // deepen the compression or cross the other's footing
                    // centreline. The following frames continue steering out.
                    const softX = nextX;
                    const softY = avoidanceRouteActive ? nextY : enemy.y;
                    let softCanAdvance = true;
                    for (const other of otherBodies) {
                        if (!isOtherEnemyBody(other)) continue;
                        const otherPosition = bodyPosition(other);
                        const startDistance = separationScore(enemy.x, enemy.y, other);
                        const endDistance = separationScore(softX, softY, other);
                        const startDx = enemy.x - otherPosition.x;
                        const endDx = softX - otherPosition.x;
                        const startDy = groundYAt(enemy.y) - otherPosition.y;
                        const endDy = groundYAt(softY) - otherPosition.y;
                        const gapX = movingEnemyHalfWidth + bodyHalfWidth(other) + 2;
                        const gapY = movingEnemyHalfHeight + bodyHalfHeight(other) + 2;
                        const crossesFootCenter = startDx * endDx < -0.0001 &&
                            Math.abs(startDy) < gapY * 0.72 &&
                            Math.abs(endDy) < gapY * 0.72;
                        const remainsCompressible = endDistance >= 0.78;
                        const safeFromOverlap = !crossesFootCenter && remainsCompressible &&
                            (startDistance < 1
                                ? endDistance >= startDistance - 0.015
                                : endDistance >= 1);
                        if (!safeFromOverlap) {
                            softCanAdvance = false;
                            break;
                        }
                    }
                    if (softCanAdvance) {
                        destination = { x: softX, y: softY };
                        bestMoveScore = 0.001;
                    }
                }

                enemy.x = Math.max(enemy.x, destination.x);
                enemy.y = destination.y;
                enemy.lane = this.nearestPlayerLane(enemy.y);
                enemy.row = enemy.lane;
                this.positionUnitSprite(enemy);

                if (this.isEnemyAtBase(enemy)) {
                    this.handleBaseBreach(enemy);
                    if (this._result) return;
                }
            }
        }

        isEnemyAtBase(enemy) {
            // Keep normal 1x1 breach timing unchanged. A wide boss breaches
            // when its leading/right edge reaches the base.
            const leadingEdge = this.enemyHasLargeFootprint(enemy) ? this.enemyFrontEdge(enemy) : enemy.x;
            return leadingEdge >= this._layout.baseX - 12;
        }

        handleBaseBreach(enemy) {
            if (!enemy || !enemy.alive) return;
            enemy.alive = false;
            for (const player of this._players) {
                if (player.manualTargetEnemy === enemy) {
                    this.handleManualPursuitTargetLoss(player, enemy);
                }
            }
            // Keep active=true after a breach: active also records that this
            // queued enemy has already spawned. Setting it false would make
            // updateBattleLogic spawn the same enemy again on the next frame.
            this._baseBreaches++;
            this._baseHp = Math.max(0, this._baseHp - 20);
            if (enemy.sprite) {
                this.removeChild(enemy.sprite);
                enemy.sprite = null;
            }
            this.showStatusMessage(`BASE BREACHED -20 HP (${this._baseHp} REMAINING)`);

            // A zero-HP base is an immediate defeat, even if other enemies are
            // still being processed in this frame.
            if (this._baseHp <= 0) this.checkBattleResult();
        }

        enemyBlockingAt(enemy, candidateX = enemy && enemy.x, candidateY = enemy && enemy.y) {
            if (!enemy) return null;
            const halfWidth = this.enemyBodyHalfWidth(enemy);
            const halfHeight = this.enemyBodyHalfHeight(enemy);
            let nearest = null;
            let nearestScore = Infinity;
            for (const other of this._enemies) {
                if (!other || other === enemy || !other.active || !other.alive) continue;
                const otherHalfWidth = this.enemyBodyHalfWidth(other);
                const otherHalfHeight = this.enemyBodyHalfHeight(other);
                // A small two-pixel margin above the actual footprint keeps
                // sprites from touching without requiring excessive spacing.
                const gapX = halfWidth + otherHalfWidth + 2;
                const gapY = halfHeight + otherHalfHeight + 2;
                const dx = Math.abs(candidateX - other.x);
                const dy = Math.abs(candidateY - other.y);
                if (dx < gapX && dy < gapY) {
                    const score = (dx / gapX) ** 2 + (dy / gapY) ** 2;
                    if (score < nearestScore) {
                        nearest = other;
                        nearestScore = score;
                    }
                }
            }
            return nearest;
        }

        isEnemyBlocked(enemy, candidateX = enemy && enemy.x, candidateY = enemy && enemy.y) {
            return !!this.enemyBlockingAt(enemy, candidateX, candidateY);
        }
        updateSprites() {
            for (const player of this._players) {
                if (player.alive && player !== this._selectedPlayer) {
                    this.positionUnitSprite(player);
                }
            }
        }

        refreshHud() {
            const remaining = this._enemies.filter(enemy => enemy.alive).length;
            const waveCount = Math.max(1, ...this._enemies.filter(enemy => !enemy.isBoss)
                .map(enemy => (Number(enemy.waveIndex) || 0) + 1));
            const baseMax = Math.max(1, Number(this._settings.baseHp) || 100);
            const manaTotal = this.getManaTotal();
            const status = this._statusMessage ||
                (this._selectedEnemy && this._selectedEnemy.active && this._selectedEnemy.alive
                    ? "SELECTED: " + this._selectedEnemy.name + " · " + this.enemyPatternLabel(this._selectedEnemy)
                    : (this._selectedPlayer ? this._selectedPlayer.name + " SELECTED · TAP ENEMY TO FOCUS OR DRAG TO MOVE"
                        : "TAP ENEMY TO INSPECT · DRAG ALLIES TO REPOSITION"));
            const leaderSkill = this._ccLeaderSkillActive || null;
            let leaderEffectText = "";
            if (leaderSkill && leaderSkill.effectType === "partyAtkUp") {
                leaderEffectText = "PARTY ATK +" + (Math.round(Number(leaderSkill.percent) * 10) / 10) + "%";
            } else if (leaderSkill && leaderSkill.effectType === "partyDamageReduction") {
                leaderEffectText = "PARTY DAMAGE TAKEN -" + (Math.round(Number(leaderSkill.percent) * 10) / 10) + "%";
            }
            const leaderFaceKey = leaderSkill
                ? [leaderSkill.actorId, leaderSkill.faceName || "", leaderSkill.faceIndex || 0].join(":")
                : "";
            const leaderHudText = leaderSkill
                ? ["LEADER", leaderSkill.leaderName || "", leaderSkill.name || "", leaderEffectText].join(" · ")
                : "";
            const text = [
                this._baseHp, remaining, this._kills, manaTotal, this._currentWaveIndex,
                waveCount, status, leaderHudText, leaderFaceKey,
                this._autoBattle, this._autoSkill, this._autoStrategy
            ].join("|");
            if (text === this._lastHudText) return;
            this._lastHudText = text;
            const bitmap = this._hudBitmap;
            bitmap.clear();
            bitmap.fillRect(0, 0, Graphics.width, 54, "#101d2b");
            bitmap.fillRect(0, 52, Graphics.width, 2, "#415768");

            const drawMetric = (x, width, label, value, color) => {
                bitmap.fillRect(x, 6, width, 42, "#1c3040");
                bitmap.fillRect(x, 6, 2, 42, color);
                bitmap.fontSize = 9;
                bitmap.textColor = "#91aabd";
                bitmap.drawText(label, x + 8, 8, width - 14, 13, "left");
                bitmap.fontSize = 16;
                bitmap.textColor = "#f4f7fa";
                bitmap.drawText(value, x + 8, 23, width - 14, 20, "left");
            };
            drawMetric(10, 126, "BASE HP", String(Math.max(0, this._baseHp)) + "/" + baseMax, "#d7a56a");
            drawMetric(146, 126, "WAVE", String(this._currentWaveIndex + 1) + "/" + waveCount, "#8ac4df");
            drawMetric(282, 126, "ENEMIES LEFT", String(remaining), "#d58a82");
            drawMetric(418, 126, "MANA", String(manaTotal) + "/" + this._manaMax, "#6cb8de");

            const infoX = 554;
            const infoWidth = Math.max(180, this._autoModeRect.x - 566);
            bitmap.fontSize = 10;
            bitmap.textColor = this._statusMessage ? "#ffe5a8" : "#b9cbd8";
            bitmap.drawText(status, infoX, 5, infoWidth, 18, "left");

            if (leaderSkill && leaderHudText) {
                // Reserve the second row of the existing top HUD for a
                // persistent Leader Skill line. No extra battlefield sprite.
                bitmap.fillRect(infoX, 26, infoWidth, 1, "#344b5e");
                bitmap.fillRect(infoX, 30, 18, 18, "#40596b");
                bitmap.fontSize = 10;
                bitmap.textColor = "#f4d9a5";
                bitmap.drawText(String(leaderSkill.leaderName || "L").charAt(0).toUpperCase(),
                    infoX, 30, 18, 18, "center");

                const faceName = String(leaderSkill.faceName || "");
                const faceIndex = Math.max(0, Math.min(7, Math.floor(Number(leaderSkill.faceIndex) || 0)));
                if (faceName && typeof ImageManager !== "undefined" &&
                    typeof ImageManager.loadFace === "function") {
                    const faceKey = leaderFaceKey;
                    if (this._ccLeaderHudFaceKey !== faceKey) {
                        this._ccLeaderHudFaceKey = faceKey;
                        this._ccLeaderHudFaceBitmap = null;
                        try {
                            const faceBitmap = ImageManager.loadFace(faceName);
                            if (faceBitmap && typeof faceBitmap.isReady === "function" &&
                                faceBitmap.isReady()) {
                                this._ccLeaderHudFaceBitmap = faceBitmap;
                            } else if (faceBitmap && typeof faceBitmap.addLoadListener === "function") {
                                faceBitmap.addLoadListener(() => {
                                    if (this._ccLeaderHudFaceKey !== faceKey) return;
                                    this._ccLeaderHudFaceBitmap = faceBitmap;
                                    this._lastHudText = "";
                                    if (typeof this.refreshHud === "function") this.refreshHud();
                                });
                            }
                        } catch (error) {
                            console.warn("[CC_Prototype] Leader HUD portrait could not be loaded.", error);
                        }
                    }
                    const faceBitmap = this._ccLeaderHudFaceBitmap;
                    if (faceBitmap && faceBitmap.width > 0 && faceBitmap.height > 0) {
                        const sourceX = (faceIndex % 4) * 144;
                        const sourceY = Math.floor(faceIndex / 4) * 144;
                        bitmap.blt(faceBitmap, sourceX, sourceY, 144, 144, infoX, 30, 18, 18);
                    }
                } else {
                    this._ccLeaderHudFaceKey = leaderFaceKey;
                    this._ccLeaderHudFaceBitmap = null;
                }

                bitmap.fontSize = 9;
                bitmap.textColor = "#f0cc86";
                bitmap.drawText(leaderHudText, infoX + 24, 28,
                    Math.max(120, infoWidth - 24), 21, "left");
            } else {
                this._ccLeaderHudFaceKey = "";
                this._ccLeaderHudFaceBitmap = null;
            }
        }
        checkBattleResult() {
            if (this._result) return;
            const livingEnemies = this._enemies.some(enemy => enemy.active && enemy.alive);
            const allSpawned = this._spawnedCount >= this._settings.enemyCount;
            const livingPlayers = this._players.some(player => player.alive);

            // Defeat remains immediate and takes priority over any pending victory.
            if (this._baseHp <= 0) {
                this._pendingBattleResult = null;
                this.showResult("DEFEAT", "The base has been destroyed.");
            } else if (!livingPlayers) {
                this._pendingBattleResult = null;
                this.showResult("DEFEAT", "All allied units have fallen.");
            } else if (this._pendingBattleResult) {
                return;
            } else if (allSpawned && !livingEnemies) {
                if (VICTORY_RESULT_DELAY <= 0) {
                    this.showResult("VICTORY", "All enemies have been defeated!");
                } else {
                    this._pendingBattleResult = {
                        title: "VICTORY",
                        message: "All enemies have been defeated!",
                        remaining: VICTORY_RESULT_DELAY
                    };
                    // No queued skill should activate after the final hit.
                    this.clearSkillCommandQueue(false);
                }
            }
        }

        showResult(title, message) {
            if (this._result) return;
            this._pendingBattleResult = null;
            this._result = title;
            const width = Math.min(460, Graphics.width - 40);
            const height = 170;
            const bitmap = new Bitmap(width, height);
            bitmap.fillRect(0, 0, width, height, "#09121d");
            bitmap.fillRect(3, 3, width - 6, height - 6, "#263d50");
            bitmap.fontSize = 38;
            bitmap.textColor = title === "VICTORY" ? "#ffe28a" : "#ffaaa5";
            bitmap.drawText(title, 12, 22, width - 24, 52, "center");
            bitmap.fontSize = 19;
            bitmap.textColor = "#ffffff";
            bitmap.drawText(message, 12, 82, width - 24, 30, "center");
            bitmap.fontSize = 16;
            bitmap.textColor = "#c7d6e1";
            bitmap.drawText("Tap / click or press OK to return", 12, 119,
                width - 24, 28, "center");
            this._resultSprite = new Sprite(bitmap);
            this._resultSprite.x = (Graphics.width - width) / 2;
            this._resultSprite.y = (Graphics.height - height) / 2;
            this.addChild(this._resultSprite);
        }

        updateResultInput() {
            if (TouchInput.isTriggered() || Input.isTriggered("ok") ||
                Input.isTriggered("cancel")) {
                this.leaveBattle();
            }
        }

        leaveBattle() {
            this.cancelSkillTargeting("SKILL TARGETING CANCELLED");
            SceneManager.pop();
        }
    }

    window.Scene_CCPrototype = Scene_CCPrototype;

})();