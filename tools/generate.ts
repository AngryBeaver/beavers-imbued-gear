#!/usr/bin/env node
// Generates the compendium source (packs-src/imbuing) from src/catalogue.ts:
//   Recipes                 the recipes of the crafting window (imbue, unsocket, upgrade / add a socket, meld, …)
//   Essences / Weapon …     one item per essence kind and level
//   Loot Items              the plain worn items a body drops (Ring, Amulet, Boots …; src/loot.ts gives them a picture)
// and packs-src/rules: the journal "Beaver's Imbued Gear", one page per chapter of GAME-RULES.md and ESSENCES.md
// Usage: node tools/generate.ts

import { createHash } from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  BRANCHES, FUSIONS, KINDS, allowed, meldable, essenceName, essencePrice, essenceWorth, flawFits, flawGap, flawOf, kindOf, levelOf, meldCount, meldOutCount, minFlaws, priceBottom, priceOf, priceTop, worthOf,
} from "../src/catalogue.ts";
import type { Slot } from "../src/catalogue.ts";
import { essenceItemData } from "../src/dnd5e.ts";
import { iconFile } from "./icons.ts";
import { LOOT_ICONS } from "../src/loot-icons.ts";
import { WORN } from "../src/worn.ts";
import type { Worn } from "../src/worn.ts";
import { headingSlug, markdownToHtml } from "./markdown.mjs";

type Doc = { _id: string; _key: string; name: string; img?: string; [key: string]: any };

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const NS = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")).name;
const SOURCE = { custom: "Beaver's Imbued Gear", rules: "2024", book: "", license: "" };
const PACK = "imbuing";

const id = (base: string): string => "bim" + createHash("sha1").update(base).digest("hex").slice(0, 13);
const slug = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// every melding / empowering step must end in a higher level (decided 2026-12-13): no recipe without a visible step up.
// 1.4.0: checked plain, and attuned (flaws stay when melding; the steps beyond VIII exist only attuned)
for (const kind of KINDS) {
  for (const flaws of [[], ["attuned"], ["vulnerable-fire"], ["vulnerable-slashing"], ["attuned", "vulnerable-slashing", "exposed-dragon"]]) {
    kind.levels.slice(1).forEach((next, i) => {
      if (flaws.length ? !meldable(kind, kind.levels[i], flaws) : !allowed(kind, next, flaws)) return;
      const name = `${essenceName(kind, next)}${flaws.length ? ` (${flaws.join(", ")})` : ""}`;
      const from = levelOf(essenceWorth(kind, kind.levels[i], flaws));
      const to = levelOf(essenceWorth(kind, next, flaws));
      // 1.4.0: a flawed essence exists only where its flaws take their full levels off, so every meld steps up
      if (to <= from) throw new Error(`${essenceName(kind, kind.levels[i])} → ${name} stays at level ${from}`);
      // at least 3 essences for each level gained (decided 2026-12-13)
      const count = meldCount(kind, kind.levels[i])!;
      // 1.4.0: never more worth out than in
      if (essenceWorth(kind, next, flaws) > count * essenceWorth(kind, kind.levels[i], flaws) + 1e-9) throw new Error(`${name}: more worth than the ${count} melded into it`);
      if (count < 3 * (to - from)) throw new Error(`${essenceName(kind, kind.levels[i])} → ${name}: ${count} for ${to - from} levels, at least ${3 * (to - from)}`);
      // melding never loses gold: the next costs at least what goes in (where it keeps the worth exactly; a step that
      // rounds its count up, Might +1 → +2 eight, loses a little worth and so gold: fine, decided 2026-12-21)
      const gpIn = count * essencePrice(kind, kind.levels[i], flaws);
      const exact = Math.abs(essenceWorth(kind, next, flaws) - count * essenceWorth(kind, kind.levels[i], flaws)) < 1e-9;
      if (exact && essencePrice(kind, next, flaws) < gpIn) throw new Error(`${name}: ${essencePrice(kind, next, flaws)} gp, less than the ${gpIn} gp melded into it`);
    });
  }
}

