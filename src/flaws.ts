// Flaws in Foundry (1.4.0, FEATURES.md 11; the numbers are in src/catalogue.ts "Flaws"): a flawed essence or trophy
// gets its price and description when it is made, the attunement of an item follows its attuned pieces, and the
// essences of a world from before 1.4.0 get their new names and prices (those whose plain price went up become attuned
// ones). Narrow and exposed work in the rolls: src/specials.ts.

import { DAMAGE_TYPES, FLAW_CREATURES, KINDS, allowed, essenceWorth, flawFits, flawsOf, kindOf, minFlaws } from "./catalogue.ts";
import type { EssenceKind, Flaw, Socket } from "./catalogue.ts";
import { MODULE, effectData, essenceItemData, essenceOf, flawEffectsData, trophyFlawUpdate, trophyOf } from "./dnd5e.ts";
import { socketsOf, syncAttunement, writeSockets } from "./sockets.ts";
import { trophyWorth } from "./trophies.ts";

const g = () => globalThis as any;

/** what an essence item of these flaws shows: its name, price, rarity, description */
function essenceFields(kind: EssenceKind, level: number, flaws: Flaw[]) {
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

/* ---------------------------------------------------------------- */
/*  Essences from before 1.4.0                                        */
/* ---------------------------------------------------------------- */

/**
 * the kinds whose plain price went up in 1.4.0 (shifted: priced by attuned DMG items;
 * Deflection: the wrong slot; the physical resistances): their plain essences from before become attuned ones, nearer
 * the price they had (decided 2026-12-21)
 */
const CONVERTED = (k: EssenceKind | undefined) => !!k && (!!k.shift || k.id === "deflection" || /^(bound-)?resist-(bludgeoning|piercing|slashing)$/.test(k.id));

/** the flaws an essence from before keeps: the known ones that still fit it (a test world's "cursed" goes), attuned
 *  added for a converted kind */
function flawsNow(kind: EssenceKind, level: number, raw: unknown): Flaw[] {
  const known = flawsOf(raw);
  const flaws = flawsOf([...known, ...(!known.length && CONVERTED(kind) ? ["attuned"] : []), ...minFlaws(kind, level)]);
  return allowed(kind, level, flaws) ? flaws : minFlaws(kind, level);
}

const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/** Bane's dice I–VI (before 1.4.0) and the level of Vicious with the same dice (VI's 6d6: Vicious's top, 5d6) */
const BANE_TO_VICIOUS: Record<number, number> = { 1: 3, 2: 5, 3: 6, 4: 7, 5: 8, 6: 8 };
const PHYSICAL = ["bludgeoning", "piercing", "slashing"];

/**
 * an essence of a kind that is gone in 1.4.0 (FEATURES.md 14, and Bane → Vicious): what it is now, and how many (an
 * elemental Ward VI / VII / VIII is one / three / nine Immunity VI, the same worth). A Bane is Vicious of the same dice,
 * only against its type (attuned too where it can: its price went up); an Ooze or Plant Bane plain Vicious.
 */
function migrated(raw: any): { kind: string; level: number; flaws: Flaw[]; qty: number } | undefined {
  const bane = String(raw?.kind ?? "").match(/^bane-(\w+)$/);
  if (bane) {
    const level = BANE_TO_VICIOUS[raw.level] ?? 8;
    const vicious = kindOf("vicious")!;
    const narrow = FLAW_CREATURES.includes(bane[1]) ? [`narrow-${bane[1]}`] : [];
    const flaws = [[...narrow, "attuned"], narrow, ["attuned"], []].map(flawsOf).find((f) => allowed(vicious, level, f) && (f.length || !narrow.length)) ?? narrow;
    return { kind: "vicious", level, flaws, qty: 1 };
  }
  const ward = String(raw?.kind ?? "").match(/^ward-(\w+)$/);
  if (ward && DAMAGE_TYPES[ward[1]] && !PHYSICAL.includes(ward[1]) && raw.level > 5) {
    const immune = kindOf(`immune-${ward[1]}`)!;
    const flaws = flawsOf(raw.flaws);
    return { kind: immune.id, level: 6, flaws: allowed(immune, 6, flaws) ? flaws : [], qty: 3 ** (raw.level - 6) };
  }
  return undefined;
}

/** one item: an essence item, or the essences in its sockets (their item, effects, flaws); returns whether it changed */
async function convertItem(item: any): Promise<boolean> {
  // a kind that is gone: the essence it is now first (a stack of the same worth)
  const raw = item.flags?.[MODULE]?.essence;
  const moved = raw ? migrated(raw) : undefined;
  if (moved) {
    const kind = kindOf(moved.kind)!;
    await item.update({ [`flags.${MODULE}.essence`]: { kind: moved.kind, level: moved.level, flaws: moved.flaws },
      "system.quantity": (item.system?.quantity ?? 1) * moved.qty, ...essenceFields(kind, moved.level, moved.flaws) });
    return true;
  }
  const e = essenceOf(item);
  if (e) {
    const fields = essenceFields(e.kind, e.level, flawsNow(e.kind, e.level, item.flags?.[MODULE]?.essence?.flaws));
    const flat = g().foundry.utils.flattenObject(item.toObject());
    const changed = Object.entries(fields).some(([k, v]) => !same(flat[k] ?? (k.endsWith(".flaws") ? [] : undefined), v));
    if (changed) await item.update(fields);
    return changed;
  }
  const sockets = socketsOf(item);
  if (!sockets?.some((s) => s.essence && !s.essence.trophy && (kindOf(s.essence.kind) || migrated(s.essence)))) return false;
  const next: Socket[] = structuredClone(sockets);
  let changed = false;
  /** Immunities beyond the one a socket holds (a Ward VII was three): to the item's owner */
  const extra: Record<string, any>[] = [];
  for (const [index, s] of next.entries()) {
    let f = s.essence;
    const moved = f && !f.trophy ? migrated(f) : undefined;
    if (f && moved) {
      f = { ...f, kind: moved.kind, level: moved.level, flaws: moved.flaws, item: undefined };
      if (moved.qty > 1) extra.push({ ...essenceItemData(kindOf(moved.kind)!, moved.level, moved.flaws), system: { ...essenceItemData(kindOf(moved.kind)!, moved.level, moved.flaws).system, quantity: moved.qty - 1 } });
    }
    const kind = f && !f.trophy ? kindOf(f.kind) : undefined;
    if (!f || !kind) continue;
    const flaws = moved ? moved.flaws : flawsNow(kind, f.level, f.flaws);
    const want = [effectData(kind, f.level, index, flaws), ...flawEffectsData(flaws, index, kind.name, kind.img)];
    const ids = [...new Set([f.effect, ...(f.effects ?? [])])].filter((id) => id && item.effects.get(id));
    const have = ids.map((id) => item.effects.get(id));
    const fresh = same(flawsOf(f.flaws), flaws) && have.length === want.length
      && have.every((x: any, i: number) => x.name === want[i].name && same(x.toObject().system?.changes, want[i].system.changes) && same(x.description, want[i].description));
    if (!moved && fresh && same(f.item?.name, essenceItemData(kind, f.level, flaws).name)) continue;
    // the effects again, as imbuing makes them now (a disabled one stays disabled: syncAttunement)
    if (ids.length) await item.deleteEmbeddedDocuments("ActiveEffect", ids);
    const created = await item.createEmbeddedDocuments("ActiveEffect", want);
    const effects = created.map((x: any) => x.id) as string[];
    const data = essenceItemData(kind, f.level, flaws);
    const itemData = f.item ? { ...f.item, ...data, system: { ...f.item.system, ...data.system }, _stats: f.item._stats } : undefined;
    next[index] = { ...s, essence: { kind: f.kind, level: f.level, effect: effects[0], ...(effects.length > 1 ? { effects } : {}),
      ...(flaws.length ? { flaws } : {}), ...(itemData ? { item: itemData } : {}) } };
    changed = true;
  }
  if (changed) await writeSockets(item, next);
  if (extra.length && item.parent?.documentName === "Actor") await item.parent.createEmbeddedDocuments("Item", extra);
  return changed;
}

/** every item of the world: the sidebar, the actors, the unlinked tokens */
function allItems(): any[] {
  const out: any[] = [...(g().game.items ?? [])];
  for (const actor of g().game.actors ?? []) out.push(...actor.items);
  for (const scene of g().game.scenes ?? []) {
    // an unlinked token whose actor is gone has no items to convert (its synthetic actor can't be updated)
    for (const token of scene.tokens ?? []) if (!token.actorLink && token.actorId && g().game.actors.get(token.actorId) && token.actor) out.push(...token.actor.items);
  }
  return out;
}

/** the conversion's version: 3 (1.4.0's prices and flaws, Bane → Vicious, the Wards above V → Immunity) */
export const FLAWS_VERSION = 3;

/** ready, the Gamemaster: converts once (the setting flawsVersion) */
export async function convertWorld() {
  if (!g().game.user.isGM || g().game.users.activeGM?.id !== g().game.user.id) return;
  if (Number(g().game.settings.get(MODULE, "flawsVersion")) >= FLAWS_VERSION) return;
  let n = 0;
  for (const item of allItems()) {
    try {
      if (await convertItem(item)) n++;
    } catch (err) {
      console.error(`${MODULE} | converting ${item?.name}`, err);
    }
  }
  await g().game.settings.set(MODULE, "flawsVersion", FLAWS_VERSION);
  if (n) g().ui.notifications.info(`Beaver's Imbued Gear 1.4.0: ${n} essences and imbued items have their new names and prices; those that cost more now are attuned (their price stays near the old one).`);
}

export { KINDS, essenceWorth };
