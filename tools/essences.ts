#!/usr/bin/env node
// Writes the essence tables and the socket chances from src/catalogue.ts, so they never drift from the module:
//   - GAME-RULES.md, between <!-- sockets:start --> and <!-- sockets:end -->: the socket roll by loot level
//   - ESSENCES.md: every essence (icon, name, level, price, rarity, socket, effect), one section per kind
//   - GAME-RULES.md, between <!-- essences:start --> and <!-- essences:end -->: the same per kind, a family of kinds
//     that differ only by type (13 damage types, 13 wards, 13 resistances (armor, worn), 10 immunities (armor, worn), 18 skills, 6 abilities, 6 scores) by one of them
// Usage: node tools/essences.ts (pnpm essences); pnpm generate runs it too.

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  CREATURE_TYPES, DAMAGE_TYPES, DEFAULT_CHANCES, KINDS, ROMAN, essenceName, essencePrice, essenceWorth, levelOf, minFlaws, rarityOf, socketOdds,
  tierFor,
} from "../src/catalogue.ts";
import type { EssenceKind, Slot } from "../src/catalogue.ts";
import { TROPHIES, trophyWorth } from "../src/trophies.ts";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const RARITY: Record<string, string> = { common: "common", uncommon: "uncommon", rare: "rare", veryRare: "very rare", legendary: "legendary" };
const SLOTS: [Slot, string][] = [["weapon", "Weapons"], ["armor", "Armor and shields"], ["gear", "Worn gear"]];

/** kinds that differ only by their type: the family, the one shown in the README, how the others are named */
const FAMILIES: { match: (k: EssenceKind) => boolean; show: string; others: string }[] = [
  { match: (k) => k.id in DAMAGE_TYPES, show: "fire", others: `the same for each of the ${Object.keys(DAMAGE_TYPES).length} damage types` },
  { match: (k) => k.id.startsWith("ward-"), show: "ward-fire", others: `the same for each of the ${Object.keys(DAMAGE_TYPES).length} damage types` },
  { match: (k) => k.id.startsWith("resist-"), show: "resist-fire", others: `the same for each of the ${Object.keys(DAMAGE_TYPES).length} damage types (three Ward III melded; bludgeoning, piercing, slashing: three Ward V)` },
  { match: (k) => k.id.startsWith("bound-resist-"), show: "bound-resist-fire", others: `the same for each of the ${Object.keys(DAMAGE_TYPES).length} damage types (a Resistance + Resolve +2 fused; bludgeoning, piercing, slashing Resolve +3)` },
  { match: (k) => k.id.startsWith("immune-"), show: "immune-fire", others: "the same for each of the 10 elements (three Ward V or nine Resistance melded)" },
  { match: (k) => k.id.startsWith("bound-immune-"), show: "bound-immune-fire", others: "the same for each of the 10 elements (an Immunity + Resolve +3 fused)" },
  { match: (k) => k.id.startsWith("score-"), show: "score-str", others: "the same for each ability (three of its checks II melded)" },
  { match: (k) => k.id.startsWith("skill-"), show: "skill-ste", others: "the same for each skill" },
  { match: (k) => k.id.startsWith("ability-"), show: "ability-str", others: "the same for each ability" },
];

const gp = (n: number) => `${n.toLocaleString("en-US")} gp`;

function rows(kind: EssenceKind): string[] {
  return kind.levels.map((level) => {
    // 1.4.0: the steps beyond VIII exist only attuned: shown with their attuned worth and price
    const flaws = minFlaws(kind, level);
    const worth = essenceWorth(kind, level, flaws);
    const icon = `<img src="icons/essences/${kind.id}-${level}.webp" width="64" alt="">`;
    const name = `${essenceName(kind, level)}${flaws.length ? " 🔗 attuned" : ""}`;
    return `| ${icon} | ${name} | ${ROMAN[levelOf(worth)]} | ${gp(essencePrice(kind, level, flaws))} (${worth}) | ${RARITY[rarityOf(worth)]} | ${tierFor(worth)} | ${kind.describe(level)} |`;
  });
}

const HEAD = ["| | Essence | Level | Price (worth) | Rarity | Socket | Effect |", "|---|---|---|---|---|---|---|"];

function readmeBlock(): string {
  const out: string[] = [];
  for (const [slot, title] of SLOTS) {
    out.push(`<details><summary><b>${title}</b></summary>`, "", ...HEAD);
    for (const kind of KINDS.filter((k) => k.slot === slot)) {
      const family = FAMILIES.find((f) => f.match(kind));
      if (family && family.show !== kind.id) continue;
      if (family) out.push(`| | **${kind.name}**: ${family.others} | | | | | |`);
      out.push(...rows(kind));
    }
    out.push("", "</details>", "");
  }
  return out.join("\n");
}

