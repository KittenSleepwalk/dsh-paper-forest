#!/usr/bin/env node
// validate.mjs — 论文树扫描识别 + 节点格式校验
// 用法: node scripts/validate.mjs [--root <论文库根目录>] [--strict]
// 输出: 每个 root 的扫描结果，识别到几篇论文树，每棵树格式是否合法

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootArg = (() => {
  const index = process.argv.indexOf("--root");
  return index >= 0 ? process.argv[index + 1] : "";
})();
const argValue = (flag) => {
  const index = process.argv.indexOf(flag);
  return index >= 0 ? String(process.argv[index + 1] ?? "") : "";
};
const PROJECT_ROOT = path.resolve(
  rootArg || process.env.PAPER_FOREST_ROOT || path.resolve(__dirname, ".."),
);
const STRICT = process.argv.includes("--strict");
const AREA = argValue("--area") === "writing" ? "writing" : "library";
const CATALOG_ROOT = argValue("--catalog-root") ? path.resolve(argValue("--catalog-root")) : "";

const MARKER_PATTERN = /\.pmeta$/;
const ids = new Set();

let exitCode = 0;

function fail(msg) {
  exitCode = 1;
  console.error("  [FAIL] " + msg);
}

function ok(msg) {
  console.log("  [ok] " + msg);
}

function resolveRoot(p, projectRoot) {
  if (path.isAbsolute(p)) return p;
  return path.resolve(projectRoot, p);
}

function loadDirsConfigFor(projectRoot) {
  const configPath = path.join(projectRoot, "dirs.json");
  if (!fs.existsSync(configPath)) {
    return {
      version: 1,
      roots: [
        { path: "references/researches", origin: "default" },
        { path: "references/surveys", origin: "default" },
      ],
    };
  }
  return JSON.parse(fs.readFileSync(configPath, "utf8"));
}

function loadDirsConfig() {
  return loadDirsConfigFor(PROJECT_ROOT);
}

function findMarkers(dir, depth = 0, maxDepth = 4, found = []) {
  if (depth > maxDepth) return found;
  let entries = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return found;
  }
  for (const e of entries) {
    if (e.name.startsWith(".")) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      // 跳过内部子结构目录，避免误判概念/骨架子目录
      if (["source", "skeleton", "concepts", "outputs", "incoming"].includes(e.name)) continue;
      findMarkers(full, depth + 1, maxDepth, found);
    } else if (MARKER_PATTERN.test(e.name)) {
      found.push(full);
    }
  }
  return found;
}

function validatePaperTree(dir) {
  // 森林容器：目录内含 .forest.json → 只校验其 trees/ 子树
  const forestFile = findFile(dir, /\.forest\.json$/);
  if (forestFile) {
    console.log(`\n[森林] ${path.relative(PROJECT_ROOT, dir)}`);
    validateForest(forestFile, dir);
    return;
  }
  const markers = findMarkers(dir);
  if (markers.length === 0) {
    ok(`非论文目录（无 .pmeta）: ${path.basename(dir)}`);
    return;
  }
  for (const marker of markers) {
    console.log(`\n[论文树] ${path.relative(PROJECT_ROOT, dir)}`);
    collectIds(dir);
    validateMarker(marker, dir);
    validateSkeleton(path.join(dir, "skeleton"));
    // 概念统一在根目录 concepts/，论文内不再有 concepts 目录
    const rootConcepts = path.join(PROJECT_ROOT, "concepts");
    if (fs.existsSync(rootConcepts)) {
      validateConcepts(rootConcepts);
    } else {
      ok("根目录无 concepts 目录（跳过概念校验）");
    }
  }
}

function findFile(dir, pattern) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return null;
  }
  for (const e of entries) {
    if (e.isFile() && pattern.test(e.name)) return path.join(dir, e.name);
  }
  return null;
}

