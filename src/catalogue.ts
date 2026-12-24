// The essences and their numbers (FEATURES.md 2, 4). Pure data and functions, no Foundry: the generator of the
// compendium (tools/generate.ts) and the module use the same.
//
// An essence does one thing in one kind of item (weapon, armor, gear). Two ladders:
// - scaling: levels 1–8, melded 3 → 1, worth 3^(level − 1)
// - capped: +1 / +2 / +3, melded 10 → 1, worth 2 / 20 / 200 (Focus, Warding: twice that). Edge 1 / 3 / 9:
//   damage only, priced like the extra damage dice (Fire I 1, II 1d4, III 1d6), melded 3 → 1. Might 3 / 22 / 220 and Honed 5 / 42 / 420: Honed is fused from one
//   Might and two Edge, so it is worth what goes in; Might +2 is level IV, its first step takes 7
// - Missile Ward: worth × 3, so +2 against ranged stays below Warding +1 (Cloak of Protection) against all
// The numbers follow the DMG 2024: 100 gp per worth, two levels per rarity (common 100 gp,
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
export type Special = "blur" | "renewal" | "vicious" | "missileWard" | "spellWard";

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
  /**
   * 1.4.0 (FEATURES.md 11): levels its worth is raised by, × 3^shift. 1: the DMG prices it only by items that need
   * attunement (Robe of Eyes, Rod of the Pact Keeper …), so the plain essence is a level more and an attuned one costs
   * what it did before. Steps beyond VIII exist only attuned.
   */
  shift?: number;
  /** where its price sits in its level's price band (0 … 1, the top is the plain worth × 100 gp); see priceOf */
  pricePosition?: number;
}

export const TIERS: Tier[] = ["faint", "strong", "mythic"];
/** the most worth an essence may have to fit a socket of this tier (faint up to II or a +1, strong up to V) */
export const TIER_MAX_WORTH: Record<Tier, number> = { faint: 3, strong: 81, mythic: Infinity };
export const MAX_SOCKETS = 6;
export const GP_PER_WORTH = 100;
export const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

/**
 * The price bands: a level's prices lie above the top of the level below and up to the worth of a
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
 * The price of an essence in gp: the worth × 100 gp, or by its place in its level's band. Two rules always hold,
 * checked by tools/generate.ts: the price lies in its level's band, and it is at least what the essences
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
  return kind.worths?.[level] ?? base * (kind.worthFactor ?? 1) * 3 ** (kind.shift ?? 0);
}

/** the most worth a level holds: the worth of a plain essence of that level, so a plain level n is
 *  level n and every melding step (× 3 or more) ends in a higher level; VIII holds everything above VII */
export const LEVEL_MAX_WORTH = [0, 1, 3, 9, 27, 81, 243, 729, Infinity];

/** the level of an essence (or of what an item holds) by its worth: its orb, its rarity, its recipe DCs */
export function levelOf(worth: number): number {
  let level = 1;
  while (level < 8 && worth > LEVEL_MAX_WORTH[level]) level++;
  return level;
}

/** the level of a worth without the cap at VIII, for names (1.4.0: steps beyond VIII, IX and X, exist only attuned) */
export function nameLevel(worth: number): number {
  let level = 1;
  while (level < 10 && worth > 3 ** (level - 1)) level++;
  return level;
}

/** the smallest socket an essence of this worth fits */
export function tierFor(worth: number): Tier {
  return TIERS.find((t) => fits(t, worth))!;
}

/**
 * how many essences of this level one melding step takes: the worth ratio to the next level (3, or 10 for a +N), rounded
 * up (1.4.0: no recipe makes worth; Might +1 → +2 eight, Honed +1 → +2 nine)
 */
export function meldCount(kind: EssenceKind, level: number): number | undefined {
  const next = kind.levels[kind.levels.indexOf(level) + 1];
  return next ? Math.ceil(worthOf(kind, next) / worthOf(kind, level) - 1e-9) : undefined;
}

