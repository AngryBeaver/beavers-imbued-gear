// A magic item rebuilt on the socketing path (asked by the user 2026-12-19): a magic item a Gamemaster drops (on the
// Loot section of Beaver's Looting) rolls no sockets; what it does is split into
// - essences: each power of the item that an essence does, at the essence level that comes nearest (+5 to a skill:
//   the skill essence of +5; were there only +4 and +6, the nearer, on a tie the lower: never stronger than the item)
// - a trophy: a spell the item casts that a trophy of its slot casts too (a trophy is unique: one per item)
// - the rest: what no essence or trophy does (a resistance, a spell no trophy has, a summon …), kept as it is for now
// Each essence takes a socket of its tier (src/catalogue.ts tierFor); sockets the item can't have go to the rest.
// This file only splits (pure, no Foundry): src/… rebuilds the item from it; tools/dmg-catalog.ts lists the split
// of every magic item of the Dungeon Master's Guide (DMG-CATALOG.md, private: the DMG is paid content).

import { MAX_SOCKETS, kindOf, tierFor, worthOf } from "./catalogue.ts";
import type { EssenceKind, Slot, Tier } from "./catalogue.ts";
import { TROPHIES, trophyWorth } from "./trophies.ts";
import type { Trophy } from "./trophies.ts";
import { slotOf } from "./dnd5e.ts";
import { maxSocketsOf } from "./worn.ts";

/** where a power of the item comes from: always on, or while the wearer turns it on (Flame Tongue ablaze) */
export type When = "always" | "onDemand";

export interface SplitEssence {
  kind: string;
  level: number;
  tier: Tier;
  worth: number;
  /** what the item does, in short: "magicalBonus +1", "fire 2d6" */
  from: string;
  /** the item's value and the essence's: +5 → +5, 2d6 (7) → 2d6 (7) */
  wanted: number;
  got: number;
  when: When;
}

export interface SplitTrophy {
  id: string;
  name: string;
  worth: number;
  spell: string;
}

export interface SplitRest {
  /** what it is: "resistance fire", "spell Fireball", "summon", "description only", "no socket left: …" */
  what: string;
  when?: When;
}

export interface Split {
  name: string;
  slot: Slot | undefined;
  maxSockets: number;
  essences: SplitEssence[];
  trophy?: SplitTrophy;
  rest: SplitRest[];
}

/** a power found on the item, before it is matched */
interface Power {
  key: string;
  type: string;
  value: unknown;
  when: When;
}

const DMG_ONLY = new Set(["name", "img", "system.description.value", "system.price.value", "system.price.denomination",
  "system.properties", "system.rarity", "system.attunement", "system.unidentified.name", "system.unidentified.description",
  "activities[attack].description.chatFlavor", "system.identified"]);

const num = (v: unknown): number => {
  const n = Number(String(v ?? "").replace(/^\+/, ""));
  return Number.isFinite(n) ? n : NaN;
};

/** the average of a dice formula ("2d6" 7, "1d4 + 1" 3.5, "3" 3) */
export function average(formula: string): number {
  let sum = 0;
  for (const term of String(formula).replace(/\s/g, "").split("+")) {
    const m = term.match(/^(\d*)d(\d+)$/);
    if (m) sum += (Number(m[1] || 1) * (Number(m[2]) + 1)) / 2;
    else if (Number.isFinite(Number(term))) sum += Number(term);
  }
  return sum;
}

/** what one level of an essence kind does, as a number: its bonus, its dice' average, its feet */
export function valueOf(kind: EssenceKind, level: number): number {
  const c = kind.changes(level)[0];
  if (c) {
    const v: any = c.value;
    if (v && typeof v === "object") {
      if (v.custom?.formula) return average(v.custom.formula);
      return average(`${v.number}d${v.denomination}`);
    }
    return Math.abs(num(v));
  }
  // the special ones (Blur, Bane, Missile Ward, Spell Ward): the first number or dice of what it does
  const text = kind.describe(level);
  const dice = text.match(/(\d+d\d+)/);
  if (dice) return average(dice[1]);
  return num(text.match(/(\d+(?:\.\d+)?)/)?.[1]);
}

/** the level of a kind that comes nearest a value; on a tie the lower (never stronger than the item) */
export function nearestLevel(kind: EssenceKind, wanted: number): { level: number; got: number } | undefined {
  let best: { level: number; got: number } | undefined;
  for (const level of kind.levels) {
    const got = valueOf(kind, level);
    if (!Number.isFinite(got)) continue;
    if (!best || Math.abs(got - wanted) < Math.abs(best.got - wanted)) best = { level, got };
  }
  return best;
}