function validateForest(forestFile, dir) {
  let raw;
  try {
    raw = fs.readFileSync(forestFile, "utf8");
  } catch {
    return fail(`无法读取森林容器 ${forestFile}`);
  }
  let f;
  try {
    f = JSON.parse(raw);
  } catch {
    return fail(`森林容器不是合法 JSON: ${path.basename(forestFile)}`);
  }
  // type 字段可选，不做强制要求（靠 .forest.json 扩展名识别）
  // 兼容两种格式：顶层 id/title 或 details.id/title
  const fid = f.details?.id || f.id;
  const ftitle = f.details?.title || f.title;
  if (!fid || !ftitle) return fail("forest.json 缺 id / title");
  if (AREA === "writing") {
    const relParts = path.relative(PROJECT_ROOT, dir).split(path.sep);
    const expected = relParts[1] === "surveys" ? "MS" : relParts[1] === "researches" ? "MR" : "";
    if (expected) {
      const pattern = new RegExp(`^${expected}\\d+-[A-Za-z0-9][A-Za-z0-9._-]*$`);
      if (!pattern.test(String(fid).trim())) {
        fail(`写作区 id 命名非法：${relParts[1]} 下必须使用 ${expected}<数字>-<名称>（当前 "${fid}"）`);
      }
    }
  }
  // trees 兼容数组格式和 {master,slave,reference} 对象格式
  const isArr = Array.isArray(f.trees);
  const isObj = f.trees && typeof f.trees === "object" && !Array.isArray(f.trees);
  if (!isArr && !isObj) return fail("forest.json 的 trees 必须是非空数组或 {master,slave,reference} 对象");
  if (isArr && f.trees.length === 0) return fail("forest.json 的 trees 数组不能为空");
  if (isObj) {
    // 旧格式：{master, slave, reference}；reference 已废弃，只允许空数组/省略
    const allTrees = [];
    if (f.trees.master) allTrees.push(f.trees.master);
    if (Array.isArray(f.trees.slave)) allTrees.push(...f.trees.slave);
    if (allTrees.length === 0) return fail("forest.json 的 trees 对象中无子树");
    for (const key of ["reference", "references"]) {
      const value = f.trees[key];
      const count = Array.isArray(value) ? value.length : value && typeof value === "object" ? Object.keys(value).length : value ? 1 : 0;
      if (count > 0) {
        fail(`引用树已废弃：trees.${key} 必须为空数组或省略。被引论文应作为独立研究论文解析（只保留主树/从树）`);
      }
    }
  }
  // 引用树已废弃：被引论文改为独立研究论文（只允许主树/从树），禁止 ref-* 与 refs 目录
  const entryId = (t) => (typeof t === "string" ? t : (t && typeof t === "object" ? t.id : null));
  const rawTreeEntries = isArr ? f.trees : [
    ...(f.trees.master ? [f.trees.master] : []),
    ...(Array.isArray(f.trees.slave) ? f.trees.slave : []),
  ];
  const treeIds = [];
  for (const entry of rawTreeEntries) {
    const tid = entryId(entry);
    if (!tid) { fail("forest.json 的 trees 中有缺 id 的项"); continue; }
    if (/^(refs|references)$/i.test(String(tid).trim()) || /^ref-/i.test(String(tid).trim())) {
      fail(`引用树已废弃：trees 中不允许出现引用树 id "${tid}"（被引论文应作为独立研究论文解析，不再建 ref-<缩写>/refs 树）`);
      continue;
    }
    treeIds.push(tid);
  }
  // 遗留引用树目录（即使 forest.json 已不列出，也不允许残留）
  const treesDir = path.join(dir, "trees");
  try {
    for (const item of fs.readdirSync(treesDir, { withFileTypes: true })) {
      if (item.isDirectory() && /^(refs|ref-.+)$/i.test(item.name)) {
        fail(`发现旧引用树目录 trees/${item.name}：引用树已废弃（被引论文应作为独立研究论文解析），请删除该目录`);
      }
    }
  } catch {
    // trees 目录缺失由后续子树检查报错
  }
  // 校验每棵子树（从 trees 提取 id 列表）
  for (const tid of treeIds) {
    const tdir = path.join(dir, "trees", tid);
    if (!fs.existsSync(path.join(tdir, `${tid}.pmeta`))) {
      fail(`森林子树缺标记: trees/${tid}/${tid}.pmeta`);
      continue;
    }
    console.log(`  [子树] ${tid}`);
    collectIds(tdir);
    validateMarker(path.join(tdir, `${tid}.pmeta`), tdir);
    validateSkeleton(path.join(tdir, "skeleton"));
    // 概念统一在根目录 concepts/，子树不再有 concepts 目录
    const rootConcepts2 = path.join(PROJECT_ROOT, "concepts");
    if (fs.existsSync(rootConcepts2)) {
      ok(`${tid}: 使用根目录共享概念`);
    } else {
      ok(`${tid}: 根目录无 concepts（跳过概念校验）`);
    }
  }
  ok(`森林容器合法: ${path.basename(forestFile)} (${treeIds.length} 棵子树)`);
  validateAgentsRegistry(dir, f.details?.type || "survey");
  const isSurveyForest =
    f.details?.type === "survey" ||
    (!f.details?.type && /surveys/i.test(path.basename(path.dirname(dir))));
  if (isSurveyForest) validateSurveyCitations(dir, f);
}

