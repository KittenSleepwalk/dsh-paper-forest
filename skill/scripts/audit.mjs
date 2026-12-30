#!/usr/bin/env node
/**
 * paper2forest 交付质量审查（audit）
 *
 * 在把 source/<stem>.md 与 source/<stem>_zh.md 交付进论文库之前运行。
 * 与 validate.mjs / mdcheck.mjs 互补：validate 验森林结构，audit 验源 Markdown 本身。
 *
 * 用法：
 *   node audit.mjs --en <paper.md> [--zh <paper_zh.md>] --pdf <source.pdf> --pages-read <N>
 *                  [--images <images dir>] [--baseline <json>] [--reset-baseline]
 *                  [--no-pdf] [--allow-missing-zh] [--json] [--report <json>]
 *
 * 退出码：0 = 全部 fail 级检查通过；1 = 有 fail 级检查未通过；2 = 参数/文件错误。
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const IMG_EXT = /\.(png|jpe?g|gif|webp|svg|bmp)$/i;
const BASELINE_KEYS = [
  "figureImages",
  "figures",
  "tables",
  "tableRows",
  "displayFormulas",
  "numberedEquations",
  "references",
  "images",
];

function parseArgs(argv) {
  const out = { _: [] };
  const flags = new Set(["json", "reset-baseline", "write-baseline", "no-pdf", "allow-missing-zh", "help"]);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--")) {
      out._.push(a);
      continue;
    }
    const key = a.slice(2);
    if (flags.has(key)) {
      out[key] = true;
    } else {
      out[key] = argv[++i] ?? "";
    }
  }
  return out;
}

function readText(path) {
  return readFileSync(path, "utf8").replace(/^\uFEFF/, "");
}

function nonWs(s) {
  return s.replace(/\s+/g, "").length;
}

function cjkCount(s) {
  return (s.match(/[\u4e00-\u9fff]/g) || []).length;
}

function lineSnippet(line, max = 130) {
  const t = line.trim();
  return t.length > max ? t.slice(0, max) + "…" : t;
}

function isDirectory(path) {
  try {
    return statSync(path).isDirectory();
  } catch {
    return false;
  }
}

function listImages(dir) {
  const out = [];
  if (!isDirectory(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listImages(full));
    else if (IMG_EXT.test(entry.name)) out.push(full);
  }
  return out;
}

// ---------- PDF facts ----------
/** 读取运行时配置（mineru-env.json）里的 venv python；配置不可读时返回空数组回退系统 python。 */
function configuredVenvPythons() {
  const out = [];
  const home = process.env.USERPROFILE || process.env.HOME || "";
  const expand = (value) => value.replace(/^~(?=$|[\\/])/, home || "~");
  const dshHome = process.env.DSH_HOME || join(home || ".", ".dsh");
  const file = process.env.MINERU_CONFIG
    ? expand(process.env.MINERU_CONFIG)
    : join(dshHome, "paper-forest", "mineru-env.json");
  try {
    if (!existsSync(file)) return out;
    const cfg = JSON.parse(readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
    const python = cfg?.environments?.venv_python;
    if (typeof python === "string" && python.trim()) out.push(expand(python.trim()));
  } catch {
    // 配置不可读时静默回退到系统 python
  }
  return out;
}

function loadPdfFacts(pdfPath) {
  const script = join(HERE, "pdf_facts.py");
  if (!existsSync(script)) return { facts: null, error: `缺少 ${script}` };
  const pythons = [];
  if (process.env.PDF_PYTHON) pythons.push(process.env.PDF_PYTHON);
  pythons.push(...configuredVenvPythons());
  pythons.push("python", "python3", "py");
  let last = "";
  for (const py of pythons) {
    if (!py) continue;
    try {
      const stdout = execFileSync(py, [script, pdfPath], {
        encoding: "utf8",
        timeout: 120000,
        windowsHide: true,
        maxBuffer: 8 * 1024 * 1024,
      });
      const lines = String(stdout).trim().split(/\r?\n/).filter(Boolean);
      const data = JSON.parse(lines[lines.length - 1] ?? "{}");
      if (data && data.ok) return { facts: data, error: "" };
      last = data?.error || "pdf_facts 返回 ok:false";
    } catch (error) {
      last = error instanceof Error ? error.message : String(error);
    }
  }
  return { facts: null, error: `无法读取 PDF（需要 python + pymupdf）：${last}` };
}

// ---------- markdown helpers ----------
function scanFor(text, regex) {
  const hits = [];
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    if (regex.test(lines[i])) hits.push(`第 ${i + 1} 行：${lineSnippet(lines[i])}`);
  }
  return hits;
}

function extractImageRefs(text) {
  const refs = [];
  const lines = text.split(/\r?\n/);
  const md = /!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  const html = /<img[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let m;
    md.lastIndex = 0;
    while ((m = md.exec(line))) refs.push({ path: m[1], line: i + 1 });
    html.lastIndex = 0;
    while ((m = html.exec(line))) refs.push({ path: m[1], line: i + 1 });
  }
  return refs;
}

