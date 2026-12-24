#!/usr/bin/env node
// Writes ECONOMY.md: what a body gives as essences and trophies, by its CR and the settings' modes, from the module's
// own rules (src/loot.ts essencesFor: tools/essence-drops.ts; src/trophy-magic.ts magicChance) and Beaver's Looting's
// prices. Trophies: every trophy, the monsters that drop it (the SRD's, tools/srd-monsters.json, by Looting's names; a
// name not in the SRD gets the CR Looting gives the trophy when it is the trophy's own monster, else "?"), and how
// likely it is magical (the flaw chain sampled with a fixed seed).
// Usage: node tools/economy.ts (needs ../beavers-looting next to this repo).

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { ROMAN } from "../src/catalogue.ts";
import { TROPHIES, LOW_CR, powerPrice, trophyLevel } from "../src/trophies.ts";
import type { Trophy } from "../src/trophies.ts";
import { TROPHY_BASE, TROPHY_MODES, magicChance, soloOf, trophyFlaws } from "../src/trophy-magic.ts";
import { essenceSection, seeded } from "./essence-drops.ts";
// @ts-ignore: the sibling repository, only for this tool
import { allMaterials, trophyValue } from "../../beavers-looting/src/data.ts";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRD: [string, number][] = JSON.parse(fs.readFileSync(path.join(ROOT, "tools", "srd-monsters.json"), "utf8"));
const MODES = Object.entries(TROPHY_MODES).map(([m, f]) => [m[0].toUpperCase() + m.slice(1), f] as [string, number]);

/** monsters not in the SRD whose CR we know otherwise */
const KNOWN: Record<string, [string, number][]> = { slaad: [["Red Slaad", 5], ["Blue Slaad", 7], ["a slaad of CR 8", 8]] };
/** a trophy that belongs to another monster than Beaver's Looting gives it now: its new name and CR (for Looting) */
const MOVED: Record<string, { name: string; cr: number; why: string }> = {
  "Slaad Tadpole Tongue": { name: "Slaad Tongue", cr: 8, why: "the trophy of the grown slaads (Red 5, Blue 7, CR 8 and up), no longer of the tadpole (CR 1/8): a tadpole's tongue is practically never magical" },
};

const gp = (n: number) => `${n.toLocaleString("en-US")} gp`;
const pct = (x: number) => (x >= 0.995 ? "100 %" : x >= 0.1 ? `${Math.round(x * 100)} %` : x >= 0.001 ? `${(x * 100).toFixed(1)} %` : "<0.1 %");
const crText = (cr: number) => (cr === 0.125 ? "1/8" : cr === 0.25 ? "1/4" : cr === 0.5 ? "1/2" : String(cr));
const norm = (s: string) => ` ${s.toLowerCase().replace(/[^a-z]+/g, " ")} `;

/** the flaws found trophies come with, sampled (the same seed every run) */
const SAMPLES = 4000;
function flawSamples(t: Trophy) {
  const random = seeded(t.name.length * 7919 + t.cr * 101);
  return Array.from({ length: SAMPLES }, () => trophyFlaws(t, random));
}

/** the chance a trophy of this body is magical, unflawed and flawed */
function chances(t: Trophy, samples: string[][], cr: number, solo: boolean, factor: number) {
  let plain = 0, flawed = 0;
  for (const flaws of samples) {
    const c = magicChance(t, cr, solo, factor, flaws) / samples.length;
    if (flaws.length) flawed += c; else plain += c;
  }
  return { plain, flawed };
}

const looting = new Map<string, any>(allMaterials().filter((m: any) => m.trophy && m.cr !== undefined).map((m: any) => [m.name, m]));

function monstersOf(name: string): { name: string; cr?: number; from?: string }[] {
  const m = looting.get(name);
  if (!m) return [];
  const out: { name: string; cr?: number; from?: string }[] = [];
  const seen = new Set<string>();
  (m.match?.names ?? []).forEach((w: string, i: number) => {
    const hits = SRD.filter(([n]) => norm(n).includes(` ${w} `) && !(m.match?.not ?? []).some((x: string) => norm(n).includes(` ${x} `)));
    for (const [n, cr] of hits) if (!seen.has(n)) { seen.add(n); out.push({ name: n, cr }); }
    if (KNOWN[w]) { for (const [n, cr] of KNOWN[w]) if (!seen.has(n)) { seen.add(n); out.push({ name: n, cr, from: "your game" }); } return; }
    if (hits.length) return;
    const title = w.replace(/\b[a-z]/g, (c) => c.toUpperCase());
    if (seen.has(title)) return;
    seen.add(title);
    out.push(i === 0 ? { name: title, cr: m.cr, from: "Looting" } : { name: title });
  });
  return out.sort((a, b) => (a.cr ?? 99) - (b.cr ?? 99));
}