/** rarity by worth: an essence by its own, an item by the sum of its filled sockets */
export function rarityOf(worth: number): Rarity {
  if (worth <= 0) return "";
  // by level, two levels a rarity as the DMG's ×10 a rarity: I common, II–III uncommon, IV–V rare,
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
/** extra damage of a weapon essence; Vicious Weapon (2d6, no attunement) rare: V (1.4.0, FEATURES.md 11) */
const EXTRA_DAMAGE = ["", "1", "1d4", "1d6", "2d4", "2d6", "3d6", "4d6", "5d6"];
/** the flat reduction of an armor ward; Ring of Warmth (cold −2d8) uncommon */
const WARD = [0, 2, 5, 9, 12, 15, 20, 25, 30];
/** miss chance in %; Cloak of Displacement rare */
const BLUR = [0, 5, 10, 15, 20, 25, 30, 35, 40];
/** Missile Ward: AC against ranged attacks; Arrow-Catching Shield (+2, attuned) rare. 1.5.0 (the DMG's maximum bonus
 *  by rarity): +1 / +2 / +3 at II / IV / VI (data levels 1, 3, 5), a level below Warding */
const MISSILE_WARD = [0, 1, 0, 2, 0, 3];
/** Spell Ward, I–V: saving throws against spells; Mantle of Spell Resistance rare */
const SPELL_WARD = [0, 1, 2, 3, 4, 5];
/** hit points per character level (per level instead of %, native in dnd5e); IV = the Tough feat */
const VITALITY = [0, 0.5, 1, 1.5, 2, 2.5, 3, 4, 5];
/** walking speed in feet; Boots of Speed rare */
const SWIFTNESS = [0, 5, 10, 15, 20, 30, 40, 50, 60];
/** climbing speed in feet, I–V */
const MOVE = [0, 10, 20, 30, 40, 60];
/** swimming speed in feet, I–V; Ring of Swimming (40, no attunement) uncommon: III (1.4.0, a level down) */
const SWIM = [0, 20, 30, 40, 60, 80];
/** initiative, I–V; Sentinel Shield uncommon */
const ALERTNESS = [0, 1, 2, 3, 4, 5];
/** a skill, I–VII (1.5.0): +1 / +3 / +5, then advantage, advantage +2 / +4 / +6. The DMG prices
 *  one skill's +5 (Gloves of Thievery) and its advantage (Boots of Elvenkind) alike: uncommon, 400 gp, no attunement */
const SKILL = [0, 1, 3, 5, 0, 2, 4, 6];
/** from this level a skill essence gives advantage */
const SKILL_ADVANTAGE = 4;
/** an ability's checks (and so its skills): +1 / +2 / +3 / +4 at II / IV / VI / VIII (data levels 1, 3, 5, 7, shifted),
 *  the DMG's maximum bonus by rarity (1.5.0); the Stone of Good Luck (+1, attuned) uncommon */
const ABILITY = [0, 1, 0, 2, 0, 3, 0, 4];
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

/** 1.4.0: priced only by DMG items that need attunement, so the plain essence is a level more (FEATURES.md 11) */
const ATTUNED_ANCHOR = 1;
const shifted = <K extends EssenceKind>(kind: K): K => ({ ...kind, shift: ATTUNED_ANCHOR });
/** bludgeoning, piercing, slashing: most attacks deal one of them, so their resistance is worth two levels more */
const PHYSICAL = new Set(["bludgeoning", "piercing", "slashing"]);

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
    // 1.4.0: priced by the Vicious Weapon (no attunement), as before; the attuned Flame Tongue is a level below
    kinds.push(scaling(type, d.name, "weapon", d.img, ALL,
      (l) => `A hit with this weapon deals ${EXTRA_DAMAGE[l]} extra ${type} damage.`,
      (l) => [{ on: "item", key: "activities[attack].damage.parts", type: "add", value: damagePart(EXTRA_DAMAGE[l], type) }]));
  }
  // 1.4.0: Vicious, the extra damage of the weapon's own type (Vicious Weapon, 2d6 rare: V), replaces
  // Bane: Bane was Vicious only against a creature type, now the flaw "only against" (Dragon Slayer: 3d6 at VI − 1 = V)
  kinds.push(scaling("vicious", "Vicious", "weapon", "icons/weapons/swords/sword-runed-glowing.webp", ALL,
    (l) => `A hit with this weapon deals ${EXTRA_DAMAGE[l]} extra damage of the weapon's type.`, undefined, "vicious"));

  // armor and shields
  kinds.push(capped("warding", "Warding", "armor", "icons/equipment/shield/heater-steel-boss-red.webp", "Armor Class",
    (n) => [{ on: "item", key: "system.armor.magicalBonus", type: "add", value: n }], 2));
  // 1.4.0 (FEATURES.md 14): an element's Ward ends at V, its Immunity (VI) is better than any Ward above; bludgeoning,
  // piercing, slashing keep I–VIII (no immunity, smaller hits)
  for (const [type, d] of Object.entries(DAMAGE_TYPES)) {
    kinds.push(scaling(`ward-${type}`, `${d.name} Ward`, "armor", d.img, PHYSICAL.has(type) ? ALL : range(1, 5),
      (l) => `${d.name} damage you take is reduced by ${WARD[l]}.`,
      (l) => [{ on: "actor", key: `system.traits.dm.amount.${type}`, type: "add", value: `-${WARD[l]}` }]));
  }
  // 1.3.0: resistance, one essence (its data level 5): a branch of melding (BRANCHES). 1.4.0 (FEATURES.md 11): priced by
  // the Ring of Resistance (no attunement, rare) a level below it, as it is in its own slot: worth 27 (IV); bludgeoning,
  // piercing, slashing two levels more, worth 243 (VI)
  for (const [type, d] of Object.entries(DAMAGE_TYPES)) {
    kinds.push({ ...scaling(`resist-${type}`, `${d.name} Resistance`, "armor", d.img, [5],
      () => `You have resistance to ${type} damage.`,
      () => [{ on: "actor", key: "system.traits.dr.value", type: "add", value: type }]), worths: { 5: PHYSICAL.has(type) ? 243 : 27 } });
  }
  // 1.4.0 (FEATURES.md 14): Immunity, the elements only, VI (one essence, its data level 6): from three Ward V or nine
  // Resistance (BRANCHES); Periapt of Proof against Poison (rare, attuned): attuned it counts as V
  for (const [type, d] of Object.entries(DAMAGE_TYPES)) {
    if (PHYSICAL.has(type)) continue;
    kinds.push({ ...scaling(`immune-${type}`, `${d.name} Immunity`, "armor", d.img, [6],
      () => `You have immunity to ${type} damage.`,
      () => [{ on: "actor", key: "system.traits.di.value", type: "add", value: type }]), worths: { 6: 243 } });
  }
  kinds.push(shifted(scaling("blur", "Blur", "armor", "icons/magic/air/air-smoke-casting.webp", ALL,
    (l) => `A hit against you misses on a ${BLUR[l]} % chance.`, undefined, "blur")));
  // worth × 3: +2 against ranged stays below Warding +1 against everything
  kinds.push({ ...scaling("missileward", "Missile Ward", "armor", "icons/skills/ranged/arrow-flying-white-blue.webp", [1, 3, 5],
    (l) => `Your Armor Class against ranged attacks ${sign(MISSILE_WARD[l])}.`, undefined, "missileWard"), worthFactor: 3 });
  // 1.4.0: Missile Ward stays unshifted (its anchor, the Arrow-Catching Shield, needs attunement): shifted, AC against
  // ranged attacks alone would cost as much as Warding's AC against all
  kinds.push(shifted(scaling("spellward", "Spell Ward", "armor", "icons/magic/defensive/shield-barrier-blue.webp", range(1, 5),
    (l) => `Saving throws against spells ${sign(SPELL_WARD[l])}.`, undefined, "spellWard")));

  // worn gear
  kinds.push(shifted(capped("resolve", "Resolve", "gear", "icons/magic/defensive/shield-barrier-glowing-blue.webp", "Saving throws",
    (n) => [{ on: "actor", key: "system.rolls.ability.save.bonus", type: "add", value: `+${n}` }])));
  kinds.push(shifted(capped("spellstrike", "Spellstrike", "gear", "icons/magic/fire/projectile-fireball-orange.webp", "Spell attack rolls", spellAttack)));
  kinds.push(shifted(capped("spellbind", "Spellbind", "gear", "icons/magic/symbols/runes-star-pentagon-blue.webp", "Spell save DC", spellDc)));
  kinds.push(shifted(capped("focus", "Focus", "gear", "icons/weapons/staves/staff-ornate-purple.webp", "Spell attack rolls and spell save DC",
    (n) => [...spellAttack(n), ...spellDc(n)], 2)));
  kinds.push(scaling("vitality", "Vitality", "gear", "icons/magic/life/heart-glowing-red.webp", ALL,
    (l) => `Your hit point maximum increases by ${VITALITY[l]} for each of your levels (rounded down).`,
    (l) => [{ on: "actor", key: "system.attributes.hp.bonuses.level", type: "add", value: `+${VITALITY[l]}` }]));
  kinds.push(shifted(scaling("renewal", "Renewal", "gear", "icons/magic/life/cross-worn-green.webp", ALL,
    (l) => (l <= 4
      ? `At the start of your turn in combat you gain ${RENEWAL[l]} temporary hit points.`
      : `At the start of your turn in combat you regain ${RENEWAL[l]} hit points, unless you took fire or acid damage since your last turn.`),
    undefined, "renewal")));
  kinds.push(scaling("swiftness", "Swiftness", "gear", "icons/equipment/feet/boots-leather-simple-brown.webp", ALL,
    (l) => `Your walking speed increases by ${SWIFTNESS[l]} feet.`,
    (l) => [{ on: "actor", key: "system.attributes.movement.speeds.walk", type: "add", value: SWIFTNESS[l] }]));
  kinds.push(scaling("swimming", "Swimming", "gear", "icons/creatures/fish/fish-carp-green.webp", range(1, 5),
    (l) => `You have a swimming speed of ${SWIM[l]} feet.`,
    (l) => [{ on: "actor", key: "system.attributes.movement.speeds.swim", type: "upgrade", value: SWIM[l] }]));
  kinds.push(scaling("climbing", "Climbing", "gear", "icons/tools/hand/claws-climbing.webp", range(1, 5),
    (l) => `You have a climbing speed of ${MOVE[l]} feet.`,
    (l) => [{ on: "actor", key: "system.attributes.movement.speeds.climb", type: "upgrade", value: MOVE[l] }]));
  kinds.push(scaling("alertness", "Alertness", "gear", "icons/magic/perception/eye-slit-orange.webp", range(1, 5),
    (l) => `Initiative ${sign(ALERTNESS[l])}.`,
    (l) => [{ on: "actor", key: "system.attributes.init.bonus", type: "add", value: `+${ALERTNESS[l]}` }]));
  for (const [id, s] of Object.entries(SKILLS)) {
    kinds.push(scaling(`skill-${id}`, s.name, "gear", "icons/sundries/books/book-symbol-triangle-silver-blue.webp", range(1, 7),
      (l) => (l < SKILL_ADVANTAGE ? `${s.name} checks ${sign(SKILL[l])}.`
        : `${s.name} checks have advantage${SKILL[l] ? ` and ${sign(SKILL[l])}` : ""}.`),
      (l) => [
        ...(SKILL[l] ? [{ on: "actor" as const, key: `system.skills.${id}.roll.bonus`, type: "add" as const, value: `+${SKILL[l]}` }] : []),
        ...(l >= SKILL_ADVANTAGE ? [{ on: "actor" as const, key: `system.skills.${id}.roll.mode`, type: "add" as const, value: 1 }] : []),
      ]));
  }
  for (const [id, name] of Object.entries(ABILITIES)) {
    kinds.push(shifted(scaling(`ability-${id}`, name, "gear", "icons/sundries/books/book-symbol-canterbury-cross.webp", [1, 3, 5, 7],
      (l) => `${name} checks, and so every skill of ${name}, ${sign(ABILITY[l])}.`,
      (l) => [{ on: "actor", key: `system.abilities.${id}.check.roll.bonus`, type: "add", value: `+${ABILITY[l]}` }])));
  }
  // 1.3.0: an ability score at least, III–VIII: a branch of melding nine of the ability's checks II (BRANCHES; 1.5.0, was three)
  for (const [id, name] of Object.entries(ABILITIES)) {
    kinds.push(shifted(scaling(`score-${id}`, `${name} Score`, "gear", "icons/sundries/books/book-symbol-canterbury-cross.webp", range(3, 8),
      (l) => `Your ${name} score is at least ${SCORE[l]}.`,
      (l) => [{ on: "actor", key: `system.abilities.${id}.value`, type: "upgrade", value: SCORE[l] }])));
  }
  // 1.3.0: Resolve binds armor magic to the body (FUSIONS): Warding + Resolve of the same bonus → Deflection (Ring and
  // Cloak of Protection, Bracers of Defense). 1.4.0 (FEATURES.md 11): a power in the wrong slot costs more, two levels
  // for a combat power (AC): Warding's worth × 9
  kinds.push(capped("deflection", "Deflection", "gear", "icons/magic/defensive/shield-barrier-deflect-gold.webp", "Armor Class",
    (n) => [{ on: "actor", key: "system.attributes.ac.bonus", type: "add", value: `+${n}` }], { 1: 36, 2: 360, 3: 3600 }));
  // Resistance + Resolve +1 → the same resistance in worn gear (Ring of Resistance, no attunement, rare): a level more
  // than in armor (1.4.0, the wrong slot), worth 81, the top of level V's prices; bludgeoning, piercing, slashing 729
  for (const [type, d] of Object.entries(DAMAGE_TYPES)) {
    kinds.push({ ...scaling(`bound-resist-${type}`, `Bound ${d.name} Resistance`, "gear", d.img, [5],
      () => `You have resistance to ${type} damage.`,
      () => [{ on: "actor", key: "system.traits.dr.value", type: "add", value: type }]), worths: { 5: PHYSICAL.has(type) ? 729 : 81 } });
  }
  // 1.4.0: Immunity + Resolve +3 → the same immunity in worn gear, a level more (VII)
  for (const [type, d] of Object.entries(DAMAGE_TYPES)) {
    if (PHYSICAL.has(type)) continue;
    kinds.push({ ...scaling(`bound-immune-${type}`, `Bound ${d.name} Immunity`, "gear", d.img, [7],
      () => `You have immunity to ${type} damage.`,
      () => [{ on: "actor", key: "system.traits.di.value", type: "add", value: type }]), worths: { 7: 729 } });
  }
  // levels 1–8 are spell levels 1–8 (a 9th would need a 9th orb); the slot is added after dnd5e computed the slots
  kinds.push(scaling("spellslot", "Spell Slot", "gear", "icons/magic/symbols/rune-sigil-black-pink.webp", ALL,
    (l) => `You have one extra spell slot of level ${l}. A new slot starts expended and returns on a long rest.`,
    (l) => [{ on: "actor", key: `system.spells.spell${l}.max`, type: "add", value: 1, phase: "final" }]));
  // 1.4.0: Tremorsense, Blindsight, Truesight are priced by the Robe of Eyes (attunement): shifted; Darkvision by the
  // Goggles of Night (none)
  const sense = (id: string, name: string, img: string, feet: number[], levels: number[]) => {
    const kind = scaling(id, name, "gear", img, levels,
      (l) => `You have ${id} out to ${feet[l]} feet.`,
      (l) => [{ on: "actor", key: `system.attributes.senses.ranges.${id}`, type: "upgrade", value: feet[l] }]);
    kinds.push(id === "darkvision" ? kind : shifted(kind));
  };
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
 * Price positions, only for plain ladders (worth 3^(level − 1)): what is strong for its level keeps
 * the top of the band (Blur, Spell Slot, Force, Radiant), what is narrow or often resisted is cheaper.
 */
