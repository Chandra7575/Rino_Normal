# Saren Auto Battle does not attack normal enemies — investigation note

**Branch:** `checkpoint/0.9.9.35`  
**Current source checkpoint:** `CC_Prototype.js v0.9.9.71`  
**Branch HEAD at note creation:** `5afa6fde6a21afeb2fdc43d05a7978c07739b5be`  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Status:** Investigation only. No gameplay source changes in this note.

## User-reported behavior

After installing / testing v0.9.9.71, the user reports:

- Saren / WARRIOR attacks correctly when the player manually targets an enemy.
- With Auto Battle enabled, Saren attacks the boss.
- With Auto Battle enabled, Saren does not attack normal enemies.

This is a remaining runtime bug reported by the user. The cause has not yet been confirmed in the actual MZ runtime.

## Source paths confirmed

### Manual and Auto pursuit order

`getWarriorPursuitOrder()` resolves one shared order:

- A valid manual target takes priority.
- Otherwise, a valid `autoPursuitEnemy` is used only while Auto Battle is enabled.
- The returned order records its source as `manual` or `auto`.

Both order sources use `warriorPursuitTargetPoint()` and `moveWarriorPursuitStep()` for WARRIOR movement.

### Normal-enemy target assignment

Normal-enemy WARRIOR pursuit is assigned inside `planAutoFormation()`:

- The general AI-player pass assigns a melee unit a target from living, active, non-entering enemies.
- For WARRIOR, candidates are additionally filtered by `isWarriorOnFrontSideOfEnemy(unit, enemy)`.
- The selected enemy is stored in `autoPursuitEnemy`, with its pursuit row, side, offset and X target.

### Boss target assignment

Boss melee pursuit uses the separate `assignBossMeleePursuit()` path, which selects a collision-safe boss approach position and assigns `autoPursuitEnemy` directly.

This means boss success does not by itself prove that the general normal-enemy assignment path is working.

### Basic attack resolution

`updatePlayerAttacks()` obtains the shared Warrior order and, when one exists, only attempts to attack that order's target. The attack still requires:

- A living, active, non-entering target.
- WARRIOR remaining on the enemy's base-facing/front side.
- The 2D enemy-to-ally body gap to be within the configured strike range (42px by default).
- No blocking action state, hit-stun, damage animation, or overlapping ally body.

Manual and Auto orders converge on this same attack check. No separate boss-only basic-attack resolver was found.

## Important correction to the initial hypothesis

Boss entry forces a planner refresh when its spawn is scheduled and when it enters the field. However, normal enemies also set `_autoPlanTimer = 0` and `_autoPlanForced = true` when they finish entering (`updateEnemyAttacksAndMovement()`, entry-completion branch).

Therefore, missing normal-enemy spawn replanning is **not confirmed** as the cause and should not be treated as the fix.

## Current investigation status

No source-level root cause has been confirmed yet. Areas to inspect after obtaining a runtime snapshot:

1. Whether Saren receives a valid `autoPursuitEnemy` for a normal enemy.
2. Whether candidate normal enemies are rejected by the WARRIOR front-side filter at the moment of planning.
3. Whether a valid order exists but the actual position remains outside the 2D 42px strike range.
4. Whether movement, action-lock, hit-stun, damage animation, or ally-overlap checks are holding the attack.
5. Whether target commitment / planner fixed-player handling prevents the expected normal-enemy assignment or refresh.

Do not change the shared attack resolver or boss-specific planner without evidence from the runtime snapshot.

## Runtime diagnostic requested

When Auto Battle is on and Saren is failing to attack a normal enemy, run this in the RPG Maker MZ F8 console and provide the returned object:

```js
(() => {
  const s = SceneManager._scene;
  const p = s?._players?.find(u => u?.className === "WARRIOR");
  if (!s || !p) return "WARRIOR not found";
  const order = s.getWarriorPursuitOrder(p);
  const e = p.autoPursuitEnemy || p.manualTargetEnemy || null;
  const normalEnemies = (s._enemies || [])
    .filter(x => x?.active && x?.alive && !x?.isBoss)
    .map(x => ({
      name: x.name,
      x: x.x,
      y: x.y,
      entering: !!x.isEntering,
      frontSide: s.isWarriorOnFrontSideOfEnemy(p, x),
      attackDistance: s.playerAttackDistanceToEnemy(x, p)
    }));
  return {
    autoBattle: s._autoBattle,
    player: { x: p.x, y: p.y, lane: p.lane },
    order: order && {
      source: order.source,
      enemy: order.enemy?.name,
      side: order.side
    },
    autoTarget: p.autoPursuitEnemy?.name || null,
    manualTarget: p.manualTargetEnemy?.name || null,
    pursuit: {
      x: p.autoPursuitX,
      row: p.autoPursuitRow,
      offset: p.autoPursuitOffset
    },
    enemy: e && {
      name: e.name, x: e.x, y: e.y,
      active: e.active, alive: e.alive, entering: e.isEntering
    },
    attackDistance: e ? s.playerAttackDistanceToEnemy(e, p) : null,
    strikeRange: s.playerStrikeRangePx(p),
    frontSide: e ? s.isWarriorOnFrontSideOfEnemy(p, e) : null,
    moving: s.isPlayerMoving(p),
    actionLocked: s.isPlayerActionLocked(p),
    hitStunned: s.isPlayerHitStunned(p),
    damageAnimation: s.isPlayerDamageAnimationPlaying(p),
    overlappingAlly: s.hasOverlappingAllyBody(p),
    attackTimer: p.attackTimer,
    animation: p._ccActorAnimation?.state,
    autoPlanTimer: s._autoPlanTimer,
    autoPlanForced: s._autoPlanForced,
    normalEnemies
  };
})()
```

