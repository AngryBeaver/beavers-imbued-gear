// Loot from a body (GAME-RULES.md "Loot"): a loot module (Beaver's Looting) asks
// this module for the gear a creature drops and for the essences part of its coins come as. The rules are here,
// the search and the coins are the loot module's.
//
//   dropsGear(actor)          a creature of humanoid form: type humanoid, giant or dragon; a real weapon or armor (or a
//                             natural one named like a made weapon: a Balor's Flame Whip); it changes its shape; a name
//                             of the setting "gearNames"; never a beast, ooze or plant; the GM's flag decides above all
//   rollGear(actor, opts)     25 / 35 / 50 % (setting "lootMode"): one piece of gear (item data), weapon / armor / worn kinds weighted by the DMG
//   specialtiesOf(actor)      what the creature stands out for → essence kinds, strongest first
//   essencesFor(actor, gp)    the essence rule: a lucky find, then from the top level the coins pay for down; what is
//                             left of the coins

import { ABILITIES, DAMAGE_TYPES, FLAW_CHANCE, FLAW_CREATURES, FLAW_SKILLS, FLAW_SPLIT, FLAW_SPLIT_AIMED, KINDS, allowed, essencePrice, essenceWorth, flawCut, flawsOf, kindOf, levelOf, narrowable, rollFlaws } from "./catalogue.ts";
import type { EssenceKind, Flaw, FlawAvoid } from "./catalogue.ts";
import { MODULE, essenceItemData } from "./dnd5e.ts";
import { LOOT_ICONS } from "./loot-icons.ts";
import { ring } from "./rings.ts";
import { rollSocketsFor } from "./sockets.ts";
import { isSolo } from "./trophy-magic.ts";
import type { Worn } from "./worn.ts";

const g = () => globalThis as any;
type Random = () => number;

/* ---------------------------------------------------------------- */
/*  What a creature is                                               */
/* ---------------------------------------------------------------- */

const ELEMENTS = ["acid", "cold", "fire", "force", "lightning", "necrotic", "poison", "psychic", "radiant", "thunder"];
const PHYSICAL = ["bludgeoning", "piercing", "slashing"];
/** humanoid in form though its stat block shows only natural attacks: the default of the setting "gearNames" */
export const DEFAULT_GEAR_NAMES = "zombie, ghoul, ghast, mummy, lich, hag, rakshasa, sahuagin, vampire, wight, ghost, specter, "
  + "wraith, banshee, revenant, mind flayer, yuan-ti, naga, medusa, lamia, oni, cambion, succubus, incubus, devil, demon, "
  + "lizardfolk, gnoll, kuo-toa, troglodyte, grimlock, bullywug, kobold, goblin, orc, ogre, troll, minotaur, centaur, "
  + "sphinx, dryad, harpy, drider, satyr";
/** never gear, whatever else matches (the GM's flag still can) */
const NO_GEAR_TYPES = ["beast", "ooze", "plant"];
/** a natural weapon named like a made one (a Balor's Flame Whip, a Solar's Flying Sword) → the base weapon it drops */
const MADE: [RegExp, string][] = [
  [/\bwhip\b/i, "whip"], [/\b(great)?sword\b|\bblade\b/i, "longsword"], [/\bscimitar\b/i, "scimitar"],
  [/\bspear\b|\bharpoon\b/i, "spear"], [/\btrident\b/i, "trident"], [/\bhammer\b/i, "warhammer"], [/\bmace\b/i, "mace"],
  [/\bmaul\b/i, "maul"], [/\b(great)?axe\b/i, "battleaxe"], [/\bglaive\b/i, "glaive"], [/\bhalberd\b/i, "halberd"],
  [/\bclub\b/i, "club"], [/\bdagger\b/i, "dagger"], [/\bjavelin\b/i, "javelin"], [/\bstaff\b/i, "quarterstaff"],
  [/\bshortbow\b/i, "shortbow"], [/\bcrossbow\b/i, "lightcrossbow"], [/\blongbow\b|\bbow\b/i, "longbow"],
];
/** a body part, though named like a weapon (an Iron Golem's Bladed Arm, a Manticore's Tail Spike) */
const BODY_PART = /\b(arm|tail|vine|claw|horn|fang|tusk|wing|leg|foreleg|tentacle|hair)\b/i;

/** the names of the setting as one pattern of whole words ("hag" finds a Green Hag, not a Haggler) */
let namesCache: [string, RegExp] | undefined;
function gearNames(): RegExp {
  let text = DEFAULT_GEAR_NAMES;
  try { text = String(g().game?.settings?.get(MODULE, "gearNames") ?? DEFAULT_GEAR_NAMES); } catch { /* not registered */ }
  if (namesCache?.[0] !== text) {
    const words = text.split(/[,;\n]/).map((w) => w.trim()).filter(Boolean)
      .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+"));
    namesCache = [text, words.length ? new RegExp(`\\b(?:${words.join("|")})s?\\b`, "i") : /(?!)/];
  }
  return namesCache[1];
}

const valuesOf = (set: any): string[] => (set ? [...(set.value ?? set)].map(String) : []);
const num = (v: unknown) => Number(v) || 0;