function pricePositionOf(kind: EssenceKind): number | undefined {
  if (kind.ladder !== "scaling" || kind.worthFactor !== undefined) return undefined;
  const id = kind.id;
  // a bound resistance costs what is fused into it and more: the top of its band (1.3.0)
  // an Immunity at the top too (1.4.0): it costs at least the nine Resistances melded into it
  if (["blur", "spellslot", "force", "radiant"].includes(id) || id.startsWith("bound-resist-") || /^(bound-)?immune-/.test(id)) return undefined;
  if (id === "vitality") return 0.5;
  // 1.5.0: a skill +5 (III) costs about the Gloves of Thievery's 400 gp (each step at least three of the one before)
  if (id.startsWith("skill-")) return 1 / 6;
  // Ward I reduces by 2 and costs 75 gp; the higher levels follow a little cheaper too
  if (id.startsWith("ward-")) return 0.75;
  if (id === "poison" || id.startsWith("ability-") || ["swimming", "climbing", "darkvision"].includes(id)) return 0.6;
  return 0.8;
}

export const KINDS: EssenceKind[] = buildKinds().map((k) => ({ ...k, pricePosition: pricePositionOf(k) }));
const BY_ID = new Map(KINDS.map((k) => [k.id, k]));

export function kindOf(id: string): EssenceKind | undefined {
  return BY_ID.get(id);
}

