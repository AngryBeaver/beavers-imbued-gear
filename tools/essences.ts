#!/usr/bin/env node
// Writes the essence tables from src/catalogue.ts, so they never drift from the compendium:
//   - ESSENCES.md: every essence (icon, name, level, price, rarity, socket, effect), one section per kind
//   - README.md, between <!-- essences:start --> and <!-- essences:end -->: the same per kind, a family of kinds
//     that differ only by type (13 damage types, 13 wards, 14 banes, 18 skills, 6 abilities) by one of them
// Usage: node tools/essences.ts (pnpm essences); pnpm generate runs it too.

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { CREATURE_TYPES, DAMAGE_TYPES, GP_PER_WORTH, KINDS, ROMAN, essenceName, levelOf, rarityOf, tierFor, worthOf } from "../src/catalogue.ts";
import type { EssenceKind, Slot } from "../src/catalogue.ts";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const RARITY: Record<string, string> = { common: "common", uncommon: "uncommon", rare: "rare", veryRare: "very rare", legendary: "legendary" };
const SLOTS: [Slot, string][] = [["weapon", "Weapons"], ["armor", "Armor and shields"], ["gear", "Worn gear"]];

/** kinds that differ only by their type: the family, the one shown in the README, how the others are named */
const FAMILIES: { match: (k: EssenceKind) => boolean; show: string; others: string }[] = [
  { match: (k) => k.id in DAMAGE_TYPES, show: "fire", others: `the same for each of the ${Object.keys(DAMAGE_TYPES).length} damage types` },
  { match: (k) => k.id.startsWith("bane-"), show: "bane-undead", others: `the same against each of the ${Object.keys(CREATURE_TYPES).length} creature types` },
  { match: (k) => k.id.startsWith("ward-"), show: "ward-fire", others: `the same for each of the ${Object.keys(DAMAGE_TYPES).length} damage types` },
  { match: (k) => k.id.startsWith("skill-"), show: "skill-ste", others: "the same for each skill" },
  { match: (k) => k.id.startsWith("ability-"), show: "ability-str", others: "the same for each ability" },
];

const gp = (worth: number) => `${(worth * GP_PER_WORTH).toLocaleString("en-US")} gp`;

function rows(kind: EssenceKind): string[] {
  return kind.levels.map((level) => {
    const worth = worthOf(kind, level);
    const icon = `<img src="icons/essences/${kind.id}-${level}.webp" width="32" alt="">`;
    return `| ${icon} | ${essenceName(kind, level)} | ${ROMAN[levelOf(worth)]} | ${gp(worth)} (${worth}) | ${RARITY[rarityOf(worth)]} | ${tierFor(worth)} | ${kind.describe(level)} |`;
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
    "the essence shows and its rarity. Price: 100 gp per worth. Socket: the smallest one it fits (faint up to worth 3, strong up to 81, mythic any).",
    "",
  ];
  for (const [slot, title] of SLOTS) {
    out.push(`## ${title}`, "");
    for (const kind of KINDS.filter((k) => k.slot === slot)) out.push(`### ${kind.name}`, "", ...HEAD, ...rows(kind), "");
  }
  return out.join("\n");
}

fs.writeFileSync(path.join(ROOT, "ESSENCES.md"), essencesFile());
const readmePath = path.join(ROOT, "README.md");
const readme = fs.readFileSync(readmePath, "utf8");
const block = /(<!-- essences:start -->)[\s\S]*?(<!-- essences:end -->)/;
if (!block.test(readme)) throw new Error("README.md: no <!-- essences:start --> … <!-- essences:end --> block");
fs.writeFileSync(readmePath, readme.replace(block, `$1\n${readmeBlock()}\n$2`));
console.log(`essences: ESSENCES.md and the README table`);