// a fuse or a branch never loses gold either: the essence costs at least what goes in; every part exists, and a
// fusion's first part (what the crafter picks) is in one fusion only
const part = (p: { kind: string; level: number }, what: string) => {
  const kind = kindOf(p.kind);
  if (!kind || !kind.levels.includes(p.level)) throw new Error(`${what}: no essence ${p.kind} at level ${p.level}`);
  return kind;
};
const firsts = new Set<string>();
for (const fusion of FUSIONS) {
  const to = part(fusion.to, "fusion");
  const first = `${fusion.from[0].kind}:${fusion.from[0].level}`;
  if (firsts.has(first)) throw new Error(`${first} starts two fusions`);
  firsts.add(first);
  // 1.4.0 (decided 2026-12-21): a fusion never makes worth (losing some is fine: binding to the body pays the wrong slot)
  const worthIn = fusion.from.reduce((sum, p) => sum + p.qty * worthOf(part(p, essenceName(to, fusion.to.level)), p.level), 0);
  if (worthOf(to, fusion.to.level) > worthIn) throw new Error(`${essenceName(to, fusion.to.level)}: worth ${worthOf(to, fusion.to.level)}, more than the ${worthIn} fused into it`);
}
// 1.4.0: a flaw taken out never makes worth either: by melding (3 per level it takes off) or by fusing a trophy worth
// the gap; every kind, level and flaw that can be
const FLAW_SAMPLES = ["attuned", "vulnerable-fire", "vulnerable-slashing", "exposed-undead", "narrow-undead", "disadvantage-dragon",
  "checks-dex", "skill-prc", "saves-str", "saves-dex"];
for (const kind of KINDS) {
  for (const level of kind.levels) {
    for (const one of FLAW_SAMPLES) {
      for (const flaws of [[one], ["attuned", one].filter((f, i, a) => a.indexOf(f) === i)]) {
        if (!flawOf(one) || !flaws.every((f) => flawFits(kind, f)) || !allowed(kind, level, flaws)) continue;
        for (const flaw of flaws) {
          const n = meldOutCount(kind, level, flaws, flaw);
          if (!n) continue;
          const rest = flaws.filter((f) => f !== flaw);
          const out = essenceWorth(kind, level, rest);
          if (out > n * essenceWorth(kind, level, flaws) + 1e-9) throw new Error(`${essenceName(kind, level)} (${flaws}) without ${flaw}: more worth than the ${n} melded`);
          if (out > essenceWorth(kind, level, flaws) + flawGap(kind, level, flaws, flaw) + 1e-9) throw new Error(`${essenceName(kind, level)} (${flaws}) without ${flaw}: the trophy's gap is short`);
        }
      }
    }
  }
}

for (const branch of BRANCHES) {
  const to = part(branch.to, "branch");
  const from = part(branch.from, essenceName(to, branch.to.level));
  const gpIn = branch.from.qty * priceOf(from, branch.from.level);
  if (worthOf(to, branch.to.level) > branch.from.qty * worthOf(from, branch.from.level)) throw new Error(`${essenceName(to, branch.to.level)}: more worth than melded into it`);
  if (priceOf(to, branch.to.level) < gpIn) throw new Error(`${essenceName(to, branch.to.level)}: ${priceOf(to, branch.to.level)} gp, less than the ${gpIn} gp melded into it`);
  // like any melding step: a higher level, at least 3 essences a level gained
  const [l0, l1] = [levelOf(worthOf(from, branch.from.level)), levelOf(worthOf(to, branch.to.level))];
  if (l1 <= l0 || branch.from.qty < 3 * (l1 - l0)) throw new Error(`${essenceName(from, branch.from.level)} → ${essenceName(to, branch.to.level)}: not a melding step`);
}

// every price lies in its level's band (decided 2026-12-13): the price tells the level (the compendium's: plain, or
// attuned beyond VIII)
for (const kind of KINDS) {
  for (const level of kind.levels) {
    const flaws = minFlaws(kind, level);
    const l = levelOf(essenceWorth(kind, level, flaws));
    const gp = essencePrice(kind, level, flaws);
    if (gp <= priceBottom(l) || (l < 8 && gp > priceTop(l))) {
      throw new Error(`${essenceName(kind, level)}: ${gp} gp is outside level ${l}'s prices (${priceBottom(l)} < price ≤ ${priceTop(l)})`);
    }
  }
}

const dir = path.join(ROOT, "packs-src", PACK);
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const write = (file: string, doc: Doc): void => fs.writeFileSync(path.join(dir, file), JSON.stringify(doc, null, 2) + "\n");