/** the values of the special effects, for this module's hooks */
export const SPECIAL = { blur: BLUR, renewal: RENEWAL, vicious: EXTRA_DAMAGE, missileWard: MISSILE_WARD, spellWard: SPELL_WARD };

/** by its level, for every essence: "Fire Essence III"; Might +2 (worth 30) is "Might Essence V",
 *  what it does is in its description */
export function essenceName(kind: EssenceKind, level: number): string {
  // VIII holds everything above (Deflection +3); only the steps beyond VIII that exist attuned (1.4.0) are IX and X
  const worth = worthOf(kind, level);
  return `${kind.name} Essence ${ROMAN[level > plainMax(kind) ? nameLevel(worth) : levelOf(worth)]}`;
}

/* ---------------------------------------------------------------- */
/*  Flaws (1.4.0, FEATURES.md 11)                                     */
/* ---------------------------------------------------------------- */

/**
 * A flaw is a condition on an essence or a trophy, never an essence of its own: it lives in the
 * piece and stays with it when it is unsocketed, sold or socketed again. The piece keeps its name; a small icon shows
 * the flaw; it counts as fewer levels for its worth, price, rarity and the socket it fits. Flaws are found, never
 * crafted; Meld Essences takes one out of the same essences, Fuse Essences with a trophy (FEATURES.md 11).
 * A flaw is a drawback that stays: a curse is none, Remove Curse ends it.
 *   attuned           −1  its item needs attunement (an attuned piece binds the whole item); the DMG prices an attuned
 *                         item like a plain one of the same rarity, with a little more power
 *   vulnerable-<t>    −1  vulnerability to a damage type while it works; bludgeoning, piercing, slashing −2 (a monster
 *                         deals them three to four times as often as an element: 24–45 % of the SRD's, 3–12 %)
 *   exposed-<c>       −1  creatures of a type have advantage on attack rolls against you (12 types: the SRD's from 3 %)
 *   narrow-<c>        −1  it works only against creatures of a type (Dragon Slayer: 3d6 against dragons cost like the
 *                         Vicious Weapon's 2d6 against all); only an essence aimed at a target: damage, to hit
 *   disadvantage-<c>  −1  disadvantage on your attack rolls against creatures of a type (Demon Armor)
 *   checks-<a>        −1  disadvantage on an ability's checks, so on all its skills
 *   skill-prc, -ste   −1  disadvantage on Perception (its passive −5) or Stealth; other single skills are no flaw
 *   saves-<a>         −1  disadvantage on Strength, Intelligence or Charisma saves; Dexterity, Constitution, Wisdom −2
 * (the checks, skills and saves are dnd5e's own roll modes, with and without midi-qol)
 */
