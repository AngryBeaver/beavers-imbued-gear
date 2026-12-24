// The essences of a body, as tools/economy.ts shows them in ECONOMY.md: the module's own essencesFor (src/loot.ts),
// many bodies a CR, a fixed seed. The rules are in the header lines of essenceSection below.

// @ts-ignore: the sibling repository, only for this tool
import { worthOf, luck } from "../../beavers-looting/src/data.ts";
import { essenceWorth, kindOf, levelOf } from "../src/catalogue.ts";
import { ESSENCE_BASE, ESSENCE_MODES, essencesFor } from "../src/loot.ts";

const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
/** a creature that stands out for nothing (an ooze: not even a Vicious against its type): stray essences of any kind */
const ACTOR = { name: "x", type: "npc", items: [], system: { traits: { di: { value: [] }, dr: { value: [] }, dv: { value: [] } }, abilities: {}, details: { type: { value: "ooze" } }, attributes: {} } };

/** a fixed seed, so the file stays the same from run to run */
export function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BODIES = 10000;
const CRS = [0, 0.125, 0.25, 0.5, ...Array.from({ length: 30 }, (_, i) => i + 1)];
const crText = (cr: number) => (cr === 0.125 ? "1/8" : cr === 0.25 ? "1/4" : cr === 0.5 ? "1/2" : String(cr));
const pc = (x: number) => (x === 0 ? "0" : x < 0.001 ? "<0.1" : x < 0.095 ? (x * 100).toFixed(1).replace(/\.0$/, "") : String(Math.round(x * 100)));
const gp = (n: number) => `${Math.round(n).toLocaleString("en-US")} gp`;

function row(cr: number, solo: boolean, mode: number) {
  const random = seeded(Math.round(cr * 1000) + (solo ? 7000 : 0) + mode * 13);
  const plain = new Array(9).fill(0), flawed = new Array(9).fill(0), luc = new Array(9).fill(0);
  let n = 0, left = 0, worth = 0, coins = 0;
  for (let i = 0; i < BODIES; i++) {
    const c = worthOf(cr) * luck(random);
    coins += c;
    const r = essencesFor(ACTOR, c, random, { solo, mode });
    // by the level of the plain essence (its flaws make it cheaper, not another level here)
    const got = r.essences.map((e) => ({ level: levelOf(essenceWorth(kindOf(e.kind)!, e.level)), flawed: !!e.flaws?.length, lucky: !!e.lucky, price: e.price }));
    n += got.length; left += r.coins;
    worth += got.reduce((s, g) => s + g.price, 0);
    for (const l of new Set(got.filter((g) => !g.lucky && !g.flawed).map((g) => g.level))) plain[l]++;
    for (const l of new Set(got.filter((g) => !g.lucky && g.flawed).map((g) => g.level))) flawed[l]++;
    for (const g of got) if (g.lucky) luc[g.level]++;
  }
  const levels = [8, 7, 6, 5, 4, 3, 2, 1].filter((l) => plain[l] + flawed[l] + luc[l] > 0)
    .map((l) => `${ROMAN[l]} ${pc(plain[l] / BODIES)} + ${pc(flawed[l] / BODIES)} + ${pc(luc[l] / BODIES)}`);
  return `| ${crText(cr)} | ${gp(worthOf(cr))} | ${levels.join(", ") || "–"} | ${(n / BODIES).toFixed(2)} | ${gp(worth / BODIES)} | ${gp(left / BODIES)} | ${Math.round((100 * worth) / coins)} % |`;
}

/** the essences section of ECONOMY.md */
export function essenceSection(): string[] {
  const lines = ["## Essences", "",
    "A body's coins (Beaver's Looting's worth of its CR, from the DMG's Random Individual Treasure, × its luck) partly",
    "come as essences. Each essence takes its price from the coins; what is left stays coins.", "",
    "- **Lucky find first:** an essence of the level above what the coins pay for. Chance: base × the mode × the coins / its",
    "  price after its flaws. It replaces one essence of the top level (takes the price of the cheapest one; all the coins",
    "  when they pay for none). Mode (setting \"Magical essences\"): low ×1, normal ×2, high ×3. So a lucky find is worth",
    "  base × mode × the coins on average, whatever it is.",
    "- **Then from the top level the coins pay for:** flaws first (20 % for a flaw; with one, 20 % for another while one",
    "  more fits: a flaw needs twice its levels, at most 4), then the chance base × how often the cheapest essence of the level",
    "  its flaws leave (**after the flaws**) fits into the coins. A hit takes the **plain** price and starts again from the top level that is left; a miss goes one level",
    "  down; two misses in a row end it. Never lower than 3 levels below the top level the coins paid for at first.",
    "- **Base:** 15 % for a monster met in a group, 22.5 % for one met alone (*solo*: legendary actions or resistance, a",
    "  lair, or the only one of its kind in the fight).",
    "- **Worth:** an essence counts at its real price; a flawed one at the price of its level less its flaw levels.", "",
    `Simulated, ${BODIES.toLocaleString("en-US")} bodies a row.`, "",
    "- *Levels:* for each essence level, in % of bodies: *regular unflawed + regular flawed + lucky find*. Example: CR 0",
    "  \"I 0 + 0 + 3.5\": a CR 0 body (about 5 gp) never gives a regular essence I (it costs 20 gp, more than the coins),",
    "  and an essence I can't be flawed (a flaw needs level II), so the only essence it gives is a lucky find essence I,",
    "  in 3.5 % of bodies.",
    "- *Essences per body:* all essences, on average.",
    "- *Essence worth, coins left:* on average per body.",
    "- *Share:* the essences' worth of the body's worth (above 100 %: more than the DMG's treasure).", ""];
  const pcs = (x: number) => `${Math.round(x * 1000) / 10} %`;
  for (const [title, solo] of [[`Group (${pcs(ESSENCE_BASE.group)})`, false], [`Solo (${pcs(ESSENCE_BASE.solo)})`, true]] as [string, boolean][]) {
    for (const [mode, factor] of Object.entries(ESSENCE_MODES)) {
      lines.push(`### ${title}, ${mode[0].toUpperCase()}${mode.slice(1)} (lucky find ×${factor})`, "",
        "| CR | Body worth | Levels | Essences per body | Essence worth | Coins left | Share |", "|---|---|---|---|---|---|---|");
      for (const cr of CRS) lines.push(row(cr, solo, factor));
      lines.push("");
    }
  }
  return lines;
}