/** the parts of a creature the rules look at (dnd5e 6) */
export function profileOf(actor: any) {
  const s = actor?.system ?? {};
  const items = [...(actor?.items ?? [])];
  const weapons = items.filter((i) => i.type === "weapon");
  const real = weapons.filter((i) => i.system?.type?.value !== "natural" && i.system?.type?.value !== "siege");
  const armor = items.filter((i) => i.type === "equipment" && ["light", "medium", "heavy", "shield"].includes(i.system?.type?.value));
  const feats = items.filter((i) => i.type === "feat").map((i) => String(i.name));
  const spells = items.filter((i) => i.type === "spell").length;
  const damage = new Set<string>();
  for (const i of items) {
    for (const t of valuesOf(i.system?.damage?.base?.types)) damage.add(t);
    for (const a of i.system?.activities ?? []) for (const p of a.damage?.parts ?? []) for (const t of valuesOf(p.types)) damage.add(t);
  }
  const ranges = s.attributes?.senses?.ranges ?? s.attributes?.senses ?? {};
  const typesOf = (i: any) => [...valuesOf(i.system?.damage?.base?.types),
    ...[...(i.system?.activities ?? [])].flatMap((a: any) => (a.damage?.parts ?? []).flatMap((p: any) => valuesOf(p.types)))];
  // claws, bites, slams: a natural attack that deals physical damage (a Mage's Arcane Burst is a natural weapon too)
  const bodily = weapons.filter((i) => i.system?.type?.value === "natural" && typesOf(i).some((t) => PHYSICAL.includes(t)));
  // a natural weapon named like a made one: the base weapon it stands for (none for a construct: it is its body)
  const made = s.details?.type?.value === "construct" ? [] : weapons
    .filter((i) => i.system?.type?.value === "natural" && !BODY_PART.test(String(i.name)))
    .map((i) => String(i.system?.type?.baseItem || MADE.find(([re]) => re.test(String(i.name)))?.[1] || ""))
    .filter(Boolean);
  return {
    name: String(actor?.name ?? ""),
    type: String(s.details?.type?.value ?? ""),
    subtype: String(s.details?.type?.subtype ?? ""),
    cr: num(s.details?.cr),
    hp: num(s.attributes?.hp?.max),
    ac: num(s.attributes?.ac?.value),
    abilities: Object.fromEntries(Object.entries(s.abilities ?? {}).map(([k, v]: [string, any]) => [k, num(v?.value)])) as Record<string, number>,
    skills: Object.fromEntries(Object.entries(s.skills ?? {}).filter(([, v]: [string, any]) => num(v?.value) > 0).map(([k, v]: [string, any]) => [k, num(v?.total)])) as Record<string, number>,
    immune: valuesOf(s.traits?.di), resists: valuesOf(s.traits?.dr),
    move: s.attributes?.movement ?? {}, senses: ranges,
    weapons: real, made, natural: weapons.length - real.length, armor, feats, spells, damage: [...damage],
    caster: spells > 0 || feats.some((f) => /Spellcasting/i.test(f)),
    /** a spellcaster without weapons or natural attacks: drops only simple weapons, light armor (and a wand or rod) */
    spellsOnly: (spells > 0 || feats.some((f) => /Spellcasting/i.test(f))) && !real.length && !bodily.length,
    spellAbility: String(s.attributes?.spellcasting ?? ""),
  };
}
type Profile = ReturnType<typeof profileOf>;
const hasFeat = (p: Profile, re: RegExp) => p.feats.some((f) => re.test(f));

/** does a body drop gear: a creature of humanoid form (the GM's flag "dropsGear" decides above all) */
export function dropsGear(actor: any): boolean {
  const flag = actor?.flags?.[MODULE]?.dropsGear;
  if (flag === true || flag === false) return flag;
  // Beaver's Looting 2.2: the Gamemaster set Search the Body to "always" on the NPC sheet
  if (actor?.flags?.["beavers-looting"]?.search === "always") return true;
  const p = profileOf(actor);
  if (NO_GEAR_TYPES.includes(p.type)) return false;
  if (["humanoid", "giant", "dragon"].includes(p.type)) return true;
  if (p.weapons.length || p.made.length || p.armor.length) return true;
  if (/lycanthrope|shapechanger/i.test(p.subtype) || hasFeat(p, /Shape-?Shift|Change Shape|Polymorph/i)) return true;
  return gearNames().test(p.name);
}

/* ---------------------------------------------------------------- */
/*  Gear                                                             */
/* ---------------------------------------------------------------- */

export const GEAR_CHANCE = 0.25;

/**
 * the setting "Loot from bodies": only the gear (the essences: "Magical essences"). gear: the chance of a
 * drop, legendary: of a creature with legendary actions or resistance; plus: loot levels added for its sockets; min:
 * sockets at least; tier: strong and mythic sockets that many times as often
 */
