# Backups for Saren's frame-12 attack timing and target-side art lunge (CC_ActorAnimation.js v0.9.1.7)

These are exact source snapshots from branch `checkpoint/0.9.9.35` at parent HEAD `166c49c12f50bc6b517d975d37b8bd5fb05dc2ee`, captured before the v0.9.1.7 animation changes.

## CC_ActorAnimation.js v0.9.1.6

- Original branch: `checkpoint/0.9.9.35`
- Original branch HEAD: `166c49c12f50bc6b517d975d37b8bd5fb05dc2ee`
- Source blob SHA: `c8d02a33a32ea0dbe0ce9100efbab60dcef93f6f`
- Backup file: `CC_ActorAnimation_v0.9.1.6.js`
- Purpose: exact fallback before deferring Saren's basic-hit damage / popup until attack frame 12 and adding her target-side 18px visual advance.

## CC_AnimationProfiles.json (pre-v0.9.1.7)

- Original branch: `checkpoint/0.9.9.35`
- Original branch HEAD: `166c49c12f50bc6b517d975d37b8bd5fb05dc2ee`
- Source blob SHA: `eea290663f4dd13fc0d23e2efe34d8463c867f8e`
- Backup file: `CC_AnimationProfiles_pre_v0.9.1.7.json`
- Purpose: exact Saren / WARRIOR profile before adding `attackHitFrame = 12` and `attackAdvanceX = 18`.

Restore by copying the selected file over its corresponding source file. These are source snapshots, not full RPG Maker project backups.

---

# Backups for the v0.9.9.72 WARRIOR-priority ally collision separation

This is an exact source snapshot from parent checkpoint `532017bac6a6bf633fb9c1a17d227846557381d2` on branch `checkpoint/0.9.9.35`, captured before changing collision-anchor priority.

## CC_Prototype.js v0.9.9.71

- Original branch: `checkpoint/0.9.9.35`
- Original branch HEAD: `532017bac6a6bf633fb9c1a17d227846557381d2`
- Source blob SHA: `544a203a4e678024919807dd116cff94afa06020`
- Backup file: `CC_Prototype_v0.9.9.71.js`
- Purpose: exact fallback before restricting the pursuit collision-anchor priority to WARRIOR / Saren and allowing non-action-locked KNIGHT pursuers to be displaced.

---

# Backups for the v0.9.9.71 WARRIOR collision-offset and 2D strike-range correction

These are exact source snapshots from parent checkpoint `b6b9954040953146de366e3592dc83a3858bdca3` (v0.9.9.70), captured before the v0.9.9.71 changes.

## CC_Prototype.js v0.9.9.70

- Original branch: `checkpoint/0.9.9.35`
- Original branch HEAD: `b6b9954040953146de366e3592dc83a3858bdca3`
- Source blob SHA: `91c200876d59c68323d2705c6c82f4db236f5685`
- Backup file: `CC_Prototype_v0.9.9.70.js`
- Purpose: exact fallback before clamping WARRIOR collision-correction offsets to the complete two-dimensional basic-attack range.

---

# Backups for the v0.9.9.70 WARRIOR attack-range alignment and animation-version audit

These are exact source snapshots from parent checkpoint `d87dccab1a6b92a5e51214882302bc4b95e4777f` (v0.9.9.69), captured before the v0.9.9.70 changes.

## CC_Prototype.js v0.9.9.68

- Original branch: `checkpoint/0.9.9.35`
- Original branch HEAD: `d87dccab1a6b92a5e51214882302bc4b95e4777f`
- Source blob SHA: `8c11278dac032e88965a316b2c7b8b9eb47e8e72`
- Backup file: `CC_Prototype_v0.9.9.68.js`
- Purpose: exact fallback before the WARRIOR front-approach standoff was reconciled with the 44% combat body-gap footprint and 42px basic strike range.

## CC_ActorAnimation.js v0.9.1.5

- Original branch: `checkpoint/0.9.9.35`
- Original branch HEAD: `d87dccab1a6b92a5e51214882302bc4b95e4777f`
- Source blob SHA: `d451adbfbfa05ba50f6f8edb977e08f537ff227b`
- Backup file: `CC_ActorAnimation_v0.9.1.5.js`
- Purpose: exact fallback before correcting the public runtime version export from 0.9.1.2 to match the plugin's 0.9.1.5 metadata and install log.

---

# Backups for the v0.9.9.68 Warrior close-range strike update

