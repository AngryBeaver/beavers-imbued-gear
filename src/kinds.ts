// The ingredient kinds this module registers with Beaver's Crafting 5.3 (registerKind). The results do their work when
// the crafting succeeds, and crafting undoes it (revert) when the crafting fails afterwards.
// Decided 2026-12-15: a recipe reads like any recipe. Required: the item and its socket (kind socket, picked in the
// window, drawn with its rings by src/pick.ts). Cost: the essence that fits that socket (kind essence; crafting 5.3.0
// hands the picks above to resolve as context, so the list follows the socket). Result: what comes of it, resolved
// from those picks (a question mark until they are made).
//
//   beavers-imbued-gear.socket     data.want: empty|filled|upgradable|item, data.itemKind?, data.fromTier?   required
//   beavers-imbued-gear.essence    data.itemKind?                         cost: an essence that fits the socket picked
//   beavers-imbued-gear.imbue      result: the essence picked into the socket picked
//   beavers-imbued-gear.unsocket   data.breaks?                           result: the essence comes back (or broken: a d100)
//   beavers-imbued-gear.upgrade    result: the socket picked one tier up
//   beavers-imbued-gear.addSocket  data.breaks?                           result: the item picked, a new faint socket (or broken)
//   beavers-imbued-gear.meld       data.ladder?: scaling | capped      the worth ratio (3, 10, …) of one essence → the next level,
//                                                                     or a branch (BRANCHES: three Fire Ward IV → Fire Resistance)
//                                                                     1.4.0: or a flaw out: the same essences, 3 per level it takes off
//   beavers-imbued-gear.fuse                                           FUSIONS: Might + 2 Edge → Honed, Spellstrike + Spellbind → Focus,
//                                                                     Warding + Resolve → Deflection, Resistance + Resolve +1 → Bound;
//                                                                     1.4.0: a flawed essence + a trophy worth the gap: the flaw out
//   beavers-imbued-gear.essences   (a cost, shown only)                what a meld or fuse takes: the code "chosen" adds it on
//                                                                     the left of the window; the result takes it
//   beavers-imbued-gear.shown      (shown only)                        the item an imbuing works on (required), what it does
//                                                                     (a result line): the result does it

import {
  BRANCHES, FUSIONS, MAX_SOCKETS, allowed, meldable, essenceName, essenceWorth, fits, flawGap, flawedWorth, kindOf, meldCount, meldOutCount, pieceKey, stepKey,
} from "./catalogue.ts";
import type { EssenceKind, Flaw, Slot, Socket, Tier } from "./catalogue.ts";
import { MODULE, essenceIcon, essenceOf, flawedName, flawLabel, pieceOf, slotOf, trophyFlawsOf, trophyOf } from "./dnd5e.ts";
import {
  addSocket, combine, freeSocketFor, imbue, isSpent, rekindle, restoreItem, socketsOf, trophySocket, uncombine, unimbue, unrekindle, unsocket,
  ununsocket, upgrade,
} from "./sockets.ts";
import { trophyWorth } from "./trophies.ts";
import type { Trophy } from "./trophies.ts";
import { socketView } from "./pick.ts";
import { maxSocketsOf } from "./worn.ts";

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

/** the essences of an actor, summed per kind, level and flaws (stacks; 1.4.0: a flawed one is another) */
function essencesOf(actor: any) {
  const out = new Map<string, { kind: EssenceKind; level: number; flaws: Flaw[]; key: string; items: any[]; qty: number }>();
  for (const item of actor.items) {
    const e = essenceOf(item);
    if (!e) continue;
    const key = pieceKey(e.kind.id, e.level, e.flaws);
    const entry = out.get(key) ?? { kind: e.kind, level: e.level, flaws: e.flaws, key, items: [], qty: 0 };
    entry.items.push(item);
    entry.qty += item.system?.quantity ?? 1;
    out.set(key, entry);
  }
  return [...out.values()];
}

