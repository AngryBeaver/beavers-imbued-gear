// The essences and their numbers (FEATURES.md 2, 4). Pure data and functions, no Foundry: the generator of the
// compendium (tools/generate.ts) and the module use the same.
//
// An essence does one thing in one kind of item (weapon, armor, gear). Two ladders:
// - scaling: levels 1–8, melded 3 → 1, worth 3^(level − 1)
// - capped: +1 / +2 / +3, melded 10 → 1, worth 2 / 20 / 200 (Focus, Warding: twice that). Edge 1 / 3 / 9 (decided
//   2026-12-14): damage only, priced like the extra damage dice (Fire I 1, II 1d4, III 1d6), melded 3 → 1. Might 3 / 22 / 220 and Honed 5 / 42 / 420 (decided 2026-12-13): Honed is fused from one
//   Might and two Edge, so it is worth what goes in; Might +2 is level IV, its first step takes 7
// - Missile Ward: worth × 3 (2026-12-13), so +2 against ranged stays below Warding +1 (Cloak of Protection) against all
// The numbers follow the DMG 2024 (rebalanced 2026-12-12): 100 gp per worth, two levels per rarity (common 100 gp,
// uncommon 400, rare 4000, very rare 40000, legendary 200000), each level's effect priced by DMG items doing the same.
// A melding recipe takes as many as the worth ratio of the two steps (3 for a level, 10 for a +N).

import { trophyById, trophyWorth } from "./trophies.ts";

export type Slot = "weapon" | "armor" | "gear";
export type Ladder = "scaling" | "capped";
export type Tier = "faint" | "strong" | "mythic";
export type Rarity = "" | "common" | "uncommon" | "rare" | "veryRare" | "legendary";

/** what an essence changes, in the system's terms (the adapter turns it into an effect) */
export interface Change {
  /** "item": an enchantment of the item itself; "actor": an effect the item gives its owner */
  on: "item" | "actor";
  key: string;
  type: "add" | "upgrade" | "downgrade" | "override";
  /** a number or text; an object (e.g. a damage part) is stored as it is: Foundry 14.371 no longer parses JSON text here */
  value: string | number | Record<string, unknown>;
  /** "final": applied after the actor's derived data (Foundry 14), e.g. a spell slot's max */
  phase?: "initial" | "final";
}

/** effects the system can't do by itself; this module's own code (src/specials.ts, src/blur.ts) reads them from the sockets */
export type Special = "blur" | "renewal" | "bane" | "missileWard" | "spellWard";

export interface EssenceKind {
  /** stable id, e.g. "fire", "ward-fire", "skill-ath" */
  id: string;
  name: string;
  slot: Slot;
  ladder: Ladder;
  /** the levels that exist (scaling: 1–8 unless set; capped: 1–3) */
  levels: number[];
  /** what one level does, for the item description */
  describe(level: number): string;
  /** the changes of one level */
  changes(level: number): Change[];
  special?: Special;
  img: string;
  /** worth relative to the others of its ladder (Focus, Warding: × 2; Missile Ward × 3) */
  worthFactor?: number;
  /** the worth of each level, instead of the ladder's (Might, Edge, Honed) */
  worths?: Record<number, number>;
  /** where its price sits in its level's price band (0 … 1, the top is the plain worth × 100 gp); see priceOf */
  pricePosition?: number;
}

export const TIERS: Tier[] = ["faint", "strong", "mythic"];
/** the most worth an essence may have to fit a socket of this tier (2026-12-12: faint up to II or a +1, strong up to V) */
export const TIER_MAX_WORTH: Record<Tier, number> = { faint: 3, strong: 81, mythic: Infinity };
export const MAX_SOCKETS = 6;
export const GP_PER_WORTH = 100;
export const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

/**
 * The price bands (decided 2026-12-13): a level's prices lie above the top of the level below and up to the worth of a
 * plain essence of that level × 100 gp (I: up to 100 gp, II: 101–300, III: 301–900 …), so the price tells the level.
 * Inside its band a kind sits at its pricePosition: Vitality I 50 gp, Vitality II 200 gp. Three Vitality I (150 gp) melded
 * give a Vitality II worth 200 gp: the extra pays for the sockets saved and the luck of finding three of a kind.
 * Price only: the level, the socket, the rarity and the melding stay by worth.
 */
export function priceTop(level: number): number {
  return GP_PER_WORTH * 3 ** (level - 1);
}

export function priceBottom(level: number): number {
  return level <= 1 ? 0 : priceTop(level - 1);
}

/** a price rounded up: to 5 gp below 100 (Ward I 75 gp), to 10 gp below 1000, to 100 gp above (every band's top is a
 *  multiple of it, so it stays inside) */
