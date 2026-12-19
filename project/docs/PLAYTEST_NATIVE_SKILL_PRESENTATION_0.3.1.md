# Playtest — Native RPG Maker Skill Presentation v0.3.1

**Engine:** RPG Maker MZ 1.8.0  
**Status:** Awaiting actual MZ Playtest

## Installation

Replace only these files from the active development branch:

| Position | Plugin | Version |
|---:|---|---:|
| #1 | `CC_Prototype.js` | v0.9.9.76 |
| #18 | `CC_ActorSkillExecution.js` | v0.3.1 |

Keep plugins #2–#17, plugin order, plugin parameters, database Actor / Class mappings, Actor skill-slot Notes, `CC_BattleSkillDefinitions.json`, animation profiles / atlases, and all other assets unchanged. No new plugin is required.

The party-aware Change Party Member integration from v0.9.9.75 is retained in v0.9.9.76.

## Local database setup — Skill ID 162

Open **Database → Skills → Concentration (Skill ID 162)**:

- Set the desired native RPG Maker Skill **Name**.
- Set the desired native Skill **Description**.
- Set its native **Animation** dropdown to the animation you want to test. **None** means no database animation; the existing Reid Actor skill atlas still plays.
- Preserve Skill ID 162 and Note tag `<CCBattleSkill:archerVolley>`.

No specific local animation ID is assumed by this repository because the local database file is not included in the source snapshot.

## F8 metadata check

Run this while the prototype battle is active:

```js
const scene = SceneManager._scene;
const reid = scene._players.find(unit => unit.databaseActorId === 1);
const config = scene.getSkillSlotConfig(reid, 0);

({
  pluginVersion: CC_ActorSkillExecution.version,
  ready: CC_ActorSkillExecution.isReady(),
  diagnostics: CC_ActorSkillExecution.diagnostics(),
  skill: {
    id: config && config.skillId,
    name: config && config.name,
    shortName: config && config.shortName,
    description: config && config.description,
    iconIndex: config && config.iconIndex,
    databaseAnimationId: config && config.databaseAnimationId
  },
  databaseSkill: $dataSkills[162]
});
```

Expected:
- `pluginVersion: "0.3.1"`
- `ready: true`
- `diagnostics().nativeSkillAnimationHookInstalled: true`
- `diagnostics().nativePresentationMode: "databaseSkillNameDescriptionIconAndAnimation"`
- `diagnostics().issues: []`
- `skill.name` and `skill.shortName` match `$dataSkills[162].name`
- `skill.description` matches `$dataSkills[162].description`
- `skill.iconIndex` matches `$dataSkills[162].iconIndex`
- `skill.databaseAnimationId` matches `$dataSkills[162].animationId`

## Required visual / battle checks

1. Run a Reid-only battle using the native **Change Party Member** event commands.
2. Confirm the slot 1 button displays the actual database name (it may be shortened to fit its compact button).
3. Hold the skill button to open the existing preview. Confirm its heading and description use the native Skill record.
4. Put at least two eligible enemies inside Reid's strike range. Activate slot 1 / Concentration.
5. Confirm Reid plays the existing Actor 1 slot-1 skill atlas animation.
6. Confirm the native RPG Maker animation selected in Skill ID 162 appears on every enemy affected by that cast. The native effect should be centred on the enemy target sprites, not on Reid.
7. Repeat with a valid manual focus target. Confirm the current manual-focus policy remains unchanged; if it restricts Concentration to one enemy, the native animation should target only that enemy.
8. Check that the status message / activation feedback uses the native Skill name, not the hardcoded word `VOLLEY`.
9. Confirm existing damage, Poison chance, damage popups, enemy death, Mana cost (1), and cooldown (8 seconds) remain unchanged.
10. Temporarily set Skill 162's native Animation field to **None** and retest. The native target effect should be absent; Reid's existing Actor skill atlas should still play.
11. Restore the chosen native Animation after the test.
12. Test a Skill ID with a legacy cell-based animation if available; both MZ Effekseer and MV-cell animation paths should be accepted.
13. Test a failed activation (no valid target / insufficient Mana / cooldown) and confirm no native animation plays.
14. Repeat one normal battle and one boss battle. Check for animation sprites left behind after skill completion or after leaving the scene.

## Preserved behavior / boundaries

- Concentration remains AoE with the existing manual-focus restriction, current 26 base damage per hit, Mana 1, 8-second cooldown, and existing Poison status integration.
- This does not migrate Concentration's multi-effect damage + Poison definition into the generic effect executor. Its tactical effect path remains the existing legacy-compatible implementation for this pilot.
- No changes to progression rank calculation, Skill Chain, Critical, damage popup, party membership, movement, targeting or save data are intended.
- The Actor skill atlas and native target animation are separate presentation layers; both should be visible on a successful cast.

## Result record

Do not mark the native presentation pilot MZ-confirmed until the user reports the actual RPG Maker MZ 1.8.0 result. Record any F8 diagnostics and the configured Skill ID 162 Animation value separately from source-level assertions.