export type Flaw = string;

export interface FlawDef {
  id: Flaw;
  name: string;
  /** levels it takes off */
  levels: number;
  /** a Font Awesome icon, shown small on the piece */
  icon: string;
  describe: string;
  /** what it changes on the owner while it works (vulnerable) */
  changes: Change[];
  /** this module's own code reads it from an effect of its own while it works (exposed) */
  marker?: boolean;
}

/** the most levels flaws take off together */
export const FLAW_CAP = 4;
/** the creature types of exposed and narrow: those of 3 % of the SRD's monsters or more (not Ooze, Plant) */
export const FLAW_CREATURES = Object.keys(CREATURE_TYPES).filter((t) => t !== "ooze" && t !== "plant");
const PHYSICAL_TYPES = ["bludgeoning", "piercing", "slashing"];
/** the kinds narrow can be on: aimed at a target (the extra damage, Vicious, Might, Edge, Honed) */
export const narrowable = (kind: EssenceKind) => !!DAMAGE_TYPES[kind.id] || ["vicious", "might", "edge", "honed"].includes(kind.id);
/** the skills whose disadvantage is a flaw (the others are too small) */
export const FLAW_SKILLS = ["prc", "ste"];
/** the saves whose disadvantage takes two levels off */
const HARD_SAVES = ["dex", "con", "wis"];

const plural = (t: string) => (t === "undead" ? "Undead" : `${CREATURE_TYPES[t]}s`);

