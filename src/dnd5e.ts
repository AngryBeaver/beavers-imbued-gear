// The dnd5e part (dnd5e 6 on Foundry 14): which items take sockets, how an essence becomes an effect, rarity and
// price. Other systems would get a file like this one.

import { ROMAN, essenceName, filledValue, kindOf, levelOf, priceOf, rarityOf, worthOf } from "./catalogue.ts";
import type { EssenceKind, Filled, Rarity, Slot } from "./catalogue.ts";
import { chargesOf, describeTrophy, trophyById, trophyOfData } from "./trophies.ts";
import type { ActivityDef, Trophy, Uses } from "./trophies.ts";

export const MODULE = "beavers-imbued-gear";
/** the loot type of an essence item (CONFIG.DND5E.lootTypes) */
export const ESSENCE_TYPE = "essence";

/** the painted icon of an essence (tools/icons.ts), shipped with the module */
export const essenceIcon = (kind: EssenceKind, level: number) => `modules/${MODULE}/icons/essences/${kind.id}-${level}.webp`;

const ARMOR = new Set(["light", "medium", "heavy", "shield"]);
const NO_GEAR = new Set(["natural", "vehicle"]);
const NO_WEAPON = new Set(["natural", "siege"]);

/** the kind of item for essences, or undefined: the item takes no sockets */
export function slotOf(item: any): Slot | undefined {
  const type = item?.type;
  const sub = item?.system?.type?.value;
  if (type === "weapon") return NO_WEAPON.has(sub) ? undefined : "weapon";
  if (type === "equipment") {
    if (ARMOR.has(sub)) return "armor";
    return NO_GEAR.has(sub) ? undefined : "gear";
  }
  return undefined;
}

/** the essence an item is: flags.beavers-imbued-gear.essence = { kind, level } */
export function essenceOf(item: any): { kind: EssenceKind; level: number } | undefined {
  const e = item?.flags?.[MODULE]?.essence;
  const kind = e ? kindOf(e.kind) : undefined;
  return kind && kind.levels.includes(e.level) ? { kind, level: e.level } : undefined;
}

/** the effect an essence puts on its item: an enchantment for changes of the item, a transfer effect otherwise */
export function effectData(kind: EssenceKind, level: number, socket: number): Record<string, any> {
  const onItem = kind.changes(level).filter((c) => c.on === "item");
  const onActor = kind.changes(level).filter((c) => c.on === "actor");
  const enchant = onItem.length > 0;
  const changes = (enchant ? onItem : onActor).map((c) => ({
    key: c.key, type: c.type, value: typeof c.value === "object" ? c.value : String(c.value), ...(c.phase ? { phase: c.phase } : {}),
  }));
  return {
    name: essenceName(kind, level),
    img: essenceIcon(kind, level),
    type: enchant ? "enchantment" : "base",
    transfer: true,
    description: `<p>${kind.describe(level)}</p>`,
    system: { changes },
    flags: { [MODULE]: { socket, kind: kind.id, level } },
  };
}

/* ---------------------------------------------------------------- */
/*  Trophies (src/trophies.ts)                                        */
/* ---------------------------------------------------------------- */

/** the trophy an item is: a loot item of Beaver's Looting whose identifier (or name) is in the table */
export function trophyOf(item: any): Trophy | undefined {
  if (item?.type !== "loot" || item?.flags?.[MODULE]?.essence) return undefined;
  return trophyOfData(item);
}

/** the effects a trophy puts on its item: one for the item (an enchantment), one for its owner, one per special */
export function trophyEffectsData(t: Trophy, socket: number, img: string): Record<string, any>[] {
  const flags = (more: Record<string, unknown> = {}) => ({ [MODULE]: { socket, trophy: t.id, ...more } });
  const changes = (on: "item" | "actor") => t.changes.filter((c) => c.on === on).map((c) => ({
    key: c.key, type: c.type, value: typeof c.value === "object" ? c.value : String(c.value), ...(c.phase ? { phase: c.phase } : {}),
  }));
  const base = { name: t.name, img, transfer: true, description: `<p>${describeTrophy(t)}</p>` };
  const out: Record<string, any>[] = [];
  const onItem = changes("item");
  const onActor = changes("actor");
  if (onItem.length) out.push({ ...base, type: "enchantment", system: { changes: onItem }, flags: flags() });
  if (onActor.length) out.push({ ...base, type: "base", system: { changes: onActor }, flags: flags() });
  // this module's own code (Blur, Spell Ward, Bane) reads the essence kind and level from the effect (specials.ts)
  for (const s of t.specials ?? []) out.push({ ...base, type: "base", system: { changes: [] }, flags: flags({ kind: s.kind, level: s.level }) });
  return out;
}

