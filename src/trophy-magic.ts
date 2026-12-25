// 1.6.0: is a trophy magical (GAME-RULES.md "Trophies", ECONOMY.md "Trophies"). A trophy drops from a body as a plain
// thing at Beaver's Looting's price. When it first lands in an inventory it is rolled once:
// 1. flaws first: the chain of catalogue.ts rollFlaws (a flaw needs twice its levels: a level I trophy has none), never
//    one against its own power (a vulnerability to what it protects against or deals, disadvantage on what it gives
//    advantage on), never narrow;
// 2. then magic: base × the trophy value of the body's CR (src/trophies.ts trophyPrice) / (the power's price after its flaws × the mode's
//    factor), at most 100 %. Base 15 % for a monster met in a group, 30 % for one met alone (solo).
// A magical trophy is a socket piece: its price is the plain trophy's and its power's (after the flaws), its rarity by
// its worth, its description says what it does. A plain one stays as Looting made it, it goes into no socket. The
// Gamemaster can roll an unsocketed trophy again, as often as they like (its sheet).

import { FLAW_SPLIT, flawCut, flawOf, flawsOf, flawedWorth, rarityOf, rollFlaws } from "./catalogue.ts";
import type { Flaw, FlawAvoid, FlawDef } from "./catalogue.ts";
import { POWER, USUALLY_ALONE, describeTrophy, powerPrice, trophyLevel, trophyPrice, trophyWorth } from "./trophies.ts";
import type { Trophy } from "./trophies.ts";

const MODULE = "beavers-imbued-gear";
const g = () => globalThis as any;
type Random = () => number;

/** the base chance: a monster met in a group, one met alone */
export const TROPHY_BASE = { group: 0.15, solo: 0.3 };
/** the setting "Magical trophies": the power's price counts this much, for the chance only */
export const TROPHY_MODES = { low: 1, normal: 0.5, high: 0.25 } as const;
export type TrophyMode = keyof typeof TROPHY_MODES;

/** the mode of the setting "Magical trophies" */
export function trophyFactor(): number {
  try {
    return TROPHY_MODES[g().game.settings.get(MODULE, "trophyMode") as TrophyMode] ?? TROPHY_MODES.normal;
  } catch {
    return TROPHY_MODES.normal;
  }
}

/* ---------------------------------------------------------------- */
/*  Which flaws a trophy can have                                     */
/* ---------------------------------------------------------------- */

const DAMAGE = ["acid", "bludgeoning", "cold", "fire", "force", "lightning", "necrotic", "piercing", "poison", "psychic", "radiant", "slashing", "thunder"];
/** what a trophy gives advantage on, so it is never clumsy or frail in it; exposed a trophy that hides you */
const AVOID: Record<string, string[]> = {
  "Nothic's Weeping Eye": ["checks-wis"],
  "Owlbear Feather": ["checks-str"],
  "Harpy Song Feather": ["checks-cha"],
  "Shadow Tar": ["checks-dex", "skill-ste"],
  "Sphinx Riddle Plume": ["checks-dex"],
  "Couatl Rainbow Feather": ["saves-wis"],
  "Zaratan Shell Fragment": ["saves-str", "saves-con"],
  "Tarrasque Scale": ["saves-*"],
  "Cloaker Wing Membrane": ["exposed-*"],
};

/** the flaws a trophy can't have: a vulnerability to a damage type it protects against or deals, and those of AVOID */
export function trophyAvoid(t: Trophy): FlawAvoid {
  const text = `${describeTrophy(t)}`.toLowerCase();
  const keys = t.changes.map((c) => `${c.key}=${JSON.stringify(c.value)}`).join(";");
  const dealt = t.activities.flatMap((a: any) => (a.damage ?? []).map((d: [string, string]) => d[1]));
  const types = DAMAGE.filter((d) => dealt.includes(d) || keys.includes(`"${d}"`)
    || new RegExp(`(resist|immun|absorb|halve|reduc|heals?)[^.]*${d}|${d}[^.]*(resist|immun|absorb|halve|reduc|heals?)`).test(text));
  return { types, flaws: ["narrow-*", ...(AVOID[t.name] ?? [])] };
}

/* ---------------------------------------------------------------- */
/*  The roll                                                          */
/* ---------------------------------------------------------------- */

/** the trophy value of a CR (not doubled for a legendary one): the worth the chance is measured by */
export const trophyValue = (cr: number) => trophyPrice({ cr, legendary: false });