These are exact source snapshots from parent checkpoint `7cb579483448009c1b00778b3cce1c22e0ebc819`, captured before separating WARRIOR strike reach from the existing engagement / pursuit range.

## CC_Prototype.js v0.9.9.66

- Original branch: `checkpoint/0.9.9.35`
- Original branch HEAD: `7cb579483448009c1b00778b3cce1c22e0ebc819`
- Source blob SHA: `1bdaac854ab07b9e9a1621e22702fed82cca718c`
- Backup file: `CC_Prototype_v0.9.9.66.js`
- Purpose: exact fallback before v0.9.9.68 unified WARRIOR body-gap attack checks and introduced the separate 42px default strike range.

## CC_DatabaseBridge.js v0.8.13

- Original branch: `checkpoint/0.9.9.35`
- Original branch HEAD: `7cb579483448009c1b00778b3cce1c22e0ebc819`
- Source blob SHA: `c8939a1db5b403732d24c015b1bb3303a9370ba6`
- Backup file: `CC_DatabaseBridge_v0.8.13.js`
- Purpose: exact fallback before v0.8.14 added the optional `CCBattleAttackRange` Actor note override.

---

# Backups for the v0.9.9.67 Saren animation ownership update

These are exact snapshots from parent checkpoint `42c37a6bd59ebf5f11d3e81d30f1da5bbe851b98`, saved before making Gale / WARRIOR the sole owner of the Saren animation profile.

## CC_ActorAnimation.js v0.9.1.3

- Original branch: `checkpoint/0.9.9.35`
- Original branch HEAD: `42c37a6bd59ebf5f11d3e81d30f1da5bbe851b98`
- Source blob SHA: `66c1a24970393009e0a808db4c1f2f0fe2144c30`
- Backup file: `CC_ActorAnimation_v0.9.1.3.js`
- Purpose: exact fallback before v0.9.1.4 changed animation lookup to require an explicit role mapping and removed accidental cross-role Actor ID inheritance.

## CC_AnimationProfiles.json (pre-v0.9.9.67)

- Original branch: `checkpoint/0.9.9.35`
- Original branch HEAD: `42c37a6bd59ebf5f11d3e81d30f1da5bbe851b98`
- Source blob SHA: `4cac58b920eb46f106b81ea0798284465f7ec607`
- Backup file: `CC_AnimationProfiles_v0.9.9.66.json`
- Purpose: exact fallback before removing the optional KNIGHT-to-Saren animation mapping.

---

# Backups for the v0.9.9.66 Knight melee-AI update

These are exact source snapshots from parent checkpoint `6119929534cd8529402dd4acb358e5320d157d6f`. They were committed atomically with the v0.9.9.66 code and documentation.

## CC_Prototype.js v0.9.9.65

- Original branch: `checkpoint/0.9.9.35`
- Original branch HEAD: `6119929534cd8529402dd4acb358e5320d157d6f`
- Source blob SHA: `6e4b4f324cca7be8fb1a52239f77dc4e19dd0854`
- Backup file: `CC_Prototype_v0.9.9.65.js`
- Purpose: exact core restore point before extending obstacle-aware pursuit, moving basic attacks, and local AoE evasion from WARRIOR to KNIGHT.

## CC_ActorAnimation.js v0.9.1.2

- Original branch: `checkpoint/0.9.9.35`
- Original branch HEAD: `6119929534cd8529402dd4acb358e5320d157d6f`
- Source blob SHA: `8b1b5681db37179d7ffb65dc716537be8dabd998`
- Backup file: `CC_ActorAnimation_v0.9.1.2.js`
- Purpose: exact animation plugin restore point before adding the optional KNIGHT-to-Saren profile mapping and same-profile Actor ID alias support.

## CC_AnimationProfiles.json (pre-v0.9.9.66)

- Original branch: `checkpoint/0.9.9.35`
- Original branch HEAD: `6119929534cd8529402dd4acb358e5320d157d6f`
- Source blob SHA: `eea290663f4dd13fc0d23e2efe34d8463c867f8e`
- Backup file: `CC_AnimationProfiles_v0.9.9.65.json`
- Purpose: exact actor profile manifest before adding the opt-in KNIGHT mapping to the Saren profile.

---

## CC_Prototype.js v0.9.9.64