## Baseline to preserve

- Keep v0.9.9.71's improved WARRIOR manual-target behavior and 2D strike-range clamp.
- Keep the dedicated boss pursuit behavior working.
- Keep the single-enemy-per-cell rule.
- Do not change Rino / ARCHER, Rook / KNIGHT, or Mage behavior without a demonstrated regression.

## Validation

- Current branch source and relevant call paths were inspected.
- This note records source-level findings only.
- No code was changed and no runtime fix is claimed.
- Actual RPG Maker MZ 1.8.0 runtime diagnostic is pending.


## Runtime diagnostic — first normal-enemy failure sample

The user supplied an F8 snapshot during Auto Battle against a Goblin:

| Field | Runtime value |
|---|---:|
| Auto Battle | true |
| Auto target | Goblin |
| Manual target | none |
| Goblin active / alive / entering | true / true / false |
| Saren X / Y | 434.2367 / 279.1933 |
| Goblin X / Y | 203.9167 / 241.86 |
| Front-side check | true |
| Attack distance | 37.4933px |
| Basic strike range | 42px |
| Moving | false |
| Action locked | false |
| Animation | idle |
| Attack timer | 0 |
| Overlapping ally body | **true** |

### Confirmed immediate blocker

The sample satisfies the target validity, front-side and strike-range checks. Saren is stationary, idle, and not action-locked. The basic-attack loop then reaches the explicit `hasOverlappingAllyBody(player)` guard and queues the attack at timer 0 rather than resolving it.

This confirms the immediate reason this sample does not attack: **another living ally's collision rectangle overlaps Saren's collision rectangle**. It is not a missing Auto target or an out-of-range Goblin.

### Collision-solver interaction to investigate

The same core uses `isWarriorPursuitAnchor()` to treat a melee unit with a valid manual / Auto pursuit target as a collision anchor. If both participants in an overlap are considered action-locked / pursuit anchors, `resolveAllyCollisions()` skips separation for that pair. This may leave a persistent overlap that continually trips the basic-attack guard.

The source path is therefore:

1. Auto Battle assigns Saren a valid normal-enemy target.
2. Saren reaches a valid attack distance and stops.
3. A living ally still overlaps her expanded collision footprint.
4. The attack loop refuses the basic attack while that overlap remains.
5. If the collision solver classifies both participants as anchors, it may not clear the overlap.

The identity and state of the overlapping ally are not present in the first snapshot, so the exact collision pair and why separation was skipped remain unconfirmed.

### Next runtime sample

Run the expanded overlap diagnostic while the issue is occurring. It reports every living ally whose collision rectangle overlaps Saren, the horizontal / vertical separation, required clearances, and each participant's action-lock / pursuit-anchor status. Do not patch the overlap gate until this pair is identified; simply removing the guard could allow stacked animated actors to attack through each other.

### Validation status

- User-provided RPG Maker MZ runtime data confirms the immediate attack-blocking condition for this sample.
- Root cause of the persistent ally overlap remains under investigation.
- No gameplay code change or runtime fix is claimed.


## Runtime diagnostic — overlapping ally identified

The user ran the expanded collision diagnostic during the same normal-enemy Auto Battle failure. It returned exactly one overlapping ally: **ROOK / KNIGHT**.

Reported positions:

| Field | Saren / WARRIOR | Rook / KNIGHT |
|---|---:|---:|
| X | 402.1200 | 314.1143 |
| Y | 376.8333 | 339.4956 |

- Horizontal center separation: approximately 88.006px.
- Vertical center separation: approximately 37.338px.
- Saren is not action-locked.
- Saren is a pursuit anchor.
- The expanded console output collapsed Rook's remaining properties, so Rook's `actionLocked` and `pursuitAnchor` booleans are not visible yet.

### Source-level collision finding

In `resolveAllyCollisions()`, `isWarriorPursuitAnchor` currently calls `usesObstacleAwareMeleePursuit()`. That predicate returns true for both WARRIOR and KNIGHT. If both overlapping units are either action-locked or pursuit anchors, the solver reaches:

`if (aActionLocked && bActionLocked) continue;`

and skips collision separation for that pair.

The basic attack loop separately refuses to attack while `hasOverlappingAllyBody()` returns true. This creates a potential deadlock: two active melee pursuits can remain overlapped, while Saren's attack stays queued at zero.

This is a strong source-level explanation for the observed behavior, but it is not yet confirmed that Rook is the second anchor in this runtime sample because the user's console collapsed that field.

