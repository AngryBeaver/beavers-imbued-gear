// Sockets on items: the flag, the initial roll and the operations on them (imbue, unsocket, upgrade, add a socket,
// meld). Each operation returns what undoes it: crafting reverts a result when the crafting fails after it was given.

import {
  DEFAULT_CHANCES, MAX_SOCKETS, TIERS, chancesAt, essenceName, essenceWorth, fits, flawedWorth, flawsOf, kindOf, lootLevelOf, nextTier, priceOfSockets,
  rollSockets, worthOfSockets,
} from "./catalogue.ts";
import type { EssenceKind, Filled, Flaw, Socket, SocketChances, Tier } from "./catalogue.ts";
import {
  MODULE, attunementUpdate, baseOf, effectData, essenceItemData, essenceOf, flawEffectsData, slotOf, spellUuid, trophyActivityData, trophyEffectsData,
  plainTrophyOf, trophyFlawsOf, trophyOf, valueUpdate,
} from "./dnd5e.ts";
import { chargesOf, trophyById, trophyFits, trophyWorth } from "./trophies.ts";
import { magicUpdate } from "./trophy-magic.ts";
import type { Trophy } from "./trophies.ts";
import { maxSocketsOf } from "./worn.ts";
import type { Base } from "./dnd5e.ts";

const g = () => globalThis as any;

export function socketsOf(item: any): Socket[] | undefined {
  const s = item?.flags?.[MODULE]?.sockets;
  return Array.isArray(s) ? s : undefined;
}

export function chancesSetting(): SocketChances {
  try {
    const t = g().game.settings.get(MODULE, "socketChances");
    return t?.anchors?.length ? t : DEFAULT_CHANCES;
  } catch {
    return DEFAULT_CHANCES;
  }
}

/**
 * the loot level an item's sockets are rolled at:
 * 1. flags.beavers-imbued-gear.lootLevel on the item (e.g. the CR of the creature it was looted from, set by a loot
 *    module, a macro or a shop),
 * 2. the setting "Loot level" when the GM fixed one,
 * 3. the actor that gets it: a character's level, a creature's CR.
 */
export function lootLevelFor(item: any, data?: any): number {
  const flagged = data?.flags?.[MODULE]?.lootLevel ?? item?.flags?.[MODULE]?.lootLevel;
  if (flagged !== undefined && flagged !== null) return lootLevelOf(flagged);
  let fixed = 0;
  try {
    fixed = Number(g().game.settings.get(MODULE, "lootLevel")) || 0;
  } catch {
    /* settings not ready */
  }
  if (fixed > 0) return lootLevelOf(fixed);
  const actor = item?.parent;
  const sys = actor?.system;
  return lootLevelOf(actor?.type === "character" ? sys?.details?.level : sys?.details?.cr ?? sys?.details?.level ?? 1);
}

/** preCreateItem: an item that lands in an actor's inventory without sockets gets them rolled (once) */
export function rollOnCreate(item: any, data: any) {
  if (!item.parent || item.parent.documentName !== "Actor") return;
  if (!slotOf(item) || essenceOf(item)) return;
  if (socketsOf(data) || socketsOf(item)) return;
  const max = maxSocketsOf(item);
  if (max <= 0) return;
  item.updateSource({ [`flags.${MODULE}.sockets`]: rollSockets(chancesSetting(), lootLevelFor(item, data), Math.random, max) });
}

/** the sockets of item data not yet made (looted gear: rolled with the loot, shown on the chat card), by its loot level */
export function rollSocketsFor(data: any, mode: { plus: number; min: number; tier: number } = { plus: 0, min: 0, tier: 1 }, random: () => number = Math.random): Socket[] | undefined {
  if (!slotOf(data) || essenceOf(data)) return undefined;
  const max = maxSocketsOf(data);
  if (max <= 0) return undefined;
  // the setting "Loot from bodies": a loot level higher, at least this many sockets, strong and mythic more often
  const { atLeast, strong, mythic } = chancesAt(chancesSetting(), lootLevelFor(undefined, data) + mode.plus);
  const r = random();
  const count = Math.min(max, MAX_SOCKETS, Math.max(mode.min, atLeast.filter((p) => r < p).length));
  const my = Math.min(1, mythic * mode.tier);
  const st = Math.min(1 - my, strong * mode.tier);
  return Array.from({ length: count }, () => {
    const t = random();
    const tier: Tier = t < my ? "mythic" : t < my + st ? "strong" : "faint";
    return { tier, essence: null };
  });
}

