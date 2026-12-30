import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, extname, join, relative } from "node:path";
import {
  LIMITS,
  asArray,
  asString,
  countBy,
  isObject,
  resolveInside,
  shortError,
  toPosix,
  truncate,
  uniqueStrings,
} from "./shared.js";

function readJsonFile(file) {
  const raw = readFileSync(file, "utf8").replace(/^\uFEFF/, "");
  return JSON.parse(raw);
}

function safeReadJson(file, warnings, label) {
  try {
    if (!existsSync(file)) return null;
    return readJsonFile(file);
  } catch (error) {
    warnings.push(`${label}: ${shortError(error)}`);
    return null;
  }
}

function isDirectory(path) {
  try {
    return statSync(path).isDirectory();
  } catch {
    return false;
  }
}

function isFile(path) {
  try {
    return statSync(path).isFile();
  } catch {
    return false;
  }
}

function listDirectories(path) {
  try {
    return readdirSync(path, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort((a, b) => a.localeCompare(b, "zh-CN"));
  } catch {
    return [];
  }
}

function listFiles(path) {
  try {
    return readdirSync(path, { withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => entry.name)
      .sort();
  } catch {
    return [];
  }
}

function stripBom(raw) {
  return raw.replace(/^\uFEFF/, "");
}

export function parseFrontmatter(text) {
  const raw = stripBom(asString(text));
  if (!raw.startsWith("---\n") && !raw.startsWith("---\r\n")) {
    return { frontmatter: {}, body: raw };
  }
  const normalized = raw.replace(/\r\n/g, "\n");
  const end = normalized.indexOf("\n---\n", 4);
  if (end === -1) return { frontmatter: {}, body: raw };
  const yaml = normalized.slice(4, end);
  const body = normalized.slice(end + 5).replace(/^\n/, "");
  const frontmatter = {};
  let currentKey = null;
  let currentList = null;
  for (const line of yaml.split("\n")) {
    if (!line.trim()) continue;
    if (/^[A-Za-z0-9_-]+:\s*/.test(line) && !/^\s/.test(line)) {
      const index = line.indexOf(":");
      const key = line.slice(0, index).trim();
      const rest = line.slice(index + 1).trim();
      currentKey = key;
      currentList = null;
      if (!rest) {
        frontmatter[key] = [];
        currentList = frontmatter[key];
      } else if (rest.startsWith("[") && rest.endsWith("]")) {
        frontmatter[key] = rest
          .slice(1, -1)
          .split(",")
          .map((item) => unquote(item.trim()))
          .filter(Boolean);
      } else {
        frontmatter[key] = unquote(rest);
      }
      continue;
    }
    if (!currentList) continue;
    const itemMatch = line.match(/^\s*-\s+(.*)$/);
    if (itemMatch) {
      const item = itemMatch[1].trim();
      if (item.startsWith("{") && item.endsWith("}")) {
        const flow = parseFlowMapping(item);
        if (flow) currentList.push(flow);
        continue;
      }
      const kv = item.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
      if (kv) {
        currentList.push({ [kv[1]]: unquote(kv[2].trim()) });
      } else {
        currentList.push(unquote(item));
      }
      continue;
    }
    const nested = line.match(/^\s+([A-Za-z0-9_-]+):\s*(.*)$/);
    if (nested) {
      const last = currentList[currentList.length - 1];
      if (isObject(last)) {
        last[nested[1]] = unquote(nested[2].trim());
      } else {
        currentList.push({ [nested[1]]: unquote(nested[2].trim()) });
      }
    }
  }
  return { frontmatter, body };
}

function parseFlowMapping(text) {
  const inner = asString(text).trim().replace(/^\{/, "").replace(/\}$/, "").trim();
  if (!inner) return {};
  const result = {};
  for (const part of splitFlow(inner)) {
    const index = part.indexOf(":");
    if (index === -1) continue;
    const key = unquote(part.slice(0, index).trim());
    if (!key) continue;
    result[key] = unquote(part.slice(index + 1).trim());
  }
  return result;
}

function splitFlow(text) {
  const parts = [];
  let current = "";
  let quote = "";
  let depth = 0;
  for (const char of asString(text)) {
    if (quote) {
      current += char;
      if (char === quote) quote = "";
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      current += char;
      continue;
    }
    if (char === "{" || char === "[") depth += 1;
    if (char === "}" || char === "]") depth = Math.max(0, depth - 1);
    if (char === "," && depth === 0) {
      if (current.trim()) parts.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function unquote(value) {
  const text = asString(value).trim();
  if (
    (text.startsWith('"') && text.endsWith('"')) ||
    (text.startsWith("'") && text.endsWith("'"))
  ) {
    return text.slice(1, -1);
  }
  return text;
}

function firstLine(value, max = 120) {
  const text = asString(value).replace(/\s+/g, " ").trim();
  return truncate(text, max);
}

export function libraryShape(root) {
  if (!root) return { ok: false, reason: "未配置论文库根目录" };
  if (!existsSync(root)) return { ok: false, reason: `目录不存在：${root}` };
  if (!isDirectory(root)) return { ok: false, reason: `不是目录：${root}` };
  const references = join(root, "references");
  const hasRefs = isDirectory(references);
  const hasDirs = isFile(join(root, "dirs.json"));
  if (!hasRefs && !hasDirs) {
    return {
      ok: false,
      reason: "目录里没有 references/ 或 dirs.json，看起来不是论文森林仓库",
    };
  }
  return { ok: true, references };
}

function forestJsonFile(paperDir) {
  const preferred = join(paperDir, `${basename(paperDir)}.forest.json`);
  if (isFile(preferred)) return preferred;
  const candidates = listFiles(paperDir).filter((name) => name.endsWith(".forest.json"));
  if (candidates.length === 0) return null;
  return join(paperDir, candidates[0]);
}

function normalizeTreeEntries(data, paperDir, warnings) {
  const entries = [];
  const push = (id, title, address) => {
    const textId = asString(id).trim();
    if (!textId) return;
    entries.push({
      id: textId,
      title: asString(title).trim() || textId,
      address: asString(address).trim() || `trees/${textId}/${textId}.pmeta`,
    });
  };

  if (Array.isArray(data?.trees)) {
    for (const item of data.trees) {
      if (typeof item === "string") push(item, item, `trees/${item}/${item}.pmeta`);
      else if (isObject(item)) push(item.id, item.title, item.address);
    }
  } else if (isObject(data?.trees)) {
    const master = data.trees.master;
    if (isObject(master)) push(master.id ?? "master", master.title, master.address);
    for (const key of ["slave", "slaves", "reference", "references"]) {
      for (const item of asArray(data.trees[key])) {
        if (typeof item === "string") push(item, item, `trees/${item}/${item}.pmeta`);
        else if (isObject(item)) push(item.id, item.title, item.address);
      }
    }
  }

  if (entries.length === 0) {
    const treesDir = join(paperDir, "trees");
    for (const treeId of listDirectories(treesDir)) {
      const file = join(treesDir, treeId, `${treeId}.pmeta`);
      if (isFile(file)) {
        push(treeId, treeId, `trees/${treeId}/${treeId}.pmeta`);
      } else {
        const pmetas = listFiles(join(treesDir, treeId)).filter((name) => name.endsWith(".pmeta"));
        if (pmetas.length > 0) push(treeId, treeId, `trees/${treeId}/${pmetas[0]}`);
      }
    }
    if (entries.length > 0) warnings.push(`${basename(paperDir)}: forest.json 未列出树，已回退扫描 trees/`);
  }

  const seen = new Set();
  return entries.filter((entry) => {
    if (seen.has(entry.id)) return false;
    seen.add(entry.id);
    return true;
  });
}

function resolveAddress(root, paperDir, address) {
  if (!address) return null;
  const candidates = [];
  const rootRelative = resolveInside(root, address);
  if (rootRelative) candidates.push(rootRelative);
  const paperRelative = resolveInside(paperDir, address);
  if (paperRelative) candidates.push(paperRelative);
  for (const candidate of candidates) {
    if (isFile(candidate)) return candidate;
  }
  return null;
}

const PMETA_MAX_DEPTH = 256;

function walkPmeta(node, visitor, parent = null, depth = 0, uid = "", ancestors = new Set()) {
  if (!isObject(node) || depth > PMETA_MAX_DEPTH) return;
  const id = asString(node.id).trim();
  if (id && ancestors.has(id)) return;
  const nextAncestors = id ? new Set(ancestors).add(id) : ancestors;
  const currentUid = uid ? `${uid}/${id || "node"}` : id || "root";
  visitor(node, parent, depth, currentUid);
  walkPmetaChildren(node, id, visitor, node, depth, currentUid, nextAncestors, 0);
}

function walkPmetaChildren(node, ownId, visitor, parent, depth, uid, ancestors, wrapperHops) {
  if (depth >= PMETA_MAX_DEPTH || wrapperHops > PMETA_MAX_DEPTH) return;
  for (const [index, child] of asArray(node.children).entries()) {
    if (!isObject(child)) continue;
    const childId = asString(child.id).trim();
    const childUid = `${uid}:${index}`;
    if (ownId && childId === ownId) {
      // 有些综述把完整树包在一个与根同 id 的外壳节点里（如 S12-MECIoT）。
      // 这里不重复访问外壳本身，只下钻它的 children，避免丢整棵树。
      walkPmetaChildren(child, ownId, visitor, parent, depth, `${childUid}:self`, ancestors, wrapperHops + 1);
      continue;
    }
    walkPmeta(child, visitor, parent, depth + 1, childUid, ancestors);
  }
}

export function inspectPmeta(pmeta) {
  const nodes = [];
  const concepts = new Map();
  let skeletonCount = 0;
  walkPmeta(pmeta, (node, parent, depth, uid) => {
    const id = asString(node.id).trim();
    const tag = asString(node.tag).trim();
    nodes.push({
      id,
      uid,
      title: asString(node.name).trim() || asString(node.title).trim() || id,
      tag,
      summary: asString(node.summary).trim(),
      address: asString(node.address).trim(),
      depth,
      parentId: parent ? asString(parent.id).trim() : null,
    });
    if (tag.includes("概念") || id.startsWith("concept-")) {
      concepts.set(id, {
        id,
        title: asString(node.name).trim() || id,
        summary: asString(node.summary).trim(),
        address: asString(node.address).trim(),
        parentNodeId: parent ? asString(parent.id).trim() : null,
      });
    } else {
      skeletonCount += 1;
    }
  });
  return { nodeCount: nodes.length, skeletonCount, concepts };
}

function sourceFiles(paperDir) {
  const sourceDir = join(paperDir, "source");
  const files = [];
  for (const name of listFiles(sourceDir)) {
    if (name.toLowerCase().endsWith(".md")) files.push(join(sourceDir, name));
  }
  if (files.length === 0) {
    for (const dirName of listDirectories(sourceDir)) {
      for (const name of listFiles(join(sourceDir, dirName))) {
        if (name.toLowerCase().endsWith(".md")) files.push(join(sourceDir, dirName, name));
      }
    }
  }
  return files;
}

function pickSources(files) {
  const english = files.find((file) => !/_zh\.md$/i.test(file)) ?? null;
  const chinese = files.find((file) => /_zh\.md$/i.test(file)) ?? null;
  return { en: english, zh: chinese };
}

function scanForest(root, base, dirName, warnings, conceptAppearances) {
  const paperDir = join(base, dirName);
  const jsonFile = forestJsonFile(paperDir);
  const data = jsonFile ? safeReadJson(jsonFile, warnings, `${dirName}.forest.json`) : null;
  const firstPmetaFile = resolveAddress(root, paperDir, "trees/master/master.pmeta");
  const firstPmeta = firstPmetaFile
    ? safeReadJson(firstPmetaFile, warnings, `${dirName}/trees/master/master.pmeta`)
    : null;

  const kind = asString(data?.details?.type) === "survey" || base.endsWith("surveys") ? "survey" : "research";
  const id = asString(data?.id).trim() || dirName;
  const title =
    asString(data?.title).trim() ||
    asString(firstPmeta?.name).trim() ||
    dirName.replace(/^[A-Za-z]+\d+-/, "");
  const summary = asString(data?.summary).trim() || asString(firstPmeta?.summary).trim();
  const entries = normalizeTreeEntries(data, paperDir, warnings);
  const sources = pickSources(sourceFiles(paperDir));
  const trees = [];
  const conceptUnion = new Map();

  for (const entry of entries.slice(0, LIMITS.treesPerPaper)) {
    const absolute = resolveAddress(root, paperDir, entry.address);
    const pmeta = absolute ? safeReadJson(absolute, warnings, `${dirName}/${entry.id}.pmeta`) : null;
    if (!pmeta) {
      warnings.push(`${dirName}/${entry.id}: 找不到或无法解析 ${entry.address}`);
      trees.push({
        id: entry.id,
        title: entry.title,
        address: entry.address,
        relAddress: toPosix(relative(root, join(paperDir, entry.address))),
        missing: true,
        nodeCount: 0,
        conceptCount: 0,
      });
      continue;
    }
    const inspected = inspectPmeta(pmeta);
    for (const concept of inspected.concepts.values()) {
      const existing = conceptUnion.get(concept.id);
      if (existing) existing.count += 1;
      else conceptUnion.set(concept.id, { ...concept, count: 1 });
      const bucket = conceptAppearances.get(concept.id) ?? [];
      bucket.push({
        forestId: id,
        paperTitle: title,
        treeId: entry.id,
        treeTitle: entry.title,
        nodeId: concept.id,
        parentNodeId: concept.parentNodeId,
        nodeTitle: concept.title,
      });
      conceptAppearances.set(concept.id, bucket.slice(-40));
    }
    const tree = {
      id: entry.id,
      title: entry.title,
      address: entry.address,
      relAddress: toPosix(relative(root, absolute)),
      nodeCount: inspected.nodeCount,
      skeletonCount: inspected.skeletonCount,
      conceptCount: inspected.concepts.size,
      missing: false,
    };
    Object.defineProperty(tree, "_pmeta", { value: pmeta, enumerable: false, writable: true });
    trees.push(tree);
  }

  const updatedAt = [
    jsonFile,
    ...trees.map((tree) => (tree.relAddress ? join(root, tree.relAddress) : null)),
    sources.en,
    sources.zh,
  ]
    .filter(Boolean)
    .map((file) => {
      try {
        return statSync(file).mtimeMs;
      } catch {
        return 0;
      }
    })
    .reduce((max, value) => Math.max(max, value), 0);

  const forest = {
    id,
    dir: toPosix(relative(root, paperDir)),
    kind,
    title,
    tag: asString(data?.tag).trim() || (kind === "survey" ? "综述" : "研究论文"),
    summary,
    details: isObject(data?.details) ? data.details : {},
    status: asString(data?.meta?.status).trim() || "unknown",
    trees,
    treeCount: trees.length,
    nodeCount: trees.reduce((sum, tree) => sum + tree.nodeCount, 0),
    conceptCount: conceptUnion.size,
    concepts: [...conceptUnion.values()].sort((a, b) => b.count - a.count),
    sources: {
      en: sources.en ? toPosix(relative(root, sources.en)) : null,
      zh: sources.zh ? toPosix(relative(root, sources.zh)) : null,
    },
    updatedAt: updatedAt || null,
  };
  Object.defineProperty(forest, "_dirAbs", { value: paperDir, enumerable: false });
  Object.defineProperty(forest, "_root", { value: root, enumerable: false });
  for (const concept of conceptUnion.values()) {
    const bucket = conceptAppearances.get(concept.id) ?? [];
    if (!bucket.some((item) => item.forestId === id)) {
      bucket.push({ forestId: id, paperTitle: title, treeId: "", treeTitle: "", nodeId: concept.id, nodeTitle: concept.title });
      conceptAppearances.set(concept.id, bucket.slice(-40));
    }
  }
  return forest;
}

export function buildLibraryIndex(root) {
  const shape = libraryShape(root);
  if (!shape.ok) return { ok: false, reason: shape.reason, root, forests: [], warnings: [] };
  const warnings = [];
  const conceptAppearances = new Map();
  const forests = [];
  const references = join(root, "references");
  for (const group of ["researches", "surveys"]) {
    const base = join(references, group);
    for (const dirName of listDirectories(base).slice(0, LIMITS.papers)) {
      try {
        forests.push(scanForest(root, base, dirName, warnings, conceptAppearances));
      } catch (error) {
        warnings.push(`${dirName}: ${shortError(error)}`);
      }
    }
  }
  const conceptCatalog = new Map();
  for (const [id, appearances] of conceptAppearances.entries()) {
    const first = appearances[0];
    const forest = forests.find((item) => item.id === first?.forestId);
    const concept = forest?.concepts.find((item) => item.id === id);
    conceptCatalog.set(id, {
      id,
      title: concept?.title ?? first?.nodeTitle ?? id,
      summary: concept?.summary ?? "",
      count: appearances.length,
      appearances,
    });
  }
  const counts = {
    papers: forests.length,
    researches: forests.filter((forest) => forest.kind === "research").length,
    surveys: forests.filter((forest) => forest.kind === "survey").length,
    trees: forests.reduce((sum, forest) => sum + forest.treeCount, 0),
    nodes: forests.reduce((sum, forest) => sum + forest.nodeCount, 0),
    concepts: conceptCatalog.size,
  };
  return {
    ok: true,
    root,
    generatedAt: new Date().toISOString(),
    counts,
    forests: forests.sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0)),
    conceptCatalog,
    warnings: uniqueStrings(warnings).slice(0, 80),
  };
}

export function findForest(index, forestId) {
  return index.forests.find((forest) => forest.id === forestId) ?? null;
}

export function findTree(forest, treeId) {
  return forest?.trees.find((tree) => tree.id === treeId) ?? null;
}

export function getTreePmeta(root, forest, tree) {
  if (tree._pmeta) return tree._pmeta;
  const baseRoot = forest?._root ?? root;
  const absolute = tree.relAddress ? join(baseRoot, tree.relAddress) : resolveAddress(baseRoot, forest._dirAbs, tree.address);
  if (!absolute || !isFile(absolute)) return null;
  try {
    const pmeta = readJsonFile(absolute);
    tree._pmeta = pmeta;
    return pmeta;
  } catch {
    return null;
  }
}

export function findNode(pmeta, nodeId) {
  let found = null;
  walkPmeta(pmeta, (node) => {
    if (found) return;
    if (asString(node.id) === nodeId) found = node;
  });
  return found;
}

export function collectNodeConcepts(node) {
  const result = [];
  const seen = new Set();
  for (const child of asArray(node?.children)) {
    if (!isObject(child)) continue;
    const id = asString(child.id).trim();
    const tag = asString(child.tag).trim();
    if (!id || seen.has(id)) continue;
    if (tag.includes("概念") || id.startsWith("concept-")) {
      seen.add(id);
      result.push({ id, title: asString(child.name).trim() || id, summary: asString(child.summary).trim() });
    }
  }
  return result;
}

function readNodeContent(root, forest, node) {
  const address = asString(node.address).trim();
  let absolute = address ? resolveAddress(root, forest._dirAbs, address) : null;
  if (!absolute && address) {
    absolute = resolveInside(root, address);
    if (absolute && !isFile(absolute)) absolute = null;
  }
  if (!absolute) {
    const id = asString(node.id).trim();
    const guesses = [
      join(forest._dirAbs, "trees", "master", "skeleton", `${id}.md`),
      join(root, "concepts", `${id}.md`),
      join(root, "concepts", `concept-${id}.md`),
    ];
    absolute = guesses.find((file) => isFile(file)) ?? null;
  }
  if (!absolute) return { content: "", rel: null, abs: null };
  try {
    const raw = stripBom(readFileSync(absolute, "utf8"));
    const parsed = parseFrontmatter(raw);
    return {
      content: truncate(parsed.body || raw, LIMITS.nodeChars),
      rel: toPosix(relative(root, absolute)),
      abs: absolute,
      frontmatter: parsed.frontmatter,
    };
  } catch (error) {
    return { content: "", rel: null, abs: null, error: shortError(error) };
  }
}

export function loadNodeDetail(root, index, forestId, treeId, nodeId) {
  const forest = findForest(index, forestId);
  if (!forest) return { ok: false, reason: `找不到论文：${forestId}` };
  const tree = findTree(forest, treeId) ?? forest.trees[0];
  if (!tree) return { ok: false, reason: "这篇论文没有树" };
  const pmeta = getTreePmeta(root, forest, tree);
  if (!pmeta) return { ok: false, reason: `无法读取 ${tree.address}` };
  const node = findNode(pmeta, nodeId);
  if (!node) return { ok: false, reason: `找不到节点：${nodeId}` };
  const view = normalizePmetaTree(node);
  const read = readNodeContent(root, forest, node);
  const frontmatter = read.frontmatter ?? {};
  const related = collectNodeConcepts(view);
  const refs = uniqueStrings(asArray(frontmatter.refs));
  for (const ref of refs) {
    if (!related.some((item) => item.id === ref)) {
      related.push({ id: ref, title: ref, summary: "" });
    }
  }
  return {
    ok: true,
    node: {
      id: asString(node.id),
      title: asString(node.name).trim() || asString(node.id),
      tag: asString(node.tag).trim(),
      summary: asString(node.summary).trim(),
      address: asString(node.address).trim(),
      details: isObject(node.details) ? node.details : {},
      children: view.children.map((child) => ({
        id: child.id,
        title: child.name || child.id,
        tag: child.tag,
        summary: child.summary,
      })),
    },
    paper: { id: forest.id, title: forest.title, kind: forest.kind },
    tree: { id: tree.id, title: tree.title },
    content: read.content,
    file: read.rel,
    frontmatter,
    related,
  };
}

export function loadReader(root, index, forestId, lang = "en") {
  const forest = findForest(index, forestId);
  if (!forest) return { ok: false, reason: `找不到论文：${forestId}` };
  const desired = lang === "zh" ? forest.sources.zh : forest.sources.en;
  if (!desired) {
    return {
      ok: false,
      reason: lang === "zh" ? "这篇论文还没有中文译本" : "这篇论文还没有原文 Markdown",
    };
  }
  const absolute = resolveInside(root, desired);
  if (!absolute || !isFile(absolute)) return { ok: false, reason: `文件不存在：${desired}` };
  try {
    const raw = stripBom(readFileSync(absolute, "utf8"));
    const parsed = parseFrontmatter(raw);
    return {
      ok: true,
      paper: { id: forest.id, title: forest.title, kind: forest.kind },
      lang,
      content: truncate(parsed.body || raw, LIMITS.readerChars),
      file: desired,
      dir: toPosix(dirname(desired)),
      truncated: (parsed.body || raw).length > LIMITS.readerChars,
    };
  } catch (error) {
    return { ok: false, reason: shortError(error) };
  }
}

export function loadConcept(root, index, conceptId) {
  const catalog = index.conceptCatalog.get(conceptId) ?? null;
  const normalized = conceptId.startsWith("concept-") ? conceptId : `concept-${conceptId}`;
  const candidates = [join(root, "concepts", `${conceptId}.md`), join(root, "concepts", `${normalized}.md`)];
  const absolute = candidates.find((file) => isFile(file)) ?? null;
  if (!absolute && !catalog) return { ok: false, reason: `找不到概念：${conceptId}` };
  let frontmatter = {};
  let body = "";
  if (absolute) {
    try {
      const parsed = parseFrontmatter(stripBom(readFileSync(absolute, "utf8")));
      frontmatter = parsed.frontmatter;
      body = parsed.body;
    } catch {
      // Keep the catalog summary when the file cannot be read.
    }
  }
  const links = asArray(frontmatter.links)
    .map((link) => {
      if (isObject(link)) {
        return {
          id: asString(link.with).trim(),
          relation: asString(link.relation).trim(),
          detail: asString(link.detail).trim(),
        };
      }
      return { id: asString(link).trim(), relation: "", detail: "" };
    })
    .filter((link) => link.id);
  const sources = asArray(frontmatter.sources)
    .map((source) => {
      if (isObject(source)) {
        return {
          paper: asString(source.paper).trim(),
          content: truncate(asString(source.content), 600),
          path: asString(source.path).trim(),
        };
      }
      return { paper: "", content: truncate(asString(source), 600), path: "" };
    })
    .filter((source) => source.content || source.paper);
  return {
    ok: true,
    concept: {
      id: catalog?.id || asString(frontmatter.id).trim() || conceptId,
      title:
        asString(frontmatter.title).trim() ||
        catalog?.title ||
        conceptId,
      tag: asString(frontmatter.tag).trim() || "概念",
      summary: asString(frontmatter.summary).trim() || catalog?.summary || "",
      status: asString(frontmatter.status).trim(),
      body,
      links,
      sources,
      count: catalog?.count ?? 0,
      appearances: catalog?.appearances ?? [],
      file: absolute ? toPosix(relative(root, absolute)) : null,
    },
  };
}

export function loadForestDetail(root, index, forestId, options = {}) {
  const forest = findForest(index, forestId);
  if (!forest) return { ok: false, reason: `找不到论文：${forestId}` };
  const trees = forest.trees.map((tree) => {
    const pmeta = getTreePmeta(root, forest, tree);
    return {
      id: tree.id,
      title: tree.title,
      address: tree.address,
      nodeCount: tree.nodeCount,
      conceptCount: tree.conceptCount,
      missing: tree.missing,
      root: pmeta ? normalizePmetaTree(pmeta) : null,
    };
  });
  if (forest.kind === "survey") {
    for (const { forest: cited, ref } of matchCitedResearchForests(index, forest, options.referenceForests)) {
      const citedTrees = asArray(cited.trees);
      const citedTree =
        citedTrees.find((item) => item.id === "master" && !item.missing) ??
        citedTrees.find((item) => !item.missing) ??
        citedTrees[0];
      if (!citedTree) continue;
      const pmeta = getTreePmeta(options.referenceRoot ?? root, cited, citedTree);
      trees.push({
        id: `cited:${cited.id}:${citedTree.id}`,
        title: `${researchShortName(cited, ref)}论文`,
        address: citedTree.address,
        origin: "cited",
        forestId: cited.id,
        treeId: citedTree.id,
        nodeCount: citedTree.nodeCount,
        conceptCount: citedTree.conceptCount,
        missing: citedTree.missing ?? !pmeta,
        root: pmeta ? normalizePmetaTree(pmeta) : null,
      });
    }
  }
  return {
    ok: true,
    paper: {
      id: forest.id,
      title: forest.title,
      tag: forest.tag,
      kind: forest.kind,
      summary: forest.summary,
      details: forest.details,
      status: forest.status,
      dir: forest.dir,
      sources: forest.sources,
      treeCount: forest.treeCount,
      nodeCount: forest.nodeCount,
      conceptCount: forest.conceptCount,
      updatedAt: forest.updatedAt,
    },
    trees,
    concepts: forest.concepts.slice(0, 80),
  };
}

// 注意：citationSourceKey / citationAliasKey / researchIdSuffixKey / referenceMatchesCandidate 的匹配规则
// 与 skill/scripts/validate.mjs 中「综述被引论文覆盖校验」保持同步；改一处须同步另一处。
export function citationSourceKey(value) {
  const raw = asString(value).trim().toLowerCase();
  if (!raw) return "";
  const arxiv = raw.match(/(\d{4}\.\d{4,5})(?:v\d+)?/);
  if (arxiv) return `arxiv:${arxiv[1]}`;
  const text = raw
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/^doi:\s*/, "")
    .replace(/\/+$/, "");
  return normalizeAlnum(text) || text;
}

export function citationAliasKey(name) {
  // agents.json 里的文献名有 `ref-react`、`ref-74-react` 两种写法：去掉数字序号前缀再归一化。
  return normalizeAlnum(
    asString(name)
      .replace(/^ref-/i, "")
      .replace(/^(?:\d+-)+/, "")
  );
}

function normalizeAlnum(value) {
  return asString(value).toLowerCase().replace(/[^a-z0-9]/g, "");
}

function researchShortName(forest, ref) {
  const id = asString(forest?.id).trim();
  const dash = id.indexOf("-");
  const suffix = dash >= 0 ? id.slice(dash + 1) : id;
  return (
    asString(suffix).trim() ||
    asString(ref?.name).replace(/^ref-/i, "").trim() ||
    asString(forest?.title).trim() ||
    id
  );
}

function researchIdSuffixKey(id) {
  const text = asString(id).trim();
  const dash = text.indexOf("-");
  return normalizeAlnum(dash >= 0 ? text.slice(dash + 1) : text);
}

function readSurveyReferenceItems(forest) {
  const dir = forest?._dirAbs;
  if (!dir) return [];
  const file = join(dir, "agents.json");
  if (!isFile(file)) return [];
  try {
    const data = readJsonFile(file);
    return asArray(data?.children)
      .filter((item) => isObject(item) && item.role === "reference" && asString(item.name).trim())
      .map((item) => ({
        name: asString(item.name).trim(),
        source: asString(item.source).trim(),
        subagent: asString(item.subagent).trim(),
        confidence: item.confidence == null ? null : Number(item.confidence),
        depth: item.depth == null ? 1 : Number(item.depth),
      }));
  } catch {
    return [];
  }
}

function citedResearchCandidates(index, surveyForest, referenceForests) {
  const seen = new Set();
  const pool = [];
  for (const forest of [...asArray(referenceForests), ...asArray(index?.forests)]) {
    if (!forest || forest.kind !== "research" || !forest.id || forest.id === surveyForest.id) continue;
    if (seen.has(forest.id)) continue;
    seen.add(forest.id);
    pool.push(forest);
  }
  return pool
    .map((forest) => ({
      forest,
      sourceKey: citationSourceKey(forest.details?.source),
      aliasKey: researchIdSuffixKey(forest.id),
      titleKey: normalizeAlnum(forest.title),
    }));
}

function referenceMatchesCandidate(ref, item) {
  const refSource = citationSourceKey(ref.source);
  const refSourceAlnum = normalizeAlnum(ref.source);
  const refAlias = citationAliasKey(ref.name);
  const bySource = Boolean(refSource && item.sourceKey && refSource === item.sourceKey);
  const byAlias = Boolean(refAlias && item.aliasKey && refAlias === item.aliasKey);
  const byTitle = Boolean(
    item.titleKey && item.titleKey.length >= 12 && refSourceAlnum.includes(item.titleKey)
  );
  return bySource || byAlias || byTitle;
}

// 列出综述在 agents.json 中登记的每条被引论文及其落实状态：
// parsed = 库内已有匹配的研究论文森林（复用）；pending = 尚未解析/未匹配到研究森林。
export function surveyReferenceStatuses(index, surveyForest, referenceForests) {
  if (surveyForest?.kind !== "survey" || !Array.isArray(index?.forests)) return [];
  const refs = readSurveyReferenceItems(surveyForest);
  if (refs.length === 0) return [];
  const candidates = citedResearchCandidates(index, surveyForest, referenceForests);
  return refs.map((ref) => {
    const hit = candidates.find((item) => referenceMatchesCandidate(ref, item)) ?? null;
    return {
      ...ref,
      status: hit ? "parsed" : "pending",
      matchedForestId: hit ? hit.forest.id : "",
      matchedTitle: hit ? asString(hit.forest.title) : "",
    };
  });
}

export function matchCitedResearchForests(index, surveyForest, referenceForests) {
  if (surveyForest?.kind !== "survey" || !Array.isArray(index?.forests)) return [];
  const refs = readSurveyReferenceItems(surveyForest);
  if (refs.length === 0) return [];
  const candidates = citedResearchCandidates(index, surveyForest, referenceForests);
  const matched = [];
  const seen = new Set();
  for (const ref of refs) {
    for (const item of candidates) {
      if (seen.has(item.forest.id)) continue;
      if (!referenceMatchesCandidate(ref, item)) continue;
      seen.add(item.forest.id);
      matched.push({ forest: item.forest, ref });
      break;
    }
  }
  return matched;
}

function normalizePmetaTree(node, ancestors = new Set(), depth = 0) {
  const id = asString(node?.id).trim();
  const nextAncestors = id ? new Set(ancestors).add(id) : ancestors;
  const meta = {
    name: asString(node?.name).trim(),
    tag: asString(node?.tag).trim(),
    summary: asString(node?.summary).trim(),
    address: asString(node?.address).trim(),
  };
  const children = [];
  if (depth < PMETA_MAX_DEPTH) {
    collectNormalizedChildren(node, id, nextAncestors, depth, children, meta, 0);
  }
  return {
    id,
    name: meta.name || id,
    tag: meta.tag,
    summary: meta.summary,
    address: meta.address,
    children,
  };
}

function collectNormalizedChildren(node, ownId, ancestors, depth, children, meta, wrapperHops) {
  if (depth > PMETA_MAX_DEPTH || wrapperHops > PMETA_MAX_DEPTH) return;
  for (const child of asArray(node?.children)) {
    if (!isObject(child)) continue;
    const childId = asString(child.id).trim();
    if (!childId) continue;
    if (ownId && childId === ownId) {
      // 同 id 外壳：把外壳缺省的字段与它的真实 children 并入当前节点。
      if (!meta.name) meta.name = asString(child.name).trim();
      if (!meta.tag) meta.tag = asString(child.tag).trim();
      if (!meta.summary) meta.summary = asString(child.summary).trim();
      if (!meta.address) meta.address = asString(child.address).trim();
      collectNormalizedChildren(child, ownId, ancestors, depth, children, meta, wrapperHops + 1);
      continue;
    }
    if (ancestors.has(childId)) continue;
    children.push(normalizePmetaTree(child, ancestors, depth + 1));
  }
}

export function loadGraph(root, index, options = {}) {
  const forestId = asString(options.forestId).trim();
  const scopeForest = forestId ? findForest(index, forestId) : null;
  if (forestId && !scopeForest) return { ok: false, reason: `找不到论文：${forestId}` };
  const nodes = new Map();
  const edges = new Map();
  const addNode = (node) => {
    if (!node?.id || nodes.has(node.id)) return false;
    if (nodes.size >= LIMITS.graphNodes) return false;
    nodes.set(node.id, node);
    return true;
  };
  const addEdge = (source, target, kind) => {
    if (!source || !target || source === target) return;
    if (!nodes.has(source) || !nodes.has(target)) return;
    const id = `${source}->${target}:${kind}`;
    if (edges.has(id)) return;
    if (edges.size >= LIMITS.graphEdges) return;
    edges.set(id, { id, source, target, kind });
  };

  const papers = scopeForest ? [scopeForest] : index.forests;
  const conceptIds = new Map();
  for (const forest of papers) {
    addNode({
      id: `p:${forest.id}`,
      label: forest.title,
      kind: "paper",
      forestId: forest.id,
      summary: forest.summary,
      count: forest.nodeCount,
    });
    for (const tree of forest.trees) {
      const pmeta = getTreePmeta(root, forest, tree);
      if (!pmeta) continue;
      let rootSkeletonId = null;
      walkPmeta(pmeta, (node) => {
        const id = asString(node.id).trim();
        if (!id) return;
        if (!rootSkeletonId) rootSkeletonId = id;
        const isConcept = asString(node.tag).includes("概念") || id.startsWith("concept-");
        if (isConcept) {
          conceptIds.set(id, (conceptIds.get(id) ?? 0) + 1);
          return;
        }
        // 全局视图只画「论文 → 概念」网络；逐篇的结构树在 paper scope 中有完整分支。
        if (!scopeForest) return;
        const nodeId = `s:${forest.id}:${tree.id}:${id}`;
        addNode({
          id: nodeId,
          label: asString(node.name).trim() || id,
          kind: "skeleton",
          forestId: forest.id,
          treeId: tree.id,
          nodeId: id,
          tag: asString(node.tag).trim(),
          summary: asString(node.summary).trim(),
        });
      });
      if (!scopeForest) continue;
      // A second pass is required because the parent id is only known while walking.
      walkGraphEdges(pmeta, forest, tree, addEdge);
      if (rootSkeletonId) {
        addEdge(`p:${forest.id}`, `s:${forest.id}:${tree.id}:${rootSkeletonId}`, "tree");
      }
    }
  }

  const rankedConcepts = [...conceptIds.entries()].sort((a, b) => b[1] - a[1]);
  for (const [conceptId, count] of rankedConcepts) {
    if (nodes.size >= LIMITS.graphNodes) break;
    const catalog = index.conceptCatalog.get(conceptId);
    const nodeId = `c:${conceptId}`;
    addNode({
      id: nodeId,
      label: catalog?.title ?? conceptId,
      kind: "concept",
      conceptId,
      summary: catalog?.summary ?? "",
      count,
    });
  }
  for (const [conceptId, count] of rankedConcepts) {
    const nodeId = `c:${conceptId}`;
    if (!nodes.has(nodeId)) continue;
    const catalog = index.conceptCatalog.get(conceptId);
    for (const appearance of catalog?.appearances ?? []) {
      addEdge(`p:${appearance.forestId}`, nodeId, "member");
      if (appearance.parentNodeId) {
        const skeletonId = `s:${appearance.forestId}:${appearance.treeId}:${appearance.parentNodeId}`;
        addEdge(skeletonId, nodeId, "member");
      }
    }
    const concept = loadConcept(root, index, conceptId);
    for (const link of concept.ok ? concept.concept.links : []) {
      const target = `c:${link.id}`;
      if (nodes.has(target)) addEdge(nodeId, target, "concept");
    }
  }

  return {
    ok: true,
    scope: scopeForest ? { type: "paper", forestId: scopeForest.id } : { type: "all" },
    nodes: [...nodes.values()],
    edges: [...edges.values()],
    truncated: nodes.size >= LIMITS.graphNodes || edges.size >= LIMITS.graphEdges,
    counts: { nodes: nodes.size, edges: edges.size },
  };
}

function walkGraphEdges(pmeta, forest, tree, addEdge) {
  const visit = (node, parentId) => {
    const id = asString(node?.id).trim();
    const isConcept = asString(node?.tag).includes("概念") || id.startsWith("concept-");
    if (parentId && !isConcept) {
      addEdge(`s:${forest.id}:${tree.id}:${parentId}`, `s:${forest.id}:${tree.id}:${id}`, "tree");
    }
    for (const child of asArray(node?.children)) visit(child, isConcept ? parentId : id);
  };
  visit(pmeta, null);
}

function scoreText(text, queryLower) {
  const value = asString(text);
  if (!value) return 0;
  const lower = value.toLowerCase();
  if (lower === queryLower) return 100;
  if (lower.startsWith(queryLower)) return 70;
  if (lower.includes(queryLower)) return 45;
  return 0;
}

function snippet(text, queryLower) {
  const value = asString(text).replace(/\s+/g, " ").trim();
  if (!value) return "";
  const index = value.toLowerCase().indexOf(queryLower);
  if (index === -1) return truncate(value, 140);
  const start = Math.max(0, index - 40);
  return truncate(`${start > 0 ? "…" : ""}${value.slice(start)}`, 160);
}

export function searchLibrary(root, index, query, limit = 20) {
  const q = asString(query).trim();
  if (!q) return { ok: true, query: q, results: [] };
  const qLower = q.toLowerCase();
  const results = [];
  const push = (result) => {
    if (results.length >= Math.min(Math.max(limit, 1), LIMITS.searchResults)) return;
    results.push(result);
  };
  for (const forest of index.forests) {
    const paperScore =
      scoreText(forest.title, qLower) * 2 +
      scoreText(forest.summary, qLower) +
      scoreText(forest.id, qLower) +
      scoreText(asArray(forest.details?.authors).join(" "), qLower);
    if (paperScore > 0) {
      push({
        type: "paper",
        id: forest.id,
        title: forest.title,
        subtitle: [forest.tag, forest.details?.year, forest.details?.venue].filter(Boolean).join(" · "),
        snippet: snippet(forest.summary, qLower),
        score: paperScore,
        forestId: forest.id,
        kind: forest.kind,
      });
    }
    for (const tree of forest.trees) {
      const treeScore = scoreText(tree.title, qLower) + scoreText(tree.id, qLower);
      if (treeScore > 0) {
        push({
          type: "tree",
          id: `${forest.id}/${tree.id}`,
          title: tree.title,
          subtitle: `${forest.title} · 结构树`,
          snippet: `${tree.nodeCount} 个节点`,
          score: treeScore,
          forestId: forest.id,
          treeId: tree.id,
          kind: forest.kind,
        });
      }
    }
    for (const concept of forest.concepts) {
      const score = scoreText(concept.title, qLower) * 2 + scoreText(concept.summary, qLower) + scoreText(concept.id, qLower);
      if (score > 0) {
        push({
          type: "concept",
          id: concept.id,
          title: concept.title,
          subtitle: "概念",
          snippet: snippet(concept.summary, qLower),
          score,
          forestId: forest.id,
          conceptId: concept.id,
        });
      }
    }
  }
  if (results.length < Math.min(limit, 12)) {
    for (const forest of index.forests) {
      for (const tree of forest.trees) {
        const pmeta = getTreePmeta(root, forest, tree);
        if (!pmeta) continue;
        walkPmeta(pmeta, (node) => {
          const score = scoreText(node.name, qLower) + scoreText(node.summary, qLower);
          if (score <= 0) return;
          push({
            type: "node",
            id: `${forest.id}/${tree.id}/${asString(node.id)}`,
            title: asString(node.name).trim() || asString(node.id),
            subtitle: `${forest.title} · ${tree.title}`,
            snippet: snippet(node.summary, qLower),
            score,
            forestId: forest.id,
            treeId: tree.id,
            nodeId: asString(node.id),
          });
        });
      }
    }
  }
  return {
    ok: true,
    query: q,
    results: results.sort((a, b) => b.score - a.score).slice(0, Math.min(Math.max(limit, 1), LIMITS.searchResults)),
  };
}

export function overviewPayload(index) {
  return {
    ok: true,
    root: index.root,
    generatedAt: index.generatedAt,
    counts: index.counts,
    warnings: index.warnings,
    forests: index.forests.map((forest) => ({
      id: forest.id,
      kind: forest.kind,
      title: forest.title,
      tag: forest.tag,
      summary: forest.summary,
      details: forest.details,
      status: forest.status,
      treeCount: forest.treeCount,
      nodeCount: forest.nodeCount,
      conceptCount: forest.conceptCount,
      updatedAt: forest.updatedAt,
      sources: forest.sources,
    })),
    topConcepts: [...index.conceptCatalog.values()]
      .sort((a, b) => b.count - a.count)
      .slice(0, 24)
      .map((concept) => ({ id: concept.id, title: concept.title, count: concept.count, summary: concept.summary })),
  };
}

export function safeFileContentType(path) {
  const ext = extname(path).toLowerCase();
  const types = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".gif": "image/gif",
    ".avif": "image/avif",
    ".svg": "image/svg+xml",
    ".pdf": "application/pdf",
    ".md": "text/markdown; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
  };
  return types[ext] ?? "application/octet-stream";
}
