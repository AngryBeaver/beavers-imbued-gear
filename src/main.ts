// Beaver's Imbued Gear (dnd5e; id beavers-imbued-gear): sockets on items, essences that fill them with one effect each.
// Built on Beaver's Crafting 5.2: its own ingredient kinds (registerKind, src/kinds.ts) carry out imbuing, unsocketing,
// socket upgrades and melding as recipe results, so a crafting that fails afterwards undoes them like any other.
// The check and the price of such a crafting are set by the hook "beavers-crafting.chosen" (src/recipes.ts), for every
// recipe with an imbuing result: the recipes carry no code.
// - src/catalogue.ts: the essences and their numbers (pure)
// - src/dnd5e.ts: which items take sockets, the effects, price and rarity
// - src/sockets.ts: the socket flag, the initial roll, the operations and their undo
// - src/sheet.ts: the socket row on the item sheet
// - src/specials.ts, src/blur.ts, src/attack.ts: the essences dnd5e can't do by itself (Vicious, flaws, wards, Renewal, Blur)
// - src/highest.ts: only the highest of an essence works (1.5.0)
// - src/migrations.ts: a world's essences brought to each version, once
// Design and decisions: FEATURES.md.

import { DEFAULT_CHANCES, KINDS, essenceName, socketOdds, worthOf } from "./catalogue.ts";
import { ESSENCE_TYPE, MODULE, essenceItemData, plainTrophyOf, trophyOf } from "./dnd5e.ts";
import { registerKinds } from "./kinds.ts";
import { prepare } from "./recipes.ts";
import { registerSocketsTab, renderInventory, renderSockets } from "./sheet.ts";
import { chancesSetting, imbue, isDim, isSpent, rollFor, rollOnCreate, rollSocketsFor, socketsOf, unsocket } from "./sockets.ts";
import { POWER, TROPHIES, powerPrice, trophyOfData, trophyWorth } from "./trophies.ts";
import { isSolo, magicChance, rerollTrophy, trophyOnCreate } from "./trophy-magic.ts";
import { ATTACK_HOOK, registerAttackHook } from "./attack.ts";
import { blurDialog, listenBlur, registerBlur } from "./blur.ts";
import { registerSpecials } from "./specials.ts";
import { DEFAULT_GEAR_NAMES, ESSENCE_MODES, LOOT_MODES, lootMode, dropsGear, essenceItems, listenLooting, rollIconOnCreate, essencesFor, rollGear, specialtiesOf } from "./loot.ts";
import { maxSocketsOf } from "./worn.ts";
import { flawOnCreate, registerFlawHooks, setFlaws } from "./flaws.ts";
import { migrateWorld } from "./migrations.ts";
import { registerHighest } from "./highest.ts";
import { FLAW_CHANCE } from "./loot.ts";
import { flawOf } from "./catalogue.ts";

const g = () => globalThis as any;

