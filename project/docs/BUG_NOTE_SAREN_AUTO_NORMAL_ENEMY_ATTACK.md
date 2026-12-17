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