// ---------- 综述被引论文覆盖校验 ----------
// 匹配逻辑与 src/data.js 的 citationSourceKey / citationAliasKey / researchIdSuffixKey / matchCitedResearchForests 保持同步。
// 规则（用户确认）：综述先从正文参考文献中按重要性选定要解析的被引论文（至少 1 篇），选定后再查库去重；
// 门禁只要求「至少 1 篇被引论文已落实为库内研究论文森林（新解析或复用）」，不要求全部登记文献都已解析，也不要求登记前在库。
function normAlnum(value) {
  return String(value == null ? "" : value).toLowerCase().replace(/[^a-z0-9]/g, "");
}
function citationSourceKey(value) {
  const raw = String(value == null ? "" : value).trim().toLowerCase();
  if (!raw) return "";
  const arxiv = raw.match(/(\d{4}\.\d{4,5})(?:v\d+)?/);
  if (arxiv) return `arxiv:${arxiv[1]}`;
  const text = raw
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/^doi:\s*/, "")
    .replace(/\/+$/, "");
  return normAlnum(text) || text;
}
function citationAliasKey(name) {
  return normAlnum(
    String(name == null ? "" : name)
      .replace(/^ref-/i, "")
      .replace(/^(?:\d+-)+/, "")
  );
}
function researchIdSuffixKey(id) {
  const text = String(id == null ? "" : id).trim();
  const dash = text.indexOf("-");
  return normAlnum(dash >= 0 ? text.slice(dash + 1) : text);
}
let researchCandidateCache = null;
function loadResearchCandidates() {
  if (researchCandidateCache) return researchCandidateCache;
  const list = [];
  const seenDirs = new Set();
  const baseRoots = [];
  if (CATALOG_ROOT && path.resolve(CATALOG_ROOT) !== path.resolve(PROJECT_ROOT)) baseRoots.push(CATALOG_ROOT);
  baseRoots.push(PROJECT_ROOT);
  for (const baseRoot of baseRoots) {
  const config = loadDirsConfigFor(baseRoot);
  for (const root of config.roots || []) {
    const resolved = resolveRoot(root.path, baseRoot);
    const rootBase = path.basename(resolved.replace(/[\\/]+$/, ""));
    const rootIsSurvey = /survey/i.test(rootBase) || /surveys?/i.test(root.path || "");
    let topDirs = [];
    try {
      topDirs = fs.readdirSync(resolved, { withFileTypes: true }).filter((e) => e.isDirectory() && !e.name.startsWith("."));
    } catch {
      continue;
    }
    for (const e of topDirs) {
      const dir = path.join(resolved, e.name);
      if (seenDirs.has(dir)) continue;
      seenDirs.add(dir);
      let files = [];
      try {
        files = fs.readdirSync(dir).filter((n) => n.endsWith(".forest.json"));
      } catch {
        continue;
      }
      for (const name of files) {
        let f;
        try {
          f = JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"));
        } catch {
          continue;
        }
        const type = f?.details?.type || (rootIsSurvey ? "survey" : "");
        if (type === "survey") continue;
        const id = String(f?.details?.id || f?.id || "").trim();
        if (!id) continue;
        const title = String(f?.details?.title || f?.title || "").trim();
        const source = f?.details?.source || f?.source || "";
        list.push({
          id,
          title,
          sourceKey: citationSourceKey(source),
          aliasKey: researchIdSuffixKey(id),
          titleKey: normAlnum(title),
        });
      }
    }
  }
  }
  researchCandidateCache = list;
  return list;
}
function validateSurveyCitations(dir, forest) {
  const regFile = path.join(dir, "agents.json");
  if (!fs.existsSync(regFile)) {
    return fail("综述未登记被引论文（agents.json 缺失）；需按 survey-reader 登记被引论文（role:\"reference\"），并至少落实 1 篇被引论文研究树（新解析或复用）");
  }
  let reg;
  try {
    reg = JSON.parse(fs.readFileSync(regFile, "utf8"));
  } catch {
    return fail("综述 agents.json 不是合法 JSON：无法核对被引论文是否落实");
  }
  const refs = (Array.isArray(reg.children) ? reg.children : []).filter((c) => c && c.role === "reference");
  if (refs.length === 0) {
    return fail("综述 agents.json 未登记任何被引论文（role:\"reference\"）；需按 survey-reader 登记被引论文，并至少落实 1 篇被引论文研究树（新解析或复用）");
  }
  const candidates = loadResearchCandidates();
  const matchedIds = [];
  const pending = [];
  for (const ref of refs) {
    const refSource = citationSourceKey(ref.source);
    const refSourceAlnum = normAlnum(ref.source);
    const refAlias = citationAliasKey(ref.name);
    const hit = candidates.find((c) => {
      const bySource = Boolean(refSource && c.sourceKey && refSource === c.sourceKey);
      const byAlias = Boolean(refAlias && c.aliasKey && refAlias === c.aliasKey);
      const byTitle = Boolean(c.titleKey && c.titleKey.length >= 12 && refSourceAlnum.includes(c.titleKey));
      return bySource || byAlias || byTitle;
    });
    if (hit) {
      if (!matchedIds.includes(hit.id)) matchedIds.push(hit.id);
    } else {
      pending.push(`${ref.name || "(未命名)"}${ref.source ? `(${ref.source})` : ""}`);
    }
  }
  if (matchedIds.length === 0) {
    const sample = pending.slice(0, 5).join("；");
    return fail(`综述未落实任何被引论文研究树：agents.json 登记 ${refs.length} 篇被引论文，但库内研究论文森林中没有任何匹配；请按重要性至少落实 1 篇（已在库→复用；不在库→开子智能体解析为 references/researches/R<编号>-<缩写>），并在 agents.json 保留登记。待解析示例：${sample || "（无）"}`);
  }
  ok(`综述被引论文已落实：${matchedIds.length}/${refs.length} 篇匹配到研究论文森林（${matchedIds.slice(0, 5).join(", ")}）`);
}

