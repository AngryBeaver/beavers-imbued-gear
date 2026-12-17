#!/usr/bin/env node
// README.md as HTML for the description on foundryvtt.com (packages/beavers-imbued-gear/edit).
// Links within the README stay on the page (#anchor, headings get GitHub's ids); pictures and other files of the repo
// point to GitHub; the title (# …) is left out, the package page has its own.
// Usage: node tools/readme-foundry.mjs [--no-copy]   writes dist/foundry-description.html and copies it to the clipboard

import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";
import { fileURLToPath } from "url";
import { markdownToHtml } from "./markdown.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const REPO = "https://github.com/AngryBeaver/beavers-imbued-gear";
const RAW = "https://raw.githubusercontent.com/AngryBeaver/beavers-imbued-gear/main/";
const BLOB = `${REPO}/blob/main/`;
const OUT = path.join(ROOT, "dist", "foundry-description.html");
const isExternal = (url) => /^[a-z]+:/i.test(url);

const result = markdownToHtml(fs.readFileSync(path.join(ROOT, "README.md"), "utf8"), {
  link(url) {
    if (url.startsWith("#")) return { url, external: false };
    const own = url.match(/^(?:\.\/)?README\.md(#.*)?$/i);
    if (own) return { url: own[1] || "#", external: false };
    return { url: isExternal(url) ? url : BLOB + url.replace(/^\.\//, ""), external: true };
  },
  image: (src) => (isExternal(src) ? src : RAW + src.replace(/^\.\//, "")),
  // the title: the package page shows its own
  heading: (level, text, id) => (level > 1 ? `<h${level} id="${id}">${text}</h${level}>` : ""),
});
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, result);
console.log(`written ${path.relative(ROOT, OUT)} (${result.length} characters)`);

if (!process.argv.includes("--no-copy") && process.platform === "win32") {
  execFileSync("powershell", ["-NoProfile", "-Command", `Get-Content -Raw -Encoding utf8 '${OUT}' | Set-Clipboard`]);
  console.log("copied to the clipboard: paste it into the description (source code view) on foundryvtt.com");
}