/** the chance a trophy with these flaws is magical, from a body of this CR, met alone or in a group */
export function magicChance(t: Trophy, cr: number, solo: boolean, factor: number, flaws: Flaw[] = []): number {
  const base = solo ? TROPHY_BASE.solo : TROPHY_BASE.group;
  return Math.min(1, (base * trophyValue(cr)) / (powerPrice(t, flawCut(trophyWorth(t), flaws)) * factor));
}

/** the flaws a found trophy comes with (before its magic is rolled) */
export function trophyFlaws(t: Trophy, random: Random = Math.random): Flaw[] {
  return rollFlaws(trophyLevel(t), FLAW_SPLIT, trophyAvoid(t), () => true, random);
}

/** a trophy found: magical or not, and its flaws */
export function rollMagic(t: Trophy, cr: number, solo: boolean, factor: number, random: Random = Math.random): { magic: boolean; flaws: Flaw[] } {
  const flaws = trophyFlaws(t, random);
  const magic = random() < magicChance(t, cr, solo, factor, flaws);
  return { magic, flaws: magic ? flaws : [] };
}

/** a body's trophy is from one met alone: as Looting wrote it on the trophy, else legendary or usually met alone */
export const soloOf = (t: Trophy, flags: any) => (typeof flags?.solo === "boolean" ? flags.solo : t.legendary || USUALLY_ALONE.has(t.name));

/** the CR of a trophy's body: as Looting (or the Gamemaster) wrote it on the trophy, else undefined */
export function crOf(flags: any): number | undefined {
  const cr = Number(flags?.cr);
  return flags?.cr !== undefined && flags?.cr !== null && Number.isFinite(cr) && cr >= 0 ? cr : undefined;
}

/* ---------------------------------------------------------------- */
/*  A creature met alone                                              */
/* ---------------------------------------------------------------- */

/**
 * is a creature met alone (its loot is more likely magical): legendary actions or resistance, a lair, or the only one
 * of its kind in the fight (the same actor among the combatants, else among the scene's tokens; the dead count too)
 */
export function isSolo(actor: any, token?: any): boolean {
  const r = actor?.system?.resources ?? {};
  if ((Number(r.legact?.max) || 0) > 0 || (Number(r.legres?.max) || 0) > 0 || !!r.lair?.value) return true;
  const id = actor?.isToken ? actor.token?.actorId : actor?.id;
  if (!id) return false;
  const combat = g().game?.combat;
  const doc = token?.document ?? token ?? actor?.token;
  const inCombat = combat?.combatants?.some?.((c: any) => c.tokenId === doc?.id);
  const others = inCombat
    ? [...combat.combatants].filter((c: any) => c.actorId === id || c.token?.actorId === id)
    : [...(doc?.parent?.tokens ?? g().canvas?.scene?.tokens ?? [])].filter((t: any) => t.actorId === id);
  return others.length <= 1;
}

/* ---------------------------------------------------------------- */
/*  On the item                                                       */
/* ---------------------------------------------------------------- */

const POWER_P = `${MODULE}-power`;
const FLAW_P = `${MODULE}-flaw`;

/** the description without this module's lines (the power, the flaws) */
const plainDescription = (html: unknown) => String(html ?? "")
  .replace(new RegExp(`<p class="${POWER_P}">[\\s\\S]*?</p>`, "g"), "")
  .replace(new RegExp(`<p class="${FLAW_P}">[\\s\\S]*?</p>`, "g"), "");

/**
 * what a trophy item is with its magic (or without): price, rarity, description, flags. plainPrice: Looting's price,
 * kept to roll it again (1.6.1: Looting 2.4.0 prices a trophy by its body, flags.beavers-looting.from.price)
 */