/** the GM's "Roll sockets" for an item without them */
export async function rollFor(item: any) {
  if (socketsOf(item) || !slotOf(item)) return;
  const max = maxSocketsOf(item);
  if (max <= 0) return;
  await item.update({ [`flags.${MODULE}.sockets`]: rollSockets(chancesSetting(), lootLevelFor(item), Math.random, max) });
}

/* ---------------------------------------------------------------- */
/*  Item state, saved before an operation and restored by revert     */
/* ---------------------------------------------------------------- */

interface ItemState {
  sockets: Socket[];
  base: Base | null;
  rarities: string[];
  price: number;
  denomination: string;
  attunement: string;
}

function stateOf(item: any): ItemState {
  return {
    sockets: structuredClone(socketsOf(item) ?? []),
    base: structuredClone(item.flags?.[MODULE]?.base ?? null),
    rarities: [...(item.system?.rarities ?? [])],
    price: item.system?.price?.value ?? 0,
    denomination: item.system?.price?.denomination ?? "gp",
    attunement: item.system?.attunement ?? "",
  };
}

async function restore(item: any, s: ItemState) {
  await item.update({
    [`flags.${MODULE}.sockets`]: s.sockets,
    [`flags.${MODULE}.base`]: s.base,
    "system.rarities": s.rarities,
    "system.price.value": s.price,
    "system.price.denomination": s.denomination,
    "system.attunement": s.attunement,
  });
  await syncAttunement(item);
}

/** does a socket hold a piece with this flaw */
export function holdsFlaw(sockets: Socket[] | undefined, flaw: Flaw): boolean {
  return (sockets ?? []).some((s) => flawsOf(s.essence?.flaws).includes(flaw));
}

/** writes the sockets and the value that follows from them; an attuned piece makes the item need attunement (1.4.0) */
export async function writeSockets(item: any, sockets: Socket[]) {
  const base: Base = item.flags?.[MODULE]?.base ?? baseOf(item);
  // items imbued before 1.4.0 kept no attunement: theirs is their own (they held no attuned piece yet)
  base.attunement ??= item.system?.attunement ?? "";
  const worth = worthOfSockets(sockets);
  const attuned = holdsFlaw(sockets, "attuned");
  await item.update({
    [`flags.${MODULE}.sockets`]: sockets,
    [`flags.${MODULE}.base`]: worth > 0 || attuned ? base : null,
    ...valueUpdate(item, worth, priceOfSockets(sockets), base, attuned),
    ...attunementUpdate(item, attuned, base),
  });
  await syncAttunement(item);
}

/**
 * dnd5e switches off the effects of an item that needs attunement and is not attuned, but never an enchantment (an
 * essence of a weapon: Fire, Honed): this module switches off its own enchantments then (option A:
 * an attuned piece binds the whole item)
 */
export async function syncAttunement(item: any) {
  const off = item.system?.attunement === "required" && !item.system?.attuned;
  const update = [...(item.effects ?? [])]
    .filter((e: any) => e.type === "enchantment" && e.flags?.[MODULE]?.socket !== undefined && !!e.disabled !== off)
    .map((e: any) => ({ _id: e.id, disabled: off }));
  if (update.length) await item.updateEmbeddedDocuments("ActiveEffect", update);
}

async function itemOf(uuid: string): Promise<any> {
  const item = await g().fromUuid(uuid);
  if (!item) throw new Error(`Beaver's Imbued Gear: the item ${uuid} is gone`);
  return item;
}

/* ---------------------------------------------------------------- */
/*  Essence stacks                                                    */
/* ---------------------------------------------------------------- */

/** takes qty of an essence item; returns what gives it back */
async function takeEssence(essence: any, qty: number): Promise<{ data: any; qty: number; actor: string }> {
  const have = essence.system?.quantity ?? 1;
  if (have < qty) throw new Error(`Beaver's Imbued Gear: not enough ${essence.name}`);
  const data = essence.toObject();
  delete data._id;
  data.system.quantity = 1;
  if (have === qty) await essence.delete();
  else await essence.update({ "system.quantity": have - qty });
  return { data, qty, actor: essence.parent.uuid };
}