function essencesFile(): string {
  const out = [
    "# Essences",
    "",
    `Every essence of Beaver's Imbued Gear (${KINDS.reduce((n, k) => n + k.levels.length, 0)}), written by \`pnpm essences\` from`,
    "src/catalogue.ts. The level is a band of worth (I 1, II up to 3, III up to 9, … VII up to 729, VIII above), the orb",
    "the essence shows and its rarity. Price: inside its level's band (I up to 100 gp, II 101–300, III 301–900, … × 3 a level), strong kinds at the top. Socket: the smallest one it fits (faint up to worth 3, strong up to 81, mythic any).",
    "",
  ];
  for (const [slot, title] of SLOTS) {
    out.push(`## ${title}`, "");
    for (const kind of KINDS.filter((k) => k.slot === slot)) out.push(`### ${kind.name}`, "", ...HEAD, ...rows(kind), "");
  }
  return out.join("\n");
}

/** a chance as text: 35 %, 4.5 %, 0.3 %, 0.01 % */
function percent(p: number): string {
  const v = p * 100;
  if (v <= 0) return "–";
  if (v < 0.01) return "< 0.01 %";
  return `${v >= 10 ? Math.round(v) : v >= 1 ? v.toFixed(1).replace(/\.0$/, "") : Number(v.toPrecision(1))} %`;
}

/** the socket roll by loot level, from DEFAULT_CHANCES (src/catalogue.ts) */
function socketsBlock(): string {
  const out = [
    "| Loot level | no socket | 1 | 2 | 3 | 4 | 5 | 6 | a socket is strong | a socket is mythic |",
    "|---|---|---|---|---|---|---|---|---|---|",
  ];
  for (const level of [1, 4, 5, 8, 10, 12, 15, 17, 20]) {
    const o = socketOdds(DEFAULT_CHANCES, level);
    out.push(`| ${level} | ${o.count.map(percent).join(" | ")} | ${percent(o.strong)} | ${percent(o.mythic)} |`);
  }
  return out.join("\n");
}

/** every trophy of Beaver's Looting as a socket piece (src/trophies.ts), by the kind of item it fits */
function trophiesBlock(): string {
  const out: string[] = [];
  for (const [slot, title] of SLOTS) {
    const list = TROPHIES.filter((x) => x.slot === slot).sort((a, b) => trophyWorth(a) - trophyWorth(b) || a.name.localeCompare(b.name));
    out.push(`<details><summary><b>${title}</b> (${list.length})</summary>`, "", "| Trophy | Monster (CR) | Level | Rarity | Socket | In a socket | The GM rules |", "|---|---|---|---|---|---|---|");
    for (const x of list) {
      const worth = trophyWorth(x);
      const once = x.recharge ? ` <em>${x.recharge.text}</em>` : "";
      out.push(`| ${x.name} | ${x.monster} (${x.cr < 1 && x.cr > 0 ? `1/${Math.round(1 / x.cr)}` : x.cr}${x.legendary ? ", legendary" : ""}) | ${ROMAN[levelOf(worth)]} | ${RARITY[rarityOf(worth)]} | ${tierFor(worth)} | ${x.does}${once} | ${x.gm ?? ""} |`);
    }
    out.push("", "</details>", "");
  }
  return out.join("\n");
}

/** replaces a generated block of the README: <!-- name:start --> … <!-- name:end --> */
function fill(readme: string, name: string, content: string): string {
  const block = new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*?(<!-- ${name}:end -->)`);
  if (!block.test(readme)) throw new Error(`GAME-RULES.md: no <!-- ${name}:start --> … <!-- ${name}:end --> block`);
  return readme.replace(block, `$1\n${content}\n$2`);
}

fs.writeFileSync(path.join(ROOT, "ESSENCES.md"), essencesFile());
const rulesPath = path.join(ROOT, "GAME-RULES.md");
let readme = fs.readFileSync(rulesPath, "utf8");
readme = fill(readme, "essences", readmeBlock());
readme = fill(readme, "sockets", socketsBlock());
readme = fill(readme, "trophies", trophiesBlock());
fs.writeFileSync(rulesPath, readme);
console.log(`essences: ESSENCES.md, the essence, socket and trophy tables of GAME-RULES.md`);
