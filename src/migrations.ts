// The migrations of a world's essences: one step per version, run once by the
// Gamemaster at ready; the setting migratedVersion keeps the last step done, so a step never runs again. Each step
// brings every essence (an essence item, or one in a socket: its item, its effects) to what that version makes of it:
// an essence keeps its level and takes that level's values; a level that is gone becomes the level below.
// - 1.4.0: prices and flaws (FEATURES.md 11), Bane → Vicious, the elemental Wards above V → Immunity (before 1.5.0 the
//   setting flawsVersion 3 said this step was done)
// - 1.5.0: the DMG's bonuses (skills +1 / +3 / +5 then advantage; an ability's checks II / IV / VI / VIII; Missile
//   Ward II / IV / VI): the effects and descriptions of the new values, an ability's checks III / V and Missile Ward
//   III / V the level below
// - 1.6.0: a trophy is rolled now when it first lands in an inventory (most are plain). One from before that is not in
//   a socket is plain (the Gamemaster can roll it once on its sheet, by the CR of its body); one in a socket stays
//   magical and gets its 1.6.0 power (effects and activities again, the uses spent kept; its price with its power's)

import { DAMAGE_TYPES, FLAW_CREATURES, allowed, flawsOf, kindOf, minFlaws } from "./catalogue.ts";
import type { EssenceKind, Flaw, Socket } from "./catalogue.ts";
import { MODULE, effectData, essenceItemData, essenceOf, flawEffectsData } from "./dnd5e.ts";
import { essenceFields } from "./flaws.ts";
import { refreshTrophy, socketsOf, writeSockets } from "./sockets.ts";
import { trophyOfData } from "./trophies.ts";
import { anyTrophyOf, isRolled, magicUpdate } from "./trophy-magic.ts";

const g = () => globalThis as any;

/** an essence of a kind or level that is gone: what it is now, and how many of it (the same worth) */
interface Moved { kind: string; level: number; flaws: Flaw[]; qty: number }

interface Step {
  version: string;
  /** an essence whose kind or level is gone: what it becomes */
  moved(raw: any): Moved | undefined;
  /** the flaws an essence keeps */
  flaws(kind: EssenceKind, level: number, raw: unknown): Flaw[];
  /** told the Gamemaster when n essences and items changed */
  message: string;
  /** a step of its own for an item instead of the essence one (1.6.0: trophies) */
  item?: (item: any) => Promise<boolean>;
}

/* ---------------------------------------------------------------- */
/*  1.4.0                                                             */
/* ---------------------------------------------------------------- */

/**
 * the kinds whose plain price went up in 1.4.0 (shifted: priced by attuned DMG items;
 * Deflection: the wrong slot; the physical resistances): their plain essences from before become attuned ones, nearer
 * the price they had
 */
const CONVERTED = (k: EssenceKind | undefined) => !!k && (!!k.shift || k.id === "deflection" || /^(bound-)?resist-(bludgeoning|piercing|slashing)$/.test(k.id));

/** the flaws an essence from before keeps: the known ones that still fit it (a test world's "cursed" goes), attuned
 *  added for a converted kind */
function flawsNow(kind: EssenceKind, level: number, raw: unknown): Flaw[] {
  const known = flawsOf(raw);
  const flaws = flawsOf([...known, ...(!known.length && CONVERTED(kind) ? ["attuned"] : []), ...minFlaws(kind, level)]);
  return allowed(kind, level, flaws) ? flaws : minFlaws(kind, level);
}

/** Bane's dice I–VI (before 1.4.0) and the level of Vicious with the same dice (VI's 6d6: Vicious's top, 5d6) */
const BANE_TO_VICIOUS: Record<number, number> = { 1: 3, 2: 5, 3: 6, 4: 7, 5: 8, 6: 8 };
const PHYSICAL = ["bludgeoning", "piercing", "slashing"];

/**
 * an essence of a kind that is gone in 1.4.0 (FEATURES.md 14, and Bane → Vicious): what it is now, and how many (an
 * elemental Ward VI / VII / VIII is one / three / nine Immunity VI, the same worth). A Bane is Vicious of the same dice,
 * only against its type (attuned too where it can: its price went up); an Ooze or Plant Bane plain Vicious.
 */
