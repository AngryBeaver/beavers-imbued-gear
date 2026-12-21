// The dnd5e part (dnd5e 6 on Foundry 14): which items take sockets, how an essence becomes an effect, rarity and
// price. Other systems would get a file like this one.

import {
  ROMAN, essenceName, essencePrice, essenceWorth, filledValue, flawCut, flawOf, flawedPrice, flawedWorth, flawsOf, kindOf, levelOf, narrowOf, rarityOf,
} from "./catalogue.ts";
import type { EssenceKind, Filled, Flaw, FlawDef, Rarity, Slot } from "./catalogue.ts";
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

/** the essence an item is: flags.beavers-imbued-gear.essence = { kind, level, flaws? } */
export function essenceOf(item: any): { kind: EssenceKind; level: number; flaws: Flaw[] } | undefined {
  const e = item?.flags?.[MODULE]?.essence;
  const kind = e ? kindOf(e.kind) : undefined;
  return kind && kind.levels.includes(e.level) ? { kind, level: e.level, flaws: flawsOf(e.flaws) } : undefined;
}

/** the flaws of a trophy item (flags.beavers-imbued-gear.flaws) */
export function trophyFlawsOf(item: any): Flaw[] {
  return flawsOf(item?.flags?.[MODULE]?.flaws);
}

/** the flaws of a piece's description: one line each */
export function flawLines(flaws: Flaw[]): string {
  return flaws.map((f) => flawOf(f)).filter((d): d is FlawDef => !!d).map((d) => `<p><i class="${d.icon}"></i> <strong>${d.describe}</strong></p>`).join("");
}

/** the effects of a piece's flaws on its owner, while the item works: their changes (vulnerable), or a marker this
 *  module's own code reads (exposed, src/specials.ts) */
export function flawEffectsData(flaws: Flaw[], socket: number, name: string, img: string): Record<string, any>[] {
  const out: Record<string, any>[] = [];
  for (const f of flaws) {
    const d = flawOf(f);
    if (!d || (!d.changes.length && !d.marker)) continue;
    out.push({
      name: `${name}: ${d.name}`, img, type: "base", transfer: true, description: `<p>${d.describe}</p>`,
      system: { changes: d.changes.map((c) => ({ key: c.key, type: c.type, value: String(c.value) })) },
      flags: { [MODULE]: { socket, flaw: f } },
    });
  }
  return out;
}

/**
 * the effect an essence puts on its item: an enchantment for changes of the item, a transfer effect otherwise. A narrow
 * essence (1.4.0) changes nothing by itself: src/specials.ts adds it to a roll against its creature type
 */
