import { fileUrl } from "./http.js";
import { renderTex } from "./tex.js";

const CODE_MARK = "\u0001";
const MATH_MARK = "\u0002";

function isLikelyTex(value) {
  const text = String(value ?? "").trim();
  if (!text) return false;
  if (text.length > 600) return false;
  if (/\s/.test(text)) return /\\/.test(text);
  if (text.length > 80) return false;
  if (/[A-Za-z]/.test(text)) return true;
  return /[\\^_{}]/.test(text) || /[α-ωΑ-Ω∑∫√≤≥≠≈∞∂∇]/.test(text);
}

function renderInlineMath(value) {
  const tex = String(value ?? "").trim();
  return `<span class="pf-math-inline">${renderTex(tex)}</span>`;
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeAttr(value) {
  return escapeHtml(value).replace(/`/g, "&#96;");
}

function decodeEntities(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function posixJoin(base, target) {
  const parts = String(base || "")
    .split("/")
    .filter(Boolean);
  for (const part of String(target).split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") parts.pop();
    else parts.push(part);
  }
  return parts.join("/");
}

function isExternal(url) {
  return /^(?:https?:|data:|mailto:|tel:|file:)/i.test(url) || url.startsWith("//");
}

function safeHref(url) {
  const value = String(url ?? "").trim();
  if (!value) return "#";
  if (/^(?:javascript|vbscript):/i.test(value)) return "#";
  return value;
}

function resolveAsset(src, baseDir, area = "") {
  const raw = decodeEntities(String(src ?? "").trim());
  if (!raw) return "";
  if (isExternal(raw)) return raw;
  if (raw.startsWith("/")) return fileUrl(raw.replace(/^\/+/, ""), false, area);
  return fileUrl(posixJoin(baseDir, raw), false, area);
}

function inline(text, baseDir, area = "") {
  const maths = [];
  let raw = String(text ?? "");
  raw = raw.replace(/\\\(([\s\S]+?)\\\)/g, (_match, tex) => {
    maths.push(tex);
    return `${MATH_MARK}${maths.length - 1}${MATH_MARK}`;
  });
  raw = raw.replace(/\$([^$\n]+?)\$/g, (match, tex) => {
    if (!isLikelyTex(tex)) return match;
    maths.push(tex);
    return `${MATH_MARK}${maths.length - 1}${MATH_MARK}`;
  });
  let value = escapeHtml(raw);
  const codes = [];
  value = value.replace(/`([^`]+)`/g, (_match, code) => {
    codes.push(code);
    return `${CODE_MARK}${codes.length - 1}${CODE_MARK}`;
  });
  value = value.replace(
    /!\[([^\]]*)\]\(([^)\s]+)\)/g,
    (_match, alt, src) =>
      `<img src="${escapeAttr(resolveAsset(src, baseDir, area))}" alt="${alt}" loading="lazy" decoding="async" />`,
  );
  value = value.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_match, label, href) => {
    const resolved = isExternal(href) || href.startsWith("#") ? href : fileUrl(posixJoin(baseDir, href), false, area);
    const target = isExternal(resolved) ? ' target="_blank" rel="noreferrer"' : "";
    return `<a href="${escapeAttr(safeHref(resolved))}"${target}>${label}</a>`;
  });
  value = value.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
  value = value.replace(/__([^_\n]+)__/g, "<strong>$1</strong>");
  value = value.replace(/~~([^~\n]+)~~/g, "<del>$1</del>");
  value = value.replace(/==([^=\n]+)==/g, '<mark class="pf-mark">$1</mark>');
  value = value.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
  value = value.replace(/\[( |x|X)\]\s*/g, (_match, mark) => {
    const checked = mark.toLowerCase() === "x";
    return `<span class="pf-task ${checked ? "is-done" : ""}" role="img" aria-label="${checked ? "已完成" : "未完成"}">${checked ? "☑" : "☐"}</span>`;
  });
  value = value.replace(new RegExp(`${CODE_MARK}(\\d+)${CODE_MARK}`, "g"), (_match, index) => {
    const code = codes[Number(index)] ?? "";
    return `<code>${code}</code>`;
  });
  value = value.replace(new RegExp(`${MATH_MARK}(\\d+)${MATH_MARK}`, "g"), (_match, index) => {
    const tex = maths[Number(index)] ?? "";
    return renderInlineMath(tex);
  });
  return value;
}