export const LOOT_MODES = {
  low: { gear: 0.25, legendary: 0.25, plus: 0, min: 0, tier: 1 },
  normal: { gear: 0.35, legendary: 0.7, plus: 2, min: 0, tier: 2 }, // 1.5.0: no socket for sure (CR + 2 is enough)
  high: { gear: 0.5, legendary: 1, plus: 5, min: 1, tier: 3 },
} as const;
export type LootMode = keyof typeof LOOT_MODES;
export function lootMode(): (typeof LOOT_MODES)[LootMode] {
  try {
    return LOOT_MODES[g().game.settings.get(MODULE, "lootMode") as LootMode] ?? LOOT_MODES.normal;
  } catch {
    return LOOT_MODES.normal;
  }
}
const isLegendary = (actor: any): boolean => (Number(actor?.system?.resources?.legact?.max) || 0) > 0
  || hasFeat(profileOf(actor), /^Legendary (Resistance|Actions)/i);
/** how many magic items of a kind the DMG has (dnd-dungeon-masters-guide, equipment): the weight of a drop */
/** a creature with weapons or armor of its own drops one of those this often (else a worn item) */
export const OWN_SHARE = 0.6;
export const GEAR_WEIGHTS:Record<"weapon" | "armor" | Worn, number> = {
  weapon: 66, armor: 25, ring: 26, neck: 17, cloak: 13, head: 12, boots: 10, belt: 8, hands: 7, robe: 6, wand: 15, rod: 8,
};
/** the plain worn items of this module's compendium (tools/generate.ts) */
export const LOOT_PACK = `${MODULE}.imbuing`;

/** one of the kinds, by weight */
function weighted<T extends string>(weights: Partial<Record<T, number>>, random: Random): T | undefined {
  const entries = Object.entries(weights).filter(([, w]) => (w as number) > 0) as [T, number][];
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let r = random() * total;
  for (const [k, w] of entries) if ((r -= w) < 0) return k;
  return entries.at(-1)?.[0];
}

const pick = <T>(list: T[], random: Random): T | undefined => list[Math.floor(random() * list.length)];

/** the plain weapons and armor of dnd5e (the 2024 equipment, else the 2014 items); read once */
let basic: Promise<any[]> | undefined;
const basicEquipment = () => (basic ??= readBasicEquipment());
async function readBasicEquipment(): Promise<any[]> {
  const packs = ["dnd5e.equipment24", "dnd5e.items"].map((id) => g().game.packs.get(id)).filter(Boolean);
  for (const pack of packs) {
    const docs = await pack.getDocuments();
    const plain = docs.filter((d: any) => ["weapon", "equipment"].includes(d.type) && !d.system?.rarity
      && !(d.system?.properties?.has?.("mgc")) && d.system?.type?.value !== "natural");
    if (plain.length) return plain;
  }
  return [];
}
const isWeapon = (d: any) => d.type === "weapon" && /^(simple|martial)[MR]$/.test(d.system?.type?.value ?? "") && !/ammo/i.test(d.system?.type?.value ?? "");
const isArmor = (d: any) => d.type === "equipment" && ["light", "medium", "heavy", "shield"].includes(d.system?.type?.value);
const baseKey = (d: any) => String(d.system?.identifier ?? d.system?.type?.baseItem ?? "").toLowerCase();

/** a plain weapon: of the kind the creature fights with, else any; only simple ones for a creature with only spells */
async function plainWeapon(p: Profile, random: Random) {
  const all = (await basicEquipment()).filter(isWeapon);
  const simpleOnly = p.spellsOnly;
  const allowed = simpleOnly ? all.filter((d) => /^simple/.test(d.system.type.value)) : all;
  const own = new Set([...p.weapons.map((w) => String(w.system?.type?.baseItem ?? "").toLowerCase()), ...p.made].filter(Boolean));
  const mine = allowed.filter((d) => own.has(baseKey(d)));
  return pick(mine.length ? mine : allowed, random);
}

/** plain armor: the creature's own kind, else by its Armor Class (light up to 12, medium up to 15, heavy above) */
async function plainArmor(p: Profile, random: Random) {
  const all = (await basicEquipment()).filter(isArmor);
  const own = new Set(p.armor.map((a) => String(a.system?.type?.baseItem ?? "").toLowerCase()).filter(Boolean));
  const mine = all.filter((d) => own.has(baseKey(d)));
  if (mine.length) return pick(mine, random);
  const weight = p.spellsOnly ? "light" : p.ac <= 12 ? "light" : p.ac <= 15 ? "medium" : "heavy";
  return pick(all.filter((d) => d.system.type.value === weight), random);
}

let wornDocs: Promise<any[]> | undefined;
/** a plain worn item of this module's compendium, with a picture of its kind at random */
async function plainWorn(kind: Worn, random: Random) {
  wornDocs ??= g().game.packs.get(LOOT_PACK)?.getDocuments() ?? Promise.resolve([]);
  const doc = (await wornDocs)!.find((d: any) => d.flags?.[MODULE]?.worn === kind);
  if (!doc) return undefined;
  const data = doc.toObject();
  data.img = pick(LOOT_ICONS[kind] ?? [], random) ?? data.img;
  data.flags[MODULE] = { ...data.flags[MODULE], iconRolled: true };
  data._stats = { ...data._stats, compendiumSource: doc.uuid };
  return data;
}