/** gives qty of an essence to an actor: onto a stack of the same essence, or a new item */
async function giveEssence(actor: any, data: any, qty: number): Promise<{ id: string; created: boolean; qty: number }> {
  const e = data.flags?.[MODULE]?.essence;
  // the same essence with the same flaws (1.4.0: a flawed one is no stack of the plain one)
  const same = (a: unknown, b: unknown) => flawsOf(a).join() === flawsOf(b).join();
  const stack = actor.items.find((i: any) => {
    const f = i.flags?.[MODULE]?.essence;
    return f && e && f.kind === e.kind && f.level === e.level && same(f.flaws, e.flaws);
  });
  if (stack) {
    await stack.update({ "system.quantity": (stack.system.quantity ?? 1) + qty });
    return { id: stack.id, created: false, qty };
  }
  const [created] = await actor.createEmbeddedDocuments("Item", [{ ...data, system: { ...data.system, quantity: qty } }]);
  return { id: created.id, created: true, qty };
}

async function ungiveEssence(actor: any, given: { id: string; created: boolean; qty: number }) {
  const item = actor.items.get(given.id);
  if (!item) return;
  const left = (item.system.quantity ?? 1) - given.qty;
  if (given.created || left <= 0) await item.delete();
  else await item.update({ "system.quantity": left });
}

async function untakeEssence(taken: { data: any; qty: number; actor: string }) {
  const actor = await g().fromUuid(taken.actor);
  if (actor) await giveEssence(actor, taken.data, taken.qty);
}

/* ---------------------------------------------------------------- */
/*  The operations                                                    */
/* ---------------------------------------------------------------- */

/** the first free socket of the item the essence fits, the smallest tier first */
export function freeSocketFor(sockets: Socket[], worth: number): number {
  let best = -1;
  sockets.forEach((s, i) => {
    if (s.essence || !fits(s.tier, worth)) return;
    if (best < 0 || TIERS.indexOf(s.tier) < TIERS.indexOf(sockets[best].tier)) best = i;
  });
  return best;
}

/* ---------------------------------------------------------------- */
/*  Trophies (src/trophies.ts): effects and activities                */
/* ---------------------------------------------------------------- */

/** the socket of an item that holds a trophy, or -1 (one trophy per item) */
export function trophySocket(sockets: Socket[]): number {
  return sockets.findIndex((s) => !!s.essence?.trophy);
}

/** a trophy's activities on its item: index in the trophy's list → uses spent (one-use trophies stay spent) */
export function spentOf(item: any, filled: Filled): Record<number, number> {
  const out: Record<number, number> = {};
  (filled.activities ?? []).forEach((id, i) => {
    const spent = item.system?.activities?.get?.(id)?.uses?.spent;
    if (spent) out[i] = spent;
  });
  return out;
}

/** the charges of a one-use trophy in a socket: [spent, of][] (empty: none) */
function charges(item: any, filled: Filled | null | undefined): [number, number][] {
  const t = filled?.trophy ? trophyById(filled.trophy) : undefined;
  if (!t) return [];
  const out: [number, number][] = [];
  t.activities.forEach((a, i) => {
    const max = chargesOf(a.uses);
    if (max === undefined) return;
    const uses = item.system?.activities?.get?.(filled!.activities?.[i] ?? "")?.uses;
    if (uses) out.push([uses.spent ?? 0, max]);
  });
  return out;
}

/** is a one-use trophy spent ("dim"): every use of its charges gone */
export function isDim(item: any, filled: Filled | null | undefined): boolean {
  return charges(item, filled).some(([spent, of]) => spent >= of);
}

/** has a one-use trophy used any of its charges (it can be rekindled) */
export function isSpent(item: any, filled: Filled | null | undefined): boolean {
  return charges(item, filled).some(([spent]) => spent > 0);
}