/** what fills a socket, to show it: an essence or a trophy */
export function pieceOf(f: Filled | null | undefined): { name: string; img: string; describe: string; worth: number; gp: number; trophy?: Trophy } | undefined {
  if (!f) return undefined;
  const value = filledValue(f);
  if (!value) return undefined;
  if (f.trophy) {
    const t = trophyById(f.trophy)!;
    return { name: t.name, img: f.item?.img ?? "icons/commodities/bones/skull-hollow-white.webp", describe: describeTrophy(t), ...value, trophy: t };
  }
  const kind = kindOf(f.kind)!;
  return { name: essenceName(kind, f.level), img: essenceIcon(kind, f.level), describe: kind.describe(f.level), ...value };
}

/** the uuid of a spell of dnd5e's SRD 5.2 (dnd5e.spells24), by its name */
export async function spellUuid(name: string): Promise<string> {
  for (const id of ["dnd5e.spells24", "dnd5e.spells"]) {
    const pack = (globalThis as any).game?.packs?.get(id);
    const entry = pack ? (await pack.getIndex()).find((e: any) => e.name === name) : undefined;
    if (entry) return entry.uuid ?? `Compendium.${id}.Item.${entry._id}`;
  }
  throw new Error(`Beaver's Imbued Gear: no spell ${name} in dnd5e's compendium`);
}

const PERIOD: Record<string, string> = { day: "day", sr: "sr", lr: "lr" };

/** dnd5e's uses of an activity; spent: what was used of a one-use trophy before (it stays used) */
function usesData(uses: Uses, spent = 0) {
  if (uses === "will") return { uses: { spent: 0, max: "", recovery: [] }, consume: false };
  const charges = chargesOf(uses);
  if (charges !== undefined) return { uses: { spent: Math.min(spent, charges), max: String(charges), recovery: [] }, consume: true };
  // n times a day; a use spent today stays spent when the trophy is taken out and put back
  const [period, max] = typeof uses === "object" ? ["day", (uses as { day: number }).day] : [PERIOD[uses], 1];
  return { uses: { spent: Math.min(spent, max), max: String(max), recovery: [{ period, type: "recoverAll" }] }, consume: true };
}

const damageParts = (damage: [string, string][] = []) => damage.map(([formula, type]) => {
  const m = formula.match(/^(\d+)d(\d+)$/);
  return m ? { number: Number(m[1]), denomination: Number(m[2]), types: [type] } : { custom: { enabled: true, formula }, types: [type] };
});

/**
 * a trophy's activity as dnd5e activity data (an id of its own). spell: the cast spell's uuid; spent: the uses spent
 * of a one-use trophy before
 */
export function trophyActivityData(t: Trophy, def: ActivityDef, _id: string, spell?: string, spent = 0): Record<string, any> {
  const { uses, consume } = usesData(def.uses, spent);
  const action = "action" in def && def.action ? def.action : "action";
  const out: Record<string, any> = {
    _id, type: def.type, name: def.type === "cast" ? "" : def.name, sort: 0,
    activation: { type: action, value: null, override: false, condition: "" },
    consumption: { scaling: { allowed: false }, spellSlot: false, targets: consume ? [{ type: "activityUses", value: "1", target: "", scaling: {} }] : [] },
    uses,
    description: { chatFlavor: "", value: "" },
    flags: { [MODULE]: { trophy: t.id } },
  };
  if (def.type === "cast") {
    out.spell = {
      uuid: spell, level: def.level ?? null, properties: ["vocal", "somatic", "material"], spellbook: true,
      challenge: def.dc ? { save: String(def.dc), override: true } : { override: false },
    };
  } else if (def.type === "save") {
    out.description.chatFlavor = `${t.name}: on a fail ${def.fail}.`;
    out.save = { ability: [def.ability], dc: { calculation: "", formula: String(def.dc) } };
    out.damage = { onSave: def.half ? "half" : "none", parts: damageParts(def.damage) };
    if (def.area) out.target = { template: { type: def.area.type, size: String(def.area.size), units: "ft", width: def.area.type === "line" ? "5" : "" }, affects: { type: "creature" }, prompt: true };
    out.range = def.range ? { value: String(def.range), units: def.range <= 5 ? "touch" : "ft" } : { units: def.area ? "self" : "touch" };
  } else if (def.type === "heal") {
    out.description.chatFlavor = def.text;
    out.healing = { custom: { enabled: true, formula: def.formula }, types: ["healing"] };
    out.range = { units: "self" };
  } else if (def.type === "damage") {
    out.description.chatFlavor = def.text;
    out.damage = { critical: { allow: false }, parts: damageParts(def.damage) };
    out.range = { units: "self" };
  } else if (def.type === "attack") {
    out.description.chatFlavor = def.text;
    out.attack = { type: { value: "ranged", classification: "weapon" }, ability: "", flat: false };
    out.damage = { includeBase: false, parts: damageParts(def.damage) };
    out.range = { value: String(def.range), units: "ft" };
  } else {
    out.description.chatFlavor = def.text;
    out.roll = { prompt: false, visible: false, name: "", formula: "" };
  }
  return out;
}