/** the slot of an item, also of the DMG's templates: "Armor, +1, +2, or +3" is an equipment without a type */
export function slotOfMagic(item: any): Slot | undefined {
  const slot = slotOf(item);
  if (slot === "gear" && !item?.system?.type?.value && /^(armor|shield)\b/i.test(item?.name ?? "")) return "armor";
  return slot;
}

/* ---------------------------------------------------------------- */
/*  1. the powers of an item                                          */
/* ---------------------------------------------------------------- */

/** permanent: the DMG's template that makes a plain item this one (Flame Tongue, Weapon +1); else turned on (ablaze) */
const isPermanent = (a: any): boolean => ["", "perm", "inst"].includes(a?.duration?.units ?? "");

/** the enchantment effects the item puts on itself: always (its template) or on demand (Flame Tongue ablaze) */
function enchantments(item: any, variant?: string): { when: Map<string, When>; skip: Set<string> } {
  const out = new Map<string, When>();
  const skip = new Set<string>();
  for (const a of Object.values<any>(item?.system?.activities ?? {})) {
    if (a?.type !== "enchant") continue;
    const when: When = isPermanent(a) ? "always" : "onDemand";
    const entries: any[] = a.effects ?? [];
    // a template with variants (+1, +2, +3): only the chosen one, else the first
    const pick = new Set(when === "onDemand" ? entries.map((e) => e._id)
      : variant ? entries.filter((e) => e._id === variant).map((e) => e._id) : entries.slice(0, 1).map((e) => e._id));
    for (const e of entries) {
      // its riders (Armor of Resistance: the resistance of its variant) go with it
      const riders: string[] = e.riders?.effect ?? [];
      if (pick.has(e._id)) {
        out.set(e._id, when);
        for (const r of riders) out.set(r, when);
      } else {
        skip.add(e._id);
        for (const r of riders) skip.add(r);
      }
    }
  }
  for (const id of out.keys()) skip.delete(id);
  return { when: out, skip };
}

/** the variants of a DMG template (Weapon +1/+2/+3): the enchantment effects of its permanent enchant activity */
export function variantsOf(item: any): { id: string; name: string }[] {
  const out: { id: string; name: string }[] = [];
  for (const a of Object.values<any>(item?.system?.activities ?? {})) {
    if (a?.type !== "enchant" || !isPermanent(a) || (a.effects ?? []).length < 2) continue;
    for (const e of a.effects) {
      const effect = (item.effects ?? []).find((f: any) => f._id === e._id);
      if (effect) out.push({ id: e._id, name: effect.name });
    }
  }
  return out;
}

function powersOf(item: any, variant?: string): Power[] {
  const powers: Power[] = [];
  const bonus = num(item?.system?.magicalBonus);
  if (bonus > 0) powers.push({ key: "system.magicalBonus", type: "add", value: bonus, when: "always" });
  const armor = num(item?.system?.armor?.magicalBonus);
  if (armor > 0) powers.push({ key: "system.armor.magicalBonus", type: "add", value: armor, when: "always" });
  const { when: enchanting, skip } = enchantments(item, variant);
  for (const e of item?.effects ?? []) {
    if (skip.has(e._id)) continue;
    let when: When | undefined = enchanting.get(e._id);
    if (!when && e.disabled) continue;
    if (!when && e.type !== "enchantment" && e.transfer) when = "always";
    // an enchantment already on a real item (a Longsword made a Flame Tongue): it works
    if (!when && e.type === "enchantment" && !enchanting.size) when = "always";
    if (!when) continue;
    for (const c of e.changes ?? e.system?.changes ?? []) {
      if (DMG_ONLY.has(c.key) || !c.key) continue;
      powers.push({ key: c.key, type: c.type ?? String(c.mode ?? ""), value: c.value, when });
    }
  }
  return powers;
}

/* ---------------------------------------------------------------- */
/*  2. a power as an essence                                          */
/* ---------------------------------------------------------------- */

const ABILITY_OF = /^system\.abilities\.(\w+)\.check\.roll\.bonus$/;

