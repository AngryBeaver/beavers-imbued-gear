// The essences dnd5e can't do by itself (FEATURES.md 4, "own code"), as hooks of dnd5e 6. midi-qol rolls through the
// same activity rolls, so these hooks fire with midi as well; where midi takes its own way it is said below.
// - Vicious (1.4.0, replaces Bane): extra damage of the weapon's own type, joining its first damage roll
//   (dnd5e.preRollDamageV2); against one creature type it is a Vicious with the flaw "only against" (narrow)
// - 1.4.0, flaws (FEATURES.md 11): a narrow essence (only against a creature type) joins the attack and damage rolls
//   against that type; exposed gives a creature of its type advantage on the attack roll, "disadvantage against" gives
//   your attack on one disadvantage (dnd5e.preRollAttackV2: midi fires it too, after its own advantage, which a "no
//   advantage" of midi's keeps)
// - Missile Ward: AC against ranged attacks, as a malus on the attack roll (dnd5e.preRollAttackV2)
// - Spell Ward: saving throws against spells (dnd5e.preRollSavingThrowV2; the spell from the save button's card, with
//   midi from its save request)
// - Renewal: temporary hit points / regeneration at the start of a turn in combat (dnd5e.combatRecovery)
// - Spell Slot (native, a "final" effect): when the essence stops working, the extra slot goes with it
// Blur: src/blur.ts.

import { SPECIAL, flawsOf, kindOf, narrowOf } from "./catalogue.ts";
import type { EssenceKind } from "./catalogue.ts";
import { MODULE } from "./dnd5e.ts";
import { plainLevelOn } from "./highest.ts";

const g = () => globalThis as any;

/* ---------------------------------------------------------------- */
/*  Which essences work                                               */
/* ---------------------------------------------------------------- */

/** the essences whose effects work on an item: not disabled, not suppressed (dnd5e: unequipped, not attuned); a narrow
 *  one only against its type (narrowOn) */
export function essencesOn(item: any, match: (kind: EssenceKind) => boolean): { kind: EssenceKind; level: number }[] {
  const out: { kind: EssenceKind; level: number }[] = [];
  for (const effect of item?.effects ?? []) {
    const f = effect.flags?.[MODULE];
    const kind = f?.kind ? kindOf(f.kind) : undefined;
    if (!kind || !match(kind) || effect.disabled || effect.isSuppressed || narrowOf(flawsOf(f?.flaws))) continue;
    out.push({ kind, level: f.level });
  }
  return out;
}

/** the highest level of an essence that works on any item of the actor; 0: none (same essences don't stack) */
export function highestOn(actor: any, match: (kind: EssenceKind) => boolean): number {
  let best = 0;
  for (const item of actor?.items ?? []) for (const e of essencesOn(item, match)) best = Math.max(best, e.level);
  return best;
}

const special = (s: string) => (kind: EssenceKind) => kind.special === s;

/** the actors of the tokens this user targets */
function targetActors(): any[] {
  return [...(g().game.user?.targets ?? [])].map((t: any) => t.actor).filter(Boolean);
}

/* ---------------------------------------------------------------- */
/*  Vicious                                                           */
/* ---------------------------------------------------------------- */

/** a creature's type; a character without one (its species gives none) counts as a humanoid */
function creatureType(actor: any): string | undefined {
  return actor?.system?.details?.type?.value || (actor?.type === "character" ? "humanoid" : undefined);
}

/** a weapon attack's damage: the Vicious dice join the first roll, so they take the weapon's damage type (and double on
 *  a crit); the highest of the item's plain ones (the same essences don't stack) */
function vicious(config: any) {
  const activity = config?.subject;
  const item = activity?.item;
  if (activity?.type !== "attack" || !item?.actor) return;
  // 1.5.0: only the highest Vicious, plain or narrow against its type (src/highest.ts)
  const narrow = narrowHits(config).filter((n) => n.kind.special === "vicious").map((n) => n.level);
  const level = Math.max(0, ...essencesOn(item, special("vicious")).map((v) => v.level), ...narrow);
  const roll = config.rolls?.[0];
  if (!level || !roll) return;
  (roll.parts ??= []).push(SPECIAL.vicious[level]);
}