function roundUp(gp: number): number {
  const step = gp < 100 ? 5 : gp < 1000 ? 10 : 100;
  return Math.ceil(gp / step - 1e-9) * step;
}

/**
 * The price of an essence in gp: the worth × 100 gp, or by its place in its level's band. Two rules always hold (decided
 * 2026-12-13), checked by tools/generate.ts: the price lies in its level's band, and it is at least what the essences
 * melded into it cost (3 × the step before, 10 × for a +N).
 */
export function priceOf(kind: EssenceKind, level: number): number {
  const worth = worthOf(kind, level);
  if (kind.pricePosition === undefined) return worth * GP_PER_WORTH;
  const l = levelOf(worth);
  const inBand = priceBottom(l) + (priceTop(l) - priceBottom(l)) * kind.pricePosition;
  const i = kind.levels.indexOf(level);
  const melded = i > 0 ? meldCount(kind, kind.levels[i - 1])! * priceOf(kind, kind.levels[i - 1]) : 0;
  return roundUp(Math.max(inBand, melded));
}

export function worthOf(kind: EssenceKind, level: number): number {
  const base = kind.ladder === "capped" ? [0, 2, 20, 200][level] : 3 ** (level - 1);
  return kind.worths?.[level] ?? base * (kind.worthFactor ?? 1);
}

/** the most worth a level holds (decided 2026-12-13): the worth of a plain essence of that level, so a plain level n is
 *  level n and every melding step (× 3 or more) ends in a higher level; VIII holds everything above VII */
export const LEVEL_MAX_WORTH = [0, 1, 3, 9, 27, 81, 243, 729, Infinity];

/** the level of an essence (or of what an item holds) by its worth: its orb, its rarity, its recipe DCs */
export function levelOf(worth: number): number {
  let level = 1;
  while (level < 8 && worth > LEVEL_MAX_WORTH[level]) level++;
  return level;
}

/** the smallest socket an essence of this worth fits */
export function tierFor(worth: number): Tier {
  return TIERS.find((t) => fits(t, worth))!;
}

/** how many essences of this level one melding step takes: the worth ratio to the next level (3, or 10 for a +N) */
export function meldCount(kind: EssenceKind, level: number): number | undefined {
  const next = kind.levels[kind.levels.indexOf(level) + 1];
  return next ? Math.round(worthOf(kind, next) / worthOf(kind, level)) : undefined;
}

/** rarity by worth: an essence by its own, an item by the sum of its filled sockets */
export function rarityOf(worth: number): Rarity {
  if (worth <= 0) return "";
  // by level (2026-12-13), two levels a rarity as the DMG's ×10 a rarity: I common, II–III uncommon, IV–V rare,
  // VI–VII very rare, VIII legendary
  return (["", "common", "uncommon", "uncommon", "rare", "rare", "veryRare", "veryRare", "legendary"] as Rarity[])[levelOf(worth)];
}

export function fits(tier: Tier, worth: number): boolean {
  return worth <= TIER_MAX_WORTH[tier];
}

export function nextTier(tier: Tier): Tier | undefined {
  return TIERS[TIERS.indexOf(tier) + 1];
}

/* ---------------------------------------------------------------- */
/*  The kinds                                                         */
/* ---------------------------------------------------------------- */

export const DAMAGE_TYPES: Record<string, { name: string; img: string }> = {
  acid: { name: "Acid", img: "icons/magic/acid/dissolve-bone-white.webp" },
  bludgeoning: { name: "Bludgeoning", img: "icons/skills/melee/strike-hammer-destructive-orange.webp" },
  cold: { name: "Cold", img: "icons/magic/water/snowflake-ice-blue.webp" },
  fire: { name: "Fire", img: "icons/magic/fire/flame-burning-campfire-orange.webp" },
  force: { name: "Force", img: "icons/magic/sonic/explosion-shock-wave-teal.webp" },
  lightning: { name: "Lightning", img: "icons/magic/lightning/bolt-strike-blue.webp" },
  necrotic: { name: "Necrotic", img: "icons/magic/unholy/orb-glowing-purple.webp" },
  piercing: { name: "Piercing", img: "icons/skills/ranged/arrow-flying-white-blue.webp" },
  poison: { name: "Poison", img: "icons/magic/acid/projectile-faceted-glob.webp" },
  psychic: { name: "Psychic", img: "icons/magic/control/hypnosis-mesmerism-swirl.webp" },
  radiant: { name: "Radiant", img: "icons/magic/holy/projectiles-blades-salvo-yellow.webp" },
  slashing: { name: "Slashing", img: "icons/skills/melee/strike-sword-slashing-red.webp" },
  thunder: { name: "Thunder", img: "icons/magic/sonic/explosion-impact-shock-wave.webp" },
};

