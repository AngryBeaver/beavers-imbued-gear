// A socket drawn as a ring (the sheets, the inventory, the crafting window's pick of item and socket)

import type { Socket, Tier } from "./catalogue.ts";
import { MODULE, flawBadges, pieceOf } from "./dnd5e.ts";

export const TIER_LABEL: Record<Tier, string> = { faint: "Faint", strong: "Strong", mythic: "Mythic" };
export const FITS: Record<Tier, string> = { faint: "fits level II or lower", strong: "fits level V or lower", mythic: "fits any level" };

export function escape(text: string): string {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** one socket as a ring: empty in its tier's colour, filled with the essence or trophy; dim: a spent one-use trophy */
export function ring(s: Socket, extra = "", index?: number, dim = false): string {
  const at = index === undefined ? "" : ` data-socket="${index}"`;
  const piece = pieceOf(s.essence);
  if (piece) {
    const tip = `${piece.name} (${TIER_LABEL[s.tier]} socket, worth ${piece.worth})${dim ? ", dim" : ""}: ${piece.describe}`;
    const cls = `${piece.trophy ? " trophy" : ""}${dim ? " dim" : ""}${piece.flaws.length ? " flawed" : ""}`;
    // 1.4.0: a flaw is a condition on the piece, a small icon on it
    return `<span class="${MODULE}-socket filled ${s.tier}${cls} ${extra}"${at} data-tooltip="${escape(tip)}"><img src="${escape(piece.img)}" alt="">${flawBadges(piece.flaws, "on-ring")}</span>`;
  }
  return `<span class="${MODULE}-socket empty ${s.tier} ${extra}"${at} data-tooltip="${TIER_LABEL[s.tier]} socket, empty: ${FITS[s.tier]}"></span>`;
}