function isTableSeparator(line) {
  return /^\s*\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(line);
}

function splitRow(line) {
  let text = line.trim();
  if (text.startsWith("|")) text = text.slice(1);
  if (text.endsWith("|")) text = text.slice(0, -1);
  return text.split("|").map((cell) => cell.trim());
}

function renderTable(lines, start, baseDir, area = "") {
  const header = splitRow(lines[start]);
  const aligns = splitRow(lines[start + 1]).map((cell) => {
    const left = cell.startsWith(":");
    const right = cell.endsWith(":");
    if (left && right) return "center";
    if (right) return "right";
    if (left) return "left";
    return "";
  });
  const rows = [];
  let i = start + 2;
  while (i < lines.length && lines[i].includes("|") && lines[i].trim()) {
    rows.push(splitRow(lines[i]));
    i += 1;
  }
  const headHtml = header
    .map((cell, index) => {
      const align = aligns[index] ? ` style="text-align:${aligns[index]}"` : "";
      return `<th${align}>${inline(cell, baseDir, area)}</th>`;
    })
    .join("");
  const bodyHtml = rows
    .map((row) => {
      const cells = header
        .map((_cell, index) => {
          const align = aligns[index] ? ` style="text-align:${aligns[index]}"` : "";
          return `<td${align}>${inline(row[index] ?? "", baseDir, area)}</td>`;
        })
        .join("");
      return `<tr>${cells}</tr>`;
    })
    .join("");
  return {
    html: `<div class="pf-table-wrap"><table><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table></div>`,
    next: i,
  };
}

function startsBlock(line, nextLine) {
  if (/^```/.test(line)) return true;
  if (/^#{1,6}\s+/.test(line)) return true;
  if (/^>\s?/.test(line)) return true;
  if (/^\s*(?:[-*+]|\d+\.)\s+/.test(line)) return true;
  if (/^\s*(?:\*\s*){3,}$/.test(line) || /^\s*(?:-\s*){3,}$/.test(line) || /^\s*(?:_\s*){3,}$/.test(line)) return true;
  if (line.includes("|") && nextLine && isTableSeparator(nextLine)) return true;
  return false;
}

function renderMarkdownInner(markdown, baseDir = "", area = "") {
  const lines = String(markdown ?? "")
    .replace(/\r\n?/g, "\n")
    .split("\n");
  const out = [];
  const headingSeen = new Map();
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
      continue;
    }
    if (/^```/.test(line)) {
      const language = line.replace(/^```/, "").trim();
      i += 1;
      const buffer = [];
      while (i < lines.length && !/^```/.test(lines[i])) {
        buffer.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      out.push(
        `<pre class="pf-code"><code${language ? ` class="language-${escapeAttr(language)}"` : ""}>${escapeHtml(buffer.join("\n"))}</code></pre>`,
      );
      continue;
    }
    const trimmedLine = line.trim();
    const mathOpen = trimmedLine.startsWith("$$") ? "$$" : trimmedLine.startsWith("\\[") ? "\\]" : null;
    if (mathOpen) {
      let body = "";
      if (trimmedLine.length > 2 && trimmedLine.endsWith(mathOpen)) {
        body = trimmedLine.slice(2, -2);
        i += 1;
      } else {
        const parts = [trimmedLine.slice(2)];
        i += 1;
        while (i < lines.length && lines[i].trim() !== mathOpen) {
          parts.push(lines[i]);
          i += 1;
        }
        if (i < lines.length) i += 1;
        body = parts.join("\n");
      }
      out.push(`<div class="pf-math-block" role="math">${renderTex(body, { display: true })}</div>`);
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      const base = slugify(heading[2]);
      const count = headingSeen.get(base) ?? 0;
      headingSeen.set(base, count + 1);
      const id = count === 0 ? base : `${base}-${count}`;
      out.push(`<h${level} id="${escapeAttr(id)}">${inline(heading[2], baseDir, area)}</h${level}>`);
      i += 1;
      continue;
    }
    if (/^\s*(?:\*\s*){3,}$/.test(line) || /^\s*(?:-\s*){3,}$/.test(line) || /^\s*(?:_\s*){3,}$/.test(line)) {
      out.push("<hr />");
      i += 1;
      continue;
    }
    if (/^>\s?/.test(line)) {
      const buffer = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        buffer.push(lines[i].replace(/^>\s?/, ""));
        i += 1;
      }
      out.push(`<blockquote>${buffer.map((item) => `<p>${inline(item, baseDir, area)}</p>`).join("")}</blockquote>`);
      continue;
    }
    if (line.includes("|") && isTableSeparator(lines[i + 1] ?? "")) {
      const table = renderTable(lines, i, baseDir, area);
      out.push(table.html);
      i = table.next;
      continue;
    }
    if (/^\s*(?:[-*+]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\.\s+/.test(line);
      const items = [];
      while (i < lines.length && /^\s*(?:[-*+]|\d+\.)\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*(?:[-*+]|\d+\.)\s+/, ""));
        i += 1;
      }
      const body = items.map((item) => `<li>${inline(item, baseDir, area)}</li>`).join("");
      out.push(ordered ? `<ol>${body}</ol>` : `<ul>${body}</ul>`);
      continue;
    }
    const paragraph = [line];
    i += 1;
    while (i < lines.length && lines[i].trim() && !startsBlock(lines[i], lines[i + 1])) {
      paragraph.push(lines[i]);
      i += 1;
    }
    out.push(`<p>${paragraph.map((item) => inline(item, baseDir, area)).join("<br />")}</p>`);
  }
  return out.join("\n");
}