export const ABILITIES: Record<string, string> = {
  str: "Strength", dex: "Dexterity", con: "Constitution", int: "Intelligence", wis: "Wisdom", cha: "Charisma",
};

export const SKILLS: Record<string, { name: string; ability: string }> = {
  acr: { name: "Acrobatics", ability: "dex" },
  ani: { name: "Animal Handling", ability: "wis" },
  arc: { name: "Arcana", ability: "int" },
  ath: { name: "Athletics", ability: "str" },
  dec: { name: "Deception", ability: "cha" },
  his: { name: "History", ability: "int" },
  ins: { name: "Insight", ability: "wis" },
  itm: { name: "Intimidation", ability: "cha" },
  inv: { name: "Investigation", ability: "int" },
  med: { name: "Medicine", ability: "wis" },
  nat: { name: "Nature", ability: "int" },
  prc: { name: "Perception", ability: "wis" },
  prf: { name: "Performance", ability: "cha" },
  per: { name: "Persuasion", ability: "cha" },
  rel: { name: "Religion", ability: "int" },
  slt: { name: "Sleight of Hand", ability: "dex" },
  ste: { name: "Stealth", ability: "dex" },
  sur: { name: "Survival", ability: "wis" },
};

const ALL = [1, 2, 3, 4, 5, 6, 7, 8];
const CAPPED = [1, 2, 3];
const range = (from: number, to: number) => ALL.filter((l) => l >= from && l <= to);

// the effect by level (index 0 unused), priced by the DMG item named
/** extra damage of a weapon essence; Flame Tongue (2d6) rare, between IV and V */
const EXTRA_DAMAGE = ["", "1", "1d4", "1d6", "2d4", "2d6", "3d6", "4d6", "5d6"];
/** Bane, I–VI: extra damage against one creature type; Dragon Slayer (3d6) rare */
const BANE = ["", "1d6", "2d6", "3d6", "4d6", "5d6", "6d6"];
/** the flat reduction of an armor ward; Ring of Warmth (cold −2d8) uncommon */
const WARD = [0, 2, 5, 9, 12, 15, 20, 25, 30];
/** miss chance in %; Cloak of Displacement rare */
const BLUR = [0, 5, 10, 15, 20, 25, 30, 35, 40];
/** Missile Ward, I–V: AC against ranged attacks; Arrow-Catching Shield (+2) rare */
const MISSILE_WARD = [0, 1, 2, 3, 4, 5];
/** Spell Ward, I–V: saving throws against spells; Mantle of Spell Resistance rare */
const SPELL_WARD = [0, 1, 2, 3, 4, 5];
/** hit points per character level (2026-12-13: per level instead of %, native in dnd5e); IV = the Tough feat */
const VITALITY = [0, 0.5, 1, 1.5, 2, 2.5, 3, 4, 5];
/** walking speed in feet; Boots of Speed rare */
const SWIFTNESS = [0, 5, 10, 15, 20, 30, 40, 50, 60];
/** swimming and climbing speed in feet, I–V; Ring of Swimming (40) uncommon */
const MOVE = [0, 10, 20, 30, 40, 60];
/** initiative, I–V; Sentinel Shield uncommon */
const ALERTNESS = [0, 1, 2, 3, 4, 5];
/** a skill, I–IV; Gloves of Thievery (+5) uncommon */
const SKILL = [0, 2, 5, 7, 10];
/** an ability's checks, I–IV; Gauntlets of Ogre Power, Luckstone uncommon */
const ABILITY = [0, 1, 3, 5, 7];
/** feet, I–V; Goggles of Night (60) uncommon */
const DARKVISION = [0, 10, 30, 60, 90, 120];
/** feet: Tremorsense II–VII, Blindsight III–VIII, Truesight V–VIII (Robe of Eyes rare) */
const TREMORSENSE = [0, 0, 5, 10, 15, 20, 30, 60];
const BLINDSIGHT = [0, 0, 0, 5, 10, 15, 20, 30, 60];
const TRUESIGHT = [0, 0, 0, 0, 0, 10, 20, 30, 60];
/** Renewal: temporary hit points at I–IV, regeneration at V–VIII (Ring of Regeneration very rare) */
const RENEWAL = [0, 1, 2, 3, 4, 1, 2, 3, 5];
/** an ability score at least, III–VIII (1.3.0): Gauntlets of Ogre Power 19 uncommon, Belt of Hill Giant Strength 21
 *  rare, Frost / Stone 23 and Fire 25 very rare, Cloud 27 legendary */
const SCORE = [0, 0, 0, 19, 21, 22, 23, 25, 27];

export const CREATURE_TYPES: Record<string, string> = {
  aberration: "Aberration", beast: "Beast", celestial: "Celestial", construct: "Construct", dragon: "Dragon",
  elemental: "Elemental", fey: "Fey", fiend: "Fiend", giant: "Giant", humanoid: "Humanoid", monstrosity: "Monstrosity",
  ooze: "Ooze", plant: "Plant", undead: "Undead",
};

