// The hook "beavers-crafting.chosen" (src/main.ts) asks this for every chosen imbuing result:
// the check and the price of a crafting are set when its result is chosen, by what was chosen. One step: the check.
//   imbue                 Arcana, DC by the worth of the essence
//   unsocket              no check; the item breaks with the chance of the setting breakChance (1%, a d100 in chat)
//   addSocket             the tool check; on success the item may break too, the same chance and roll
//   meld, fuse            Arcana DC 5 + 2 × the level of the result
//   upgrade, addSocket    the check of the tool that fits the item, or without the tool a check of its ability at
//                         DC +3; a fail keeps half the money
// The setting noChecks: the step is one increment step instead (IncrementStep, no roll), everything just works.
// Numbers: FEATURES.md 5.

import { essenceName, kindOf, levelOf, worthOf } from "./catalogue.ts";
import { MODULE, essenceIcon, essenceOf } from "./dnd5e.ts";
import { breakPercent, freeSocketFor, socketsOf } from "./sockets.ts";

const g = () => globalThis as any;

type Ctx = BeaversCrafting.Ctx;
type Ingredient = BeaversCrafting.Ingredient;

/** the DC of handling an essence: 10, +2 per level above I (I, II, III, … → 10, 12, 14, …), at most 30 */
export function arcanaDc(worth: number): number {
  return Math.min(30, 10 + 2 * (levelOf(worth) - 1));
}

type Tool = { key: string; name: string };

/** the tool an item is worked with (dnd5e), by its kind and base item */
export function toolFor(item: any): Tool {
  const type = item.type;
  const sub = item.system?.type?.value;
  const base = item.system?.type?.baseItem ?? "";
  if (type === "weapon") {
    if (/bow|club|quarterstaff|greatclub|javelin|spear|dart|blowgun/.test(base)) return { key: "woodcarver", name: "Woodcarver's Tools" };
    if (/whip|sling/.test(base)) return { key: "leatherworker", name: "Leatherworker's Tools" };
    return { key: "smith", name: "Smith's Tools" };
  }
  if (sub === "light") return { key: "leatherworker", name: "Leatherworker's Tools" };
  if (sub === "medium" || sub === "heavy" || sub === "shield") {
    if (/hide/.test(base)) return { key: "leatherworker", name: "Leatherworker's Tools" };
    return { key: "smith", name: "Smith's Tools" };
  }
  if (sub === "clothing") return { key: "leatherworker", name: "Leatherworker's Tools" };
  if (sub === "rod" || sub === "wand") return { key: "woodcarver", name: "Woodcarver's Tools" };
  return { key: "jeweler", name: "Jeweler's Tools" };
}

const normalize = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");

/** the choice of Beaver's System Interface's tool check for a tool the crafter carries, or undefined */
function toolChoice(crafter: any, tool: Tool): string | undefined {
  const choices: Record<string, { text: string }> = g().beaversSystemInterface?.testClasses?.ToolTest?._choices ?? {};
  const [uuid] = Object.entries(choices).find(([, c]) => normalize(c.text) === normalize(tool.name)) ?? [];
  if (!uuid) return undefined;
  const carries = crafter?.items?.some((i: any) => i.type === "tool"
    && (i.system?.type?.baseItem === tool.key || normalize(i.name) === normalize(tool.name)));
  return carries ? uuid : undefined;
}

/** the ability of a tool (dnd5e's list of tools, otherwise the Player's Handbook) */
function abilityOf(tool: Tool): string {
  const fallback: Record<string, string> = { smith: "str", leatherworker: "dex", woodcarver: "dex", jeweler: "int" };
  return g().CONFIG?.DND5E?.tools?.[tool.key]?.ability ?? fallback[tool.key] ?? "int";
}

const UPGRADE_DC: Record<string, number> = { faint: 15, strong: 20 };
const UPGRADE_GP: Record<string, number> = { faint: 200, strong: 2000 };
/** decided 2026-12-14: cheap; the forge, the check and the 1% break are what holds it back */
const ADD_GP = 100;
/** Add Socket: harder for each socket the item has */
const addDc = (sockets: number) => 12 + 3 * sockets;
const WITHOUT_TOOL = 3;

export const setting = (key: string) => g().game.settings.get(MODULE, key);

const NONE: BeaversCrafting.CheckPlan = { steps: [], fails: 0, failsInARow: false };
/** the setting noChecks: one increment step instead of the check */
const NO_ROLL: BeaversCrafting.CheckPlan = { steps: [{ hits: 1, options: [{ type: "IncrementStep", data: { name: "Imbuing" } }] }], fails: 0, failsInARow: false };

/** one step, the check; one fail ends the crafting */
const only = (check: BeaversCrafting.CheckDef): BeaversCrafting.CheckPlan => ({ steps: [{ hits: 1, options: [check] }], fails: 1, failsInARow: false });

/** the price; on a fail half of it is lost */
function halfLostOnFail(ctx: Ctx, gp: number) {
  const lost = ctx.costs.money("gp", Math.floor(gp / 2));
  ctx.costs.keepOnFail((i: Ingredient) => i === lost);
  ctx.costs.money("gp", gp - Math.floor(gp / 2));
}

