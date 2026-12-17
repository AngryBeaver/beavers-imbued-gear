// The kinds of worn gear (decided with the user 2026-12-16): only what the Dungeon Master's Guide makes magic items of
// takes sockets (its 442 magic items counted, GAME-RULES.md "Loot"); eyes never. A ring, a wand or a rod takes up to 6
// sockets like a weapon or armor, every other worn kind at most 2.

import { MAX_SOCKETS } from "./catalogue.ts";
import { MODULE, slotOf } from "./dnd5e.ts";

export type Worn = "ring" | "neck" | "cloak" | "robe" | "head" | "hands" | "boots" | "belt" | "wand" | "rod";

export const WORN: Record<Worn, { name: string; max: number }> = {
  ring: { name: "Ring", max: MAX_SOCKETS },
  wand: { name: "Wand", max: MAX_SOCKETS },
  rod: { name: "Rod", max: MAX_SOCKETS },
  neck: { name: "Amulet", max: 2 },
  cloak: { name: "Cloak", max: 2 },
  robe: { name: "Robe", max: 2 },
  head: { name: "Hat", max: 2 },
  hands: { name: "Gloves", max: 2 },
  boots: { name: "Boots", max: 2 },
  belt: { name: "Belt", max: 2 },
};

/** by the name, the way the DMG names its magic items (Boots of Speed, Cloak of Protection, Circlet of Blasting …) */
const BY_NAME: [Worn | "eyes", RegExp][] = [
  ["eyes", /\b(eyes|lenses|ersatz eye|monocle)\b/i],
  ["ring", /\bring\b/i],
  ["wand", /\bwand\b/i],
  ["rod", /\brod\b|\bscepter\b/i],
  ["boots", /\b(boots?|slippers|shoes|sandals|horseshoes)\b/i],
  ["hands", /\b(gloves?|gauntlets?|bracers?|wraps)\b/i],
  ["belt", /\b(belt|girdle|sash)\b/i],
  ["cloak", /\b(cloak|cape|mantle|wings)\b/i],
  ["robe", /\b(robe|clothes|vestments|coat)\b/i],
  ["head", /\b(helm|helmet|hat|cap|circlet|headband|crown|hood|diadem|goggles)\b/i],
  ["neck", /\b(amulet|necklace|periapt|medallion|brooch|talisman|scarab|pendant|torc|locket)\b/i],
];

/** the kind of worn gear an item is: the flag of this module's plain items, dnd5e's type (ring, wand, rod), its name */
export function wornOf(item: any): Worn | "eyes" | undefined {
  const flagged = item?.flags?.[MODULE]?.worn;
  if (flagged && (flagged in WORN || flagged === "eyes")) return flagged;
  const sub = item?.system?.type?.value;
  if (sub === "ring" || sub === "wand" || sub === "rod") return sub;
  return BY_NAME.find(([, re]) => re.test(item?.name ?? ""))?.[0];
}

/** how many sockets an item can have: weapons, armor, rings, wands and rods 6; other worn gear the DMG knows 2; else 0 */
export function maxSocketsOf(item: any): number {
  const slot = slotOf(item);
  if (!slot) return 0;
  if (slot !== "gear") return MAX_SOCKETS;
  const worn = wornOf(item);
  return worn && worn !== "eyes" ? WORN[worn].max : 0;
}