/**
 * a Loot Item (Ring, Boots …) landing in an inventory for the first time, e.g. dragged from the compendium: a picture
 * of its kind at random, like a dropped one. Once: the flag iconRolled goes with the item, so a trade keeps its
 * picture; a picture set by hand (not the compendium's) stays.
 */
export function rollIconOnCreate(item: any) {
  if (!item.parent || item.parent.documentName !== "Actor") return;
  const f = item.flags?.[MODULE];
  // a loot result (Beaver's Looting) brings the picture rolled for it, so the crafting card shows the same
  if (f?.lootIcon) {
    // the picture is the item's now: the flag goes (Foundry 14 deletes a field by ForcedDeletion, not "-=")
    const ForcedDeletion = g().foundry?.data?.operators?.ForcedDeletion;
    item.updateSource({ img: f.lootIcon, [`flags.${MODULE}.iconRolled`]: true, [`flags.${MODULE}.lootIcon`]: ForcedDeletion ? new ForcedDeletion() : null });
    return;
  }
  const list = f?.worn ? LOOT_ICONS[f.worn] : undefined;
  if (!list?.length || f.iconRolled) return;
  const img = item.img === list[0] ? pick(list, Math.random) ?? item.img : item.img;
  item.updateSource({ img, [`flags.${MODULE}.iconRolled`]: true });
}

/**
 * the gear a body drops, or undefined: 25 % for a creature of humanoid form; the kind weighted by the DMG (armor the
 * likelier the higher the creature's AC; wands and rods only from spellcasters). Its sockets are rolled by the CR when
 * it lands in an inventory (flags.beavers-imbued-gear.lootLevel).
 */
export async function rollGear(actor: any, { chance, random = Math.random }: { chance?: number; random?: Random } = {}) {
  if (!dropsGear(actor)) return undefined;
  const mode = lootMode();
  if (random() >= (chance ?? (isLegendary(actor) ? mode.legendary : mode.gear))) return undefined;
  const p = profileOf(actor);
  const weights: Partial<Record<keyof typeof GEAR_WEIGHTS, number>> = { ...GEAR_WEIGHTS };
  weights.armor = GEAR_WEIGHTS.armor * Math.min(2, Math.max(0.2, (p.ac - 10) / 5));
  if (!p.caster) weights.wand = weights.rod = 0;
  // a creature with weapons or armor of its own: mostly one of those (OWN_SHARE), else a worn item
  const ownWeapon = p.weapons.length > 0 || p.made.length > 0;
  const ownArmor = p.armor.length > 0;
  let kind: keyof typeof GEAR_WEIGHTS | undefined;
  if (ownWeapon || ownArmor) {
    kind = random() < OWN_SHARE
      ? weighted({ weapon: ownWeapon ? GEAR_WEIGHTS.weapon : 0, armor: ownArmor ? GEAR_WEIGHTS.armor : 0 }, random)
      : weighted({ ...weights, weapon: 0, armor: 0 }, random);
  } else kind = weighted(weights, random);
  const doc = kind === "weapon" ? await plainWeapon(p, random) : kind === "armor" ? await plainArmor(p, random)
    : kind ? await plainWorn(kind, random) : undefined;
  if (!doc) return undefined;
  const data = typeof doc.toObject === "function" ? doc.toObject() : doc;
  delete data._id;
  data.system = { ...data.system, quantity: 1, equipped: false };
  data.flags = { ...data.flags, [MODULE]: { ...data.flags?.[MODULE], lootLevel: Math.max(1, Math.round(p.cr)) } };
  data._stats = { ...data._stats, compendiumSource: doc.uuid ?? data._stats?.compendiumSource };
  return data;
}

/* ---------------------------------------------------------------- */
/*  Essences: what the creature stands out for                       */
/* ---------------------------------------------------------------- */

const SKILL_FEATS: [RegExp, string][] = [
  [/Keen (Sight|Smell|Hearing|Senses)/i, "skill-prc"], [/Ambush|Camouflage|Shadow Stealth|False Appearance/i, "skill-ste"],
  [/Pack Tactics|Tracker/i, "skill-sur"], [/Beast Speech|Animal/i, "skill-ani"], [/Healing|Restoration|Lay on Hands/i, "skill-med"],
  [/Charm|Seduc|Enthralling|Captivat/i, "skill-per"], [/Frightful Presence|Horrifying|Menac/i, "skill-itm"],
  [/Mimicry|Illusory|Deceptive/i, "skill-dec"], [/Song|Music|Performance/i, "skill-prf"], [/Nimble|Agile|Tumble/i, "skill-acr"],
];

/** hit points of a monster of that CR in the DMG's table, about */
const usualHp = (cr: number) => (cr < 1 ? 15 : 15 + 15 * cr);