const sign = (n: number) => (n >= 0 ? `+${n}` : `${n}`);

function capped(id: string, name: string, slot: Slot, img: string, what: string, changes: (n: number) => Change[],
  worth?: number | Record<number, number>): EssenceKind {
  const kind: EssenceKind = { id, name, slot, ladder: "capped", levels: CAPPED, img, describe: (n) => `${what} ${sign(n)}.`, changes };
  if (typeof worth === "number") kind.worthFactor = worth;
  else if (worth) kind.worths = worth;
  return kind;
}

function scaling(id: string, name: string, slot: Slot, img: string, levels: number[], describe: (l: number) => string,
  changes: (l: number) => Change[] = () => [], special?: Special): EssenceKind {
  return { id, name, slot, ladder: "scaling", levels, img, describe, changes, special };
}

const spellAttack = (n: number): Change[] => [
  { on: "actor", key: "system.rolls.attack.msak.bonus", type: "add", value: `+${n}` },
  { on: "actor", key: "system.rolls.attack.rsak.bonus", type: "add", value: `+${n}` },
];
const spellDc = (n: number): Change[] => [{ on: "actor", key: "system.bonuses.spell.dc", type: "add", value: `+${n}` }];

function buildKinds(): EssenceKind[] {
  const kinds: EssenceKind[] = [];

  // weapon
  kinds.push(capped("might", "Might", "weapon", "icons/skills/melee/hand-grip-sword-orange.webp", "Attack rolls with this weapon",
    (n) => [{ on: "item", key: "activities[attack].attack.bonus", type: "add", value: `+${n}` }], { 1: 3, 2: 22, 3: 220 }));
  kinds.push(capped("edge", "Edge", "weapon", "icons/weapons/swords/sword-guard-steel-green.webp", "Damage rolls with this weapon",
    (n) => [{ on: "item", key: "system.damage.bonus", type: "add", value: `+${n}` }], { 1: 1, 2: 3, 3: 9 }));
  kinds.push(capped("honed", "Honed", "weapon", "icons/weapons/swords/sword-guard-flanged-purple.webp", "Attack and damage rolls with this weapon (magical bonus)",
    (n) => [{ on: "item", key: "system.magicalBonus", type: "add", value: n }], { 1: 5, 2: 42, 3: 420 }));
  for (const [type, d] of Object.entries(DAMAGE_TYPES)) {
    kinds.push(scaling(type, d.name, "weapon", d.img, ALL,
      (l) => `A hit with this weapon deals ${EXTRA_DAMAGE[l]} extra ${type} damage.`,
      (l) => [{ on: "item", key: "activities[attack].damage.parts", type: "add", value: damagePart(EXTRA_DAMAGE[l], type) }]));
  }
  for (const [type, name] of Object.entries(CREATURE_TYPES)) {
    kinds.push(scaling(`bane-${type}`, `${name} Bane`, "weapon", "icons/weapons/swords/sword-runed-glowing.webp", range(1, 6),
      (l) => `A hit with this weapon against ${type === "undead" ? "an undead" : `a ${type}`} deals ${BANE[l]} extra damage of the weapon's type.`,
      undefined, "bane"));
  }

  // armor and shields
  kinds.push(capped("warding", "Warding", "armor", "icons/equipment/shield/heater-steel-boss-red.webp", "Armor Class",
    (n) => [{ on: "item", key: "system.armor.magicalBonus", type: "add", value: n }], 2));
  for (const [type, d] of Object.entries(DAMAGE_TYPES)) {
    kinds.push(scaling(`ward-${type}`, `${d.name} Ward`, "armor", d.img, ALL,
      (l) => `${d.name} damage you take is reduced by ${WARD[l]}.`,
      (l) => [{ on: "actor", key: `system.traits.dm.amount.${type}`, type: "add", value: `-${WARD[l]}` }]));
  }
  // 1.3.0: resistance, one level (V, worth 81): a branch of melding three Ward IV (BRANCHES); Armor of Resistance rare
  for (const [type, d] of Object.entries(DAMAGE_TYPES)) {
    kinds.push(scaling(`resist-${type}`, `${d.name} Resistance`, "armor", d.img, [5],
      () => `You have resistance to ${type} damage.`,
      () => [{ on: "actor", key: "system.traits.dr.value", type: "add", value: type }]));
  }
  kinds.push(scaling("blur", "Blur", "armor", "icons/magic/air/air-smoke-casting.webp", ALL,
    (l) => `A hit against you misses on a ${BLUR[l]} % chance.`, undefined, "blur"));
  // worth × 3 (2026-12-13): +2 against ranged stays below Warding +1 against everything
  kinds.push({ ...scaling("missileward", "Missile Ward", "armor", "icons/skills/ranged/arrow-flying-white-blue.webp", range(1, 5),
    (l) => `Your Armor Class against ranged attacks ${sign(MISSILE_WARD[l])}.`, undefined, "missileWard"), worthFactor: 3 });
  kinds.push(scaling("spellward", "Spell Ward", "armor", "icons/magic/defensive/shield-barrier-blue.webp", range(1, 5),
    (l) => `Saving throws against spells ${sign(SPELL_WARD[l])}.`, undefined, "spellWard"));

  // worn gear
  kinds.push(capped("resolve", "Resolve", "gear", "icons/magic/defensive/shield-barrier-glowing-blue.webp", "Saving throws",
    (n) => [{ on: "actor", key: "system.rolls.ability.save.bonus", type: "add", value: `+${n}` }]));
  kinds.push(capped("spellstrike", "Spellstrike", "gear", "icons/magic/fire/projectile-fireball-orange.webp", "Spell attack rolls", spellAttack));
  kinds.push(capped("spellbind", "Spellbind", "gear", "icons/magic/symbols/runes-star-pentagon-blue.webp", "Spell save DC", spellDc));
  kinds.push(capped("focus", "Focus", "gear", "icons/weapons/staves/staff-ornate-purple.webp", "Spell attack rolls and spell save DC",
    (n) => [...spellAttack(n), ...spellDc(n)], 2));
  kinds.push(scaling("vitality", "Vitality", "gear", "icons/magic/life/heart-glowing-red.webp", ALL,
    (l) => `Your hit point maximum increases by ${VITALITY[l]} for each of your levels (rounded down).`,
    (l) => [{ on: "actor", key: "system.attributes.hp.bonuses.level", type: "add", value: `+${VITALITY[l]}` }]));
  kinds.push(scaling("renewal", "Renewal", "gear", "icons/magic/life/cross-worn-green.webp", ALL,
    (l) => (l <= 4
      ? `At the start of your turn in combat you gain ${RENEWAL[l]} temporary hit points.`
      : `At the start of your turn in combat you regain ${RENEWAL[l]} hit points, unless you took fire or acid damage since your last turn.`),
    undefined, "renewal"));
  kinds.push(scaling("swiftness", "Swiftness", "gear", "icons/equipment/feet/boots-leather-simple-brown.webp", ALL,
    (l) => `Your walking speed increases by ${SWIFTNESS[l]} feet.`,
    (l) => [{ on: "actor", key: "system.attributes.movement.speeds.walk", type: "add", value: SWIFTNESS[l] }]));
  kinds.push(scaling("swimming", "Swimming", "gear", "icons/creatures/fish/fish-carp-green.webp", range(1, 5),
    (l) => `You have a swimming speed of ${MOVE[l]} feet.`,
    (l) => [{ on: "actor", key: "system.attributes.movement.speeds.swim", type: "upgrade", value: MOVE[l] }]));
  kinds.push(scaling("climbing", "Climbing", "gear", "icons/tools/hand/claws-climbing.webp", range(1, 5),
    (l) => `You have a climbing speed of ${MOVE[l]} feet.`,
    (l) => [{ on: "actor", key: "system.attributes.movement.speeds.climb", type: "upgrade", value: MOVE[l] }]));
  kinds.push(scaling("alertness", "Alertness", "gear", "icons/magic/perception/eye-slit-orange.webp", range(1, 5),
    (l) => `Initiative ${sign(ALERTNESS[l])}.`,
    (l) => [{ on: "actor", key: "system.attributes.init.bonus", type: "add", value: `+${ALERTNESS[l]}` }]));
  for (const [id, s] of Object.entries(SKILLS)) {
    kinds.push(scaling(`skill-${id}`, s.name, "gear", "icons/sundries/books/book-symbol-triangle-silver-blue.webp", range(1, 4),
      (l) => `${s.name} checks ${sign(SKILL[l])}.`,
      (l) => [{ on: "actor", key: `system.skills.${id}.roll.bonus`, type: "add", value: `+${SKILL[l]}` }]));
  }
  for (const [id, name] of Object.entries(ABILITIES)) {
    kinds.push(scaling(`ability-${id}`, name, "gear", "icons/sundries/books/book-symbol-canterbury-cross.webp", range(1, 4),
      (l) => `${name} checks, and so every skill of ${name}, ${sign(ABILITY[l])}.`,
      (l) => [{ on: "actor", key: `system.abilities.${id}.check.roll.bonus`, type: "add", value: `+${ABILITY[l]}` }]));
  }
  // 1.3.0: an ability score at least, III–VIII: a branch of melding three of the ability's checks II (BRANCHES)
  for (const [id, name] of Object.entries(ABILITIES)) {
    kinds.push(scaling(`score-${id}`, `${name} Score`, "gear", "icons/sundries/books/book-symbol-canterbury-cross.webp", range(3, 8),
      (l) => `Your ${name} score is at least ${SCORE[l]}.`,
      (l) => [{ on: "actor", key: `system.abilities.${id}.value`, type: "upgrade", value: SCORE[l] }]));
  }
  // 1.3.0: Resolve binds armor magic to the body (FUSIONS): Warding + Resolve of the same bonus → Deflection (Ring and
  // Cloak of Protection, Bracers of Defense); worth what goes in
  kinds.push(capped("deflection", "Deflection", "gear", "icons/magic/defensive/shield-barrier-deflect-gold.webp", "Armor Class",
    (n) => [{ on: "actor", key: "system.attributes.ac.bonus", type: "add", value: `+${n}` }], { 1: 6, 2: 60, 3: 600 }));
  // Resistance + Resolve +1 → the same resistance in worn gear (Ring of Resistance), worth 81: the top of level V's prices
  for (const [type, d] of Object.entries(DAMAGE_TYPES)) {
    kinds.push(scaling(`bound-resist-${type}`, `Bound ${d.name} Resistance`, "gear", d.img, [5],
      () => `You have resistance to ${type} damage.`,
      () => [{ on: "actor", key: "system.traits.dr.value", type: "add", value: type }]));
  }
  // levels 1–8 are spell levels 1–8 (a 9th would need a 9th orb); the slot is added after dnd5e computed the slots
  kinds.push(scaling("spellslot", "Spell Slot", "gear", "icons/magic/symbols/rune-sigil-black-pink.webp", ALL,
    (l) => `You have one extra spell slot of level ${l}. A new slot starts expended and returns on a long rest.`,
    (l) => [{ on: "actor", key: `system.spells.spell${l}.max`, type: "add", value: 1, phase: "final" }]));
  const sense = (id: string, name: string, img: string, feet: number[], levels: number[]) =>
    kinds.push(scaling(id, name, "gear", img, levels,
      (l) => `You have ${id} out to ${feet[l]} feet.`,
      (l) => [{ on: "actor", key: `system.attributes.senses.ranges.${id}`, type: "upgrade", value: feet[l] }]));
  sense("darkvision", "Darkvision", "icons/magic/perception/eye-slit-orange.webp", DARKVISION, range(1, 5));
  sense("tremorsense", "Tremorsense", "icons/magic/perception/third-eye-blue-red.webp", TREMORSENSE, range(2, 7));
  sense("blindsight", "Blindsight", "icons/magic/perception/third-eye-blue-red.webp", BLINDSIGHT, range(3, 8));
  sense("truesight", "Truesight", "icons/magic/perception/eye-ringed-green.webp", TRUESIGHT, range(5, 8));
  return kinds;
}

