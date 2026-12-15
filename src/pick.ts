// The crafting window draws the required item and socket (Beaver's Crafting 5.3.0, KindDefinition.view), decided with
// the user 2026-12-15: pick a weapon like an AnyOf, then the line shows the weapon with its sockets, the first fitting
// one picked; a click on another ring switches to it.
// - open: one row per item; a click on the item picks its first socket, a click on a ring picks that socket
// - chosen (context.chosen): the chosen item's row, its socket marked; the other rings it may take can be clicked
// - Add Socket (want "item"): the row and a "+" ring
// Every clickable part carries data-candidate="n": crafting chooses candidate n.

import { MODULE } from "./dnd5e.ts";
import { TIER_LABEL, escape, ring } from "./rings.ts";
import { socketsOf } from "./sockets.ts";

type Ingredient = BeaversCrafting.Ingredient;

const g = () => globalThis as any;

const PICK: Record<string, string> = { empty: "Put the essence here", filled: "Take this essence out", upgradable: "Upgrade this socket" };

/** the candidates grouped by their item, in the order they come */
function byItem(candidates: Ingredient[]): Map<string, number[]> {
  const out = new Map<string, number[]>();
  candidates.forEach((c, i) => {
    const item = String(c.data?.item ?? "");
    out.set(item, [...(out.get(item) ?? []), i]);
  });
  return out;
}

async function row(candidates: Ingredient[], uuid: string, indexes: number[], chosen?: number): Promise<string> {
  const item = uuid ? await g().fromUuid(uuid) : undefined;
  if (!item) return "";
  const want = String(candidates[indexes[0]].data?.want ?? "empty");
  const sockets = socketsOf(item) ?? [];
  const bySocket = new Map<number, number>();
  if (want !== "item") indexes.forEach((i) => bySocket.set(Number(candidates[i].data?.socket), i));
  const rings = sockets.map((s, n) => {
    const i = bySocket.get(n);
    if (i === undefined) return ring(s);
    if (i === chosen) return `<span class="${MODULE}-pick-ring chosen" data-tooltip="${escape(`Socket ${n + 1}, ${TIER_LABEL[s.tier].toLowerCase()}: picked`)}">${ring(s)}</span>`;
    return `<span class="${MODULE}-pick-ring" data-candidate="${i}" data-tooltip="${escape(`Socket ${n + 1}, ${TIER_LABEL[s.tier].toLowerCase()}: ${PICK[want] ?? "pick it"}`)}">${ring(s)}</span>`;
  });
  if (want === "item") {
    rings.push(`<span class="${MODULE}-pick-ring ${MODULE}-pick-add${chosen !== undefined ? " chosen" : ""}" data-tooltip="A new faint socket">`
      + `<span class="${MODULE}-socket empty faint"><i class="fa-solid fa-plus"></i></span></span>`);
  }
  // the item itself: open, it picks its first socket (or the item); chosen, it is just shown
  const pick = chosen === undefined ? ` data-candidate="${indexes[0]}" role="button" tabindex="0"` : "";
  return `<div class="${MODULE}-pick${chosen !== undefined ? " chosen" : ""}">`
    + `<span class="${MODULE}-pick-item"${pick}><img class="${MODULE}-pick-img" src="${escape(item.img)}" alt="">`
    + `<span class="${MODULE}-pick-name">${escape(item.name)}</span></span>`
    + `<span class="${MODULE}-sockets">${rings.join("") || `<span class="${MODULE}-none">No sockets</span>`}</span>`
    + `</div>`;
}

/** the HTML of the socket requirement: its candidates, or the chosen one with what it can switch to */
export async function socketView(candidates: Ingredient[], chosen?: number): Promise<string> {
  const groups = byItem(candidates);
  if (chosen !== undefined) {
    const uuid = String(candidates[chosen]?.data?.item ?? "");
    return row(candidates, uuid, groups.get(uuid) ?? [chosen], chosen);
  }
  const rows: string[] = [];
  for (const [uuid, indexes] of groups) rows.push(await row(candidates, uuid, indexes));
  return rows.join("");
}
