// The sockets on the sheets (dnd5e 6), decided 2026-12-13 (mockups/sockets-on-the-item-sheet.html, A + B + E):
// - A: a row of sockets under the item's name; the tooltip says what an essence does. The GM gets "Roll sockets" on an
//   item that has none yet.
// - B: a "Sockets" tab on the item sheet (dnd5e's own TABS / PARTS): each socket with its strength, essence, effect and
//   worth, and buttons that start this module's recipes for exactly that item or socket (kinds.ts: focus)
// - E: small socket rings next to each item in the actor's inventory

import { GP_PER_WORTH, ROMAN, essenceName, kindOf, levelOf, nextTier, rarityOf, worthOf, worthOfSockets } from "./catalogue.ts";
import type { Socket, Tier } from "./catalogue.ts";
import { MODULE, essenceIcon, slotOf } from "./dnd5e.ts";
import { withFocus } from "./kinds.ts";
import { rollFor, socketsOf } from "./sockets.ts";

const g = () => globalThis as any;

const TIER_LABEL: Record<Tier, string> = { faint: "Faint", strong: "Strong", mythic: "Mythic" };
const FITS: Record<Tier, string> = { faint: "fits I–II or +1", strong: "fits I–V, +1 or +2", mythic: "fits any essence" };
const RARITY: Record<string, string> = { common: "common", uncommon: "uncommon", rare: "rare", veryRare: "very rare", legendary: "legendary" };
const TAB = "imbuedSockets";