/** a dnd5e damage part: "1" (a flat number) or "XdY" */
function damagePart(formula: string, type: string) {
  const m = formula.match(/^(\d+)d(\d+)$/);
  return m
    ? { number: Number(m[1]), denomination: Number(m[2]), types: [type] }
    : { custom: { enabled: true, formula }, types: [type] };
}

/**
 * Price positions (decided 2026-12-13), only for plain ladders (worth 3^(level − 1)): what is strong for its level keeps
 * the top of the band (Blur, Spell Slot, Force, Radiant), what is narrow or often resisted is cheaper.
 */
function pricePositionOf(kind: EssenceKind): number | undefined {
  if (kind.ladder !== "scaling" || kind.worthFactor !== undefined) return undefined;
  const id = kind.id;
  // a bound resistance costs what is fused into it and more: the top of its band (1.3.0)
  if (["blur", "spellslot", "force", "radiant"].includes(id) || id.startsWith("bound-resist-")) return undefined;
  if (id === "vitality" || id.startsWith("skill-")) return 0.5;
  // decided 2026-12-15: Ward I reduces by 2 and costs 75 gp; the higher levels follow a little cheaper too
  if (id.startsWith("ward-")) return 0.75;
  if (id === "poison" || id.startsWith("bane-") || id.startsWith("ability-") || ["swimming", "climbing", "darkvision"].includes(id)) return 0.6;
  return 0.8;
}

