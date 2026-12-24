// The sockets on the sheets (dnd5e 6) (mockups/sockets-on-the-item-sheet.html, A + B + E):
// - A: a row of sockets under the item's name; the tooltip says what an essence does. The GM gets "Roll sockets" on an
//   item that has none yet.
// - B: a "Sockets" tab on the item sheet (dnd5e's own TABS / PARTS): each socket with its strength, essence, effect and
//   worth, and buttons that start this module's recipes for exactly that item or socket (kinds.ts: focus)
// - E: small socket rings next to each item in the actor's inventory
// - a trophy item (1.6.0): magical or not under its name; the GM gets "Roll again"

import { nextTier, rarityOf, worthOfSockets } from "./catalogue.ts";
import type { Socket } from "./catalogue.ts";
import { flawOf, flawsOf } from "./catalogue.ts";
import type { FlawDef } from "./catalogue.ts";
import { MODULE, essenceOf, flawBadges, pieceOf, plainTrophyOf, slotOf, trophyFlawsOf, trophyOf } from "./dnd5e.ts";
import { trophyOfData } from "./trophies.ts";
import { crOf, isRolled, rerollTrophy } from "./trophy-magic.ts";
import { withFocus } from "./kinds.ts";
import { isDim, isSpent, rollFor, socketsOf } from "./sockets.ts";
import { FITS, TIER_LABEL, escape, ring } from "./rings.ts";

const g = () => globalThis as any;

const RARITY: Record<string, string> = { common: "common", uncommon: "uncommon", rare: "rare", veryRare: "very rare", legendary: "legendary" };
const TAB = "imbuedSockets";

/* ---------------------------------------------------------------- */
/*  A: the row under the name                                         */
/* ---------------------------------------------------------------- */

export function renderSockets(app: any, html: any) {
  const item = app.document ?? app.item;
  if (item && plainTrophyOf(item)) return renderTrophy(item, html);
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
    row.innerHTML = sockets.map((s, i) => ring(s, "", i, isDim(item, s.essence))).join("");
  }
  anchor.appendChild(row);
  if (sockets?.length && item.actor && item.isOwner) acceptEssences(row, item);
  fillTab(item, element);
}