/** what the creature stands out for, strongest first: [essence kind, why] (several of one kind: the best why) */
export function specialtiesOf(actor: any): { kind: string; why: string }[] {
  const p = profileOf(actor);
  const out: { kind: string; score: number; why: string }[] = [];
  const add = (kind: string, score: number, why: string) => { if (specialtyPiece(kind)) out.push({ kind, score, why }); };
  // 1.3.0: immune to a type gives its Resistance (level IV; below the Ward); 1.4.0: an element its Immunity (VI) first
  for (const t of p.immune) if (ELEMENTS.includes(t) || PHYSICAL.includes(t)) {
    add(`immune-${t}`, 7, `immune to ${t}`);
    add(`resist-${t}`, 6.5, `immune to ${t}`);
    add(`ward-${t}`, 6, `immune to ${t}`);
  }
  for (const t of p.resists) add(`ward-${t}`, ELEMENTS.includes(t) ? 4 : 3, `resists ${t}`);
  for (const t of p.damage) if (ELEMENTS.includes(t)) add(t, hasFeat(p, new RegExp(t, "i")) ? 6 : 5, `deals ${t}`);
  const physical = p.damage.filter((t) => PHYSICAL.includes(t));
  if (physical.length === 1 && !p.damage.some((t) => ELEMENTS.includes(t))) add(physical[0], 2, `deals ${physical[0]}`);
  if (hasFeat(p, /^Regeneration/i)) add("renewal", 7, "regenerates");
  if (hasFeat(p, /^Legendary Resistance/i)) add("resolve", 4, "legendary resistance");
  if (hasFeat(p, /^Magic Resistance/i)) add("spellward", 4, "magic resistance");
  for (const [a, v] of Object.entries(p.abilities)) if (v >= 20) add(`ability-${a}`, 3 + (v - 20) / 2, `${a} ${v}`);
  // 1.3.0: a score of 24 or more gives that ability's Score (levels III–VIII; below, the ability's checks)
  for (const [a, v] of Object.entries(p.abilities)) if (v >= 24) add(`score-${a}`, 3.5 + (v - 20) / 2, `${a} ${v}`);
  for (const [s, v] of Object.entries(p.skills)) if (v >= 10) add(`skill-${s}`, 3 + (v - 10) / 2, `${s} +${v}`);
  for (const [re, kind] of SKILL_FEATS) if (hasFeat(p, re)) add(kind, 2, "a trait");
  // 1.3.0: AC 20 or more without armor or shield (a deva, a monk): Deflection, the AC of worn gear
  if (p.ac >= 20 && !p.armor.length) add("deflection", 4.5 + (p.ac - 20), `AC ${p.ac} without armor`);
  if (p.ac >= 20) add("warding", 4 + (p.ac - 20), `AC ${p.ac}`);
  if (hasFeat(p, /^Parry|Deflect|Arrow/i) || (p.ac >= 18 && p.armor.some((a) => a.system?.type?.value === "shield"))) add("missileward", 3, "turns missiles aside");
  if (hasFeat(p, /^Multiattack/i) && Math.max(p.abilities.str ?? 0, p.abilities.dex ?? 0) >= 18) add("might", 3, "a strong fighter");
  if (hasFeat(p, /Pounce|Charge|Trampl|Siege Monster|Brute|Savage/i)) add("edge", 3, "hits hard");
  const mv = p.move;
  if (num(mv.walk) >= 40) add("swiftness", 2 + (num(mv.walk) - 40) / 10, `walks ${mv.walk} ft`);
  if (num(mv.swim) > 0 || hasFeat(p, /Amphibious|Water Breathing/i)) add("swimming", 2, "swims");
  if (num(mv.climb) > 0 || hasFeat(p, /Spider Climb/i)) add("climbing", 2, "climbs");
  const r = p.senses;
  if (num(r.truesight) > 0) add("truesight", 5, "truesight");
  if (num(r.blindsight) > 0) add("blindsight", 4, "blindsight");
  if (num(r.tremorsense) > 0) add("tremorsense", 4, "tremorsense");
  if (num(r.darkvision) >= 120) add("darkvision", 3, `darkvision ${r.darkvision} ft`);
  if (hasFeat(p, /Invisib|Displacement|Blur|Shape-?Shift|Incorporeal|Ethereal|Amorphous|Shadow Stealth|Nimble Escape/i)) add("blur", 3, "hard to hit or to pin down");
  if (p.caster) {
    add(p.spellAbility === "int" ? "spellstrike" : "spellbind", 3, "casts spells");
    if (p.spells >= 6) add("spellslot", 2.5, "many spells");
  }
  if (p.hp >= 1.5 * usualHp(p.cr)) add("vitality", 3, `tough (${p.hp} hp)`);
  if ((p.abilities.dex ?? 0) >= 18) add("alertness", 2, "quick");
  out.sort((a, b) => b.score - a.score);
  const seen = new Set<string>();
  const list = out.filter((o) => (seen.has(o.kind) ? false : (seen.add(o.kind), true))).map(({ kind, why }) => ({ kind, why }));
  // 1.4.0: what was its Bane: Vicious only against its type
  if (FLAW_CREATURES.includes(p.type)) list.push({ kind: `vicious|narrow-${p.type}`, why: `a ${p.type}` });
  return list;
}

