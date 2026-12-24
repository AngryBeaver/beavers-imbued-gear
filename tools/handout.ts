#!/usr/bin/env node
// Writes HANDOUT.html: the players' rules on paper (A4, print it from a browser), for a table without Foundry.
//   page 1: sockets, levels, recipes, the rules in play, flaws
//   pages 2–3: every essence by where it goes, its value per level (from src/catalogue.ts, so it never drifts)
//   page 4: a sheet to fill in: the gear, its sockets, what is in them, the essences carried
// The rule texts are written here by hand from GAME-RULES.md: change them with it.
// Usage: node tools/handout.ts; pnpm generate runs it too.

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  ABILITIES, DAMAGE_TYPES, KINDS, ROMAN, SKILLS, essenceWorth, minFlaws, nameLevel, rarityOf, tierFor,
} from "../src/catalogue.ts";
import type { EssenceKind, Slot } from "../src/catalogue.ts";
import { TROPHIES } from "../src/trophies.ts";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const RARITY: Record<string, string> = { common: "common", uncommon: "uncommon", rare: "rare", veryRare: "very rare", legendary: "legendary" };
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const num = (n: number) => n.toLocaleString("en-US");

/* ---------- an essence's value per level: what differs between its descriptions ---------- */

function split(texts: string[]): { pre: string; vals: string[]; suf: string } {
  if (texts.length < 2) return { pre: "", vals: texts, suf: "" };
  const w = texts.map((t) => t.split(" "));
  let p = 0;
  while (w.every((x) => x[p] !== undefined && x[p] === w[0][p])) p++;
  let s = 0;
  while (w.every((x) => x.length - s - 1 >= p && x[x.length - 1 - s] === w[0][w[0].length - 1 - s])) s++;
  return { pre: w[0].slice(0, p).join(" "), vals: w.map((x) => x.slice(p, x.length - s).join(" ")), suf: w[0].slice(w[0].length - s).join(" ") };
}

/** a value short enough for a cell */
const shortValue = (v: string) => v.replace(/\.$/, "")
  .replace(/^have advantage and (\+\d+)$/, "adv. $1").replace(/^have advantage$/, "adv.")
  .replace(/^gain (\d+) temporary hit points$/, "$1 temp.").replace(/^regain (\d+) hit points,.*$/, "heal $1");

/** hand-written where the descriptions differ by more than a number */
const EFFECT: Record<string, string> = {
  renewal: "At the start of your turn in combat: temporary hit points (temp.); from V you regain hit points instead (heal), unless you took fire or acid damage since your last turn.",
};

interface Row { name: string; members?: string; effect: string; cells: Map<number, string>; attuned: Set<number> }

function rowOf(kind: EssenceKind): Row {
  const texts = kind.levels.map((l) => kind.describe(l));
  const { pre, vals, suf } = split(texts);
  const cells = new Map<number, string>();
  const attuned = new Set<number>();
  kind.levels.forEach((l, i) => {
    const flaws = minFlaws(kind, l);
    const at = nameLevel(essenceWorth(kind, l, flaws));
    cells.set(at, texts.length > 1 ? shortValue(vals[i]) : "✓");
    if (flaws.length) attuned.add(at);
  });
  const effect = EFFECT[kind.id] ?? (texts.length > 1 ? `${pre} … ${suf}`.replace(/ … $/, " …").trim() : texts[0]);
  return { name: kind.name, effect, cells, attuned };
}

/** kinds that differ only by a type: one row, the type in italics, its members listed */
const FAMILIES: { key: (k: EssenceKind) => string | undefined; name: (k: EssenceKind) => string; word: (k: EssenceKind) => string[] }[] = [
  { key: (k) => (k.id in DAMAGE_TYPES ? "damage" : undefined), name: () => "Extra damage", word: (k) => [DAMAGE_TYPES[k.id].name.toLowerCase()] },
  { key: (k) => (k.id.startsWith("ward-") ? `ward${k.levels.length}` : undefined), name: (k) => (k.levels.length > 5 ? "Ward (weapon types)" : "Ward (elements)"), word: (k) => [DAMAGE_TYPES[k.id.slice(5)].name.toLowerCase()] },
  { key: (k) => (/^(bound-)?(resist|immune)-/.test(k.id) ? k.id.replace(/-[a-z]+$/, "") : undefined), name: (k) => k.name.replace(new RegExp(`\\b${DAMAGE_TYPES[k.id.split("-").pop()!].name}\\b ?`), "").trim(), word: (k) => [DAMAGE_TYPES[k.id.split("-").pop()!].name.toLowerCase()] },
  { key: (k) => (k.id.startsWith("skill-") ? "skill" : undefined), name: () => "Skill", word: (k) => [SKILLS[k.id.slice(6)].name] },
  { key: (k) => (k.id.startsWith("ability-") ? "ability" : undefined), name: () => "Ability checks", word: (k) => [ABILITIES[k.id.slice(8)]] },
  { key: (k) => (k.id.startsWith("score-") ? "score" : undefined), name: () => "Ability score", word: (k) => [ABILITIES[k.id.slice(6)]] },
];