/** a trophy item: magical (its power goes into a socket) or plain; the Gamemaster can roll it again */
function renderTrophy(item: any, html: any) {
  const element: HTMLElement = html instanceof HTMLElement ? html : html?.[0];
  const anchor = element?.querySelector(".sheet-header .identity-info");
  if (!anchor) return;
  element.querySelector(`.${MODULE}-sockets`)?.remove();
  const row = document.createElement("div");
  row.className = `${MODULE}-sockets`;
  const magic = !!trophyOf(item);
  const state = !isRolled(item) ? "Not rolled yet: rolled when it lands in an inventory" : magic ? "Magical: it goes into a socket" : "Not magical";
  row.innerHTML = `<span class="${MODULE}-none"><i class="fa-solid ${magic ? "fa-wand-sparkles" : "fa-bone"}"></i> ${state}</span>`;
  if (g().game.user.isGM) {
    // the CR of its body: the roll goes by it; a trophy from before 1.6.0 (or one Looting didn't mark) has none
    const cr = crOf(item.flags?.[MODULE]);
    const t = plainTrophyOf(item)!;
    row.insertAdjacentHTML("beforeend", ` <label class="${MODULE}-cr" data-tooltip="The CR of the body it came from: the higher, the likelier it is magical when rolled">CR
      <input type="number" min="0" max="30" step="any" value="${cr ?? ""}" placeholder="${t.cr}" style="width: 4em"></label>`
      + (cr === undefined ? ` <i class="fa-solid fa-triangle-exclamation" data-tooltip="No CR of its body stored: enter it before rolling (else you are asked)"></i>` : "")
      + ` <button type="button" class="${MODULE}-roll" data-tooltip="Roll its magic and flaws again, by the CR of its body"><i class="fa-solid fa-dice"></i> Roll again</button>`);
    row.querySelector("input")?.addEventListener("change", (e) => {
      const v = (e.target as HTMLInputElement).value;
      const n = Number(v);
      if (v === "") void item.unsetFlag(MODULE, "cr");
      else if (Number.isFinite(n) && n >= 0) void item.setFlag(MODULE, "cr", n);
    });
    row.querySelector("button")?.addEventListener("click", () => void rerollTrophy(item, trophyOfData));
  }
  anchor.appendChild(row);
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

type Action = { label: string; recipe: string; focus: { socket?: number }; gold?: boolean };

const imbueRecipe = (item: any) => ({ weapon: "Imbue Weapon", armor: "Imbue Armor", gear: "Imbue Gear" })[slotOf(item)!];

/**
 * the recipes a socket offers, by name in this module's compendium. Adding and upgrading a socket happen only at a forge
 *: right-click a forge token, not here
 */
/** the recipe that rekindles a spent one-use trophy (src/trophies.ts recharge) */
export const REKINDLE_RECIPE: Record<string, string> = { rekindle: "Rekindle Trophy", release: "Release a Soul", wail: "Catch a Wail" };

function actionsFor(item: any, s: Socket, index: number): Action[] {
  if (s.essence) {
    const out: Action[] = [{ label: "Unsocket", recipe: "Unsocket", focus: { socket: index } }];
    const recharge = pieceOf(s.essence)?.trophy?.recharge;
    if (recharge && isSpent(item, s.essence)) out.unshift({ label: REKINDLE_RECIPE[recharge.recipe], recipe: REKINDLE_RECIPE[recharge.recipe], focus: { socket: index }, gold: true });
    return out;
  }
  return [{ label: "Imbue", recipe: imbueRecipe(item), focus: { socket: index }, gold: true }];
}

/** a recipe of this module's compendium by name */
function recipeEntry(name: string): any {
  return g().game.packs.get(`${MODULE}.imbuing`)?.index.find((e: any) => e.name === name);
}

/** "worth 3 · 300 gp" (the level is in the name) */
function worthLine(piece: { worth: number; gp: number }): string {
  return `worth ${piece.worth} · ${piece.gp.toLocaleString()} gp`;
}

function socketRow(item: any, s: Socket, index: number, canAct: boolean): string {
  const piece = pieceOf(s.essence);
  const dim = isDim(item, s.essence);
  const title = piece ? `${piece.name}${dim ? " (dim)" : ""}` : "Empty";
  const detail = piece
    ? `${escape(piece.describe)} · ${worthLine(piece)}`
    : `${FITS[s.tier]}${nextTier(s.tier) ? ` · a forge can make it ${nextTier(s.tier)}` : ""}`;
  const buttons = canAct
    ? actionsFor(item, s, index).map((a, i) => `<button type="button" class="${MODULE}-act${a.gold ? " gold" : ""}" data-socket="${index}" data-act="${i}">`
      + `<img src="${escape(recipeEntry(a.recipe)?.img ?? "")}" alt=""> ${a.label}</button>`).join("")
    : "";
  return `<li class="${MODULE}-slot ${s.tier}" data-socket="${index}">
      ${ring(s, "", undefined, dim)}
      <div class="${MODULE}-slot-text">
        <div class="${MODULE}-tier">${TIER_LABEL[s.tier]}</div>
        <div class="${MODULE}-slot-name${piece ? "" : " empty"}">${escape(title)}${piece ? flawBadges(piece.flaws, "in-name") : ""}</div>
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
      <span class="${MODULE}-forge-hint" data-tooltip="Next to a forge: Add Socket, Upgrade Socket (right-click the forge, or the crafting window)"><i class="fa-solid fa-fire"></i> more sockets: at a forge</span>
    </footer>`;
  box.querySelectorAll<HTMLButtonElement>(`.${MODULE}-act`).forEach((b) => b.addEventListener("click", () => {
    const index = Number(b.dataset.socket);
    const action = actionsFor(item, sockets[index], index)[Number(b.dataset.act)];
    void run(item, action.recipe, action.focus);
  }));
  if (canAct && sockets.length) acceptEssences(box as HTMLElement, item);
}

/**
 * imbuing by drag and drop: an essence of the item's actor dropped on a socket (or anywhere on the tab: the first free
 * one it fits) starts the Imbue recipe for exactly that essence and socket
 */
function acceptEssences(zone: HTMLElement, item: any) {
  zone.addEventListener("dragover", (event) => {
    event.preventDefault();
    (event.target as HTMLElement).closest?.("[data-socket]")?.classList.add("drop");
  });
  zone.addEventListener("dragleave", (event) => (event.target as HTMLElement).closest?.("[data-socket]")?.classList.remove("drop"));
  zone.addEventListener("drop", async (event) => {
    const data = g().foundry.applications.ux.TextEditor.implementation.getDragEventData(event);
    if (data?.type !== "Item") return;
    event.preventDefault();
    event.stopPropagation();
    zone.querySelectorAll(".drop").forEach((el) => el.classList.remove("drop"));
    const dropped = await g().fromUuid(data.uuid);
    if (!essenceOf(dropped) && !trophyOf(dropped)) {
      if (plainTrophyOf(dropped)) g().ui.notifications.warn(`${dropped.name} is not magical: it goes into no socket`);
      return;
    }
    if (dropped.parent !== item.actor) {
      g().ui.notifications.warn(`${dropped.name}: put it into ${item.actor.name}'s inventory first`);
      return;
    }
    const at = (event.target as HTMLElement).closest?.("[data-socket]") as HTMLElement | null;
    const socket = at ? Number(at.dataset.socket) : undefined;
    await run(item, imbueRecipe(item), { ...(socket !== undefined ? { socket } : {}), essence: dropped.uuid });
  });
}

/** starts one of this module's recipes for this item (or socket), crafted at once with its check */
async function run(item: any, recipeName: string, focus: { socket?: number; essence?: string }) {
  const api = g().game["beavers-crafting"];
  const recipe = recipeEntry(recipeName);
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
    li.querySelector(`.${MODULE}-flaws`)?.remove();
    li.querySelector(`.${MODULE}-magic`)?.remove();
    const item = actor.items.get(li.dataset.itemId);
    // 1.6.0: a magical trophy shows a wand next to its name (a plain one goes into no socket)
    if (item && trophyOf(item)) {
      const name = li.querySelector(".item-name .title, .item-name h4, .item-name") as HTMLElement | null;
      name?.insertAdjacentHTML("beforeend", ` <i class="fa-solid fa-wand-sparkles ${MODULE}-magic" data-tooltip="Magical trophy: it goes into a socket"></i>`);
    }
    // 1.4.0: a flawed essence or trophy shows its flaws small next to its name
    const flaws = item ? (essenceOf(item)?.flaws ?? (trophyOf(item) ? trophyFlawsOf(item) : [])) : [];
    if (flaws.length) {
      const name = li.querySelector(".item-name .title, .item-name h4, .item-name") as HTMLElement | null;
      name?.insertAdjacentHTML("beforeend", flawBadges(flawsOf(flaws).map(flawOf).filter((d): d is FlawDef => !!d), "in-list"));
    }
    const sockets = item ? socketsOf(item) : undefined;
    if (!sockets?.length) return;
    const target = li.querySelector(".item-name .tags") ?? li.querySelector(".item-name");
    if (!target) return;
    const dots = document.createElement("span");
    dots.className = `${MODULE}-dots`;
    dots.innerHTML = sockets.map((s) => ring(s, "dot", undefined, isDim(item, s.essence))).join("");
    target.appendChild(dots);
  });
}