### Exact follow-up needed

Request only Rook's two booleans (and target identity if available), using the JSON-stringified console snippet. If Rook is a pursuit anchor and is not actually action-locked, a focused source change can preserve Saren / WARRIOR as the higher-priority anchor while allowing the KNIGHT to be collision-separated. Do not remove the general attack-overlap safety gate.


## Runtime diagnostic — collision-anchor deadlock confirmed

The user supplied the expanded F8 output for Saren and the overlapping melee ally:

**Saren / WARRIOR**
- Position: X = 434.2367, Y = 326.9833
- `actionLocked = false`
- `pursuitAnchor = true`

**Gale / KNIGHT**
- Position: X = (relative to Saren) 88.3315px left; Y = 28.3835px lower
- `className = "KNIGHT"`
- `actionLocked = false`
- `pursuitAnchor = true`
- `autoTarget = "Goblin"`
- `manualTarget = null`
- No actor animation add-on state

Their collision clearances are:
- Required horizontal center separation: 150.56px; actual: 88.3315px.
- Required vertical center separation: 82.64px; actual: 28.3835px.
- The collision rectangles overlap on both axes.

### Confirmed source-level root cause

Both units have active Auto pursuit orders for the same Goblin. The collision solver's local `isWarriorPursuitAnchor` predicate currently treats every `usesObstacleAwareMeleePursuit()` unit as an anchor. That predicate includes both WARRIOR and KNIGHT.

Consequently:
- Saren is classified as an anchor.
- Gale is also classified as an anchor.
- Neither is actually action-locked.
- The solver combines those two states into `aActionLocked` / `bActionLocked` and skips the overlapping pair via `if (aActionLocked && bActionLocked) continue;`.
- Saren's basic-attack loop separately blocks attacks while `hasOverlappingAllyBody()` is true.

This confirms the persistent overlap deadlock for the supplied runtime sample. The missing attack is a consequence of collision separation being skipped, not a target-assignment or strike-range failure.

### Narrow correction planned

- Keep a valid WARRIOR / Saren pursuit as the higher-priority collision anchor.
- Do not treat a KNIGHT / Gale pursuit as an immovable collision anchor merely because it has a pursuit target.
- Let the existing solver displace the non-action-locked KNIGHT when it overlaps the WARRIOR pursuit anchor.
- Retain the existing persistent regular-pursuit correction so Gale's displacement becomes a pursuit offset rather than being immediately cancelled by the next movement step.
- Keep genuinely action-locked units protected.
- Keep the general attack-overlap guard. Do not allow an animated actor to attack while its body is stacked with another ally.

This change should affect only collision priority; it must not change target selection, front-side rules, attack range, or boss target assignment.

### Validation status

- Actual RPG Maker MZ 1.8.0 F8 output confirms Saren and Gale are both pursuing the Goblin and both were marked as pursuit anchors while neither was action-locked.
- The source path explains exactly why their overlapping collision bodies were not separated.
- The planned code change and subsequent in-editor retest remain pending at the time of this note.


## Fix implemented — v0.9.9.72 source candidate

- Restricted the pursuit collision-anchor role to WARRIOR / Saren. KNIGHT / Gale remains a valid obstacle-aware melee pursuer, but it is no longer treated as an immovable Warrior anchor.
- When only one member of an overlapping pair is a collision anchor, the collision solver now adds a 0.5px clearance margin. This avoids floating-point rounding leaving the pair microscopically inside the strict overlap threshold.
- The existing collision solver displaces the KNIGHT and persists the resulting regular / boss pursuit correction, so the KNIGHT can continue following its target.
- Actual action locks still take priority over movement; the basic-attack overlap guard is unchanged.

### Source-level verification

- JavaScript syntax parse passed.
- The actual extracted `resolveAllyCollisions()` method was executed using the user's Saren / Gale overlap geometry.
- With both units not action-locked, the pair separated successfully in both player-array iteration orders.
- Gale's vertical correction was retained in her regular pursuit offset.
- With Gale artificially marked action-locked, the solver left her position and offset unchanged, confirming that genuine action-lock protection remains.
- These tests are isolated source-level checks; the candidate still requires the user's RPG Maker MZ 1.8.0 Playtest.

**Candidate commit:** pending at the time this note is authored.


## Final runtime confirmation — v0.9.9.72 (2026-12-18)

The user installed `CC_Prototype.js` v0.9.9.72 and confirmed: **“hey that fixed it!”**

This confirms the reported issue is fixed in the user's actual RPG Maker MZ 1.8.0 playtest:

- Saren / WARRIOR now attacks normal enemies under Auto Battle.
- The confirmed cause was the Saren / Gale pursuit-anchor overlap deadlock.
- The fix lets non-action-locked KNIGHT / Gale be displaced by the collision solver while preserving her pursuit offset.
- The attack-overlap safety guard remains enabled; it was not bypassed.

**Investigation status:** Resolved for the user's reported case. v0.9.9.72 is the latest user-confirmed core checkpoint. This confirmation does not claim a complete regression pass for every class / encounter / edge case.