function rowsOf(slot: Slot): Row[] {
  const rows: Row[] = [];
  const seen = new Map<string, Row & { list: string[] }>();
  for (const kind of KINDS.filter((k) => k.slot === slot)) {
    const fam = FAMILIES.find((f) => f.key(kind));
    if (!fam) { rows.push(rowOf(kind)); continue; }
    const key = fam.key(kind)!;
    const [word] = fam.word(kind);
    const known = seen.get(key);
    if (known) { known.list.push(word); continue; }
    const row = rowOf(kind);
    const generic = fam.key(kind) === "skill" ? "skill" : fam.key(kind) === "ability" || fam.key(kind) === "score" ? "ability" : "type";
    const re = new RegExp(`\\b${word}\\b`, "gi");
    const entry = { ...row, name: fam.name(kind), effect: esc(row.effect).replace(re, `<i>${generic}</i>`).replace(/^<i>(.)/, (_, c: string) => `<i>${c.toUpperCase()}`), list: [word] };
    seen.set(key, entry);
    rows.push(entry);
  }
  for (const r of rows as (Row & { list?: string[] })[]) {
    if (r.list) r.members = r.list.length > 1 ? `one for each: ${r.list.join(", ")}` : undefined;
    else r.effect = esc(r.effect);
  }
  return rows;
}

const MAX_COL = Math.max(8, ...KINDS.flatMap((k) => k.levels.map((l) => nameLevel(essenceWorth(k, l, minFlaws(k, l))))));
const COLS = Array.from({ length: MAX_COL }, (_, i) => i + 1);

function essenceTable(slot: Slot, title: string, where: string): string {
  const head = COLS.map((c) => `<th class="lv">${ROMAN[c]}</th>`).join("");
  const body = rowsOf(slot).map((r) => {
    const cells = COLS.map((c) => {
      const v = r.cells.get(c);
      if (!v) return `<td class="lv empty"></td>`;
      return `<td class="lv t-${tierFor(3 ** (Math.min(c, 8) - 1))}">${esc(v)}${r.attuned.has(c) ? `<sup title="only attuned">A</sup>` : ""}</td>`;
    }).join("");
    return `<tr><th scope="row" class="kind">${esc(r.name)}</th><td class="eff">${r.effect}${r.members ? `<span class="members">${esc(r.members)}</span>` : ""}</td>${cells}</tr>`;
  }).join("\n");
  return `<section class="slot"><h3>${title} <span class="where">${where}</span></h3>
<div class="scroll"><table class="ess"><thead><tr><th>Essence</th><th>What it does</th>${head}</tr></thead><tbody>
${body}
</tbody></table></div></section>`;
}

/* ---------- the levels ---------- */

function levelTable(): string {
  const rows = [1, 2, 3, 4, 5, 6, 7, 8].map((l) => {
    const worth = 3 ** (l - 1);
    const top = 100 * worth;
    const price = l === 8 ? `${num(100 * 3 ** 6 + 1)} +` : `up to ${num(top)}`;
    return `<tr><th scope="row">${ROMAN[l]}</th><td>${RARITY[rarityOf(worth)]}</td><td><span class="tier t-${tierFor(worth)}">${tierFor(worth)}</span></td><td class="n">${price} gp</td><td class="n">${10 + 2 * (l - 1)}</td><td class="n">${l === 1 ? "—" : 5 + 2 * l}</td></tr>`;
  }).join("\n");
  return `<table class="levels"><thead><tr><th>Level</th><th>Rarity</th><th>Needs a socket</th><th>Price</th><th>Imbue DC</th><th>Meld into it DC</th></tr></thead><tbody>
${rows}
</tbody></table>`;
}

/* ---------- the page ---------- */