/** puts a trophy's effects and activities on the item; returns their ids */
async function addTrophy(item: any, t: Trophy, index: number, img: string, spent: Record<number, number>) {
  const spells = await Promise.all(t.activities.map((a) => (a.type === "cast" ? spellUuid(a.spell) : Promise.resolve(undefined))));
  const effects = await item.createEmbeddedDocuments("ActiveEffect", trophyEffectsData(t, index, img));
  const ids = t.activities.map(() => g().foundry.utils.randomID());
  if (ids.length) {
    await item.update({ "system.activities": Object.fromEntries(t.activities.map((a, i) => [ids[i], trophyActivityData(t, a, ids[i], spells[i], spent[i] ?? 0)])) });
  }
  return { effects: effects.map((e: any) => e.id) as string[], activities: ids };
}

/**
 * 1.6.0: a socketed trophy gets its power as it is now (src/migrations.ts): its effects and activities again (the uses
 * spent kept), its flaws' effects, and its stored item magical with the price of its power. Returns whether it changed.
 */
export async function refreshTrophy(item: any, index: number): Promise<boolean> {
  const sockets: Socket[] = structuredClone(socketsOf(item) ?? []);
  const filled = sockets[index]?.essence;
  const t = filled?.trophy ? trophyById(filled.trophy) : undefined;
  if (!filled || !t) return false;
  const spent = spentOf(item, filled);
  const flaws = flawsOf(filled.flaws);
  const img = filled.item?.img ?? "icons/commodities/bones/skull-hollow-white.webp";
  await removeTrophy(item, filled);
  const added = await addTrophy(item, t, index, img, spent);
  const flawed = await item.createEmbeddedDocuments("ActiveEffect", flawEffectsData(flaws, index, t.name, img));
  added.effects.push(...flawed.map((e: any) => e.id));
  let data = filled.item;
  if (data) {
    const update = magicUpdate(data, t, true, flaws);
    data = g().foundry.utils.mergeObject(structuredClone(data), g().foundry.utils.expandObject(update), { inplace: false });
  }
  sockets[index] = { ...sockets[index], essence: { ...filled, effect: added.effects[0] ?? "", effects: added.effects, activities: added.activities, ...(data ? { item: data } : {}) } };
  await writeSockets(item, sockets);
  return true;
}

/** takes a trophy's effects and activities off the item (dnd5e deletes the spells a cast activity cached) */
async function removeTrophy(item: any, filled: { effects?: string[]; activities?: string[] }) {
  const effects = (filled.effects ?? []).filter((id) => item.effects.get(id));
  if (effects.length) await item.deleteEmbeddedDocuments("ActiveEffect", effects);
  for (const id of filled.activities ?? []) if (item.system?.activities?.get(id)) await item.deleteActivity(id);
}

async function imbueTrophy(itemUuid: string, item: any, piece: any, t: Trophy, at?: number) {
  if (!trophyFits(t, slotOf(item))) throw new Error(`Beaver's Imbued Gear: ${piece.name} does not fit ${item.name}`);
  const sockets: Socket[] = structuredClone(socketsOf(item) ?? []);
  if (trophySocket(sockets) >= 0) throw new Error(`Beaver's Imbued Gear: ${item.name} already holds a trophy (one per item)`);
  const flaws = trophyFlawsOf(piece);
  const worth = flawedWorth(trophyWorth(t), flaws);
  const index = at !== undefined && sockets[at] && !sockets[at].essence && fits(sockets[at].tier, worth) ? at : freeSocketFor(sockets, worth);
  if (index < 0) throw new Error(`Beaver's Imbued Gear: ${item.name} has no free socket for ${piece.name}`);
  const before = stateOf(item);
  const spent: Record<number, number> = piece.flags?.[MODULE]?.spent ?? {};
  const taken = await takeEssence(piece, 1);
  // what the trophy keeps while it is in the socket: spent uses come back from the activities when it is taken out
  delete taken.data.flags?.[MODULE]?.spent;
  let added;
  try {
    added = await addTrophy(item, t, index, piece.img, spent);
    const flawed = await item.createEmbeddedDocuments("ActiveEffect", flawEffectsData(flaws, index, t.name, piece.img));
    added.effects.push(...flawed.map((e: any) => e.id));
  } catch (err) {
    await untakeEssence(taken);
    throw err;
  }
  sockets[index] = {
    tier: sockets[index].tier,
    essence: { kind: "trophy", level: 0, trophy: t.id, effect: added.effects[0] ?? "", effects: added.effects, activities: added.activities,
      ...(flaws.length ? { flaws } : {}), item: { ...taken.data, flags: { ...taken.data.flags, [MODULE]: { ...taken.data.flags?.[MODULE], spent } } } },
  };
  await writeSockets(item, sockets);
  return { item: itemUuid, before, trophy: added, taken };
}

