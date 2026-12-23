/*:
 * @target MZ
 * @plugindesc v0.3.5 Role-gated critical passive effects with DEF rating and safe migration (RPG Maker MZ 1.8.0).
 * @author OpenAI
 *
 * @help
 * CC_SkillProgression.js
 * ---------------------------------------------------------------------------
 * VERSION 0.3.5 - BUFF SKILL LEVEL PROGRESSION
 * - Critical specialization ranks only affect WARRIOR / ARCHER / MAGE.
 * - Ranks are retained when the Actor changes to KNIGHT / another role and
 *   reactivate if the Actor changes back to an eligible role.
 * - getPassiveRank accepts the resolved tactical-role fallback from the unit.
 * - Retains v0.3.1 passive-key normalization and v0.3.0 DEF / DMG RES migration.
 * - Existing v0.2.3 passive key "def" is migrated once to "dmgRes".
 * - New DEF rank starts at 0 and increases RPG Maker Actor param(3) by 1% per rank.
 * - DEF reduces direct damage through 1 / (1 + DEF / 300).
 * - DMG RES reduces direct damage by 1% per rank; Poison / Burn still bypass it.
 * - WARRIOR / ARCHER / MAGE gain CRIT RATE (+1 percentage point/rank) and
 *   CRIT DAMAGE (+0.02x/rank). KNIGHT does not receive those branches.
 * - HP, ATK and SPD retain their existing 1% per-rank effects.
 * - Change EXP -> Entire Party also grants the same EXP delta to assigned
 *   Database Bridge Actors that are not already members of the RPG Maker party.
 * - Actors already in $gameParty.allMembers() are excluded to prevent double EXP.
 * - Individual-Actor Change EXP commands and normal battle EXP rewards are unchanged.
 * - Retains the v0.2.1 role fallback and progression compatibility fixes.
 * - Earn 1 skill point for every new character level reached.
 * - All current class skills are available from character Level 1 at Skill Lv 1.
 * - Skill levels run from 1 to 5; each upgrade costs 1 skill point.
 * - Passive stat ranks run from 0 to 5; each rank costs 1 skill point.
 * - All progression data is stored on Game_Actor and persists in normal MZ saves.
 * - Skill ranks and passive ranks are saved independently for each Actor.
 *
 * CURRENT CUSTOM BATTLE SKILLS
 * - WARRIOR: Power Slash, Sword of Phoenix.
 * - KNIGHT: Guard.
 * - ARCHER: Concentration, Break Arrow, Arrow Rain.
 * - MAGE: Arcane Nova.
 *
 * SKILL UPGRADE EFFECT
 * - Direct-damage skills gain +10% of their base damage per skill level above 1.
 * - Concentration gains +10% relative potency to both buff magnitudes per level above 1; duration is unchanged.
 * - Guard reduces incoming damage by a further 5 percentage points per skill
 *   level above 1, to a maximum of 70% total Guard reduction at Skill Lv 5.
 *
 * PASSIVE STAT EFFECTS PER RANK
 * - HP: +1% maximum HP per rank.
 * - ATK: +1% basic attack damage and outgoing direct skill damage per rank.
 * - DEF: +1% RPG Maker Actor param(3) DEF rating per rank. Its damage factor is
 *   1 / (1 + DEF / 300), so each additional point has diminishing returns.
 * - DMG RES: -1% direct incoming damage per rank, applied after DEF. Poison /
 *   Burn ticks bypass DEF and DMG RES; Guard remains a separate mitigation layer.
 * - SPD: +1% basic-attack cadence per rank (shorter basic-attack interval).
 * - WARRIOR / ARCHER / MAGE only: CRIT RATE +1 percentage point and CRIT
 *   DAMAGE +0.02x multiplier per rank. KNIGHT does not receive these branches.
 *
 * SAVE MIGRATION v2
 * - The old v0.2.3 passive key "def" represented direct damage reduction.
 * - Its saved rank is moved once to "dmgRes"; the new "def" rating rank starts
 *   at 0. Existing DMG RES values are not overwritten.
 * - Skill Points, skill levels and other passive ranks are preserved. The
 *   migration is versioned and is not repeated after the save reaches schema 2.
 *
 * ALLOCATION UI
 * - Load CC_ProgressionUI.js after this plugin as optional plugin 12.
 * - Open a character's profile from the bottom party-card portrait, then
 *   select UPGRADE. All skill and passive purchases cost 1 point.
 * - There is no respec/refund in this version.
 *
 * EARLY SAVE INITIALIZATION
 * - Existing v0.1.0 skill-point balances are preserved.
 * - Saves that predate the skill / passive rank fields initialize missing
 *   current skills at Lv 1 and missing passive ranks at 0.
 * - No retroactive level points are granted. Existing v0.2.3 ranks use the
 *   schema-v2 DEF-to-DMG-RES migration described above.
 *
 * Target engine: RPG Maker MZ 1.8.0.
 * No third-party libraries or newer engine APIs are used.
 */