- Original branch: `checkpoint/0.9.9.35`
- Original branch HEAD: `11a4f64eb23c9886143c3b57475e90766bbb5c03`
- Source blob SHA: `9b9ebf06bb127b5dd5be3c5d9273084fa43a7285`
- Backup file: `CC_Prototype_v0.9.9.64.js`
- Purpose: exact fallback before v0.9.9.65 restored obstacle-aware regular-enemy Auto pursuit, allowed in-range front-side Warrior attacks during movement, and added local AoE evasion route replanning.

## CC_Prototype.js v0.9.9.63

- Original branch: `checkpoint/0.9.9.35`
- Original branch HEAD: `c686b28b94515a15965077c1fe20c47f3fa647c1`
- Source blob SHA: `9c488e7e984b85ba8b54e024e6531786f6210340`
- Backup file: `CC_Prototype_v0.9.9.63.js`
- Purpose: exact fallback before v0.9.9.64 changed Saren's Auto pursuit to front-only/direct movement, reserved existing melee approach slots, and added attack-time ally-overlap gating.

## CC_Prototype.js v0.9.9.62

- Original branch: `checkpoint/0.9.9.35`
- Original branch HEAD: `d883920cdf1638b21763e578c421757422d4409f`
- Source blob SHA: `af237285a40c9cacfa6fd919ae1d800b072876a1`
- Backup file: `CC_Prototype_v0.9.9.62.js`
- Backup commit: `025378a5e8e8acb2b5361695836dbc94cb52d54d`
- Purpose: exact fallback before v0.9.9.63 changed Saren's Auto Battle telegraph evasion to use local battlefield positions while preserving her pursuit order.

## CC_Prototype.js v0.9.9.61

- Original branch: `checkpoint/0.9.9.35`
- Original branch HEAD: `1b9ac50a85134d4bbb4bb64a3edfd6e8f4a2f089`
- Source blob SHA: `52b2d9e0f35937660a16a1ded6b86157a6bfa5f3`
- Backup file: `CC_Prototype_v0.9.9.61.js`
- Backup commit: `1b03940d91f39124db617e3b58e54f7c6bb5784c`
- Purpose: exact fallback before v0.9.9.62 unified Saren's manual-focus and Auto Battle pursuit execution.

## CC_Prototype.js v0.9.9.60

- Original branch: `checkpoint/0.9.9.35`
- Source blob SHA: `50aef1a2b4eb8bfa6ec4c24e110215b8394226d9`
- Backup file: `CC_Prototype_v0.9.9.60.js`
- Backup commit: `c72a3208c868328250283ba9267ca7a93bf9cc45`
- Purpose: exact fallback before v0.9.9.61 removed animation-atlas crop-bottom compensation from Saren's tactical ground-pivot calculation.

# Prototype source backups

Backups in this folder are immutable snapshots of the core plugin before a targeted change.

## CC_Prototype.js v0.9.9.59

- Original branch: `checkpoint/0.9.9.35`
- Source blob SHA: `3033680d9dc0ab0784fe1fd1f13cef9652530652`
- Backup file: `CC_Prototype_v0.9.9.59.js`
- Backup commit: `2d10ca9fc9fa7e299c23deaddffb33812f427dda`
- Purpose: exact fallback before v0.9.9.60 corrected Saren's ground alignment to use the separate rendered RPG Maker enemy battler artwork.

## CC_Prototype.js v0.9.9.58

- Original branch: `checkpoint/0.9.9.35`
- Source blob SHA: `ca74831aaab79a0d36ee3cb93bd0f15ce83bfae3`
- Backup file: `CC_Prototype_v0.9.9.58.js`
- Backup commit: `52de9673717aa11e60433e7da711471e07c9a1e5`
- Purpose: exact fallback before v0.9.9.59 unified manual / Auto WARRIOR pursuit and kept enemy body separation active during normal attacks.

## CC_Prototype.js v0.9.9.57

- Original branch: `checkpoint/0.9.9.35`
- Source blob SHA: `233617cb19409ae8cda73f2a562eaebd91c8af92`
- Backup file: `CC_Prototype_v0.9.9.57.js`
- Backup commit: `461119a1a6eb9b4c01d1dabd305dd9d06d32fccd`
- Purpose: exact fallback source before v0.9.9.58 corrected the animation runtime-pivot lookup and added final swept movement-step collision checks.

## CC_Prototype.js v0.9.9.56