/** what an item was worth before its first essence; restored when the last one is taken out */
export interface Base {
  rarities: string[];
  price: number;
  denomination: string;
  /** magical before the first essence (a +1 sword) */
  magical?: boolean;
}

export function baseOf(item: any): Base {
  const system = item.system ?? {};
  return {
    rarities: [...(system.rarities ?? [])], price: system.price?.value ?? 0, denomination: system.price?.denomination ?? "gp",
    magical: hasMagic(item),
  };
}

/** the item's own properties (its source, not what effects add) */
function ownProperties(item: any): string[] {
  const p = item?._source?.system?.properties ?? item?.system?.properties ?? [];
  return [...p];
}

function hasMagic(item: any): boolean {
  return ownProperties(item).includes("mgc");
}

/** an item becomes magical (dnd5e "mgc": past resistance to nonmagical attacks, and magical bonuses count) when what is
 *  imbued in it reaches level III, worth 4 (decided 2026-12-13); a magical item stays magical */
export const MAGIC_FROM_WORTH = 4;

function magicUpdate(item: any, worth: number, base: Base): Record<string, any> {
  const own = ownProperties(item).filter((p) => p !== "mgc");
  // items imbued before 1.0.1 have no base.magical: their mgc came from an effect, so their own mgc is the base's
  const baseMagical = base.magical ?? hasMagic(item);
  return { "system.properties": baseMagical || worth >= MAGIC_FROM_WORTH ? [...own, "mgc"] : own };
}

/** rarity by the worth imbued in an item, price by the base price and the price of its essences (gp), magic by the worth */
export function valueUpdate(item: any, worth: number, gp: number, base: Base): Record<string, any> {
  const rarity: Rarity = rarityOf(worth);
  const magic = magicUpdate(item, worth, base);
  if (!rarity) return { "system.rarities": base.rarities, "system.price.value": base.price, "system.price.denomination": base.denomination, ...magic };
  // the essences in gold; the base price converted to gold (dnd5e: conversion = coins per gold piece)
  const conversion = (globalThis as any).CONFIG?.DND5E?.currencies?.[base.denomination]?.conversion || 1;
  return {
    "system.rarities": [rarity],
    "system.price.value": Math.round((base.price / conversion + gp) * 100) / 100,
    "system.price.denomination": "gp",
    ...magic,
  };
}

/** the item data of an essence (compendium and generator) */
export function essenceItemData(kind: EssenceKind, level: number): Record<string, any> {
  const worth = worthOf(kind, level);
  const rarity = rarityOf(worth);
  return {
    name: essenceName(kind, level),
    type: "loot",
    img: essenceIcon(kind, level),
    system: {
      description: { value: `<p>${kind.describe(level)}</p><p><em>Fits ${kind.slot === "gear" ? "worn gear" : kind.slot === "armor" ? "armor and shields" : "weapons"}; level ${ROMAN[levelOf(worth)]}, worth ${worth}.</em></p>` },
      // a loot type of its own (registered in main.ts): the inventory and the compendium say "Essence", not "Gemstone"
      type: { value: ESSENCE_TYPE, subtype: "" },
      quantity: 1,
      weight: { value: 0, units: "lb" },
      price: { value: priceOf(kind, level), denomination: "gp" },
      rarities: rarity ? [rarity] : [],
    },
    flags: { [MODULE]: { essence: { kind: kind.id, level } } },
  };
}
