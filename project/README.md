# Chain Chronicle-inspired RPG Maker MZ prototype

This development branch extends the Archer Rino / Actor 1 animation and impact-based arrow projectile with a second animated melee actor: Saren / Actor 2.

**Development candidate:** 0.9.9.31 (pending in-editor validation)  
**Target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720 (16:9)  
**Platforms in scope:** Windows / Android  
**Active animation-development branch:** `feature/animation-standard-v1`  
**Battle-system baseline:** `feature/actor2-sword-melee`

The 0.9.9.29 candidate added Saren / KNIGHT alongside Rino / ARCHER and was confirmed working in the user's RPG Maker MZ 1.8.0 project. The 0.9.9.30 feature checkpoint adds movement / action synchronization: supported animated actors stop moving during attack and active-skill playback, and attacks wait while actors are physically moving. The user has confirmed that this new behavior works in their MZ project. Rino's original 30 FPS attack timing and 78px arrow release after attack frame 20 remain unchanged.

This repository is a battle-system source snapshot, not a complete standalone RPG Maker project. The original `Game.rmmzproject`, database JSON files, maps, audio, and full game assets remain in the user's local project.

## Plugin versions

| Plugin | Version | Purpose |
|---|---:|---|
| `CC_Prototype.js` | 0.9.9.29 | Core battle system; actor movement/action synchronization and collision-aware boss melee pursuit |
| `CC_CharacterInfo.js` | 0.4.26 | Character profile and effective attack range |
| `CC_SkillChain.js` | 0.5.1 | Slot-aware skill chain handling |
| `CC_DamagePopup.js` | 0.7.2 | Skill popups preserve the selected slot and target |
| `CC_Critical.js` | 0.6.0 | Critical hit handling |
| `CC_StatusEffects.js` | 0.7.1 | Archer poison follows the targets hit by each skill |
| `CC_DatabaseBridge.js` | 0.8.12 | Actor 1 → ARCHER / Rino; Actor 2 → KNIGHT / Saren; clean ally anchors |
| `CC_BuffDebuff.js` | 0.9.1.3 | ATK / DEF / SPD effects and movement indicators |
| `CC_ActorAnimation.js` | 0.8.6 | Loads manifest-driven actor profiles and mirrors artwork during backward horizontal movement |
| `CC_ArrowProjectile.js` | 0.1.3 | 78px steel-blue Rino arrow; released after attack frame 20, damage on impact |

### Battle background

The prototype now uses RPG Maker MZ's native battleback creation routine rather than a solid custom background. The current map's configured battleback is used when one is specified; otherwise the engine uses its normal automatic terrain / map background selection. The central battlefield panels use a lighter ~25% tint so the native background remains prominent beneath the grid; the top / bottom HUD bands retain their existing shading and the grid labels / dividers stay crisp. The visual board can also be hidden with **Options > Battle Grid: OFF**. In that mode, the allied 3x3 formation still shows its cell borderlines, without the tinted fill, cell markers or enemy-field grid.

To set a background manually, open the current map's **Map Properties > Specify Battleback** and choose its two battleback images. You can also use the map event command **Change Battle Background** before starting the prototype battle. Leave the map battleback unspecified to let RPG Maker choose automatically.

The stable eight-plugin load order is unchanged. `CC_ActorAnimation` remains optional plugin 9, immediately after `CC_BuffDebuff`; `CC_ArrowProjectile` is optional plugin 10, immediately after `CC_ActorAnimation`. The core plugin adds **Battle Grid: ON/OFF** to RPG Maker's standard Options menu and saves it with the normal MZ configuration. `CC_ActorAnimation` separately adds **Animation Quality: Low / Medium / High**.

## Database actor mapping

The Database Bridge defaults on this branch are:

| Battle role | Database Actor ID |
|---|---:|
| WARRIOR | 3 |
| KNIGHT | 2 |
| ARCHER — Rino | 1 |
| MAGE | 4 |

RPG Maker may retain previously saved Plugin Manager parameters. Verify `ArcherActorId = 1`, `KnightActorId = 2`, and `WarriorActorId = 3` in your local Plugin Manager. The actual Actor 1 / Rino and Actor 2 / Saren names and face portraits continue to come from your MZ database.

## Three Archer skills

Archer has three real active slots, each with its own cooldown. Choosing a skill does not rotate or cycle the animation; the selected slot determines the skill effect and its matching Rino skill sheet.

| Slot | Skill | Mana | Cooldown | Initial effect |
|---|---|---:|---:|---|
| 1 | VOLLEY | 1 | 8s | 26 damage to every enemy in Archer attack range |
| 2 | PIERCING SHOT | 1 | 10s | 52 damage to one in-range enemy |
| 3 | ARROW STORM | 2 | 14s | 34 damage to enemies clustered around the primary target |