- Original branch: `checkpoint/0.9.9.35`
- Source blob SHA: `902b17bcc408375e39028b2a0f8b38fbfa798d34`
- Backup file: `CC_Prototype_v0.9.9.56.js`
- Backup commit: `805734ea9cd086b60555e7242e3a7bdaa4ecdac7`
- Purpose: preserve the initial swept-pursuit implementation before v0.9.9.57 corrected its unset bypass-Y sentinel. **Intermediate audit snapshot only; do not install.**

## CC_Prototype.js v0.9.9.55

- Original branch: `checkpoint/0.9.9.35`
- Source blob SHA: `0ab67790287da321353a9f61dd22c818fa2882aa`
- Backup file: `CC_Prototype_v0.9.9.55.js`
- Backup commit: `6e3ff497a7acd1c76a4b3e0a8fa85870aa0715c8`
- Purpose: recommended fallback restore point before the swept-pursuit movement and ground-alignment changes in v0.9.9.57.

Restore by copying the selected backup over `project/js/plugins/CC_Prototype.js` in the same branch. Backups are source snapshots, not full RPG Maker project backups.


## CC_Prototype.js v0.9.9.54

- Original branch: `checkpoint/0.9.9.35`
- Source file before the v0.9.9.55 change: `project/js/plugins/CC_Prototype.js`
- Source blob SHA: `ebd923f49c460481456250267dc72335d5e775c7`
- Backup file: `CC_Prototype_v0.9.9.54.js`
- Backup commit: `3db17f6160df5033ed96b9b1aeab2188d094729a`
- Purpose: preserve the full v0.9.9.54 core before the Saren front-side attack and minimum body-gap gate in v0.9.9.55.

Restore by copying this backup over `project/js/plugins/CC_Prototype.js` in the same branch. It is a source snapshot, not a full RPG Maker project backup.


## CC_Prototype.js v0.9.9.52

- Original branch: `checkpoint/0.9.9.35`
- Original branch HEAD: `190470361b228fa03ad6ae01a01d9520d0463b54`
- Source file: `project/js/plugins/CC_Prototype.js`
- Source blob SHA: `afd1f367fb438cc8546c0ed609372ce8440cc7a6`
- Backup file: `CC_Prototype_v0.9.9.52.js`
- Purpose: preserve the full v0.9.9.52 core before the v0.9.9.53 melee-contact and Saren-side-hysteresis correction.

Restore by copying this backup over `project/js/plugins/CC_Prototype.js` in the same branch. It is a source snapshot, not a full RPG Maker project backup.


## CC_Prototype.js v0.9.9.53

- Original branch: `checkpoint/0.9.9.35`
- Original branch HEAD before this targeted change: `a82b2158c9a8309d3ca14d635cc4f187b6357dd8`
- Source file: `project/js/plugins/CC_Prototype.js`
- Source blob SHA: `a975c0a44bf6987979dd1c9256bad8fc0551dd1d`
- Backup file: `CC_Prototype_v0.9.9.53.js`
- Purpose: preserve the full v0.9.9.53 core before the v0.9.9.54 Saren animation-aware collision-width and melee movement-footprint correction.

Restore by copying this backup over `project/js/plugins/CC_Prototype.js` in the same branch. It is a source snapshot, not a full RPG Maker project backup.


# Backups for the v0.9.9.69 Saren attack animation and Knight graphic diagnostics

These are exact source snapshots from parent checkpoint `29aab772e61bd52f1f5ee97032596ffd56e470f3` (v0.9.9.68), captured before the v0.9.9.69 changes.

## CC_ActorAnimation.js v0.9.1.4

- Original branch: `checkpoint/0.9.9.35`
- Original branch HEAD: `29aab772e61bd52f1f5ee97032596ffd56e470f3`
- Source blob SHA: `bdd72cb03bf91f10b220899a54d20321cf8770f9`
- Backup file: `CC_ActorAnimation_v0.9.1.4.js`
- Purpose: exact fallback before successful basic attacks were connected directly to the Saren / Rino animation action hook.

## CC_DatabaseBridge.js v0.8.14

- Original branch: `checkpoint/0.9.9.35`
- Original branch HEAD: `29aab772e61bd52f1f5ee97032596ffd56e470f3`
- Source blob SHA: `1f19027aab6bc799e597d6c9ba12848f28bfce85`
- Backup file: `CC_DatabaseBridge_v0.8.14.js`
- Purpose: exact fallback before adding runtime diagnostics for an unassigned Knight Actor ID, an empty Character Image field, or an unavailable character PNG.

---