function folder(name: string, sort: number, parent: string | null = null): string {
  const _id = id(`folder-${parent ?? ""}-${name}`);
  write(`folder-${slug(parent ? `${parent}-${name}` : name)}.json`, {
    _id, _key: `!folders!${_id}`, name, type: "Item", folder: parent, sorting: "m", sort, color: null, description: "", flags: {},
  });
  return _id;
}

/* ---------------------------------------------------------------- */
/*  Essences                                                          */
/* ---------------------------------------------------------------- */

const ESSENCES = folder("Essences", 200);
const SLOT_FOLDER: Record<Slot, string> = {
  weapon: folder("Weapon", 100, ESSENCES),
  armor: folder("Armor and Shields", 200, ESSENCES),
  gear: folder("Worn Gear", 300, ESSENCES),
};

let essences = 0;
KINDS.forEach((kind, k) => {
  for (const level of kind.levels) {
    // 1.4.0: the steps beyond VIII exist only attuned
    const data = essenceItemData(kind, level, minFlaws(kind, level));
    const _id = id(`essence-${kind.id}-${level}`);
    data.system.identifier = slug(essenceName(kind, level));
    // the painted icon (node tools/icons.ts), otherwise the Foundry icon of the kind
    if (!fs.existsSync(path.join(ROOT, iconFile(kind.id, level)))) data.img = kind.img;
    data.system.source = SOURCE;
    write(`essence-${kind.id}-${level}.json`, {
      _id, _key: `!items!${_id}`, folder: SLOT_FOLDER[kind.slot], sort: k * 100 + level,
      effects: [], ownership: { default: 0 }, ...data,
    } as unknown as Doc);
    essences++;
  }
});

/* ---------------------------------------------------------------- */
/*  Recipes                                                           */
/* ---------------------------------------------------------------- */

const RECIPES = folder("Recipes", 100);

/* ---------------------------------------------------------------- */
/*  The forge: Add Socket and Upgrade Socket only next to one         */
/* ---------------------------------------------------------------- */

// any token whose actor is flagged as a forge or whose name says "forge" (api.isForge); the compendium "Forges" has one
const FORGE_IMG = "icons/tools/smithing/furnace-fire-metal-orange.webp";
const FORGE_ANYOF_ID = id("anyof-forge");
const FORGE_ANYOF_NAME = "A forge next to you";
write("anyof-forge.json", {
  _id: FORGE_ANYOF_ID, _key: `!items!${FORGE_ANYOF_ID}`, name: FORGE_ANYOF_NAME, type: "loot", img: FORGE_IMG, folder: RECIPES, sort: 1000,
  system: {
    description: { value: "<p>A forge next to you: a token whose name says Forge, or the Forge of this module's compendium.</p>", chat: "" },
    identifier: "a-forge-next-to-you", source: SOURCE, quantity: 1, weight: { value: 0, units: "lb" }, price: { value: 0, denomination: "gp" },
    rarities: [], identified: true, unidentified: { description: "" }, container: null, type: { value: "", subtype: "" }, properties: [],
  },
  effects: [], ownership: { default: 0 },
  flags: { "beavers-crafting": { subtype: "AnyOf", anyOf: { macro: `return game.modules.get("${NS}")?.api?.isForge(actor, token) ?? false;`, target: "actors" } } },
});
const FORGE_UUID = `Compendium.${NS}.${PACK}.Item.${FORGE_ANYOF_ID}`;
const FORGE_OPTION = {
  kind: "anyOf", ref: FORGE_UUID, qty: 1, name: FORGE_ANYOF_NAME, img: FORGE_IMG,
  data: { component: {
    id: FORGE_ANYOF_ID, uuid: FORGE_UUID, img: FORGE_IMG, name: FORGE_ANYOF_NAME, type: "AnyOf", quantity: 1, itemType: "loot",
    flags: { "beavers-crafting": { anyOfTarget: "actors" } },
  } },
};

// the compendium "Forges": a forge for the GM to place on a scene
const forgeDir = path.join(ROOT, "packs-src", "forges");
fs.rmSync(forgeDir, { recursive: true, force: true });
fs.mkdirSync(forgeDir, { recursive: true });
const FORGE_ACTOR_ID = id("actor-forge");
fs.writeFileSync(path.join(forgeDir, "actor-forge.json"), JSON.stringify({
  _id: FORGE_ACTOR_ID, _key: `!actors!${FORGE_ACTOR_ID}`, name: "Forge", type: "npc", img: FORGE_IMG, folder: null, sort: 0,
  system: {
    attributes: { hp: { value: 100, max: 100 }, ac: { flat: 19, calc: "flat" } },
    details: { biography: { value: "<p>A forge. Next to it a character can add a socket to an item or upgrade an empty one: right-click the forge (or open the crafting window next to it). Place it wherever the party may improve its gear.</p>" } },
  },
  prototypeToken: { name: "Forge", actorLink: false, width: 1, height: 1, disposition: 0, displayName: 50, displayBars: 0, texture: { src: FORGE_IMG } },
  items: [], effects: [], ownership: { default: 0 },
  flags: { [NS]: { forge: true } },
}, null, 2) + "\n");