// 引用扩展注册表校验：结构约束 + 数量门槛（质量优先，不设资源性上限）
// 设计原则：解析质量优先，不因省 token 而限制引用数量。
// 保留：L3+ 禁止（防无限套娃）、L2 必须首创源头、subagent 框架必填。
// 移除：全局预算上限、L1 篇数上限（它们会与"每分类≥2/论文≥5"门槛冲突）。
function validateAgentsRegistry(dir, paperType) {
  const regFile = path.join(dir, "agents.json");
  if (!fs.existsSync(regFile)) {
    // 旧版单树包可无 agents.json；森林容器建议有。不 FAIL，仅提示。
    ok(`无 agents.json（旧包可忽略；森林建议补注册表）`);
    return;
  }
  let reg;
  try {
    reg = JSON.parse(fs.readFileSync(regFile, "utf8"));
  } catch {
    return fail(`agents.json 不是合法 JSON: ${path.basename(regFile)}`);
  }
  const children = Array.isArray(reg.children) ? reg.children : [];
  if (!reg.root || !reg.root.role) return fail("agents.json 缺 root 或 root.role");
  const validRoles = ["survey", "research", "classification", "reference"];
  const validStates = ["writing", "down"];
  const validSubagents = ["paper-reader", "survey-reader", "research-reader"];
  const names = new Set();
  let refs = 0;
  let depth2 = 0;
  let depth3plus = 0;
  let refsNoSubagent = 0;
  let refsNoSource = 0;
  let refsNoConfidence = 0;
  const classCount = children.filter((c) => c.role === "classification").length;
  for (const c of children) {
    if (!c.name) return fail(`agents.json children 项缺 name`);
    if (names.has(c.name)) return fail(`agents.json 名称重复: ${c.name}`);
    names.add(c.name);
    if (!validRoles.includes(c.role)) return fail(`agents.json 非法 role: ${c.role}`);
    if (!validStates.includes(c.state)) return fail(`agents.json 非法 state: ${c.state}`);
    if (c.role === "reference") {
      refs++;
      const d = c.depth == null ? 1 : Number(c.depth);
      if (d === 2) depth2++;
      else if (d >= 3) depth3plus++;
      // reference 必须标注 subagent 框架（决定用 paper-reader 还是 survey-reader）
      if (!c.subagent || !validSubagents.includes(c.subagent)) {
        refsNoSubagent++;
        fail(`agents.json reference "${c.name}" 缺 subagent 框架（须为 paper-reader 或 survey-reader）`);
      }
      // source 与 confidence 是"延迟解析接口"，必填
      if (!c.source) {
        refsNoSource++;
        fail(`agents.json reference "${c.name}" 缺 source（arXiv ID/DOI/URL，供延迟下载）`);
      }
      if (c.confidence == null) {
        refsNoConfidence++;
        fail(`agents.json reference "${c.name}" 缺 confidence（摘要预判后的四维加权值）`);
      }
    }
  }
  // 结构约束（质量相关，保留）：
  // 1) L3+ 引用链深度 ≥3 禁止（防无限套娃）
  if (depth3plus > 0) return fail(`agents.json 存在 depth≥3 的引用（引用链最多 2 层）`);
  // 2) L2 必须首创源头（T 拉满）+ 独立来源 ≥2，且 L2 只允许 1 篇
  if (depth2 > 1) return fail(`agents.json L2(depth=2) 引用数 ${depth2} 超过上限 1（L2 须为首创源头，最多 1 篇）`);
  // 3) reference 的 confidence 必须达到对应门槛（L1 论文≥90 / 综述≥60；L2 ≥95）
  const confThreshold = paperType === "survey" ? 60 : 90;
  for (const c of children) {
    if (c.role !== "reference" || c.confidence == null) continue;
    const d = c.depth == null ? 1 : Number(c.depth);
    const thr = d >= 2 ? 95 : confThreshold;
    if (Number(c.confidence) < thr) {
      fail(`agents.json reference "${c.name}" confidence=${c.confidence} < 门槛 ${thr}（L${d === 1 ? 1 : 2}）`);
    }
  }
  // 数量门槛（硬性 FAIL，质量优先）：仅综述要求每分类≥2 篇；研究论文不再触发被引论文解析，不设引用数门槛
  const minRefs = paperType === "survey" ? 2 * classCount : 0;
  if (minRefs > 0 && refs < minRefs) {
    return fail(`agents.json 引用数 ${refs} < 门槛 ${minRefs}（综述每分类≥2；被引论文登记不完整）`);
  }
  ok(`agents.json 合法 (root=${reg.root.role}, refs=${refs}, L2=${depth2}, subagent缺=${refsNoSubagent}, source缺=${refsNoSource}, conf缺=${refsNoConfidence})`);
}

