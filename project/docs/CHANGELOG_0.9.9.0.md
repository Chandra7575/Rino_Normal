# Battle HUD and ally panel redesign

**Core:** CC_Prototype.js v0.9.9.0  
**Character info:** CC_CharacterInfo.js v0.4.25  
**Database bridge:** CC_DatabaseBridge.js v0.8.9  
**Actor animation:** CC_ActorAnimation.js v0.1.9  
**Target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720 (16:9)  
**Branch:** `feature/free-enemy-movement`

## Layout

- Compact top HUD displays Base HP, wave progress, remaining enemies and current mana.
- Auto Mode, Auto Battle, Auto Skill and Exit controls are moved into the top HUD area.
- Boss HP is displayed in a dedicated top-center bar. Bosses do not receive a separate floating HP bar.
- Battlefield space is reserved for combat. Ally name/HP/status panels are removed from battlefield actor anchors.
- Ally visuals are centered on their formation anchors. The animated Archer add-on is centered horizontally as well.
- A one-row bottom party panel reserves six ally positions. Each occupied card displays portrait, name, class, HP, HP bar, active status markers and three skill slots.
- Empty positions remain visible as future party slots.
- Every normal enemy receives a compact floating HP bar above its sprite only after taking damage or when selected / manually focused, including enemies without a database battler graphic. The bar follows the actual enemy anchor and does not affect movement or collision.

## Ally profiles and skills

- Tapping an ally portrait in the bottom panel opens the character profile. Tapping a battlefield ally no longer opens the profile; battlefield selection, manual focus and dragging remain separate.
- Each ally card reserves three skill slots. The existing class skill is in slot 1. Slots 2 and 3 remain placeholders until their skill effects are implemented; no fake skills are activated.
- The skill-slot presentation accepts future per-unit `skillSlots` / `skills` data, including passive configs.
- Passive configs are labeled PASSIVE / ALWAYS ON, show their description on hold, and cannot be manually activated.
- Active skill cost and cooldown are displayed from the skill config. The current class skills retain their existing one-mana costs and effects.
- Short tap uses the existing active-skill flow. Holding a slot for about 0.45 seconds displays a short description, estimated damage/effect, mana cost and cooldown. Releasing after a preview closes it without activating the skill or spending mana.
- Preview descriptions wrap within the compact popup.

## Performance considerations

- Ally-card, skill-state, top-HUD, boss-HUD and enemy-HP bitmaps use signature checks and redraw only when displayed data changes.
- Portraits, database battlers and animation frames use RPG Maker MZ's existing ImageManager cache.
- Enemy HP bars are separate lightweight sprites; they do not alter enemy collision, targeting or movement.
- The ally panel is created once with six reusable cards and eighteen skill hit areas. Skill buttons are only scanned on pointer interaction.
- Existing battle simulation, 2D enemy movement, collision separation, ranged attack behavior and 48px melee vertical tolerance remain unchanged.

## Validation

- All nine plugin JavaScript files pass syntax compilation.
- Static checks confirm six party cards, 18 skill hit areas, three skill slots per card, portrait-only profile opening, 0.45-second skill preview, no activation on preview release, centered Archer animation offset, floating normal-enemy HP visibility rules and separate boss HUD.
- The existing v0.9.8.1 build is preserved unchanged at `backup/pre-next-change-v0.9.8.1`.
- The earlier v0.9.7.9 baseline remains at `backup/pre-free-enemy-movement-v0.9.7.9`.
- This GitHub repository contains a plugin-source snapshot, not the complete runnable RPG Maker game project. A visual Playtest in the user's MZ 1.8.0 project is still required to confirm layout fit, touch hit areas, battler centering, sprite layering and performance on the target PC / Android devices.