/** at: the socket (the sheet's Sockets tab); none: the first free one that fits. The piece: an essence or a trophy */
export async function imbue(itemUuid: string, essenceUuid: string, at?: number) {
  const item = await itemOf(itemUuid);
  const essenceItem = await itemOf(essenceUuid);
  const trophy = trophyOf(essenceItem);
  if (trophy) return imbueTrophy(itemUuid, item, essenceItem, trophy, at);
  const e = essenceOf(essenceItem);
  if (!e && plainTrophyOf(essenceItem)) throw new Error(`Beaver's Imbued Gear: ${essenceItem.name} is not magical: it goes into no socket`);
  if (!e) throw new Error(`Beaver's Imbued Gear: ${essenceItem.name} is no essence`);
  if (e.kind.slot !== slotOf(item)) throw new Error(`Beaver's Imbued Gear: ${essenceItem.name} does not fit ${item.name}`);
  const sockets: Socket[] = structuredClone(socketsOf(item) ?? []);
  const worth = essenceWorth(e.kind, e.level, e.flaws);
  const index = at !== undefined && sockets[at] && !sockets[at].essence && fits(sockets[at].tier, worth) ? at : freeSocketFor(sockets, worth);
  if (index < 0) throw new Error(`Beaver's Imbued Gear: ${item.name} has no free socket for ${essenceItem.name}`);
  const before = stateOf(item);
  const taken = await takeEssence(essenceItem, 1);
  const created = await item.createEmbeddedDocuments("ActiveEffect",
    [effectData(e.kind, e.level, index, e.flaws), ...flawEffectsData(e.flaws, index, essenceName(e.kind, e.level), essenceItem.img)]);
  const effects = created.map((x: any) => x.id) as string[];
  sockets[index] = { tier: sockets[index].tier, essence: { kind: e.kind.id, level: e.level, effect: effects[0],
    ...(effects.length > 1 ? { effects } : {}), ...(e.flaws.length ? { flaws: e.flaws } : {}), item: taken.data } };
  await writeSockets(item, sockets);
  return { item: itemUuid, before, effect: effects[0], effects, taken };
}

export async function unimbue(undo: any) {
  const item = await itemOf(undo.item);
  if (undo.trophy) await removeTrophy(item, undo.trophy);
  else {
    const ids = ((undo.effects ?? [undo.effect]) as string[]).filter((id) => item.effects.get(id));
    if (ids.length) await item.deleteEmbeddedDocuments("ActiveEffect", ids);
  }
  await restore(item, undo.before);
  await untakeEssence(undo.taken);
}

/** the essence of a filled socket as item data (the item it was made from, or a new one), with its flaws */
function essenceData(filled: Filled) {
  const kind = kindOf(filled.kind);
  return filled.item ?? (kind ? essenceItemData(kind, filled.level, flawsOf(filled.flaws)) : undefined);
}

/**
 * takes the essence out of a socket and gives it back. breaks: the item breaks in the process, it is gone and every
 * essence in it comes back
 */
export async function unsocket(itemUuid: string, index: number, breaks = false) {
  const item = await itemOf(itemUuid);
  const sockets: Socket[] = structuredClone(socketsOf(item) ?? []);
  const filled = sockets[index]?.essence;
  if (!filled) throw new Error(`Beaver's Imbued Gear: socket ${index + 1} of ${item.name} is empty`);
  const actor = item.parent;
  if (actor && (breaks || (await rollsBreak(item)))) return breakItem(item);
  const before = stateOf(item);
  if (filled.trophy) return unsocketTrophy(itemUuid, item, sockets, index, filled, before);
  // its effect, and those of its flaws (1.4.0)
  const ids = [...new Set([filled.effect, ...(filled.effects ?? [])])].filter((id) => id && item.effects.get(id));
  const effectSources = ids.map((id) => item.effects.get(id).toObject());
  if (ids.length) await item.deleteEmbeddedDocuments("ActiveEffect", ids);
  sockets[index] = { tier: sockets[index].tier, essence: null };
  await writeSockets(item, sockets);
  let given;
  const data = essenceData(filled);
  if (actor && data) given = await giveEssence(actor, data, 1);
  return { item: itemUuid, before, effectSources, given };
}