/** the trophies of an actor that go into sockets (src/trophies.ts), summed per trophy and flaws */
function trophiesOf(actor: any) {
  const out = new Map<string, { trophy: Trophy; flaws: Flaw[]; key: string; items: any[]; qty: number }>();
  for (const item of actor.items) {
    const t = trophyOf(item);
    if (!t) continue;
    const flaws = trophyFlawsOf(item);
    const key = pieceKey("trophy", 0, flaws).replace("trophy:0", `trophy:${t.id}`);
    const entry = out.get(key) ?? { trophy: t, flaws, key, items: [], qty: 0 };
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

/** what the socket requirement asks for (data.want) */
export type Want = "empty" | "filled" | "upgradable" | "item" | "spent";

/** spent: a one-use trophy whose power is spent and that this recipe rekindles (data.recharge: its recipe) */
function wanted(want: Want, s: Socket, fromTier?: string, item?: any, recharge?: string): boolean {
  if (want === "spent") return !!item && isSpent(item, s.essence) && (!recharge || pieceOf(s.essence)?.trophy?.recharge?.recipe === recharge);
  if (want === "empty") return !s.essence;
  if (want === "filled") return !!s.essence;
  if (want === "upgradable") return !s.essence && s.tier !== "mythic" && (!fromTier || s.tier === fromTier);
  return false;
}

const NOTHING: Record<Want, string> = {
  empty: "no item with an empty socket",
  filled: "no item with an imbued socket",
  upgradable: "no item with an empty socket to upgrade",
  item: "no weapon, armor or gear that can take another socket",
  spent: "no spent trophy to rekindle",
};

/** what the requirement picked (crafting 5.3.0 hands it over as context): the item and its socket */
function pickedSocket(context: any): { item: string; socket?: number; tier?: Tier } | undefined {
  const r = context?.requires?.find((i: Ingredient) => i.kind === ID("socket"));
  return r?.data?.item ? { item: r.data.item, socket: r.data.socket, tier: r.data.tier } : undefined;
}

/** the recharge of the trophy in the socket picked */
async function rechargeOf(socket: ReturnType<typeof pickedSocket>) {
  if (!socket || socket.socket === undefined) return undefined;
  const item = await g().fromUuid(socket.item);
  return pieceOf(socketsOf(item)?.[socket.socket]?.essence)?.trophy?.recharge;
}

/** the essence the cost picked */
function pickedEssence(context: any): Ingredient | undefined {
  return context?.costs?.find((i: Ingredient) => i.kind === ID("essence") && i.data?.essence);
}

/** a result still waiting for the picks above it: a question mark (the window shows it until they are made) */
const WAITING = "icons/magic/symbols/question-stone-yellow.webp";
function waiting(ing: Ingredient, preview: boolean, what: string) {
  return preview ? { ingredients: [{ ...ing, img: WAITING, data: { ...ing.data, waiting: true } }] } : { problem: `${ing.name}: choose ${what} first` };
}

export function registerKinds(api: any) {
  // required: an item and one of its sockets (data.want: an empty one, an imbued one, one to upgrade, or only the item
  // for a new socket); weapons, armor and worn gear, never loot. It stays: nothing is taken.
  api.registerKind({
    id: ID("socket"),
    async resolve(ing: Ingredient, actorUuid: string) {
      const actor = await actorOf(actorUuid);
      const want: Want = ing.data?.want ?? "empty";
      const out: Ingredient[] = [];
      for (const item of actor.items) {
        if (!slotFits(item, ing.data?.itemKind) || essenceOf(item) || !focused(item)) continue;
        const sockets = socketsOf(item);
        if (want === "item") {
          if ((sockets?.length ?? 0) < maxSocketsOf(item)) out.push(candidate(ing, item.name, item.img, { item: item.uuid, want }));
          continue;
        }
        (sockets ?? []).forEach((s, index) => {
          if (!focused(item, index) || !wanted(want, s, ing.data?.fromTier, item, ing.data?.recharge)) return;
          out.push(candidate(ing, `${item.name} · socket ${index + 1} (${s.tier})`, item.img, { item: item.uuid, socket: index, tier: s.tier, want }));
        });
      }
      return resolved(out, `${ing.name}: ${NOTHING[want]}`);
    },
    async evaluate(ings: Ingredient[], actorUuid: string) {
      const out: { ok: boolean; have: number; reason?: string }[] = [];
      for (const ing of ings) {
        // not picked yet (the recipe list, an open choice): is there anything to pick?
        if (!ing.data?.item) {
          const found = await this.resolve(ing, actorUuid);
          const have = "problem" in found ? 0 : ("candidates" in found ? found.candidates : found.ingredients).length;
          out.push({ ok: have > 0, have, ...(have ? {} : { reason: found.problem }) });
          continue;
        }
        const item = await g().fromUuid(ing.data.item);
        const s = item ? socketsOf(item)?.[ing.data!.socket] : undefined;
        const ok = !!item && (ing.data?.want === "item" || (!!s && wanted(ing.data?.want ?? "empty", s, undefined, item, ing.data?.recharge)));
        out.push({ ok, have: ok ? 1 : 0, ...(ok ? {} : { reason: "the socket is not there any more" }) });
      }
      return out;
    },
    view: (candidates: Ingredient[], context: { chosen?: number }) => socketView(candidates, context.chosen),
  });

  // cost: an essence that fits the socket picked above (crafting 5.3.0: the list follows the socket). Shown and
  // checked here; the imbuing result takes it (no apply).
  api.registerKind({
    id: ID("essence"),
    async resolve(ing: Ingredient, actorUuid: string, _preview: boolean, _section: string, context: any) {
      const actor = await actorOf(actorUuid);
      const socket = pickedSocket(context);
      const slot: Slot | undefined = ing.data?.itemKind;
      const out: Ingredient[] = [];
      // Rekindle Trophy: the essence the picked trophy asks for, of its level or higher
      const need = ing.data?.rekindle ? await rechargeOf(socket) : undefined;
      if (ing.data?.rekindle && !need?.essence) return { problem: `${ing.name}: choose a spent trophy first` };
      for (const e of essencesOf(actor)) {
        if (need?.essence && (e.kind.id !== need.essence.kind || e.level < need.essence.level)) continue;
        if (slot && e.kind.slot !== slot) continue;
        // a Rekindle Trophy takes a plain essence; any other fits by its worth with its flaws
        if (need?.essence && e.flaws.length) continue;
        if (socket?.tier && !need && !fits(socket.tier, essenceWorth(e.kind, e.level, e.flaws))) continue;
        const chosen = focus?.essence ? e.items.find((i) => i.uuid === focus!.essence) : e.items[0];
        if (!chosen) continue;
        out.push({
          kind: ing.kind, ref: e.key, qty: ing.qty, name: flawedName(essenceName(e.kind, e.level), e.flaws), img: essenceIcon(e.kind, e.level),
          data: { ...ing.data, essence: chosen.uuid, have: e.qty },
        });
      }
      // a trophy: one per item (decided 2026-12-18), the item picked holds none yet
      const item = socket?.item ? await g().fromUuid(socket.item) : undefined;
      if (!ing.data?.rekindle && !(item && trophySocket(socketsOf(item) ?? []) >= 0)) {
        for (const t of trophiesOf(actor)) {
          if (slot && t.trophy.slot !== slot) continue;
          if (socket?.tier && !fits(socket.tier, flawedWorth(trophyWorth(t.trophy), t.flaws))) continue;
          const chosen = focus?.essence ? t.items.find((i) => i.uuid === focus!.essence) : t.items[0];
          if (!chosen) continue;
          out.push({ kind: ing.kind, ref: t.key, qty: ing.qty, name: flawedName(t.trophy.name, t.flaws), img: chosen.img,
            data: { ...ing.data, essence: chosen.uuid, have: t.qty, trophy: t.trophy.id } });
        }
      }
      out.sort((a, b) => a.name.localeCompare(b.name));
      if (need?.essence) return resolved(out, `${ing.name}: no ${kindOf(need.essence.kind)?.name ?? need.essence.kind} essence of level ${need.essence.level} or higher`);
      const where = socket?.tier ? ` that fits a ${socket.tier} socket` : "";
      return resolved(out, `${ing.name}: no ${slot ?? ""} essence${where}`.replace("  ", " "));
    },
    async evaluate(ings: Ingredient[], actorUuid: string) {
      const actor = await actorOf(actorUuid);
      const stacks = essencesOf(actor);
      const trophies = trophiesOf(actor);
      return ings.map((ing) => {
        // not picked yet (the recipe list, an open choice): the essences (and trophies) of the item kind there are
        const fitsKind = (slot: Slot) => !ing.data?.itemKind || slot === ing.data.itemKind;
        const have = ing.data?.essence
          ? (ing.data?.trophy ? trophies.find((t) => t.key === ing.ref)?.qty : stacks.find((e) => e.key === ing.ref)?.qty) ?? 0
          : stacks.filter((e) => fitsKind(e.kind.slot)).reduce((sum, e) => sum + e.qty, 0)
            + (ing.data?.rekindle ? 0 : trophies.filter((t) => fitsKind(t.trophy.slot)).reduce((sum, t) => sum + t.qty, 0));
        return { ok: have >= ing.qty, have };
      });
    },
  });

  // result: the essence picked goes into the socket picked
  api.registerKind({
    id: ID("imbue"),
    async resolve(ing: Ingredient, _actor: string, preview: boolean, _section: string, context: any) {
      const socket = pickedSocket(context);
      const essence = pickedEssence(context);
      if (!socket || !essence) return waiting(ing, preview, "the item, its socket and the essence");
      const item = await g().fromUuid(socket.item);
      return { ingredients: [{ ...ing, ref: socket.item, name: `${item?.name ?? "The item"} with ${essence.name}`, img: item?.img ?? ing.img,
        data: { ...ing.data, item: socket.item, socket: socket.socket, essence: essence.data!.essence } }] };
    },
    apply: each((e) => imbue(e.data!.item, e.data!.essence, e.data!.socket)),
    revert: each((e) => unimbue(e.undo)),
  });

  // result: the essence of the socket picked comes back
  api.registerKind({
    id: ID("unsocket"),
    async resolve(ing: Ingredient, _actor: string, preview: boolean, _section: string, context: any) {
      const socket = pickedSocket(context);
      if (!socket) return waiting(ing, preview, "the item and the socket");
      const item = await g().fromUuid(socket.item);
      const piece = pieceOf(socketsOf(item)?.[socket.socket!]?.essence);
      if (!piece) return waiting(ing, preview, "an imbued socket");
      return { ingredients: [{ ...ing, ref: socket.item, name: piece.name, img: piece.img,
        data: { ...ing.data, item: socket.item, socket: socket.socket } }] };
    },
    apply: each((e) => unsocket(e.data!.item, e.data!.socket, !!e.data!.breaks)),
    revert: each((e) => ununsocket(e.undo)),
  });

  // result: the empty socket picked, one tier up
  api.registerKind({
    id: ID("upgrade"),
    async resolve(ing: Ingredient, _actor: string, preview: boolean, _section: string, context: any) {
      const socket = pickedSocket(context);
      if (!socket?.tier) return waiting(ing, preview, "the item and the socket");
      const item = await g().fromUuid(socket.item);
      const to = socket.tier === "faint" ? "strong" : "mythic";
      return { ingredients: [{ ...ing, ref: socket.item, name: `${item?.name ?? "The item"}: socket ${socket.socket! + 1} ${to}`, img: item?.img ?? ing.img,
        data: { ...ing.data, item: socket.item, socket: socket.socket } }] };
    },
    apply: each((e) => upgrade(e.data!.item, e.data!.socket)),
    revert: each((e) => restoreItem(e.undo)),
  });

  // result: the item picked with one more (faint) socket
  api.registerKind({
    id: ID("addSocket"),
    async resolve(ing: Ingredient, _actor: string, preview: boolean, _section: string, context: any) {
      const socket = pickedSocket(context);
      if (!socket) return waiting(ing, preview, "the item");
      const item = await g().fromUuid(socket.item);
      return { ingredients: [{ ...ing, ref: socket.item, name: `${item?.name ?? "The item"} with a new faint socket`, img: item?.img ?? ing.img,
        data: { ...ing.data, item: socket.item } }] };
    },
    apply: each((e) => addSocket(e.data!.item, !!e.data!.breaks)),
    revert: each((e) => restoreItem(e.undo)),
  });

  // result: a spent one-use trophy shines again (Rekindle Trophy, Release a Soul, Catch a Wail); a Rekindle Trophy
  // takes the essence picked as its cost
  api.registerKind({
    id: ID("rekindle"),
    async resolve(ing: Ingredient, _actor: string, preview: boolean, _section: string, context: any) {
      const socket = pickedSocket(context);
      if (!socket) return waiting(ing, preview, "the spent trophy");
      const item = await g().fromUuid(socket.item);
      const piece = pieceOf(socketsOf(item)?.[socket.socket!]?.essence);
      if (!piece?.trophy) return waiting(ing, preview, "the spent trophy");
      const essence = ing.data?.withEssence ? pickedEssence(context) : undefined;
      if (ing.data?.withEssence && !essence) return waiting(ing, preview, "the essence");
      const restores = piece.trophy.recharge?.restores;
      return { ingredients: [{ ...ing, ref: socket.item, name: `${piece.name} shines again${restores ? ` (${restores} use)` : ""}`, img: piece.img,
        data: { ...ing.data, item: socket.item, socket: socket.socket, restores, essence: essence?.data?.essence } }] };
    },
    apply: each((e) => rekindle(e.data!.item, e.data!.socket, e.data!.restores, e.data!.essence)),
    revert: each((e) => unrekindle(e.undo)),
  });

  // cost of Meld / Fuse (decided 2026-12-15, the user: "a cost that I can not pay"): the essences that go in, picked
  // like an AnyOf; listed is every essence there is to meld (or the first part of a fusion), also when there are too
  // few: the line then shows have / need and is not met. Shown and checked here; the result takes them (no apply).
  api.registerKind({
    id: ID("melding"),
    async resolve(ing: Ingredient, actorUuid: string) {
      const actor = await actorOf(actorUuid);
      const essences = essencesOf(actor);
      const out: Ingredient[] = [];
      if (ing.data?.mode === "fuse") {
        // the first part of each fusion the actor has (it is in one fusion only)
        for (const fusion of FUSIONS) {
          const [first] = fusion.from;
          // 1.4.0: only plain essences fuse
          const e = essences.find((x) => x.kind.id === first.kind && x.level === first.level && !x.flaws.length);
          if (!e) continue;
          out.push({ kind: ing.kind, ref: `${first.kind}:${first.level}`, qty: first.qty, name: essenceName(e.kind, e.level), img: essenceIcon(e.kind, e.level),
            data: { ...ing.data, have: e.qty, kind: first.kind, level: first.level, fusion: stepKey(fusion.to) } });
        }
        // 1.4.0 (decided 2026-12-21): a flawed essence and any trophy worth the gap or more: the essence without the flaw
        const trophies = trophiesOf(actor);
        for (const e of essences) {
          for (const flaw of e.flaws) {
            if (!meldOutCount(e.kind, e.level, e.flaws, flaw)) continue;
            const gap = flawGap(e.kind, e.level, e.flaws, flaw);
            for (const t of trophies) {
              if (flawedWorth(trophyWorth(t.trophy), t.flaws) < gap) continue;
              out.push({ kind: ing.kind, ref: `${e.key}-${flaw}+${t.key}`, qty: 1,
                name: `${flawedName(essenceName(e.kind, e.level), e.flaws)} without ${flawLabel(flaw)}, by ${flawedName(t.trophy.name, t.flaws)}`,
                img: essenceIcon(e.kind, e.level),
                data: { ...ing.data, have: e.qty, kind: e.kind.id, level: e.level, flaws: e.flaws, clean: flaw, trophy: t.key, fusion: `clean:${e.key}-${flaw}` } });
            }
          }
        }
      } else {
        for (const e of essences) {
          if (ing.data?.ladder && e.kind.ladder !== ing.data.ladder) continue;
          const need = meldCount(e.kind, e.level);
          if (!need) continue;
          // 1.4.0: the same flaws meld and stay; a step beyond VIII only attuned
          if (e.flaws.length ? !meldable(e.kind, e.level, e.flaws) : !allowed(e.kind, e.kind.levels[e.kind.levels.indexOf(e.level) + 1], e.flaws)) continue;
          out.push({ kind: ing.kind, ref: e.key, qty: need, name: flawedName(essenceName(e.kind, e.level), e.flaws), img: essenceIcon(e.kind, e.level),
            data: { ...ing.data, have: e.qty, kind: e.kind.id, level: e.level, flaws: e.flaws } });
        }
        // 1.4.0 (decided 2026-12-21): a flaw out: 3 of the same essence per level it takes off give one without it
        for (const e of essences) {
          if (ing.data?.ladder && e.kind.ladder !== ing.data.ladder) continue;
          for (const flaw of e.flaws) {
            const need = meldOutCount(e.kind, e.level, e.flaws, flaw);
            if (!need) continue;
            out.push({ kind: ing.kind, ref: `${e.key}-${flaw}`, qty: need, name: `${flawedName(essenceName(e.kind, e.level), e.flaws)} without ${flawLabel(flaw)}`,
              img: essenceIcon(e.kind, e.level), data: { ...ing.data, have: e.qty, kind: e.kind.id, level: e.level, flaws: e.flaws, clean: flaw } });
          }
        }
        // 1.3.0: a branch: the same essences become another kind (three Fire Ward IV → a Fire Resistance)
        for (const branch of BRANCHES) {
          const to = kindOf(branch.to.kind);
          for (const e of essences.filter((x) => x.kind.id === branch.from.kind && x.level === branch.from.level)) {
            if (!to || (ing.data?.ladder && e.kind.ladder !== ing.data.ladder)) continue;
            out.push({ kind: ing.kind, ref: `${e.key}>${to.id}`, qty: branch.from.qty, name: `${flawedName(essenceName(e.kind, e.level), e.flaws)} → ${to.name}`,
              img: essenceIcon(e.kind, e.level), data: { ...ing.data, have: e.qty, kind: e.kind.id, level: e.level, flaws: e.flaws, branch: stepKey(branch.to) } });
          }
        }
      }
      out.sort((a, b) => a.name.localeCompare(b.name));
      return out.length ? { candidates: out } : { problem: `${ing.name}: none` };
    },
    async evaluate(ings: Ingredient[], actorUuid: string) {
      const stacks = essencesOf(await actorOf(actorUuid));
      const out: { ok: boolean; have?: number; reason?: string }[] = [];
      for (const ing of ings) {
        // not picked yet (the recipe list, an open choice): is there enough of one of them?
        if (!ing.data?.kind) {
          const found = await this.resolve(ing, actorUuid);
          const enough = "candidates" in found && found.candidates.some((c: Ingredient) => (c.data?.have ?? 0) >= c.qty);
          out.push({ ok: enough, ...(enough ? {} : { reason: "not enough essences of one kind and level" }) });
          continue;
        }
        const have = stacks.find((e) => e.key === pieceKey(ing.data!.kind, ing.data!.level, ing.data!.flaws ?? []))?.qty ?? 0;
        out.push({ ok: have >= ing.qty, have });
      }
      return out;
    },
  });

  // result of Meld: the essence picked, one level up (a question mark until it is picked)
  api.registerKind({
    id: ID("meld"),
    async resolve(ing: Ingredient, actorUuid: string, preview: boolean, _section: string, context: any) {
      const picked = context?.costs?.find((i: Ingredient) => i.kind === ID("melding") && i.data?.kind);
      if (!picked) return waiting(ing, preview, "the essences to meld");
      const kind = kindOf(picked.data!.kind)!;
      const level = picked.data!.level;
      // the next level of its own, or the kind of the branch picked (1.3.0)
      const branch = picked.data!.branch ? BRANCHES.find((b) => stepKey(b.to) === picked.data!.branch) : undefined;
      const outKind = branch ? kindOf(branch.to.kind)! : kind;
      // 1.4.0: a flaw out keeps the level
      const clean: Flaw | undefined = picked.data!.clean;
      const next = branch ? branch.to.level : clean ? level : kind.levels[kind.levels.indexOf(level) + 1];
      const flaws: Flaw[] = picked.data!.flaws ?? [];
      const outFlaws = clean ? flaws.filter((f) => f !== clean) : flaws;
      const stack = essencesOf(await actorOf(actorUuid)).find((e) => e.key === pieceKey(kind.id, level, flaws));
      return { ingredients: [{ ...ing, ref: pieceKey(outKind.id, next, outFlaws), name: flawedName(essenceName(outKind, next), outFlaws), img: essenceIcon(outKind, next),
        data: { ...ing.data, owner: actorUuid, inputs: fromStacks(stack?.items ?? [], picked.qty), out: { kind: outKind.id, level: next, flaws: outFlaws }, takes: [] } }] };
    },
    apply: each((e) => combine(e.data!.owner, e.data!.inputs, { kind: kindOf(e.data!.out.kind)!, level: e.data!.out.level, flaws: e.data!.out.flaws ?? [] })),
    revert: each((e) => uncombine(e.undo)),
  });

  // result of Fuse: the fused essence of the part picked; the other parts (two Edge, a Spellbind) are a cost line the
  // hook "chosen" adds (src/recipes.ts)
  api.registerKind({
    id: ID("fuse"),
    async resolve(ing: Ingredient, actorUuid: string, preview: boolean, _section: string, context: any) {
      const picked = context?.costs?.find((i: Ingredient) => i.kind === ID("melding") && i.data?.fusion);
      if (!picked) return waiting(ing, preview, "the essences to fuse");
      // 1.4.0: a flaw out by a trophy: the essence of the same level without it, the trophy a cost line
      if (picked.data!.clean) {
        const kind = kindOf(picked.data!.kind)!;
        const level = picked.data!.level;
        const flaws: Flaw[] = picked.data!.flaws ?? [];
        const outFlaws = flaws.filter((f) => f !== picked.data!.clean);
        const actor = await actorOf(actorUuid);
        const stack = essencesOf(actor).find((e) => e.key === pieceKey(kind.id, level, flaws));
        const trophy = trophiesOf(actor).find((t) => t.key === picked.data!.trophy);
        if (!stack || !trophy) return waiting(ing, preview, "the essence and the trophy");
        return { ingredients: [{ ...ing, ref: pieceKey(kind.id, level, outFlaws), name: flawedName(essenceName(kind, level), outFlaws), img: essenceIcon(kind, level),
          data: { ...ing.data, owner: actorUuid, inputs: [...fromStacks(stack.items, 1), ...fromStacks(trophy.items, 1)], out: { kind: kind.id, level, flaws: outFlaws },
            takes: [{ ref: trophy.key, qty: 1, name: flawedName(trophy.trophy.name, trophy.flaws), img: trophy.items[0]?.img }] } }] };
      }
      const fusion = FUSIONS.find((f) => stepKey(f.to) === picked.data!.fusion);
      if (!fusion) return waiting(ing, preview, "the essences to fuse");
      const fused = kindOf(fusion.to.kind)!;
      const level = fusion.to.level;
      const essences = essencesOf(await actorOf(actorUuid));
      const inputs = fusion.from.flatMap((p) => fromStacks(essences.find((e) => e.key === pieceKey(p.kind, p.level))?.items ?? [], p.qty));
      return { ingredients: [{ ...ing, ref: stepKey(fusion.to), name: essenceName(fused, level), img: essenceIcon(fused, level),
        data: { ...ing.data, owner: actorUuid, inputs, out: { kind: fusion.to.kind, level },
          takes: fusion.from.slice(1).map((p) => ({ kind: p.kind, level: p.level, qty: p.qty })) } }] };
    },
    apply: each((e) => combine(e.data!.owner, e.data!.inputs, { kind: kindOf(e.data!.out.kind)!, level: e.data!.out.level, flaws: e.data!.out.flaws ?? [] })),
    revert: each((e) => uncombine(e.undo)),
  });

  // shown only: the item an imbuing needs (it is there: the result was resolved from it), the effect it gets
  api.registerKind({
    id: ID("shown"),
    async evaluate(ings: Ingredient[]) {
      return ings.map(() => ({ ok: true, have: 1 }));
    },
  });

  // what a meld or fuse takes, on the left of the window: shown and checked only, the result takes it (no apply)
  api.registerKind({
    id: ID("essences"),
    async evaluate(ings: Ingredient[], actorUuid: string) {
      const actor = await actorOf(actorUuid);
      const stacks = essencesOf(actor);
      const trophies = trophiesOf(actor);
      return ings.map((ing) => {
        // an essence, or the trophy of a flaw taken out (1.4.0)
        const have = (stacks.find((e) => e.key === ing.ref) ?? trophies.find((t) => t.key === ing.ref))?.qty ?? 0;
        return { ok: have >= ing.qty, have };
      });
    },
  });
}