/** a flaw by its id, or undefined (an unknown one, e.g. the "cursed" of a 1.4.0 test world, counts for nothing) */
export function flawOf(id: Flaw): FlawDef | undefined {
  if (id === "attuned") {
    return { id, name: "Attuned", levels: 1, icon: "fa-solid fa-link", changes: [],
      describe: "Attuned: it works only while its item is attuned; the item needs attunement." };
  }
  const [, what, type] = id.match(/^(vulnerable|exposed|narrow)-(\w+)$/) ?? [];
  if (what === "vulnerable" && DAMAGE_TYPES[type]) {
    return { id, name: `Vulnerable to ${DAMAGE_TYPES[type].name}`, levels: PHYSICAL_TYPES.includes(type) ? 2 : 1, icon: "fa-solid fa-heart-crack",
      describe: `Vulnerable: while it works you have vulnerability to ${type} damage.`,
      changes: [{ on: "actor", key: "system.traits.dv.value", type: "add", value: type }] };
  }
  if (what === "exposed" && FLAW_CREATURES.includes(type)) {
    return { id, name: `Exposed to ${plural(type)}`, levels: 1, icon: "fa-solid fa-crosshairs", changes: [], marker: true,
      describe: `Exposed: while it works ${plural(type).toLowerCase()} have advantage on attack rolls against you.` };
  }
  if (what === "narrow" && FLAW_CREATURES.includes(type)) {
    return { id, name: `Only against ${plural(type)}`, levels: 1, icon: "fa-solid fa-bullseye", changes: [],
      describe: `Narrow: it works only against ${plural(type).toLowerCase()}.` };
  }
  const [, more, of] = id.match(/^(disadvantage|checks|skill|saves)-(\w+)$/) ?? [];
  const mode = (key: string): Change[] => [{ on: "actor", key, type: "add", value: -1 }];
  if (more === "disadvantage" && FLAW_CREATURES.includes(of)) {
    return { id, name: `Disadvantage against ${plural(of)}`, levels: 1, icon: "fa-solid fa-hand", changes: [], marker: true,
      describe: `Disadvantage: while it works your attack rolls against ${plural(of).toLowerCase()} have disadvantage.` };
  }
  if (more === "checks" && ABILITIES[of]) {
    return { id, name: `Disadvantage on ${ABILITIES[of]} checks`, levels: 1, icon: "fa-solid fa-circle-down",
      changes: mode(`system.abilities.${of}.check.roll.mode`),
      describe: `Clumsy: while it works your ${ABILITIES[of]} checks, and so its skills, have disadvantage.` };
  }
  if (more === "skill" && FLAW_SKILLS.includes(of)) {
    return { id, name: `Disadvantage on ${SKILLS[of].name}`, levels: 1, icon: "fa-solid fa-circle-down",
      changes: mode(`system.skills.${of}.roll.mode`),
      describe: `Clumsy: while it works your ${SKILLS[of].name} checks have disadvantage${of === "prc" ? " (your passive Perception −5)" : ""}.` };
  }
  if (more === "saves" && ABILITIES[of]) {
    return { id, name: `Disadvantage on ${ABILITIES[of]} saves`, levels: HARD_SAVES.includes(of) ? 2 : 1, icon: "fa-solid fa-shield-halved",
      changes: mode(`system.abilities.${of}.save.roll.mode`),
      describe: `Frail: while it works your ${ABILITIES[of]} saving throws have disadvantage.` };
  }
  return undefined;
}

/** the known flaws of a list, sorted, each once */
export function flawsOf(list: unknown): Flaw[] {
  if (!Array.isArray(list)) return [];
  return [...new Set(list.filter((f): f is string => typeof f === "string" && !!flawOf(f)))].sort();
}

/** the narrow flaw of a list: its creature type, or undefined */
export function narrowOf(flaws: Flaw[]): string | undefined {
  return flaws.map((f) => f.match(/^narrow-(\w+)$/)?.[1]).find(Boolean);
}

/** the levels flaws take off together, before the cap */
export const flawSum = (flaws: Flaw[]) => flaws.reduce((n, f) => n + (flawOf(f)?.levels ?? 0), 0);

/**
 * A found piece's flaws (1.6.0): 20 % for a flaw, and with one 20 % for another while one more fits (a flaw needs twice
 * its levels: level II–III one level, IV–V two …, at most FLAW_CAP). Which flaw: attuned most often, a vulnerability
 * (an element twice as often as a weapon type), exposed to or disadvantage against a creature type, clumsy (an
 * ability's checks, or Perception, Stealth), a save; a piece aimed at a target can also be narrow (essences only).
 */
export const FLAW_CHANCE = 0.2;
export const FLAW_SPLIT: [string, number][] = [["attuned", 0.4], ["vulnerable", 0.2], ["exposed", 0.1], ["disadvantage", 0.1], ["clumsy", 0.1], ["saves", 0.1]];
export const FLAW_SPLIT_AIMED: [string, number][] = [["attuned", 0.35], ["vulnerable", 0.15], ["exposed", 0.1], ["disadvantage", 0.1], ["clumsy", 0.05], ["saves", 0.05], ["narrow", 0.2]];

/** what a piece's flaws must never be: its own power turned against it */
export interface FlawAvoid {
  /** damage types it protects against or deals: no vulnerability to them */
  types?: string[];
  /** flaw ids it can't have (checks-wis on what gives advantage on Wisdom checks, exposed-* …); a trailing * a prefix */
  flaws?: string[];
}

const avoided = (id: Flaw, avoid: FlawAvoid) => (avoid.flaws ?? []).some((a) => (a.endsWith("*") ? id.startsWith(a.slice(0, -1)) : id === a))
  || (avoid.types ?? []).some((t) => id === `vulnerable-${t}`);

/** one flaw of the split, by chance, or undefined when the one drawn can't be (avoided, or had already) */
export function drawFlaw(split: [string, number][], avoid: FlawAvoid, had: Flaw[], random: () => number): Flaw | undefined {
  const pick = <T>(list: T[]): T | undefined => list[Math.floor(random() * list.length)];
  const r = random();
  let at = 0;
  const which = split.find(([, p]) => r < (at += p))?.[0] ?? "attuned";
  const types = Object.keys(DAMAGE_TYPES).flatMap((t) => (PHYSICAL_TYPES.includes(t) ? [t] : [t, t]));
  const abilities = Object.keys(ABILITIES);
  const clumsy = [...abilities.flatMap((a) => [`checks-${a}`, `checks-${a}`]), ...FLAW_SKILLS.map((sk) => `skill-${sk}`)];
  const ok = (id: Flaw) => !avoided(id, avoid) && !had.includes(id) && !(id.startsWith("narrow-") && narrowOf(had));
  const flaw = which === "vulnerable" ? pick(types.map((t) => `vulnerable-${t}`).filter(ok))
    : which === "exposed" || which === "narrow" || which === "disadvantage" ? pick(FLAW_CREATURES.map((c) => `${which}-${c}`).filter(ok))
    : which === "clumsy" ? pick(clumsy.filter(ok))
    : which === "saves" ? pick(abilities.map((a) => `saves-${a}`).filter(ok))
    : ok(which) ? which : undefined;
  return flaw;
}