export const KINDS: EssenceKind[] = buildKinds().map((k) => ({ ...k, pricePosition: pricePositionOf(k) }));
const BY_ID = new Map(KINDS.map((k) => [k.id, k]));

export function kindOf(id: string): EssenceKind | undefined {
  return BY_ID.get(id);
}

/** the values of the special effects, for this module's hooks */
export const SPECIAL = { blur: BLUR, renewal: RENEWAL, bane: BANE, missileWard: MISSILE_WARD, spellWard: SPELL_WARD };

/** by its level, for every essence (decided 2026-12-13): "Fire Essence III"; Might +2 (worth 30) is "Might Essence V",
 *  what it does is in its description */
export function essenceName(kind: EssenceKind, level: number): string {
  return `${kind.name} Essence ${ROMAN[levelOf(worthOf(kind, level))]}`;
}

/* ---------------------------------------------------------------- */
/*  Sockets                                                           */
/* ---------------------------------------------------------------- */

/** what a socket holds; the essence's own item data comes back when it is taken out */
export interface Filled {
  /** the essence kind; "trophy" for a trophy */
  kind: string;
  level: number;
  /** id of the effect on the item (a trophy: its first one, or "") */
  effect: string;
  /** the essence or trophy item as it went in (toObject without _id), to give it back */
  item?: Record<string, any>;
  /** a trophy (src/trophies.ts): its id, and the ids of the effects and activities it put on the item */
  trophy?: string;
  effects?: string[];
  activities?: string[];
}