interface RecipeDef {
  name: string;
  img: string;
  /** the result: one of this module's kinds */
  kind: string;
  label: string;
  data?: Record<string, unknown>;
  /** crafting 5.3.0: the required item and its socket (src/kinds.ts "socket"), before the result that uses them */
  requires?: object[];
  costs?: object[];
  instruction: string;
  /** only at a forge (a forge next to you is required): in the crafting window and by right-clicking the forge token
   *  (2026-12-15, the user: also in the crafting window; before only the right-click) */
  forge?: boolean;
  /** another actor next to you that is required (an AnyOf), also by right-clicking its token: Catch a Wail */
  next?: object;
  /** no check (the hook sets none) */
  noCheck?: boolean;
}

function recipe(def: RecipeDef, sort: number): Doc {
  const _id = id(`recipe-${def.name}`);
  const data = {
    version: 5,
    kind: "recipe",
    folder: "Upgrade",
    instruction: def.instruction,
    activation: def.forge || def.next ? ["craftingWindow", "tokenContext"] : ["craftingWindow"],
    modules: [NS],
    // one step: the check (with the setting noChecks one increment step), done at once
    time: "instantly",
    requires: [...(def.forge ? [FORGE_OPTION] : []), ...(def.next ? [def.next] : []), ...(def.requires ?? [])].map((o, i) => ({ id: String(i + 1), options: [o] })),
    costs: (def.costs ?? []).map((c, i) => ({ id: String(i + 1), options: [c] })),
    results: [{ id: "1", options: [{ kind: `${NS}.${def.kind}`, ref: `${NS}.${def.kind}`, qty: 1, name: def.label, img: def.img, data: def.data ?? {} }] }],
    // the module's hook "beavers-crafting.chosen" sets the real check when the result is chosen; this one is a placeholder
    checks: def.noCheck ? { steps: [], fails: 0, failsInARow: false } : { steps: [{ hits: 1, options: [{ type: "SkillTest", data: { dc: 10, skill: "arc" } }] }], fails: 1, failsInARow: false },
    // a fail loses nothing; the hook marks what is lost anyway (half the price of a socket)
    consumeOnFail: false,
  };
  return {
    _id, _key: `!items!${_id}`, name: def.name, type: "loot", img: def.img, folder: RECIPES, sort,
    system: {
      description: { value: def.instruction, chat: "" }, identifier: slug(def.name), source: SOURCE, quantity: 1,
      weight: { value: 0, units: "lb" }, price: { value: 0, denomination: "gp" }, rarities: [], identified: true,
      unidentified: { description: "" }, container: null, type: { value: "", subtype: "" }, properties: [],
    },
    effects: [], ownership: { default: 0 },
    flags: { "beavers-crafting": { subtype: "Recipe", recipe: data } },
  };
}

const arcana = "A Jeweler's Tools or an Arcana check, DC 10 + 2 per melding step of the essence's worth.";
const meldCheck = "An Alchemist's Supplies or an Arcana check, DC 5 + 2 × the level of the result. On a fail nothing is lost.";
const work = "A check with the tool that fits the item: Smith's Tools (metal weapons and armor), Leatherworker's Tools (leather, hide, clothing, whips, "
  + "slings), Woodcarver's Tools (bows, staffs, spears, rods, wands), Jeweler's Tools (rings, amulets, other gear). "
  + "Without the tool a check of its ability, DC +3. On a fail half the price is lost.";
const noChecks = " With the setting <em>Imbuing without checks</em> the check is one increment step instead: nothing is rolled, it just works.";
/** the required item and socket (kind "socket", data.want): picked in the crafting window, its sockets drawn */
const socketOf = (want: string, name: string, img: string, data: Record<string, unknown> = {}) =>
  ({ kind: `${NS}.socket`, ref: `${NS}.socket`, qty: 1, name, img, data: { want, ...data } });
