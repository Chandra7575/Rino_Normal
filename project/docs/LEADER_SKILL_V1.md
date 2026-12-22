# Leader Skill v1 — Party Leader Passive

**Target:** RPG Maker MZ 1.8.0 · 1280×720 · active branch `feature/rpgmaker-class-role-integration`  
**Candidate:** `CC_Prototype.js` v0.9.9.98 plus optional plugin `CC_LeaderSkill.js` v0.1.2 at plugin #19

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
- The active Leader Skill is announced in the existing temporary status message and remains visible in a second row of the existing top HUD, directly beneath that message. It shows the leader's database face portrait, name, Leader Skill name and party effect.
- The indicator is not a separate battlefield sprite and does not overlap the boss HP bar, enemy field or bottom party cards.
- A persistent Leader Skill entry in the native Party / formation menu is planned for a later UI pass; it is not part of this HUD relocation.

## Technical boundary

Plugin #19 loads after existing plugins #1–#18 and wraps the resolved `Scene_CCPrototype.createPlayers()`, `damageEnemy()` and `damagePlayer()` methods. It exposes the active leader's identity and face metadata on the battle scene. Core plugin #1 v0.9.9.98 reads that state while refreshing the existing top HUD and draws the second row after Database Bridge has bound Actor faceName / faceIndex. The leader indicator therefore uses the existing HUD bitmap rather than allocating a separate battlefield sprite. Because plugin #19 remains last in the existing plugin order, it continues to apply the party multiplier around formula-based and legacy damage.

There is no save migration, Plugin Manager parameter, Actor database edit, Actor Note edit, active skill edit or plugin reordering. Existing plugins #1–#18 remain in place. The Party / formation menu display remains future work.

## Battle HUD layout

The Leader Skill line is integrated into the right-hand area of the existing 54px top HUD. The temporary battle status occupies the first row; a thin separator and the Leader Skill row sit beneath it. A small 18×18px face crop appears at the left of that row, followed by leader name, skill name and effect text. The first-letter fallback remains visible until the database face loads. No independent sprite is positioned over the battlefield.

## Future UI work

- Add the same Leader Skill identity and effect to the native Party / formation menu, so players can inspect it outside battle.
- Keep the battle HUD and party-menu presentations sourced from the same Leader Skill definition; do not duplicate effect values.

## Validation

JavaScript syntax passes for `CC_Prototype.js` v0.9.9.98 and `CC_LeaderSkill.js` v0.1.2. The extracted top-HUD method harness passes 8/8 assertions for status / leader row separation, portrait placement, cached redraw, and hiding the row when no Leader Skill is active. The underlying party effects and revised integrated top-HUD location were user-confirmed in RPG Maker MZ 1.8.0 on 2026-12-23; the user reported that the revised placement looks good. The Party / formation menu display remains future work.