/** gp of a price in any coin (dnd5e's coins) */
const COIN_GP: Record<string, number> = { cp: 0.01, sp: 0.1, ep: 0.5, gp: 1, pp: 10 };
export function gpOf(price: { value?: number; denomination?: string } | undefined): number {
  return (Number(price?.value) || 0) * (COIN_GP[price?.denomination ?? "gp"] ?? 1);
}

/** worth and price of what fills a socket: an essence, or a trophy (its own price) */
export function filledValue(f: Filled): { worth: number; gp: number } | undefined {
  if (f.trophy) {
    const t = trophyById(f.trophy);
    return t ? { worth: trophyWorth(t), gp: gpOf(f.item?.system?.price) } : undefined;
  }
  const kind = kindOf(f.kind);
  return kind ? { worth: worthOf(kind, f.level), gp: priceOf(kind, f.level) } : undefined;
}

export interface Socket {
  tier: Tier;
  essence?: Filled | null;
}

/** the price in gp of what the sockets hold */
export function priceOfSockets(sockets: Socket[]): number {
  let gp = 0;
  for (const s of sockets) gp += (s.essence ? filledValue(s.essence)?.gp : 0) ?? 0;
  return gp;
}

export function worthOfSockets(sockets: Socket[]): number {
  let worth = 0;
  for (const s of sockets) worth += (s.essence ? filledValue(s.essence)?.worth : 0) ?? 0;
  return worth;
}

/**
 * The socket roll by loot level (decided 2026-12-13): the level of what the item comes from (the slain creature's CR,
 * the character's level, or the GM's choice), 1–20. atLeast[n − 1] is the chance that an item has n or more sockets;
 * between two anchor levels the chances are interpolated. Each socket is strong with the chance strong, mythic with the
 * chance mythic, else faint (without them, as before: strong as often as 3 or more sockets, mythic as 4 or more).
 * Rebalanced 2026-12-14: sockets are rare, a second one rarer still, so two faint sockets (2 × Fire II, 520 gp) do not
 * undercut one strong socket (Fire IV, 2400 gp). Levels 1–4: 1 in 1000 has two sockets, none three, 1 in 1000 a socket
 * is strong, none mythic.
 */
export interface SocketChances {
  anchors: { level: number; atLeast: number[]; strong?: number; mythic?: number }[];
}
export const DEFAULT_CHANCES: SocketChances = {
  anchors: [
    { level: 1, atLeast: [0.3, 0.001, 0, 0, 0, 0], strong: 0.001, mythic: 0 },
    { level: 4, atLeast: [0.3, 0.001, 0, 0, 0, 0], strong: 0.001, mythic: 0 },
    { level: 5, atLeast: [0.35, 0.01, 0.0005, 0, 0, 0], strong: 0.003, mythic: 0 },
    { level: 10, atLeast: [0.45, 0.04, 0.003, 0.0002, 0, 0], strong: 0.015, mythic: 0.001 },
    { level: 15, atLeast: [0.55, 0.1, 0.015, 0.001, 0.0001, 0], strong: 0.05, mythic: 0.005 },
    { level: 20, atLeast: [0.65, 0.2, 0.05, 0.005, 0.0005, 0.00005], strong: 0.12, mythic: 0.02 },
  ],
};

/** the chances at a loot level: atLeast[n − 1] for n or more sockets, and of one socket being strong / mythic */
interface ChancesAt { atLeast: number[]; strong: number; mythic: number }

function tiersOf(a: SocketChances["anchors"][number]): ChancesAt {
  return { atLeast: [...a.atLeast], strong: a.strong ?? a.atLeast[2] ?? 0, mythic: a.mythic ?? a.atLeast[3] ?? 0 };
}
export const MAX_LOOT_LEVEL = 20;

