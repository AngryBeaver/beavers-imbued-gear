// Blur (armor essence, 5–40 %): a hit against you misses on a d100 roll of the chance or lower. Listens to
// "beavers-imbued-gear.attackRollComplete" (src/attack.ts), so it works with and without midi-qol.
// - only hits; a critical hit always hits; only the highest Blur counts; area effects (saves) never meet it
// - who rolls (setting "blurRoll"): the player who owns the blurred creature, in a popup like crafting's Lucky,
//   asked over the module socket; nobody (no player owner online, no answer in time, or "automatic") → rolled at once

import { SPECIAL } from "./catalogue.ts";
import { MODULE } from "./dnd5e.ts";
import { ATTACK_HOOK } from "./attack.ts";
import type { AttackContext } from "./attack.ts";
import { highestOn } from "./specials.ts";

const g = () => globalThis as any;
const SOCKET = `module.${MODULE}`;
const SECONDS = 30;
const blurIcon = (level: number) => `modules/${MODULE}/icons/essences/blur-${level}.webp`;

interface Ask {
  type: "blur-ask";
  id: string;
  user: string;
  actor: string;
  level: number;
  chance: number;
  attacker: string;
}

/** rolls d100 for the blurred creature and shows it in chat */
async function rollD100(actor: any, chance: number): Promise<number> {
  const roll = await new (g().Roll)("1d100").evaluate();
  await roll.toMessage({
    speaker: g().ChatMessage.getSpeaker({ actor }),
    flavor: `Blur ${chance} %: ${chance} or lower and the attack misses`,
  });
  return roll.total;
}

/** how the popup names the attacker: "an Ogre", "a Goblin"; a player character by its name */
export function attackerPhrase(attacker: any): string {
  const name = attacker?.token?.name ?? attacker?.prototypeToken?.name ?? attacker?.name;
  if (!name) return "an attack";
  if (attacker?.type === "character") return name;
  return `${/^[aeiou]/i.test(name) ? "an" : "a"} ${name}`;
}

/**
 * the popup, for the player of the blurred creature: the essence in the middle, a countdown; resolves to the d100, or
 * undefined when closed / timed out. attacker: how to name the attacker ("an Ogre", attackerPhrase)
 */
export async function blurDialog(actor: any, attacker: string, level: number, chance: number): Promise<number | undefined> {
  const content = `<div class="beavers-imbued-gear-blur">
      <h2>You are hit by ${attacker}!</h2>
      <img src="${blurIcon(level)}" alt="Blur">
      <p>But your form shimmers. Roll a d100: <strong>${chance} or lower</strong> and the attack misses.</p>
      <div class="blur-seconds">${SECONDS}</div>
      <div class="blur-timer"><div class="blur-bar" style="transition-duration: ${SECONDS}s"></div></div>
    </div>`;
  let countdown: any;
  const answer = await g().foundry.applications.api.DialogV2.wait({
    window: { title: `Blur ${chance} %`, icon: "fas fa-ghost" },
    classes: ["beavers-imbued-gear-blur-dialog"],
    position: { width: 360 },
    content,
    buttons: [{ action: "roll", icon: "fas fa-dice-d20", label: "Roll d100", default: true }],
    rejectClose: false,
    render: (_event: any, dialog: any) => {
      const bar = dialog.element.querySelector(".blur-bar");
      requestAnimationFrame(() => requestAnimationFrame(() => bar?.classList.add("running")));
      let left = SECONDS;
      countdown = setInterval(() => {
        left--;
        const s = dialog.element.querySelector(".blur-seconds");
        if (s) s.textContent = String(left);
        if (left <= 0) dialog.close();
      }, 1000);
    },
  }).finally(() => clearInterval(countdown));
  return answer === "roll" ? rollD100(actor, chance) : undefined;
}

/** the player who rolls for the creature: an active non-GM owner, its own player first */
function rollerOf(actor: any): any {
  const users = [...g().game.users].filter((u: any) => u.active && !u.isGM && actor.testUserPermission(u, "OWNER"));
  return users.find((u: any) => u.character?.id === actor.id) ?? users[0];
}

const pending = new Map<string, (total: number | undefined) => void>();

/** asks the owner's client; undefined after the time (plus a little for the roll) */
function askRemote(user: any, actor: any, attacker: string, level: number, chance: number): Promise<number | undefined> {
  const id = g().foundry.utils.randomID();
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      resolve(undefined);
    }, (SECONDS + 5) * 1000);
    pending.set(id, (total) => {
      clearTimeout(timer);
      pending.delete(id);
      resolve(total);
    });
    const ask: Ask = { type: "blur-ask", id, user: user.id, actor: actor.uuid, level, chance, attacker };
    g().game.socket.emit(SOCKET, ask);
  });
}

async function onSocket(msg: any) {
  if (msg?.type === "blur-answer") {
    pending.get(msg.id)?.(msg.total ?? undefined);
    return;
  }
  if (msg?.type !== "blur-ask" || msg.user !== g().game.user.id) return;
  const actor = g().fromUuidSync(msg.actor);
  const total = actor ? await blurDialog(actor, msg.attacker, msg.level, msg.chance) : undefined;
  g().game.socket.emit(SOCKET, { type: "blur-answer", id: msg.id, total: total ?? null });
}

/** the d100 for one blurred target: by its player, else at once */
async function d100For(actor: any, attacker: string, level: number, chance: number): Promise<number> {
  if (g().game.settings.get(MODULE, "blurRoll") === "player") {
    const user = rollerOf(actor);
    let total: number | undefined;
    if (user?.id === g().game.user.id) total = await blurDialog(actor, attacker, level, chance);
    else if (user) total = await askRemote(user, actor, attacker, level, chance);
    if (total !== undefined) return total;
  }
  return rollD100(actor, chance);
}

async function blur(ctx: AttackContext) {
  for (const target of ctx.targets) {
    if (!target.hit || target.critical) continue;
    const level = highestOn(target.actor, (k) => k.special === "blur");
    const chance = SPECIAL.blur[level] ?? 0;
    if (chance <= 0) continue;
    const total = await d100For(target.actor, attackerPhrase(ctx.attacker), level, chance);
    if (total <= chance) await ctx.miss(target, `Blur ${chance} % (d100: ${total})`);
  }
}

export function registerBlur() {
  g().game.settings.register(MODULE, "blurRoll", {
    name: "Blur: who rolls the d100",
    hint: "When an attack hits a blurred creature: its player rolls in a popup (rolled automatically if no player owns it, the player is offline, or does not roll within 30 seconds), or it is always rolled automatically.",
    scope: "world",
    config: true,
    type: String,
    choices: { player: "The player of the blurred creature", auto: "Automatically" },
    default: "player",
  });
  Hooks.on(ATTACK_HOOK, (ctx: AttackContext) => ctx.waitFor(blur(ctx)));
}

/** ready: the socket listens (game.socket exists from ready on) */
export function listenBlur() {
  g().game.socket.on(SOCKET, (msg: any) => void onSocket(msg));
}
