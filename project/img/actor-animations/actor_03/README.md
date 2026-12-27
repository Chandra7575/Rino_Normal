# Shizuru / Actor 3 animation atlases

**Profile:** `shizuru`  
**Database identity:** RPG Maker Actor ID 3  
**Combat archetype:** KNIGHT (Tank)  
**Runtime:** `CC_ActorAnimation.js` v0.9.1.13, manifest schema v2

Install this complete folder at `img/actor-animations/actor_03/`. Keep every PNG filename unchanged.

| Animation | Atlas | Playback |
|---|---|---|
| Idle | `actor_03_idle.png` | All 30 cells, loop at 10 FPS |
| Run | `actor_03_run.png` | All 30 cells, loop at 20 FPS |
| Normal attack | `actor_03_attack.png` | All 30 cells, one-shot at 30 FPS |
| Skill slot 1 | `actor_03_skill0.png` | All 30 cells, one-shot at 20 FPS |
| Skill slot 2 | `actor_03_skill1.png` | All 30 cells, one-shot at 20 FPS |
| Skill slot 3 | `actor_03_skill2.png` | All 30 cells, one-shot at 20 FPS |
| Taking damage | `actor_03_damage.png` | All 30 cells, one-shot at 20 FPS |
| Death / downed | `actor_03_die.png` | All 30 cells, one-shot at 15 FPS; holds final pose |
| Victory result | `actor_03_result.png` | All 30 cells, one-shot at 20 FPS; holds final frame |

## Atlas dimensions

Eight sheets are **3240×3200**, arranged as 6 columns × 5 rows with 540×640 cells. The Slot 3 sheet `actor_03_skill2.png` is **5790×3200**, arranged as 6 columns × 5 rows with 965×640 cells. This width is declared in `data/CC_AnimationProfiles.json` under:

```json
"sheetCellWidths": {
  "actor_03_skill2": 965
}
```

The renderer keeps the normal 540×640 default for every other profile sheet. The 965px width is not a resize or crop: the original wider cells are read and compacted as authored.

## Profile alignment

- Source facing for attack / skill art: left; default battle facing: right.
- Idle source faces right and is displayed left; run source faces right and follows horizontal movement.
- Ground pivot: normalized (0.5, 0.59375), equivalent to (270, 380) on standard sheets and (482.5, 380) on Slot 3.
- Initial visual offset: X = 0px / bottom = 0px.
- Grounding: perFrame for all states.
- Display bounds: 172×150; the idle atlas establishes Shizuru's scale for every action sheet.

The initial pivot and neutral offset are source-based starting values. Confirm the visible foot contact, scale, facing and alignment in RPG Maker MZ 1.8.0 before tuning them.

## Separate database portrait / walking graphic

The uploaded folder contains battle animation atlases only; it does not include a face portrait or the small RPG Maker character-sheet graphic. Actor 3 therefore retains its existing database `faceName: Actor1` and `characterName: Actor1` settings for now. Replace those database graphics separately when Shizuru's portrait and map / party-card character sheet are ready. This does not affect the custom battlefield animation profile.

## Installation / Actor mapping

1. Copy `actor_03/` into the game's `img/actor-animations/` folder.
2. Copy the updated `data/CC_AnimationProfiles.json` and `js/plugins/CC_ActorAnimation.js`.
3. Assign `KnightActorId = 3` in the saved Plugin Manager settings for `CC_DatabaseBridge`. Existing saved parameters may retain the older value 0.
4. Actor 3 uses database Class ID 4 (Knight), whose Class Note provides the KNIGHT combat archetype.
5. Enable `CC_ActorAnimation` as optional plugin 9, after `CC_BuffDebuff`. No plugin-order change is required.

Shizuru's approved skills (Saint Heal, Protection and Sacred Punish) are not assigned or implemented by this animation-only integration. The three sheets are mapped to the three existing slots so they can be wired when the skill definitions are ready.

## Basic-attack reach

Shizuru / KNIGHT uses a **42px body-gap basic-strike limit**, matching Saren's WARRIOR strike value. Her existing **180px range** remains the engagement / pursuit planning radius; it is not the distance at which basic attacks can connect. Actor 3 carries `<CCBattleAttackRange:42>` in its database Note field. This can be changed to tune her actual strike distance without changing pursuit positioning. KNIGHT does not inherit Saren's WARRIOR-only front-side interception restriction.

**MZ playtest required:** idle, run, normal attack, all three skill clips, taking damage, death, victory, Slot 3 no-clipping, unchanged display scale and correct facing.