/* ---------------------------------------------------------------- */
/*  Essences: the rule by the coins                                  */
/* ---------------------------------------------------------------- */

const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8];

/** an essence that can drop: its kind, its level, its flaws */
export interface Drop { kind: EssenceKind; level: number; flaws: Flaw[] }

/** a specialty: an essence kind, or one with flaws it always has ("vicious|narrow-undead", 1.4.0: what was a Bane) */
function specialtyPiece(id: string): { kind: EssenceKind; flaws: Flaw[] } | undefined {
  const [kind, ...flaws] = id.split("|");
  const k = kindOf(kind);
  return k ? { kind: k, flaws: flawsOf(flaws) } : undefined;
}

export { FLAW_CHANCE, FLAW_SPLIT, FLAW_SPLIT_AIMED };

/** the essences of a kind that count as this level (by their worth, with their flaws) */
function dropsAt(kind: EssenceKind, level: number, flaws: Flaw[]): Drop[] {
  return kind.levels.filter((l) => allowed(kind, l, flaws) && levelOf(essenceWorth(kind, l, flaws)) === level).map((l) => ({ kind, level: l, flaws }));
}

/** the plain essences of a kind at a level (by worth; 1.4.0: a shifted kind's level I is a higher worth) */
const plainAt = (kind: EssenceKind, level: number) => dropsAt(kind, level, []);

/** the cheapest plain essence of each level (I 50 gp, II 200 …): of the levelled kinds (a +N sits low in its band).
 *  1.5.0: the skills (from 20 gp) too: the coins buy essences by what they are worth now */
export const CHEAPEST: Record<number, number> = Object.fromEntries(LEVELS.map((l) => [l,
  Math.min(...KINDS.filter((k) => k.ladder === "scaling").flatMap((k) => plainAt(k, l).map((d) => essencePrice(d.kind, d.level))))]));
/** the base chance of an essence: a creature met in a group, one met alone (1.6.0: ×1.5) */
export const ESSENCE_BASE = { group: 0.15, solo: 0.225 };
/** @deprecated since 1.6.0: ESSENCE_BASE.group */
export const ESSENCE_CHANCE = ESSENCE_BASE.group;
/** the setting "Magical essences": the lucky find's chance × this */
export const ESSENCE_MODES = { low: 1, normal: 2, high: 3 } as const;
export type EssenceMode = keyof typeof ESSENCE_MODES;
export function essenceFactor(): number {
  try {
    return ESSENCE_MODES[g().game.settings.get(MODULE, "essenceMode") as EssenceMode] ?? ESSENCE_MODES.normal;
  } catch {
    return ESSENCE_MODES.normal;
  }
}
/** the regular drops go no lower than this many levels below the top level the coins pay for */
export const ESSENCE_DEPTH = 3;
/** a stray essence: any kind of the level, something a former victim of the creature carried */
export const STRAY_CHANCE = 0.1;

/** what an essence's flaws must never be: its own power (fire on a Fire essence, Dexterity checks on a Dexterity one) */
function avoidOf(kind: EssenceKind): FlawAvoid {
  return {
    types: Object.keys(DAMAGE_TYPES).filter((t) => kind.id.includes(t)),
    flaws: [...Object.keys(ABILITIES).filter((a) => kind.id.includes(a)).flatMap((a) => [`checks-${a}`, `saves-${a}`]),
      ...FLAW_SKILLS.filter((sk) => kind.id.includes(sk)).map((sk) => `skill-${sk}`)],
  };
}

/** the plain essences of every kind by level, with their prices (once: the loot asks for them many times) */
let plainByLevel: { drop: Drop; price: number }[][] | undefined;
const plainOfLevel = (level: number) => (plainByLevel ??= [0, ...LEVELS].map((l) => (l
  ? KINDS.flatMap((k) => plainAt(k, l)).map((drop) => ({ drop, price: essencePrice(drop.kind, drop.level) }))
  : [])))[level] ?? [];

/** the plain essence of a level: the creature's specialties (a kind not given yet first), a stray one now and then */
function essenceAt(level: number, specialties: string[], given: string[], gp: number | undefined, random: Random): Drop | undefined {
  type Piece = { kind: EssenceKind; flaws: Flaw[] };
  const at = (p: Piece) => dropsAt(p.kind, level, p.flaws).find((d) => gp === undefined || essencePrice(d.kind, d.level, d.flaws) <= gp);
  const fits = (p: Piece | undefined): p is Piece => !!p && !!at(p);
  const stray = () => pick(plainOfLevel(level).filter((p) => gp === undefined || p.price <= gp), random)?.drop;
  if (random() < STRAY_CHANCE) return stray();
  const own = specialties.map(specialtyPiece).filter(fits);
  const piece = own.find((p) => !given.includes(p.kind.id)) ?? own[0];
  return piece ? at(piece) : stray();
}

/**
 * a found essence's flaws (1.6.0): the chain of catalogue.ts rollFlaws, only those the essence can be; a specialty with
 * flaws of its own (Vicious only against its type) comes as it is. cut: the levels they take off, so the level whose
 * price measures the chance
 */
