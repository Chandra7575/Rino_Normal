# Playtest — Saint Heal preview and runtime diagnostics 0.8.1

**Target:** RPG Maker MZ 1.8.0  
**Status:** Source candidate; local MZ runtime issue still needs verification.

## Replace

- [ ] Replace `CC_Prototype.js` with v0.9.9.123 at plugin #1.
- [ ] Confirm `CC_DamagePopup.js` v0.7.4 at plugin #4; its runtime descriptor should report v0.7.4 and include the `heal` type.
- [ ] Confirm #8 `CC_BuffDebuff.js` v0.9.3.8 and #17 / #18 `CC_BattleSkillDefinitions.js` v0.3.3 / `CC_ActorSkillExecution.js` v0.5.9.
- [ ] Keep plugin positions and the two data files from Saint Heal 0.8.0 unchanged.

## Preview and activation

- [ ] With an injured ally, long-press Shizuru Slot 1. Preview shows `EXPECTED HEAL: N HP · Ally`.
- [ ] With all allies at Max HP, preview shows `NO ALLY NEEDS HEALING`.
- [ ] With an injured ally and at least 1 Mana, activate Saint Heal. Confirm the lowest-HP-percentage ally receives the expected recovery.
- [ ] Confirm Mana decreases by 1 and Slot 1 cooldown starts at 10 seconds.
- [ ] Confirm a subdued green HEAL popup shows the actual HP restored.
- [ ] Confirm recovery caps at Max HP and cannot revive.
- [ ] Confirm the existing Saint Heal caster / recipient VFX still plays at the existing frames and brightness.

## Runtime diagnostic if the cast still fails

Run this in the RPG Maker MZ developer console during battle and copy the returned object:

```js
(() => {
  const s = SceneManager._scene;
  const u = s && Array.isArray(s._players)
    ? s._players.find(x => Number(x && x.databaseActorId) === 3)
    : null;
  const c = s && u && typeof s.getSkillSlotConfig === "function"
    ? s.getSkillSlotConfig(u, 0) : null;
  const t = s && u && c && typeof s.currentSkillTarget === "function"
    ? s.currentSkillTarget(u, c) : null;
  const a = window.CC_BuffDebuff;
  return {
    executorVersion: window.CC_ActorSkillExecution && window.CC_ActorSkillExecution.version,
    executorReady: !!(window.CC_ActorSkillExecution && window.CC_ActorSkillExecution.isReady()),
    definitions: window.CC_BattleSkillDefinitions && window.CC_BattleSkillDefinitions.diagnostics(),
    popup: window.CC_DamagePopup || null,
    skill: c ? {
      skillId: c.skillId, cost: c.cost, cooldown: c.cooldown,
      actorOwnedDefinition: c.actorOwnedDefinition,
      effectTypes: (c.effects || []).map(e => e && e.type)
    } : null,
    healApi: !!(s && typeof s.healPlayer === "function"),
    effectiveAtkApi: !!(a && typeof a.getEffectiveActorAttack === "function"),
    shizuruEffectiveAtk: u && a && a.getEffectiveActorAttack
      ? a.getEffectiveActorAttack(u) : null,
    target: t ? {
      name: t.name, hp: t.hp, maxHp: t.maxHp, alive: t.alive
    } : null,
    mana: s && s._mana
  };
})()
```

Also copy the complete console error object from a failed cast. Do not mark MZ acceptance until activation, HP, Mana, cooldown, popup and VFX have been checked.
