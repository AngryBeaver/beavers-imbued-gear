// The dnd5e part (dnd5e 6 on Foundry 14): which items take sockets, how an essence becomes an effect, rarity and
// price. Other systems would get a file like this one.

import { GP_PER_WORTH, ROMAN, essenceName, kindOf, levelOf, rarityOf, worthOf } from "./catalogue.ts";
import type { EssenceKind, Rarity, Slot } from "./catalogue.ts";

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
  // magical bonuses count only on a magical item (dnd5e: magicAvailable)
  if (enchant) changes.push({ key: "system.properties", type: "add", value: "mgc" });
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

/** what an item was worth before its first essence; restored when the last one is taken out */
export interface Base {
  rarities: string[];
  price: number;
  denomination: string;
}

export function baseOf(item: any): Base {
  const system = item.system ?? {};
  return { rarities: [...(system.rarities ?? [])], price: system.price?.value ?? 0, denomination: system.price?.denomination ?? "gp" };
}

/** price and rarity of an item by the worth imbued in it */
export function valueUpdate(worth: number, base: Base): Record<string, any> {
  const rarity: Rarity = rarityOf(worth);
  if (!rarity) return { "system.rarities": base.rarities, "system.price.value": base.price, "system.price.denomination": base.denomination };
  // the essences in gold; the base price converted to gold (dnd5e: conversion = coins per gold piece)
  const conversion = (globalThis as any).CONFIG?.DND5E?.currencies?.[base.denomination]?.conversion || 1;
  return {
    "system.rarities": [rarity],
    "system.price.value": Math.round((base.price / conversion + worth * GP_PER_WORTH) * 100) / 100,
    "system.price.denomination": "gp",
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
      price: { value: worth * GP_PER_WORTH, denomination: "gp" },
      rarities: rarity ? [rarity] : [],
    },
    flags: { [MODULE]: { essence: { kind: kind.id, level } } },
  };
}
