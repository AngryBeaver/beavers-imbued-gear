// Flaws in Foundry (1.4.0, FEATURES.md 11; the numbers are in src/catalogue.ts "Flaws"): a flawed essence or trophy
// gets its price and description when it is made, the attunement of an item follows its attuned pieces, and the
// essences of a world from before 1.4.0 get their new names and prices (those whose plain price went up become attuned
// ones: src/migrations.ts). Narrow and exposed work in the rolls: src/specials.ts.

import { KINDS, allowed, essenceWorth, flawFits, flawsOf, minFlaws } from "./catalogue.ts";
import type { EssenceKind, Flaw } from "./catalogue.ts";
import { MODULE, essenceItemData, essenceOf, trophyFlawUpdate, trophyOf } from "./dnd5e.ts";
import { socketsOf, syncAttunement } from "./sockets.ts";
import { trophyWorth } from "./trophies.ts";

const g = () => globalThis as any;

/** what an essence item of these flaws shows: its name, price, rarity, description */
export function essenceFields(kind: EssenceKind, level: number, flaws: Flaw[]) {
  const d = essenceItemData(kind, level, flaws);
  return {
    // 1.4.0: a shifted kind's name follows its worth (Blur Essence I is Blur Essence II now)
    name: d.name,
    img: d.img,
    "system.description.value": d.system.description.value,
    "system.price.value": d.system.price.value,
    "system.price.denomination": "gp",
    "system.rarities": d.system.rarities,
    [`flags.${MODULE}.essence.flaws`]: flaws,
  };
}

/**
 * preCreateItem: a flawed essence (a loot reference of the plain one with its flaws as flags, Looting's Draw Essence)
 * or a flawed trophy gets its price and description; a step beyond VIII is always attuned
 */
export function flawOnCreate(item: any) {
  const e = essenceOf(item);
  if (e) {
    const flaws = flawsOf([...e.flaws, ...minFlaws(e.kind, e.level)]);
    if (flaws.length) item.updateSource(essenceFields(e.kind, e.level, flaws));
    return;
  }
  const t = trophyOf(item);
  const flaws = t ? flawsOf(item.flags?.[MODULE]?.flaws) : [];
  if (t && flaws.length && item.flags?.[MODULE]?.plainPrice === undefined) item.updateSource(trophyFlawUpdate(item, t, trophyWorth(t), flaws));
}

/**
 * the Gamemaster's flaws on an essence or a trophy item (not in a socket): sets them, its price and description follow.
 * Flaws are found, never crafted (decided 2026-12-21): this is for the Gamemaster's own loot, a macro, a shop. An
 * essence takes only flaws that fit it (narrow: one aimed at a target) at a level they take full off; a trophy no narrow.
 */
export async function setFlaws(item: any, flaws: Flaw[]) {
  if (!g().game.user.isGM) throw new Error("Beaver's Imbued Gear: only a Gamemaster sets flaws");
  const list = flawsOf(flaws);
  const e = essenceOf(item);
  if (e) {
    const all = flawsOf([...list, ...minFlaws(e.kind, e.level)]);
    const wrong = all.filter((f) => !flawFits(e.kind, f));
    if (wrong.length) throw new Error(`Beaver's Imbued Gear: ${item.name} can't be ${wrong.join(", ")}`);
    if (!allowed(e.kind, e.level, all)) throw new Error(`Beaver's Imbued Gear: ${item.name} is too low a level for ${all.join(", ")} (a flaw takes its full levels off: twice them at least)`);
    return item.update(essenceFields(e.kind, e.level, all));
  }
  const t = trophyOf(item);
  if (!t) throw new Error(`Beaver's Imbued Gear: ${item.name} is no essence or trophy`);
  if (list.some((f) => f.startsWith("narrow-"))) throw new Error(`Beaver's Imbued Gear: a trophy can't be narrow`);
  return item.update({ [`flags.${MODULE}.flaws`]: list, ...trophyFlawUpdate(item, t, trophyWorth(t), list) });
}

/* ---------------------------------------------------------------- */
/*  The attunement                                                    */
/* ---------------------------------------------------------------- */

export function registerFlawHooks() {
  // attuned or not: this module's enchantments follow (dnd5e never suppresses an enchantment)
  Hooks.on("updateItem", (item: any, change: any, _options: any, userId: string) => {
    if (userId !== g().game.user.id || !socketsOf(item)) return;
    const flat = g().foundry.utils.flattenObject(change ?? {});
    if ("system.attuned" in flat || "system.attunement" in flat) void syncAttunement(item);
  });
}

// the essences of a world from before 1.4.0: src/migrations.ts (its step 1.4.0)

export { KINDS, essenceWorth };