/* ---------------------------------------------------------------- */
/*  Flaws: narrow, exposed (1.4.0)                                    */
/* ---------------------------------------------------------------- */

/** the narrow essences that work on an item: kind, level and the creature type they work against */
function narrowOn(item: any): { kind: EssenceKind; level: number; type: string }[] {
  const out: { kind: EssenceKind; level: number; type: string }[] = [];
  for (const effect of item?.effects ?? []) {
    const f = effect.flags?.[MODULE];
    const kind = f?.kind ? kindOf(f.kind) : undefined;
    const type = narrowOf(flawsOf(f?.flaws));
    if (!kind || !type || effect.disabled || effect.isSuppressed) continue;
    out.push({ kind, level: f.level, type });
  }
  return out;
}

/** a weapon attack's narrow essences whose type every target is (one roll for all targets) */
function narrowHits(config: any): { kind: EssenceKind; level: number }[] {
  const activity = config?.subject;
  const item = activity?.item;
  if (activity?.type !== "attack" || !item?.actor) return [];
  const narrow = narrowOn(item);
  const targets = narrow.length ? targetActors() : [];
  if (!targets.length) return [];
  // 1.5.0: only the highest of an essence: a narrow one counts only above the plain one of its kind (src/highest.ts),
  // and of two narrow ones of a kind against these targets (two types can't both match) the higher
  const hits = narrow.filter((n) => targets.every((a) => creatureType(a) === n.type) && n.level > plainLevelOn(item, n.kind.id));
  return hits.filter((n) => !hits.some((o) => o !== n && o.kind.id === n.kind.id && o.level > n.level));
}

/** the formula of a damage part ("2d6", "1") */
const partFormula = (p: any) => (p?.custom?.enabled ? String(p.custom.formula) : `${p?.number}d${p?.denomination}`);

/** a bonus of a capped essence (Might, Edge, Honed: +level) above the plain one of its kind, which is in the roll already */
const bonusAbovePlain = (config: any, n: { kind: EssenceKind; level: number }) => n.level - plainLevelOn(config?.subject?.item, n.kind.id);

/** the attack roll: Might and Honed of a narrow essence (their bonus, above the plain one's) */
function narrowAttack(config: any) {
  const roll = config?.rolls?.[0];
  if (!roll) return;
  for (const n of narrowHits(config)) {
    for (const c of n.kind.changes(n.level)) {
      if (c.key === "activities[attack].attack.bonus" || c.key === "system.magicalBonus") (roll.parts ??= []).push(`+${bonusAbovePlain(config, n)}`);
    }
  }
}

/** the damage roll: Edge and Honed join the first roll, the extra damage of an element is a roll of its own type
 *  (replacing the plain one's roll); Vicious: vicious() */
function narrowDamage(config: any) {
  const first = config?.rolls?.[0];
  if (!first) return;
  const item = config?.subject?.item;
  for (const n of narrowHits(config)) {
    for (const c of n.kind.changes(n.level)) {
      if (c.key === "system.damage.bonus" || c.key === "system.magicalBonus") (first.parts ??= []).push(`+${bonusAbovePlain(config, n)}`);
      if (c.key === "activities[attack].damage.parts" && typeof c.value === "object") {
        const type = (c.value as any).types?.[0];
        const plain = plainLevelOn(item, n.kind.id);
        if (plain) {
          const formula = partFormula(n.kind.changes(plain).find((p) => p.key === c.key)?.value);
          const i = config.rolls.findIndex((r: any, k: number) => k > 0 && r.options?.type === type && r.parts?.length === 1 && r.parts[0] === formula);
          if (i > 0) config.rolls.splice(i, 1);
        }
        config.rolls.push({ parts: [partFormula(c.value)], data: first.data, options: { type, types: [type], properties: [...(first.options?.properties ?? [])] } });
      }
    }
  }
}

/** does a flaw (a marker effect of an item: exposed-<type>, disadvantage-<type>) work on the actor */
function flawWorks(actor: any, flaw: string): boolean {
  for (const item of actor?.items ?? []) {
    for (const effect of item.effects ?? []) {
      if (effect.flags?.[MODULE]?.flaw === flaw && !effect.disabled && !effect.isSuppressed) return true;
    }
  }
  return false;
}