function validateMarker(markerPath, treeDir) {
  let raw;
  try {
    raw = fs.readFileSync(markerPath, "utf8");
  } catch {
    return fail(`无法读取标记文件 ${markerPath}`);
  }
  let m;
  try {
    m = JSON.parse(raw);
  } catch {
    return fail(`标记文件不是合法 JSON: ${path.basename(markerPath)}`);
  }
  if (m.formatVersion !== 1) return fail("formatVersion 必须为 1");
  // 兼容两种格式：顶层 id/name 或 details.id/title
  const mid = m.details?.id || m.id;
  const mname = m.details?.title || m.name || m.details?.name;
  if (!mid || !mname) return fail("id / name 缺失");
  // summary 兼容两种格式：顶层 summary 或 root.summary
  const msummary = m.summary || m.root?.summary;
  if (!msummary || msummary.length > 40)
    return fail("summary 缺失或过长(>40字)");
  if (typeof m.meta?.status !== "string") return fail("meta.status 缺失");
  // 标记文件命名应与 id 一致（兼容 details.id 或顶层 id）
  const expectedId = m.details?.id || m.id;
  const expected = path.join(treeDir, expectedId + ".pmeta");
  if (path.resolve(markerPath) !== path.resolve(expected)) {
    return fail(`标记文件名应等于 ${expectedId}.pmeta，期望 ${path.basename(expected)}`);
  }
  ok(`标记文件合法: ${path.basename(markerPath)} (status=${m.meta.status})`);
}