export function magicUpdate(item: any, t: Trophy, magic: boolean, flaws: Flaw[], cr?: number): Record<string, any> {
  const own = item?.flags?.[MODULE] ?? {};
  const plain = Number(own.plainPrice ?? item?.flags?.["beavers-looting"]?.from?.price ?? item?.system?.price?.value ?? 0) || 0;
  const desc = plainDescription(item?.system?.description?.value);
  const plainRarities = own.plainRarities ?? [...(item?.system?.rarities ?? [])];
  const base = { [`flags.${MODULE}.plainPrice`]: plain, [`flags.${MODULE}.plainRarities`]: plainRarities, [`flags.${MODULE}.magic`]: magic, [`flags.${MODULE}.flaws`]: magic ? flaws : [],
    ...(cr !== undefined ? { [`flags.${MODULE}.cr`]: cr } : {}) };
  // dnd5e's property Magical says it too (its sheet, other modules)
  const properties = [...(item?.system?.properties ?? [])].filter((p: string) => p !== "mgc");
  if (!magic) return { ...base, "system.price.value": plain, "system.description.value": desc, "system.rarities": plainRarities, "system.properties": properties };
  const worth = flawedWorth(trophyWorth(t), flaws);
  const rarity = rarityOf(worth);
  const lines = flaws.map((f) => flawOf(f)).filter((d): d is FlawDef => !!d)
    .map((d) => `<p class="${FLAW_P}"><i class="${d.icon}"></i> <strong>${d.describe}</strong></p>`).join("");
  return {
    ...base,
    "system.price.value": plain + powerPrice(t, flawCut(trophyWorth(t), flaws)),
    "system.price.denomination": "gp",
    "system.properties": [...properties, "mgc"],
    ...(rarity ? { "system.rarities": [rarity] } : {}),
    "system.description.value": `${desc}<p class="${POWER_P}"><strong>Magical:</strong> ${describeTrophy(t)}</p>${lines}`,
  };
}

/** a trophy item (Looting's identifier or name), magical or not */
export function anyTrophyOf(item: any, byData: (item: any) => Trophy | undefined): Trophy | undefined {
  if (item?.type !== "loot" || item?.flags?.[MODULE]?.essence) return undefined;
  return byData(item);
}

/** is the trophy's magic rolled already (1.6.0; a trophy from before is magical: src/migrations.ts) */
export const isRolled = (item: any) => typeof item?.flags?.[MODULE]?.magic === "boolean";

/**
 * preCreateItem: a trophy that lands in an inventory for the first time is rolled once, by the CR of its body (Looting's
 * flag cr, else its own monster's) and met alone or not (flag solo, else legendary or usually alone); a flawed one the
 * Gamemaster made (setFlaws, flags flaws) is magical as it is
 */
export function trophyOnCreate(item: any, byData: (item: any) => Trophy | undefined, random: Random = Math.random) {
  const t = anyTrophyOf(item, byData);
  if (!t || isRolled(item) || item.parent?.documentName !== "Actor") return;
  const own = item.flags?.[MODULE] ?? {};
  const given = flawsOf(own.flaws);
  if (given.length) {
    item.updateSource(magicUpdate(item, t, true, given));
    return;
  }
  const { magic, flaws } = rollMagic(t, crOf(own) ?? t.cr, soloOf(t, own), trophyFactor(), random);
  item.updateSource(magicUpdate(item, t, magic, flaws));
}

/** the Gamemaster rolls an unsocketed trophy again (as often as they like): its magic and flaws by the CR of its body (asked when unknown) */
export async function rerollTrophy(item: any, byData: (item: any) => Trophy | undefined, cr?: number): Promise<boolean | undefined> {
  if (!g().game.user.isGM) throw new Error("Beaver's Imbued Gear: only a Gamemaster rolls a trophy again");
  const t = anyTrophyOf(item, byData);
  if (!t) throw new Error(`Beaver's Imbued Gear: ${item?.name} is no trophy`);
  const own = item.flags?.[MODULE] ?? {};
  let body = cr ?? crOf(own);
  if (body === undefined) {
    body = await askCr(t);
    if (body === undefined) return undefined;
  }
  const { magic, flaws } = rollMagic(t, body, soloOf(t, own), trophyFactor());
  await item.update(magicUpdate(item, t, magic, flaws, body));
  g().ui?.notifications?.info(`${item.name}: ${magic ? `magical${flaws.length ? ` (${flaws.map((f) => flawOf(f)?.name).join(", ")})` : ""}` : "not magical"}.`);
  return magic;
}

/** the CR of a trophy's body, asked: it isn't written on the trophy */
async function askCr(t: Trophy): Promise<number | undefined> {
  const DialogV2 = g().foundry?.applications?.api?.DialogV2;
  if (!DialogV2) return t.cr;
  const value = await DialogV2.prompt({
    window: { title: `Roll ${t.name} again` },
    content: `<p><i class="fa-solid fa-triangle-exclamation"></i> The CR of the body this trophy came from isn't known. The
      higher the CR, the likelier it is magical.</p>
      <div class="form-group"><label>CR of the body</label><input type="number" name="cr" min="0" max="30" step="any" value="${t.cr}"></div>`,
    ok: { label: "Roll", callback: (_e: any, button: any) => button.form.elements.cr.valueAsNumber },
    rejectClose: false,
  });
  const n = Number(value);
  return value === null || value === undefined || !Number.isFinite(n) || n < 0 ? undefined : n;
}

export { POWER };