function resolveImagePath(refPath, mdDir, imagesDir) {
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(refPath) || /^data:/i.test(refPath)) return null;
  const clean = refPath.replace(/\\/g, "/");
  if (clean.startsWith("images/")) return join(imagesDir, clean.slice("images/".length));
  if (clean.startsWith("./images/")) return join(imagesDir, clean.slice("./images/".length));
  return resolve(mdDir, clean);
}

function captionAfter(lines, idx) {
  const rem = lines[idx].replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/<img[^>]*>/gi, "").trim();
  if (rem) return { line: idx + 1, text: rem };
  for (let j = idx + 1; j < Math.min(lines.length, idx + 4); j++) {
    const t = lines[j].trim();
    if (t) return { line: j + 1, text: t };
  }
  return null;
}

// Caption labels may be wrapped in Markdown emphasis or list markers. Keep the
// grammar per language/kind: a Table label must not satisfy an image caption.
function normalizeCaptionText(text) {
  return String(text ?? "")
    .trim()
    .replace(/^>\s*/, "")
    .replace(/^[-+*]\s+/, "")
    .replace(/[*_`]/g, "");
}

const CAPTION_PATTERNS = {
  en: {
    figure: /^(?:Figure|Fig\.?)\s*(\d+)(?![0-9A-Za-z])/i,
    table: /^Table\s*(\d+)(?![0-9A-Za-z])/i,
  },
  zh: {
    figure: /^图\s*(\d+)(?![0-9A-Za-z])/,
    table: /^表\s*(\d+)(?![0-9A-Za-z])/,
  },
};

function captionNumber(text, kind, lang) {
  const m = CAPTION_PATTERNS[lang][kind].exec(normalizeCaptionText(text));
  return m ? Number(m[1]) : null;
}

function hasCaption(text, kind, lang) {
  return captionNumber(text, kind, lang) !== null;
}

function parseTables(text) {
  const lines = text.split(/\r?\n/);
  const tables = [];
  for (let i = 0; i < lines.length; i++) {
    if (!/^\s*\|/.test(lines[i])) continue;
    const sep = lines[i + 1] ?? "";
    if (!sep.includes("|") || !/^\s*\|[\s:|-]*-{3,}/.test(sep) && !/^\s*\|?[\s:|-]*-{3,}[\s:|-]*$/.test(sep)) continue;
    if (!/^\s*\|?[\s:|-]*-{3,}/.test(sep)) continue;
    let rows = 0;
    let j = i + 2;
    while (j < lines.length && /^\s*\|/.test(lines[j])) {
      rows++;
      j++;
    }
    let caption = null;
    for (let k = i - 1; k >= Math.max(0, i - 3); k--) {
      const t = lines[k].trim();
      if (!t) continue;
      caption = { line: k + 1, text: t };
      break;
    }
    const headerCells = splitRow(lines[i]);
    tables.push({
      startLine: i + 1,
      endLine: j,
      cols: headerCells.length,
      rows,
      caption,
    });
    i = j - 1;
  }
  return tables;
}

function splitRow(line) {
  const t = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return t.split(/(?<!\\)\|/).map((c) => c.trim());
}

function parseMathBlocks(text) {
  const lines = text.split(/\r?\n/);
  const blocks = [];
  let open = -1;
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    if (/^\s*\$\$\s*$/.test(raw)) {
      if (open < 0) open = i;
      else {
        blocks.push({ startLine: open + 1, endLine: i + 1, content: lines.slice(open + 1, i).join("\n").trim() });
        open = -1;
      }
      continue;
    }
    const single = /^\s*\$\$(.+?)\$\$\s*$/.exec(raw);
    if (single) blocks.push({ startLine: i + 1, endLine: i + 1, content: single[1].trim() });
  }
  return { blocks, unclosed: open >= 0 };
}

function extractReferences(text, lang) {
  const lines = text.split(/\r?\n/);
  const head = lang === "zh" ? /^#{1,6}\s*参考文献/ : /^#{1,6}\s*References\b/i;
  let start = -1;
  for (let i = 0; i < lines.length; i++) {
    if (head.test(lines[i])) {
      start = i;
      break;
    }
  }
  if (start < 0) return null;
  const level = (lines[start].match(/^#{1,6}/) || [""])[0].length;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    const h = /^(#{1,6})\s/.exec(lines[i]);
    if (h && h[1].length <= level) {
      end = i;
      break;
    }
  }
  const entries = [];
  let cur = null;
  for (let i = start + 1; i < end; i++) {
    const line = lines[i];
    if (/^\s*[-*]\s+\S/.test(line)) {
      if (cur !== null) entries.push(cur.replace(/\s+/g, " ").trim());
      cur = line.replace(/^\s*[-*]\s+/, "");
    } else if (cur !== null && line.trim() && /^\s{2,}\S/.test(line)) {
      cur += " " + line.trim();
    } else if (cur !== null && !line.trim()) {
      entries.push(cur.replace(/\s+/g, " ").trim());
      cur = null;
    }
  }
  if (cur !== null) entries.push(cur.replace(/\s+/g, " ").trim());
  return { startLine: start + 1, endLine: end + 1, entries };
}

function extractHeadings(text) {
  const out = [];
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const m = /^(#{1,6})\s+(.+)$/.exec(lines[i]);
    if (m) out.push({ line: i + 1, level: m[1].length, text: m[2].trim() });
  }
  return out;
}

function headingNumber(text) {
  const m = /^([0-9]+(?:\.[0-9]+)*|[A-Z](?:\.[0-9]+)*)\.?\s+/.exec(text);
  return m ? m[1] : null;
}

function countFences(text) {
  return (text.match(/^\s*```/gm) || []).length;
}

