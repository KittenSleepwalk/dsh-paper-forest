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
const PROJECT_ROOT = path.resolve(
  rootArg || process.env.PAPER_FOREST_ROOT || path.resolve(__dirname, ".."),
);
const STRICT = process.argv.includes("--strict");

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

function loadDirsConfig() {
  const configPath = path.join(PROJECT_ROOT, "dirs.json");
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
  // trees 兼容数组格式和 {master,slave,reference} 对象格式
  const isArr = Array.isArray(f.trees);
  const isObj = f.trees && typeof f.trees === "object" && !Array.isArray(f.trees);
  if (!isArr && !isObj) return fail("forest.json 的 trees 必须是非空数组或 {master,slave,reference} 对象");
  if (isArr && f.trees.length === 0) return fail("forest.json 的 trees 数组不能为空");
  if (isObj) {
    // 旧格式：{master, slave, reference}
    const allTrees = [];
    if (f.trees.master) allTrees.push(f.trees.master);
    if (Array.isArray(f.trees.slave)) allTrees.push(...f.trees.slave);
    if (Array.isArray(f.trees.reference)) allTrees.push(...f.trees.reference);
    if (allTrees.length === 0) return fail("forest.json 的 trees 对象中无子树");
  }
  // 校验每棵子树（从 trees 提取 id 列表）
  const treeIds = isArr ? f.trees : (() => {
    const ids = [];
    if (f.trees.master) ids.push(typeof f.trees.master === "string" ? f.trees.master : f.trees.master.id);
    if (Array.isArray(f.trees.slave)) ids.push(...f.trees.slave.map(t => typeof t === "string" ? t : t.id));
    if (Array.isArray(f.trees.reference)) ids.push(...f.trees.reference.map(t => typeof t === "string" ? t : t.id));
    return ids;
  })();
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
  const validSubagents = ["paper-reader", "survey-reader"];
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
  // 数量门槛（硬性 FAIL，质量优先）：综述每分类≥2 篇、论文≥5 篇
  const minRefs = paperType === "survey" ? 2 * classCount : 5;
  if (minRefs > 0 && refs < minRefs) {
    return fail(`agents.json 引用数 ${refs} < 门槛 ${minRefs}（综述每分类≥2 / 论文≥5；文献树不完整）`);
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