These are initial prototype tuning values introduced with this integration, not final balance values. Arrow Storm currently uses the shared 125px area-distance check and one-row vertical reach. Archer poison is evaluated against the actual targets hit by each selected skill.

The other battle classes retain their existing slot-1 skills; their slots 2 and 3 remain unassigned until those abilities are designed. Their existing skill effects and class behavior are otherwise intended to remain unchanged. When Auto Skill is enabled, it uses Arrow Storm for dense groups, Piercing Shot against low-HP targets or aggressive boss focus, and Volley as a multi-target fallback. Mage Nova damage-area geometry and its existing burn/slow eligibility rules are preserved.

## Rino normal-attack arrow projectile

The optional `CC_ArrowProjectile.js` add-on makes Rino's **normal ARCHER attack** launch `img/projectiles/arrow_steel_blue.png`. Damage is applied only when the arrow reaches its selected enemy. The projectile tracks that enemy's current battlefield position; if the enemy dies or breaches before impact, the projectile disappears without damage. The existing attack interval, range / target selection, damage calculation, damage popup, defeat handling, and mana reward remain in the core combat system. Archer skills and all non-Archer basic attacks are unchanged.

Install the add-on as plugin **10**, after `CC_ActorAnimation`. Copy `project/img/projectiles/arrow_steel_blue.png` into your game's `img/projectiles/arrow_steel_blue.png` path. The projectile releases from the animation frame-completion callback after attack frame 20 has remained visible for its full duration. The 30-frame attack sheet keeps its original 30 FPS timing (about 1 second). If Rino's 0.92-second attack timer expires before the one-shot animation completes, the ready timer holds at zero until the animation returns to idle. The arrow's display length is 78px, about 39% larger than v0.1.0. The first in-editor Playtest should check the release point, scale, orientation, impact timing, and target movement.

## Rino animation atlases

The optional animation plugin reads nine 3240×3200 atlases from `img/actor-animations/actor_01/`. Each atlas is arranged as six columns × five rows, with 540×640 cells. All 30 cells are used for idle, run, normal attack, each of the three skills, damage, and the victory result. Death plays cells 0–13, ending on the requested logical frame 2-8 (zero-based cell 13, physical row 3 / column 2).

| State | Atlas | Playback |
|---|---|---|
| Idle | `actor_01_idle.png` | 30 frames, loop |
| Run | `actor_01_run.png` | 30 frames, loop |
| Normal attack | `actor_01_attack.png` | 30 frames, one-shot |
| Skill 1 | `actor_01_skill0.png` | 30 frames, one-shot |
| Skill 2 | `actor_01_skill1.png` | 30 frames, one-shot |
| Skill 3 | `actor_01_skill2.png` | 30 frames, one-shot |
| Damage | `actor_01_damage.png` | 30 frames, one-shot |
| Death | `actor_01_die.png` | 14-frame transition, holds cell 13, then fades out over ~1.2s |
| Victory result | `actor_01_result.png` | 30 frames, plays once and holds the final frame |

Rino's original atlas already faces left, so it is not mirrored at battle start; movement-aware flipping mirrors only when he moves backward to the right and places his manifest-defined shadow pivot directly on the battlefield anchor plus his configured art offset. Skill animations are chosen directly from slots 1–3; no animation rotation is used. After the death sequence finishes, Rino fades out over 72 scene updates (~1.2 seconds). His current and pending formation cells remain reserved during the death sequence, then become available as the fade starts; Auto Battle is forced to re-plan immediately.

The animation add-on supports ARCHER / Rino and KNIGHT / Saren. Each role loads its own atlas folder and has its own display-scale baseline. Both profiles declare `sourceFacing: left` and `defaultFacing: left`, matching the original atlases and the normal enemy-facing orientation; movement-aware facing mirrors only the animated artwork when an ally moves horizontally backward, and restores the normal orientation when it moves forward. Each profile can disable this behavior with `allowMovementFlip: false`. Profiles inherit the default art offsets X = -20px / bottom = 90px unless explicitly overridden. Rino's profile declares a fixed shadow pivot at normalized coordinate (0.5, 0.59375) in `data/CC_AnimationProfiles.json`; the plugin resolves actor profiles using Database Bridge Actor IDs. Saren remains on his existing idle-reference and grounded-attack alignment until his own pivot migration. Enemies and other unsupported roles continue to use their existing database graphics. The transparent animation backdrop and separate ground-shadow marker behavior are retained.

## Saren animation atlases

