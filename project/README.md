# Chain Chronicle-inspired RPG Maker MZ prototype

This development branch extends the user-confirmed 0.9.9.25 candidate with an impact-based normal-attack projectile for Archer Rino / Actor 1.

**Development candidate:** 0.9.9.28  
**Target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720 (16:9)  
**Platforms in scope:** Windows / Android  
**Development branch:** `feature/rino-actor1-skills`

The 0.9.9.25 baseline is **confirmed working in the user's RPG Maker MZ 1.8.0 project**: the large solid actor-animation backing rectangle and the 84x6 black ground line beneath allies are removed, gold selection marks remain, and attack/threat range previews use 128/255 opacity. Candidate 0.9.9.28 restores Rino's original 30 FPS attack animation. The arrow remains 68px long and releases after the final frame has displayed for its full duration. The next basic attack waits for the current one-shot action to finish; this preserves the full animation instead of speeding it up or restarting it early.

This repository is a battle-system source snapshot, not a complete standalone RPG Maker project. The original `Game.rmmzproject`, database JSON files, maps, audio, and full game assets remain in the user's local project.

## Plugin versions

| Plugin | Version | Purpose |
|---|---:|---|
| `CC_Prototype.js` | 0.9.9.27 | Core battle system; native battleback, Battle Grid option, range-preview contrast and complete Archer action timing |
| `CC_CharacterInfo.js` | 0.4.26 | Character profile and effective attack range |
| `CC_SkillChain.js` | 0.5.1 | Slot-aware skill chain handling |
| `CC_DamagePopup.js` | 0.7.2 | Skill popups preserve the selected slot and target |
| `CC_Critical.js` | 0.6.0 | Critical hit handling |
| `CC_StatusEffects.js` | 0.7.1 | Archer poison follows the targets hit by each skill |
| `CC_DatabaseBridge.js` | 0.8.11 | Actor 1 → ARCHER / Actor 3 → WARRIOR; clean ally anchors |
| `CC_BuffDebuff.js` | 0.9.1.3 | ATK / DEF / SPD effects and movement indicators |
| `CC_ActorAnimation.js` | 0.5.5 | Rino atlas animation at original 30 FPS attack timing, precise one-shot completion signal, Low / Medium / High quality, death fade and victory result states |
| `CC_ArrowProjectile.js` | 0.1.1 | 68px steel-blue normal-attack arrow; released after the final attack frame, damage on impact |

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

RPG Maker may retain previously saved Plugin Manager parameters. Verify `WarriorActorId = 3` and `ArcherActorId = 1` in your local Plugin Manager. The actual Actor 1 name and face/portrait continue to come from your MZ database.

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

Install the add-on as plugin **10**, after `CC_ActorAnimation`. Copy `project/img/projectiles/arrow_steel_blue.png` into your game's `img/projectiles/arrow_steel_blue.png` path. The projectile waits for the animation-completion callback after the final attack frame has remained visible for its full frame duration. The 30-frame attack sheet keeps its original 30 FPS timing (about 1 second). If Rino's 0.92-second attack timer expires before the animation finishes, the ready timer holds at zero until the one-shot animation completes. This prevents the attack animation from being restarted before the arrow-release callback. The arrow's display length is 68px, about 21% larger than v0.1.0. The first in-editor Playtest should check the release point, scale, orientation, impact timing, and target movement.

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

The add-on flips Rino horizontally by default, centers the animated battler on the battlefield anchor, and preserves the shared center-bottom crop compensation. Skill animations are chosen directly from slots 1–3; no animation rotation is used. After the death sequence finishes, Rino fades out over 72 scene updates (~1.2 seconds). His current and pending formation cells remain reserved during the death sequence, then become available as the fade starts; Auto Battle is forced to re-plan immediately.

This add-on currently animates the ARCHER / Rino battle role only. Enemy battlers continue to use their existing database graphics; their animation support will need their own atlases and role-specific mapping. Version 0.5.3 no longer paints the solid rectangular backing plate behind Rino; the small ground-shadow marker remains on the transparent movement anchor.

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
- Compacts each used source atlas once using one shared pixels-to-screen scale established by the first (normally idle) atlas. All 30 frames and all nine action sheets retain that scale; only alpha-crop bounds and center-bottom anchor offsets vary. Compact cells preserve the scaled source-cell footprint so extended poses are not clipped. The 3240×3200 source is destroyed after conversion, and compact atlases are shared across actors.
- Skips sprite transform work when position, frame bounds, opacity, and life state are unchanged.
- Coalesces all actors waiting for the same atlas behind one load callback; prevents rapid hit events from restarting an in-progress one-shot.

## Core systems retained from 0.9.9.10

This branch is based on the confirmed 0.9.9.10 core. It retains the continuous 2D enemy field, enemy movement and collision avoidance, ally collision separation, unique ally-cell reservations, ranged firing-position rules, melee pursuit spacing, redesigned bottom party panel, top HUD, floating normal-enemy HP bars, dedicated boss HP bar, and the three-second manual Auto Battle override.

## Installation

See [docs/INSTALL.md](docs/INSTALL.md) for the exact plugin order, actor parameter values, and asset folder layout.

## Validation status

The updated `CC_Prototype.js` and `CC_DatabaseBridge.js` files pass JavaScript syntax compilation. Candidate 0.9.9.25 is **confirmed working in the user's RPG Maker MZ 1.8.0 project**: the black 84x6 ground line is gone from both ally sprite drawing paths, gold selection accents remain, and the translucent attack/threat range overlay at opacity 128 is visible over native battlebacks with Battle Grid OFF. Candidate 0.9.9.24's actor-animation backdrop remains transparent. No plugin order changes.

These are source-level checks, not a live RPG Maker MZ 1.8.0 Playtest. The user reports that the two 0.9.9.15 animation issues are fixed. Confirm the new 1.2-second death fade, delayed cell release, immediate Auto Battle re-planning, full-frame timing, pose anchoring, all three skill effects, per-slot cooldown indicators, Auto Skill behavior, and performance with multiple units in the local MZ project before treating 0.9.9.16 as confirmed.
