#!/usr/bin/env node
// Paints the essence icons from the grey orbs (images/orb-1.png … orb-8.png, painted in GIMP):
//   - the orb of the essence's level, coloured by a gradient map (black → deep shade, mid grey → the colour, white →
//     white-hot), the colour of the essence kind
//   - a mark in the lower right corner for what the essence fits: a sword (weapon), a shield (armor), a ring (gear)
// Writes icons/essences/<kind>-<level>.webp (256 × 256); tools/generate.ts puts them on the essence items.
// A missing orb falls back to the next lower one, so the icons can be made while not all orbs are painted.
// Usage: node tools/icons.ts

import fs from "fs";
import path from "path";
import sharp from "sharp";
import { fileURLToPath } from "url";
import { KINDS, levelOf, worthOf } from "../src/catalogue.ts";
import type { EssenceKind, Slot } from "../src/catalogue.ts";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const ORBS = path.join(ROOT, "images");
const OUT = path.join(ROOT, "icons", "essences");
const SIZE = 256;

/** the file of an essence's icon, relative to the module folder */
export const iconFile = (kind: string, level: number) => `icons/essences/${kind}-${level}.webp`;

/* ---------------------------------------------------------------- */
/*  Colours                                                           */
/* ---------------------------------------------------------------- */

/**
 * one colour (its own deep shade on the dark side, white-hot in the core) or three: [the dark side, the body, the glow
 * towards the core], e.g. a storm-blue shadow with a yellow body for lightning
 */
export type Palette = string | [string, string, string];

const DAMAGE: Record<string, Palette> = {
  fire: "#ff6a00", cold: "#5cc8ff", thunder: "#3d5cff", acid: "#8cff1a", poison: "#2fa84f",
  necrotic: "#6b2fa8", psychic: "#ff4dc4", bludgeoning: "#b0875a",
  force: ["#5a0a80", "#d23cff", "#9fe0ff"], // magenta with a light blue glow
  lightning: ["#3a1a7a", "#a0e0ff", "#ffffff"], // violet + electric
  radiant: ["#a05a00", "#ffd56a", "#fffef0"], // warm gold
  piercing: ["#101818", "#5a8a8a", "#d8f0f0"], // gunmetal + teal
  slashing: ["#3a0010", "#e02050", "#ffd0d8"], // crimson
};
const ABILITY: Record<string, Palette> = {
  str: "#d63a2f", dex: "#2fb86a", con: "#f08a24", int: "#2f86d6", wis: "#9b4fd6", cha: "#f2c80f",
};
/** dnd5e: the ability of each skill */
const SKILL_ABILITY: Record<string, string> = {
  acr: "dex", ani: "wis", arc: "int", ath: "str", dec: "cha", his: "int", ins: "wis", itm: "cha", inv: "int",
  med: "wis", nat: "int", prc: "wis", prf: "cha", per: "cha", rel: "int", slt: "dex", ste: "dex", sur: "wis",
};
const OTHER: Record<string, Palette> = {
  might: "#e0202e",
  edge: ["#1a1a22", "#c08a30", "#ffe8b0"], // dark steel + amber
  honed: ["#18181e", "#d8dce6", "#ffffff"], // silver, dark shadow
  warding: "#3a7bd5", blur: "#8a96a8",
  resolve: "#f2b630", spellstrike: "#7a5cff", spellbind: "#b84dff", vitality: "#e8304f", renewal: "#3ddc84",
  swiftness: "#5ee0ff", spellslot: "#4a3aff", darkvision: "#4a3a8a", tremorsense: "#8a6a3a", blindsight: "#d8e6f0",
  focus: ["#1a0a4a", "#7a5cff", "#ff9cf0"], missileward: "#6a8aa8", spellward: "#5a4ad6", swimming: "#1a9ab8",
  climbing: "#7a8a2a", alertness: "#ffd02a", truesight: ["#0a3a2a", "#2fe0a0", "#f0fff8"], vicious: ["#200808", "#8a1a1a", "#ffb060"],
};

export function colorOf(kind: EssenceKind): Palette {
  const id = kind.id;
  // Deflection is Warding for worn gear: the same colour, the ring mark tells them apart
  if (id === "deflection") return OTHER.warding;
  if (OTHER[id]) return OTHER[id];
  if (DAMAGE[id]) return DAMAGE[id];
  if (id.startsWith("ward-")) return DAMAGE[id.slice(5)] ?? "#888888";
  // 1.3.0: a resistance in the colour of its type, an ability score in its ability's
  if (id.startsWith("resist-")) return DAMAGE[id.slice(7)] ?? "#888888";
  if (id.startsWith("bound-resist-")) return DAMAGE[id.slice(13)] ?? "#888888";
  // 1.4.0: an immunity in the colour of its type
  if (id.startsWith("immune-")) return DAMAGE[id.slice(7)] ?? "#888888";
  if (id.startsWith("bound-immune-")) return DAMAGE[id.slice(13)] ?? "#888888";
  if (id.startsWith("score-")) return ABILITY[id.slice(6)] ?? "#888888";
  if (id.startsWith("ability-")) return ABILITY[id.slice(8)] ?? "#888888";
  if (id.startsWith("skill-")) return ABILITY[SKILL_ABILITY[id.slice(6)]] ?? "#888888";
  return "#888888";
}

type RGB = [number, number, number];
const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
const mix = (a: RGB, b: RGB, t: number): RGB => a.map((v, i) => v + (b[i] - v) * t) as RGB;

const BLACK: RGB = [0, 0, 0];
const WHITE: RGB = [255, 255, 255];