/**
 * an attack roll: by a creature every target is exposed to, advantage (unless something said no advantage, e.g. midi);
 * against targets all of a type the attacker has "disadvantage against", disadvantage (unless something said none)
 */
function exposed(config: any) {
  const attacker = config?.subject?.actor;
  const targets = targetActors();
  if (!attacker || !targets.length) return;
  const type = creatureType(attacker);
  if (type && config.advantage !== false && targets.every((a) => flawWorks(a, `exposed-${type}`))) config.advantage = true;
  const types = new Set(targets.map(creatureType));
  const [only] = types;
  if (types.size === 1 && only && config.disadvantage !== false && flawWorks(attacker, `disadvantage-${only}`)) config.disadvantage = true;
}

/* ---------------------------------------------------------------- */
/*  Missile Ward                                                      */
/* ---------------------------------------------------------------- */

/** a ranged attack (weapon or spell): the targets' Missile Ward as a malus, the smallest one of all targets */
function missileWard(config: any) {
  const activity = config?.subject;
  const action = activity?.getActionType?.(config.attackMode) ?? activity?.actionType;
  if (typeof action !== "string" || !action.startsWith("r")) return;
  const targets = targetActors();
  if (!targets.length) return;
  const ward = Math.min(...targets.map((a) => SPECIAL.missileWard[highestOn(a, special("missileWard"))] ?? 0));
  if (ward <= 0 || !config.rolls?.[0]) return;
  (config.rolls[0].parts ??= []).push(`-${ward}`);
}

/* ---------------------------------------------------------------- */
/*  Spell Ward                                                        */
/* ---------------------------------------------------------------- */

/** the item a save is against: the card of the save button (dnd5e) or midi's save request */
function saveSource(config: any, message: any): any {
  const midi = config?.midiOptions?.saveItemUuid;
  if (midi) return g().fromUuidSync?.(midi);
  const origin = message?.data?.system?.origin;
  return origin ? g().game.messages?.get(origin)?.getAssociatedItem?.() : undefined;
}

function spellWard(config: any, _dialog: any, message: any) {
  const actor = config?.subject;
  if (!actor?.items || saveSource(config, message)?.type !== "spell") return;
  const ward = SPECIAL.spellWard[highestOn(actor, special("spellWard"))] ?? 0;
  if (ward <= 0 || !config.rolls?.[0]) return;
  (config.rolls[0].parts ??= []).push(`+${ward}`);
}

/* ---------------------------------------------------------------- */
/*  Renewal                                                           */
/* ---------------------------------------------------------------- */

const BURNED = "burned";

/** the document that keeps an actor's flags: an unlinked token's own document (Foundry 14: not its synthetic actor) */
const flagDoc = (actor: any) => (actor?.isToken ? actor.token : actor);

/** fire or acid damage among what is applied: noted for dnd5e.preApplyDamage */
function markBurn(_actor: any, damages: any[], options: any) {
  if (damages?.some?.((d: any) => (d.value ?? 0) > 0 && (d.type === "fire" || d.type === "acid"))) options.beaversImbuedGearBurn = true;
}

/**
 * fire or acid damage taken stops regeneration until the next turn: the mark goes into the damage's own update (no
 * second update that could come late); an unlinked token keeps it on its token document
 */
function burn(actor: any, amount: number, updates: any, options: any) {
  if (!options?.beaversImbuedGearBurn || !(amount > 0) || highestOn(actor, special("renewal")) < 5) return;
  if (actor.isToken) void actor.token?.setFlag(MODULE, BURNED, true);
  else updates[`flags.${MODULE}.${BURNED}`] = true;
}

