// Beaver's Imbued Gear (dnd5e; id beavers-imbued-gear): sockets on items, essences that fill them with one effect each.
// Built on Beaver's Crafting 5.2: its own ingredient kinds (registerKind, src/kinds.ts) carry out imbuing, unsocketing,
// socket upgrades and melding as recipe results, so a crafting that fails afterwards undoes them like any other.
// The check and the price of such a crafting are set by the hook "beavers-crafting.chosen" (src/recipes.ts), for every
// recipe with an imbuing result: the recipes carry no code.
// - src/catalogue.ts: the essences and their numbers (pure)
// - src/dnd5e.ts: which items take sockets, the effects, price and rarity
// - src/sockets.ts: the socket flag, the initial roll, the operations and their undo
// - src/sheet.ts: the socket row on the item sheet
// - src/specials.ts, src/blur.ts, src/attack.ts: the essences dnd5e can't do by itself (Bane, wards, Renewal, Blur)
// Design and decisions: FEATURES.md.

import { DEFAULT_TABLE, KINDS, essenceName, worthOf } from "./catalogue.ts";
import { MODULE, essenceItemData } from "./dnd5e.ts";
import { registerKinds } from "./kinds.ts";
import { prepare } from "./recipes.ts";
import { registerSocketsTab, renderInventory, renderSockets } from "./sheet.ts";
import { rollFor, rollOnCreate, socketsOf } from "./sockets.ts";
import { ATTACK_HOOK, registerAttackHook } from "./attack.ts";
import { blurDialog, listenBlur, registerBlur } from "./blur.ts";
import { registerSpecials } from "./specials.ts";

const g = () => globalThis as any;

Hooks.once("init", () => {
  g().game.settings.register(MODULE, "socketTable", {
    name: "Socket table",
    hint: "Chances of 0–6 sockets and of each tier when an item first lands in an inventory.",
    scope: "world",
    config: false,
    type: Object,
    default: DEFAULT_TABLE,
  });
  g().game.settings.register(MODULE, "noChecks", {
    name: "Imbuing without checks",
    hint: "Imbuing, melding and working on sockets just work: one increment step instead of the check, nothing is rolled; a socket's price is still paid.",
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
  });
  g().game.settings.register(MODULE, "breakChance", {
    name: "Chance that an item breaks when unsocketed",
    scope: "world",
    config: false,
    type: Number,
    default: 0.01,
  });
  registerBlur();
  registerSpecials();
  registerAttackHook();
  g().game.modules.get(MODULE).api = {
    attackRollComplete: ATTACK_HOOK,
    /** the Blur popup (actor, how to name the attacker e.g. "an Ogre", level, chance) → the d100 or undefined */
    blurDialog,
    socketsOf,
    rollFor,
    kinds: KINDS,
    essenceName,
    worthOf,
    essenceItemData,
  };
});

Hooks.once("ready", () => listenBlur());

Hooks.on("preCreateItem", (item: any, data: any) => {
  if (g().game.system.id !== "dnd5e") return;
  rollOnCreate(item, data);
});

Hooks.once("setup", () => {
  if (g().game.system.id === "dnd5e") registerSocketsTab();
});

Hooks.on("renderActorSheetV2", (app: any, html: any) => {
  if (g().game.system.id === "dnd5e") renderInventory(app, html);
});

for (const hook of ["renderItemSheet5e", "renderItemSheet"]) {
  Hooks.on(hook, (app: any, html: any) => {
    if (g().game.system.id === "dnd5e") renderSockets(app, html);
  });
}

// the chosen result of a recipe: an imbuing result sets the check and the price (window preview and start alike)
Hooks.on("beavers-crafting.chosen", (ctx: any, ing: any, section: string, preview: boolean) => {
  if (section !== "results" || !ing?.kind?.startsWith(`${MODULE}.`)) return;
  ctx.waitFor(prepare(ctx, ing, section, preview));
});

Hooks.once("beavers-crafting.ready", (api: any) => {
  if (typeof api?.registerKind !== "function") {
    console.error(`${MODULE} | needs Beaver's Crafting 5.2.0 or newer (registerKind)`);
    return;
  }
  registerKinds(api);
});