(() => {
    "use strict";

    const PLUGIN_NAME = "CC_SkillProgression";
    const VERSION = "0.3.5";
    const POINTS_PER_LEVEL = 1;
    const MAX_SKILL_LEVEL = 5;
    const MAX_PASSIVE_RANK = 5;
    const PASSIVE_SCHEMA_VERSION = 2;
    const SKILL_UPGRADE_COST = 1;
    const PASSIVE_UPGRADE_COST = 1;
    const SKILL_DAMAGE_PER_LEVEL = 0.10;
    const PASSIVE_STAT_PER_RANK_RATE = 0.01;
    const GUARD_BASE_REDUCTION_PERCENT = 50;
    const GUARD_REDUCTION_PER_LEVEL_PERCENT = 5;
    const GameActor = window.Game_Actor;

    const SKILLS_BY_ROLE = Object.freeze({
        WARRIOR: Object.freeze([
            Object.freeze({ key: "warriorPowerSlash", name: "POWER SLASH", kind: "damage" }),
            Object.freeze({ key: "warriorSwordOfPhoenix", name: "SWORD OF PHOENIX", kind: "damage" })
        ]),
        KNIGHT: Object.freeze([
            Object.freeze({ key: "knightGuard", name: "GUARD", kind: "guard" })
        ]),
        ARCHER: Object.freeze([
            Object.freeze({ key: "archerVolley", name: "CONCENTRATION", kind: "buff" }),
            Object.freeze({ key: "archerArrowStorm", name: "BREAK ARROW", kind: "damage" }),
            Object.freeze({ key: "archerPiercingShot", name: "ARROW RAIN", kind: "damage" })
        ]),
        MAGE: Object.freeze([
            Object.freeze({ key: "mageNova", name: "ARCANE NOVA", kind: "damage" })
        ])
    });

    const PASSIVE_DEFINITIONS = Object.freeze([
        Object.freeze({ key: "hp", name: "HP", perRankPercent: 1, perRankValue: 1, effectFormat: "percent", effectSign: "+", effectLabel: "Max HP", suffix: "% MAX HP" }),
        Object.freeze({ key: "atk", name: "ATK", perRankPercent: 1, perRankValue: 1, effectFormat: "percent", effectSign: "+", effectLabel: "basic / skill damage", suffix: "% DAMAGE" }),
        Object.freeze({ key: "def", name: "DEF", perRankPercent: 1, perRankValue: 1, effectFormat: "percent", effectSign: "+", effectLabel: "DEF rating", suffix: "% DEF RATING" }),
        Object.freeze({ key: "dmgRes", name: "DMG RES", perRankPercent: 1, perRankValue: 1, effectFormat: "percent", effectSign: "-", effectLabel: "direct damage taken", suffix: "% DIRECT DAMAGE REDUCTION" }),
        Object.freeze({ key: "spd", name: "SPD", perRankPercent: 1, perRankValue: 1, effectFormat: "percent", effectSign: "+", effectLabel: "attack cadence", suffix: "% ATTACK CADENCE" }),
        Object.freeze({ key: "critRate", name: "CRIT RATE", perRankPercent: 1, perRankValue: 1, effectFormat: "points", effectSign: "+", effectLabel: "critical chance", suffix: " PP CRIT CHANCE", roles: Object.freeze(["WARRIOR", "ARCHER", "MAGE"]) }),
        Object.freeze({ key: "critDamage", name: "CRIT DAMAGE", perRankPercent: 2, perRankValue: 0.02, effectFormat: "multiplier", effectSign: "+", effectLabel: "critical damage multiplier", suffix: "x CRIT MULTIPLIER", roles: Object.freeze(["WARRIOR", "ARCHER", "MAGE"]) })
    ]);

    function passiveDefinitionsForActor(actor, fallbackRole = "") {
        const role = actorRole(actor, fallbackRole);
        return PASSIVE_DEFINITIONS.filter(passive =>
            !passive.roles || passive.roles.includes(role)
        );
    }

    if (!GameActor || !GameActor.prototype) {
        console.error("[" + PLUGIN_NAME + "] Game_Actor is unavailable. Load this plugin through RPG Maker MZ Plugin Manager.");
        return;
    }

    const actorProto = GameActor.prototype;
    if (actorProto._ccSkillProgressionInstalled) {
        console.warn("[" + PLUGIN_NAME + "] Duplicate installation detected; the existing hooks were kept.");
        return;
    }

    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    const nonnegativeInteger = value => {
        const number = Number(value);
        return Number.isSafeInteger(number) && number >= 0 ? number : 0;
    };

    function actorLevel(actor) {
        if (!actor) return 1;
        let value = actor.level;
        if (typeof value === "function") value = value.call(actor);
        if (!Number.isFinite(Number(value))) value = actor._level;
        const level = Math.floor(Number(value));
        return Number.isFinite(level) && level >= 1 ? level : 1;
    }

    function actorRole(actor, fallbackRole = "") {
        if (!actor) return "";
        let rawClassId = actor._classId;
        if (!Number.isFinite(Number(rawClassId))) {
            rawClassId = typeof actor.classId === "function" ? actor.classId() : actor.classId;
        }
        const classId = Math.floor(Number(rawClassId) || 0);
        const classData = Array.isArray(window.$dataClasses) ? window.$dataClasses[classId] : null;
        const note = classData && typeof classData.note === "string" ? classData.note : "";
        const match = note.match(/<CCBattleRole\s*:\s*([A-Z0-9_]+)\s*>/i);
        const role = match ? String(match[1] || "").trim().toUpperCase() : "";
        if (Object.prototype.hasOwnProperty.call(SKILLS_BY_ROLE, role)) return role;

        // Database Bridge deliberately keeps the original prototype role if
        // an Actor's Class has no supported note tag. The progression menu
        // must use that same effective battle role rather than hiding skills.
        const fallback = String(fallbackRole || "").trim().toUpperCase();
        return Object.prototype.hasOwnProperty.call(SKILLS_BY_ROLE, fallback) ? fallback : "";
    }

    function ensureProgressionData(actor) {
        if (!actor) return null;

        actor._ccSkillProgressionPoints = nonnegativeInteger(actor._ccSkillProgressionPoints);
        actor._ccSkillProgressionLifetimeEarned = nonnegativeInteger(actor._ccSkillProgressionLifetimeEarned);

        const storedHighest = Number(actor._ccSkillProgressionHighestLevel);
        if (!Number.isSafeInteger(storedHighest) || storedHighest < 1) {
            // Existing saves begin at their current level; migration is not retroactive.
            actor._ccSkillProgressionHighestLevel = actorLevel(actor);
        }

        if (!actor._ccSkillProgressionSkillLevels ||
            typeof actor._ccSkillProgressionSkillLevels !== "object") {
            actor._ccSkillProgressionSkillLevels = {};
        }
        for (const role of Object.keys(SKILLS_BY_ROLE)) {
            for (const skill of SKILLS_BY_ROLE[role]) {
                const current = Number(actor._ccSkillProgressionSkillLevels[skill.key]);
                actor._ccSkillProgressionSkillLevels[skill.key] =
                    Number.isInteger(current) && current >= 1
                        ? Math.min(MAX_SKILL_LEVEL, current) : 1;
            }
        }

        if (!actor._ccSkillProgressionPassiveRanks ||
            typeof actor._ccSkillProgressionPassiveRanks !== "object") {
            actor._ccSkillProgressionPassiveRanks = {};
        }

        // v0.2.3 used the saved key "def" for direct-damage reduction.
        // Move that purchased rank to dmgRes once; the new DEF rating starts
        // at Rank 0. Existing dmgRes values (if present) are never overwritten.
        const passiveSchema = nonnegativeInteger(actor._ccSkillProgressionPassiveSchemaVersion);
        if (passiveSchema < PASSIVE_SCHEMA_VERSION) {
            const ranks = actor._ccSkillProgressionPassiveRanks;
            if (ranks.dmgRes === undefined && ranks.def !== undefined) {
                ranks.dmgRes = ranks.def;
            }
            ranks.def = 0;
            actor._ccSkillProgressionPassiveSchemaVersion = PASSIVE_SCHEMA_VERSION;
        }

        for (const passive of PASSIVE_DEFINITIONS) {
            actor._ccSkillProgressionPassiveRanks[passive.key] =
                clamp(nonnegativeInteger(actor._ccSkillProgressionPassiveRanks[passive.key]), 0, MAX_PASSIVE_RANK);
        }

        return {
            unspent: actor._ccSkillProgressionPoints,
            lifetimeEarned: actor._ccSkillProgressionLifetimeEarned,
            highestLevel: actor._ccSkillProgressionHighestLevel,
            skillLevels: actor._ccSkillProgressionSkillLevels,
            passiveRanks: actor._ccSkillProgressionPassiveRanks
        };
    }

    function findActor(actorId) {
        const id = Math.floor(Number(actorId) || 0);
        if (id <= 0 || !window.$gameActors || typeof window.$gameActors.actor !== "function") return null;
        return window.$gameActors.actor(id) || null;
    }

    function databaseBridgeActorIds() {
        const manager = window.PluginManager;
        if (!manager || typeof manager.parameters !== "function") return [];
        const params = manager.parameters("CC_DatabaseBridge") || {};
        const enabledValue = params.EnableDatabaseBridge;
        const enabled = enabledValue === undefined ||
            !/^(?:false|0|off|no)$/i.test(String(enabledValue).trim());
        if (!enabled) return [];

        const defaults = {
            WarriorActorId: 2,
            KnightActorId: 0,
            ArcherActorId: 1,
            MageActorId: 4
        };
        const ids = new Set();
        for (const key of Object.keys(defaults)) {
            const raw = params[key] === undefined ? defaults[key] : params[key];
            const id = Number(raw);
            if (Number.isSafeInteger(id) && id > 0) ids.add(id);
        }
        return Array.from(ids);
    }

    function isPartyWideExpCommand(params) {
        if (!Array.isArray(params) || params.length < 2) return false;

        const designationType = Number(params[0]) || 0;
        const selector = Number(params[1]) || 0;
        let actorId = selector;

        // MZ uses designation type 0 for a fixed Actor ID and 1 for a
        // variable containing the Actor ID. Actor ID 0 means Entire Party.
        if (designationType !== 0) {
            const variables = window.$gameVariables;
            if (!variables || typeof variables.value !== "function") return false;
            actorId = Number(variables.value(selector));
        }

        return Number.isFinite(actorId) && Math.floor(actorId) === 0;
    }

    function mirrorPartyExpToDatabaseActors(expDelta, showLevelUp) {
        if (!Number.isFinite(expDelta)) return 0;
        const party = window.$gameParty;
        const actors = window.$gameActors;
        if (!party || !actors || typeof actors.actor !== "function") return 0;

        const partyMembers = typeof party.allMembers === "function"
            ? party.allMembers()
            : (typeof party.members === "function" ? party.members() : []);
        const partyActorIds = new Set();
        for (const member of partyMembers || []) {
            if (!member) continue;
            const id = typeof member.actorId === "function"
                ? Number(member.actorId())
                : Number(member._actorId);
            if (Number.isSafeInteger(id) && id > 0) partyActorIds.add(id);
        }

        let applied = 0;
        for (const actorId of databaseBridgeActorIds()) {
            // MZ already handled these Actors in the original command.
            if (partyActorIds.has(actorId)) continue;

            const actor = actors.actor(actorId);
            if (!actor || typeof actor.currentExp !== "function" ||
                typeof actor.changeExp !== "function") continue;

            const currentExp = Number(actor.currentExp());
            if (!Number.isFinite(currentExp)) continue;
            actor.changeExp(currentExp + expDelta, showLevelUp);
            applied += 1;
        }
        return applied;
    }

    function skillLevelForActor(actor, skillKey) {
        const data = ensureProgressionData(actor);
        if (!data || !Object.prototype.hasOwnProperty.call(data.skillLevels, skillKey)) return 1;
        return clamp(nonnegativeInteger(data.skillLevels[skillKey]), 1, MAX_SKILL_LEVEL);
    }

    function normalizePassiveKey(value) {
        const normalized = String(value || "").toLowerCase().replace(/[^a-z]/g, "");
        const aliases = {
            hp: "hp",
            atk: "atk",
            def: "def",
            dmgres: "dmgRes",
            spd: "spd",
            critrate: "critRate",
            critdamage: "critDamage"
        };
        return aliases[normalized] || normalized;
    }

    function passiveRankForActor(actor, statKey, fallbackRole = "") {
        const key = normalizePassiveKey(statKey);
        const definition = PASSIVE_DEFINITIONS.find(passive => passive.key === key);
        const role = actorRole(actor, fallbackRole);
        // Role-specialization ranks are retained on the Actor's save but only
        // have a live effect while its current tactical role permits the branch.
        if (definition && definition.roles && !definition.roles.includes(role)) return 0;
        const data = ensureProgressionData(actor);
        if (!data || !Object.prototype.hasOwnProperty.call(data.passiveRanks, key)) return 0;
        return clamp(nonnegativeInteger(data.passiveRanks[key]), 0, MAX_PASSIVE_RANK);
    }

    function skillsForActor(actor, fallbackRole = "") {
        const role = actorRole(actor, fallbackRole);
        const entries = SKILLS_BY_ROLE[role] || [];
        return entries.map(skill => {
            const level = skillLevelForActor(actor, skill.key);
            return {
                key: skill.key,
                name: skill.name,
                kind: skill.kind,
                level,
                maxLevel: MAX_SKILL_LEVEL,
                cost: SKILL_UPGRADE_COST,
                bonusPercent: skill.kind === "damage" || skill.kind === "buff"
                    ? Math.round((level - 1) * SKILL_DAMAGE_PER_LEVEL * 100)
                    : Math.round((level - 1) * GUARD_REDUCTION_PER_LEVEL_PERCENT),
                bonusPerLevelPercent: Math.round(SKILL_DAMAGE_PER_LEVEL * 100),
                guardBaseReductionPercent: GUARD_BASE_REDUCTION_PERCENT,
                guardReductionPerLevelPercent: GUARD_REDUCTION_PER_LEVEL_PERCENT,
                bonusLabel: skill.kind === "guard" ? "EXTRA GUARD" :
                    (skill.kind === "buff" ? "BUFF POTENCY" : "DAMAGE")
            };
        });
    }

    function passivesForActor(actor, fallbackRole = "") {
        return passiveDefinitionsForActor(actor, fallbackRole).map(passive => {
            const rank = passiveRankForActor(actor, passive.key, fallbackRole);
            return {
                key: passive.key,
                name: passive.name,
                rank,
                maxRank: MAX_PASSIVE_RANK,
                cost: PASSIVE_UPGRADE_COST,
                perRankPercent: passive.perRankPercent,
                perRankValue: passive.perRankValue,
                totalPercent: rank * passive.perRankPercent,
                totalValue: rank * passive.perRankValue,
                effectFormat: passive.effectFormat,
                effectSign: passive.effectSign,
                effectLabel: passive.effectLabel,
                suffix: passive.suffix
            };
        });
    }

    function actorProgressionData(actor, fallbackRole = "") {
        const data = ensureProgressionData(actor);
        if (!data) return null;
        return {
            actorId: Number(actor.actorId && actor.actorId()) || 0,
            name: String(actor.name && actor.name() || ""),
            level: actorLevel(actor),
            role: actorRole(actor, fallbackRole),
            unspentSkillPoints: data.unspent,
            totalSkillPointsEarned: data.lifetimeEarned,
            highestLevelAwarded: data.highestLevel,
            pointsPerLevel: POINTS_PER_LEVEL,
            maxSkillLevel: MAX_SKILL_LEVEL,
            maxPassiveRank: MAX_PASSIVE_RANK,
            skillUpgradeCost: SKILL_UPGRADE_COST,
            passiveUpgradeCost: PASSIVE_UPGRADE_COST,
            skills: skillsForActor(actor, fallbackRole),
            passives: passivesForActor(actor, fallbackRole)
        };
    }

    function spendPoints(actor, amount) {
        const cost = Number(amount);
        if (!Number.isSafeInteger(cost) || cost <= 0) return false;
        const data = ensureProgressionData(actor);
        if (!data || data.unspent < cost) return false;
        actor._ccSkillProgressionPoints = data.unspent - cost;
        return true;
    }

    function upgradeSkill(actor, skillKey, fallbackRole = "") {
        if (!actor || typeof skillKey !== "string") return false;
        const role = actorRole(actor, fallbackRole);
        const definition = (SKILLS_BY_ROLE[role] || []).find(skill => skill.key === skillKey);
        if (!definition) return false;
        const current = skillLevelForActor(actor, skillKey);
        if (current >= MAX_SKILL_LEVEL || !spendPoints(actor, SKILL_UPGRADE_COST)) return false;
        actor._ccSkillProgressionSkillLevels[skillKey] = current + 1;
        return true;
    }

    function upgradePassive(actor, statKey, fallbackRole = "") {
        if (!actor || typeof statKey !== "string") return false;
        const key = normalizePassiveKey(statKey);
        const definition = passiveDefinitionsForActor(actor, fallbackRole)
            .find(passive => passive.key === key);
        if (!definition) return false;
        const current = passiveRankForActor(actor, key, fallbackRole);
        if (current >= MAX_PASSIVE_RANK || !spendPoints(actor, PASSIVE_UPGRADE_COST)) return false;
        actor._ccSkillProgressionPassiveRanks[key] = current + 1;
        return true;
    }

    function buffStatMultiplier(unit, stat) {
        const effects = unit && unit._ccBuffDebuffs ? unit._ccBuffDebuffs : {};
        const up = effects[stat + "_up"];
        const down = effects[stat + "_down"];
        const upRate = up && up.remaining > 0 ? Number(up.rate) || 0 : 0;
        const downRate = down && down.remaining > 0 ? Number(down.rate) || 0 : 0;
        if (stat === "def") return clamp(1 - upRate + downRate, 0.1, 3);
        if (stat === "spd") return clamp(1 + upRate - downRate, 0.25, 2);
        return clamp(1 + upRate - downRate, 0.1, 2.5);
    }

    function applyActorProgressionToUnit(scene, unit, actor) {
        if (!unit || !actor) return false;
        const data = ensureProgressionData(actor);
        if (!data) return false;

        if (!unit._ccSkillProgressionBaseStats) {
            const buffBase = unit._ccBuffDebuffBaseStats || {};
            const actorDefense = typeof actor.param === "function"
                ? Number(actor.param(3)) : Number(unit.def);
            unit._ccSkillProgressionBaseStats = {
                maxHp: Math.max(1, Number(unit.maxHp || unit.hp) || 1),
                damage: Math.max(1, Number.isFinite(Number(buffBase.damage))
                    ? Number(buffBase.damage) : (Number(unit.damage) || 1)),
                interval: Math.max(0.1, Number.isFinite(Number(buffBase.interval))
                    ? Number(buffBase.interval) : (Number(unit.interval) || 1)),
                defense: Math.max(0, Number.isFinite(actorDefense) ? actorDefense : 0)
            };
        }

        const base = unit._ccSkillProgressionBaseStats;
        if (!Number.isFinite(Number(base.defense))) {
            const actorDefense = typeof actor.param === "function"
                ? Number(actor.param(3)) : Number(unit.def);
            base.defense = Math.max(0, Number.isFinite(actorDefense) ? actorDefense : 0);
        }
        const oldMaxHp = Math.max(1, Number(unit.maxHp) || base.maxHp);
        const hpRatio = clamp((Number(unit.hp) || 0) / oldMaxHp, 0, 1);
        const hpRank = passiveRankForActor(actor, "hp");
        const atkRank = passiveRankForActor(actor, "atk");
        const defRank = passiveRankForActor(actor, "def");
        const spdRank = passiveRankForActor(actor, "spd");

        const newMaxHp = Math.max(1, Math.round(base.maxHp * (1 + hpRank * PASSIVE_STAT_PER_RANK_RATE)));
        unit.maxHp = newMaxHp;
        unit.hp = clamp(Math.round(newMaxHp * hpRatio), 0, newMaxHp);

        const newBaseDamage = Math.max(1, Math.round(base.damage * (1 + atkRank * PASSIVE_STAT_PER_RANK_RATE)));
        const newBaseDefense = Math.max(0, Math.round(base.defense * (1 + defRank * PASSIVE_STAT_PER_RANK_RATE)));
        const newBaseInterval = Math.max(0.1, base.interval / (1 + spdRank * PASSIVE_STAT_PER_RANK_RATE));
        // RPG Maker MZ param(3) is the Actor's database DEF value, including
        // the current Class / level / equipment calculations.
        unit.def = newBaseDefense;
        if (unit._ccBuffDebuffBaseStats) {
            unit._ccBuffDebuffBaseStats.damage = newBaseDamage;
            unit._ccBuffDebuffBaseStats.interval = newBaseInterval;
        }
        unit.damage = Math.max(1, Math.round(newBaseDamage * buffStatMultiplier(unit, "atk")));
        const oldInterval = Math.max(0.1, Number(unit.interval) || base.interval);
        const newInterval = Math.max(0.1, newBaseInterval / buffStatMultiplier(unit, "spd"));
        if (Number(unit.attackTimer) > 0) {
            const progress = clamp(Number(unit.attackTimer) / oldInterval, 0, 1);
            unit.attackTimer = progress * newInterval;
        }
        unit.interval = newInterval;

        unit.level = actorLevel(actor);
        unit.skillPoints = data.unspent;
        unit.skillPointsEarned = data.lifetimeEarned;
        unit._ccProgressionPassiveRanks = Object.assign({}, data.passiveRanks);
        return true;
    }

    actorProto.ccSkillPoints = function() {
        const data = ensureProgressionData(this);
        return data ? data.unspent : 0;
    };

    actorProto.ccSkillPointsEarned = function() {
        const data = ensureProgressionData(this);
        return data ? data.lifetimeEarned : 0;
    };

    actorProto.ccSpendSkillPoints = function(amount) {
        return spendPoints(this, amount);
    };

    actorProto.ccUpgradeSkill = function(skillKey) {
        return upgradeSkill(this, skillKey);
    };

    actorProto.ccUpgradePassive = function(statKey, fallbackRole = "") {
        return upgradePassive(this, statKey, fallbackRole);
    };

    const originalSetup = actorProto.setup;
    if (typeof originalSetup === "function") {
        actorProto.setup = function() {
            const result = originalSetup.apply(this, arguments);
            ensureProgressionData(this);
            return result;
        };
    }

    const originalLevelUp = actorProto.levelUp;
    if (typeof originalLevelUp !== "function") {
        console.error("[" + PLUGIN_NAME + "] Game_Actor.levelUp is unavailable; no skill points can be awarded.");
        return;
    }

    actorProto.levelUp = function() {
        ensureProgressionData(this);
        const result = originalLevelUp.apply(this, arguments);
        const newLevel = actorLevel(this);
        const highestLevel = nonnegativeInteger(this._ccSkillProgressionHighestLevel);
        const newlyReachedLevels = Math.max(0, newLevel - highestLevel);
        if (newlyReachedLevels > 0) {
            const award = newlyReachedLevels * POINTS_PER_LEVEL;
            this._ccSkillProgressionPoints += award;
            this._ccSkillProgressionLifetimeEarned += award;
            this._ccSkillProgressionHighestLevel = newLevel;
        }
        return result;
    };

    const GameInterpreter = window.Game_Interpreter;
    if (GameInterpreter && GameInterpreter.prototype &&
        typeof GameInterpreter.prototype.command315 === "function" &&
        !GameInterpreter.prototype._ccSkillProgressionPartyExpInstalled) {
        const interpreterProto = GameInterpreter.prototype;
        const originalCommand315 = interpreterProto.command315;
        interpreterProto.command315 = function(params) {
            const isPartyWide = isPartyWideExpCommand(params);
            const expDelta = isPartyWide && typeof this.operateValue === "function"
                ? Number(this.operateValue(params[2], params[3], params[4]))
                : NaN;

            // Let MZ process the actual party first. The mirror below handles
            // only configured battle Actors missing from that party.
            const result = originalCommand315.apply(this, arguments);
            if (isPartyWide && Number.isFinite(expDelta)) {
                mirrorPartyExpToDatabaseActors(expDelta, params[5]);
            }
            return result;
        };
        Object.defineProperty(interpreterProto, "_ccSkillProgressionPartyExpInstalled", {
            value: true,
            configurable: false,
            enumerable: false,
            writable: false
        });
    }

    Object.defineProperty(actorProto, "_ccSkillProgressionInstalled", {
        value: true,
        configurable: false,
        enumerable: false,
        writable: false
    });

    const SceneClass = window.Scene_CCPrototype;
    if (!SceneClass || !SceneClass.prototype) {
        console.error("[" + PLUGIN_NAME + "] Scene_CCPrototype is unavailable; Actor progression is active, but battle hooks were skipped.");
        return;
    }

    const sceneProto = SceneClass.prototype;
    if (typeof sceneProto.createPlayers === "function" &&
        !sceneProto._ccSkillProgressionUnitSyncInstalled) {
        const originalCreatePlayers = sceneProto.createPlayers;
        sceneProto.createPlayers = function() {
            const result = originalCreatePlayers.apply(this, arguments);
            for (const unit of this._players || []) {
                const actorId = Number(unit && unit.databaseActorId) || 0;
                const actor = findActor(actorId);
                if (actor) applyActorProgressionToUnit(this, unit, actor);
            }
            return result;
        };
        Object.defineProperty(sceneProto, "_ccSkillProgressionUnitSyncInstalled", {
            value: true,
            configurable: false,
            enumerable: false,
            writable: false
        });
    }

    if (typeof sceneProto.getSkillSlotConfig === "function" &&
        !sceneProto._ccSkillProgressionSkillConfigInstalled) {
        const originalGetSkillSlotConfig = sceneProto.getSkillSlotConfig;
        sceneProto.getSkillSlotConfig = function(unit, slotIndex) {
            const config = originalGetSkillSlotConfig.call(this, unit, slotIndex);
            if (!config || !unit || !unit.databaseActorId || !config.effect) return config;
            const actor = findActor(unit.databaseActorId);
            const level = skillLevelForActor(actor, config.effect);
            const scaled = Object.assign({}, config);
            scaled._ccSkillLevel = level;
            const baseDamage = Number.isFinite(Number(config.damage)) ? Number(config.damage) :
                (config.effect === "warriorPowerSlash" ? 52 :
                    (config.effect === "mageNova" ? 38 : null));
            if (baseDamage !== null) {
                const atkRank = passiveRankForActor(actor, "atk");
                const skillMultiplier = 1 + (level - 1) * SKILL_DAMAGE_PER_LEVEL;
                const passiveAtkMultiplier = 1 + atkRank * PASSIVE_STAT_PER_RANK_RATE;
                scaled.damage = Math.round(baseDamage * skillMultiplier * passiveAtkMultiplier);
            }
            return scaled;
        };
        Object.defineProperty(sceneProto, "_ccSkillProgressionSkillConfigInstalled", {
            value: true,
            configurable: false,
            enumerable: false,
            writable: false
        });
    }

    if (typeof sceneProto.skillPreviewSummary === "function" &&
        !sceneProto._ccSkillProgressionPreviewInstalled) {
        const originalPreview = sceneProto.skillPreviewSummary;
        sceneProto.skillPreviewSummary = function(unit, config, slotIndex) {
            const summary = originalPreview.call(this, unit, config, slotIndex);
            if (!summary || !unit || !config) return summary;
            if (config.effect === "warriorPowerSlash" && Number.isFinite(Number(config.damage))) {
                const target = this.currentSkillTarget(unit, config);
                summary.result = target
                    ? "ESTIMATED DAMAGE: " + config.damage + " · " + target.name
                    : "NO VALID ENEMY IN RANGE";
            } else if (config.effect === "knightGuard") {
                const guardPercent = GUARD_BASE_REDUCTION_PERCENT +
                    (Math.max(1, Number(config._ccSkillLevel) || 1) - 1) * GUARD_REDUCTION_PER_LEVEL_PERCENT;
                summary.result = guardPercent + "% LESS DAMAGE · ROW ALLIES · 5s";
            } else if (config.effect === "mageNova" && Number.isFinite(Number(config.damage))) {
                const primary = this.currentSkillTarget(unit, config);
                const targets = primary ? this._enemies.filter(enemy => enemy.active && enemy.alive &&
                    !enemy.isEntering && this.enemyAreaDistance(enemy, primary) <= 125) : [];
                summary.result = targets.length
                    ? config.damage + " DAMAGE × " + targets.length + " ENEMY(IES)"
                    : "NO ENEMIES IN AREA";
            }
            return summary;
        };
        Object.defineProperty(sceneProto, "_ccSkillProgressionPreviewInstalled", {
            value: true,
            configurable: false,
            enumerable: false,
            writable: false
        });
    }

    if (typeof sceneProto.activateSkill === "function" &&
        !sceneProto._ccSkillProgressionGuardInstalled) {
        const originalActivateSkill = sceneProto.activateSkill;
        sceneProto.activateSkill = function(unit, chosenTarget, skillSlot) {
            const config = unit && typeof this.getSkillSlotConfig === "function"
                ? this.getSkillSlotConfig(unit, Number.isInteger(skillSlot) ? skillSlot : 0) : null;
            const result = originalActivateSkill.apply(this, arguments);
            if (result && unit && config && config.effect === "knightGuard") {
                const actor = findActor(unit.databaseActorId);
                const level = skillLevelForActor(actor, "knightGuard");
                for (const ally of this._players || []) {
                    if (ally && ally.alive && ally.lane === unit.lane && ally.guardTimer > 0) {
                        ally._ccProgressionGuardSkillLevel = level;
                    }
                }
            }
            return result;
        };
        Object.defineProperty(sceneProto, "_ccSkillProgressionGuardInstalled", {
            value: true,
            configurable: false,
            enumerable: false,
            writable: false
        });
    }

    if (typeof sceneProto.damagePlayer === "function" &&
        !sceneProto._ccSkillProgressionDefenseInstalled) {
        const originalDamagePlayer = sceneProto.damagePlayer;
        sceneProto.damagePlayer = function(player, amount) {
            if (!player || !player.alive) return originalDamagePlayer.call(this, player, amount);
            let adjusted = Number(amount);
            if (!Number.isFinite(adjusted) || adjusted <= 0) {
                return originalDamagePlayer.call(this, player, amount);
            }

            const popupType = this._ccDamagePopupContext && this._ccDamagePopupContext.type;
            const actor = findActor(player.databaseActorId);
            if (popupType !== "status") {
                // Actual DEF is sourced from RPG Maker's database Actor
                // parameter 3 and follows a diminishing-return curve.
                const defenseRating = Math.max(0, Number(player.def) || 0);
                const defenseFactor = 1 / (1 + defenseRating / 300);
                const dmgResRank = actor ? passiveRankForActor(actor, "dmgRes") : 0;
                adjusted *= defenseFactor * (1 - dmgResRank * PASSIVE_STAT_PER_RANK_RATE);
            }

            if (Number(player.guardTimer) > 0) {
                const guardLevel = clamp(nonnegativeInteger(player._ccProgressionGuardSkillLevel) || 1, 1, MAX_SKILL_LEVEL);
                const guardReductionPercent = GUARD_BASE_REDUCTION_PERCENT +
                    (guardLevel - 1) * GUARD_REDUCTION_PER_LEVEL_PERCENT;
                const desiredDamageRate = Math.max(0.30, 1 - guardReductionPercent / 100);
                // The existing core applies 50% Guard reduction. Compensate
                // before it so upgraded Guard resolves to the configured rate.
                adjusted *= desiredDamageRate / 0.50;
            }
            return originalDamagePlayer.call(this, player, adjusted);
        };
        Object.defineProperty(sceneProto, "_ccSkillProgressionDefenseInstalled", {
            value: true,
            configurable: false,
            enumerable: false,
            writable: false
        });
    }

    window.CC_SkillProgression = Object.freeze({
        version: VERSION,
        passiveSchemaVersion: PASSIVE_SCHEMA_VERSION,
        pointsPerLevel: POINTS_PER_LEVEL,
        maxSkillLevel: MAX_SKILL_LEVEL,
        maxPassiveRank: MAX_PASSIVE_RANK,
        skillUpgradeCost: SKILL_UPGRADE_COST,
        passiveUpgradeCost: PASSIVE_UPGRADE_COST,
        getActorData(actorId, fallbackRole = "") {
            return actorProgressionData(findActor(actorId), fallbackRole);
        },
        getSkillLevel(actorId, skillKey) {
            return skillLevelForActor(findActor(actorId), String(skillKey || ""));
        },
        getPassiveRank(actorId, statKey, fallbackRole = "") {
            return passiveRankForActor(findActor(actorId), normalizePassiveKey(statKey), fallbackRole);
        },
        spend(actorId, amount) {
            return spendPoints(findActor(actorId), amount);
        },
        upgradeSkill(actorId, skillKey, fallbackRole = "") {
            return upgradeSkill(findActor(actorId), skillKey, fallbackRole);
        },
        upgradePassive(actorId, statKey, fallbackRole = "") {
            return upgradePassive(findActor(actorId), normalizePassiveKey(statKey), fallbackRole);
        },
        syncUnit(scene, unit) {
            const actor = unit && findActor(unit.databaseActorId);
            const result = applyActorProgressionToUnit(scene, unit, actor);
            if (result && scene && typeof scene.refreshUnitSprite === "function" && unit.sprite) {
                scene.refreshUnitSprite(unit, true);
            }
            return result;
        }
    });

    console.info("[" + PLUGIN_NAME + "] Installed v" + VERSION +
        ". Includes one-time legacy DEF→DMG RES migration, database DEF rating, and role-gated critical passives.");
})();