function withFlaws(d: Drop, level: number, random: Random): { drop: Drop; cut: number } {
  if (d.flaws.length) return { drop: d, cut: 0 };
  const flaws = rollFlaws(level, narrowable(d.kind) ? FLAW_SPLIT_AIMED : FLAW_SPLIT, avoidOf(d.kind), (list) => allowed(d.kind, d.level, list), random);
  return { drop: { ...d, flaws }, cut: flawCut(essenceWorth(d.kind, d.level), flaws) };
}

const topLevel = (gp: number) => [...LEVELS].reverse().find((l) => CHEAPEST[l] <= gp) ?? 0;

/** how a body's essences are rolled: met alone (base ×1.5), the mode of "Magical essences" (the lucky find ×1/×2/×3) */
export interface EssenceOptions { solo?: boolean; mode?: number }

/**
 * the essences part of a body's coins come as, and the coins left (GAME-RULES.md "Loot", ECONOMY.md "Essences"):
 * 1. a lucky find: an essence of the level above what the coins pay for, flaws first; chance base × mode × coins / its
 *    own price after the flaws (so it is worth base × mode × coins on average). It replaces one essence of the top level
 *    (takes the cheapest one's price; all the coins when they pay for none);
 * 2. from the highest level the coins pay for: an essence, flaws first; chance base × how often the cheapest essence of
 *    its level after the flaws fits. A hit takes the plain essence's price and starts again from the top, a miss goes
 *    one level down; two misses in a row end it; never lower than ESSENCE_DEPTH levels below the top level at first.
 */
export function essencesFor(actor: any, coins: number, random: Random = Math.random, options: EssenceOptions = {}) {
  const specialties = specialtiesOf(actor).map((s) => s.kind);
  const base = options.solo ? ESSENCE_BASE.solo : ESSENCE_BASE.group;
  const mode = options.mode ?? essenceFactor();
  const got: { kind: string; level: number; flaws?: Flaw[]; price: number; lucky?: boolean }[] = [];
  let gp = Math.max(0, coins);
  const top = topLevel(gp);
  if (top + 1 <= 8) {
    const d = essenceAt(top + 1, specialties, [], undefined, random);
    const f = d && withFlaws(d, top + 1, random);
    if (f && random() < (base * mode * gp) / essencePrice(f.drop.kind, f.drop.level, f.drop.flaws)) {
      got.push({ ...dropEntry(f.drop), lucky: true });
      gp = top ? gp - CHEAPEST[top] : 0;
    }
  }
  const floor = Math.max(1, top - ESSENCE_DEPTH);
  let level = topLevel(gp);
  let misses = 0;
  while (level >= floor) {
    const d = essenceAt(level, specialties, got.map((e) => e.kind), gp, random);
    const f = d && withFlaws(d, level, random);
    const times = f ? Math.floor(gp / CHEAPEST[level - f.cut]) : 0;
    if (f && times >= 1 && random() < base * times) {
      got.push(dropEntry(f.drop));
      // the plain essence's price (a flaw raises the chance only)
      gp -= essencePrice(d.kind, d.level, d.flaws);
      misses = 0;
      level = topLevel(gp);
    } else {
      if (++misses >= 2) break;
      level--;
    }
  }
  return { essences: got, coins: Math.max(0, gp) };
}

/** a drop as essencesFor lists it: kind id, level, flaws (only when flawed), price */
function dropEntry(d: Drop) {
  return { kind: d.kind.id, level: d.level, ...(d.flaws.length ? { flaws: d.flaws } : {}), price: essencePrice(d.kind, d.level, d.flaws) };
}

const sameDrop = (f: any, e: { kind: string; level: number; flaws?: Flaw[] }) =>
  f?.kind === e.kind && f?.level === e.level && flawsOf(f?.flaws).join() === flawsOf(e.flaws).join();

/** the item data of the essences essencesFor gave */
export function essenceItems(essences: { kind: string; level: number; flaws?: Flaw[] }[]) {
  const out: Record<string, any>[] = [];
  for (const e of essences) {
    const kind = kindOf(e.kind);
    if (!kind) continue;
    const same = out.find((d) => sameDrop(d.flags?.[MODULE]?.essence, e));
    if (same) same.system.quantity += 1;
    else out.push(essenceItemData(kind, e.level, flawsOf(e.flaws)));
  }
  return out;
}

/* ---------------------------------------------------------------- */
/*  Beaver's Looting: its hooks                                      */
/* ---------------------------------------------------------------- */

/** gp per coin */
/**
 * "beavers-looting.loot": a body's loot is rolled (once, by its first search or Draw Essence). Part of what it is worth
 * comes as essences (the search keeps the rest of the coins, Draw Essence gives the essences); a creature of humanoid
 * form drops gear (the search gives it).
 */