const gearRows = Array.from({ length: 9 }, () => `<tr><td class="w-item"></td><td class="w-slot">W · A · G</td><td class="w-att">☐</td>${Array.from({ length: 6 }, () => `<td class="sock"><span class="fsm">F S M</span></td>`).join("")}</tr>`).join("\n");
const carried = Array.from({ length: 14 }, () => `<tr><td></td><td class="n"></td><td></td><td class="n"></td></tr>`).join("\n");

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Imbued Gear Player Handout</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya+SC:wght@500;700&family=Alegreya+Sans:ital,wght@0,400;0,500;0,700;1,400&display=swap">
<style>
/* Layout: A4 sheets on a bench; the four pages print one per sheet; on screen they stack, a sheet wide.
   One look on purpose (it is paper): ink on parchment white, the three socket tiers as the only colors. */
:root {
  --paper: #fbfaf6; --ink: #22252b; --muted: #5d6470; --rule: #d9d6cc; --band: #f0eee6;
  --accent: #2c4f63;
  --faint: #e6edf2; --faint-ink: #3c5466; --strong: #f6e9cf; --strong-ink: #6e4b0e; --mythic: #ece3f3; --mythic-ink: #553071;
  --display: "Alegreya SC", "Palatino Linotype", Palatino, Georgia, serif;
  --text: "Alegreya Sans", "Segoe UI", "Helvetica Neue", Arial, sans-serif;
  color-scheme: light;
}
* { box-sizing: border-box; }
body { background: var(--paper); color: var(--ink); font-family: var(--text); font-size: 13px; line-height: 1.4; margin: 0; }
main { max-width: 210mm; margin: 0 auto; padding-block: 24px 48px; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); display: grid; gap: 40px; }
.page { display: grid; gap: 14px; align-content: start; min-width: 0; }
h1, h2, h3 { font-family: var(--display); color: var(--accent); margin: 0; text-wrap: balance; font-weight: 700; }
h1 { font-size: 30px; line-height: 1.05; }
h2 { font-size: 19px; border-bottom: 1.5px solid var(--accent); padding-bottom: 2px; }
h3 { font-size: 15px; }
.where { font-family: var(--text); font-size: 12px; color: var(--muted); font-weight: 400; }
p { margin: 0; max-width: 75ch; }
.lead { color: var(--muted); }
.cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px 22px; align-items: start; }
.cols > * { min-width: 0; display: grid; gap: 8px; align-content: start; }
ul { margin: 0; padding-left: 1.1em; display: grid; gap: 3px; }
table { border-collapse: collapse; width: 100%; font-variant-numeric: tabular-nums; }
th, td { border: 1px solid var(--rule); padding: 3px 5px; text-align: left; vertical-align: top; }
thead th { background: var(--band); font-weight: 700; font-size: 11.5px; }
.n { text-align: right; white-space: nowrap; }
.scroll { overflow-x: auto; }
.tier { display: inline-block; padding: 0 6px; border-radius: 3px; font-size: 11.5px; }
.t-faint { background: var(--faint); color: var(--faint-ink); }
.t-strong { background: var(--strong); color: var(--strong-ink); }
.t-mythic { background: var(--mythic); color: var(--mythic-ink); }
.legend { display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: 12px; color: var(--muted); align-items: center; }
.ess { font-size: 11.5px; }
.ess .kind { font-weight: 700; white-space: nowrap; background: none; }
.ess .members { display: block; font-weight: 400; font-size: 10px; color: var(--muted); white-space: normal; }
.ess .eff { min-width: 18ch; }
.ess .lv { text-align: center; white-space: nowrap; min-width: 3.4em; }
.ess th.lv { text-align: center; }
.ess .empty { background: none; }
sup { font-size: 8px; margin-left: 1px; font-weight: 700; }
.slot { display: grid; gap: 6px; }
.note { font-size: 12px; color: var(--muted); }
.box { border: 1.5px solid var(--accent); padding: 8px 10px; display: grid; gap: 4px; }
.sheet td { height: 30px; }
.sheet .w-item { width: 24%; }
.sheet .w-slot, .sheet .w-att { text-align: center; color: var(--muted); font-size: 11px; white-space: nowrap; }
.sheet .sock { width: 10%; position: relative; }
.fsm { position: absolute; right: 3px; top: 1px; font-size: 8px; color: var(--muted); letter-spacing: 0.08em; }
.fill { display: flex; flex-wrap: wrap; gap: 6px 18px; }
.fill span { flex: 1 1 200px; border-bottom: 1px solid var(--ink); padding-top: 14px; font-size: 11px; color: var(--muted); }
.carried td { height: 22px; }
footer { font-size: 11px; color: var(--muted); }
@page { size: A4; margin: 9mm; }
@media print {
  body { font-size: 9.2pt; background: #fff; }
  main { max-width: none; padding: 0; gap: 0; }
  .page { break-after: page; gap: 8px; }
  .page:last-child { break-after: auto; }
  .ess { font-size: 7.6pt; }
  .ess .members { font-size: 6.6pt; }
  .ess .lv { min-width: 0; }
  th, td { padding: 1.5px 3px; }
  .slot, tr { break-inside: avoid; }
  .scroll { overflow: visible; }
  thead th, .tier, .t-faint, .t-strong, .t-mythic { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
</style>
</head>
<body>
<main>

<section class="page" id="rules">
  <h1>Imbued Gear</h1>
  <p class="lead">Sockets and essences: magic items that grow with you. What you need at the table, without a computer.</p>

  <div class="cols">
    <div>
      <h2>Sockets</h2>
      <p>A weapon, armor, shield or piece of worn gear can have <b>0 to 6 sockets</b>. Each socket is <span class="tier t-faint">faint</span>, <span class="tier t-strong">strong</span> or <span class="tier t-mythic">mythic</span> and holds one essence (or one magical trophy):</p>
      <ul>
        <li><span class="tier t-faint">faint</span> essences up to level II</li>
        <li><span class="tier t-strong">strong</span> up to level V</li>
        <li><span class="tier t-mythic">mythic</span> any level</li>
      </ul>
      <p>Sockets stay with the item when it changes hands. Empty sockets do nothing: a sword with two empty sockets is still a plain sword.</p>
      <h2>Where an essence goes</h2>
      <ul>
        <li><b>Weapons</b>: what a hit with that weapon does.</li>
        <li><b>Armor and shields</b>: your Armor Class, damage you take, Blur.</li>
        <li><b>Worn gear</b> (rings, amulets, cloaks, boots, belts …): what you can do.</li>
      </ul>
      <p>An essence fits only its own kind of item.</p>
    </div>
    <div>
      <h2>Levels</h2>
      <p>Essences have <b>levels I to VIII</b>. The level sets the rarity, the socket it needs and its price. Three of a level meld into one of the next.</p>
      ${levelTable()}
      <p class="note">Imbue DC: Jeweler's Tools or Arcana. Meld DC: Alchemist's Supplies or Arcana. On a failed check nothing is lost.</p>
    </div>
  </div>

  <div class="cols">
    <div>
      <h2>What you can do</h2>
      <ul>
        <li><b>Imbue</b>: put an essence into a free socket it fits. DC by its level.</li>
        <li><b>Unsocket</b>: take an essence out, no check. On a d100 roll of 1 the item breaks; every essence in it comes back.</li>
        <li><b>Meld</b>: three of the same essence and level make one of the next level. Nine where a kind skips a level (ability checks, Missile Ward). A bonus +1 → +2 → +3 takes ten (Might eight, Honed nine).</li>
        <li><b>Meld a branch</b>: three Ward III → that Resistance (bludgeoning, piercing, slashing: three Ward V); three Ward V or nine Resistances of an element → that Immunity; nine of an ability's checks II → that Ability Score III.</li>
        <li><b>Fuse</b>: Might +1 and two Edge +1 → Honed +1; Spellstrike + Spellbind → Focus; Warding + Resolve → Deflection; a Resistance + Resolve +2 → Bound Resistance (worn gear).</li>
        <li><b>At a forge</b>: add a faint socket (100 gp, DC 12 + 3 per socket the item has, at most 6; on a d100 roll of 1 the item breaks), or raise an empty socket one tier (200 gp to strong, DC 15; 2,000 gp to mythic, DC 20). A failed check loses half the gold.</li>
      </ul>
    </div>
    <div>
      <h2>In play</h2>
      <div class="box">
        <p><b>Only the highest of an essence works.</b> Two of the same essence never add up, whatever their levels: Stealth I and Stealth III give +5. Different essences add up: Stealth III and Dexterity checks IV give +5 and +2.</p>
      </div>
      <ul>
        <li>Worn gear and armor: the highest over all your items. Weapons: the highest in that weapon; an attack uses one weapon.</li>
        <li>An essence <i>only against</i> a creature type counts only against that type, and there only the higher of it and the plain one counts.</li>
        <li><b>Spell Slots</b> are the exception: each one is a slot of its own, two give two slots.</li>
        <li>Ability checks also raise every skill of that ability.</li>
        <li>Advantage from a skill essence cancels a disadvantage (heavy armor on Stealth).</li>
        <li><b>Trophies</b> from slain monsters go into sockets like essences. What each one does is written on it.</li>
      </ul>
    </div>
  </div>

  <h2>Flaws</h2>
  <p>A flawed essence counts as fewer levels (for its price, rarity and the socket it needs) but keeps its full effect. The flaw stays with it. Melding keeps the flaw; three of the same flawed essence per level the flaw takes off give one without it.</p>
  <div class="scroll"><table>
    <thead><tr><th>Flaw</th><th class="n">Levels off</th><th>While it works</th></tr></thead>
    <tbody>
      <tr><td>Attuned</td><td class="n">1</td><td>Only while the item is attuned; the item needs attunement while an attuned piece is in it.</td></tr>
      <tr><td>Vulnerable to an element / a weapon type</td><td class="n">1 / 2</td><td>You have vulnerability to that damage type.</td></tr>
      <tr><td>Exposed to a creature type</td><td class="n">1</td><td>Creatures of that type have advantage on attacks against you.</td></tr>
      <tr><td>Only against a creature type</td><td class="n">1</td><td>It works only against creatures of that type (weapon essences).</td></tr>
      <tr><td>Disadvantage against a creature type</td><td class="n">1</td><td>Your attacks against that type have disadvantage.</td></tr>
      <tr><td>Disadvantage on checks</td><td class="n">1</td><td>An ability's checks (and all its skills), or Perception, or Stealth.</td></tr>
      <tr><td>Disadvantage on a save</td><td class="n">1 or 2</td><td>Strength, Intelligence, Charisma: 1. Dexterity, Constitution, Wisdom: 2.</td></tr>
    </tbody>
  </table></div>
</section>

<section class="page" id="essences">
  <h1>The essences</h1>
  <div class="legend">
    <span>The value at each level. The color is the socket it needs:</span>
    <span class="tier t-faint">faint</span><span class="tier t-strong">strong</span><span class="tier t-mythic">mythic</span>
    <span><b>A</b>: exists only attuned · <b>adv.</b>: advantage · <b>✓</b>: one level only</span>
  </div>
  ${essenceTable("weapon", "Weapons", "a hit with this weapon")}
  ${essenceTable("armor", "Armor and shields", "on you while you wear it")}
</section>

<section class="page" id="gear">
  <h1>The essences <span class="where">continued</span></h1>
  ${essenceTable("gear", "Worn gear", "rings, amulets, cloaks, boots …")}
  <p class="note">${KINDS.reduce((n, k) => n + k.levels.length, 0)} essences and ${TROPHIES.length} trophies in all. The Gamemaster has the full list with prices (GAME-RULES.md).</p>
</section>

<section class="page" id="sheet">
  <h1>My imbued gear</h1>
  <div class="fill"><span>Character</span><span>Player</span><span>Attuned items (max 3)</span></div>
  <p class="note">Slot: W weapon · A armor or shield · G worn gear. Circle each socket's tier (F faint, S strong, M mythic) and write the essence and its level in it, e.g. <i>Fire IV</i>, <i>Stealth II (attuned)</i>. Strike out a socket the item does not have.</p>
  <div class="scroll"><table class="sheet">
    <thead><tr><th>Item</th><th>Slot</th><th>Attuned</th><th>Socket 1</th><th>Socket 2</th><th>Socket 3</th><th>Socket 4</th><th>Socket 5</th><th>Socket 6</th></tr></thead>
    <tbody>
${gearRows}
    </tbody>
  </table></div>
  <h2>Essences and trophies carried</h2>
  <div class="scroll"><table class="carried">
    <thead><tr><th>Essence or trophy</th><th class="n">Level</th><th>Flaw</th><th class="n">How many</th></tr></thead>
    <tbody>
${carried}
    </tbody>
  </table></div>
  <footer>Beaver's Imbued Gear · generated from the module's own values (tools/handout.ts)</footer>
</section>

</main>
</body>
</html>
`;

fs.writeFileSync(path.join(ROOT, "HANDOUT.html"), html);
console.log("handout: HANDOUT.html");
