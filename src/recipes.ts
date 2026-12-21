// The hook "beavers-crafting.chosen" (src/main.ts) asks this for every chosen imbuing result:
// the check and the price of a crafting are set when its result is chosen, by what was chosen. One step: the check.
//   imbue                 Jeweler's Tools or Arcana, DC by the worth of the essence; without the tools only Arcana
//   unsocket              no check; the item breaks with the chance of the setting breakChance (1%, a d100 in chat)
//   addSocket             the tool check; on success the item may break too, the same chance and roll
//   meld, fuse            Alchemist's Supplies or Arcana, DC 5 + 2 × the level of the result
//   upgrade, addSocket    the check of the tool that fits the item, or without the tool a check of its ability at
//                         DC +3; a fail keeps half the money
// The setting noChecks: the step is one increment step instead (IncrementStep, no roll), everything just works.
// Numbers: FEATURES.md 5.

import { essenceName, essenceWorth, flawedWorth, kindOf, levelOf, worthOf } from "./catalogue.ts";
import { MODULE, essenceIcon, essenceOf, flawedName, pieceOf, trophyOf, trophyFlawsOf } from "./dnd5e.ts";
import { breakPercent, socketsOf } from "./sockets.ts";
import { describeTrophy, trophyWorth } from "./trophies.ts";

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

/** decided 2026-12-12, built 1.0.3: the essences are handled with a tool or Arcana, the same DC; the crafter picks
 *  (one step, two options); without the tool only Arcana */
const JEWELER: Tool = { key: "jeweler", name: "Jeweler's Tools" };
const ALCHEMIST: Tool = { key: "alchemist", name: "Alchemist's Supplies" };
function toolOrArcana(ctx: Ctx, tool: Tool, dc: number): BeaversCrafting.CheckPlan {
  const uuid = toolChoice(ctx.actor, tool);
  const arcana: BeaversCrafting.CheckDef = { type: "SkillTest", data: { dc, skill: "arc" } };
  const options = uuid ? [{ type: "ToolTest", data: { dc, tool: uuid } }, arcana] : [arcana];
  return { steps: [{ hits: 1, options }], fails: 1, failsInARow: false };
}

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
  const back = ctx.costs.money("gp", gp - Math.floor(gp / 2));
  // two lines in the window: say which half is lost on a fail
  lost.name = `Gold (${lost.qty} gp lost on a fail)`;
  back.name = `Gold (${back.qty} gp back on a fail)`;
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
 * a meld or fuse: the essences picked are the recipe's cost line (src/kinds.ts "melding"); a fusion's other parts (two
 * Edge, a Spellbind) are added here as cost lines (kind essences, shown and checked only), the result takes them all
 */
function showAsRecipe(ctx: Ctx, ing: Ingredient, kind: any, data: any) {
  for (const t of data.takes ?? []) {
    // the trophy that takes a flaw out (1.4.0)
    if (t.ref) {
      ctx.costs.add({ kind: `${MODULE}.essences`, ref: t.ref, qty: t.qty, name: t.name, img: t.img });
      continue;
    }
    const from = kindOf(t.kind);
    if (!from) continue;
    ctx.costs.add({
      kind: `${MODULE}.essences`, ref: `${t.kind}:${t.level}`, qty: t.qty, name: essenceName(from, t.level), img: essenceIcon(from, t.level),
    });
  }
  ing.name = flawedName(essenceName(kind, data.out.level), data.out.flaws ?? []);
  ing.img = essenceIcon(kind, data.out.level);
}

/**
 * an imbuing: the item and its socket are required, the essence is the cost (their own lines, src/kinds.ts); the
 * result is the item with the essence, and below it what the essence does
 */
function showEffect(ctx: Ctx, e: { kind: any; level: number }) {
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
    const piece = data.essence ? await g().fromUuid(data.essence) : undefined;
    const e = essenceOf(piece);
    const trophy = trophyOf(piece);
    if (e) showEffect(ctx, e);
    if (trophy) ctx.results.add({ kind: `${MODULE}.shown`, ref: "", qty: 1, name: describeTrophy(trophy), img: piece.img });
    if (noChecks) return void (ctx.checks = NO_ROLL);
    // 1.4.0: by the worth its flaws leave
    const dc = e ? arcanaDc(essenceWorth(e.kind, e.level, e.flaws)) : trophy ? arcanaDc(flawedWorth(trophyWorth(trophy), trophyFlawsOf(piece))) : 10;
    ctx.checks = toolOrArcana(ctx, JEWELER, dc);
    return;
  }
  // a spent one-use trophy (decided 2026-12-18): Rekindle Trophy is a check like imbuing it and costs its gold;
  // Release a Soul and Catch a Wail just work
  if (op === "rekindle") {
    const item = data.item ? await g().fromUuid(data.item) : undefined;
    const trophy = pieceOf(item ? socketsOf(item)?.[data.socket]?.essence : undefined)?.trophy;
    if (!trophy || trophy.recharge?.recipe !== "rekindle") return void (ctx.checks = NONE);
    if (trophy.recharge.gp) ctx.costs.money("gp", trophy.recharge.gp);
    ctx.checks = noChecks ? NO_ROLL : toolOrArcana(ctx, JEWELER, arcanaDc(trophyWorth(trophy)));
    return;
  }
  if (op === "meld" || op === "fuse") {
    // noChecks also before the pick: else the recipe's placeholder (Arcana) shows until the essences are picked
    if (noChecks) ctx.checks = NO_ROLL;
    const kind = kindOf(data.out?.kind);
    if (!kind) return;
    showAsRecipe(ctx, ing, kind, data);
    if (noChecks) return;
    const worth = essenceWorth(kind, data.out.level, data.out.flaws ?? []);
    ctx.checks = toolOrArcana(ctx, ALCHEMIST, 5 + 2 * levelOf(worth));
    return;
  }
  if (op === "upgrade" || op === "addSocket") {
    if (noChecks) ctx.checks = NO_ROLL;
    const item = data.item ? await g().fromUuid(data.item) : undefined;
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
