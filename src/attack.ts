// The hook "beavers-imbued-gear.attackRollComplete": after an attack roll, before damage, with the targets it hits.
// One source fires it, never both:
// - midi-qol active: "midi-qol.AttackRollComplete" (after midi's hit check; midi awaits it, so its workflow waits)
// - otherwise: "dnd5e.rollAttackV2" (after the roll; the hits are worked out here like dnd5e's card does)
// A listener gets the same context in both cases and may wait with ctx.waitFor(promise):
//   Hooks.on("beavers-imbued-gear.attackRollComplete", (ctx) => ctx.waitFor(doSomething(ctx)));
// ctx.miss(target, reason) turns a hit into a miss: midi deals it no damage; without midi a chat line says so.

import { MODULE } from "./dnd5e.ts";

const g = () => globalThis as any;

export const ATTACK_HOOK = `${MODULE}.attackRollComplete`;

export interface AttackTarget {
  token: any;
  actor: any;
  name: string;
  /** the target's AC when the attack was rolled; null: total cover */
  ac: number | null;
  /** hits (crits included); false after miss() */
  hit: boolean;
  critical: boolean;
}

export interface AttackContext {
  via: "dnd5e" | "midi-qol";
  attacker: any;
  item: any;
  activity: any;
  rolls: any[];
  targets: AttackTarget[];
  miss(target: AttackTarget, reason: string): Promise<void>;
  waitFor(promise: Promise<unknown>): void;
}

export const midiActive = () => !!g().game.modules.get("midi-qol")?.active;

async function fire(ctx: Omit<AttackContext, "waitFor">) {
  const waits: Promise<unknown>[] = [];
  const full: AttackContext = { ...ctx, waitFor: (p) => void waits.push(p) };
  g().Hooks.callAll(ATTACK_HOOK, full);
  for (const r of await Promise.allSettled(waits)) {
    if (r.status === "rejected") console.error(`${MODULE} | ${ATTACK_HOOK} listener:`, r.reason);
  }
}

async function missMessage(target: AttackTarget, reason: string, attacker: any) {
  await g().ChatMessage.create({
    speaker: g().ChatMessage.getSpeaker({ actor: attacker }),
    content: `<p><strong>${reason}</strong>: the attack misses ${target.name}.</p>`,
  });
}

/** dnd5e: the hits as the attack card shows them (natural 20 hits, natural 1 misses, else total ≥ AC) */
async function fromDnd5e(rolls: any[], data: any) {
  if (midiActive()) return;
  const activity = data?.subject;
  const roll = rolls?.[0];
  if (!activity || !roll) return;
  const critical = !!roll.isCritical;
  const fumble = !!roll.isFumble;
  const targets: AttackTarget[] = [...(g().game.user?.targets ?? [])].filter((t: any) => t.actor).map((t: any) => {
    const ac = t.actor.statuses?.has("coverTotal") ? null : (t.actor.system.attributes?.ac?.value ?? null);
    const hit = ac !== null && !fumble && (critical || roll.total >= ac);
    return { token: t, actor: t.actor, name: t.name, ac, hit, critical: critical && hit };
  });
  if (!targets.some((t) => t.hit)) return;
  const attacker = activity.actor;
  await fire({
    via: "dnd5e", attacker, item: activity.item, activity, rolls, targets,
    async miss(target, reason) {
      if (!target.hit) return;
      target.hit = false;
      await missMessage(target, reason, attacker);
    },
  });
}

/** midi-qol: its own hit check, its own targets; a miss leaves workflow.hitTargets */
async function fromMidi(workflow: any) {
  if (!workflow?.activity?.attack) return;
  const critical = !!workflow.isCritical;
  const targets: AttackTarget[] = [...(workflow.targets ?? [])].filter((t: any) => t.actor).map((t: any) => {
    const hit = workflow.hitTargets?.has(t) ?? false;
    return { token: t, actor: t.actor, name: t.name, ac: t.actor.system.attributes?.ac?.value ?? null, hit, critical: critical && hit };
  });
  if (!targets.some((t) => t.hit)) return;
  await fire({
    via: "midi-qol", attacker: workflow.actor, item: workflow.item, activity: workflow.activity,
    rolls: workflow.attackRoll ? [workflow.attackRoll] : [], targets,
    async miss(target, reason) {
      if (!target.hit) return;
      target.hit = false;
      workflow.hitTargets?.delete(target.token);
      workflow.hitTargetsEC?.delete?.(target.token);
      await missMessage(target, reason, workflow.actor);
    },
  });
}

export function registerAttackHook() {
  Hooks.on("dnd5e.rollAttackV2", (rolls: any[], data: any) => void fromDnd5e(rolls, data));
  // midi awaits its hooks: returning the promise makes its workflow wait for the listeners
  Hooks.on("midi-qol.AttackRollComplete", (workflow: any) => fromMidi(workflow) as any);
}