/** an essence kind and the value it should have for a power of the item, or the rest */
function essenceFor(p: Power, slot: Slot | undefined): { kind: string; wanted: number; from: string } | SplitRest {
  const v = num(p.value);
  const rest = (what: string): SplitRest => ({ what, when: p.when });
  const on = (kind: string, wanted: number, from: string) => {
    const k = kindOf(kind);
    if (!k) return rest(from);
    if (k.slot !== slot) return rest(`${from} (an essence of ${k.slot}, not of ${slot})`);
    return { kind, wanted, from };
  };
  const key = p.key;
  if (key === "system.magicalBonus") return on("honed", v, `magical bonus +${v}`);
  if (key === "system.armor.magicalBonus") return on("warding", v, `Armor Class +${v}`);
  if (key === "system.attributes.ac.bonus") return slot === "armor" ? on("warding", v, `Armor Class +${v}`) : rest(`Armor Class +${v}`);
  if (key === "system.bonuses.abilities.save") return on("resolve", v, `saving throws +${v}`);
  if (key === "system.bonuses.msak.attack" || key === "system.bonuses.rsak.attack") return on("spellstrike", v, `spell attacks +${v}`);
  if (key === "system.bonuses.spell.dc") return on("spellbind", v, `spell save DC +${v}`);
  if (key === "system.bonuses.mwak.attack" || key === "system.bonuses.rwak.attack") return on("might", v, `weapon attacks +${v}`);
  if (key === "system.bonuses.mwak.damage" || key === "system.bonuses.rwak.damage") {
    return Number.isFinite(v) ? on("edge", v, `weapon damage +${v}`) : rest(`weapon damage ${p.value}`);
  }
  if (key === "system.damage.parts") {
    const parts: any[] = Array.isArray(p.value) ? p.value : [];
    const [formula, type] = parts[0] ?? [];
    // "0": the DMG's placeholder of a conditional damage (Holy Avenger against fiends), told in its description
    if (!average(formula)) return rest(`extra damage${type ? ` ${type}` : ""}, by its description`);
    if (type && kindOf(type)) return on(type, average(formula), `${type} ${formula}`);
    return rest(`extra damage ${formula ?? ""}${type ? ` ${type}` : " (the weapon's type)"}`);
  }
  let m = key.match(/^system\.skills\.(\w+)\.(roll\.mode|bonuses\.check|roll\.bonus)$/);
  if (m) {
    // advantage counts as +5
    const wanted = m[2] === "roll.mode" ? 5 : v;
    return on(`skill-${m[1]}`, wanted, m[2] === "roll.mode" ? `advantage on ${m[1]}` : `${m[1]} +${v}`);
  }
  m = key.match(ABILITY_OF);
  if (m) return on(`ability-${m[1]}`, v, `${m[1]} checks +${v}`);
  if (key === "system.attributes.init.bonus") return on("alertness", v, `initiative +${v}`);
  if (key === "flags.dnd5e.initiativeAdv" || key === "system.attributes.init.roll.mode") return on("alertness", 5, "advantage on initiative");
  if (key === "system.attributes.hp.bonuses.level") return on("vitality", v, `hit points +${v} a level`);
  m = key.match(/^system\.attributes\.senses\.(?:ranges\.)?(darkvision|tremorsense|blindsight|truesight)$/);
  if (m && Number.isFinite(v)) return on(m[1], v, `${m[1]} ${v} ft`);
  m = key.match(/^system\.attributes\.movement\.(?:speeds\.)?(walk|swim|climb)$/);
  if (m && Number.isFinite(v) && p.type !== "multiply") {
    if (m[1] === "walk") return p.type === "add" ? on("swiftness", v, `speed +${v} ft`) : rest(`walking speed ${v} ft`);
    return on(m[1] === "swim" ? "swimming" : "climbing", v, `${m[1]} speed ${v} ft`);
  }
  m = key.match(/^system\.traits\.(dr|di|dv|ci)\.value$/);
  if (m) return rest(`${{ dr: "resistance", di: "immunity", dv: "vulnerability", ci: "condition immunity" }[m[1]]} ${p.value}`);
  m = key.match(/^system\.abilities\.(\w+)\.value$/);
  if (m) return rest(`${m[1]} score ${p.type === "add" ? "+" : p.type === "upgrade" ? "at least " : p.type === "downgrade" ? "at most " : ""}${p.value}`);
  return rest(`${key.replace(/^system\./, "")} ${p.type} ${typeof p.value === "object" ? JSON.stringify(p.value) : p.value}`);
}

/* ---------------------------------------------------------------- */
/*  3. the activities: a spell as a trophy, the others the rest       */
/* ---------------------------------------------------------------- */

function trophyCasting(spell: string, slot: Slot | undefined): Trophy | undefined {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");
  return TROPHIES.find((t) => t.slot === slot && t.activities.some((a: any) => a.type === "cast" && norm(a.spell) === norm(spell)));
}

/* ---------------------------------------------------------------- */
/*  the split                                                         */
/* ---------------------------------------------------------------- */

