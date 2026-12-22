# Leader Skill v1 — Party Leader Passive

**Target:** RPG Maker MZ 1.8.0 · 1280×720 · active branch `feature/rpgmaker-class-role-integration`  
**Candidate:** optional plugin `CC_LeaderSkill.js` v0.1.1, appended as plugin #19

## Design

The first Actor returned by RPG Maker's `$gameParty.battleMembers()` is the one and only leader for that custom battle. This uses the existing native Party Order and does not add a separate selection screen.

Only the first member's Leader Skill activates. The Actor must also be deployed as a mapped unit in the custom battle. If the first member has no Leader Skill or is not deployed, no Leader Skill applies; the system never silently chooses the second member. A battle has at most one active Leader Skill.

## Initial Leader Skills

| Leader | Skill | Effect |
|---|---|---|
| Rino / Actor 1 | Sharpshooter's Resolve | All allied units deal +5% damage |
| Priscilla / Actor 2 | Vanguard's Resolve | All allied units take 5% less damage |

Definitions live in `data/CC_LeaderSkillDefinitions.json`, keyed by stable RPG Maker Actor ID. No native RPG Maker Skill record or Actor Note tag is required.

## Effect rules

- Party ATK increases damage from allied basic attacks and active skills, including delayed projectile impacts.
- Party damage reduction applies to damage routed through the custom battle's `damagePlayer()` path for deployed allies.
- Both effects apply to every deployed ally, not only the leader.
- Effects multiply with existing ATK / DEF buffs, Critical, Skill Chain and Guard through the normal damage pipeline. They do not replace or rewrite those systems.
- Leader Skills require no Mana, cooldown, skill slot, skill rank or battle-start passive assignment.
- The active Leader Skill is announced in the existing battlefield status message area and remains visible in a compact HUD badge beside the boss HP bar. The badge shows the leader's database face portrait, name, Leader Skill name and party effect.
- A persistent Leader Skill entry in the native Party / formation menu is planned for a later UI pass; it is not part of this battle-HUD update.

## Technical boundary

Plugin #19 loads after existing plugins #1–#18 and wraps the resolved `Scene_CCPrototype.createPlayers()`, `damageEnemy()` and `damagePlayer()` methods. Its v0.1.1 HUD is created after Database Bridge has bound Actor face metadata, so it reuses the current faceName / faceIndex without changing database records. Because it is last in the existing plugin order, it can apply the party multiplier around both formula-based damage and legacy damage without changing the existing formula or executor plugins.

There is no save migration, Plugin Manager parameter, Actor database edit, Actor Note edit, active skill edit or plugin reordering. Existing plugins #1–#18 remain in place. The Party / formation menu display remains future work.

## Battle HUD layout

The persistent badge is 320×50px at the upper-right strip (x is right-aligned with a reserved gap for the optional FPS badge; y defaults to 58px). It is placed to the right of the boss HP bar where the 1280×720 layout allows. It does not use the bottom party cards, which retain all three active skill buttons. If the expected database face cannot be loaded, the badge keeps a first-letter fallback.

## Future UI work

- Add the same Leader Skill identity and effect to the native Party / formation menu, so players can inspect it outside battle.
- Keep the battle HUD and party-menu presentations sourced from the same Leader Skill definition; do not duplicate effect values.

## Validation

JavaScript syntax passes. The exact-source harness passes 32/32 assertions for first-member leader selection, party-order switching, party-wide attack scaling on formula and non-formula damage, incoming damage reduction, non-party source / target isolation, no second-member fallback and formula-context restoration. Actual RPG Maker MZ 1.8.0 playtest is pending.
