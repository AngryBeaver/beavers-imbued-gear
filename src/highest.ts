// 1.5.0: only the highest of an essence works. Two of the same essence never add up,
// whatever their levels (Stealth III and Stealth IV: only IV); different essences do (Stealth and Dexterity checks,
// Warding and Deflection). The PHB's rule for the same spell ("the most potent effect applies") and the DMG's limit of
// stacking, for essences.
// - an essence changing its owner (a transfer effect): the highest on the actor, over all its items
// - an essence changing its item (an enchantment: a weapon's or armor's essences): the highest on that item; another
//   weapon is another item, an attack only uses one
// - a weaker one counts as suppressed (dnd5e's isSuppressed): its changes are off, and this module's own code
//   (specials.ts, blur.ts) skips it as it skips an unequipped one; the same level twice: the first one works
// - a narrow essence (only against a creature type) competes with the narrow ones of its type; against that type the
//   plain and the narrow one of an essence meet in the roll (specials.ts): only the higher counts
// - trophies whose power is an essence (Blur, Spell Ward …) take part like the essences of that kind
// - 1.6.0: the same trophy twice (in two items): only the highest works, by its worth (an unflawed one over a flawed
//   one); its activities stay on its item (dnd5e has no suppressed activity)
// - not a Spell Slot (for now): each one is a slot of its own, two give two slots

import { filledValue, flawsOf, kindOf, narrowOf } from "./catalogue.ts";
import { MODULE } from "./dnd5e.ts";

const g = () => globalThis as any;

/** kinds every one of which works (a Spell Slot: another slot, not more of the same) */
const ADDS_UP = new Set(["spellslot"]);

/** the essence an effect brings, and the group it competes in (its kind, a narrow one by kind and type) */
function essenceOfEffect(effect: any): { level: number; group: string } | undefined {
  const f = effect?.flags?.[MODULE];
  if (f?.trophy && !f.kind && !f.flaw) {
    const filled = effect.parent?.flags?.[MODULE]?.sockets?.[f.socket]?.essence;
    return { level: (filled ? filledValue(filled)?.worth : undefined) ?? 0, group: `trophy:${f.trophy}` };
  }
  if (!f?.kind || typeof f.level !== "number" || f.flaw || !kindOf(f.kind) || ADDS_UP.has(f.kind)) return undefined;
  const narrow = narrowOf(flawsOf(f.flaws));
  return { level: f.level, group: narrow ? `${f.kind}@${narrow}` : f.kind };
}

/** the items an effect competes over: its item for an enchantment, else every item of the item's actor */
function scopeOf(effect: any): any[] {
  const item = effect?.parent;
  if (item?.documentName !== "Item") return [];
  if (effect.type === "enchantment" || !item.actor) return [item];
  return [...item.actor.items];
}

/** is there a stronger working effect of the same essence (or as strong, sorted before): this one is the weaker */
function outranked(effect: any, suppressedByDnd5e: (e: any) => boolean): boolean {
  const mine = essenceOfEffect(effect);
  if (!mine) return false;
  for (const item of scopeOf(effect)) {
    for (const other of item.effects ?? []) {
      if (other === effect || other.type !== effect.type || other.disabled) continue;
      const theirs = essenceOfEffect(other);
      if (!theirs || theirs.group !== mine.group || theirs.level < mine.level) continue;
      if (theirs.level === mine.level && String(other.uuid) >= String(effect.uuid)) continue;
      if (!suppressedByDnd5e(other)) return true;
    }
  }
  return false;
}

/** the getter of a property on a prototype chain */
function getterOf(proto: any, name: string): ((this: any) => boolean) | undefined {
  for (let p = proto; p; p = Object.getPrototypeOf(p)) {
    const d = Object.getOwnPropertyDescriptor(p, name);
    if (d?.get) return d.get;
  }
  return undefined;
}

/** init: an essence outranked by the same essence is suppressed (on top of dnd5e's own reasons) */
export function registerHighest() {
  const cls = g().CONFIG?.ActiveEffect?.documentClass;
  const base = cls ? getterOf(cls.prototype, "isSuppressed") : undefined;
  if (!cls || !base) {
    console.error(`${MODULE} | no ActiveEffect isSuppressed to extend: the same essences would add up`);
    return;
  }
  Object.defineProperty(cls.prototype, "isSuppressed", {
    configurable: true,
    get(this: any) {
      return !!base.call(this) || outranked(this, (e) => !!base.call(e));
    },
  });
}

/** the highest level of a plain essence of this kind that works on the item (0: none); for narrow ones in a roll */
export function plainLevelOn(item: any, kindId: string): number {
  let best = 0;
  for (const effect of item?.effects ?? []) {
    const f = effect.flags?.[MODULE];
    if (f?.kind !== kindId || f.flaw || narrowOf(flawsOf(f.flaws)) || effect.disabled || effect.isSuppressed) continue;
    best = Math.max(best, f.level);
  }
  return best;
}