/** the cost: an essence that fits the socket picked (kind "essence") */
const essenceFor = (itemKind: string, name: string) =>
  ({ kind: `${NS}.essence`, ref: `${NS}.essence`, qty: 1, name, img: "icons/magic/fire/orb-vortex.webp", data: { itemKind } });
const trophyNote = " A trophy of Beaver's Looting goes in the same way (one per item; its monster sets the socket it fits).";

/* ---------------------------------------------------------------- */
/*  Catch a Wail: a dead banshee next to you                          */
/* ---------------------------------------------------------------- */

const WAIL_IMG = "icons/magic/death/skull-horned-worn-fire-blue.webp";
const WAIL_ANYOF_ID = id("anyof-banshee");
const WAIL_ANYOF_NAME = "A dead banshee next to you";
write("anyof-banshee.json", {
  _id: WAIL_ANYOF_ID, _key: `!items!${WAIL_ANYOF_ID}`, name: WAIL_ANYOF_NAME, type: "loot", img: WAIL_IMG, folder: RECIPES, sort: 1100,
  system: {
    description: { value: "<p>A dead banshee next to you: the trophy catches its last wail.</p>", chat: "" },
    identifier: "a-dead-banshee-next-to-you", source: SOURCE, quantity: 1, weight: { value: 0, units: "lb" }, price: { value: 0, denomination: "gp" },
    rarities: [], identified: true, unidentified: { description: "" }, container: null, type: { value: "", subtype: "" }, properties: [],
  },
  effects: [], ownership: { default: 0 },
  flags: { "beavers-crafting": { subtype: "AnyOf", anyOf: { macro: "return /banshee/i.test(token?.name ?? actor?.name ?? \"\") && (actor?.system?.attributes?.hp?.value ?? 1) <= 0;", target: "actors" } } },
});
const WAIL_UUID = `Compendium.${NS}.${PACK}.Item.${WAIL_ANYOF_ID}`;
const WAIL_OPTION = {
  kind: "anyOf", ref: WAIL_UUID, qty: 1, name: WAIL_ANYOF_NAME, img: WAIL_IMG,
  data: { component: {
    id: WAIL_ANYOF_ID, uuid: WAIL_UUID, img: WAIL_IMG, name: WAIL_ANYOF_NAME, type: "AnyOf", quantity: 1, itemType: "loot",
    flags: { "beavers-crafting": { anyOfTarget: "actors" } },
  } },
};
const RECIPE_DEFS: RecipeDef[] = [
  {
    name: "Imbue Weapon", img: "icons/weapons/daggers/dagger-magical-glowing-blue.webp", kind: "imbue", data: { itemKind: "weapon" },
    requires: [socketOf("empty", "Select a Weapon", "icons/weapons/daggers/dagger-magical-glowing-blue.webp", { itemKind: "weapon" })],
    costs: [essenceFor("weapon", "A Weapon Essence or Trophy")],
    label: "Weapon + Essence",
    instruction: `<p>Put a weapon essence into a free socket of a weapon that it fits. ${arcana} On a fail nothing is lost.${trophyNote}${noChecks}</p>`,
  },
  {
    name: "Imbue Armor", img: "icons/magic/defensive/shield-barrier-glowing-blue.webp", kind: "imbue", data: { itemKind: "armor" },
    requires: [socketOf("empty", "Select an Armor", "icons/magic/defensive/shield-barrier-glowing-blue.webp", { itemKind: "armor" })],
    costs: [essenceFor("armor", "An Armor Essence or Trophy")],
    label: "Armor + Essence",
    instruction: `<p>Put an armor essence into a free socket of armor or a shield. ${arcana}${trophyNote}${noChecks}</p>`,
  },
  {
    name: "Imbue Gear", img: "icons/equipment/neck/pendant-bronze-gem-blue.webp", kind: "imbue", data: { itemKind: "gear" },
    requires: [socketOf("empty", "Select a Gear", "icons/equipment/neck/pendant-bronze-gem-blue.webp", { itemKind: "gear" })],
    costs: [essenceFor("gear", "A Gear Essence or Trophy")],
    label: "Gear + Essence",
    instruction: `<p>Put a gear essence into a free socket of a ring, an amulet, a cloak, boots or other worn gear. ${arcana}${trophyNote}${noChecks}</p>`,
  },
  {
    name: "Unsocket", img: "icons/tools/hand/chisel-steel-brown.webp", kind: "unsocket",
    requires: [socketOf("filled", "Select an Imbued Item", "icons/tools/hand/chisel-steel-brown.webp")],
    label: "The essence comes back",
    instruction: "<p>Choose an essence (or trophy) in a socket and take it out; the socket stays, empty, and the item loses the effect. "
      + "No check, but there is a 1% chance the item breaks: it is gone, every essence in it comes back.</p>",
  },
  {
    name: "Upgrade Socket", img: "icons/tools/smithing/anvil.webp", kind: "upgrade", forge: true,
    requires: [socketOf("upgradable", "Select an Item", "icons/tools/smithing/anvil.webp")],
    label: "The socket one tier up",
    instruction: `<p>Only next to a forge: in the crafting window, or right-click the forge. An empty socket becomes stronger: faint → strong (DC 15, 200 gp) or strong → mythic (DC 20, 2000 gp). ${work}${noChecks}</p>`,
  },
  {
    name: "Add Socket", img: "icons/tools/smithing/hammer-sledge-steel-grey.webp", kind: "addSocket", forge: true,
    requires: [socketOf("item", "Select an Item", "icons/tools/smithing/hammer-sledge-steel-grey.webp")],
    label: "The item with a new faint socket",
    instruction: `<p>Only next to a forge: in the crafting window, or right-click the forge. An item gets a new faint socket (at most 6) for 100 gp. DC 12 + 3 for each socket the item already has. There is a 1% chance the item breaks: it is gone, every essence in it comes back. ${work}${noChecks}</p>`,
  },
  {
    name: "Meld Essences", img: "icons/magic/fire/orb-vortex.webp", kind: "meld", data: {},
    costs: [{ kind: `${NS}.melding`, ref: `${NS}.melding`, qty: 1, name: "Essences of one kind and level", img: "icons/magic/fire/orb-vortex.webp", data: { mode: "meld" } }],
    label: "One essence of the next level",
    instruction: `<p>Essences of the same kind and level become one of the next level: three of a level (each level is worth three of the one before; nine where a kind skips a level: an ability's checks, Missile Ward), ten of a bonus essence (+1 → +2 → +3: like a +N magic item, each step is worth ten of the one before; Might +1 → +2 eight, Honed +1 → +2 nine, Edge three as its damage is priced like a level). Some can branch instead: three Ward III of a damage type become a Resistance to it (armor; bludgeoning, piercing and slashing three Ward V), three Ward V of an element or nine of its Resistance an Immunity to it, nine of an ability's checks II a Score III of that ability (its score at least 19; worn gear); the list shows them with an arrow. A flawed essence melds only with the same flaws, and keeps them; or the same flawed essences take a flaw out: three for each level it takes off give one of the same level without it (three attuned Fire VI: one Fire VI). ${meldCheck}${noChecks}</p>`,
  },
  {
    name: "Fuse Essences", img: "icons/magic/holy/yin-yang-balance-symbol.webp", kind: "fuse",
    costs: [{ kind: `${NS}.melding`, ref: `${NS}.melding`, qty: 1, name: "A Might, Spellstrike, Warding or Resistance essence", img: "icons/magic/holy/yin-yang-balance-symbol.webp", data: { mode: "fuse" } }],
    label: "One essence that does both",
    instruction: `<p>Bonus essences of the same step become one that does both, in one socket: one Might +1 and two Edge +1 become Honed +1 (attack and damage; Honed +2 and +3 by melding it), Spellstrike and Spellbind become Focus (spell attack and spell save DC). Resolve binds armor magic to the body, for worn gear: Warding and Resolve become Deflection (Armor Class: Warding +1 and Resolve +2, +2 and Resolve +3, +3 and six Resolve +3), a Resistance and a Resolve +2 a Bound Resistance (bludgeoning, piercing, slashing Resolve +3), an Immunity and a Resolve +3 a Bound Immunity: binding to the body costs a little. A flawed essence and any trophy worth at least what the flaw takes off become the essence without the flaw (the trophy is gone). ${meldCheck}${noChecks}</p>`,
  },
  {
    name: "Rekindle Trophy", img: "icons/magic/light/explosion-star-glow-silhouette.webp", kind: "rekindle", data: { withEssence: true },
    requires: [socketOf("spent", "Select a Dim Trophy", "icons/magic/light/explosion-star-glow-silhouette.webp", { recharge: "rekindle" })],
    costs: [{ kind: `${NS}.essence`, ref: `${NS}.essence`, qty: 1, name: "The Essence It Asks For", img: "icons/magic/fire/orb-vortex.webp", data: { rekindle: true } }],
    label: "The trophy shines again",
    instruction: `<p>A one-use trophy whose power is spent stays in its socket, dim. Rekindled it can be used again: the Angel Tear takes a diamond worth 500 gp and a Radiant Essence III or higher, the Phoenix Feather a Fire Essence V or higher. ${arcana}${noChecks}</p>`,
  },
  {
    name: "Release a Soul", img: "icons/magic/death/projectile-skull-fire-green.webp", kind: "rekindle", noCheck: true,
    requires: [socketOf("spent", "Select the Jeweled Skull", "icons/magic/death/projectile-skull-fire-green.webp", { recharge: "release" })],
    label: "A gem is free again",
    instruction: "<p>The Jeweled Skull lets one trapped soul go: the creature can be raised again, a gem of the skull is free for the next one. No check.</p>",
  },
  {
    name: "Catch a Wail", img: WAIL_IMG, kind: "rekindle", noCheck: true, next: WAIL_OPTION,
    requires: [socketOf("spent", "Select the Spent Wail", WAIL_IMG, { recharge: "wail" })],
    label: "The trophy holds a wail again",
    instruction: "<p>A spent Wail in a Bottle catches the last wail of a dead banshee next to you (in the crafting window, or right-click the banshee). No check.</p>",
  },
];