export function effectData(kind: EssenceKind, level: number, socket: number, flaws: Flaw[] = []): Record<string, any> {
  const onItem = kind.changes(level).filter((c) => c.on === "item");
  const onActor = kind.changes(level).filter((c) => c.on === "actor");
  const enchant = onItem.length > 0;
  const changes = (narrowOf(flaws) ? [] : enchant ? onItem : onActor).map((c) => ({
    key: c.key, type: c.type, value: typeof c.value === "object" ? c.value : String(c.value), ...(c.phase ? { phase: c.phase } : {}),
  }));
  return {
    name: essenceName(kind, level),
    img: essenceIcon(kind, level),
    type: enchant ? "enchantment" : "base",
    transfer: true,
    description: `<p>${kind.describe(level)}</p>${flawLines(flaws)}`,
    system: { changes },
    flags: { [MODULE]: { socket, kind: kind.id, level, ...(flaws.length ? { flaws } : {}) } },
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
  // this module's own code (Blur, Spell Ward) reads the essence kind and level from the effect (specials.ts)
  for (const s of t.specials ?? []) out.push({ ...base, type: "base", system: { changes: [] }, flags: flags({ kind: s.kind, level: s.level }) });
  return out;
}

/** what fills a socket, to show it: an essence or a trophy */
export function pieceOf(f: Filled | null | undefined): { name: string; img: string; describe: string; worth: number; gp: number; trophy?: Trophy; flaws: FlawDef[] } | undefined {
  if (!f) return undefined;
  const value = filledValue(f);
  if (!value) return undefined;
  const flaws = flawsOf(f.flaws).map(flawOf).filter((d): d is FlawDef => !!d);
  const withFlaws = (text: string) => [text, ...flaws.map((d) => d.describe)].join(" ");
  if (f.trophy) {
    const t = trophyById(f.trophy)!;
    return { name: t.name, img: f.item?.img ?? "icons/commodities/bones/skull-hollow-white.webp", describe: withFlaws(describeTrophy(t)), ...value, trophy: t, flaws };
  }
  const kind = kindOf(f.kind)!;
  return { name: essenceName(kind, f.level), img: essenceIcon(kind, f.level), describe: withFlaws(kind.describe(f.level)), ...value, flaws };
}

/** a flaw in a list: "attuned", "vulnerable to fire", "only against undead" */
export const flawLabel = (f: Flaw) => {
  const name = flawOf(f)?.name ?? f;
  return name.charAt(0).toLowerCase() + name.slice(1).replace(/ (to|against) (\w)/, (_m, w, c) => ` ${w} ${c.toLowerCase()}`);
};

/** a name with its flaws, for the crafting window's lists ("Fire Essence VI (attuned, exposed to dragons)") */
export function flawedName(name: string, flaws: Flaw[]): string {
  return flaws.length ? `${name} (${flaws.map(flawLabel).join(", ")})` : name;
}

/** the small icons of a piece's flaws (a flaw is a condition on an essence or trophy, shown small on it) */
export function flawBadges(flaws: FlawDef[], cls = ""): string {
  if (!flaws.length) return "";
  return `<span class="${MODULE}-flaws ${cls}">${flaws.map((d) => `<i class="${d.icon}" data-tooltip="${d.name}"></i>`).join("")}</span>`;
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
  /** 1.4.0: its own attunement ("", "optional", "required"): an attuned piece makes it required while it is in */
  attunement?: string;
}

export function baseOf(item: any): Base {
  const system = item.system ?? {};
  return {
    rarities: [...(system.rarities ?? [])], price: system.price?.value ?? 0, denomination: system.price?.denomination ?? "gp",
    magical: hasMagic(item),
    attunement: system.attunement ?? "",
  };
}

/** the attunement an item needs: required while it holds an attuned piece, else its own (1.4.0) */
export function attunementUpdate(item: any, attuned: boolean, base: Base): Record<string, any> {
  const own = base.attunement ?? item.system?.attunement ?? "";
  const want = attuned ? "required" : own;
  return (item.system?.attunement ?? "") === want ? {} : { "system.attunement": want };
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

function magicUpdate(item: any, worth: number, base: Base, attuned: boolean): Record<string, any> {
  const own = ownProperties(item).filter((p) => p !== "mgc");
  // items imbued before 1.0.1 have no base.magical: their mgc came from an effect, so their own mgc is the base's
  const baseMagical = base.magical ?? hasMagic(item);
  // 1.4.0: an attuned piece makes it magical (dnd5e drops the attunement of an item that could be magical and is not)
  return { "system.properties": baseMagical || worth >= MAGIC_FROM_WORTH || attuned ? [...own, "mgc"] : own };
}

/** rarity by the worth imbued in an item, price by the base price and the price of its essences (gp), magic by the worth */
export function valueUpdate(item: any, worth: number, gp: number, base: Base, attuned = false): Record<string, any> {
  const rarity: Rarity = rarityOf(worth);
  const magic = magicUpdate(item, worth, base, attuned);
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

/** a worth to show: whole, or with two decimals (a flawed +1) */
const shown = (worth: number) => (Number.isInteger(worth) ? String(worth) : worth.toFixed(2).replace(/0+$/, ""));

/** the item data of an essence (compendium, generator, loot), with its flaws (1.4.0): its name stays, its worth and
 *  price are the flawed ones, a line per flaw in its description */
export function essenceItemData(kind: EssenceKind, level: number, flaws: Flaw[] = []): Record<string, any> {
  const worth = essenceWorth(kind, level, flaws);
  const rarity = rarityOf(worth);
  const fitsWhat = kind.slot === "gear" ? "worn gear" : kind.slot === "armor" ? "armor and shields" : "weapons";
  const counts = flaws.length ? ` (its flaws: counts as level ${ROMAN[levelOf(worth)]})` : "";
  return {
    name: essenceName(kind, level),
    type: "loot",
    img: essenceIcon(kind, level),
    system: {
      description: { value: `<p>${kind.describe(level)}</p>${flawLines(flaws)}<p><em>Fits ${fitsWhat}; level ${ROMAN[levelOf(worth)]}${counts}, worth ${shown(worth)}.</em></p>` },
      // a loot type of its own (registered in main.ts): the inventory and the compendium say "Essence", not "Gemstone"
      type: { value: ESSENCE_TYPE, subtype: "" },
      quantity: 1,
      weight: { value: 0, units: "lb" },
      price: { value: essencePrice(kind, level, flaws), denomination: "gp" },
      rarities: rarity ? [rarity] : [],
    },
    flags: { [MODULE]: { essence: { kind: kind.id, level, ...(flaws.length ? { flaws } : {}) } } },
  };
}

/**
 * what a flawed trophy item changes (1.4.0): its price follows its flaws (the price of the plain trophy, kept in
 * flags.beavers-imbued-gear.plainPrice), its description gets a line per flaw
 */
export function trophyFlawUpdate(item: any, t: Trophy, worth: number, flaws: Flaw[]): Record<string, any> {
  const own = item?.flags?.[MODULE] ?? {};
  const plain = own.plainPrice ?? Number(item?.system?.price?.value ?? 0);
  const desc = String(item?.system?.description?.value ?? "").replace(/<p class="beavers-imbued-gear-flaw">[\s\S]*?<\/p>/g, "");
  return {
    [`flags.${MODULE}.plainPrice`]: plain,
    "system.price.value": flawedPrice(plain, worth, flaws),
    "system.description.value": desc + flaws.map((f) => flawOf(f)).filter((d): d is FlawDef => !!d)
      .map((d) => `<p class="beavers-imbued-gear-flaw"><i class="${d.icon}"></i> <strong>${d.describe}</strong></p>`).join(""),
  };
}

export { flawCut, flawedWorth };
