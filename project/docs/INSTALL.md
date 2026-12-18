# Installation — Chain Chronicle MZ Prototype integration branch

**Source branch:** [`feature/rpgmaker-class-role-integration`](https://github.com/Chandra7575/Rino_Normal/tree/feature/rpgmaker-class-role-integration)  
**Target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720 (16:9)  
**Platforms in scope:** Windows / Android

This branch's latest user-confirmed core is **CC_Prototype.js v0.9.9.72**, and the Class-role / Character Info integration is user-confirmed. The v0.2.0 progression allocation stage is a separate candidate and needs its own MZ Playtest. Use [VERSION.txt](VERSION.txt) as the authoritative source for the current plugin versions, plugin order and validation status.

The versioned pursuit / collision sections that follow preserve historical candidate notes. Do not copy an older core version from a historical section as the current install target. The optional progression installation instructions are near the end of this guide.

> **Current animation add-on validation (2026-12-14):** On `checkpoint/0.9.9.35`, the user confirmed that `CC_ActorAnimation.js` v0.9.0 and `CC_AnimationProfiles.json` schema v2 work together in an actual RPG Maker MZ 1.8.0 Playtest, including Ground Pivot Guides. The v0.9.1.1 plugin keeps schema v2 and the same profile values; it adds idle-first loading, batched alpha bounds and stricter profile validation. The 48 MiB LRU eviction was removed after it was associated with repeated atlas reload stutter. The user has now tested v0.9.1.1 in MZ 1.8.0 and reports that the lag is gone. This confirms the reported fix in the current setup; broader quality-preset / device stress testing and the generic enemy adapter remain future work.

## Shared Auto / manual WARRIOR pursuit and enemy collision stability (v0.9.9.59)

Replace only `CC_Prototype.js` with v0.9.9.59. Keep the existing plugin order, `CC_ActorAnimation.js` v0.9.1.2, `CC_AnimationProfiles.json` schema v2, and all animation assets unchanged.

For WARRIOR / Saren, manual focus and Auto Battle now call one shared movement helper. Auto Battle preserves the target selected by its planner; it no longer changes Saren's target to an incidental enemy that blocks the straight-line route. The shared helper keeps the front-side approach, animation-ground target Y, obstacle bypass waypoint, swept collision guard and movement-step calculation consistent between both command modes. The two modes still use their own configured movement speeds.

When a normal enemy is already in attack range, it now holds its forward movement but continues through the existing body-collision solver. This allows two enemies that have crowded together to separate instead of having both bypass collision resolution and remain overlapped. The one-enemy-per-cell rule is unchanged.

The source passed JavaScript syntax compilation. Focused simulations confirmed identical manual / Auto Warrior movement with the same target and speed and stable vertical separation for two overlapping enemies already in attack range. These are source-level tests only; the RPG Maker MZ 1.8.0 Playtest is still required.

The exact previous core is preserved as `project/backups/CC_Prototype_v0.9.9.58.js`. See [the v0.9.9.59 changelog](CHANGELOG_0.9.9.59.md) and [the backup manifest](../backups/README.md).

Playtest Auto Battle and manual focus against the same normal-enemy formation, particularly when another enemy stands between Saren and her selected target. Confirm she continues toward the assigned target rather than retargeting the blocker. Also test two enemies that meet while attacking the same ally, including one case with both enemies in normal attack range. Check regular waves, a base-boundary encounter and a boss so the existing boss pursuit staging remains intact.

## Saren step-level collision and runtime ground-pivot alignment (v0.9.9.58)

Replace only `CC_Prototype.js` with v0.9.9.58; keep the existing plugin order and `CC_ActorAnimation.js` v0.9.1.2 unchanged. The ground-alignment fix now uses the animation plugin's normalized runtime fields (`profile.pivot.type`, `profile.artBottomOffset`, current-frame crop anchor and frame Y offset). The earlier v0.9.9.57 code checked manifest-style property names that do not exist on the normalized runtime profile, so that ground-pivot branch did not activate.

Both manual-focus and Auto Battle movement now run a final swept enemy-body check on the actual next movement step, after calculating the detour waypoint. A step that crosses an active enemy footprint is rejected. If Saren begins already overlapping, she may move only to increase separation and may not cross the enemy's horizontal centerline. The detour now reaches the full vertical clearance before beginning its horizontal crossing. Her basic attacks still wait for movement to stop.

Before installing, v0.9.9.57 is preserved exactly in `project/backups/CC_Prototype_v0.9.9.57.js`. This is the recommended fallback source if the new candidate causes a regression; the older v0.9.9.55 fallback also remains available. See [the backup manifest](../backups/README.md) and [the v0.9.9.58 changelog](CHANGELOG_SAREN_RUNTIME_PIVOT_AND_STEP_COLLISION.md).

Playtest Auto Battle and manual focus against ordinary enemies in all three lanes. Check that Saren cannot cross an enemy even if a detour point is stale, that she escapes an existing overlap without crossing to the opposite side, and that her feet line up with the enemy's visible ground level in idle / run / attack states. Also check a base-boundary case, one SCOUT and one boss. Source-level simulation does not replace the RPG Maker MZ 1.8.0 Playtest.

## Saren swept pursuit movement and ground alignment (v0.9.9.57)

Replace only `CC_Prototype.js` with v0.9.9.57; keep the existing plugin order unchanged. The core now checks Saren's movement segment against enemy bodies for both Auto Battle and manual focus. When the direct route crosses an enemy, Saren uses a vertical bypass lane before crossing beyond the expanded enemy footprint. If there is not enough legal battlefield space to clear the body, she holds rather than moving through it.

Saren's target Y is calculated from the enemy sprite's rendered bottom and the active ground-pivot / frame-crop offset in her Actor Animation profile. Enemies pursuing her use the matching ground line. Her basic attack also pauses while she is moving and resumes after she reaches a stationary front-side position. The v0.9.9.55 minimum body-gap / front-side attack gate remains in force.

Before installing, the exact v0.9.9.56 source is preserved as `project/backups/CC_Prototype_v0.9.9.56.js`, but that intermediate build contains a bypass-Y initialization defect and must not be installed. Use `project/backups/CC_Prototype_v0.9.9.55.js` as the fallback restore point. See [the backup manifest](../backups/README.md) and [the v0.9.9.57 changelog](CHANGELOG_SAREN_SWEPT_PURSUIT_AND_GROUND_ALIGNMENT.md).

Playtest both Auto Battle and manual focus against normal enemies in all three lanes. Confirm Saren routes around enemy bodies, no longer attacks during movement, and attacks only after reaching a stationary front-side position. Check the relative ground line during idle / run / attack frames. Test an enemy near the base boundary, one ranged SCOUT, and one boss. The source-level tests do not replace an in-editor RPG Maker MZ 1.8.0 Playtest.

## Saren front-side melee attack clearance (v0.9.9.55)

For normal enemies, Saren / WARRIOR's pursuit side is now always the enemy's base-facing (right/front) side. Her basic-attack distance check also requires both conditions below before a hit is allowed:

- Saren's logical root is to the right of the enemy's logical center (`player.x > enemy.x`).
- The visible enemy and ally collision footprints have at least 18px of body-to-body clearance. The threshold scales with battlefield cell width and is capped at 24px.

The ordinary attack range is still the maximum reach after these safety checks; it does not permit an attack from behind or through touching / overlapping bodies. The boss-side selection logic remains unchanged, as do non-Warrior melee and ranged attack rules. If an enemy reaches a point where the battlefield has no legal front-side approach space left, the existing boundary hold is retained and the attack gate prevents an unsafe hit.

Before installing, the previous core is preserved exactly in `project/backups/CC_Prototype_v0.9.9.54.js`. See [the backup manifest](../backups/README.md) and [the v0.9.9.55 changelog](CHANGELOG_SAREN_FRONT_SIDE_ATTACK_CLEARANCE.md).

After replacing `CC_Prototype.js`, test Auto Battle and manual focus against normal enemies in all three lanes. Confirm Saren stays on the right/front side, does not attack when touching or overlapping, and begins attacking once the minimum body gap is restored and the target is within her normal range. Also test a base-side boundary case, one ranged SCOUT, and one boss. The source-level checks do not replace an in-editor RPG Maker MZ 1.8.0 Playtest.

## Saren animation-aware front clearance (v0.9.9.54)

Saren's active animation profile declares a 172px display width and a -20px X offset. Its farthest enemy-facing edge is therefore 106px from the logical root, but the old core used a fixed 66px collision half-width. Version 0.9.9.54 calculates Saren / WARRIOR's collision width from those live profile values and uses it for the pursuit standoff, melee body-gap checks, and allied collision resolution. Melee enemy movement now uses the same 0.44 / 0.40 visible-body footprint as melee contact calculations; ranged SCOUT movement keeps its previous 0.38 / 0.36 envelope.

Before installing v0.9.9.54, the previous core was preserved in `project/backups/CC_Prototype_v0.9.9.53.js`. The backup manifest is `project/backups/README.md`; the change details and source-level test notes are in [the v0.9.9.54 changelog](CHANGELOG_SAREN_ANIMATION_AWARE_FRONT_CLEARANCE.md).

After replacing `CC_Prototype.js`, run a fresh normal-enemy battle. Confirm Saren remains on the base-facing side with a visible gap, still attacks at that distance, and does not get pushed through or overlapped by a moving enemy. Repeat with manual focus and all three lanes. Also check a ranged SCOUT and one boss encounter to verify ranged firing and AOE behavior. The source-level tests do not replace an in-editor RPG Maker MZ 1.8.0 Playtest.

## Install the stable prototype

1. Back up your existing RPG Maker MZ project.
2. Copy all eight stable plugin files from `project/js/plugins/` in this branch into your game's `js/plugins/` folder, replacing the older files.
3. In Plugin Manager, enable the stable plugins in exactly this order:

   1. `CC_Prototype`
   2. `CC_CharacterInfo`
   3. `CC_SkillChain`
   4. `CC_DamagePopup`
   5. `CC_Critical`
   6. `CC_StatusEffects`
   7. `CC_DatabaseBridge`
   8. `CC_BuffDebuff`

4. Save the Plugin Manager settings and run Playtest in RPG Maker MZ 1.8.0.

### Important: replace these two older plugins

Both files must come from the same `feature/actor2-sword-melee` branch:

- **`CC_CharacterInfo.js` v0.4.26** — battlefield ally clicks are reserved for selection, focus targeting, and dragging. Only tapping an ally portrait in the bottom party panel opens the character profile. The older v0.4.24 behavior opened the profile from a battlefield ally tap.
- **`CC_DatabaseBridge.js` v0.8.13** — Actor 1 / ARCHER and Actor 2 / WARRIOR are mapped to Rino and Saren respectively; the animation add-on resolves the Actor 2 / WARRIOR profile. Ally name, class, HP, and status information belong to the bottom party panel. The battlefield ally sprite is only a centered visual/animation anchor. The older v0.8.8 version drew the ally name, class, and HP directly on the battlefield card.

Do not leave an older copy of either plugin enabled. Check Plugin Manager for duplicate entries and make sure each plugin is enabled only once. Keep `CC_CharacterInfo` below `CC_Prototype` and preserve the eight-plugin order above.

## Optional: animated Rino and Saren actors

The animation add-on is optional and does not replace or change the stable eight plugins.

1. Copy `project/js/plugins/CC_ActorAnimation.js` into your game's `js/plugins/` folder.
2. Copy `project/data/CC_AnimationProfiles.json` into your game's `data/` folder (keep the exact filename).
3. Copy both complete asset folders, `project/img/actor-animations/actor_01/` and `project/img/actor-animations/actor_02/`, into the matching `img/actor-animations/` folder in your game.
4. In Plugin Manager, enable `CC_ActorAnimation` **after** `CC_BuffDebuff` as optional plugin number 9.
4. Keep the stable eight-plugin order unchanged.
5. Verify the saved Database Bridge parameters: `ArcherActorId = 1`, `WarriorActorId = 2`, `KnightActorId = 0`, and `MageActorId = 4`. Saved Plugin Manager values can override source defaults. Existing projects must change the old saved values (`KnightActorId = 2`, `WarriorActorId = 3`) manually.
6. Confirm `Enabled = true`. Normal battle orientation is defined by each profile's `defaultFacing` in `data/CC_AnimationProfiles.json`. For attack / skill art, both profiles use `sourceFacing = left` and `defaultFacing = right`. Idle source art faces right and is displayed left (`idleSourceFacing = right`, `idleFacing = left`); run art faces right and follows horizontal movement. The old `FlipAllAllyAnimations` setting is not used. Only animated artwork is mirrored; vertical-only movement does not change facing and the logical root, UI and projectile direction remain unchanged. Shadows, UI and projectile direction are not mirrored.
7. Save and run Playtest. Check both actors' idle, run, normal attack, skill, damage, death, and victory animations.

`CC_ActorAnimation.js` v0.9.1.2 loads Rino and Saren from the existing `data/CC_AnimationProfiles.json` schema v2 and respects the core's five-hit melee stun resistance.

Grounding is configured through `grounding.defaultMode` and optional `grounding.states` overrides. `perFrame` preserves authored frame placement relative to the fixed pivot. `idleReference` reuses the first visible idle frame's crop reference for a configured state. Supported states are idle, walk, attack, skill, damage, death and result. Intentional per-frame corrections remain in `frameArtOffsetYByState` profile data.

For detailed file maps, see [the Rino atlas notes](../img/actor-animations/actor_01/README.md) and [the Saren atlas notes](../img/actor-animations/actor_02/README.md).

## Animation Quality option

After enabling `CC_ActorAnimation` as plugin 9, open the normal RPG Maker **Options** screen. **Animation Quality** cycles through Low, Medium and High. **Ground Pivot Guides** toggles the calibration overlay ON/OFF and defaults to OFF. Both settings are saved in normal MZ configuration; cyan marks the logical root and amber marks the profile pivot after visual offset.

- **Low:** 1× compact texture resolution (lowest texture memory).
- **Medium:** 1.5× compact texture resolution (about 2.25× Low's atlas pixel count).
- **High:** 2× compact texture resolution (about 4× Low's atlas pixel count).

All presets use the same animation frame count, FPS, display size, and positioning for each actor. The larger presets only increase compact texture sampling resolution; they do not enlarge Rino or Saren on screen. These memory ratios describe compact atlas pixels only and do not promise a specific frame rate.



## Optional: Rino normal-attack arrow projectile

Install this add-on after the stable eight plugins and the optional Actor 1 animation:

1. Copy `project/js/plugins/CC_ArrowProjectile.js` into your game's `js/plugins/` folder.
2. Copy `project/img/projectiles/arrow_steel_blue.png` into your game's `img/projectiles/` folder. Keep the filename unchanged.
3. In Plugin Manager, enable `CC_ArrowProjectile` as plugin number 10, immediately after `CC_ActorAnimation`.
4. Save Plugin Manager settings and run Playtest.

Rino's normal Archer attack launches this 78px arrow after attack frame 20 has remained visible for its full duration. The arrow waits for the frame-completion callback; it no longer uses a fixed release delay. **Damage is applied only when the projectile hits its selected enemy.** If that enemy dies or breaches before impact, the projectile disappears without damage. Archer skills (VOLLEY, PIERCING SHOT, and ARROW STORM) and all other classes' attacks retain their existing behavior.

During the Playtest, check that attack frame 20 has remained visible for its full duration before the 78px arrow appears at Rino's bow side; the remaining attack frames should finish naturally. Confirm the arrow travels in the correct direction, remains visible over the battlefield, follows a moving enemy, and applies exactly one hit on impact. Also verify that an invalidated target causes no damage and that the damage popup / defeat / mana reward still occur on impact.

## Death and victory result animations

The death animation remains active after the core removes the normal ally sprite at zero HP. Rino plays `actor_01_die.png` through cells 0–13 and holds on cell 13; Saren plays all 30 frames of `actor_02_die.png` and holds its final frame. A zero-HP check is also used as a fallback if the unit's `alive` flag is delayed.

When the battle result is **VICTORY**, each living animated actor plays its own 30-frame result atlas once at 20 FPS and holds the final frame. Defeat does not trigger the result animation. The result sheet is loaded on demand and uses the currently selected Low / Medium / High texture quality.

Verify all nine atlas PNG files are copied to both `img/actor-animations/actor_01/` and `img/actor-animations/actor_02/`. Both sets use the same 3240×3200 dimensions and 6×5 / 540×640 frame layout.

## Three Archer skills in 0.9.9.12

Archer's three bottom-card skill slots are active and have independent cooldowns. The initial candidate values are:

| Slot | Skill | Mana | Cooldown | Effect |
|---|---|---:|---:|---|
| 1 | VOLLEY | 1 | 8s | 26 damage to enemies in attack range |
| 2 | PIERCING SHOT | 1 | 10s | 52 damage to one in-range enemy |
| 3 | ARROW STORM | 2 | 14s | 34 damage to clustered enemies near the primary target |

These are starter tuning values. Slot 1 plays all 30 frames of `actor_01_skill0.png`, slot 2 all 30 frames of `actor_01_skill1.png`, and slot 3 all 30 frames of `actor_01_skill2.png`. No animation rotation is used. Other classes retain their existing slot-1 skill; slots 2 and 3 are still reserved for future designs.

## Quick UI verification

- Each skill button's dimmed / ready appearance follows that specific slot's cooldown, not slot 1's cooldown.

- Ally sprites should not overlap while Auto Battle repositions allies or while melee allies approach the same enemy. The movement collision pass does not block deliberate manual dragging.


After installing the matching files, verify the intended behavior:

- With Auto Battle enabled, confirm Saren approaches the assigned enemy from its front edge, does not remain displaced above/below it after an ally collision, and attacks that same enemy rather than a nearer enemy elsewhere in the formation.
- Confirm the five-hit melee stun resistance is unchanged: the first five successful hits do not stun; hit six does.

- Tapping an ally battler on the battlefield selects it; it does not open the profile.
- Tapping an ally portrait in the bottom party panel opens that ally's profile.
- Ally battlefield anchors do not display the ally name, class, HP number, or HP bar.
- The bottom party panel continues to display ally portraits, names, classes, HP, status markers, and skill slots.

## Important scope note

This repository folder is a source snapshot of the custom battle prototype plugins and related assets. It is **not** a complete RPG Maker MZ project: the actual `Game.rmmzproject`, database JSON files, maps, audio, and complete original game assets are not included. Copy the required files into your existing MZ project; do not try to open this repository folder as a standalone game.

`CC_ActorAnimation.js` v0.9.1.2, `CC_DatabaseBridge.js` v0.8.13, and `CC_ArrowProjectile.js` v0.1.3 remain the companion versions for the v0.9.9.43 baseline; the current core candidate is v0.9.9.59.


## Archer horizontal range balance (introduced in 0.9.9.2)

The allied Archer's basic attack and VOLLEY range were reduced to 4.5 cells (10% shorter than the previous 5-cell radius). The Mage remains at 4 cells. Enemy Archer / SCOUT horizontal range remains at 5 cells. This earlier balance change is included in the current 0.9.9.7 plugin.


## Ranged vertical reach in 0.9.9.4

Allied Archer / Mage and enemy ranged SCOUT attacks retain their full horizontal reach but are restricted to a vertical band of 0.8 allied lane heights beyond the target's visible body edge. Their attack areas now have rounded corners: horizontal reach tapers near the top and bottom of the band. Actual hit checks, range previews, and Auto Battle firing-position planning use the same shape. Standard enemies, bosses / boss AoE, and melee alignment are unchanged. Use the current `CC_Prototype.js` v0.9.9.7 file; plugin load order does not change.


## Rounded ranged attack areas in 0.9.9.4

The capped vertical range is now drawn and checked as a rounded rectangle. Its corner radius is 0.24 lane heights, so horizontal reach remains full through the middle and tapers smoothly near the top / bottom. Both allied ranged attacks and enemy ranged SCOUT attacks use the same corner shape in actual hit detection and the displayed range preview. No plugin load-order changes are needed.


## Equipment-ready ally attack range in 0.9.9.5

The character profile now displays the **effective maximum horizontal range** and its **Base / Gear** breakdown. The current ranged units start with Archer 4.5 cells and Mage 4 cells, both with a zero equipment bonus. Melee units continue to display **MELEE** rather than a cell value.

The core stores:
- `baseRangeCells`: the character's innate horizontal range.
- `rangeBonusCells`: the combined range bonus from equipped items.
- `rangeCells` and `range`: the effective values used by combat, previews, and Auto Battle.

When an equipment system changes the combined bonus, call `setPlayerRangeBonusCells(unit, bonusCells)` on the battle scene. Do not update only the profile fields: this setter keeps hit checks, previews, and Auto Battle in sync. Rounded ranged-area geometry and vertical reach remain unchanged; plugin load order is unchanged.


## Single ally per grid cell in 0.9.9.6

Auto Battle now keeps a melee ally's reserved formation cell separate from its temporary combat-pursuit position. The sprite can follow an enemy into a different lane without changing the ally's legal `row` / `col` reservation. In addition, each ally keeps both its current cell and pending destination reserved while moving; another ally cannot claim its old cell until it physically arrives at the new one. Ranged planning also chooses an available cell when its current targets have no reachable vertical band, instead of reusing a potentially occupied old destination.

Replace `CC_Prototype.js` with v0.9.9.7. Keep the existing eight-plugin load order unchanged. The actual RPG Maker MZ 1.8.0 Playtest is still required.


## Manual movement can override pending Auto Battle cells in 0.9.9.7

A grid cell reserved only as another ally's **pending Auto Battle destination** can now be claimed by manually dragging an ally onto it. A cell currently occupied by another ally remains blocked. When a manual move takes a pending destination, Auto Battle immediately replans the displaced ally around the new occupied cell.

The drag / range preview distinguishes these cases: red means currently occupied and unavailable; amber means reserved as an Auto Battle destination but available for manual takeover. Replace only `CC_Prototype.js` with v0.9.9.7. Plugin load order remains unchanged.


## Unique ally cells during AoE evacuation in 0.9.9.8

AoE evacuation now reserves each ally's committed legal formation cell using its stored `row` / `col`, rather than estimating a cell from the sprite's current visual position. This prevents a melee ally pursuing an enemy outside the allied grid from appearing to leave its legal cell available to another ally. Non-evacuating allies' pending destinations are also kept reserved, and each new evacuation destination is reserved before the next ally is processed.

Replace `CC_Prototype.js` with v0.9.9.8. Keep the existing eight-plugin load order unchanged. The actual RPG Maker MZ 1.8.0 Playtest is still required.


## Auto Battle destination integrity in 0.9.9.9

A final uniqueness check now runs immediately before automated movement on every frame, after normal formation planning and AoE evacuation. It reserves each ally's committed formation cell and accepted destination, redirects duplicate destinations and cells owned by another ally, and repairs stale duplicate formation-cell claims by sending the non-priority ally to a free cell. Manual drag overrides and active manual focus orders retain priority.

Replace `CC_Prototype.js` with v0.9.9.9. Keep the existing eight-plugin load order unchanged. The actual RPG Maker MZ 1.8.0 Playtest is still required.


## Three-second manual Auto Battle override in 0.9.9.10

When Auto Battle is ON, manually dragging an ally gives that ally a 3-second override. Repositioning it again resets its own countdown. The timer uses a small floating-point tolerance so the handoff occurs on the intended 180th 60Hz update. When the timer expires, Auto Battle immediately replans and resumes control of that ally, even if other allies are still moving. The unique-cell integrity check from v0.9.9.9 remains active, so the returning ally must use a valid unclaimed destination; it cannot share another ally's cell.

Replace only `CC_Prototype.js` with v0.9.9.10. Keep the existing eight-plugin load order unchanged. **This checkpoint has been confirmed working by the user in RPG Maker MZ 1.8.0.**


## Melee hit-stun resistance (introduced in v0.9.9.49)

All melee-role allies can take their first **five successful damaging hits** without movement hit-stun or the animated damage-flinch lock. The **sixth hit** triggers the normal 0.42-second stun and damage reaction. The counter then resets, so hits 7–11 are immune and hit 12 stuns. HP damage still applies on every hit. Ranged allies retain their previous per-hit hit-stun behavior. Install `CC_ActorAnimation.js` v0.9.1.2 together with core v0.9.9.55 so animated actors also skip the movement-locking damage-flinch on immune hits. Plugin order remains unchanged.


## Skill and passive progression (v0.2.3 — linear passive scale; MZ Playtest pending)

The progression wallet and party-wide Change EXP integration were previously confirmed working in RPG Maker MZ 1.8.0. Version v0.2.3 retains those systems and changes HP / ATK / DEF / SPD passive scaling to a linear 1 percentage point per rank, up to 5% total at Rank 5. Existing saved skill levels, passive ranks and Skill Point balances are preserved; only passive effects are recalculated. See [CHANGELOG_SKILL_PROGRESSION_0.2.3.md](CHANGELOG_SKILL_PROGRESSION_0.2.3.md) and [PLAYTEST_SKILL_PROGRESSION_0.2.3.md](PLAYTEST_SKILL_PROGRESSION_0.2.3.md).

### Plugin installation

1. Replace optional plugin **11** `js/plugins/CC_SkillProgression.js` with `project/js/plugins/CC_SkillProgression.js` v0.2.3.
2. Replace optional plugin **12** `js/plugins/CC_ProgressionUI.js` with `project/js/plugins/CC_ProgressionUI.js` v0.1.2.
3. Keep the stable eight-plugin order and optional plugins 9–10 unchanged.
4. Enable `CC_ProgressionUI` as optional plugin **12**, immediately below `CC_SkillProgression`.
5. Save Plugin Manager settings and launch Playtest.

### Party-wide EXP integration

When an event uses **Change EXP → Entire Party**, the adapter also applies the same EXP delta to configured Database Bridge Actors who are not already in the actual RPG Maker party. Existing party members are processed only by MZ and are never given the same command twice. Individual-Actor Change EXP, Change Level → Entire Party, and normal battle-reward EXP are unchanged. The actual MZ confirmation is recorded in [PLAYTEST_CONFIRMATION_SKILL_PROGRESSION_0.2.2.md](PLAYTEST_CONFIRMATION_SKILL_PROGRESSION_0.2.2.md); additional regression cases remain in [PLAYTEST_SKILL_PROGRESSION_0.2.2.md](PLAYTEST_SKILL_PROGRESSION_0.2.2.md).

### Passive stat balance in v0.2.3

Each passive rank adds exactly 1 percentage point. Rank 0 = 0%, Rank 1 = 1%, Rank 2 = 2%, Rank 3 = 3%, Rank 4 = 4%, and Rank 5 = 5%. The effect is the total at that rank, not a cumulative sum of the rank numbers.

| Passive | Rank 1 | Rank 3 | Rank 5 |
|---|---:|---:|---:|
| HP | +1% Max HP | +3% | +5% |
| ATK | +1% basic / direct-skill damage | +3% | +5% |
| DEF | -1% direct damage taken | -3% | -5% |
| SPD | +1% basic-attack cadence | +3% | +5% |

The DEF passive still excludes Poison and Burn ticks. SPD changes basic-attack interval, not battlefield movement or animation speed. Guard retains its separate 50% base reduction plus 5 percentage points per skill level above Lv 1 (70% at Lv 5). Direct-damage skill levels retain +10% configured base damage per level above Lv 1. Each passive rank still costs 1 Skill Point. No refunds or respec are added. Existing saves keep all rank and point values; the new passive scale applies to those saved ranks.

### Open the progression screen

Tap an Actor portrait in the bottom party panel to open its existing Character Info panel, then tap **UPGRADE** in the top header. **PROFILE** or Cancel returns to the Character Info view. The top-right X closes the panel.

All current custom battle skills are available from character Level 1 at Skill Lv 1. Each skill upgrade costs 1 point and can reach Lv 5. Each HP / ATK / DEF / SPD passive rank also costs 1 point and can reach rank 5.

| Upgrade | Effect |
|---|---|
| Skill level | +10% configured base damage per level above 1 for direct-damage skills |
| Guard skill level | +5 percentage points Guard reduction per level above 1; max 70% at Lv 5 |
| HP rank | +5% maximum HP |
| ATK rank | +5% basic and direct-skill damage |
| DEF rank | -3% direct incoming damage |
| SPD rank | +5% allied basic-attack cadence |

These are the initial progression tuning values and should be assessed in the MZ Playtest. SPD changes basic-attack interval, not battlefield movement speed. Passive DEF does not alter Poison/Burn ticks; it retains the existing direct-damage boundary. No refund/respec button is included.

The menu currently lists the prototype's custom battle skills: WARRIOR Power Slash; KNIGHT Guard; ARCHER Volley / Piercing Shot / Arrow Storm; MAGE Arcane Nova. Arbitrary RPG Maker `$dataSkills` IDs, icons and class Learnings are not yet mapped to these custom effects; that remains a later database adapter task.

See [the v0.2.3 passive-balance changelog](CHANGELOG_SKILL_PROGRESSION_0.2.3.md) and [the v0.2.3 MZ Playtest checklist](PLAYTEST_SKILL_PROGRESSION_0.2.3.md). The earlier party EXP integration confirmation and diagnostic remain in [PLAYTEST_CONFIRMATION_SKILL_PROGRESSION_0.2.2.md](PLAYTEST_CONFIRMATION_SKILL_PROGRESSION_0.2.2.md) and [PLAYTEST_SKILL_PROGRESSION_0.2.2.md](PLAYTEST_SKILL_PROGRESSION_0.2.2.md). Earlier role fallback and Actor availability notes remain in [the v0.2.1 docs](CHANGELOG_SKILL_PROGRESSION_0.2.1.md). Source checks are not a substitute for the in-editor Playtest.


### Actor availability check

The KNIGHT / Rook prototype slot is intentionally unassigned while `KnightActorId = 0`, so that one slot will not show an Actor-owned upgrade screen. The WARRIOR / Priscilla slot must use `WarriorActorId = 2` and should show progression. Existing RPG Maker projects may retain saved Plugin Manager values that override the source defaults. Run the F8 diagnostic in [PLAYTEST_SKILL_PROGRESSION_0.2.1.md](PLAYTEST_SKILL_PROGRESSION_0.2.1.md) if a mapped Actor is missing the UPGRADE screen.


## Out-of-battle progression in Menu > Skills (optional plugin 13)

The optional `CC_ProgressionMenu.js` v0.6.0 adds a **Progression** category to the normal RPG Maker **Menu → Skills** screen. It uses the same Actor-owned skill levels, passive ranks and skill-point balances as the custom battle system.

1. Replace `js/plugins/CC_ProgressionMenu.js` with `project/js/plugins/CC_ProgressionMenu.js` v0.6.0.
2. Keep it enabled as optional plugin **13**, immediately after `CC_ProgressionUI`.
3. Keep plugin #11 `CC_SkillProgression.js` at v0.2.3 and plugin #12 `CC_ProgressionUI.js` at v0.1.2.
4. Keep plugin positions 1–12 unchanged.
5. Save Plugin Manager settings and open Menu → Skills → Progression during Playtest.

The Actor selector remains on the left. The connected **Active Skills** and **Passive Stats** tree remains a scrollable six-column grid; connector painting, rank circles, centered numerals, hit testing and keyboard navigation are retained.

Clicking or tapping any circle now immediately refreshes the bottom detail panel. The panel shows the Actor's owned effect, the effect at the selected node, the improvement provided by that rank, the next rank's effect, point cost and whether the node is owned, available, unaffordable or locked. Keyboard selection uses the same update path. Passive percentages are read from the progression API, so the detail preview follows the 1% per-rank balance instead of maintaining a separate hardcoded passive scale.

Examples: HP Rank 3 shows +3% Max HP and +1% gain over Rank 2; DEF Rank 3 shows -3% direct damage taken and -1 percentage point gain; direct-damage Skill Lv 3 shows +20% configured base damage and +10% gain; Guard Lv 3 shows 60% Guard reduction and +5 percentage points gain.

The detail panel now uses five rows for title, description, owned / selected effects, and gain / next / cost / status. The connected tree remains scrollable, and purchase confirmation still revalidates the Actor's rank and point balance before spending exactly 1 Skill Point.

**Playtest status:** v0.5.0 is confirmed working in the actual RPG Maker MZ 1.8.0 project for scrolling and complete node rendering. v0.6.0's new live-detail behavior and the v0.2.3 passive scale are source-checked but still require actual MZ validation. Use [the v0.6.0 menu checklist](PLAYTEST_PROGRESSION_MENU_0.6.0.md), [the menu changelog](CHANGELOG_PROGRESSION_MENU_0.6.0.md), and [the passive-balance checklist](PLAYTEST_SKILL_PROGRESSION_0.2.3.md).


## Approved next-stage passive-stat design (documentation only)

The next progression expansion has an approved design, but it is **not implemented** and does not change the current plugin versions. The design separates the existing direct-damage reduction passive (to be renamed **DMG RES**) from a new true **DEF** rating passive, adds role-specific **CRIT RATE / CRIT DAMAGE** branches for WARRIOR / ARCHER / MAGE, and reserves **HEAL POWER** for a future MEDIC role after a working healing action exists.

A one-time save migration must move each existing legacy `def` passive rank to `dmgRes`, initialize the new `def` rank at zero, and preserve all Skill Points, skills and other passive ranks. Universal core passives remain available to all supported roles; role-specialization branches are selected through the Actor's current `CCBattleRole` class note.

**Do not install or expect these new nodes yet.** The current v0.2.3 / v0.1.2 / v0.6.0 progression plugins remain unchanged until implementation and MZ 1.8.0 validation are completed. See [PASSIVE_STAT_SYSTEM_DESIGN.md](PASSIVE_STAT_SYSTEM_DESIGN.md) for the full formulas, migration rules, role matrix, implementation sequence and regression checklist.
