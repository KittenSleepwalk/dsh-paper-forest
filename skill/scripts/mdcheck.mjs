#!/usr/bin/env node
// mdcheck.mjs — 节点 markdown 结构与解析体检（可修复）
// 用法:
//   node scripts/mdcheck.mjs [--root <论文库根目录>]  只检查，有问题则退出码 1
//   node scripts/mdcheck.mjs --fix    检查并修复可安全修复项
//   node scripts/mdcheck.mjs --json   以 JSON 输出结果
//
// 覆盖的历史故障：
//   1) CRLF 文件导致前端详情页 frontmatter 剥离失败（整份 YAML 被当正文）
//   2) 裸 CR 混入正文（原为 \\r 转义被破坏，如 \\rightarrow），不可盲目当换行处理
//   3) frontmatter 值引号不规范：单引号包裹、多余包裹引号、内层转义引号 → 取值被截断
//   4) 顶层字段缺失/非法（id/type/summary/status，summary ≤30 字）

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootArg = (() => {
  const index = process.argv.indexOf("--root");
  return index >= 0 ? process.argv[index + 1] : "";
})();
const ROOT = path.resolve(rootArg || process.env.PAPER_FOREST_ROOT || path.resolve(__dirname, ".."));
const FIX = process.argv.includes("--fix");
const JSON_OUT = process.argv.includes("--json");

const NL = String.fromCharCode(10);
const CR = String.fromCharCode(13);
const Q = String.fromCharCode(34);
const SQ = String.fromCharCode(39);
const BS = String.fromCharCode(92);
const LW = String.fromCharCode(8220);
const RW = String.fromCharCode(8221);

const SCALARS = ["id", "type", "title", "tag", "summary", "status", "confidence"];
const SUMMARY_MAX = 30;

function walk(dir, out, kind) {
  let entries = [];
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, out, kind);
    else if (/\.md$/.test(e.name) && e.name !== "_index.md") out.push({ file: full, kind });
  }
}

function collectFiles() {
  const out = [];
  walk(path.join(ROOT, "concepts"), out, "concept");
  const refs = path.join(ROOT, "references");
  let roots = [];
  try { roots = fs.readdirSync(refs, { withFileTypes: true }).filter((e) => e.isDirectory()); } catch { return out; }
  for (const r of roots) {
    const base = path.join(refs, r.name);
    for (const paper of safeDirs(base)) {
      const treesRoot = path.join(base, paper, "trees");
      for (const t of safeDirs(treesRoot)) {
        walk(path.join(treesRoot, t, "skeleton"), out, "skeleton");
        walk(path.join(treesRoot, t, "concepts"), out, "concept");
      }
      // 兼容非森林布局：<paper>/skeleton
      walk(path.join(base, paper, "skeleton"), out, "skeleton");
      walk(path.join(base, paper, "concepts"), out, "concept");
    }
  }
  return out;
}

function safeDirs(p) {
  try { return fs.readdirSync(p, { withFileTypes: true }).filter((e) => e.isDirectory() && !e.name.startsWith(".")).map((e) => e.name); }
  catch { return []; }
}

// ---------- 解析工具（与服务端/前端一致的口径） ----------
function parseFrontmatter(md) {
  const m = md.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!m) return null;
  return m[1].replace(/\r/g, NL);
}

function itemLines(fm) {
  return fm.split(NL).map((l) => l.trim()).filter((l) => l.startsWith("- {"));
}

function scalarOf(fm, key) {
  const m = fm.match(new RegExp("^" + key + ":\\s*(.*)$", "m"));
  return m ? m[1].trim() : null;
}