/**
 * splits a magic item (its data: toObject) into essences, a trophy and the rest. spellName: the name of a spell by its
 * uuid (in Foundry fromUuidSync; the catalog tool reads the spell packs). variant: one enchantment of a DMG template.
 */
export function splitMagicItem(item: any, spellName: (uuid: string) => string | undefined, variant?: string): Split {
  const slot = slotOfMagic(item);
  const maxSockets = !slot ? 0 : slot === "gear" ? maxSocketsOf(item) : MAX_SOCKETS;
  const split: Split = { name: item?.name ?? "", slot, maxSockets, essences: [], rest: [] };

  // the powers as essences: per kind only the strongest (only the highest of the same essence counts)
  const wanted = new Map<string, { wanted: number; from: string; when: When }>();
  for (const p of powersOf(item, variant)) {
    const e = essenceFor(p, slot);
    if ("what" in e) {
      if (!split.rest.some((r) => r.what === e.what)) split.rest.push(e);
      continue;
    }
    const had = wanted.get(e.kind);
    if (!had || had.wanted < e.wanted) wanted.set(e.kind, { wanted: e.wanted, from: e.from, when: p.when });
  }
  // spell attacks and spell DC alike: Focus (one socket for both)
  const strike = wanted.get("spellstrike"), bind = wanted.get("spellbind");
  if (strike && bind && strike.wanted === bind.wanted && kindOf("focus")?.slot === slot) {
    wanted.set("focus", { wanted: strike.wanted, from: `${strike.from}, ${bind.from}`, when: strike.when });
    wanted.delete("spellstrike");
    wanted.delete("spellbind");
  }
  // attack and damage alike: Honed (a magical bonus)
  const might = wanted.get("might"), edge = wanted.get("edge");
  if (might && edge && might.wanted === edge.wanted && !wanted.has("honed")) {
    wanted.set("honed", { wanted: might.wanted, from: `${might.from}, ${edge.from}`, when: might.when });
    wanted.delete("might");
    wanted.delete("edge");
  }
  const found: SplitEssence[] = [];
  for (const [id, w] of wanted) {
    const kind = kindOf(id)!;
    const near = nearestLevel(kind, w.wanted);
    if (!near) {
      split.rest.push({ what: w.from, when: w.when });
      continue;
    }
    const worth = worthOf(kind, near.level);
    found.push({ kind: id, level: near.level, tier: tierFor(worth), worth, from: w.from, wanted: w.wanted, got: near.got, when: w.when });
  }

  // a Slayer (Dragon Slayer, Giant Slayer): its extra 3d6 against a creature type is told in its description: a Bane
  const slayer = (item?.name ?? "").match(/^(\w+) Slayer$/);
  const bane = slayer ? kindOf(`bane-${slayer[1].toLowerCase()}`) : undefined;
  if (bane && bane.slot === slot && maxSockets > 0) {
    const near = nearestLevel(bane, average("3d6"))!;
    const worth = worthOf(bane, near.level);
    found.push({ kind: bane.id, level: near.level, tier: tierFor(worth), worth, from: `3d6 against ${slayer![1].toLowerCase()}s`,
      wanted: average("3d6"), got: near.got, when: "always" });
  }

  // the activities: a spell a trophy casts → the trophy (one), the others stay
  for (const a of Object.values<any>(item?.system?.activities ?? {})) {
    if (a?.type === "enchant") continue;
    // the weapon's own attack is the weapon, not a power
    if (a?.type === "attack" && slot === "weapon" && (a.attack?.type?.classification === "weapon" || !a.name)) continue;
    if (a?.type === "cast") {
      const spell = (a.spell?.uuid && spellName(a.spell.uuid)) || a.name || "a spell";
      const trophy = !split.trophy && maxSockets > 0 ? trophyCasting(spell, slot) : undefined;
      if (trophy) split.trophy = { id: trophy.id, name: trophy.name, worth: trophyWorth(trophy), spell };
      else split.rest.push({ what: `spell ${spell}` });
      continue;
    }
    split.rest.push({ what: `${a?.type ?? "activity"}${a?.name ? ` ${a.name}` : ""}` });
  }

  // the sockets: the strongest first, as many as the item can have (a trophy takes one too)
  found.sort((a, b) => b.worth - a.worth);
  const room = Math.max(0, maxSockets - (split.trophy ? 1 : 0));
  split.essences = found.slice(0, room);
  for (const e of found.slice(room)) split.rest.push({ what: `no socket left: ${e.from}`, when: e.when });
  if (!split.essences.length && !split.trophy && !split.rest.length) split.rest.push({ what: "description only" });
  return split;
}