The optional animation plug-in supports the KNIGHT / Saren role (default Database Actor ID 2) using nine 3240×3200 atlases in `img/actor-animations/actor_02/`. Each atlas uses six columns × five rows, with 540×640 pixels per cell. All 30 cells are used for every Saren state, including death.

| State | Atlas | Playback |
|---|---|---|
| Idle | `actor_02_idle.png` | 30 frames, loop at 10 FPS |
| Run | `actor_02_run.png` | 30 frames, loop at 20 FPS |
| Normal sword attack | `actor_02_attack.png` | 30 frames, one-shot at 30 FPS |
| Skill 1 | `actor_02_skill0.png` | 30 frames, one-shot at 20 FPS |
| Skill 2 | `actor_02_skill1.png` | 30 frames, one-shot at 20 FPS |
| Skill 3 | `actor_02_skill2.png` | 30 frames, one-shot at 20 FPS |
| Damage | `actor_02_damage.png` | 30 frames, one-shot at 20 FPS |
| Death | `actor_02_die.png` | 30 frames, one-shot at 15 FPS, then fades out over ~1.2s |
| Victory result | `actor_02_result.png` | 30 frames, one-shot at 20 FPS; holds final frame |

Each actor profile declares `defaultFacing` in the manifest; Rino and Saren explicitly use `sourceFacing: left` and `defaultFacing: left`, independent of saved Plugin Manager settings. When a profile has `allowMovementFlip: true` (the default), its animated artwork mirrors horizontally while moving backward and returns to the normal orientation while moving forward. Vertical-only movement does not change facing; stopping preserves the last orientation; attacks and skills restore the normal enemy-facing orientation. Only the animated artwork is mirrored, not the actor root, shadow, UI or projectile sprites. Future actor profiles inherit this common setting rather than defining separate per-actor flip parameters; asymmetric profiles can set `allowMovementFlip: false`. The shared default visual offsets are X = -20px / bottom = 90px, matching Saren. Rino explicitly overrides them with X = 0px / bottom = 35px. For non-idle actions, the first visible idle frame supplies the vertical reference by default. Saren's normal sword attack is the exception: the plug-in calculates a separate baseline from the median bottom anchor of attack frames 0–3 and applies it to all 30 attack frames. This stabilizes the sword sequence against transparent-crop differences, but it also normalizes vertical movement encoded only by transparent padding; it does **not** automatically preserve an airborne lift from those margins. To add deliberate per-frame vertical movement, add explicit values to `frameArtOffsetYByState` in the KNIGHT profile inside `CC_ActorAnimation.js`. This is a code-level setting, not a Plugin Manager parameter; the current KNIGHT profile has no attack-frame offsets configured. Rino continues to preserve his original per-frame bottom-anchor compensation. These visual adjustments do not move the battlefield anchor. The selected KNIGHT skill slot directly selects its matching Saren skill sheet. The current KNIGHT GUARD skill therefore uses skill slot 1 / `actor_02_skill0.png`; Saren's normal melee attack continues to use the core's direct hit logic and does not create an arrow projectile.

Copy the complete `project/img/actor-animations/actor_02/` folder into your game's `img/actor-animations/actor_02/` directory. See [the Actor 2 atlas notes](img/actor-animations/actor_02/README.md) for the full file list and installation details.

### Animation quality and performance

The standard MZ Options screen includes **Animation Quality** with three settings:

| Setting | Texture resolution | Approx. atlas memory vs Low |
|---|---:|---:|
| Low (default) | 1× | 1× |
| Medium | 1.5× | 2.25× |
| High | 2× | 4× |

These are relative pixel-count estimates for the compact atlas textures, not guaranteed total-memory or frame-rate measurements. Higher presets increase texture sampling detail while the Sprite is scaled down by the inverse factor, so character size, positioning, 30-frame playback and FPS remain unchanged. The setting is stored by RPG Maker MZ's normal ConfigManager.

### Animation performance work

- Loads large source atlases one at a time through MZ `Bitmap.load`; actions not yet used remain unloaded.
- Uses one shared half-resolution scratch canvas for alpha-bound reads, reducing temporary readback from about 1.38 MB to about 345 KB per cell.
- Caches alpha bounds per atlas cell across actors, so a shared frame is inspected only once per session.
- Compacts each used source atlas once using a pixels-to-screen scale established by that character's first loaded atlas (normally idle). Each character reuses its own scale across all nine action sheets, so Rino and Saren can keep different source proportions without zoom changes between actions. Compact cells preserve the scaled source-cell footprint so extended poses are not clipped. The 3240×3200 source is destroyed after conversion, and same-action atlases are shared where applicable.
- Skips sprite transform work when position, frame bounds, opacity, and life state are unchanged.
- Coalesces all actors waiting for the same atlas behind one load callback; prevents rapid hit events from restarting an in-progress one-shot.