// ---------- 单项检查 ----------
function checkFile(rec) {
  const issues = [];
  const raw = fs.readFileSync(rec.file);
  const buf = Buffer.from(raw);
  const text = buf.toString("utf8");
  const rel = path.relative(ROOT, rec.file).replace(/\\/g, "/");

  // A. 换行体检
  const hasCR = buf.includes(13);
  const crlf = (buf.toString("latin1").match(/\r\n/g) || []).length;
  const crTotal = (buf.toString("latin1").match(/\r/g) || []).length;
  const loneCR = crTotal - crlf;
  if (hasCR && loneCR === 0) issues.push({ code: "CRLF", file: rel, fixable: true, msg: crlf + " 处 CRLF 换行（前端详情页会剥离失败）" });
  if (loneCR > 0) issues.push({ code: "LONE_CR", file: rel, fixable: false, msg: loneCR + " 个裸 CR（可能是被转义破坏的宏，需人工确认，不自动改）" });

  // 归一化后做结构检查（与前端加载器一致）
  const md = text.replace(/\r\n?/g, NL);

  // B. frontmatter 剥离开关 + YAML 泄漏
  const fmMatch = md.match(/^---\n([\s\S]*?)\n---\n/);
  if (fmMatch) {
    const body = md.slice(fmMatch[0].length);
    if (/^id:\s*\S/m.test(body) || /^type:\s*\S/m.test(body) || /^status:\s*\S/m.test(body)) {
      issues.push({ code: "YAML_LEAK", file: rel, fixable: false, msg: "正文里出现 YAML 键（frontmatter 未被剥离）" });
    }
    const fm = fmMatch[1];
    // C. 顶层字段
    for (const k of ["id", "type", "summary", "status"]) {
      if (!new RegExp("^" + k + ":", "m").test(fm)) issues.push({ code: "MISSING_FIELD", file: rel, fixable: false, msg: "缺字段 " + k });
    }
    const sm = scalarOf(fm, "summary");
    if (sm !== null) {
      const isQuoted = sm.startsWith(Q) && sm.endsWith(Q) && sm.length > 1;
      const val = isQuoted ? sm.slice(1, -1) : sm;
      if (!isQuoted && val) issues.push({ code: "SUMMARY_UNQUOTED", file: rel, fixable: true, msg: "summary 未加引号" });
      if (val.length > SUMMARY_MAX) issues.push({ code: "SUMMARY_LONG", file: rel, fixable: false, msg: "summary " + val.length + " 字 > " + SUMMARY_MAX });
    }
    const st = scalarOf(fm, "status");
    if (st && !["draft", "verified"].includes(st)) issues.push({ code: "BAD_STATUS", file: rel, fixable: false, msg: "status=" + st });
    // D. item 行引号
    for (const line of itemLines(fm)) {
      if (new RegExp(":\\s*" + SQ).test(line)) issues.push({ code: "SINGLE_QUOTED", file: rel, fixable: true, msg: "值用单引号包裹: " + line.slice(0, 60) });
      if (new RegExp(":\\s*" + Q + Q).test(line)) issues.push({ code: "DOUBLE_OPEN", file: rel, fixable: true, msg: "多余包裹引号: " + line.slice(0, 60) });
      if (line.includes(BS + Q)) issues.push({ code: "ESCAPED_QUOTE", file: rel, fixable: true, msg: "内层转义引号: " + line.slice(0, 60) });
      if ((line.split(Q).length - 1) % 2 !== 0) issues.push({ code: "ODD_QUOTES", file: rel, fixable: false, msg: "引号数量为奇数: " + line.slice(0, 60) });
      for (const m of line.matchAll(new RegExp("(\\w+):\\s*" + Q, "g"))) {
        const after = line.slice(m.index + m[0].length);
        const m2 = after.match(new RegExp("([^" + Q + "]*)" + Q));
        if (m2 && after.slice(m2[0].length).trim() && !/^\s*[,}]/.test(after.slice(m2[0].length))) {
          issues.push({ code: "TRUNCATED_VALUE", file: rel, fixable: true, msg: "值被内层引号截断: " + line.slice(0, 60) });
        }
      }
    }
  } else {
    // 无 frontmatter：骨架节点允许（元数据在 pmeta），仅当正文含 YAML 键时报可疑
    if (/^id:\s*\S/m.test(md.slice(0, 400))) issues.push({ code: "FM_UNPARSABLE", file: rel, fixable: false, msg: "疑似 frontmatter 但无法解析" });
  }
  return issues;
}

// ---------- 修复 ----------
function normalizeEOL(text) { return text.replace(/\r\n/g, NL).replace(/\r/g, NL); }

function fixScalar(fm, key) {
  const re = new RegExp("^(" + key + ":\\s*)(.*)$", "m");
  const m = fm.match(re);
  if (!m) return { fm, changed: false };
  const v = m[2].trim();
  if (!v || (v.startsWith(Q) && v.endsWith(Q))) return { fm, changed: false };
  return { fm: fm.replace(re, "$1" + Q + v.replace(new RegExp(Q, "g"), "") + Q), changed: true };
}

function cleanItemValue(v) {
  let s = v.replace(new RegExp(BS + Q, "g"), Q);
  if (s.startsWith(Q)) {
    s = s.slice(1);
    const re = new RegExp(Q + "(?=\\s*[\\(（](Sec|Section|App|Appendix|Abstract|Para))");
    const mm = s.match(re);
    if (mm) s = s.slice(0, mm.index) + s.slice(mm.index + 1);
  }
  s = s.replace(/\s+$/, "");
  if (s.endsWith(Q)) s = s.slice(0, -1);
  let opening = true;
  let out = "";
  for (const ch of s) {
    if (ch === Q) { out += opening ? LW : RW; opening = !opening; } else out += ch;
  }
  return out.trim();
}