/**
 * the flaws a found piece of this level comes with: the chain of FLAW_CHANCE; fits(flaws) says whether the piece can
 * be so flawed (its levels, its kind). A flaw drawn that doesn't fit is drawn again a few times, then the chain ends.
 */
export function rollFlaws(level: number, split: [string, number][], avoid: FlawAvoid, fits: (flaws: Flaw[]) => boolean, random: () => number): Flaw[] {
  const flaws: Flaw[] = [];
  while (2 * (flawSum(flaws) + 1) <= Math.min(level, 2 * FLAW_CAP) && random() < FLAW_CHANCE) {
    let next: Flaw[] | undefined;
    for (let i = 0; i < 5 && !next; i++) {
      const f = drawFlaw(split, avoid, flaws, random);
      const list = f ? flawsOf([...flaws, f]) : undefined;
      if (list && 2 * flawSum(list) <= Math.min(level, 2 * FLAW_CAP) && fits(list)) next = list;
    }
    if (!next) break;
    flaws.splice(0, flaws.length, ...next);
  }
  return flaws;
}

/**
 * how many levels the flaws take off a worth: the stronger the flaw, the cheaper; several add up,
 * at most FLAW_CAP; never more than half its levels (a flawed essence exists only where its flaws take their full
 * levels off, see allowed; this holds a trophy's up)
 */
export function flawCut(worth: number, flaws: Flaw[]): number {
  return Math.max(0, Math.min(flawSum(flaws), FLAW_CAP, Math.floor(nameLevel(worth) / 2)));
}

/** a worth with the flaws of its piece */
export function flawedWorth(worth: number, flaws: Flaw[] = []): number {
  return worth / 3 ** flawCut(worth, flaws);
}

/** a price in gp with the flaws of its piece (worth: the piece's own) */
export function flawedPrice(gp: number, worth: number, flaws: Flaw[] = []): number {
  const cut = flawCut(worth, flaws);
  return cut ? roundUp(gp / 3 ** cut) : gp;
}

/** the worth of an essence with flaws */
export function essenceWorth(kind: EssenceKind, level: number, flaws: Flaw[] = []): number {
  return flawedWorth(worthOf(kind, level), flaws);
}

/**
 * the price of an essence with flaws: like a plain one (priceOf), by the worth its flaws leave: its place in that
 * level's band, and at least what the same flawed essences melded into it cost (the steps beyond VIII, whose plain
 * price would be squeezed into VIII's band, so get theirs)
 */
export function essencePrice(kind: EssenceKind, level: number, flaws: Flaw[] = []): number {
  if (!flawCut(worthOf(kind, level), flaws)) return priceOf(kind, level);
  const worth = essenceWorth(kind, level, flaws);
  const l = levelOf(worth);
  const inBand = kind.pricePosition === undefined ? worth * GP_PER_WORTH : priceBottom(l) + (priceTop(l) - priceBottom(l)) * kind.pricePosition;
  const i = kind.levels.indexOf(level);
  const prev = i > 0 ? kind.levels[i - 1] : undefined;
  const melded = prev !== undefined && meldable(kind, prev, flaws) ? meldCount(kind, prev)! * essencePrice(kind, prev, flaws) : 0;
  return roundUp(Math.max(inBand, melded));
}

/** the highest level of a kind that exists without attunement (1.4.0: the steps a shift pushes beyond VIII don't) */
export function plainMax(kind: EssenceKind): number {
  return kind.shift && kind.ladder === "scaling" ? 8 - kind.shift : Infinity;
}

/** the flaws a level of a kind can't be without: attuned beyond plainMax */
export function minFlaws(kind: EssenceKind, level: number): Flaw[] {
  return level > plainMax(kind) ? ["attuned"] : [];
}

/** can a kind have this flaw: narrow only an essence aimed at a target */
export function flawFits(kind: EssenceKind, flaw: Flaw): boolean {
  return !!flawOf(flaw) && (!flaw.startsWith("narrow-") || narrowable(kind));
}

/**
 * can this level of the kind exist with these flaws: they fit it, it has those it can't be without, and they take their
 * full levels off (a flawed essence exists from twice its flaws' levels, attuned from II; so the
 * same flaws always meld)
 */
export function allowed(kind: EssenceKind, level: number, flaws: Flaw[]): boolean {
  if (!kind.levels.includes(level) || !minFlaws(kind, level).every((f) => flaws.includes(f))) return false;
  if (!flaws.every((f) => flawFits(kind, f)) || flaws.filter((f) => f.startsWith("narrow-")).length > 1) return false;
  return 2 * Math.min(flawSum(flaws), FLAW_CAP) <= nameLevel(worthOf(kind, level));
}

/** can three (ten) of this flawed essence meld into the next level: it exists with these flaws at both */
export function meldable(kind: EssenceKind, level: number, flaws: Flaw[]): boolean {
  const next = kind.levels[kind.levels.indexOf(level) + 1];
  if (next === undefined || !allowed(kind, level, flaws) || !allowed(kind, next, flaws)) return false;
  return flawCut(worthOf(kind, level), flaws) === flawCut(worthOf(kind, next), flaws);
}

/**
 * Meld Essences takes a flaw out ("the same essence is a meld"): this many of the same essence with
 * the same flaws give one of the same level without that flaw, 3 per level it takes off (worth kept); undefined: it
 * can't (an attuned-only step keeps its attunement)
 */