function escape(text: string): string {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** one socket as a ring: empty in its tier's colour, filled with the essence */
function ring(s: Socket, extra = ""): string {
  const kind = s.essence ? kindOf(s.essence.kind) : undefined;
  if (kind) {
    const worth = worthOf(kind, s.essence!.level);
    const tip = `${essenceName(kind, s.essence!.level)}, level ${ROMAN[levelOf(worth)]} (${TIER_LABEL[s.tier]} socket): ${kind.describe(s.essence!.level)}`;
    const img = essenceIcon(kind, s.essence!.level);
    return `<span class="${MODULE}-socket filled ${s.tier} ${extra}" data-tooltip="${escape(tip)}"><img src="${escape(img)}" alt=""></span>`;
  }
  return `<span class="${MODULE}-socket empty ${s.tier} ${extra}" data-tooltip="${TIER_LABEL[s.tier]} socket, empty: ${FITS[s.tier]}"></span>`;
}

/* ---------------------------------------------------------------- */
/*  A: the row under the name                                         */
/* ---------------------------------------------------------------- */

export function renderSockets(app: any, html: any) {
  const item = app.document ?? app.item;
  if (!item || !slotOf(item)) return;
  const element: HTMLElement = html instanceof HTMLElement ? html : html?.[0];
  const anchor = element?.querySelector(".sheet-header .identity-info");
  if (!anchor) return;
  element.querySelector(`.${MODULE}-sockets`)?.remove();

  const sockets = socketsOf(item);
  const row = document.createElement("div");
  row.className = `${MODULE}-sockets`;
  if (!sockets) {
    if (!g().game.user.isGM) return;
    row.innerHTML = `<button type="button" class="${MODULE}-roll"><i class="fa-solid fa-dice"></i> Roll sockets</button>`;
    row.querySelector("button")!.addEventListener("click", () => rollFor(item));
  } else if (sockets.length === 0) {
    row.innerHTML = `<span class="${MODULE}-none">No sockets</span>`;
  } else {
    row.innerHTML = sockets.map((s) => ring(s)).join("");
  }
  anchor.appendChild(row);
  fillTab(item, element);
}

/* ---------------------------------------------------------------- */
/*  B: the Sockets tab                                                */
/* ---------------------------------------------------------------- */

/** dnd5e builds its item tabs from ItemSheet5e.TABS and .PARTS: the tab joins them (before the warnings dialog) */
export function registerSocketsTab() {
  const Sheet = g().dnd5e?.applications?.item?.ItemSheet5e;
  if (!Sheet?.TABS || !Sheet.PARTS || Sheet.TABS.some((t: any) => t.tab === TAB)) return;
  Sheet.TABS.push({
    tab: TAB,
    label: "Sockets",
    condition: (item: any) => !!slotOf(item) && !!socketsOf(item),
  });
  const parts: Record<string, any> = {};
  for (const [key, part] of Object.entries(Sheet.PARTS)) {
    if (key === "warnings") parts[TAB] = { template: `modules/${MODULE}/templates/sockets-tab.hbs`, scrollable: [""] };
    parts[key] = part;
  }
  parts[TAB] ??= { template: `modules/${MODULE}/templates/sockets-tab.hbs`, scrollable: [""] };
  Sheet.PARTS = parts;
}

type Action = { label: string; icon: string; recipe: string; focus: { socket?: number }; gold?: boolean };

/** the recipes a socket offers, by name in this module's compendium */
function actionsFor(item: any, s: Socket, index: number): Action[] {
  if (s.essence) return [{ label: "Unsocket", icon: "fa-hand-sparkles", recipe: "Unsocket", focus: { socket: index } }];
  const imbue = { weapon: "Imbue Weapon", armor: "Imbue Armor", gear: "Imbue Gear" }[slotOf(item)!];
  const out: Action[] = [{ label: "Imbue", icon: "fa-gem", recipe: imbue, focus: { socket: index }, gold: true }];
  if (nextTier(s.tier)) out.push({ label: "Upgrade", icon: "fa-arrow-up", recipe: "Upgrade Socket", focus: { socket: index } });
  return out;
}

/** "level II · worth 3 · 300 gp" */
function worthLine(worth: number): string {
  return `level ${ROMAN[levelOf(worth)]} · worth ${worth} · ${(worth * GP_PER_WORTH).toLocaleString()} gp`;
}

function socketRow(item: any, s: Socket, index: number, canAct: boolean): string {
  const kind = s.essence ? kindOf(s.essence.kind) : undefined;
  const title = kind ? essenceName(kind, s.essence!.level) : "Empty";
  const detail = kind
    ? `${escape(kind.describe(s.essence!.level))} · ${worthLine(worthOf(kind, s.essence!.level))}`
    : `${FITS[s.tier]}${nextTier(s.tier) ? ` · upgrade to ${nextTier(s.tier)}` : ""}`;
  const buttons = canAct
    ? actionsFor(item, s, index).map((a, i) => `<button type="button" class="${MODULE}-act${a.gold ? " gold" : ""}" data-socket="${index}" data-act="${i}">`
      + `<i class="fa-solid ${a.icon}"></i> ${a.label}</button>`).join("")
    : "";
  return `<li class="${MODULE}-slot ${s.tier}">
      ${ring(s)}
      <div class="${MODULE}-slot-text">
        <div class="${MODULE}-tier">${TIER_LABEL[s.tier]}</div>
        <div class="${MODULE}-slot-name${kind ? "" : " empty"}">${escape(title)}</div>
        <div class="${MODULE}-slot-detail">${detail}</div>
      </div>
      <div class="${MODULE}-slot-actions">${buttons}</div>
    </li>`;
}

/** the tab's content, written into the part's container on every render */
function fillTab(item: any, element: HTMLElement) {
  const box = element.querySelector(`.${MODULE}-tab`);
  const sockets = socketsOf(item);
  if (!box || !sockets) return;
  const canAct = !!item.actor && item.isOwner;
  const worth = worthOfSockets(sockets);
  const rarity = rarityOf(worth);
  const filled = sockets.filter((s) => s.essence).length;
  box.innerHTML = `
    <ol class="${MODULE}-slots">${sockets.map((s, i) => socketRow(item, s, i, canAct)).join("")}</ol>
    ${sockets.length === 0 ? `<p class="${MODULE}-none">This item has no sockets.</p>` : ""}
    <footer class="${MODULE}-tab-footer">
      <span>${filled} of ${sockets.length} filled${worth > 0 ? ` · worth ${worth} · ${RARITY[rarity] ?? rarity}` : ""}</span>
      ${canAct && sockets.length < 6 ? `<button type="button" class="${MODULE}-add"><i class="fa-solid fa-plus"></i> Add socket</button>` : ""}
    </footer>`;
  box.querySelectorAll<HTMLButtonElement>(`.${MODULE}-act`).forEach((b) => b.addEventListener("click", () => {
    const index = Number(b.dataset.socket);
    const action = actionsFor(item, sockets[index], index)[Number(b.dataset.act)];
    void run(item, action.recipe, action.focus);
  }));
  box.querySelector(`.${MODULE}-add`)?.addEventListener("click", () => void run(item, "Add Socket", {}));
}

/** starts one of this module's recipes for this item (or socket), crafted at once with its check */
async function run(item: any, recipeName: string, focus: { socket?: number }) {
  const api = g().game["beavers-crafting"];
  const pack = g().game.packs.get(`${MODULE}.imbuing`);
  const recipe = pack?.index.find((e: any) => e.name === recipeName);
  if (!api?.craft || !recipe) {
    g().ui.notifications.warn(`${recipeName}: needs Beaver's Crafting and this module's compendium`);
    return;
  }
  const result: any = await withFocus({ item: item.uuid, ...focus }, () => api.craft(item.actor.uuid, recipe.uuid));
  const reasons = result?.refused?.reasons ?? [];
  if (result?.refused) g().ui.notifications.warn(`${recipeName}: ${reasons.join(" / ") || "not possible"}`);
}

/* ---------------------------------------------------------------- */
/*  E: rings in the inventory                                         */
/* ---------------------------------------------------------------- */

export function renderInventory(app: any, html: any) {
  const actor = app.document ?? app.actor;
  const element: HTMLElement = html instanceof HTMLElement ? html : html?.[0];
  if (!actor?.items || !element) return;
  element.querySelectorAll<HTMLElement>("li.item[data-item-id]").forEach((li) => {
    li.querySelector(`.${MODULE}-dots`)?.remove();
    const item = actor.items.get(li.dataset.itemId);
    const sockets = item ? socketsOf(item) : undefined;
    if (!sockets?.length) return;
    const target = li.querySelector(".item-name .tags") ?? li.querySelector(".item-name");
    if (!target) return;
    const dots = document.createElement("span");
    dots.className = `${MODULE}-dots`;
    dots.innerHTML = sockets.map((s) => ring(s, "dot")).join("");
    target.appendChild(dots);
  });
}