function fixItemLine(line) {
  const keys = ["paper", "content", "path", "with", "relation", "detail", "wikipedia", "refs"];
  const QUOTES = "[" + Q + SQ + "]";
  let s = line;
  for (const k of keys) {
    const km = s.match(new RegExp("(" + k + ":\\s*)(" + QUOTES + ")"));
    if (!km) continue;
    const openQuote = km[2];
    const start = km.index + km[1].length;      // 开引号位置
    const valueStart = start + 1;
    // 值结束：下一个已知键之前的逗号，或整个条目的结尾
    let keyEnd = -1;
    for (const k2 of keys) {
      const mm = s.slice(valueStart).match(new RegExp(",\\s*" + k2 + ":"));
      if (mm && (keyEnd === -1 || mm.index < keyEnd)) keyEnd = mm.index;
    }
    const segEnd = keyEnd === -1 ? s.lastIndexOf("}") : valueStart + keyEnd;
    if (segEnd <= valueStart) continue;
    let seg = s.slice(valueStart, segEnd).replace(/\s+$/, "");
    if (seg.endsWith(openQuote)) seg = seg.slice(0, -1);
    const broken = openQuote === SQ || seg.startsWith(Q) || seg.includes(Q) || seg.includes(BS + Q);
    if (!broken) continue;
    s = s.slice(0, start) + Q + cleanItemValue(seg) + Q + s.slice(segEnd);
  }
  return s;
}

function applyFix(rec) {
  let text = fs.readFileSync(rec.file, "utf8");
  let fixed = [];
  const eol = /\r\n/.test(text);
  if (eol) { text = normalizeEOL(text); fixed.push("CRLF"); }
  const fmMatch = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (fmMatch) {
    let fm = fmMatch[1];
    const before = fm;
    // 只补 summary 的引号：其余顶层标量（id/type/title/tag/status）保持原有写法，避免无谓改写
    fm = fixScalar(fm, "summary").fm;
    if (fm !== before) fixed.push("SUMMARY_UNQUOTED");
    const lines = fm.split(NL).map((l) => {
      const trimmed = l.trim();
      if (!trimmed.startsWith("- {")) return l;
      const indent = l.slice(0, l.length - l.trimStart().length);
      const rebuilt = fixItemLine(trimmed);
      if (rebuilt !== trimmed) fixed.push("ITEM_QUOTES");
      return indent + rebuilt;
    });
    text = "---" + NL + lines.join(NL) + NL + "---" + NL + text.slice(fmMatch[0].length);
  }
  if (fixed.length) fs.writeFileSync(rec.file, text, "utf8");
  return fixed;
}

// ---------- 主流程 ----------
const files = collectFiles();
const all = [];
for (const rec of files) {
  const issues = checkFile(rec);
  if (issues.length) all.push({ file: rec.file, issues });
}

const before = all.reduce((s, x) => s + x.issues.length, 0);
const summary = {};
for (const x of all) for (const i of x.issues) summary[i.code] = (summary[i.code] || 0) + 1;

let fixedCount = 0;
if (FIX) {
  for (const x of all) {
    if (x.issues.some((i) => i.fixable)) {
      const done = applyFix({ file: x.file });
      if (done.length) fixedCount++;
    }
  }
}

if (JSON_OUT) {
  console.log(JSON.stringify({ files: files.length, issuesBefore: before, summary, fixedFiles: fixedCount, details: all }, null, 1));
} else {
  console.log("节点 markdown 体检 (mdcheck" + (FIX ? " --fix" : "") + ")");
  console.log("=".repeat(56));
  console.log("扫描节点文件: " + files.length);
  if (!all.length) console.log("✔ 未发现问题");
  for (const x of all) {
    for (const i of x.issues) {
      const tag = i.fixable ? (FIX ? "已修复/可修复" : "可修复") : "需人工";
      console.log("  [" + tag + "] " + i.code + "  " + i.file + "  " + i.msg);
    }
  }
  console.log("");
  console.log("问题合计: " + before + (Object.keys(summary).length ? "  " + JSON.stringify(summary) : ""));
  if (FIX) console.log("已修复文件: " + fixedCount);
}

const remaining = FIX ? 0 : before;
process.exit(remaining > 0 && !FIX ? 1 : 0);