const lines: string[] = [];
lines.push("# Economy and drop chance", "");
lines.push("What a body gives as essences and trophies, by its challenge rating (CR) and the settings' modes. Made by");
lines.push("`npm run balance`.", "");
lines.push(...essenceSection());
lines.push("## Trophies", "");
lines.push("A trophy drops from a body as a plain thing at Beaver's Looting's price. When it first lands in an inventory it is");
lines.push("rolled once: some are **magical**, and only those go into a socket. A power has a price of its own, by what it does,");
lines.push("on top of the plain trophy's; the more the body is worth, the likelier it is magical.", "");
lines.push("- **Flaws first:** 20 % for a flaw; with one, 20 % for another while one more fits (a flaw needs twice its levels: a");
lines.push("  level I trophy has none, II–III one level, IV–V two …). Never one against its own power (no vulnerability to what");
lines.push("  it protects against or deals, no disadvantage on what it gives advantage on), never narrow. Each flaw level takes a");
lines.push("  level off the power's price.");
lines.push(`- **Then magic:** base × the trophy value of the body's CR (Beaver's Looting's price of a trophy of that CR, not`);
lines.push(`  doubled for legendary) / the power's price after its flaws, at most 100 %. Base: ${TROPHY_BASE.group * 100} % for a monster met`);
lines.push(`  in a group, ${TROPHY_BASE.solo * 100} % for one met alone (*solo*: legendary actions or resistance, a lair, or the only one of its`);
lines.push("  kind in the fight; *Met* is how the monster is usually met, used when the trophy doesn't say).");
lines.push("- **The setting \"Magical trophies\":** for the chance only, the power's price counts in full (low), half (normal), a");
lines.push("  quarter (high). Nothing is magical for sure at Normal (this file isn't written if anything is).");
lines.push(`- **CR ${LOW_CR} or less:** the power is weak, level I, 5–20 gp.`);
lines.push("- **Where it goes:** a weapon trophy into a weapon, an armor trophy into armor or a shield, a worn-gear trophy into");
lines.push("  any item with sockets.");
lines.push("- **Monsters:** the SRD's by Beaver's Looting's names. *Looting* marks the CR Looting gives the trophy's own monster");
lines.push("  (not in the SRD); *?* a monster outside the SRD whose CR isn't known here.", "");
lines.push("*Plain trophy:* Looting's price of the plain trophy from that monster (doubled for a legendary one). *Power:* its");
lines.push("level and price, then its price with one flaw level. Each chance cell: magical in all, then *unflawed + flawed*.", "");
lines.push("| Trophy | What it does | Met | Power | Price of the power (one flaw level) | Monster | CR | Plain trophy | Low | Normal | High |");
lines.push("|---|---|---|---|---|---|---|---|---|---|---|");

const forLooting: string[] = [];
/** nothing may be magical for sure at Normal */
const certain: string[] = [];
for (const t of TROPHIES) {
  const moved = MOVED[t.name];
  if (moved) forLooting.push(`- **${t.name}** → **${moved.name}**, CR ${crText(moved.cr)}: ${moved.why}.`);
  const level = trophyLevel(t);
  const solo = soloOf(t, undefined);
  const flawedPrice = level >= 2 ? gp(powerPrice(t, 1)) : "no flaw";
  const does = [t.does, t.gm].filter(Boolean).join(" ").replaceAll("|", "/");
  const head = `**${moved?.name ?? t.name}** (${t.slot}) | ${does} | ${solo ? "solo" : "group"} | ${ROMAN[level]} | ${gp(powerPrice(t))} (${flawedPrice})`;
  const samples = flawSamples(t);
  const mons = monstersOf(t.name);
  if (!mons.length) mons.push({ name: t.monster, cr: t.cr, from: "Looting" });
  mons.forEach((m, i) => {
    const cells = MODES.map(([mode, factor]) => {
      if (m.cr === undefined) return "";
      const c = chances(t, samples, m.cr, solo, factor);
      if (mode === "Normal" && c.plain + c.flawed >= 0.995) certain.push(`${t.name} from ${m.name}`);
      return c.flawed > 0 ? `${pct(c.plain + c.flawed)} *(${pct(c.plain)} + ${pct(c.flawed)})*` : pct(c.plain);
    });
    const crCell = m.cr === undefined ? "?" : `${crText(m.cr)}${m.from ? ` *(${m.from})*` : ""}`;
    const plainCell = m.cr === undefined ? "" : gp(trophyValue(m.cr, t.legendary));
    lines.push(`| ${i === 0 ? head : " | | | | "} | ${m.name} | ${crCell} | ${plainCell} | ${cells.join(" | ")} |`);
  });
}
if (certain.length) throw new Error(`magical for sure at Normal: ${certain.join(", ")}`);
lines.push("", "### For Beaver's Looting", "", "Its next version: the name and CR of these trophies, and on every trophy it drops the body's CR and whether it was met alone (flags.beavers-imbued-gear.cr and .solo; Imbued Gear's API isSolo).", "", ...forLooting, "");
fs.writeFileSync(path.join(ROOT, "ECONOMY.md"), lines.join("\n"));
console.log(`economy: ECONOMY.md (${TROPHIES.length} trophies)`);