/** the gradient map of a palette: 256 entries from black-ish to white-hot */
export function gradient(palette: Palette): RGB[] {
  const [dark, body, glow] = typeof palette === "string"
    ? [mix(BLACK, hex(palette), 0.55), hex(palette), mix(hex(palette), WHITE, 0.55)]
    : palette.map(hex);
  const stops: [number, RGB][] = [
    [0, mix(BLACK, dark, 0.15)],
    [0.35, dark],
    [0.65, body],
    [0.88, glow],
    [1, mix(glow, WHITE, 0.7)],
  ];
  return Array.from({ length: 256 }, (_, v) => {
    const t = v / 255;
    const i = stops.findIndex(([at]) => at >= t);
    if (i <= 0) return stops[0][1];
    const [a, ca] = stops[i - 1];
    const [b, cb] = stops[i];
    return mix(ca, cb, (t - a) / (b - a));
  });
}

/* ---------------------------------------------------------------- */
/*  Marks                                                             */
/* ---------------------------------------------------------------- */

// drawn in a 100 × 100 box: white with a dark outline, so they read on every colour
const STYLE = `fill="#ffffff" stroke="#141414" stroke-width="5" stroke-linejoin="round" paint-order="stroke"`;
const MARK: Record<Slot, string> = {
  weapon: `<g transform="rotate(45 50 50)" ${STYLE}>
    <path d="M50 2 L57 14 L57 64 L43 64 L43 14 Z"/>
    <rect x="28" y="64" width="44" height="8" rx="3"/>
    <rect x="45" y="72" width="10" height="16"/>
    <circle cx="50" cy="92" r="6"/>
  </g>`,
  armor: `<path ${STYLE} d="M50 6 L88 19 L88 47 C88 72 70 86 50 95 C30 86 12 72 12 47 L12 19 Z"/>`,
  gear: `<circle cx="50" cy="60" r="27" fill="none" stroke="#141414" stroke-width="17"/>
    <circle cx="50" cy="60" r="27" fill="none" stroke="#ffffff" stroke-width="9"/>
    <path ${STYLE} d="M50 8 L64 24 L50 40 L36 24 Z"/>`,
};

/** the mark as an overlay of the orb's size, in the lower right corner */
function markSvg(slot: Slot, size: number): Buffer {
  const box = size * 0.3;
  const at = size - box - size * 0.02;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
    <g transform="translate(${at} ${at}) scale(${box / 100})">${MARK[slot]}</g></svg>`);
}

/* ---------------------------------------------------------------- */
/*  Orbs                                                              */
/* ---------------------------------------------------------------- */

/** which orb an essence shows: by its worth, the orb of the level worth as much (a plain level n is orb n; Edge +1 I,
 *  Might +1 II, Missile Ward I II) */
function orbOf(kind: EssenceKind, level: number): number {
  return levelOf(worthOf(kind, level));
}

const orbCache = new Map<number, { data: Buffer; width: number; height: number } | null>();
async function orb(n: number) {
  for (let i = n; i >= 1; i--) {
    if (orbCache.has(i)) {
      const hit = orbCache.get(i);
      if (hit) return hit;
      continue;
    }
    const file = path.join(ORBS, `orb-${i}.png`);
    if (!fs.existsSync(file)) {
      orbCache.set(i, null);
      continue;
    }
    // read as RGBA (a grey PNG or one saved in RGB alike), kept as brightness and alpha, 2 bytes a pixel
    const { data: raw, info } = await sharp(file).ensureAlpha().toColourspace("srgb").raw().toBuffer({ resolveWithObject: true });
    if (info.channels !== 4) throw new Error(`${file}: expected 4 channels, got ${info.channels}`);
    const data = Buffer.alloc(info.width * info.height * 2);
    for (let p = 0; p < info.width * info.height; p++) {
      data[p * 2] = Math.round(0.299 * raw[p * 4] + 0.587 * raw[p * 4 + 1] + 0.114 * raw[p * 4 + 2]);
      data[p * 2 + 1] = raw[p * 4 + 3];
    }
    const loaded = { data, width: info.width, height: info.height };
    orbCache.set(i, loaded);
    return loaded;
  }
  throw new Error(`no orb image for level ${n} or below in ${ORBS}`);
}

/** an icon: orb n in the colours of the palette, with the mark of the slot (webp, SIZE × SIZE) */
export async function renderIcon(palette: Palette, slot: Slot, n: number): Promise<Buffer> {
  const src = await orb(n);
  const map = gradient(palette);
  const rgba = Buffer.alloc(src.width * src.height * 4);
  for (let p = 0; p < src.width * src.height; p++) {
    const [r, g, b] = map[src.data[p * 2]];
    rgba[p * 4] = r;
    rgba[p * 4 + 1] = g;
    rgba[p * 4 + 2] = b;
    rgba[p * 4 + 3] = src.data[p * 2 + 1];
  }
  const coloured = await sharp(rgba, { raw: { width: src.width, height: src.height, channels: 4 } })
    .composite([{ input: markSvg(slot, src.width) }])
    .png()
    .toBuffer();
  return sharp(coloured).resize(SIZE, SIZE).webp({ quality: 85, alphaQuality: 90 }).toBuffer();
}

async function paint(kind: EssenceKind, level: number) {
  fs.writeFileSync(path.join(ROOT, iconFile(kind.id, level)), await renderIcon(colorOf(kind), kind.slot, orbOf(kind, level)));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  let n = 0;
  for (const kind of KINDS) for (const level of kind.levels) {
    await paint(kind, level);
    n++;
  }
  const bytes = fs.readdirSync(OUT).reduce((s, f) => s + fs.statSync(path.join(OUT, f)).size, 0);
  console.log(`icons: ${n} essences, ${(bytes / 1024 / 1024).toFixed(1)} MB in ${path.relative(ROOT, OUT)}`);
}