## Actor movement and action synchronization (0.9.9.30)

The core prevents all allied units from starting basic attacks or active skills while physically moving. For actors with animation profiles (currently Rino / ARCHER and Saren / KNIGHT), the core also locks battlefield movement during unfinished attack and active-skill animations.

**Movement → action (all allies)**
- Basic attacks wait while the actor's battlefield coordinates are changing. The attack timer pauses and resumes after movement stops; it is not reset.
- Active skills cannot be started while the actor is moving. Manual input displays a wait message; automatic skill activation also respects the guard. No mana or cooldown is spent while movement blocks activation.
- Movement is determined from actual coordinate changes after movement and ally-collision resolution, not simply from the presence of a planned destination.

**Action → movement (profile-backed animated actors)**
- For an actor with an animation profile, an unfinished, non-looping `attack` or `skill` animation locks its position.
- Auto Battle formation movement, automatic melee pursuit, manual-target pursuit, and return-to-formation movement pause until the action completes.
- Ally collision correction treats the action-locked actor as stationary and moves the other ally where possible.
- Manual selection / dragging cannot reposition a profile-backed animated actor during attack or skill playback.
- When the action finishes, the existing Auto Battle destination, manual focus target, or return-to-formation order resumes.

Damage reactions do not impose this movement lock. The normal attack cadence still avoids restarting an unfinished attack, skill, or damage one-shot. Rino's projectile release callback remains unchanged: the arrow is released after attack frame 20 has remained visible for its full duration.

Only `CC_Prototype.js` changed for this feature. `CC_ActorAnimation.js`, `CC_AnimationProfiles.json`, all animation atlases, `CC_ArrowProjectile.js`, and the existing plugin order remain unchanged.

See [CHANGELOG_0.9.9.30.md](docs/CHANGELOG_0.9.9.30.md) for implementation notes and regression checks.

## Boss melee collision-safe pursuit (0.9.9.31)

The boss planner now selects melee approach points using the same animation-aware collision footprints as the ally collision resolver. It checks the current and planned positions of ranged allies, fixed/manual allies, and previously assigned melee attackers before committing an approach point.

- Front and rear approaches are evaluated against actual ally collision dimensions rather than relying only on a fixed spacing offset.
- A melee ally may use another boss-occupied lane when that lane remains inside the same vertical reach used by its real attack check. This is especially useful for multi-row bosses.
- Candidate positions must remain within melee attack range and outside other allies' reserved physical footprints.
- When no safe point is available, the planner does not force a melee ally into an occupied approach position; its legal formation reservation is retained.
- The existing single-enemy-per-cell rule, enemy footprint collision, action/movement lock, attack cadence, targeting and damage behavior are unchanged.

This candidate passed JavaScript syntax parsing and targeted collision tests for a 2x1 boss with an Archer occupying the same row and a 2x2 boss with an alternate attackable lane. It still needs an in-editor playtest in RPG Maker MZ 1.8.0. See [CHANGELOG_0.9.9.31.md](docs/CHANGELOG_0.9.9.31.md).

## Core systems retained from 0.9.9.10

This branch is based on the confirmed 0.9.9.10 core. It retains the continuous 2D enemy field, enemy movement and collision avoidance, ally collision separation, unique ally-cell reservations, ranged firing-position rules, melee pursuit spacing, redesigned bottom party panel, top HUD, floating normal-enemy HP bars, dedicated boss HP bar, and the three-second manual Auto Battle override.

## Installation

See [docs/INSTALL.md](docs/INSTALL.md) for the exact plugin order, actor parameter values, and asset folder layout.

## Validation status

- **Latest user-confirmed checkpoint:** 0.9.9.30. The movement / action synchronization feature has been confirmed working by the user in RPG Maker MZ 1.8.0.
- **Current development candidate:** 0.9.9.31. The updated core passes JavaScript syntax parsing. Targeted synthetic boss-pursuit tests pass for the 2x1 and 2x2 boss cases, with no overlapping melee approach points or overlap with the ranged allies' reserved positions.
- Candidate 0.9.9.31 is **not yet runtime-confirmed** in the user's RPG Maker MZ project. The next validation step is an in-editor boss encounter with Auto Battle enabled, checking that ROOK and FINN approach and attack without colliding with SERA or MIRA, including during boss lane changes and telegraphs.
- No plugin order, actor animation assets, animation profiles, or Rino projectile callback changes were made for this candidate.