function englishProseLines(zhText, refStartLine, refEndLine) {
  const lines = zhText.split(/\r?\n/);
  let inCode = false;
  let inMath = false;
  const bad = [];
  let prose = 0;
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const t = raw.trim();
    if (/^\s*```/.test(raw)) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    if (/^\s*\$\$\s*$/.test(raw)) {
      inMath = !inMath;
      continue;
    }
    if (inMath) continue;
    if (!t) continue;
    if (t.startsWith("#") || t.startsWith("|") || t.startsWith("![") || t.startsWith(">")) continue;
    if (/^[-*_]{3,}$/.test(t)) continue;
    if (refStartLine && i + 1 >= refStartLine && i + 1 < refEndLine) continue;
    if (/^[-*]\s/.test(t) && !/[\u4e00-\u9fff]/.test(t) && /\d{4}|arxiv|http|https/i.test(t)) continue;
    prose++;
    const cjk = (t.match(/[\u4e00-\u9fff]/g) || []).length;
    const words = (t.match(/[A-Za-z]{2,}/g) || []).length;
    if (cjk === 0 && words >= 8) bad.push(i + 1);
  }
  return { prose, bad };
}

function sameArray(a, b) {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

// ---------- main ----------
function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(readFileSync(new URL(import.meta.url)).toString().split("*/")[0].replace(/^\/\*\*?/, "").trim());
    console.log("\n选项：--en <md> [--zh <md>] [--pdf <pdf>] [--pages-read <N>] [--images <dir>] [--baseline <json>] [--reset-baseline|--write-baseline] [--no-pdf] [--allow-missing-zh] [--json] [--report <json>]");
    process.exit(0);
  }
  const enPath = args.en ? resolve(String(args.en)) : "";
  if (!enPath || !existsSync(enPath)) {
    console.error(`缺少英文源 Markdown（--en）：${enPath || "(未提供)"}`);
    process.exit(2);
  }
  const enDir = dirname(enPath);
  const enStem = basename(enPath).replace(/\.md$/i, "");
  let zhPath = args.zh ? resolve(String(args.zh)) : "";
  if (!zhPath) {
    const guess = join(enDir, `${enStem}_zh.md`);
    if (existsSync(guess) && !args["allow-missing-zh"]) zhPath = guess;
  }
  const pdfPath = args.pdf ? resolve(String(args.pdf)) : "";
  const imagesDir = args.images ? resolve(String(args.images)) : join(enDir, "images");
  const pagesRead = args["pages-read"] !== undefined && args["pages-read"] !== "" ? Number(args["pages-read"]) : NaN;
  const reportPath = args.report ? resolve(String(args.report)) : join(enDir, `${enStem}.audit.json`);
  const baselinePath = args.baseline ? resolve(String(args.baseline)) : reportPath;

  const enText = readText(enPath);
  const enLines = enText.split(/\r?\n/);
  let zhText = null;
  if (zhPath && existsSync(zhPath)) zhText = readText(zhPath);
  const zhLines = zhText ? zhText.split(/\r?\n/) : null;
  const allowMissingZh = Boolean(args["allow-missing-zh"]);

  const checks = [];
  const add = (id, ok, detail = "", level = "fail") => checks.push({ id, ok: Boolean(ok), detail: String(detail ?? ""), level });

  // ---- facts from markdown ----
  const enImgs = extractImageRefs(enText);
  const zhImgs = zhText ? extractImageRefs(zhText) : [];
  const enTables = parseTables(enText);
  const zhTables = zhText ? parseTables(zhText) : [];
  const enMath = parseMathBlocks(enText);
  const zhMath = zhText ? parseMathBlocks(zhText) : { blocks: [], unclosed: false };
  const enTags = [...enText.matchAll(/\\tag\{(\d+)\}/g)].map((m) => Number(m[1]));
  const zhTags = zhText ? [...zhText.matchAll(/\\tag\{(\d+)\}/g)].map((m) => Number(m[1])) : [];
  const enRefs = extractReferences(enText, "en");
  const zhRefs = zhText ? extractReferences(zhText, "zh") : null;
  const enHeads = extractHeadings(enText);
  const zhHeads = zhText ? extractHeadings(zhText) : [];
  const enFigNums = enImgs
    .map((ref) => {
      const cap = captionAfter(enLines, ref.line - 1);
      const n = cap ? captionNumber(cap.text, "figure", "en") : null;
      return n === null ? null : { n, line: cap.line, text: cap.text };
    })
    .filter(Boolean);
  const enTabNums = enTables
    .map((t) => {
      const n = t.caption ? captionNumber(t.caption.text, "table", "en") : null;
      return n === null ? null : { n, line: t.caption.line, text: t.caption.text };
    })
    .filter(Boolean);
  const enFenceCount = countFences(enText);
  const zhFenceCount = zhText ? countFences(zhText) : 0;
  const imgFiles = listImages(imagesDir);

  // ---- 1. garbled / placeholders ----
  const GARBAGE = /[\uFFFD\u2642\u00AE\u2702]/;
  const CTRL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/;
  const PLACEHOLDER = /\b(?:TODO|TBD|FIXME)\b|待补充|待填写|待补全|占位符|占位文本|此处省略|（略）|\(略\)/;
  const enGarbage = scanFor(enText, GARBAGE).concat(scanFor(enText, CTRL));
  add("en_no_garbled_chars", enGarbage.length === 0, enGarbage.length ? `英文 md 有乱码/异常字符 ${enGarbage.length} 行：${enGarbage.slice(0, 5).join("；")}` : "无 U+FFFD/♂/®/✂ 等乱码与控制字符");
  const zhGarbage = zhText ? scanFor(zhText, GARBAGE).concat(scanFor(zhText, CTRL)) : [];
  if (zhText) add("zh_no_garbled_chars", zhGarbage.length === 0, zhGarbage.length ? `中文 md 有乱码/异常字符 ${zhGarbage.length} 行：${zhGarbage.slice(0, 5).join("；")}` : "无乱码/异常字符");
  const enPlaceholder = scanFor(enText, PLACEHOLDER);
  add("en_no_placeholders", enPlaceholder.length === 0, enPlaceholder.length ? `英文 md 有占位/省略标记 ${enPlaceholder.length} 处：${enPlaceholder.slice(0, 5).join("；")}` : "无 TODO/TBD/待补充/（略） 占位");
  const zhPlaceholder = zhText ? scanFor(zhText, PLACEHOLDER) : [];
  if (zhText) add("zh_no_placeholders", zhPlaceholder.length === 0, zhPlaceholder.length ? `中文 md 有占位/省略标记 ${zhPlaceholder.length} 处：${zhPlaceholder.slice(0, 5).join("；")}` : "无占位/省略标记");

  // ---- 2. zh file presence ----
  if (!zhText && !allowMissingZh) {
    add("zh_present", false, `缺少中文译文：${zhPath || join(enDir, `${enStem}_zh.md`)}（如确为仅英文交付，显式传 --allow-missing-zh）`);
  } else if (!zhText && allowMissingZh) {
    add("zh_present", true, "已显式豁免中文译文（--allow-missing-zh），跳过全部中英对照检查", "warn");
  }

  // ---- 3. images ----
  const missingImg = [];
  const remoteImg = [];
  for (const ref of enImgs) {
    if (/^[a-z][a-z0-9+.-]*:\/\//i.test(ref.path) || /^data:/i.test(ref.path)) remoteImg.push(`第 ${ref.line} 行 ${ref.path}`);
    else {
      const abs = resolveImagePath(ref.path, enDir, imagesDir);
      if (!abs || !existsSync(abs)) missingImg.push(`第 ${ref.line} 行 ${ref.path}`);
    }
  }
  add("images_resolve", missingImg.length === 0, missingImg.length ? `英文 md 引用的图片文件不存在 ${missingImg.length} 处：${missingImg.slice(0, 6).join("；")}` : `${enImgs.length} 张引用图片均可解析`);
  add("images_local", remoteImg.length === 0, remoteImg.length ? `发现外链/data URI 图片 ${remoteImg.length} 处（须本地化到 images/）：${remoteImg.slice(0, 4).join("；")}` : "全部图片为本地文件");

  const refNames = new Set();
  for (const ref of enImgs) {
    const base = ref.path.replace(/\\/g, "/").split("/").pop();
    if (base) refNames.add(base);
  }
  const unref = imgFiles.filter((f) => !refNames.has(basename(f)));
  add("images_all_referenced", unref.length === 0, unref.length ? `images/ 中有 ${unref.length} 个图片未被 md 引用：${unref.slice(0, 8).map((f) => basename(f)).join(", ")}` : imagesDir + " 下全部图片均被引用");
  add("images_dir_not_empty", imgFiles.length > 0 || enImgs.length === 0, imgFiles.length ? `images/ 共 ${imgFiles.length} 个图片文件` : "无图片目录/图片");

  const noCaption = [];
  for (const ref of enImgs) {
    const cap = captionAfter(enLines, ref.line - 1);
    if (!cap || !hasCaption(cap.text, "figure", "en")) noCaption.push(`第 ${ref.line} 行 ${ref.path}（后续行：${cap ? cap.text.slice(0, 40) : "EOF"}）`);
  }
  add("images_have_captions", noCaption.length === 0, noCaption.length ? `有 ${noCaption.length} 张图片缺少紧邻图题（Figure/Fig. N，标点可省略）：${noCaption.slice(0, 5).join("；")}` : "每张图片后紧跟 Figure/Fig. 图题");

  if (zhText) {
    const enSet = new Set(enImgs.map((r) => r.path));
    const zhSet = new Set(zhImgs.map((r) => r.path));
    const onlyEn = [...enSet].filter((x) => !zhSet.has(x));
    const onlyZh = [...zhSet].filter((x) => !enSet.has(x));
    add("images_zh_parity", onlyEn.length === 0 && onlyZh.length === 0, onlyEn.length + onlyZh.length === 0 ? `中英图片引用一致（${enSet.size} 张）` : `中英图片引用不一致：仅英文 ${onlyEn.length} 张（${onlyEn.slice(0, 3).join(", ")}），仅中文 ${onlyZh.length} 张（${onlyZh.slice(0, 3).join(", ")}）`);
  }

  // ---- 4. tables ----
  const tabNoCaption = enTables.filter((t) => !t.caption || !hasCaption(t.caption.text, "table", "en")).map((t) => `第 ${t.startLine} 行`);
  add("tables_have_captions", tabNoCaption.length === 0, tabNoCaption.length ? `有 ${tabNoCaption.length} 个表格缺少紧邻表题（Table N，标点可省略）：${tabNoCaption.slice(0, 6).join(", ")}` : `${enTables.length} 个表格均有表题`);
  if (zhText) {
    const tabNoCaptionZh = zhTables.filter((t) => !t.caption || !hasCaption(t.caption.text, "table", "zh")).map((t) => `第 ${t.startLine} 行`);
    add("tables_zh_captions", tabNoCaptionZh.length === 0, tabNoCaptionZh.length ? `中文 md 有 ${tabNoCaptionZh.length} 个表格缺少题注（表 N. 或 表 N:）：${tabNoCaptionZh.slice(0, 6).join(", ")}` : "中文表格题注齐全");
    const n = Math.min(enTables.length, zhTables.length);
    let mismatch = enTables.length === zhTables.length ? "" : `表格数量不一致：英文 ${enTables.length}，中文 ${zhTables.length}`;
    for (let i = 0; i < n && !mismatch; i++) {
      if (enTables[i].cols !== zhTables[i].cols || enTables[i].rows !== zhTables[i].rows) {
        mismatch = `第 ${i + 1} 个表格行列不一致：英文 ${enTables[i].rows} 行×${enTables[i].cols} 列（英文第 ${enTables[i].startLine} 行），中文 ${zhTables[i].rows} 行×${zhTables[i].cols} 列（中文第 ${zhTables[i].startLine} 行）`;
      }
    }
    add("tables_zh_parity", !mismatch, mismatch || `中英表格结构一致：${enTables.length} 个表格，共 ${enTables.reduce((s, t) => s + t.rows, 0)} 行数据`);
  }

  // ---- 5. formulas ----
  // PDF facts are loaded here (early) so math checks can adapt to PDFs that have no numbered equations.
  let facts = null;
  let pdfError = "";
  if (!args["no-pdf"]) {
    if (!pdfPath) {
      pdfError = "未提供源 PDF（--pdf）。若确有非 PDF 来源，显式传 --no-pdf";
    } else if (!existsSync(pdfPath)) {
      pdfError = `源 PDF 不存在：${pdfPath}`;
    } else {
      const loaded = loadPdfFacts(pdfPath);
      facts = loaded.facts;
      pdfError = loaded.error;
    }
  }
  const pdfNumberedEqs = facts && Array.isArray(facts.equations) ? facts.equations : null;
  const pdfHasNumberedEq = Boolean(pdfNumberedEqs && pdfNumberedEqs.length > 0);
  const deq = enMath.blocks.length;
  add("math_display_line_balanced", !enMath.unclosed, enMath.unclosed ? "英文 md 的 $$ 公式块未闭合" : enMath.blocks.length ? `英文 md 有 ${deq} 个行间公式块` : "英文 md 无 $$ 行间公式块（有无公式由 PDF 编号对账判定，不单独判失败）");
  const emptyMath = enMath.blocks.filter((b) => !b.content).length;
  add("math_display_not_empty", emptyMath === 0, emptyMath ? `有 ${emptyMath} 个空 $$ 公式块` : "所有行间公式块非空");
  const uniqTags = [...new Set(enTags)].sort((a, b) => a - b);
  const dupTags = enTags.length - uniqTags.length;
  const contiguous = uniqTags.length > 0 && uniqTags.every((v, i) => v === i + 1);
  const missingRequiredTags = pdfHasNumberedEq && enTags.length === 0;
  const tagsOk = !missingRequiredTags && (enTags.length === 0 || contiguous) && dupTags === 0;
  add(
    "math_tags_contiguous",
    tagsOk,
    uniqTags.length
      ? `英文公式编号：${uniqTags.length} 个唯一（${uniqTags[0] ?? "-"}..${uniqTags[uniqTags.length - 1] ?? "-"}）${dupTags ? `，重复 ${dupTags} 个` : ""}${contiguous ? "" : "，不连续或缺失"}`
      : missingRequiredTags
        ? `PDF 有 ${pdfNumberedEqs.length} 个编号公式，英文 md 未提供 \\tag 编号`
        : "英文 md 无 \\tag 编号；PDF 没有可核对的编号公式，不要求补编号",
  );
  if (zhText) {
    const okMath = enMath.blocks.length === zhMath.blocks.length && !zhMath.unclosed;
    add("math_display_zh_parity", okMath, okMath ? `中英行间公式块数量一致（${enMath.blocks.length} 个）` : `行间公式块数量不一致：英文 ${enMath.blocks.length}，中文 ${zhMath.blocks.length}${zhMath.unclosed ? "（中文 $$ 未闭合）" : ""}`);
    const enTagSet = uniqTags.join(",");
    const zhUniq = [...new Set(zhTags)].sort((a, b) => a - b);
    const okTags = enTagSet === zhUniq.join(",") && zhTags.length === enTags.length;
    add("math_tags_zh_parity", okTags, okTags ? `中英 \\tag 编号一致（${enTags.length} 个）` : `\\tag 编号不一致：英文 [${enTagSet}]，中文 [${zhUniq.join(",")}]`);
  }
  const formulaImgRefs = enImgs.filter((r) => /formula|[?_/]eq\d|equation/i.test(r.path));
  add("formulas_not_images", formulaImgRefs.length === 0, formulaImgRefs.length ? `有 ${formulaImgRefs.length} 处疑似公式以图片形式嵌入（应重建为 LaTeX）：${formulaImgRefs.slice(0, 4).map((r) => r.path).join(", ")}` : "未发现公式图片化", "warn");

  // ---- 6. code fences ----
  add("code_fences_balanced", enFenceCount % 2 === 0, `英文 md 代码围栏 ${enFenceCount} 个${enFenceCount % 2 ? "（奇数，未闭合）" : ""}`);
  if (zhText) add("code_fences_zh_parity", zhFenceCount === enFenceCount, `代码围栏数量：英文 ${enFenceCount}，中文 ${zhFenceCount}`);

  // ---- 7. references ----
  if (!enRefs) {
    add("en_references_section", false, "英文 md 缺少 `## References` 章节");
  } else {
    add("en_references_section", enRefs.entries.length > 0, enRefs.entries.length ? `英文参考文献 ${enRefs.entries.length} 条` : "References 章节为空");
  }
  if (zhText) {
    if (!zhRefs) add("zh_references_section", false, "中文 md 缺少 `## 参考文献` 章节");
    else add("zh_references_section", zhRefs.entries.length > 0, zhRefs.entries.length ? `中文参考文献 ${zhRefs.entries.length} 条` : "参考文献章节为空");
    const enN = enRefs?.entries.length ?? 0;
    const zhN = zhRefs?.entries.length ?? 0;
    add("references_count_parity", enN === zhN, enN === zhN ? `中英参考文献条数一致（${enN} 条）` : `中英参考文献条数不一致：英文 ${enN}，中文 ${zhN}`);
    if (zhRefs && enRefs) {
      const diffs = [];
      const n = Math.min(enRefs.entries.length, zhRefs.entries.length);
      for (let i = 0; i < n; i++) {
        if (enRefs.entries[i] !== zhRefs.entries[i]) diffs.push(`第 ${i + 1} 条英文「${lineSnippet(enRefs.entries[i], 50)}」与中文「${lineSnippet(zhRefs.entries[i], 50)}」不一致`);
      }
      add("references_zh_identical", diffs.length === 0 && enRefs.entries.length === zhRefs.entries.length, diffs.length ? `中英参考文献条目不一致 ${diffs.length} 处（须逐条保留原语言、一一对应）：${diffs.slice(0, 4).join("；")}` : `${enRefs.entries.length} 条参考文献中英逐条一致（保留原语言）`);
    }
  }

  // ---- 8. headings & structure parity ----
  if (zhText) {
    const enLevels = enHeads.map((h) => h.level);
    const zhLevels = zhHeads.map((h) => h.level);
    add("headings_zh_parity", sameArray(enLevels, zhLevels), sameArray(enLevels, zhLevels) ? `中英标题结构一致（${enHeads.length} 个标题，层级序列相同）` : `中英标题结构不一致：英文 ${enHeads.length} 个、中文 ${zhHeads.length} 个，层级序列${JSON.stringify(enLevels)} vs ${JSON.stringify(zhLevels)}`);
    const enNums = enHeads.map((h) => headingNumber(h.text)).filter(Boolean);
    const zhNums = zhHeads.map((h) => headingNumber(h.text)).filter(Boolean);
    add("headings_zh_numbers", sameArray(enNums, zhNums), sameArray(enNums, zhNums) ? `中英标题编号顺序一致（${enNums.join(" ")}）` : `中英标题编号不一致：英文 [${enNums.join(" ")}]，中文 [${zhNums.join(" ")}]`);
    const untranslated = zhHeads.filter((h) => !/[\u4e00-\u9fff]/.test(h.text));
    add("headings_zh_translated", untranslated.length === 0, untranslated.length ? `中文 md 有 ${untranslated.length} 个标题未翻译（不含汉字）：${untranslated.slice(0, 5).map((h) => `第 ${h.line} 行 ${h.text}`).join("；")}` : "所有中文标题均含汉字译文");
  }

  // ---- 9. translation completeness ----
  if (zhText) {
    const enNonWs = nonWs(enText);
    const zhNonWs = nonWs(zhText);
    const ratio = enNonWs > 0 ? zhNonWs / enNonWs : 0;
    add("zh_length_ratio", ratio >= 0.6, `中文/英文非空白字符比 ${(ratio * 100).toFixed(1)}%（中文 ${zhNonWs} / 英文 ${enNonWs}）；门槛 ≥60%——全文逐段翻译而非摘要式翻译`);
    const zhCjk = cjkCount(zhText);
    const cjkRatio = enNonWs > 0 ? zhCjk / enNonWs : 0;
    add("zh_cjk_density", cjkRatio >= 0.05, `中文汉字数 ${zhCjk}，占英文非空白字符 ${(cjkRatio * 100).toFixed(1)}%（门槛 ≥5%）`);
    const prose = englishProseLines(zhText, zhRefs?.startLine ?? 0, zhRefs?.endLine ?? 0);
    const badRatio = prose.prose > 0 ? prose.bad.length / prose.prose : 0;
    const level = badRatio > 0.5 ? "fail" : "warn";
    add("zh_prose_mostly_chinese", badRatio <= 0.5, `中文 md 正文段落行 ${prose.prose} 行，其中整行未翻译的英文行 ${prose.bad.length} 行（${(badRatio * 100).toFixed(1)}%）${prose.bad.length ? "，示例行：" + prose.bad.slice(0, 8).join(",") : ""}`, level);
  }

  // ---- 10. PDF cross-check ----
  if (!args["no-pdf"]) {
    add("pdf_readable", Boolean(facts), facts ? `源 PDF 可读：${facts.pages} 页，图 ${facts.figures.length} 个，表 ${facts.tables.length} 个，编号公式 ${facts.equations.length} 个` : pdfError);
  } else {
    add("pdf_readable", true, "已显式跳过 PDF 对账（--no-pdf）", "warn");
  }
  if (facts) {
    const n = Number.isFinite(pagesRead) ? pagesRead : NaN;
    add("pages_read_declared", Number.isFinite(n) && n >= 1, Number.isFinite(n) ? `已声明逐页阅读页数：${n}` : "未提供 --pages-read（逐页阅读的实际页数）；必须逐页阅读源 PDF 并在审查时如实声明");
    add("pages_read_covers_pdf", Number.isFinite(n) && n >= facts.pages, Number.isFinite(n) ? `声明阅读 ${n} 页 / PDF 共 ${facts.pages} 页` : "无法核对页数覆盖");
    const enFigSet = [...new Set(enFigNums.map((x) => x.n))].sort((a, b) => a - b);
    const pdfFigSet = facts.figures ?? [];
    const missingFig = pdfFigSet.filter((x) => !enFigSet.includes(x));
    const extraFig = enFigSet.filter((x) => !pdfFigSet.includes(x));
    add("figures_match_pdf", missingFig.length === 0 && extraFig.length === 0, missingFig.length + extraFig.length === 0 ? `图中题注编号与 PDF 一致（${pdfFigSet.length} 个：${pdfFigSet.join(", ")}）` : `图题注与 PDF 不一致：缺 ${missingFig.length} 个 [${missingFig.join(",")}]，多 ${extraFig.length} 个 [${extraFig.join(",")}]（PDF 图号：${pdfFigSet.join(",")}；md 图号：${enFigSet.join(",")}）`);
    const enTabSet = [...new Set(enTabNums.map((x) => x.n))].sort((a, b) => a - b);
    const pdfTabSet = facts.tables ?? [];
    const missingTab = pdfTabSet.filter((x) => !enTabSet.includes(x));
    const extraTab = enTabSet.filter((x) => !pdfTabSet.includes(x));
    add("tables_match_pdf", missingTab.length === 0 && extraTab.length === 0, missingTab.length + extraTab.length === 0 ? `表题注编号与 PDF 一致（${pdfTabSet.length} 个：${pdfTabSet.join(", ")}）` : `表题注与 PDF 不一致：缺 ${missingTab.length} 个 [${missingTab.join(",")}]，多 ${extraTab.length} 个 [${extraTab.join(",")}]（PDF 表号：${pdfTabSet.join(",")}；md 表号：${enTabSet.join(",")}）`);
    const enEqSet = [...new Set(enTags)].sort((a, b) => a - b);
    const pdfEqSet = facts.equations ?? [];
    const missingEq = pdfEqSet.filter((x) => !enEqSet.includes(x));
    const extraEq = enEqSet.filter((x) => !pdfEqSet.includes(x));
    add("equations_match_pdf", missingEq.length === 0 && extraEq.length === 0, missingEq.length + extraEq.length === 0 ? `公式编号与 PDF 一致（${pdfEqSet.length} 个：${pdfEqSet.join(", ")}）` : `公式编号与 PDF 不一致：缺 ${missingEq.length} 个 [${missingEq.join(",")}]，多 ${extraEq.length} 个 [${extraEq.join(",")}]（PDF 编号：${pdfEqSet.join(",")}；md 编号：${enEqSet.join(",")}）`);
  }

  // ---- 11. metrics & baseline ----
  const metrics = {
    pdfPages: facts ? facts.pages : 0,
    pagesRead: Number.isFinite(pagesRead) ? pagesRead : 0,
    figureImages: enImgs.length,
    figures: enFigNums.length,
    tables: enTables.length,
    tableRows: enTables.reduce((s, t) => s + t.rows, 0),
    displayFormulas: enMath.blocks.length,
    numberedEquations: enTags.length,
    references: enRefs?.entries.length ?? 0,
    images: imgFiles.length,
    enChars: enText.length,
    enNonWs: nonWs(enText),
    zhChars: zhText ? zhText.length : 0,
    zhNonWs: zhText ? nonWs(zhText) : 0,
    zhCjk: zhText ? cjkCount(zhText) : 0,
  };

  let baseline = null;
  let baselineNote = "";
  if (!args["reset-baseline"] && !args["write-baseline"] && baselinePath && existsSync(baselinePath)) {
    try {
      const prev = JSON.parse(readText(baselinePath));
      baseline = prev;
      const prevMetrics = prev?.metrics ?? {};
      const regressions = [];
      for (const key of BASELINE_KEYS) {
        const before = Number(prevMetrics[key] ?? 0);
        const now = Number(metrics[key] ?? 0);
        if (Number.isFinite(before) && before > 0 && now < before) regressions.push(`${key}: ${now} < 基线 ${before}`);
      }
      baselineNote = regressions.length ? "" : "未低于基线";
      add("baseline_no_regression", regressions.length === 0, regressions.length ? `质量指标低于既有基线 ${baselinePath}：${regressions.join("；")}（如属已复核的更准确重建，先修正基线再交付）` : `质量指标不低于既有基线（${basename(baselinePath)}）`);
    } catch (error) {
      baselineNote = `基线文件无法解析：${error instanceof Error ? error.message : error}`;
      add("baseline_no_regression", false, `${baselineNote}（可删除基线后重跑，或 --reset-baseline）`);
    }
  }

  const failed = checks.filter((c) => c.level === "fail" && !c.ok);
  const warned = checks.filter((c) => c.level === "warn" && !c.ok);
  const passed = checks.filter((c) => c.ok);
  const ok = failed.length === 0;

  const report = {
    tool: "paper2forest-audit",
    version: "1.0.0",
    generatedAt: new Date().toISOString(),
    ok,
    inputs: {
      en: enPath,
      zh: zhPath || null,
      pdf: pdfPath || null,
      images: imagesDir,
      pagesRead: Number.isFinite(pagesRead) ? pagesRead : null,
      baseline: baseline ? baselinePath : null,
    },
    metrics,
    pdfFacts: facts,
    checks,
    summary: {
      total: checks.length,
      passed: passed.length,
      failed: failed.length,
      warnings: warned.length,
      failIds: failed.map((c) => c.id),
      warnIds: warned.map((c) => c.id),
    },
  };

  // 通过时写入基线/报告；失败时只写失败报告，绝不覆盖既有基线。
  let written = "";
  if (reportPath) {
    try {
      if (ok) {
        writeFileSync(reportPath, JSON.stringify(report, null, 2) + "\n", "utf8");
        written = reportPath;
      } else {
        const failedPath = reportPath.replace(/\.json$/i, "") + ".failed.json";
        writeFileSync(failedPath, JSON.stringify(report, null, 2) + "\n", "utf8");
        written = failedPath;
      }
    } catch (error) {
      report.writeError = error instanceof Error ? error.message : String(error);
    }
  }

  if (args.json) {
    console.log(JSON.stringify({ ...report, written }, null, 2));
  } else {
    const label = ok ? "通过" : "未通过";
    console.log(`paper2forest 审查：${label}（${passed.length} 通过 / ${failed.length} 失败 / ${warned.length} 警告）`);
    console.log(`输入：en=${enPath}；zh=${zhPath || "(无)"}；pdf=${pdfPath || "(无)"}；images=${imagesDir}`);
    console.log(
      `指标：PDF ${metrics.pdfPages || "-"} 页（声明阅读 ${metrics.pagesRead || "-"} 页）；图 ${metrics.figures}；表 ${metrics.tables}（${metrics.tableRows} 行）；公式块 ${metrics.displayFormulas}；编号公式 ${metrics.numberedEquations}；参考文献 ${metrics.references}；图片 ${metrics.images}；英文 ${metrics.enNonWs} 字符；中文 ${metrics.zhNonWs} 字符（汉字 ${metrics.zhCjk}）`
    );
    if (failed.length) {
      console.log("FAIL:");
      for (const c of failed) console.log(`  - [${c.id}] ${c.detail}`);
    }
    if (warned.length) {
      console.log("WARN:");
      for (const c of warned) console.log(`  - [${c.id}] ${c.detail}`);
    }
    console.log(`其余 ${passed.length} 项通过${written ? `；报告已写入 ${written}` : ""}`);
  }
  process.exit(ok ? 0 : 1);
}

main();