/** unsocketing and adding a socket: a result line says the item may break (the d100 is rolled when it is carried out) */
function showBreak(ctx: Ctx) {
  const percent = breakPercent();
  if (percent <= 0) return;
  ctx.results.add({
    kind: `${MODULE}.shown`, ref: "", qty: 1, img: BREAK_IMG,
    name: `${percent} %: the item breaks (d100 of ${percent} or lower); it is gone, every essence in it comes back`,
  });
}
const BREAK_IMG = "icons/commodities/metal/fragments-sword-steel.webp";

/**
 * a meld or fuse looks like a recipe: what it takes on the left (a cost of kind essences, shown only), the essence it
 * gives on the right
 */
function showAsRecipe(ctx: Ctx, ing: Ingredient, kind: any, data: any) {
  for (const t of data.takes ?? []) {
    const from = kindOf(t.kind);
    if (!from) continue;
    ctx.costs.add({
      kind: `${MODULE}.essences`, ref: `${t.kind}:${t.level}`, qty: t.qty, name: essenceName(from, t.level), img: essenceIcon(from, t.level),
    });
  }
  ing.name = essenceName(kind, data.out.level);
  ing.img = essenceIcon(kind, data.out.level);
}

/**
 * an imbuing looks like a recipe: the item and its free socket required, the essence it takes (a cost), the item with
 * the essence in it as the result and, below it, what the essence does
 */
async function showImbue(ctx: Ctx, ing: Ingredient, data: any, e: { kind: any; level: number }) {
  const item = await g().fromUuid(data.item);
  if (!item) return;
  const sockets = socketsOf(item) ?? [];
  const at = data.socket ?? freeSocketFor(sockets, worthOf(e.kind, e.level));
  const tier = sockets[at]?.tier ?? "faint";
  const name = essenceName(e.kind, e.level);
  ctx.requires.add({ kind: `${MODULE}.shown`, ref: item.uuid, qty: 1, name: `${item.name}: an empty ${tier} socket`, img: item.img });
  ctx.costs.add({ kind: `${MODULE}.essences`, ref: `${e.kind.id}:${e.level}`, qty: 1, name, img: essenceIcon(e.kind, e.level) });
  ing.name = `${item.name} with ${name}`;
  ing.img = item.img;
  ctx.results.add({ kind: `${MODULE}.shown`, ref: "", qty: 1, name: e.kind.describe(e.level), img: essenceIcon(e.kind, e.level) });
}

/** moment "chosen" (the hook): sets the check and the price by the chosen result */
export async function prepare(ctx: Ctx, ing: Ingredient, section: string, preview: boolean) {
  if (section !== "results" || !ing.kind.startsWith(`${MODULE}.`)) return;
  const op = ing.kind.slice(MODULE.length + 1);
  const data = ing.data ?? {};
  const noChecks = !!setting("noChecks");

  if (op === "unsocket") {
    ctx.checks = NONE;
    showBreak(ctx);
    return;
  }
  if (op === "imbue") {
    if (noChecks) return void (ctx.checks = NO_ROLL);
    const e = essenceOf(await g().fromUuid(data.essence));
    if (e) await showImbue(ctx, ing, data, e);
    const dc = e ? arcanaDc(worthOf(e.kind, e.level)) : 10;
    ctx.checks = only({ type: "SkillTest", data: { dc, skill: "arc" } });
    return;
  }
  if (op === "meld" || op === "fuse") {
    const kind = kindOf(data.out?.kind);
    if (!kind) return;
    showAsRecipe(ctx, ing, kind, data);
    if (noChecks) return void (ctx.checks = NO_ROLL);
    const worth = worthOf(kind, data.out.level);
    ctx.checks = only({ type: "SkillTest", data: { dc: 5 + 2 * levelOf(worth), skill: "arc" } });
    return;
  }
  if (op === "upgrade" || op === "addSocket") {
    const item = await g().fromUuid(data.item);
    if (!item) return;
    if (op === "addSocket") showBreak(ctx);
    const sockets = socketsOf(item) ?? [];
    const tier = sockets[data.socket]?.tier ?? "faint";
    const gp = op === "upgrade" ? UPGRADE_GP[tier] ?? 2000 : ADD_GP;
    if (noChecks) {
      ctx.costs.money("gp", gp);
      ctx.checks = NO_ROLL;
      return;
    }
    halfLostOnFail(ctx, gp);
    const dc = op === "upgrade" ? UPGRADE_DC[tier] ?? 20 : addDc(sockets.length);
    const tool = toolFor(item);
    const uuid = toolChoice(ctx.actor, tool);
    const check = uuid
      ? { type: "ToolTest", data: { dc, tool: uuid } }
      : { type: "AbilityTest", data: { dc: dc + WITHOUT_TOOL, ability: abilityOf(tool) } };
    if (!uuid) ctx.note(`Without ${tool.name}: a plain check, DC ${dc + WITHOUT_TOOL}.`);
    ctx.checks = only(check);
  }
}