export async function fillLoot(actor: any, loot: { worth: number; items: any[]; essences: any[] }, token?: any) {
  // items the Gamemaster dropped on the NPC sheet (Looting 2.2): without sockets of their own they roll them by its CR
  const cr = Math.max(1, Math.round(Number(actor?.system?.details?.cr) || 0));
  // (item data, or a reference { uuid, flags } of the search's results)
  for (const d of loot.items) {
    const f = d?.flags?.[MODULE];
    if (!d || f?.sockets || (f?.lootLevel !== undefined && f?.lootLevel !== null)) continue;
    d.flags = { ...d.flags, [MODULE]: { ...f, lootLevel: cr } };
  }
  // the worth in gp (Looting 2.1.0); what is left of it becomes the coins of the search
  // 1.6.0: a creature met alone gives more (legendary, a lair, the only one of its kind in the fight)
  const { essences, coins } = essencesFor(actor, Number(loot.worth) || 0, Math.random, { solo: isSolo(actor, token) });
  loot.essences.push(...(await essenceRefs(essences)));
  loot.worth = coins;
  const gear = await rollGear(actor);
  // its sockets are rolled with the loot: the chat card of the search shows them, the item gets them
  const sockets = gear ? rollSocketsFor(gear, lootMode()) : undefined;
  if (gear && sockets) gear.flags[MODULE].sockets = sockets;
  const uuid = gear?._stats?.compendiumSource;
  if (gear && uuid) {
    // a result of the search: the plain item by reference, its loot level, sockets and picture as flags (Crafting 5.3.2)
    const f = gear.flags?.[MODULE] ?? {};
    loot.items.push({ uuid, name: gear.name, img: gear.img, qty: 1, flags: { [MODULE]: { lootLevel: f.lootLevel, ...(sockets ? { sockets } : {}), ...(f.worn ? { lootIcon: gear.img } : {}) } } });
  } else if (gear) loot.items.push(gear);
}

let essenceIndex: Promise<any[]> | undefined;
/**
 * the essences as references to this module's compendium: { uuid, name, img, qty, flags? }. A flawed one (1.4.0) is the
 * compendium's essence of its kind and level with its flaws as flags: main.ts gives it its price and description when it
 * is made (preCreateItem)
 */
async function essenceRefs(essences: { kind: string; level: number; flaws?: Flaw[] }[]) {
  essenceIndex ??= g().game.packs.get(LOOT_PACK)?.getIndex({ fields: [`flags.${MODULE}.essence`] }).then((i: any) => [...i]) ?? Promise.resolve([]);
  const index = await essenceIndex!;
  const out: { uuid: string; name: string; img: string; qty: number; flaws: Flaw[]; flags?: Record<string, any> }[] = [];
  for (const e of essences) {
    const entry = index.find((d: any) => d.flags?.[MODULE]?.essence?.kind === e.kind && d.flags?.[MODULE]?.essence?.level === e.level);
    if (!entry) continue;
    const flaws = flawsOf(e.flaws);
    const same = out.find((r) => r.uuid === entry.uuid && r.flaws.join() === flaws.join());
    if (same) same.qty += 1;
    else {
      const packFlaws = flawsOf(entry.flags?.[MODULE]?.essence?.flaws);
      const flags = flaws.join() === packFlaws.join() ? undefined : { [MODULE]: { essence: { kind: e.kind, level: e.level, flaws } } };
      out.push({ uuid: entry.uuid, name: entry.name, img: entry.img, qty: 1, flaws, ...(flags ? { flags } : {}) });
    }
  }
  return out.map(({ flaws: _f, ...r }) => r);
}

/** "beavers-looting.offer": search a creature that drops gear (a troll, a medusa); draw essences of any creature */
export function offerLoot(kind: string, actor: any, answer: { offer: boolean }) {
  if (kind === "loot" && dropsGear(actor)) answer.offer = true;
  if (kind === "essence" && specialtiesOf(actor).length) answer.offer = true;
}

/** looted gear (a loot level of its own) is never the same as another item: it isn't stacked onto one, so it rolls its sockets */
function registerNoStacking() {
  const bsi = g().beaversSystemInterface;
  if (!bsi?.addExtension) return;
  const looted = (c: any) => c?.flags?.[MODULE]?.lootLevel !== undefined && c?.flags?.[MODULE]?.lootLevel !== null;
  bsi.addExtension(MODULE, {
    componentAddFlags: ["lootLevel"],
    componentIsSame: (a: any, b: any, same: boolean) => same && !looted(a) && !looted(b),
  });
}

export function listenLooting() {
  Hooks.once("ready", registerNoStacking);
  Hooks.on("beavers-looting.loot", (body: any, loot: any, waitFor: (p: Promise<unknown>) => void) => {
    if (body?.actor) waitFor(fillLoot(body.actor, loot, body.token));
  });
  // the chat card of the crafting (Crafting 5.3.2): looted gear shows its sockets in its row
  Hooks.on("beavers-crafting.chatCardResult", (result: any, row: { extra: string }) => {
    const sockets = result?.data?.flags?.[MODULE]?.sockets;
    if (Array.isArray(sockets) && sockets.length) row.extra += `<span class="${MODULE}-dots">${sockets.map((s: any) => ring(s, "dot")).join("")}</span>`;
  });
  Hooks.on("beavers-looting.offer", (kind: string, body: any, answer: { offer: boolean }) => {
    if (body?.actor) offerLoot(kind, body.actor, answer);
  });
}