/** a trophy out of its socket: its effects and activities go, the trophy comes back (spent uses stay spent) */
async function unsocketTrophy(itemUuid: string, item: any, sockets: Socket[], index: number, filled: Filled, before: ItemState) {
  const spent = spentOf(item, filled);
  const effectSources = (filled.effects ?? []).map((id) => item.effects.get(id)?.toObject()).filter(Boolean);
  const activitySources = (filled.activities ?? []).map((id) => item.system?.activities?.get(id)?.toObject?.()).filter(Boolean);
  await removeTrophy(item, filled);
  sockets[index] = { tier: sockets[index].tier, essence: null };
  await writeSockets(item, sockets);
  let given;
  const data = trophyData(filled, spent);
  if (item.parent && data) given = await giveEssence(item.parent, data, 1);
  return { item: itemUuid, before, effectSources, activitySources, given };
}

/** the trophy item of a socket, with the uses it spent */
function trophyData(filled: Filled, spent: Record<number, number>) {
  if (!filled.item) return undefined;
  const data = structuredClone(filled.item);
  const own = { ...(data.flags?.[MODULE] ?? {}) };
  if (Object.keys(spent).length) own.spent = spent;
  else delete own.spent;
  // it was in a socket, so it is magical (1.6.0)
  own.magic = true;
  data.flags = { ...data.flags, [MODULE]: own };
  return data;
}

/** the item breaks: it is gone, every essence in it comes back to its actor */
/** the chance that an item breaks when unsocketed or given a new socket: the setting breakChance, in whole percent */
export function breakPercent(): number {
  let chance = 0.01;
  try {
    chance = Number(g().game.settings.get(MODULE, "breakChance") ?? 0.01);
  } catch {
    /* settings not ready */
  }
  return Math.max(0, Math.min(100, Math.round(chance * 100)));
}

/**
 * the break roll: a d100 in chat, the item breaks on the chance or lower. Rolled when the
 * unsocketing or the new socket is carried out (after a passed check), so it is never rolled for a failed one.
 */
async function rollsBreak(item: any): Promise<boolean> {
  const percent = breakPercent();
  if (percent <= 0) return false;
  const roll = await new (g().Roll)("1d100").evaluate();
  const breaks = roll.total <= percent;
  await roll.toMessage({
    speaker: g().ChatMessage.getSpeaker({ actor: item.parent }),
    flavor: `${item.name}: on ${percent} or lower it breaks. ${breaks ? "It breaks; every essence in it comes back." : "It holds."}`,
  });
  return breaks;
}

async function breakItem(item: any) {
  const actor = item.parent;
  const given: Awaited<ReturnType<typeof giveEssence>>[] = [];
  for (const s of socketsOf(item) ?? []) {
    const data = s.essence?.trophy ? trophyData(s.essence, spentOf(item, s.essence)) : s.essence ? essenceData(s.essence) : undefined;
    if (data) given.push(await giveEssence(actor, data, 1));
  }
  const source = item.toObject();
  await item.delete();
  return { item: item.uuid, actor: actor.uuid, broken: source, givenAll: given };
}

/** undoes breakItem: the essences go, the item is back */
async function unbreak(undo: any) {
  const actor = await g().fromUuid(undo.actor);
  for (const given of [...undo.givenAll].reverse()) await ungiveEssence(actor, given);
  await actor.createEmbeddedDocuments("Item", [undo.broken], { keepId: true });
}

export async function ununsocket(undo: any) {
  if (undo.broken) return unbreak(undo);
  const item = await itemOf(undo.item);
  if (undo.given && item.parent) await ungiveEssence(item.parent, undo.given);
  if (undo.effectSource) await item.createEmbeddedDocuments("ActiveEffect", [undo.effectSource], { keepId: true });
  if (undo.effectSources?.length) await item.createEmbeddedDocuments("ActiveEffect", undo.effectSources, { keepId: true });
  if (undo.activitySources?.length) {
    await item.update({ "system.activities": Object.fromEntries(undo.activitySources.map((a: any) => [a._id, a])) });
  }
  await restore(item, undo.before);
}