export function meldOutCount(kind: EssenceKind, level: number, flaws: Flaw[], flaw: Flaw): number | undefined {
  if (!flaws.includes(flaw) || !allowed(kind, level, flaws)) return undefined;
  const rest = flaws.filter((f) => f !== flaw);
  if (!allowed(kind, level, rest)) return undefined;
  const worth = worthOf(kind, level);
  return 3 ** (flawCut(worth, flaws) - flawCut(worth, rest));
}

/** Fuse Essences takes a flaw out with a trophy (any trophy worth the gap or more): the gap */
export function flawGap(kind: EssenceKind, level: number, flaws: Flaw[], flaw: Flaw): number {
  return essenceWorth(kind, level, flaws.filter((f) => f !== flaw)) - essenceWorth(kind, level, flaws);
}

/** the key of a piece: kind and level, and its flaws (stacks, melding, crafting refs); unflawed "fire:3" as before */
export function pieceKey(kind: string, level: number, flaws: Flaw[] = []): string {
  return flaws.length ? `${kind}:${level}|${flaws.join(",")}` : `${kind}:${level}`;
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
  /** a trophy (src/trophies.ts): its id, and the ids of the effects and activities it put on the item (an essence:
   *  its effects, the first one and those of its flaws) */
  trophy?: string;
  /** 1.4.0: the flaws of the essence or trophy (flawsOf) */
  flaws?: Flaw[];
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
  const flaws = flawsOf(f.flaws);
  if (f.trophy) {
    const t = trophyById(f.trophy);
    // a flawed trophy's price on its item is already its flawed one (main.ts sets it)
    return t ? { worth: flawedWorth(trophyWorth(t), flaws), gp: gpOf(f.item?.system?.price) } : undefined;
  }
  const kind = kindOf(f.kind);
  return kind ? { worth: essenceWorth(kind, f.level, flaws), gp: essencePrice(kind, f.level, flaws) } : undefined;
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
 * The socket roll by loot level: the level of what the item comes from (the slain creature's CR,
 * the character's level, or the GM's choice), 1–20. atLeast[n − 1] is the chance that an item has n or more sockets;
 * between two anchor levels the chances are interpolated. Each socket is strong with the chance strong, mythic with the
 * chance mythic, else faint (without them, as before: strong as often as 3 or more sockets, mythic as 4 or more).
 * Rebalanced: sockets are rare, a second one rarer still, so two faint sockets (2 × Fire II, 520 gp) do not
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

/**
 * 1.4.0 (FEATURES.md 14): a fusion never makes worth; binding to the
 * body pays the wrong slot with Resolve: Deflection +1 Resolve +2, +2 Resolve +3, +3 six Resolve +3; a Bound Resistance
 * Resolve +2 (bludgeoning, piercing, slashing +3), a Bound Immunity Resolve +3
 */
export const FUSIONS: Fusion[] = [
  // Honed only at +1 (1.4.0: Might +2 and two Edge +2 are 28, Honed +2 42; +2 and +3 by melding Honed)
  { from: [{ kind: "might", level: 1, qty: 1 }, { kind: "edge", level: 1, qty: 2 }], to: { kind: "honed", level: 1 } },
  ...sameStep("focus", [["spellstrike", 1], ["spellbind", 1]]),
  ...([[1, 2, 1], [2, 3, 1], [3, 3, 6]] as const).map(([n, resolve, qty]) => ({
    from: [{ kind: "warding", level: n, qty: 1 }, { kind: "resolve", level: resolve, qty }], to: { kind: "deflection", level: n },
  })),
  ...Object.keys(DAMAGE_TYPES).map((t) => ({
    from: [{ kind: `resist-${t}`, level: 5, qty: 1 }, { kind: "resolve", level: PHYSICAL.has(t) ? 3 : 2, qty: 1 }], to: { kind: `bound-resist-${t}`, level: 5 },
  })),
  ...Object.keys(DAMAGE_TYPES).filter((t) => !PHYSICAL.has(t)).map((t) => ({
    from: [{ kind: `immune-${t}`, level: 6, qty: 1 }, { kind: "resolve", level: 3, qty: 1 }], to: { kind: `bound-immune-${t}`, level: 7 },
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
  // 1.4.0: Resistance IV from three Ward III; bludgeoning, piercing, slashing (VI) from three Ward V
  ...Object.keys(DAMAGE_TYPES).map((t) => ({ from: { kind: `ward-${t}`, level: PHYSICAL.has(t) ? 5 : 3, qty: 3 }, to: { kind: `resist-${t}`, level: 5 } })),
  // 1.4.0 (FEATURES.md 14): Immunity VI from three Ward V, or nine Resistance (two levels, the worth exact)
  ...Object.keys(DAMAGE_TYPES).filter((t) => !PHYSICAL.has(t)).flatMap((t) => [
    { from: { kind: `ward-${t}`, level: 5, qty: 3 }, to: { kind: `immune-${t}`, level: 6 } },
    { from: { kind: `resist-${t}`, level: 5, qty: 9 }, to: { kind: `immune-${t}`, level: 6 } },
  ]),
  // 1.5.0: the ability's checks skip a level (II, IV, …): nine of II, the same worth as the three of III before
  ...Object.keys(ABILITIES).map((a) => ({ from: { kind: `ability-${a}`, level: 1, qty: 9 }, to: { kind: `score-${a}`, level: 3 } })),
];