function moved140(raw: any): Moved | undefined {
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

/* ---------------------------------------------------------------- */
/*  1.5.0                                                             */
/* ---------------------------------------------------------------- */

/** the flaws an essence keeps: its own where they still fit its level, else only those it can't be without */
function flawsKept(kind: EssenceKind, level: number, raw: unknown): Flaw[] {
  const flaws = flawsOf([...flawsOf(raw), ...minFlaws(kind, level)]);
  return allowed(kind, level, flaws) ? flaws : minFlaws(kind, level);
}

/** an essence of a level that is gone in 1.5.0 (an ability's checks III, V; Missile Ward III, V): the level below */
function moved150(raw: any): Moved | undefined {
  const kind = kindOf(raw?.kind);
  if (!kind || kind.levels.includes(raw.level) || !(kind.id.startsWith("ability-") || kind.id === "missileward")) return undefined;
  const level = Math.max(...kind.levels.filter((l) => l < raw.level));
  if (!Number.isFinite(level)) return undefined;
  return { kind: kind.id, level, flaws: flawsKept(kind, level, raw.flaws), qty: 1 };
}

/* ---------------------------------------------------------------- */
/*  The steps                                                         */
/* ---------------------------------------------------------------- */

const STEPS: Step[] = [
  { version: "1.4.0", moved: moved140, flaws: flawsNow,
    message: "essences and imbued items have their new names and prices; those that cost more now are attuned (their price stays near the old one)." },
  { version: "1.5.0", moved: moved150, flaws: flawsKept,
    message: "essences and imbued items have the DMG's bonuses: skills +1 / +3 / +5, then advantage; an ability's checks +1 to +4 at II, IV, VI, VIII; Missile Ward +1 to +3 at II, IV, VI (a level that is gone became the one below)." },
  { version: "1.6.0", moved: () => undefined, flaws: flawsKept, item: trophy160,
    message: "trophies changed: those in a socket stay magical with their 1.6.0 powers; the others are plain now (the Gamemaster can roll each once on its sheet, with the CR of the body it came from). New trophies are rolled when they first land in an inventory." },
];

/** 1.6.0: a trophy item from before is plain; a trophy in a socket gets its power as it is now */
async function trophy160(item: any): Promise<boolean> {
  let changed = false;
  const t = anyTrophyOf(item, trophyOfData);
  if (t && !isRolled(item)) {
    await item.update(magicUpdate(item, t, false, []));
    changed = true;
  }
  const sockets = socketsOf(item) ?? [];
  for (let i = 0; i < sockets.length; i++) if (sockets[i]?.essence?.trophy && (await refreshTrophy(item, i))) changed = true;
  return changed;
}

const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/** one item: an essence item, or the essences in its sockets (their item, effects, flaws); returns whether it changed */
async function migrateItem(item: any, step: Step): Promise<boolean> {
  // a kind or level that is gone: the essence it is now first (a stack of the same worth)
  const raw = item.flags?.[MODULE]?.essence;
  const moved = raw ? step.moved(raw) : undefined;
  if (moved) {
    const kind = kindOf(moved.kind)!;
    await item.update({ [`flags.${MODULE}.essence`]: { kind: moved.kind, level: moved.level, flaws: moved.flaws },
      "system.quantity": (item.system?.quantity ?? 1) * moved.qty, ...essenceFields(kind, moved.level, moved.flaws) });
    return true;
  }
  const e = essenceOf(item);
  if (e) {
    const fields = essenceFields(e.kind, e.level, step.flaws(e.kind, e.level, item.flags?.[MODULE]?.essence?.flaws));
    const flat = g().foundry.utils.flattenObject(item.toObject());
    const changed = Object.entries(fields).some(([k, v]) => !same(flat[k] ?? (k.endsWith(".flaws") ? [] : undefined), v));
    if (changed) await item.update(fields);
    return changed;
  }
  const sockets = socketsOf(item);
  if (!sockets?.some((s) => s.essence && !s.essence.trophy && (kindOf(s.essence.kind) || step.moved(s.essence)))) return false;
  const next: Socket[] = structuredClone(sockets);
  let changed = false;
  /** essences beyond the one a socket holds (a Ward VII was three Immunities): to the item's owner */
  const extra: Record<string, any>[] = [];
  for (const [index, s] of next.entries()) {
    let f = s.essence;
    const moved = f && !f.trophy ? step.moved(f) : undefined;
    if (f && moved) {
      f = { ...f, kind: moved.kind, level: moved.level, flaws: moved.flaws, item: undefined };
      if (moved.qty > 1) extra.push({ ...essenceItemData(kindOf(moved.kind)!, moved.level, moved.flaws), system: { ...essenceItemData(kindOf(moved.kind)!, moved.level, moved.flaws).system, quantity: moved.qty - 1 } });
    }
    const kind = f && !f.trophy ? kindOf(f.kind) : undefined;
    if (!f || !kind) continue;
    const flaws = moved ? moved.flaws : step.flaws(kind, f.level, f.flaws);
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

/** the last step done: the setting, or 1.4.0 for a world the 1.4.0 conversion ran in (flawsVersion 3) */
function migratedVersion(): string {
  const done = String(g().game.settings.get(MODULE, "migratedVersion") ?? "");
  if (done) return done;
  return Number(g().game.settings.get(MODULE, "flawsVersion")) >= 3 ? "1.4.0" : "";
}

/** ready, the active Gamemaster: the steps after the last one done, in order, each once */
export async function migrateWorld() {
  if (!g().game.user.isGM || g().game.users.activeGM?.id !== g().game.user.id) return;
  const newer = g().foundry.utils.isNewerVersion;
  for (const step of STEPS) {
    const done = migratedVersion();
    if (done && !newer(step.version, done)) continue;
    let n = 0;
    for (const item of allItems()) {
      try {
        if (await (step.item ? step.item(item) : migrateItem(item, step))) n++;
      } catch (err) {
        console.error(`${MODULE} | migrating ${item?.name} to ${step.version}`, err);
      }
    }
    await g().game.settings.set(MODULE, "migratedVersion", step.version);
    if (n) g().ui.notifications.info(`Beaver's Imbued Gear ${step.version}: ${n} ${step.message}`);
  }
}