RECIPE_DEFS.forEach((def, i) => write(`recipe-${slug(def.name)}.json`, recipe(def, (i + 1) * 100)));

/* ---------------------------------------------------------------- */
/*  Loot Items: the plain worn items a body drops (GAME-RULES.md)    */
/* ---------------------------------------------------------------- */

const LOOT_FOLDER = folder("Loot Items", 300);
/** the dnd5e equipment type and the plain price of each kind (PHB: a robe 1 gp, a wand or rod as a focus 10 gp) */
const PLAIN: Record<Worn, { type: string; gp: number; weight: number; describe: string }> = {
  ring: { type: "ring", gp: 10, weight: 0, describe: "A plain ring." },
  neck: { type: "trinket", gp: 10, weight: 0, describe: "A plain amulet on a cord." },
  cloak: { type: "clothing", gp: 1, weight: 1, describe: "A plain cloak." },
  robe: { type: "clothing", gp: 1, weight: 4, describe: "A plain robe." },
  head: { type: "clothing", gp: 1, weight: 1, describe: "A plain hat." },
  hands: { type: "clothing", gp: 1, weight: 0.5, describe: "A plain pair of gloves." },
  boots: { type: "clothing", gp: 2, weight: 2, describe: "A plain pair of boots." },
  belt: { type: "clothing", gp: 1, weight: 0.5, describe: "A plain belt." },
  wand: { type: "wand", gp: 10, weight: 1, describe: "A plain wand of polished wood." },
  rod: { type: "rod", gp: 10, weight: 2, describe: "A plain rod." },
};
(Object.keys(PLAIN) as Worn[]).forEach((kind, i) => {
  const p = PLAIN[kind];
  const _id = id(`loot-${kind}`);
  write(`loot-${kind}.json`, {
    _id, _key: `!items!${_id}`, name: WORN[kind].name, type: "equipment", img: LOOT_ICONS[kind][0], folder: LOOT_FOLDER, sort: (i + 1) * 100,
    system: {
      description: { value: `<p>${p.describe} It may have sockets: up to ${WORN[kind].max}.</p>`, chat: "" },
      identifier: slug(WORN[kind].name), source: SOURCE, quantity: 1, weight: { value: p.weight, units: "lb" },
      price: { value: p.gp, denomination: "gp" }, rarity: "", identified: true, unidentified: { description: "" },
      container: null, type: { value: p.type, baseItem: "" }, properties: [], equipped: false, attunement: "",
    },
    effects: [], ownership: { default: 0 },
    flags: { [NS]: { worn: kind } },
  });
});

