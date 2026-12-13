// The ingredient kinds this module registers with Beaver's Crafting 5.2 (registerKind). All are results: what they
// do happens when the crafting succeeds, and crafting undoes it (revert) when the crafting fails afterwards.
// Each resolves to a choice among concrete candidates in the crafter's inventory; the crafting window shows them as
// the choices of the result line.
//
//   beavers-imbued-gear.imbue      data.itemKind?: weapon | armor | gear   an item with a free socket + an essence that fits
//   beavers-imbued-gear.unsocket   data.itemKind?, data.breaks?            a filled socket: the essence out (or broken)
//   beavers-imbued-gear.upgrade    data.itemKind?, data.fromTier?: faint|strong an empty socket one tier up
//   beavers-imbued-gear.addSocket  data.itemKind?, data.breaks?            a new faint socket (or broken)
//   beavers-imbued-gear.meld       data.ladder: scaling | capped       the worth ratio (3 / 10) of one essence → the next level
//   beavers-imbued-gear.fuse                                           Might + Edge → Honed, Spellstrike + Spellbind → Focus (+N)

import { FUSIONS, MAX_SOCKETS, essenceName, fits, kindOf, meldCount, worthOf } from "./catalogue.ts";
import type { EssenceKind, Slot } from "./catalogue.ts";
import { MODULE, essenceIcon, essenceOf, slotOf } from "./dnd5e.ts";
import {
  addSocket, combine, freeSocketFor, imbue, restoreItem, socketsOf, uncombine, unimbue, unsocket, ununsocket, upgrade,
} from "./sockets.ts";

type Ingredient = BeaversCrafting.Ingredient;
type Entry = BeaversCrafting.Entry;

const g = () => globalThis as any;
const ID = (name: string) => `${MODULE}.${name}`;

/**
 * the Sockets tab of the item sheet starts a recipe for one item (and socket): while it runs, only that item and
 * socket are candidates, so the crafting asks no more than which essence
 */
let focus: { item: string; socket?: number; essence?: string } | undefined;

export async function withFocus<T>(f: { item: string; socket?: number; essence?: string }, run: () => Promise<T>): Promise<T> {
  focus = f;
  try {
    return await run();
  } finally {
    focus = undefined;
  }
}

/** without a focus everything; with one only its item (and socket) */
function focused(item: any, socket?: number): boolean {
  if (!focus) return true;
  return focus.item === item.uuid && (focus.socket === undefined || socket === undefined || focus.socket === socket);
}

async function actorOf(uuid: string): Promise<any> {
  return g().fromUuid(uuid);
}

function slotFits(item: any, slot?: Slot) {
  const s = slotOf(item);
  return !!s && (!slot || s === slot);
}

function candidate(ing: Ingredient, name: string, img: string, data: Record<string, any>): Ingredient {
  return { kind: ing.kind, ref: data.item ?? data.owner ?? ing.ref, qty: 1, name, img, data: { ...ing.data, ...data } };
}

function resolved(candidates: Ingredient[], problem: string) {
  if (candidates.length === 0) return { problem };
  return candidates.length === 1 ? { ingredients: candidates } : { candidates };
}

/** one apply / revert per entry, in order */
function each(run: (e: Entry) => Promise<any>) {
  return async (entries: Entry[]) => {
    const out: any[] = [];
    for (const e of entries) out.push(await run(e));
    return out;
  };
}

/** the essences of an actor, summed per kind and level (stacks) */
function essencesOf(actor: any) {
  const out = new Map<string, { kind: EssenceKind; level: number; items: any[]; qty: number }>();
  for (const item of actor.items) {
    const e = essenceOf(item);
    if (!e) continue;
    const key = `${e.kind.id}:${e.level}`;
    const entry = out.get(key) ?? { kind: e.kind, level: e.level, items: [], qty: 0 };
    entry.items.push(item);
    entry.qty += item.system?.quantity ?? 1;
    out.set(key, entry);
  }
  return [...out.values()];
}

/** takes qty from the stacks of one essence: item uuid → qty */
function fromStacks(items: any[], qty: number) {
  const out: { uuid: string; qty: number }[] = [];
  for (const item of items) {
    if (qty <= 0) break;
    const take = Math.min(qty, item.system?.quantity ?? 1);
    out.push({ uuid: item.uuid, qty: take });
    qty -= take;
  }
  return out;
}

