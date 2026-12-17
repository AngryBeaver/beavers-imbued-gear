// Markdown → HTML for the module's own documents (README.md for foundryvtt.com, GAME-RULES.md and ESSENCES.md for the
// rules journal of the compendium). Only the Markdown they use: headings, paragraphs, lists, code blocks, tables, links,
// images, bold, italic, code, and HTML written as is (<details>, <img> in a table, comments are left out).
//
// options:
//   link(url)      → { url, external }  where a link goes
//   image(src)     → src                where a picture is loaded from
//   heading(level, text, id) → html | "" a heading (default <hN id>); "" leaves it out
//   anchor(label, url, external) → html  a link (default <a href>)

const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const TAG = /<\/?[a-z][a-z0-9]*(\s[^<>]*)?\/?>/gi;

export function markdownToHtml(markdown, options = {}) {
  const link = options.link ?? ((url) => ({ url, external: /^[a-z]+:/i.test(url) }));
  const image = options.image ?? ((src) => src);
  const heading = options.heading ?? ((level, text, id) => `<h${level} id="${id}">${text}</h${level}>`);
  const anchor = options.anchor ?? ((label, url, external) =>
    `<a href="${escape(url)}"${external ? ` target="_blank" rel="noopener"` : ""}>${label}</a>`);

  function inline(text) {
    const keep = [];
    const hold = (html) => `\u0000${keep.push(html) - 1}\u0000`;
    let s = text.replace(/`([^`]+)`/g, (_, code) => hold(`<code>${escape(code)}</code>`));
    // HTML written as is: an <img> in a table keeps its own src (made a module path)
    s = s.replace(TAG, (tag) => hold(tag.replace(/\ssrc="([^"]+)"/, (_, src) => ` src="${image(src)}"`)));
    s = escape(s);
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, src) => hold(`<img src="${image(src)}" alt="${alt}">`));
    s = s.replace(/\[((?:\u0000\d+\u0000)|[^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
      const target = link(url.replace(/&amp;/g, "&"));
      return hold(anchor(label, target.url, target.external));
    });
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=[\s).,:;!?]|$)/g, "$1<em>$2</em>");
    for (let i = 0; i < 3; i++) s = s.replace(/\u0000(\d+)\u0000/g, (_, n) => keep[Number(n)]);
    return s;
  }

  const slugs = new Map();
  function slug(text) {
    const plain = text.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/`/g, "")
      .toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, "").replace(/ /g, "-");
    const count = slugs.get(plain) ?? 0;
    slugs.set(plain, count + 1);
    return count ? `${plain}-${count}` : plain;
  }

  const indentOf = (line) => line.match(/^ */)[0].length;
  const LIST_ITEM = /^( *)([-*]|\d+\.) +(.*)$/;
  const FENCE = /^ *```/;
  const VIDEO = /^https:\/\/github\.com\/user-attachments\/assets\/\S+$/;
  const HTML_LINE = /^\s*<\/?(details|summary|div|p|br|table|hr)\b/i;
  const isTable = (lines, i) => lines[i].trim().startsWith("|") && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1] || "");

  function blocks(lines) {
    const html = [];
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();
      if (!trimmed || /^<!--.*-->$/.test(trimmed)) {
        i++;
      } else if (HTML_LINE.test(line)) {
        html.push(inline(trimmed));
        i++;
      } else if (FENCE.test(line)) {
        const body = [];
        for (i++; i < lines.length && !FENCE.test(lines[i]); i++) body.push(lines[i]);
        i++;
        html.push(`<pre><code>${escape(body.join("\n"))}</code></pre>`);
      } else if (/^#{1,6} /.test(line)) {
        const [, hashes, text] = line.match(/^(#{1,6}) +(.*)$/);
        const out = heading(hashes.length, inline(text), slug(text), text);
        if (out) html.push(out);
        i++;
      } else if (isTable(lines, i)) {
        const cells = (row) => row.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
        const head = cells(line);
        const rows = [];
        for (i += 2; i < lines.length && lines[i].trim().startsWith("|"); i++) rows.push(cells(lines[i]));
        html.push(
          "<table>\n<thead><tr>" + head.map((c) => `<th>${inline(c)}</th>`).join("") + "</tr></thead>\n<tbody>\n" +
            rows.map((r) => "<tr>" + r.map((c) => `<td>${inline(c)}</td>`).join("") + "</tr>").join("\n") +
            "\n</tbody>\n</table>",
        );
      } else if (LIST_ITEM.test(line)) {
        const end = listEnd(lines, i);
        html.push(list(lines.slice(i, end)));
        i = end;
      } else if (VIDEO.test(trimmed)) {
        html.push(`<p><video src="${trimmed}" controls muted style="max-width: 100%"></video></p>`);
        i++;
      } else {
        const text = [];
        for (; i < lines.length && lines[i].trim() && !FENCE.test(lines[i]) && !/^#{1,6} /.test(lines[i])
          && !LIST_ITEM.test(lines[i]) && !HTML_LINE.test(lines[i]) && !(text.length && isTable(lines, i)); i++) {
          text.push(lines[i].trim());
        }
        html.push(`<p>${inline(text.join(" "))}</p>`);
      }
    }
    return html.join("\n");
  }

  function listEnd(lines, start) {
    const base = indentOf(lines[start]);
    let i = start + 1;
    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim()) {
        const next = lines.slice(i + 1).find((l) => l.trim());
        if (next === undefined || (indentOf(next) <= base && !LIST_ITEM.test(next)) || indentOf(next) < base) break;
        i++;
      } else if (indentOf(line) > base || (LIST_ITEM.test(line) && indentOf(line) === base)) {
        i++;
      } else {
        break;
      }
    }
    while (i > start && !lines[i - 1].trim()) i--;
    return i;
  }

  function list(lines) {
    const base = indentOf(lines[0]);
    const ordered = /^\d+\./.test(lines[0].trim());
    const items = [];
    for (const line of lines) {
      const m = line.match(LIST_ITEM);
      if (m && m[1].length === base) items.push([m[3]]);
      else items[items.length - 1].push(line);
    }
    const html = items.map(([first, ...rest]) => {
      const text = [first];
      let k = 0;
      for (; k < rest.length && rest[k].trim() && !LIST_ITEM.test(rest[k]) && !FENCE.test(rest[k])
        && !/^ *!\[/.test(rest[k]) && !VIDEO.test(rest[k].trim()); k++) text.push(rest[k].trim());
      const sub = rest.slice(k);
      const subIndent = Math.min(...sub.filter((l) => l.trim()).map(indentOf));
      const inner = sub.length ? blocks(sub.map((l) => l.slice(Math.min(subIndent, indentOf(l))))) : "";
      return `<li>${inline(text.join(" "))}${inner ? "\n" + inner + "\n" : ""}</li>`;
    });
    const tag = ordered ? "ol" : "ul";
    return `<${tag}>\n${html.join("\n")}\n</${tag}>`;
  }

  return blocks(markdown.replace(/\r\n/g, "\n").split("\n")) + "\n";
}

/** GitHub's id of a heading (the anchors of the Markdown's own links) */
export function headingSlug(text) {
  return text.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/`/g, "")
    .toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, "").replace(/ /g, "-");
}