/** an empty socket one tier up */
export async function upgrade(itemUuid: string, index: number) {
  const item = await itemOf(itemUuid);
  const sockets: Socket[] = structuredClone(socketsOf(item) ?? []);
  const s = sockets[index];
  const up = s ? nextTier(s.tier) : undefined;
  if (!s || s.essence || !up) throw new Error(`Beaver's Imbued Gear: socket ${index + 1} of ${item.name} can't be upgraded`);
  const before = stateOf(item);
  sockets[index] = { tier: up, essence: null };
  await writeSockets(item, sockets);
  return { item: itemUuid, before };
}

/** a new faint socket; breaks: the item breaks instead (the same chance as unsocketing) */
export async function addSocket(itemUuid: string, breaks = false) {
  const item = await itemOf(itemUuid);
  if (item.parent && (breaks || (await rollsBreak(item)))) return breakItem(item);
  const sockets: Socket[] = structuredClone(socketsOf(item) ?? []);
  const max = maxSocketsOf(item);
  if (sockets.length >= max) throw new Error(`Beaver's Imbued Gear: ${item.name} takes at most ${max} sockets`);
  const before = stateOf(item);
  sockets.push({ tier: "faint", essence: null });
  await writeSockets(item, sockets);
  return { item: itemUuid, before };
}

/**
 * a spent one-use trophy shines again (Rekindle Trophy, Release a Soul, Catch a Wail): its charges come back, all or
 * restores of them; essence: an essence item the rekindling takes (one)
 */
export async function rekindle(itemUuid: string, index: number, restores?: number, essenceUuid?: string) {
  const item = await itemOf(itemUuid);
  const filled = socketsOf(item)?.[index]?.essence;
  const t = filled?.trophy ? trophyById(filled.trophy) : undefined;
  if (!t || !filled) throw new Error(`Beaver's Imbued Gear: socket ${index + 1} of ${item.name} holds no trophy`);
  const before: Record<string, number> = {};
  const update: Record<string, number> = {};
  t.activities.forEach((a, i) => {
    const id = filled.activities?.[i];
    const activity = id ? item.system.activities.get(id) : undefined;
    if (chargesOf(a.uses) === undefined || !activity) return;
    const spent = activity.uses?.spent ?? 0;
    before[id!] = spent;
    update[`system.activities.${id}.uses.spent`] = restores ? Math.max(0, spent - restores) : 0;
  });
  if (!Object.keys(update).length) throw new Error(`Beaver's Imbued Gear: ${t.name} has nothing to rekindle`);
  const taken = essenceUuid ? await takeEssence(await itemOf(essenceUuid), 1) : undefined;
  await item.update(update);
  return { item: itemUuid, spent: before, taken };
}

export async function unrekindle(undo: any) {
  const item = await itemOf(undo.item);
  await item.update(Object.fromEntries(Object.entries(undo.spent as Record<string, number>).map(([id, n]) => [`system.activities.${id}.uses.spent`, n])));
  if (undo.taken) await untakeEssence(undo.taken);
}

export async function restoreItem(undo: any) {
  if (undo.broken) return unbreak(undo);
  await restore(await itemOf(undo.item), undo.before);
}

/**
 * meld / empower / fuse: takes the inputs (essence item uuid → qty) and gives one essence of kind / level.
 * The inputs are whole stacks of one actor.
 */
export async function combine(actorUuid: string, inputs: { uuid: string; qty: number }[], out: { kind: EssenceKind; level: number; flaws?: Flaw[] }) {
  const actor = await itemOf(actorUuid);
  const taken: { data: any; qty: number; actor: string }[] = [];
  try {
    for (const input of inputs) taken.push(await takeEssence(await itemOf(input.uuid), input.qty));
  } catch (err) {
    for (const t of taken) await untakeEssence(t);
    throw err;
  }
  // 1.4.0: melding keeps the flaws (only the same flaws meld)
  const given = await giveEssence(actor, essenceItemData(out.kind, out.level, out.flaws ?? []), 1);
  return { actor: actorUuid, taken, given };
}

export async function uncombine(undo: any) {
  const actor = await itemOf(undo.actor);
  await ungiveEssence(actor, undo.given);
  for (const t of undo.taken) await untakeEssence(t);
}

export { essenceName, TIERS };
export type { Tier };
