// A socket drawn as a ring (the sheets, the inventory, the crafting window's pick of item and socket)

import { essenceName, kindOf, worthOf } from "./catalogue.ts";
import type { Socket, Tier } from "./catalogue.ts";
import { MODULE, essenceIcon } from "./dnd5e.ts";

export const TIER_LABEL: Record<Tier, string> = { faint: "Faint", strong: "Strong", mythic: "Mythic" };
export const FITS: Record<Tier, string> = { faint: "fits level II or lower", strong: "fits level V or lower", mythic: "fits any level" };

export function escape(text: string): string {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** one socket as a ring: empty in its tier's colour, filled with the essence */
export function ring(s: Socket, extra = "", index?: number): string {
  const at = index === undefined ? "" : ` data-socket="${index}"`;
  const kind = s.essence ? kindOf(s.essence.kind) : undefined;
  if (kind) {
    const worth = worthOf(kind, s.essence!.level);
    const tip = `${essenceName(kind, s.essence!.level)} (${TIER_LABEL[s.tier]} socket, worth ${worth}): ${kind.describe(s.essence!.level)}`;
    const img = essenceIcon(kind, s.essence!.level);
    return `<span class="${MODULE}-socket filled ${s.tier} ${extra}"${at} data-tooltip="${escape(tip)}"><img src="${escape(img)}" alt=""></span>`;
  }
  return `<span class="${MODULE}-socket empty ${s.tier} ${extra}"${at} data-tooltip="${TIER_LABEL[s.tier]} socket, empty: ${FITS[s.tier]}"></span>`;
}