export function registerKinds(api: any) {
  api.registerKind({
    id: ID("imbue"),
    async resolve(ing: Ingredient, actorUuid: string) {
      const actor = await actorOf(actorUuid);
      const essences = essencesOf(actor);
      const out: Ingredient[] = [];
      for (const item of actor.items) {
        const sockets = socketsOf(item);
        if (!sockets?.length || !slotFits(item, ing.data?.itemKind) || !focused(item)) continue;
        const at = focus?.socket;
        for (const e of essences) {
          if (e.kind.slot !== slotOf(item)) continue;
          // dropped on the sheet: only that essence
          const chosen = focus?.essence ? e.items.find((i) => i.uuid === focus!.essence) : e.items[0];
          if (!chosen) continue;
          const worth = worthOf(e.kind, e.level);
          if (at !== undefined) {
            if (!sockets[at] || sockets[at].essence || !fits(sockets[at].tier, worth)) continue;
          } else if (freeSocketFor(sockets, worth) < 0) continue;
          out.push(candidate(ing, `${item.name} ← ${essenceName(e.kind, e.level)}`, essenceIcon(e.kind, e.level), {
            item: item.uuid, essence: chosen.uuid, ...(at !== undefined ? { socket: at } : {}),
          }));
        }
      }
      return resolved(out, `${ing.name}: no item with a free socket and an essence that fits it`);
    },
    apply: each((e) => imbue(e.data!.item, e.data!.essence, e.data!.socket)),
    revert: each((e) => unimbue(e.undo)),
  });

  api.registerKind({
    id: ID("unsocket"),
    async resolve(ing: Ingredient, actorUuid: string) {
      const actor = await actorOf(actorUuid);
      const out: Ingredient[] = [];
      for (const item of actor.items) {
        if (!slotFits(item, ing.data?.itemKind) || !focused(item)) continue;
        (socketsOf(item) ?? []).forEach((s, index) => {
          const kind = s.essence ? kindOf(s.essence.kind) : undefined;
          if (!kind || !focused(item, index)) return;
          out.push(candidate(ing, `${essenceName(kind, s.essence!.level)} out of ${item.name}`, essenceIcon(kind, s.essence!.level), { item: item.uuid, socket: index }));
        });
      }
      return resolved(out, `${ing.name}: no item with an imbued socket`);
    },
    apply: each((e) => unsocket(e.data!.item, e.data!.socket, !!e.data!.breaks)),
    revert: each((e) => ununsocket(e.undo)),
  });

  api.registerKind({
    id: ID("upgrade"),
    async resolve(ing: Ingredient, actorUuid: string) {
      const actor = await actorOf(actorUuid);
      const out: Ingredient[] = [];
      for (const item of actor.items) {
        if (!slotFits(item, ing.data?.itemKind) || !focused(item)) continue;
        (socketsOf(item) ?? []).forEach((s, index) => {
          if (s.essence || s.tier === "mythic" || !focused(item, index)) return;
          if (ing.data?.fromTier && s.tier !== ing.data.fromTier) return;
          const to = s.tier === "faint" ? "strong" : "mythic";
          out.push(candidate(ing, `${item.name}: ${s.tier} → ${to} socket`, item.img, { item: item.uuid, socket: index }));
        });
      }
      return resolved(out, `${ing.name}: no item with an empty socket to upgrade`);
    },
    apply: each((e) => upgrade(e.data!.item, e.data!.socket)),
    revert: each((e) => restoreItem(e.undo)),
  });

  api.registerKind({
    id: ID("addSocket"),
    async resolve(ing: Ingredient, actorUuid: string) {
      const actor = await actorOf(actorUuid);
      const out: Ingredient[] = [];
      for (const item of actor.items) {
        if (!slotFits(item, ing.data?.itemKind) || essenceOf(item) || !focused(item)) continue;
        if ((socketsOf(item)?.length ?? 0) >= MAX_SOCKETS) continue;
        out.push(candidate(ing, `${item.name}: a new faint socket`, item.img, { item: item.uuid }));
      }
      return resolved(out, `${ing.name}: no item that can take another socket`);
    },
    apply: each((e) => addSocket(e.data!.item, !!e.data!.breaks)),
    revert: each((e) => restoreItem(e.undo)),
  });

  api.registerKind({
    id: ID("meld"),
    async resolve(ing: Ingredient, actorUuid: string) {
      const actor = await actorOf(actorUuid);
      const ladder = ing.data?.ladder ?? "scaling";
      const out: Ingredient[] = [];
      for (const e of essencesOf(actor)) {
        if (e.kind.ladder !== ladder) continue;
        const need = meldCount(e.kind, e.level);
        const next = e.kind.levels[e.kind.levels.indexOf(e.level) + 1];
        if (!need || !next || e.qty < need) continue;
        out.push(candidate(ing, `${need} × ${essenceName(e.kind, e.level)} → ${essenceName(e.kind, next)}`, essenceIcon(e.kind, next), {
          owner: actorUuid, inputs: fromStacks(e.items, need), out: { kind: e.kind.id, level: next },
        }));
      }
      return resolved(out, `${ing.name}: not enough essences of one kind and level (${ladder === "capped" ? 10 : 3})`);
    },
    apply: each((e) => combine(e.data!.owner, e.data!.inputs, { kind: kindOf(e.data!.out.kind)!, level: e.data!.out.level })),
    revert: each((e) => uncombine(e.undo)),
  });

  api.registerKind({
    id: ID("fuse"),
    async resolve(ing: Ingredient, actorUuid: string) {
      const actor = await actorOf(actorUuid);
      const essences = essencesOf(actor);
      const out: Ingredient[] = [];
      for (const [a, b, to] of FUSIONS) {
        const fused = kindOf(to)!;
        for (const x of essences.filter((e) => e.kind.id === a)) {
          const y = essences.find((e) => e.kind.id === b && e.level === x.level);
          if (!y) continue;
          out.push(candidate(ing, `${essenceName(x.kind, x.level)} + ${essenceName(y.kind, y.level)} → ${essenceName(fused, x.level)}`, essenceIcon(fused, x.level), {
            owner: actorUuid, inputs: [...fromStacks(x.items, 1), ...fromStacks(y.items, 1)], out: { kind: to, level: x.level },
          }));
        }
      }
      return resolved(out, `${ing.name}: no Might and Edge, or Spellstrike and Spellbind, of the same step`);
    },
    apply: each((e) => combine(e.data!.owner, e.data!.inputs, { kind: kindOf(e.data!.out.kind)!, level: e.data!.out.level })),
    revert: each((e) => uncombine(e.undo)),
  });
}