Hooks.once("init", () => {
  // essences are their own kind of loot
  const lootTypes = g().CONFIG?.DND5E?.lootTypes;
  if (lootTypes && !lootTypes[ESSENCE_TYPE]) lootTypes[ESSENCE_TYPE] = { label: "Essence" };
  g().game.settings.register(MODULE, "socketChances", {
    name: "Socket chances",
    hint: "By loot level: the chances of 1–6 or more sockets when an item first lands in an inventory (README).",
    scope: "world",
    config: false,
    type: Object,
    default: DEFAULT_CHANCES,
  });
  g().game.settings.register(MODULE, "lootLevel", {
    name: "Loot level",
    hint: "The level sockets are rolled at, 1–20: higher gives more and stronger sockets. 0: by the actor that gets the item (a character's level, a creature's CR). An item flagged with its own loot level (a looted creature's CR) keeps that.",
    scope: "world",
    config: true,
    type: Number,
    default: 0,
  });
  g().game.settings.register(MODULE, "noChecks", {
    name: "Imbuing without checks",
    hint: "Imbuing, melding and working on sockets just work: one increment step instead of the check, nothing is rolled; a socket's price is still paid.",
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
  });
  g().game.settings.register(MODULE, "gearNames", {
    name: "Creatures that drop gear, by name",
    hint: "Loot: names of creatures of humanoid form whose stat block shows only claws and bites (a Ghoul, a Medusa), separated by commas, as whole words (\"hag\" finds a Green Hag). Humanoids, giants, dragons, shape-shifters and creatures with a weapon or armor drop gear anyway; beasts, oozes and plants never. A creature's flag dropsGear decides above all.",
    scope: "world",
    config: true,
    type: String,
    default: DEFAULT_GEAR_NAMES,
  });
  g().game.settings.register(MODULE, "lootMode", {
    name: "Loot from bodies",
    hint: "Loot: how generous the gear bodies drop is (the essences: Magical essences). Low: 25 % gear, sockets by the creature's CR, can have none. Normal: 35 % (legendary creatures 70 %), sockets as of 2 CR higher, can have none, strong and mythic twice as often. High: 50 % (legendary always), at least one socket, as of 5 CR higher, strong and mythic three times as often.",
    scope: "world",
    config: true,
    type: String,
    choices: { low: "Low", normal: "Normal", high: "High" },
    default: "normal",
  });
  // 1.6.0: how often essences and trophies are found magical (ECONOMY.md)
  g().game.settings.register(MODULE, "essenceMode", {
    name: "Magical essences",
    hint: "Loot: how often a body's coins come as a lucky find, an essence of the level above what they pay for. Low ×1, Normal ×2, High ×3 (the other essences stay the same). ECONOMY.md has the numbers for every CR.",
    scope: "world",
    config: true,
    type: String,
    choices: { low: "Low", normal: "Normal", high: "High" },
    default: "normal",
  });
  g().game.settings.register(MODULE, "trophyMode", {
    name: "Magical trophies",
    hint: "Loot: how often a trophy is magical when it first lands in an inventory. For the chance its power's price counts in full (Low), half (Normal), a quarter (High). ECONOMY.md has the chance of every trophy.",
    scope: "world",
    config: true,
    type: String,
    choices: { low: "Low", normal: "Normal", high: "High" },
    default: "normal",
  });
  // the migrations of a world's essences (src/migrations.ts): the last step done; flawsVersion 3 was 1.4.0's step
  g().game.settings.register(MODULE, "migratedVersion", { scope: "world", config: false, type: String, default: "" });
  g().game.settings.register(MODULE, "flawsVersion", { scope: "world", config: false, type: Number, default: 0 });
  g().game.settings.register(MODULE, "breakChance", {
    name: "Chance that an item breaks when unsocketed or given a new socket",
    scope: "world",
    config: false,
    type: Number,
    default: 0.01,
  });
  registerBlur();
  registerSpecials();
  // 1.5.0: only the highest of an essence works (src/highest.ts)
  if (g().game.system.id === "dnd5e") registerHighest();
  registerAttackHook();
  registerFlawHooks();
  g().game.modules.get(MODULE).api = {
    attackRollComplete: ATTACK_HOOK,
    /** the Blur popup (actor, how to name the attacker e.g. "an Ogre", level, chance) → the d100 or undefined */
    blurDialog,
    socketsOf,
    rollFor,
    /**
     * is this a forge (Add Socket and Upgrade Socket happen next to one): an actor flagged forge (the compendium
     * "Forges"), or a token or actor whose name says "forge"; the AnyOf "A forge next to you" asks it
     */
    isForge: (actor: any, token?: any) =>
      !!actor?.flags?.[MODULE]?.forge || /forge/i.test(token?.name ?? token?.document?.name ?? "") || /forge/i.test(actor?.name ?? ""),
    /** the chances at a loot level (1–20): exactly 0…6 sockets, a socket strong / mythic */
    socketOdds: (level: number) => socketOdds(chancesSetting(), level),
    /** puts an essence the actor holds (one of its stack) into a socket of an item, without a recipe or check;
     *  at: the socket's index, else the first free one it fits */
    imbue: (itemUuid: string, essenceUuid: string, at?: number) => imbue(itemUuid, essenceUuid, at),
    /** takes the essence (or trophy) out of socket index of an item, back to its actor, without a recipe or check */
    unsocket: (itemUuid: string, index: number) => unsocket(itemUuid, index, false),
    kinds: KINDS,
    /** Beaver's Looting's trophies as socket pieces (src/trophies.ts): the table, the trophy an item is, its worth */
    trophies: TROPHIES,
    trophyOf,
    /** 1.6.0: the trophy an item is, magical or not (trophyOf: only a magical one, a socket piece) */
    trophyOfAny: plainTrophyOf,
    trophyWorth,
    /** 1.6.0: a trophy's power (level, place in its price band) and its price after flaws taking cut levels off */
    trophyPower: POWER,
    powerPrice,
    /** the chance a trophy is magical: (trophy, body CR, met alone, the price factor of the mode, flaws) */
    magicChance,
    /** the Gamemaster rolls an unsocketed trophy item again (cr: the body's, else its flag cr, else asked) */
    rerollTrophy: (item: any, cr?: number) => rerollTrophy(item, trophyOfData, cr),
    /** is a creature met alone: legendary actions or resistance, a lair, or the only one of its kind in the fight.
     *  A loot module writes it on the trophies of the body (flags.beavers-imbued-gear.solo, with .cr the body's CR) */
    isSolo,
    /** a one-use trophy in socket index of an item: spent all its charges (dim), or any of them */
    isDim: (item: any, index: number) => isDim(item, socketsOf(item)?.[index]?.essence),
    isSpent: (item: any, index: number) => isSpent(item, socketsOf(item)?.[index]?.essence),
    essenceName,
    worthOf,
    essenceItemData,
    /** 1.4.0: a flaw by its id ("attuned", "vulnerable-fire", "exposed-undead", "narrow-dragon"), the chance an essence
     *  drops flawed */
    flawOf,
    flawChance: FLAW_CHANCE,
    /** the Gamemaster's flaws on an essence or trophy item (not in a socket): its price and description follow */
    setFlaws,
    /** how many sockets an item can take (a ring, wand, rod, weapon or armor 6, other worn gear 2, else 0) */
    maxSockets: maxSocketsOf,
    /**
     * loot from a body (GAME-RULES.md "Loot"; Beaver's Looting asks it): does it drop gear, the gear it drops (item
     * data or undefined, 25 %), what it stands out for, and the essences part of its coins come as
     */
    // rollSockets(gear data, "low" | "normal" | "high" | undefined: the setting): the sockets of looted gear
    loot: { dropsGear, rollGear, specialtiesOf, essencesFor, essenceItems, modes: LOOT_MODES, essenceModes: ESSENCE_MODES,
      rollSockets: (data: any, mode?: keyof typeof LOOT_MODES) => rollSocketsFor(data, mode ? LOOT_MODES[mode] : lootMode()) },
  };
});

Hooks.once("ready", () => {
  listenBlur();
  if (g().game.system.id === "dnd5e") void migrateWorld();
});
listenLooting();

Hooks.on("preCreateItem", (item: any, data: any) => {
  if (g().game.system.id !== "dnd5e") return;
  rollOnCreate(item, data);
  rollIconOnCreate(item);
  flawOnCreate(item);
  trophyOnCreate(item, trophyOfData);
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
