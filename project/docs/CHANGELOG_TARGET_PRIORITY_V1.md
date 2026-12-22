# Target Priority v1 — changelog

## 2026-12-23 — Source candidate
- `CC_Prototype.js` v0.9.9.97 centralizes ally target priority: greatest leading edge toward the base first, then body distance and stable enemy-array order.
- Ordinary automatic attacks and Actor-owned primary skill acquisition use frontmost valid-enemy selection while preserving strike-range, manual-focus and queued-target guards.
- Balanced Auto Battle melee pursuit uses the same frontmost rule. Aggressive retains boss / special-threat / execute scoring.
- Enemy basic target acquisition prioritizes allied formation column (front, middle, rear), then body distance and stable party-array order.
- Boss invasion priority remains above formation rank. Target hysteresis applies only within the same priority tier.
- `CC_BattleSkillDefinitions.js` v0.2.5 accepts the new mode and retains legacy compatibility.
- `CC_ActorSkillExecution.js` v0.5.0 accepts the new primary-target mode.
- Skills 161, 163, 164 and 167 use the frontmost mode; self skills 162 / 168 are unchanged.

No change to formulas, range, effect geometry, Mana, cooldown, animation, projectile, saves, Actor Notes, plugin order or Plugin Manager parameters. Manual focus, queued locks and Arrow Rain's all-valid-enemies set remain intact.

Validation: JavaScript syntax PASS (3 plugins); JSON parse PASS; focused target-priority assertions PASS (8/8). User-confirmed actual RPG Maker MZ 1.8.0 playtest PASS on 2026-12-23. Individual checklist cases remain unchecked because only the overall feature result was reported.