/**
 * Markdown 渲染的最后一道兜底：任何异常都退回转义后的纯文本，
 * 不让一篇格式异常的内容把整个页面渲染打挂。
 */
export function renderMarkdown(markdown, baseDir = "", area = "") {
  try {
    return renderMarkdownInner(markdown, baseDir, area);
  } catch (error) {
    const message = error?.message || String(error);
    return `<pre class="pf-md-fallback" title="${escapeAttr(message)}">${escapeHtml(markdown ?? "")}</pre>`;
  }
}

export function stripFrontmatter(text) {
  const raw = String(text ?? "").replace(/^\uFEFF/, "");
  if (!raw.startsWith("---\n") && !raw.startsWith("---\r\n")) return raw;
  const normalized = raw.replace(/\r\n?/g, "\n");
  const end = normalized.indexOf("\n---\n", 4);
  if (end === -1) return raw;
  return normalized.slice(end + 5).replace(/^\n/, "");
}

function plainInline(text) {
  return String(text ?? "")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_~`#>]/g, "")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function slugify(text) {
  const value = plainInline(text)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  return value || "section";
}

export function extractHeadings(markdown) {
  const lines = String(markdown ?? "").replace(/\r\n?/g, "\n").split("\n");
  const headings = [];
  const seen = new Map();
  let inFence = false;
  for (const line of lines) {
    if (/^```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = line.match(/^(#{1,4})\s+(.*)$/);
    if (!match) continue;
    const text = plainInline(match[2]);
    if (!text) continue;
    const base = slugify(text);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    headings.push({
      level: match[1].length,
      text,
      id: count === 0 ? base : `${base}-${count}`,
    });
  }
  return headings;
}

/**
 * Split a document's leading H1 title from its body.
 * Only inspects the title zone: the first 3 non-empty lines, stopping at
 * any H2+ heading or code fence so section headings are never touched.
 */
export function splitLeadingTitle(content) {
  const original = String(content ?? "");
  const lines = original.replace(/\r\n?/g, "\n").split("\n");
  let nonEmpty = 0;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (!line.trim()) continue;
    if (/^\s{0,3}(?:```|~~~)/.test(line)) break;
    const h1 = line.match(/^\s{0,3}#\s+(.*?)\s*#*\s*$/);
    if (h1) {
      const title = h1[1].trim();
      if (!title) break;
      const rest = [...lines.slice(0, index), ...lines.slice(index + 1)]
        .join("\n")
        .replace(/^\s*\n+/, "");
      return { title, content: rest };
    }
    if (/^\s{0,3}#{2,6}\s+/.test(line)) break;
    nonEmpty += 1;
    if (nonEmpty >= 3) break;
  }
  return { title: "", content: original };
}

export function plainText(markdown, max = 160) {
  const text = String(markdown ?? "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_~`|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}