function parseFrontmatter(md) {
  const m = md.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!m) return null;
  const body = m[1];
  const yamlLike = body
    .replace(/\r?\n/g, "\n")
    .split("\n")
    .filter((l) => !/^\s*#/.test(l));
  // 轻量解析 YAML：仅处理 id/type/title/summary/status/anchor/children/links/wikipedia/confidence
  const obj = {};
  let inLinks = false;
  let inWiki = false;
  let inChildren = false;
  const links = [];
  const wikipedia = [];
  const children = [];
  for (const line of yamlLike) {
    if (/^\s*children:/.test(line)) { inChildren = true; inLinks = false; inWiki = false; continue; }
    if (/^\s*links:/.test(line)) { inLinks = true; inWiki = false; inChildren = false; continue; }
    if (/^\s*wikipedia:/.test(line)) { inWiki = true; inLinks = false; inChildren = false; continue; }
    if (inChildren) {
      if (/^\s*-/.test(line)) {
        const cm = line.match(/^\s*-\s*(.+?)\s*$/);
        if (cm?.[1]) children.push(cm[1]);
      } else { inChildren = false; }
    }
    if (inLinks) {
      if (/^\s*-/.test(line)) {
        const tm = line.match(/\{\s*target:\s*(\S+),\s*rel:\s*(\S+)\s*\}/);
        if (tm) links.push({ target: tm[1], rel: tm[2] });
      } else { inLinks = false; }
    }
    if (inWiki) {
      if (/^\s*-/.test(line)) {
        const wm = line.match(/^\s*-\s*["']?(.+?)["']?\s*$/);
        if (wm && wm[1]) wikipedia.push(wm[1]);
      } else { inWiki = false; }
    }
    if (!inLinks && !inWiki && !inChildren) {
      const km = line.match(/^(\w+):\s*(.+)$/);
      if (km) {
        if (km[1] === "children" && /^\[.*\]$/.test(km[2].trim())) {
          obj.children = km[2].trim().replace(/^\[|\]$/g, "").split(",").map((s) => s.trim()).filter(Boolean);
        } else {
          obj[km[1]] = km[2].replace(/^"|"$/g, "");
        }
      }
    }
  }
  if (children.length) obj.children = children;
  else if (!obj.children) obj.children = [];
  obj._links = links;
  obj._wikipedia = wikipedia;
  return obj;
}

function validateNodeFile(file, treeDir) {
  const rel = path.relative(treeDir, file).replace(/\\/g, "/");
  const md = fs.readFileSync(file, "utf8");
  const fm = parseFrontmatter(md);
  // pmeta 格式中骨架文件无需 frontmatter（元数据在 pmeta 里），有则校验
  if (!fm) return; // 无 frontmatter 的骨架文件直接跳过（pmeta 格式）
  if (!fm.id) return fail(`${rel}: 缺 id`);
  if (!["skeleton", "concept"].includes(fm.type))
    return fail(`${rel}: type 必须是 skeleton|concept，得到 "${fm.type}"`);
  if (!fm.summary || fm.summary.length > 30)
    return fail(`${rel}: summary 缺失或过长(>30字符)`);
  if (!["draft", "verified"].includes(fm.status))
    return fail(`${rel}: status 必须是 draft|verified，得到 "${fm.status}"`);
  for (const l of fm._links) {
    if (!l.target) return fail(`${rel}: links 项缺 target`);
  }
  if (fm.confidence && !["high", "medium", "low"].includes(fm.confidence))
    return fail(`${rel}: confidence 必须是 high|medium|low，得到 "${fm.confidence}"`);
  for (const w of fm._wikipedia) {
    if (!/^https?:\/\/.+\.wikipedia\.org\//.test(w) &&
        !/^https?:\/\/zh\.wikipedia\.org\//.test(w) &&
        !/^https?:\/\/en\.wikipedia\.org\//.test(w))
      return fail(`${rel}: wikipedia 项不是合法维基 URL: ${w}`);
  }
  for (const c of fm.children || []) {
    if (c === "null" || c === "[]") continue;
    if (!c) return fail(`${rel}: children 项为空`);
    if (!ids.has(c)) return fail(`${rel}: children 引用了不存在的节点 id "${c}"`);
  }
  ok(`${rel} (${fm.type}, ${fm.status}${fm.confidence ? ", " + fm.confidence : ""})`);
}

function validateSkeleton(dir) {
  if (!fs.existsSync(dir)) return fail(`skeleton 目录不存在: ${dir}`);
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, e.name);
      if (e.isDirectory()) walk(full);
      else if (/\.md$/.test(e.name)) validateNodeFile(full, dir);
    }
  };
  walk(dir);
}