/** a loot level from a level or CR: 1–20, whole */
export function lootLevelOf(value: unknown): number {
  const n = Number(value);
  return Math.min(MAX_LOOT_LEVEL, Math.max(1, Math.round(Number.isFinite(n) ? n : 1)));
}

/** the chances at a loot level, interpolated between the two anchors around it */
export function chancesAt(chances: SocketChances, level: number): ChancesAt {
  const anchors = [...chances.anchors].sort((x, y) => x.level - y.level);
  const l = lootLevelOf(level);
  const hi = anchors.findIndex((x) => x.level >= l);
  if (hi <= 0) return tiersOf(anchors[hi < 0 ? anchors.length - 1 : 0]);
  const [from, to] = [tiersOf(anchors[hi - 1]), tiersOf(anchors[hi])];
  const t = (l - anchors[hi - 1].level) / (anchors[hi].level - anchors[hi - 1].level);
  const mix = (a: number, b: number) => a + (b - a) * t;
  return { atLeast: from.atLeast.map((p, i) => mix(p, to.atLeast[i] ?? 0)), strong: mix(from.strong, to.strong), mythic: mix(from.mythic, to.mythic) };
}

/** the chances of n or more sockets (n = 1…6) at a loot level */
export function atLeastAt(chances: SocketChances, level: number): number[] {
  return chancesAt(chances, level).atLeast;
}

/** what can drop at a loot level: the chance of exactly 0…6 sockets, and of one socket being strong or mythic */
export function socketOdds(chances: SocketChances, level: number) {
  const { atLeast, strong, mythic } = chancesAt(chances, level);
  const count = [1 - atLeast[0], ...atLeast.map((p, i) => p - (atLeast[i + 1] ?? 0))];
  return { count, strong, mythic, faint: 1 - strong - mythic };
}

/** max: the most the item takes (src/worn.ts: 2 for most worn gear) */
export function rollSockets(chances: SocketChances, level: number, random: () => number = Math.random, max = MAX_SOCKETS): Socket[] {
  const { atLeast, strong, mythic } = chancesAt(chances, level);
  const r = random();
  const count = Math.min(max, MAX_SOCKETS, atLeast.filter((p) => r < p).length);
  return Array.from({ length: count }, () => {
    const t = random();
    const tier: Tier = t < mythic ? "mythic" : t < mythic + strong ? "strong" : "faint";
    return { tier, essence: null };
  });
}

/** an essence of a kind and level, how many */
export interface EssencePart { kind: string; level: number; qty: number }

/**
 * Fuse Essences: essences of different kinds that become one (worth at least what goes in, checked by tools/generate.ts).
 * The first part is what the crafter picks; it is in one fusion only. 1.3.0: Resolve binds armor magic to the body
 * (Deflection, Bound Resistance), so a fusion may also take parts of other levels than its result.
 */
export interface Fusion { from: EssencePart[]; to: { kind: string; level: number } }

/** capped essences of the same step that fuse into one that does both: [kind, how many][] → kind, for +1, +2, +3 */
const sameStep = (to: string, from: [string, number][]): Fusion[] =>
  CAPPED.map((level) => ({ from: from.map(([kind, qty]) => ({ kind, level, qty })), to: { kind: to, level } }));

export const FUSIONS: Fusion[] = [
  ...sameStep("honed", [["might", 1], ["edge", 2]]),
  ...sameStep("focus", [["spellstrike", 1], ["spellbind", 1]]),
  ...sameStep("deflection", [["warding", 1], ["resolve", 1]]),
  ...Object.keys(DAMAGE_TYPES).map((t) => ({
    from: [{ kind: `resist-${t}`, level: 5, qty: 1 }, { kind: "resolve", level: 1, qty: 1 }], to: { kind: `bound-resist-${t}`, level: 5 },
  })),
];

/** the id of a fusion or branch: its result */
export const stepKey = (to: { kind: string; level: number }) => `${to.kind}:${to.level}`;

/**
 * Meld Essences, a branch (1.3.0): three of a level become another kind instead of the next level of their own (three
 * Fire Ward IV: a Fire Ward V, or a Fire Resistance; three Strength II: a Strength III, or a Strength Score III).
 */
export interface Branch { from: EssencePart; to: { kind: string; level: number } }
export const BRANCHES: Branch[] = [
  ...Object.keys(DAMAGE_TYPES).map((t) => ({ from: { kind: `ward-${t}`, level: 4, qty: 3 }, to: { kind: `resist-${t}`, level: 5 } })),
  ...Object.keys(ABILITIES).map((a) => ({ from: { kind: `ability-${a}`, level: 2, qty: 3 }, to: { kind: `score-${a}`, level: 3 } })),
];