/** start of a turn: Renewal I–IV temporary hit points (the higher stays), V–VIII hit points unless burned */
function renewal(combatant: any, periods: string[], results: any) {
  if (!periods?.includes("turnStart")) return;
  const actor = combatant?.actor;
  const level = highestOn(actor, special("renewal"));
  if (!level || !results?.actor) return;
  const amount = SPECIAL.renewal[level];
  const hp = actor.system.attributes?.hp;
  if (!hp) return;
  if (level <= 4) {
    const temp = results.actor["system.attributes.hp.temp"] ?? hp.temp ?? 0;
    if (amount > temp) results.actor["system.attributes.hp.temp"] = amount;
    return;
  }
  const doc = flagDoc(actor);
  if (doc?.getFlag(MODULE, BURNED)) {
    if (actor.isToken) void doc.setFlag(MODULE, BURNED, false);
    else results.actor[`flags.${MODULE}.${BURNED}`] = false;
    return;
  }
  const value = results.actor["system.attributes.hp.value"] ?? hp.value ?? 0;
  if (value <= 0) return;
  results.actor["system.attributes.hp.value"] = Math.min(Math.max(0, hp.effectiveMax ?? hp.max ?? 0), value + amount);
}

/* ---------------------------------------------------------------- */
/*  Spell Slot: the slot goes with the essence                       */
/* ---------------------------------------------------------------- */

/** spell level → how many Spell Slot essences work on the actor */
function slotCounts(actor: any): Record<number, number> {
  const counts: Record<number, number> = {};
  for (const item of actor?.items ?? []) {
    for (const e of essencesOn(item, (k) => k.id === "spellslot")) counts[e.level] = (counts[e.level] ?? 0) + 1;
  }
  return counts;
}

const KEY = "beavers-imbued-gear-slots";

/** before an item / effect changes: what the actor had */
function noteSlots(doc: any, options: any) {
  const actor = doc?.actor ?? doc?.parent?.actor ?? (doc?.parent?.documentName === "Actor" ? doc.parent : undefined);
  if (!actor?.system?.spells) return;
  options[KEY] = { actor: actor.uuid, counts: slotCounts(actor) };
}

/** after: for each slot that went away, a filled slot above the new max is taken too (an expended one stays expended) */
async function dropSlots(options: any, userId: string) {
  const noted = options?.[KEY];
  if (!noted || userId !== g().game.user.id) return;
  // the update / delete hooks fire before dnd5e prepared the actor again: its max is read a tick later
  await new Promise((resolve) => setTimeout(resolve, 0));
  const actor = g().fromUuidSync(noted.actor);
  if (!actor?.system?.spells) return;
  const now = slotCounts(actor);
  const update: Record<string, number> = {};
  for (const [level, before] of Object.entries(noted.counts as Record<string, number>)) {
    const lost = before - (now[Number(level)] ?? 0);
    const slot = actor.system.spells[`spell${level}`];
    if (lost <= 0 || !slot) continue;
    const max = slot.override ?? slot.max ?? 0;
    const value = slot.value ?? 0;
    if (value > max) update[`system.spells.spell${level}.value`] = Math.max(max, value - lost);
  }
  if (Object.keys(update).length) await actor.update(update);
}

/* ---------------------------------------------------------------- */

export function registerSpecials() {
  Hooks.on("dnd5e.preRollDamageV2", vicious);
  Hooks.on("dnd5e.preRollDamageV2", narrowDamage);
  Hooks.on("dnd5e.preRollAttackV2", missileWard);
  Hooks.on("dnd5e.preRollAttackV2", narrowAttack);
  Hooks.on("dnd5e.preRollAttackV2", exposed);
  Hooks.on("dnd5e.preRollSavingThrowV2", spellWard);
  Hooks.on("dnd5e.preCalculateDamage", markBurn);
  Hooks.on("dnd5e.preApplyDamage", burn);
  Hooks.on("dnd5e.combatRecovery", renewal);
  for (const doc of ["Item", "ActiveEffect"]) {
    Hooks.on(`preUpdate${doc}`, (d: any, _c: any, options: any) => noteSlots(d, options));
    Hooks.on(`preDelete${doc}`, (d: any, options: any) => noteSlots(d, options));
    Hooks.on(`update${doc}`, (_d: any, _c: any, options: any, userId: string) => void dropSlots(options, userId));
    Hooks.on(`delete${doc}`, (_d: any, options: any, userId: string) => void dropSlots(options, userId));
  }
}