function validateConcepts(dir) {
  if (!fs.existsSync(dir)) return fail(`concepts 目录不存在: ${dir}`);
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, e.name);
      if (e.isDirectory()) walk(full);
      else if (/\.md$/.test(e.name) && e.name !== "_index.md")
        validateNodeFile(full, dir);
    }
  };
  walk(dir);
}

// 预先收集一棵树内所有节点 id（skeleton + 根目录 concepts），供 children/links 完整性校验
function collectIds(treeDir) {
  ids.clear();
  // 收集 skeleton 节点 id
  const skelDir = path.join(treeDir, "skeleton");
  if (fs.existsSync(skelDir)) {
    const walk = (d) => {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        const full = path.join(d, e.name);
        if (e.isDirectory()) walk(full);
        else if (/\.md$/.test(e.name) && e.name !== "_index.md") {
          const fm = parseFrontmatter(fs.readFileSync(full, "utf8"));
          if (fm?.id) ids.add(fm.id);
        }
      }
    };
    walk(skelDir);
  }
  // 收集根目录 concepts 节点 id
  const rootConcepts = path.join(PROJECT_ROOT, "concepts");
  if (fs.existsSync(rootConcepts)) {
    const walk = (d) => {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        const full = path.join(d, e.name);
        if (e.isDirectory()) walk(full);
        else if (/\.md$/.test(e.name) && e.name !== "_index.md") {
          const fm = parseFrontmatter(fs.readFileSync(full, "utf8"));
          if (fm?.id) ids.add(fm.id);
        }
      }
    };
    walk(rootConcepts);
  }
}

// ---------- 主流程 ----------
const config = loadDirsConfig();
console.log(`论文树扫描 (dirs.json v${config.version}, ${STRICT ? "strict" : "normal"})`);
console.log("=".repeat(60));

for (const root of config.roots || []) {
  const resolved = resolveRoot(root.path, PROJECT_ROOT);
  console.log(`\n[根目录] ${root.path} (origin=${root.origin})`);
  if (!fs.existsSync(resolved)) {
    if (root.origin === "llm") {
      ok(`llm 根目录尚未创建（首次解析时自动创建）: ${resolved}`);
    } else {
      fail(`根目录不存在: ${resolved}`);
    }
    continue;
  }
  const topDirs = fs.readdirSync(resolved, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith("."));
  if (topDirs.length === 0) {
    ok("空目录，尚无论文树");
  }
  for (const d of topDirs) {
    validatePaperTree(path.join(resolved, d.name));
  }
}

// 识别准确性检查（T6）：任何被跳过子结构目录都不应被识别为论文树
console.log("\n[校验] 非论文目录不应被识别:");
let ignoreChecks = 0;
const sourceDir = path.join(PROJECT_ROOT, "papers");
for (const d of fs.existsSync(sourceDir) ? fs.readdirSync(sourceDir, { withFileTypes: true }).filter(e => e.isDirectory()) : []) {
  const full = path.join(sourceDir, d.name);
  const subBad = ["source", "skeleton", "concepts", "outputs", "incoming"]
    .some((s) => fs.existsSync(path.join(full, s)) && fs.existsSync(path.join(full, s + "/../" + d.name + ".pmeta")) === false);
  // 子结构目录本身不允许有 .pmeta（它们不是论文树）
  for (const sub of ["source", "skeleton", "concepts", "outputs"]) {
    const subPath = path.join(full, sub);
    if (fs.existsSync(subPath)) {
      const inner = findMarkers(subPath, 0, 2, []);
      if (inner.length > 0) {
        ignoreChecks++;
        fail(`${sub} 子目录内含 .pmeta（不应被识别为论文树）: ${inner.join(", ")}`);
      }
    }
  }
}
if (ignoreChecks === 0) ok("子结构目录无伪标记（T6 通过）");

console.log("\n" + (exitCode === 0 ? "✔ 全部校验通过" : "✘ 存在校验失败项"));
process.exit(exitCode);