/* ---------------------------------------------------------------- */
/*  The rules journal: GAME-RULES.md and ESSENCES.md, a page each    */
/* ---------------------------------------------------------------- */

const RULES = "rules";
const rulesDir = path.join(ROOT, "packs-src", RULES);
fs.rmSync(rulesDir, { recursive: true, force: true });
fs.mkdirSync(rulesDir, { recursive: true });
const REPO = "https://github.com/AngryBeaver/beavers-imbued-gear";
const ENTRY = id("journal-rules");
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf8").replace(/\r\n/g, "\n");

/** a Markdown file cut at its "## " headings: [title, markdown][]; the part before the first one is "intro" */
function chapters(markdown: string, intro: string): [string, string][] {
  const out: [string, string][] = [[intro, ""]];
  let fence = false;
  for (const line of markdown.split("\n")) {
    if (/^\s*```/.test(line)) fence = !fence;
    const h = !fence && line.match(/^## +(.*)$/);
    if (h) out.push([h[1], ""]);
    else if (!/^# /.test(line)) out[out.length - 1][1] += line + "\n";
  }
  return out.filter(([, md]) => md.trim());
}
const pages = [
  ...chapters(read("GAME-RULES.md"), "Beaver's Imbued Gear"),
  ["Every essence", chapters(read("ESSENCES.md"), "Every essence").map(([t, md]) => (t === "Every essence" ? md : `## ${t}\n${md}`)).join("\n")] as [string, string],
].map(([name, md], i) => ({ name, md, _id: id(`journal-rules-${name}`), sort: (i + 1) * 100 }));

/** which page a heading's anchor is on (the Markdown's own links, #sockets-by-loot-level) */
const anchorPage = new Map<string, { _id: string; top: boolean }>();
for (const p of pages) {
  anchorPage.set(headingSlug(p.name), { _id: p._id, top: true });
  for (const m of p.md.matchAll(/^#{2,6} +(.*)$/gm)) anchorPage.set(headingSlug(m[1]), { _id: p._id, top: false });
}
const uuid = (pageId: string) => `Compendium.${NS}.${RULES}.JournalEntry.${ENTRY}.JournalEntryPage.${pageId}`;
const PAGE_LINK = "\u0001";
for (const p of pages) {
  const html = markdownToHtml(p.md, {
    link(url: string) {
      const anchor = url.startsWith("#") ? url.slice(1) : undefined;
      if (anchor !== undefined) {
        const at = anchorPage.get(anchor);
        return at ? { url: PAGE_LINK + uuid(at._id) + (at.top ? "" : `#${anchor}`), external: false } : { url, external: false };
      }
      if (/^(\.\/)?ESSENCES\.md$/i.test(url)) return { url: PAGE_LINK + uuid(pages.at(-1)!._id), external: false };
      if (/^[a-z]+:/i.test(url)) return { url, external: true };
      return { url: `${REPO}/blob/main/${url.replace(/^\.\//, "")}`, external: true };
    },
    image: (src: string) => (/^[a-z]+:/i.test(src) ? src : /^(\.\/)?icons\//.test(src) ? `modules/${NS}/${src.replace(/^\.\//, "")}`
      : `https://raw.githubusercontent.com/AngryBeaver/beavers-imbued-gear/main/${src.replace(/^\.\//, "")}`),
    // the page shows its own title: "##" is the page, "###" its first heading level
    heading: (level: number, text: string, hid: string) => (level <= 2 && headingSlug(p.name) === hid ? "" : `<h${Math.max(1, level - 1)} id="${hid}">${text}</h${Math.max(1, level - 1)}>`),
    anchor: (label: string, url: string, external: boolean) => url.startsWith(PAGE_LINK)
      ? `@UUID[${url.slice(1)}]{${label.replace(/<[^>]+>/g, "")}}`
      : `<a href="${url}"${external ? ` target="_blank" rel="noopener"` : ""}>${label}</a>`,
  });
  (p as any).html = html;
}
fs.writeFileSync(path.join(rulesDir, "journal-rules.json"), JSON.stringify({
  _id: ENTRY, _key: `!journal!${ENTRY}`, name: "Beaver's Imbued Gear", folder: null, sort: 0, ownership: { default: 0 }, flags: {},
  pages: pages.map((p: any) => ({
    _id: p._id, _key: `!journal.pages!${ENTRY}.${p._id}`, name: p.name, type: "text", sort: p.sort,
    title: { show: true, level: 1 }, text: { format: 1, content: p.html }, ownership: { default: -1 }, flags: {},
  })),
}, null, 2) + "\n");

console.log(`${PACK}: ${RECIPE_DEFS.length} recipes, ${essences} essences, ${Object.keys(PLAIN).length} loot items; forges: 1; rules: ${pages.length} pages`);
